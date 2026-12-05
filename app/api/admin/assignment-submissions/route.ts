import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentProfile } from "@/lib/supabase/profile";
import { getSupabaseAdmin } from "@/lib/supabase-auth";

const schema = z.object({
  submissionId: z.string().uuid(),
  decision: z.enum(["approved", "resubmit"]),
  score: z.number().min(0),
  feedback: z.string().trim().min(2).max(5000),
});
async function authorize(permission: string) {
  const p = await getCurrentProfile();
  return p?.isActive && (p.role === "admin" || p.permissions.includes(permission)) ? p : null;
}
export async function GET(_req: NextRequest) {
  if (!await authorize("enrollments.read")) return NextResponse.json({ error: "Submission read permission required." }, { status: 403 });
  try {
    const admin = getSupabaseAdmin();
    const { data, error } = await admin.from("assignment_submissions")
      .select("*,assignments:assignment_id(id,title,course_id,courses:course_id(id,title)),profiles:student_id(id,full_name,email)")
      .order("submitted_at", { ascending: true }).limit(200);
    if (error) throw error;
    return NextResponse.json({ submissions: data ?? [] });
  } catch (error) {
    console.error("Admin assignment submissions GET:", error);
    return NextResponse.json({ error: "Unable to load submissions." }, { status: 503 });
  }
}
export async function PATCH(req: NextRequest) {
  const p = await authorize("enrollments.manage");
  if (!p) return NextResponse.json({ error: "Submission management permission required." }, { status: 403 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid review details." }, { status: 400 });
  try {
    const admin = getSupabaseAdmin();
    const { data: submission, error: loadError } = await admin.from("assignment_submissions")
      .select("id,status,assignment_id,assignments:assignment_id(max_score)").eq("id", parsed.data.submissionId).maybeSingle();
    if (loadError) throw loadError;
    if (!submission) return NextResponse.json({ error: "Submission not found." }, { status: 404 });
    if (submission.status === "graded") return NextResponse.json({ error: "This submission is already graded. Ask an administrator to reopen it if needed." }, { status: 409 });
    const assignment = Array.isArray(submission.assignments) ? submission.assignments[0] : submission.assignments;
    if (parsed.data.score > Number(assignment?.max_score ?? 0)) return NextResponse.json({ error: "Score exceeds assignment maximum." }, { status: 400 });
    const { data, error } = await admin.from("assignment_submissions").update({
      status: parsed.data.decision === "approved" ? "graded" : "resubmission",
      score: parsed.data.score, feedback: parsed.data.feedback, graded_by: p.id, graded_at: new Date().toISOString(),
    }).eq("id", parsed.data.submissionId).select("*").single();
    if (error) throw error;
    return NextResponse.json({ submission: data });
  } catch (error) {
    console.error("Admin assignment submission review:", error);
    return NextResponse.json({ error: "Unable to review submission." }, { status: 503 });
  }
}
