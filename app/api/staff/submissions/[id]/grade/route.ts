import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentProfile } from "@/lib/supabase/profile";
import { getSupabaseAdmin } from "@/lib/supabase-auth";

const schema = z.object({
  score: z.number().min(0),
  feedback: z.string().max(5000).default(""),
  status: z.enum(["graded", "resubmission"]).default("graded"),
});
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const p = await getCurrentProfile();
  if (!p?.isActive || !(p.role === "admin" || p.permissions.includes("courses.manage"))) {
    return NextResponse.json({ error: "Course management permission required." }, { status: 403 });
  }
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) return NextResponse.json({ error: "Invalid submission." }, { status: 400 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid grade." }, { status: 400 });
  try {
    const admin = getSupabaseAdmin();
    const { data: submission, error: loadError } = await admin.from("assignment_submissions")
      .select("id,assignment_id").eq("id", id).maybeSingle();
    if (loadError) throw loadError;
    if (!submission) return NextResponse.json({ error: "Submission not found." }, { status: 404 });
    const { data: assignment, error: assignmentError } = await admin.from("assignments")
      .select("max_score").eq("id", submission.assignment_id).maybeSingle();
    if (assignmentError) throw assignmentError;
    if (!assignment || parsed.data.score > Number(assignment.max_score)) return NextResponse.json({ error: "Score exceeds assignment maximum." }, { status: 400 });
    const { data, error } = await admin.from("assignment_submissions").update({
      score: parsed.data.score, feedback: parsed.data.feedback, status: parsed.data.status,
      graded_by: p.id, graded_at: new Date().toISOString(),
    }).eq("id", id).select("*").single();
    if (error) throw error;
    return NextResponse.json({ submission: data });
  } catch (error) {
    console.error("Staff submission grading:", error);
    return NextResponse.json({ error: "Unable to grade submission." }, { status: 503 });
  }
}
