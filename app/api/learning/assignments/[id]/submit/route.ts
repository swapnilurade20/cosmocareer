import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/supabase/profile";
import { getSupabaseAdmin } from "@/lib/supabase-auth";

const schema = z.object({
  text: z.string().trim().max(12000).default(""),
  attachmentUrl: z.string().url().max(1000).or(z.literal("")).default(""),
}).refine((value) => value.text.length > 0 || value.attachmentUrl.length > 0);

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
    const { id } = await params;
    if (!z.string().uuid().safeParse(id).success) return NextResponse.json({ error: "Invalid assignment." }, { status: 400 });
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "Provide written work or a valid attachment URL." }, { status: 400 });

    const supabase = await createSupabaseServerClient();
    const { data: assignment } = await supabase.from("assignments")
      .select("id,course_id,due_at,is_published").eq("id", id).eq("is_published", true).maybeSingle();
    if (!assignment) return NextResponse.json({ error: "Assignment unavailable." }, { status: 404 });
    const { data: enrollment } = await supabase.from("enrollments").select("id")
      .eq("student_id", profile.id).eq("course_id", assignment.course_id).eq("status", "active").maybeSingle();
    if (!enrollment) return NextResponse.json({ error: "Enrolment required." }, { status: 403 });
    if (assignment.due_at && new Date(assignment.due_at) < new Date()) return NextResponse.json({ error: "Submission deadline has passed." }, { status: 409 });

    // Existing student RLS allows INSERT but not UPDATE; enforce ownership and attempt limits server-side.
    const admin = getSupabaseAdmin();
    const { data: existing, error: existingError } = await admin.from("assignment_submissions")
      .select("id,status,attempt_count").eq("assignment_id", id).eq("student_id", profile.id).maybeSingle();
    if (existingError) throw existingError;
    if (existing?.status === "graded") return NextResponse.json({ error: "This project has already been graded. Contact your teacher for help." }, { status: 409 });
    if ((existing?.attempt_count ?? 0) >= 3) return NextResponse.json({ error: "You have used all 3 submissions. Contact your teacher for help." }, { status: 409 });

    const payload = {
      assignment_id: id,
      student_id: profile.id,
      submission_text: parsed.data.text || null,
      attachment_url: parsed.data.attachmentUrl || null,
      status: "submitted",
      submitted_at: new Date().toISOString(),
      attempt_count: (existing?.attempt_count ?? 0) + 1,
      score: null,
      feedback: null,
      graded_by: null,
      graded_at: null,
    };
    const result = existing
      ? await admin.from("assignment_submissions").update(payload).eq("id", existing.id).select("*").single()
      : await admin.from("assignment_submissions").insert(payload).select("*").single();
    if (result.error) throw result.error;
    return NextResponse.json({ submission: result.data, attemptsUsed: payload.attempt_count, attemptsAllowed: 3 }, { status: 201 });
  } catch (error) {
    console.error("Supabase assignment submission failed:", error);
    return NextResponse.json({ error: "Unable to submit this assignment right now." }, { status: 500 });
  }
}
