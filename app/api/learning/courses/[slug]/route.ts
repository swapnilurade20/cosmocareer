import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/supabase/profile";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    if (!slug) return NextResponse.json({ error: "A course slug is required." }, { status: 400 });
    const supabase = await createSupabaseServerClient();

    const { data: course, error: courseError } = await supabase
      .from("courses")
      .select("id,title,slug,short_description,description,category,level,duration_weeks,price,language,is_published")
      .eq("slug", slug).eq("is_published", true).maybeSingle();
    if (courseError || !course) return NextResponse.json({ error: "This course is not published or could not be found." }, { status: 404 });

    const profile = await getCurrentProfile();
    let enrolled = false;
    let completedLessonIds: string[] = [];
    if (profile) {
      const { data: enrollment } = await supabase.from("enrollments")
        .select("id").eq("student_id", profile.id).eq("course_id", course.id).eq("status", "active").maybeSingle();
      enrolled = Boolean(enrollment);
      if (enrolled) {
        const { data: progress } = await supabase.from("lesson_progress")
          .select("lesson_id").eq("student_id", profile.id).eq("course_id", course.id).eq("completed", true);
        completedLessonIds = (progress ?? []).map((item) => item.lesson_id);
      }
    }

    const { data: modules, error: modulesError } = await supabase
      .from("course_modules").select("id,title,description,sort_order")
      .eq("course_id", course.id).order("sort_order", { ascending: true });
    if (modulesError) throw modulesError;

    const moduleIds = (modules ?? []).map((module) => module.id);
    const { data: lessons, error: lessonsError } = moduleIds.length
      ? await supabase.from("lessons")
          .select("id,module_id,title,description,video_url,duration_minutes,sort_order,is_preview")
          .in("module_id", moduleIds).order("sort_order", { ascending: true })
      : { data: [], error: null };
    if (lessonsError) throw lessonsError;

    const safeModules = (modules ?? []).map((module) => ({
      _id: module.id,
      title: module.title,
      description: module.description,
      order: module.sort_order,
      lessons: (lessons ?? []).filter((lesson) => lesson.module_id === module.id && (enrolled || lesson.is_preview))
        .map((lesson) => ({
          _id: lesson.id,
          title: lesson.title,
          description: lesson.description,
          durationMinutes: lesson.duration_minutes,
          isPreview: Boolean(lesson.is_preview),
          videoUrl: enrolled || lesson.is_preview ? lesson.video_url ?? "" : "",
          isCompleted: completedLessonIds.includes(lesson.id),
        })),
    }));

    const { is_published: _published, ...publicCourse } = course;
    return NextResponse.json({ course: publicCourse, modules: safeModules, enrolled, lessonWarning: "" },
      { headers: { "Cache-Control": "private, no-store, max-age=0" } });
  } catch (error) {
    console.error("Supabase course detail failed:", error);
    return NextResponse.json({ error: "Course lessons are temporarily unavailable." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
