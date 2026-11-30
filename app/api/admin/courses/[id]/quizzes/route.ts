import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentProfile } from "@/lib/supabase/profile";
import { getSupabaseAdmin } from "@/lib/supabase-auth";

const questionSchema = z.object({
  prompt: z.string().trim().min(2).max(1000),
  options: z.array(z.string().trim().min(1).max(300)).min(2).max(6),
  correctOption: z.number().int().min(0),
  explanation: z.string().max(1000).default(""),
}).refine((q) => q.correctOption < q.options.length);
const schema = z.object({
  title: z.string().trim().min(2).max(160),
  moduleId: z.string().uuid().optional(),
  questions: z.array(questionSchema).min(1).max(100),
  passPercent: z.number().int().min(0).max(100).default(70),
  attemptsAllowed: z.number().int().min(1).max(20).default(3),
  isPublished: z.boolean().default(false),
});
async function authorize(permission: string) {
  const p = await getCurrentProfile();
  return p?.isActive && (p.role === "admin" || p.permissions.includes(permission)) ? p : null;
}
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!await authorize("courses.read")) return NextResponse.json({ error: "Course read permission required." }, { status: 403 });
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) return NextResponse.json({ error: "Invalid course." }, { status: 400 });
  try {
    const admin = getSupabaseAdmin();
    const { data: quizzes, error } = await admin.from("quizzes").select("*").eq("course_id", id).order("created_at", { ascending: false });
    if (error) throw error;
    const ids = (quizzes ?? []).map((q) => q.id);
    let questions: Record<string, unknown>[] = [];
    if (ids.length) {
      const result = await admin.from("quiz_questions").select("id,quiz_id,prompt,options,sort_order,created_at").in("quiz_id", ids).order("sort_order");
      if (result.error) throw result.error;
      questions = result.data ?? [];
    }
    return NextResponse.json({ quizzes: (quizzes ?? []).map((quiz) => ({ ...quiz, questions: questions.filter((q) => q.quiz_id === quiz.id) })) });
  } catch (error) {
    console.error("Admin quizzes GET:", error);
    return NextResponse.json({ error: "Unable to load quizzes." }, { status: 503 });
  }
}
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const p = await authorize("courses.manage");
  if (!p) return NextResponse.json({ error: "Course management permission required." }, { status: 403 });
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) return NextResponse.json({ error: "Invalid course." }, { status: 400 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid quiz. Check questions and correct option indexes." }, { status: 400 });
  const admin = getSupabaseAdmin();
  try {
    const { data: course, error: courseError } = await admin.from("courses").select("id").eq("id", id).maybeSingle();
    if (courseError) throw courseError;
    if (!course) return NextResponse.json({ error: "Course not found." }, { status: 404 });
    if (parsed.data.moduleId) {
      const { data: module, error } = await admin.from("course_modules").select("id").eq("id", parsed.data.moduleId).eq("course_id", id).maybeSingle();
      if (error) throw error;
      if (!module) return NextResponse.json({ error: "Module does not belong to this course." }, { status: 400 });
    }
    const v = parsed.data;
    const { data: quiz, error: quizError } = await admin.from("quizzes").insert({
      course_id: id, module_id: v.moduleId ?? null, title: v.title, pass_percent: v.passPercent,
      attempts_allowed: v.attemptsAllowed, is_published: v.isPublished, created_by: p.id,
    }).select("*").single();
    if (quizError) throw quizError;
    const questionRows = v.questions.map((q, index) => ({ quiz_id: quiz.id, prompt: q.prompt, options: q.options, sort_order: index }));
    const { data: insertedQuestions, error: questionError } = await admin.from("quiz_questions").insert(questionRows).select("id,quiz_id,prompt,options,sort_order");
    if (questionError) {
      await admin.from("quizzes").delete().eq("id", quiz.id);
      throw questionError;
    }
    const keyRows = (insertedQuestions ?? []).map((q, index) => ({
      question_id: q.id, correct_option: v.questions[index].correctOption, explanation: v.questions[index].explanation,
    }));
    const { error: keyError } = await admin.from("quiz_answer_keys").insert(keyRows);
    if (keyError) {
      await admin.from("quizzes").delete().eq("id", quiz.id);
      throw keyError;
    }
    return NextResponse.json({ quiz: { ...quiz, questions: insertedQuestions ?? [] } }, { status: 201 });
  } catch (error) {
    console.error("Admin quizzes POST:", error);
    return NextResponse.json({ error: "Unable to create quiz." }, { status: 503 });
  }
}
