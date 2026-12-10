import {NextRequest,NextResponse} from "next/server";
import mongoose from "mongoose";
import {connectDB} from "@/lib/db";
import {getCurrentProfile} from "@/lib/supabase/profile";
import Enrollment from "@/models/Enrollment";
import Course from "@/models/Course";
import LessonProgress from "@/models/LessonProgress";
import User from "@/models/User";
import { sendCosmoEmail } from "@/lib/email";
export async function GET(){
 try{
  const profile=await getCurrentProfile();if(!profile)return NextResponse.json({error:"Please sign in."},{status:401});
  if(!mongoose.isValidObjectId(profile.id))return NextResponse.json({error:"Invalid account."},{status:401});
  await connectDB();const studentId=new mongoose.Types.ObjectId(profile.id);
  const rows=await Enrollment.find({studentId}).sort({enrolledAt:-1}).populate({path:"courseId",model:Course,select:"title slug shortDescription category level durationWeeks language price"}).lean();
  const courseIds=rows.map(r=>r.courseId&&typeof r.courseId==="object"&&"_id" in r.courseId?r.courseId._id:null).filter(Boolean);
  const progressRows=courseIds.length?await LessonProgress.find({studentId,courseId:{$in:courseIds}}).select("courseId completed").lean():[];
  const counts=new Map<string,{completed:number;lessonsStarted:number}>();
  for(const row of progressRows){const key=String(row.courseId);const v=counts.get(key)??{completed:0,lessonsStarted:0};v.lessonsStarted++;if(row.completed)v.completed++;counts.set(key,v);}
  const enrollments=rows.map(row=>{const c=row.courseId as any;return {_id:String(row._id),courseId:c?{_id:String(c._id),title:c.title,slug:c.slug,shortDescription:c.shortDescription,category:c.category,level:c.level,durationWeeks:c.durationWeeks,language:c.language,price:c.price}:null,enrolledAt:row.enrolledAt,status:row.status,source:row.source};});
  return NextResponse.json({enrollments,progress:[...counts.entries()].map(([courseId,v])=>({_id:courseId,completed:v.completed,lessonsStarted:v.lessonsStarted}))});
 }catch(error){console.error("MongoDB enrolments GET:",error);return NextResponse.json({error:"Unable to load your enrolments."},{status:503});}
}
export async function POST(req:NextRequest){
 try{
  const profile=await getCurrentProfile();if(!profile)return NextResponse.json({error:"Please sign in."},{status:401});
  if(!mongoose.isValidObjectId(profile.id))return NextResponse.json({error:"Invalid account."},{status:401});
  const body=await req.json().catch(()=>({}));const courseId=typeof body.courseId==="string"?body.courseId:"";
  if(!mongoose.isValidObjectId(courseId))return NextResponse.json({error:"A valid courseId is required."},{status:400});
  await connectDB();const course=await Course.findOne({_id:courseId,isPublished:true}).select("price").lean();
  if(!course)return NextResponse.json({error:"Course is unavailable."},{status:404});
  if(course.price>0)return NextResponse.json({error:"This is a paid course. Complete secure checkout before enrolment."},{status:402});
  const studentId=new mongoose.Types.ObjectId(profile.id),courseObjectId=new mongoose.Types.ObjectId(courseId);
  const existing=await Enrollment.findOne({studentId,courseId:courseObjectId});
  if(existing?.status==="active")return NextResponse.json({error:"You are already enrolled in this course."},{status:409});
  const enrollment=await Enrollment.findOneAndUpdate({studentId,courseId:courseObjectId},{$set:{status:"active",source:"free",enrolledAt:new Date(),completedAt:null}},{upsert:true,new:true,runValidators:true});
  try { const [student,courseDetails]=await Promise.all([User.findById(studentId).select("name email").lean(),Course.findById(courseObjectId).select("title").lean()]); if(student?.email) await sendCosmoEmail({to:student.email,name:student.name,subject:"Your free course is ready",heading:"Enrolment confirmed",message:"You are enrolled in "+(courseDetails?.title||"your course")+". Start learning from your dashboard.",actionUrl:new URL("/dashboard",req.nextUrl.origin).toString(),actionLabel:"Start learning"}); } catch(emailError) { console.error("Free enrolment email failed:",emailError); }
  return NextResponse.json({enrollment:{_id:String(enrollment?._id),studentId:String(studentId),courseId:String(courseObjectId),status:enrollment?.status,source:enrollment?.source}},{status:201});
 }catch(error){console.error("MongoDB enrolment POST:",error);return NextResponse.json({error:"Unable to enrol you right now."},{status:503});}
}
