import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/supabase/profile";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function GET() {
  try {
    const profile = await getCurrentProfile();
    if (!profile) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
    const supabase = await createSupabaseServerClient();
    const { data: enrollments, error } = await supabase
      .from("enrollments")
      .select("id,course_id,status,enrolled_at,completed_at,source,courses(id,title,slug,short_description,category,level,duration_weeks,language,price)")
      .eq("student_id", profile.id)
      .order("enrolled_at", { ascending: false });
    if (error) throw error;

    const courseIds = (enrollments ?? []).map((e) => e.course_id);
    let progress: Array<{ course_id: string; completed: number; lessons_started: number }> = [];
    if (courseIds.length) {
      const { data: rows, error: progressError } = await supabase
        .from("lesson_progress")
        .select("course_id,completed")
        .eq("student_id", profile.id)
        .in("course_id", courseIds);
      if (progressError) throw progressError;
      const counts = new Map<string, { completed: number; lessons_started: number }>();
      for (const row of rows ?? []) {
        const item = counts.get(row.course_id) ?? { completed: 0, lessons_started: 0 };
        item.lessons_started += 1;
        if (row.completed) item.completed += 1;
        counts.set(row.course_id, item);
      }
      progress = [...counts.entries()].map(([course_id, value]) => ({ course_id, ...value }));
    }
    const compatibleEnrollments=(enrollments??[]).map((row:any)=>({_id:row.id,courseId:row.courses?{_id:row.courses.id,title:row.courses.title,slug:row.courses.slug,shortDescription:row.courses.short_description,category:row.courses.category,level:row.courses.level,durationWeeks:row.courses.duration_weeks,language:row.courses.language,price:row.courses.price}:null,enrolledAt:row.enrolled_at,status:row.status,source:row.source}));
    const compatibleProgress=progress.map(row=>({_id:row.course_id,completed:row.completed,lessonsStarted:row.lessons_started}));
    return NextResponse.json({enrollments:compatibleEnrollments,progress:compatibleProgress});
  } catch (error) {
    console.error("Supabase enrolments GET failed:", error);
    return NextResponse.json({ error: "Unable to load your enrolments." }, { status: 503 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
    const body = await req.json().catch(() => ({}));
    const courseId = typeof body.courseId === "string" ? body.courseId : "";
    if (!UUID.test(courseId)) return NextResponse.json({ error: "A valid courseId is required." }, { status: 400 });

    const supabase = await createSupabaseServerClient();
    const { data: course, error: courseError } = await supabase
      .from("courses").select("id,slug,price,is_published").eq("id", courseId).maybeSingle();
    if (courseError || !course || !course.is_published) return NextResponse.json({ error: "Course is unavailable." }, { status: 404 });
    if (Number(course.price) > 0) {
      return NextResponse.json({ error: "This is a paid course. Complete secure checkout before enrolment." }, { status: 402 });
    }

    // The existing RLS policy intentionally permits staff, not students, to create enrolments.
    // Use a server-only admin client after verifying the signed-in student and free course.
    const { getSupabaseAdmin } = await import("@/lib/supabase-auth");
    const admin = getSupabaseAdmin();
    const { data: existing } = await admin.from("enrollments")
      .select("id,status").eq("student_id", profile.id).eq("course_id", courseId).maybeSingle();
    if (existing?.status === "active") return NextResponse.json({ error: "You are already enrolled in this course." }, { status: 409 });
    const payload = { student_id: profile.id, course_id: courseId, status: "active", source: "free" };
    const { data: enrollment, error } = existing
      ? await admin.from("enrollments").update(payload).eq("id", existing.id).select("*").single()
      : await admin.from("enrollments").insert(payload).select("*").single();
    if (error) throw error;
    return NextResponse.json({ enrollment }, { status: 201 });
  } catch (error) {
    console.error("Supabase enrolment POST failed:", error);
    return NextResponse.json({ error: "Unable to enrol you right now." }, { status: 500 });
  }
}
