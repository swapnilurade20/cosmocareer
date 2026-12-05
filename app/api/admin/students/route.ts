import {NextRequest,NextResponse} from "next/server";
import mongoose from "mongoose";
import {requirePermission} from "@/lib/admin";
import User from "@/models/User";
import Enrollment from "@/models/Enrollment";
import LessonProgress from "@/models/LessonProgress";
import AssignmentSubmission from "@/models/AssignmentSubmission";
import Certificate from "@/models/Certificate";

export async function GET(req:NextRequest){
  const auth=await requirePermission(req,"students.read");
  if("error" in auth)return auth.error;
  const students=await User.find({role:"student"}).select("name email phone isActive preferredLanguage createdAt").sort({createdAt:-1}).limit(500).lean();
  const ids=students.map(s=>s._id);
  const [enrollments,progress,submissions,certificates]=await Promise.all([
    Enrollment.find({studentId:{$in:ids}}).populate("courseId","title slug").sort({enrolledAt:-1}).lean(),
    LessonProgress.aggregate([{$match:{studentId:{$in:ids}}},{$group:{_id:"$studentId",completedLessons:{$sum:{$cond:["$completed",1,0]}},lessonsStarted:{$sum:1}}}]),
    AssignmentSubmission.find({studentId:{$in:ids}}).populate("assignmentId","title").sort({submittedAt:-1}).lean(),
    Certificate.find({studentId:{$in:ids}}).populate("courseId","title").sort({issuedAt:-1}).lean()
  ]);
  const progressByStudent=new Map(progress.map(p=>[String(p._id),p]));
  const enrollmentByStudent=new Map<string,any[]>();
  for(const e of enrollments){const key=String(e.studentId);const list=enrollmentByStudent.get(key)||[];list.push(e);enrollmentByStudent.set(key,list);}
  const submissionByStudent=new Map<string,any[]>();
  for(const s of submissions){const key=String(s.studentId);const list=submissionByStudent.get(key)||[];list.push(s);submissionByStudent.set(key,list);}
  const certificateByStudent=new Map<string,any[]>();
  for(const c of certificates){const key=String(c.studentId);const list=certificateByStudent.get(key)||[];list.push(c);certificateByStudent.set(key,list);}
  const data=students.map(s=>({
    _id:String(s._id),name:s.name,email:s.email,phone:s.phone||"",isActive:s.isActive,
    preferredLanguage:s.preferredLanguage,createdAt:s.createdAt,
    progress:progressByStudent.get(String(s._id))||{completedLessons:0,lessonsStarted:0},
    enrollments:(enrollmentByStudent.get(String(s._id))||[]).map(e=>({id:String(e._id),status:e.status,source:e.source,enrolledAt:e.enrolledAt,completedAt:e.completedAt,course:e.courseId&&typeof e.courseId==="object"?{title:(e.courseId as any).title,slug:(e.courseId as any).slug}:null})),
    submissions:(submissionByStudent.get(String(s._id))||[]).map(x=>({id:String(x._id),title:(x.assignmentId as any)?.title||"Assignment",status:x.status,score:x.score,submittedAt:x.submittedAt,feedback:x.feedback||""})),
    certificates:(certificateByStudent.get(String(s._id))||[]).map(x=>({id:String(x._id),course:(x.courseId as any)?.title||"Course",number:x.certificateNumber,status:x.status,issuedAt:x.issuedAt}))
  }));
  return NextResponse.json({students:data,summary:{total:data.length,active:data.filter(s=>s.isActive).length,inactive:data.filter(s=>!s.isActive).length,enrolled:data.filter(s=>s.enrollments.some(e=>e.status==="active")).length}});
}
