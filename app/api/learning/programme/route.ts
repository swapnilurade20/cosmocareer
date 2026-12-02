import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/supabase/profile";

const UUID = z.string().uuid();

export async function GET(req: NextRequest) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
    if (profile.role !== "student") return NextResponse.json({ error: "Student account required." }, { status: 403 });
    const courseId = UUID.safeParse(req.nextUrl.searchParams.get("courseId"));
    if (!courseId.success) return NextResponse.json({ error: "Valid courseId required." }, { status: 400 });

    const supabase = await createSupabaseServerClient();
    const { data: enrollment, error: enrollmentError } = await supabase.from("enrollments")
      .select("*").eq("student_id", profile.id).eq("course_id", courseId.data).eq("status", "active").maybeSingle();
    if (enrollmentError || !enrollment) return NextResponse.json({ error: "Active enrolment required." }, { status: 403 });

    const [courseResult, moduleResult, assignmentResult, quizResult, certificateResult, recordResult, progressResult] = await Promise.all([
      supabase.from("courses").select("id,title,slug").eq("id", courseId.data).maybeSingle(),
      supabase.from("course_modules").select("id,title,description,sort_order").eq("course_id", courseId.data).order("sort_order"),
      supabase.from("assignments").select("id,title,instructions,due_at,max_score").eq("course_id", courseId.data).eq("is_published", true),
      supabase.from("quizzes").select("id,title,pass_percent,attempts_allowed").eq("course_id", courseId.data).eq("is_published", true),
      supabase.from("certificates").select("certificate_number,status").eq("student_id", profile.id).eq("course_id", courseId.data).maybeSingle(),
      supabase.from("programme_records").select("*").eq("student_id", profile.id).eq("course_id", courseId.data).maybeSingle(),
      supabase.from("lesson_progress").select("lesson_id,completed,progress_percent").eq("student_id", profile.id).eq("course_id", courseId.data),
    ]);
    for (const result of [courseResult,moduleResult,assignmentResult,quizResult,certificateResult,recordResult,progressResult]) {
      if (result.error) throw result.error;
    }
    const course = courseResult.data;
    const modules = moduleResult.data ?? [];
    const assignments = assignmentResult.data ?? [];
    const quizzes = quizResult.data ?? [];
    const record = recordResult.data;
    const [lessonResult, submissionResult, attemptResult, membershipResult] = await Promise.all([
      modules.length ? supabase.from("lessons").select("id,module_id,title").in("module_id", modules.map(m => m.id)) : Promise.resolve({data:[],error:null}),
      assignments.length ? supabase.from("assignment_submissions").select("assignment_id,status,score,feedback,attempt_count,submitted_at").eq("student_id", profile.id).in("assignment_id", assignments.map(a => a.id)) : Promise.resolve({data:[],error:null}),
      quizzes.length ? supabase.from("quiz_attempts").select("quiz_id,score_percent,passed,submitted_at").eq("student_id", profile.id).in("quiz_id", quizzes.map(q => q.id)).order("submitted_at",{ascending:false}) : Promise.resolve({data:[],error:null}),
      supabase.from("batch_students").select("batch_id").eq("student_id", profile.id),
    ]);
    for (const result of [lessonResult,submissionResult,attemptResult,membershipResult]) if (result.error) throw result.error;
    const lessons = lessonResult.data ?? [];
    const batchIds = (membershipResult.data ?? []).map(row => row.batch_id);
    const batchResult = batchIds.length
      ? await supabase.from("batches").select("id,name,start_date,status").eq("course_id",courseId.data).in("id",batchIds).in("status",["upcoming","active"]).order("start_date",{ascending:false}).limit(1).maybeSingle()
      : {data:null,error:null};
    if (batchResult.error) throw batchResult.error;
    const batch = batchResult.data;
    const attendanceResult = batch
      ? await supabase.from("attendance").select("status,session_date").eq("batch_id",batch.id).eq("student_id",profile.id)
      : {data:[],error:null};
    if (attendanceResult.error) throw attendanceResult.error;

    const progress = progressResult.data ?? [];
    const submissions = submissionResult.data ?? [];
    const attempts = attemptResult.data ?? [];
    const attendance = attendanceResult.data ?? [];
    const completed = progress.filter(p => p.completed).length;
    const attendanceCount = attendance.filter(a => ["present","late"].includes(a.status)).length;
    const attendancePercent = attendance.length ? Math.round(attendanceCount / attendance.length * 100) : null;
    const quizStatus = quizzes.map(q => {
      const ownAttempts = attempts.filter(a => a.quiz_id === q.id);
      return {_id:q.id,title:q.title,passPercent:q.pass_percent,attemptsAllowed:q.attempts_allowed,attemptsUsed:ownAttempts.length,passed:ownAttempts.some(a=>a.passed),latestScore:ownAttempts[0]?.score_percent ?? null};
    });
    const projectStatus = assignments.map(a => {
      const submission = submissions.find(s => s.assignment_id === a.id);
      return {_id:a.id,title:a.title,status:submission?.status ?? "not_submitted",score:submission?.score ?? null,feedback:submission?.feedback ?? "",attemptCount:submission?.attempt_count ?? 0};
    });
    const totalLessons = lessons.length;
    const allQuizzesPassed = quizStatus.every(q=>q.passed);
    const allProjectsApproved = projectStatus.every(p=>p.status==="graded");
    const requirements = {
      lessonsComplete: totalLessons > 0 && completed === totalLessons,
      quizzesPassed: allQuizzesPassed,
      projectsApproved: allProjectsApproved,
      attendanceMet: attendancePercent === null || attendancePercent >= 75,
      resumeSubmitted: Boolean(record?.resume_submitted),
      finalAssessmentDone: Boolean(record?.final_assessment_done),
    };
    const certificateEligible = Object.values(requirements).every(Boolean);
    return NextResponse.json({
      course,enrollment,
      batch:batch?{name:batch.name,startDate:batch.start_date,status:batch.status}:null,
      lessons:{total:totalLessons,completed,percent:totalLessons?Math.round(completed/totalLessons*100):0,completionThreshold:90},
      quizzes:quizStatus,projects:projectStatus,
      attendance:{sessions:attendance.length,present:attendanceCount,percent:attendancePercent,requiredPercent:75},
      certificate:{issued:Boolean(certificateResult.data && certificateResult.data.status==="valid"),certificateNumber:certificateResult.data?.certificate_number ?? null,eligible:certificateEligible,requirements},
      milestones:{resumeSubmitted:Boolean(record?.resume_submitted),resumeUrl:record?.resume_url ?? "",finalAssessmentDone:Boolean(record?.final_assessment_done),finalAssessmentScore:record?.final_assessment_score ?? null,mockInterviewCount:record?.mock_interview_count ?? 0,actionPlanCompleted:Boolean(record?.action_plan_completed),placementReady:(record?.mock_interview_count ?? 0)>=3&&Boolean(record?.action_plan_completed),placementSupportMonths:record?.placement_support_months ?? 3},
      phases:{coreSkills:"days 1–15",careerSkills:"days 16–25",resume:"day 26",finalAssessment:"days 27–30",mockInterviews:"days 31–40",placementSupport:"after day 40"}
    });
  } catch (error) {
    console.error("Student programme dashboard failed:", error);
    return NextResponse.json({ error: "Unable to load your programme dashboard." }, { status: 503 });
  }
}
