import {NextRequest,NextResponse} from "next/server";
import {randomBytes} from "node:crypto";
import mongoose from "mongoose";
import {connectDB} from "@/lib/db";
import {getCurrentProfile} from "@/lib/supabase/profile";
import Course from "@/models/Course";
import CourseModule from "@/models/CourseModule";
import Enrollment from "@/models/Enrollment";
import LessonProgress from "@/models/LessonProgress";
import Quiz from "@/models/Quiz";
import QuizAttempt from "@/models/QuizAttempt";
import Certificate from "@/models/Certificate";
import User from "@/models/User";
import { sendCosmoEmail } from "@/lib/email";
export async function POST(req:NextRequest){
 try{
  const profile=await getCurrentProfile();if(!profile)return NextResponse.json({error:"Please sign in."},{status:401});
  const body=await req.json().catch(()=>({}));const courseId=typeof body.courseId==="string"?body.courseId:"";
  if(!mongoose.isValidObjectId(courseId)||!mongoose.isValidObjectId(profile.id))return NextResponse.json({error:"Valid courseId required."},{status:400});
  await connectDB();const course=await Course.findOne({_id:courseId,isPublished:true}).select("_id title").lean();
  const studentId=new mongoose.Types.ObjectId(profile.id),courseObjectId=new mongoose.Types.ObjectId(courseId);
  const enrollment=course?await Enrollment.findOne({studentId,courseId:courseObjectId,status:"active"}).select("_id").lean():null;
  if(!course||!enrollment)return NextResponse.json({error:"Active course enrolment required."},{status:403});
  const modules=await CourseModule.find({courseId:courseObjectId}).select("lessons._id").lean();
  const lessonIds=modules.flatMap(m=>m.lessons.map(l=>l._id)).filter(Boolean);
  if(!lessonIds.length)return NextResponse.json({error:"Course has no lessons to certify."},{status:409});
  const completed=await LessonProgress.find({studentId,courseId:courseObjectId,completed:true}).select("lessonId").lean();
  const completedSet=new Set(completed.map(p=>String(p.lessonId)));
  const incomplete=lessonIds.filter(id=>!completedSet.has(String(id))).length;
  if(incomplete)return NextResponse.json({error:"Complete every course lesson before requesting a certificate.",completed:lessonIds.length-incomplete,total:lessonIds.length},{status:409});
  const quizzes=await Quiz.find({courseId:courseObjectId,isPublished:true}).select("_id").lean();
  if(quizzes.length){const passed=await QuizAttempt.find({studentId,quizId:{$in:quizzes.map(q=>q._id)},passed:true}).distinct("quizId");const passedSet=new Set(passed.map(String));const missing=quizzes.filter(q=>!passedSet.has(String(q._id)));if(missing.length)return NextResponse.json({error:"Pass all published course quizzes before requesting your certificate.",pendingQuizzes:missing.length},{status:409});}
  let certificate=await Certificate.findOne({studentId,courseId:courseObjectId}).lean();
  const newlyIssued=!certificate;
  if(!certificate){const certificateNumber="CC-"+Date.now().toString(36).toUpperCase()+"-"+randomBytes(3).toString("hex").toUpperCase();const verificationCode=randomBytes(24).toString("hex");certificate=await Certificate.findOneAndUpdate({studentId,courseId:courseObjectId},{$setOnInsert:{studentId,courseId:courseObjectId,certificateNumber,verificationCode,status:"valid",issuedAt:new Date()}},{upsert:true,new:true}).lean();}
  const verificationUrl=new URL("/verify-certificate/"+certificate.verificationCode,req.nextUrl.origin).toString();
  if(newlyIssued){ try { const student=await User.findById(studentId).select("name email").lean(); if(student?.email) await sendCosmoEmail({to:student.email,name:student.name,subject:"Your CosmoCareer certificate is ready",heading:"Congratulations on completing your course!",message:"Your certificate "+certificate.certificateNumber+" has been issued for "+course.title+". You can share its verification link.",actionUrl:verificationUrl,actionLabel:"Verify certificate"}); } catch(emailError) { console.error("Certificate email failed:",emailError); } }
  return NextResponse.json({certificate:{certificateNumber:certificate.certificateNumber,issuedAt:certificate.issuedAt,status:certificate.status,verificationUrl}},{status:201});
 }catch(error){console.error("MongoDB certificate issue:",error);return NextResponse.json({error:"Unable to issue certificate right now."},{status:503});}
}
