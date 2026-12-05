import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/supabase/profile";

export async function GET() {
  try {
    const profile = await getCurrentProfile();
    if (!profile || profile.role !== "student" || !profile.isActive) return NextResponse.json({ error: "Active student account required." }, { status: 403 });
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.from("job_applications")
      .select("id,resume_url,cover_letter,status,interview_at,status_history,created_at,placement_jobs:job_id(title,company,location,employment_type)")
      .eq("student_id", profile.id).order("created_at", { ascending: false });
    if (error) throw error;
    return NextResponse.json({ applications: data ?? [] });
  } catch (error) {
    console.error("Student applications failed:", error);
    return NextResponse.json({ error: "Unable to load your applications." }, { status: 503 });
  }
}
