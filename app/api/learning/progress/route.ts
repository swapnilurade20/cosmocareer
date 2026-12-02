import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/supabase/profile";

const UUID = z.string().uuid();
const schema = z.object({
  courseId: UUID,
  moduleId: UUID,
  lessonId: UUID,
  watchedSeconds: z.number().int().min(0).max(86400),
  durationSeconds: z.number().int().min(0).max(86400),
});

export async function POST(req: NextRequest) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "Invalid lesson progress data." }, { status: 400 });

    const { courseId, moduleId, lessonId, watchedSeconds, durationSeconds } = parsed.data;
    const supabase = await createSupabaseServerClient();
    const { data: enrollment, error: enrollmentError } = await supabase
      .from("enrollments").select("id").eq("student_id", profile.id)
      .eq("course_id", courseId).eq("status", "active").maybeSingle();
    if (enrollmentError || !enrollment) return NextResponse.json({ error: "You are not enrolled in this course." }, { status: 403 });

    const { data: module, error: moduleError } = await supabase
      .from("course_modules").select("id,course_id").eq("id", moduleId).eq("course_id", courseId).maybeSingle();
    if (moduleError || !module) return NextResponse.json({ error: "Module not found in this course." }, { status: 404 });
    const { data: lesson, error: lessonError } = await supabase
      .from("lessons").select("id,module_id,duration_minutes").eq("id", lessonId).eq("module_id", moduleId).maybeSingle();
    if (lessonError || !lesson) return NextResponse.json({ error: "Lesson not found in this module." }, { status: 404 });

    const duration = durationSeconds || (lesson.duration_minutes ?? 0) * 60;
    const percent = duration > 0 ? Math.min(100, Math.floor(watchedSeconds / duration * 100)) : 0;
    const { data: existing } = await supabase.from("lesson_progress")
      .select("watched_seconds,progress_percent,completed")
      .eq("student_id", profile.id).eq("lesson_id", lessonId).maybeSingle();
    const bestWatched = Math.max(watchedSeconds, existing?.watched_seconds ?? 0);
    const bestPercent = Math.max(percent, Number(existing?.progress_percent ?? 0));
    const completed = Boolean(existing?.completed) || bestPercent >= 90;

    const { data: progress, error } = await supabase.from("lesson_progress").upsert({
      student_id: profile.id,
      course_id: courseId,
      module_id: moduleId,
      lesson_id: lessonId,
      watched_seconds: bestWatched,
      duration_seconds: duration,
      progress_percent: bestPercent,
      completed,
      last_watched_at: new Date().toISOString(),
    }, { onConflict: "student_id,lesson_id" }).select("*").single();
    if (error) throw error;
    return NextResponse.json({ progress, completionThreshold: 90 });
  } catch (error) {
    console.error("Supabase lesson progress failed:", error);
    return NextResponse.json({ error: "Unable to save lesson progress." }, { status: 500 });
  }
}
