import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/supabase/profile";
import { getSupabaseAdmin } from "@/lib/supabase-auth";

export async function POST(req: NextRequest) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
    const body = await req.json().catch(() => ({}));
    const courseId = typeof body.courseId === "string" ? body.courseId : "";
    if (!/^[0-9a-f-]{36}$/i.test(courseId)) return NextResponse.json({ error: "Valid courseId required." }, { status: 400 });

    const supabase = await createSupabaseServerClient();
    const { data: course } = await supabase.from("courses").select("id,title,is_published")
      .eq("id", courseId).eq("is_published", true).maybeSingle();
    const { data: enrollment } = await supabase.from("enrollments").select("id")
      .eq("student_id", profile.id).eq("course_id", courseId).eq("status", "active").maybeSingle();
    if (!course || !enrollment) return NextResponse.json({ error: "Active course enrolment required." }, { status: 403 });

    const { data: modules, error: moduleError } = await supabase.from("course_modules").select("id")
      .eq("course_id", courseId);
    if (moduleError) throw moduleError;
    const moduleIds = (modules ?? []).map((m) => m.id);
    const { data: lessons, error: lessonError } = moduleIds.length
      ? await supabase.from("lessons").select("id,module_id").in("module_id", moduleIds)
      : { data: [], error: null };
    if (lessonError) throw lessonError;
    if (!lessons?.length) return NextResponse.json({ error: "Course has no lessons to certify." }, { status: 409 });
    const { data: completed, error: progressError } = await supabase.from("lesson_progress")
      .select("lesson_id").eq("student_id", profile.id).eq("course_id", courseId).eq("completed", true);
    if (progressError) throw progressError;
    const completedSet = new Set((completed ?? []).map((row) => row.lesson_id));
    const incomplete = lessons.filter((lesson) => !completedSet.has(lesson.id)).length;
    if (incomplete) return NextResponse.json({ error: "Complete every course lesson before requesting a certificate.", completed: lessons.length - incomplete, total: lessons.length }, { status: 409 });

    const { data: quizzes, error: quizError } = await supabase.from("quizzes").select("id")
      .eq("course_id", courseId).eq("is_published", true);
    if (quizError) throw quizError;
    if (quizzes?.length) {
      const { data: passed, error: passedError } = await supabase.from("quiz_attempts")
        .select("quiz_id").eq("student_id", profile.id).eq("passed", true).in("quiz_id", quizzes.map((q) => q.id));
      if (passedError) throw passedError;
      const passedIds = new Set((passed ?? []).map((row) => row.quiz_id));
      const missing = quizzes.filter((quiz) => !passedIds.has(quiz.id));
      if (missing.length) return NextResponse.json({ error: "Pass all published course quizzes before requesting your certificate.", pendingQuizzes: missing.length }, { status: 409 });
    }

    const admin = getSupabaseAdmin();
    const { data: existing, error: existingError } = await admin.from("certificates")
      .select("certificate_number,verification_code,issued_at,status")
      .eq("student_id", profile.id).eq("course_id", courseId).maybeSingle();
    if (existingError) throw existingError;
    let certificate = existing;
    if (!certificate) {
      const number = "CC-" + Date.now().toString(36).toUpperCase() + "-" + randomBytes(3).toString("hex").toUpperCase();
      const code = randomBytes(24).toString("hex");
      const { data, error } = await admin.from("certificates").insert({
        student_id: profile.id, course_id: courseId, certificate_number: number, verification_code: code, status: "valid",
      }).select("certificate_number,verification_code,issued_at,status").single();
      if (error) throw error;
      certificate = data;
    }
    return NextResponse.json({
      certificate: {
        certificateNumber: certificate.certificate_number,
        issuedAt: certificate.issued_at,
        status: certificate.status,
        verificationUrl: new URL("/verify-certificate/" + certificate.verification_code, req.nextUrl.origin).toString(),
      },
    }, { status: 201 });
  } catch (error) {
    console.error("Certificate issue failed:", error);
    return NextResponse.json({ error: "Unable to issue certificate right now." }, { status: 500 });
  }
}
