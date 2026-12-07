import {NextRequest,NextResponse} from "next/server";
import mongoose from "mongoose";
import {connectDB} from "@/lib/db";
import {getCurrentProfile} from "@/lib/supabase/profile";
import Course from "@/models/Course";
import Enrollment from "@/models/Enrollment";
import CourseModule from "@/models/CourseModule";
import Assignment from "@/models/Assignment";
import AssignmentSubmission from "@/models/AssignmentSubmission";
import Quiz from "@/models/Quiz";
import QuizAttempt from "@/models/QuizAttempt";
import Certificate from "@/models/Certificate";
import ProgrammeRecord from "@/models/ProgrammeRecord";
import LessonProgress from "@/models/LessonProgress";
import Batch from "@/models/Batch";
import Attendance from "@/models/Attendance";

export async function GET(req:NextRequest){
 try{
  const profile=await getCurrentProfile();if(!profile)return NextResponse.json({error:"Please sign in."},{status:401});
  if(profile.role!=="student"||!mongoose.isValidObjectId(profile.id))return NextResponse.json({error:"Student account required."},{status:403});
  const courseId=req.nextUrl.searchParams.get("courseId");if(!courseId||!mongoose.isValidObjectId(courseId))return NextResponse.json({error:"Valid courseId required."},{status:400});
  await connectDB();const studentId=new mongoose.Types.ObjectId(profile.id),courseObjectId=new mongoose.Types.ObjectId(courseId);
  const enrollment=await Enrollment.findOne({studentId,courseId:courseObjectId,status:"active"}).lean();
  if(!enrollment)return NextResponse.json({error:"Active enrolment required."},{status:403});
  const [course,modules,assignments,quizzes,certificate,record,progress]=await Promise.all([
   Course.findById(courseObjectId).select("title slug").lean(),
   CourseModule.find({courseId:courseObjectId}).sort({order:1}).lean(),
   Assignment.find({courseId:courseObjectId,isPublished:true}).lean(),
   Quiz.find({courseId:courseObjectId,isPublished:true}).lean(),
   Certificate.findOne({studentId,courseId:courseObjectId,status:"valid"}).lean(),
   ProgrammeRecord.findOne({studentId,courseId:courseObjectId}).lean(),
   LessonProgress.find({studentId,courseId:courseObjectId}).lean()
  ]);
  if(!course)return NextResponse.json({error:"Course not found."},{status:404});
  const lessons=modules.flatMap(m=>m.lessons.map(l=>({_id:l._id,moduleId:m._id,title:l.title})));
  const [submissions,attempts,batches]=await Promise.all([
   assignments.length?AssignmentSubmission.find({studentId,assignmentId:{$in:assignments.map(a=>a._id)}}).lean():[],
   quizzes.length?QuizAttempt.find({studentId,quizId:{$in:quizzes.map(q=>q._id)}}).sort({submittedAt:-1}).lean():[],
   Batch.find({courseId:courseObjectId,studentIds:studentId,status:{$in:["upcoming","active"]}}).sort({startDate:-1}).limit(1).lean()
  ]);
  const batch=batches[0]??null;
  const attendance=batch?await Attendance.find({batchId:batch._id,studentId}).sort({sessionDate:1}).lean():[];
  const completed=progress.filter(p=>p.completed).length;
  const attendanceCount=attendance.filter(a=>["present","late"].includes(a.status)).length;
  const attendancePercent=attendance.length?Math.round(attendanceCount/attendance.length*100):null;
  const quizStatus=quizzes.map(q=>{const own=attempts.filter(a=>String(a.quizId)===String(q._id));return {_id:String(q._id),title:q.title,passPercent:q.passPercent,attemptsAllowed:q.attemptsAllowed,attemptsUsed:own.length,passed:own.some(a=>a.passed),latestScore:own[0]?.scorePercent??null};});
  const projectStatus=assignments.map(a=>{const s=submissions.find(x=>String(x.assignmentId)===String(a._id));return {_id:String(a._id),title:a.title,status:s?.status??"not_submitted",score:s?.score??null,feedback:s?.feedback??"",attemptCount:s?.attemptCount??0};});
  const totalLessons=lessons.length,allQuizzesPassed=quizStatus.every(q=>q.passed),allProjectsApproved=projectStatus.every(p=>p.status==="graded");
  const requirements={lessonsComplete:totalLessons>0&&completed===totalLessons,quizzesPassed:allQuizzesPassed,projectsApproved:allProjectsApproved,attendanceMet:attendancePercent===null||attendancePercent>=75,resumeSubmitted:Boolean(record?.resumeSubmitted),finalAssessmentDone:Boolean(record?.finalAssessmentDone)};
  const certificateEligible=Object.values(requirements).every(Boolean);
  return NextResponse.json({
   course:{_id:String(course._id),title:course.title,slug:course.slug},
   enrollment:{_id:String(enrollment._id),status:enrollment.status,enrolledAt:enrollment.enrolledAt},
   batch:batch?{name:batch.name,startDate:batch.startDate,status:batch.status}:null,
   lessons:{total:totalLessons,completed,percent:totalLessons?Math.round(completed/totalLessons*100):0,completionThreshold:90},
   quizzes:quizStatus,projects:projectStatus,
   attendance:{sessions:attendance.length,present:attendanceCount,percent:attendancePercent,requiredPercent:75},
   certificate:{issued:Boolean(certificate),certificateNumber:certificate?.certificateNumber??null,eligible:certificateEligible,requirements},
   milestones:{resumeSubmitted:Boolean(record?.resumeSubmitted),resumeUrl:record?.resumeUrl??"",finalAssessmentDone:Boolean(record?.finalAssessmentDone),finalAssessmentScore:record?.finalAssessmentScore??null,mockInterviewCount:record?.mockInterviewCount??0,actionPlanCompleted:Boolean(record?.actionPlanCompleted),placementReady:(record?.mockInterviewCount??0)>=3&&Boolean(record?.actionPlanCompleted),placementSupportMonths:record?.placementSupportMonths??3},
   phases:{coreSkills:"days 1–15",careerSkills:"days 16–25",resume:"day 26",finalAssessment:"days 27–30",mockInterviews:"days 31–40",placementSupport:"after day 40"}
  });
 }catch(error){console.error("MongoDB student programme dashboard:",error);return NextResponse.json({error:"Unable to load your programme dashboard."},{status:503});}
}
