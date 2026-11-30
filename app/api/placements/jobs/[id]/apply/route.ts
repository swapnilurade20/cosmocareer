import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/supabase/profile";
import { getSupabaseAdmin } from "@/lib/supabase-auth";

const schema = z.object({
  resumeUrl: z.string().url().max(1500).optional().or(z.literal("")),
  coverLetter: z.string().max(5000).optional(),
});
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const profile = await getCurrentProfile();
    if (!profile || profile.role !== "student" || !profile.isActive) return NextResponse.json({ error: "Active student account required." }, { status: 403 });
    const { id } = await params;
    if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: "Invalid job." }, { status: 400 });
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "Check your application details." }, { status: 400 });

    const supabase = await createSupabaseServerClient();
    const { data: job, error: jobError } = await supabase.from("placement_jobs")
      .select("id,title,company,apply_by,is_published").eq("id", id).eq("is_published", true).maybeSingle();
    if (jobError) throw jobError;
    if (!job || (job.apply_by && new Date(job.apply_by).getTime() < Date.now())) return NextResponse.json({ error: "This opportunity is unavailable or closed." }, { status: 404 });

    const { data: application, error } = await supabase.from("job_applications").insert({
      job_id: id, student_id: profile.id, resume_url: parsed.data.resumeUrl || null,
      cover_letter: parsed.data.coverLetter || "", status: "applied",
      status_history: [{ status: "applied", changedBy: profile.id, note: "Application submitted", at: new Date().toISOString() }],
    }).select("id,status").single();
    if (error?.code === "23505") return NextResponse.json({ error: "You have already applied for this opportunity." }, { status: 409 });
    if (error) throw error;

    const admin = getSupabaseAdmin();
    await admin.from("notifications").insert({
      user_id: profile.id, title: "Application submitted",
      message: "Your application for " + job.title + " at " + job.company + " has been received.",
      href: "/dashboard", category: "placement",
    });
    return NextResponse.json({ application: { id: application.id, status: application.status } }, { status: 201 });
  } catch (error) {
    console.error("Placement application failed:", error);
    return NextResponse.json({ error: "Unable to submit your application." }, { status: 500 });
  }
}
