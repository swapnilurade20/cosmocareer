import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/supabase/profile";

export async function GET(req: NextRequest) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
    const courseId = req.nextUrl.searchParams.get("courseId");
    if (!courseId) return NextResponse.json({ error: "courseId is required." }, { status: 400 });
    const supabase = await createSupabaseServerClient();
    const { data: enrollment } = await supabase.from("enrollments").select("id")
      .eq("student_id", profile.id).eq("course_id", courseId).eq("status", "active").maybeSingle();
    if (!enrollment) return NextResponse.json({ error: "Enrolment required." }, { status: 403 });

    const { data: assignments, error } = await supabase.from("assignments")
      .select("id,course_id,module_id,title,instructions,due_at,max_score,created_at")
      .eq("course_id", courseId).eq("is_published", true).order("created_at", { ascending: true });
    if (error) throw error;
    const ids = (assignments ?? []).map((a) => a.id);
    const { data: submissions, error: submissionError } = ids.length
      ? await supabase.from("assignment_submissions")
          .select("id,assignment_id,status,score,feedback,submitted_at,graded_at,attempt_count")
          .eq("student_id", profile.id).in("assignment_id", ids)
      : { data: [], error: null };
    if (submissionError) throw submissionError;
    return NextResponse.json({ assignments: assignments ?? [], submissions: submissions ?? [] });
  } catch (error) {
    console.error("Supabase assignments GET failed:", error);
    return NextResponse.json({ error: "Unable to load assignments." }, { status: 503 });
  }
}
