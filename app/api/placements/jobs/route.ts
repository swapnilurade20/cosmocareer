import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/supabase/profile";

export async function GET() {
  try {
    const profile = await getCurrentProfile();
    if (!profile || profile.role !== "student" || !profile.isActive) return NextResponse.json({ error: "Active student account required." }, { status: 403 });
    const supabase = await createSupabaseServerClient();
    const { data: jobs, error } = await supabase.from("placement_jobs")
      .select("id,title,company,location,employment_type,description,requirements,skills,salary_min,salary_max,apply_by,created_at")
      .eq("is_published", true).or("apply_by.is.null,apply_by.gte." + new Date().toISOString())
      .order("created_at", { ascending: false }).limit(100);
    if (error) throw error;
    return NextResponse.json({ jobs: jobs ?? [] });
  } catch (error) {
    console.error("Placement jobs failed:", error);
    return NextResponse.json({ error: "Unable to load placement opportunities." }, { status: 503 });
  }
}
