import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/supabase/profile";
import { getSupabaseAdmin } from "@/lib/supabase-auth";

const schema = z.object({ answers: z.array(z.number().int().nonnegative()).min(1).max(100) });

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
    const { id } = await params;
    if (!z.string().uuid().safeParse(id).success) return NextResponse.json({ error: "Invalid quiz." }, { status: 400 });
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "Submit one option index for each question." }, { status: 400 });

    const supabase = await createSupabaseServerClient();
    const { data: quiz } = await supabase.from("quizzes")
      .select("id,course_id,pass_percent,attempts_allowed,is_published")
      .eq("id", id).eq("is_published", true).maybeSingle();
    if (!quiz) return NextResponse.json({ error: "Quiz unavailable." }, { status: 404 });
    const { data: enrollment } = await supabase.from("enrollments").select("id")
      .eq("student_id", profile.id).eq("course_id", quiz.course_id).eq("status", "active").maybeSingle();
    if (!enrollment) return NextResponse.json({ error: "Enrolment required." }, { status: 403 });

    const admin = getSupabaseAdmin();
    const [{ count, error: countError }, { data: questions, error: questionError }] = await Promise.all([
      admin.from("quiz_attempts").select("id", { count: "exact", head: true }).eq("quiz_id", id).eq("student_id", profile.id),
      admin.from("quiz_questions").select("id,prompt,options,sort_order,quiz_answer_keys(correct_option,explanation)")
        .eq("quiz_id", id).order("sort_order", { ascending: true }),
    ]);
    if (countError) throw countError;
    if (questionError) throw questionError;
    if ((count ?? 0) >= quiz.attempts_allowed) return NextResponse.json({ error: "No quiz attempts remaining." }, { status: 409 });
    if (!questions?.length || parsed.data.answers.length !== questions.length) {
      return NextResponse.json({ error: "Submit one option index for every quiz question." }, { status: 400 });
    }

    let correct = 0;
    for (let index = 0; index < questions.length; index++) {
      const options = Array.isArray(questions[index].options) ? questions[index].options : [];
      const answer = parsed.data.answers[index];
      if (answer >= options.length) return NextResponse.json({ error: "An answer option is invalid." }, { status: 400 });
      const key = (Array.isArray(questions[index].quiz_answer_keys)
        ? questions[index].quiz_answer_keys[0]
        : questions[index].quiz_answer_keys) as { correct_option: number; explanation: string } | null;
      if (!key) return NextResponse.json({ error: "Quiz answer key is incomplete. Please contact support." }, { status: 503 });
      if (answer === key.correct_option) correct++;
    }

    const scorePercent = Math.round(correct / questions.length * 100);
    const passed = scorePercent >= quiz.pass_percent;
    const { data: attempt, error: insertError } = await supabase.from("quiz_attempts").insert({
      quiz_id: id,
      student_id: profile.id,
      answers: parsed.data.answers,
      score_percent: scorePercent,
      passed,
    }).select("id,score_percent,passed,submitted_at").single();
    if (insertError) throw insertError;

    const review = questions.map((question, index) => {
      const key = (Array.isArray(question.quiz_answer_keys) ? question.quiz_answer_keys[0] : question.quiz_answer_keys) as { correct_option: number; explanation: string } | null;
      if (!key) throw new Error("Quiz answer key is incomplete.");
      return {
        correct: parsed.data.answers[index] === key.correct_option,
        correctOption: key.correct_option,
        explanation: key.explanation,
      };
    });
    return NextResponse.json({ attempt, review }, { status: 201 });
  } catch (error) {
    console.error("Supabase quiz attempt failed:", error);
    return NextResponse.json({ error: "Unable to submit this quiz right now." }, { status: 500 });
  }
}
