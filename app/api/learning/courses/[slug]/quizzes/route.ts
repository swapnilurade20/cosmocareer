import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/supabase/profile";

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
    const { slug } = await params;
    const supabase = await createSupabaseServerClient();
    const { data: course } = await supabase.from("courses").select("id")
      .eq("slug", slug).eq("is_published", true).maybeSingle();
    if (!course) return NextResponse.json({ error: "Course not found." }, { status: 404 });
    const { data: enrollment } = await supabase.from("enrollments").select("id")
      .eq("student_id", profile.id).eq("course_id", course.id).eq("status", "active").maybeSingle();
    if (!enrollment) return NextResponse.json({ error: "Enrolment required." }, { status: 403 });

    const { data: quizzes, error } = await supabase.from("quizzes")
      .select("id,title,pass_percent,attempts_allowed,module_id")
      .eq("course_id", course.id).eq("is_published", true);
    if (error) throw error;
    const quizIds = (quizzes ?? []).map((quiz) => quiz.id);
    const { data: questions, error: questionsError } = quizIds.length
      ? await supabase.from("quiz_questions").select("id,quiz_id,prompt,options,sort_order")
          .in("quiz_id", quizIds).order("sort_order", { ascending: true })
      : { data: [], error: null };
    if (questionsError) throw questionsError;
    const { data: attempts, error: attemptsError } = quizIds.length
      ? await supabase.from("quiz_attempts").select("id,quiz_id,score_percent,passed,submitted_at,answers")
          .eq("student_id", profile.id).in("quiz_id", quizIds).order("submitted_at", { ascending: false })
      : { data: [], error: null };
    if (attemptsError) throw attemptsError;

    return NextResponse.json({ quizzes: (quizzes ?? []).map((quiz) => {
      const quizAttempts = (attempts ?? []).filter((attempt) => attempt.quiz_id === quiz.id);
      return {
        ...quiz,
        questions: (questions ?? []).filter((question) => question.quiz_id === quiz.id)
          .map(({ id, prompt, options }) => ({ id, prompt, options })),
        attemptsUsed: quizAttempts.length,
        lastAttempt: quizAttempts[0] ?? null,
      };
    }) });
  } catch (error) {
    console.error("Supabase quizzes GET failed:", error);
    return NextResponse.json({ error: "Unable to load quizzes." }, { status: 503 });
  }
}
