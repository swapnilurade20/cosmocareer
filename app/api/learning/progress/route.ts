import {NextRequest,NextResponse} from "next/server";
import {z} from "zod";
import mongoose from "mongoose";
import {connectDB} from "@/lib/db";
import {getCurrentProfile} from "@/lib/supabase/profile";
import Enrollment from "@/models/Enrollment";
import CourseModule from "@/models/CourseModule";
import LessonProgress from "@/models/LessonProgress";
const schema=z.object({courseId:z.string().min(1),moduleId:z.string().min(1),lessonId:z.string().min(1),watchedSeconds:z.number().int().min(0).max(86400),durationSeconds:z.number().int().min(0).max(86400)});
export async function POST(req:NextRequest){
 try{
  const profile=await getCurrentProfile();if(!profile)return NextResponse.json({error:"Please sign in."},{status:401});
  const parsed=schema.safeParse(await req.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:"Invalid lesson progress data."},{status:400});
  const {courseId,moduleId,lessonId,watchedSeconds,durationSeconds}=parsed.data;
  if(![courseId,moduleId,lessonId,profile.id].every(mongoose.isValidObjectId))return NextResponse.json({error:"Invalid course, module or lesson."},{status:400});
  await connectDB();
  const studentId=new mongoose.Types.ObjectId(profile.id),courseObjectId=new mongoose.Types.ObjectId(courseId);
  const enrollment=await Enrollment.findOne({studentId,courseId:courseObjectId,status:"active"});
  if(!enrollment)return NextResponse.json({error:"You are not enrolled in this course."},{status:403});
  const module=await CourseModule.findOne({_id:moduleId,courseId:courseObjectId});
  if(!module)return NextResponse.json({error:"Module not found in this course."},{status:404});
  const lesson=module.lessons.find(item=>String(item._id)===lessonId);
  if(!lesson)return NextResponse.json({error:"Lesson not found in this module."},{status:404});
  const duration=durationSeconds||(lesson.durationMinutes??0)*60;
  const percent=duration>0?Math.min(100,Math.floor(watchedSeconds/duration*100)):0;
  const existing=await LessonProgress.findOne({studentId,lessonId:new mongoose.Types.ObjectId(lessonId)});
  const bestWatched=Math.max(watchedSeconds,existing?.watchedSeconds??0);
  const bestPercent=Math.max(percent,existing?.progressPercent??0);
  const progress=await LessonProgress.findOneAndUpdate(
   {studentId,lessonId:new mongoose.Types.ObjectId(lessonId)},
   {$set:{courseId:courseObjectId,moduleId:new mongoose.Types.ObjectId(moduleId),watchedSeconds:bestWatched,durationSeconds:duration,progressPercent:bestPercent,completed:Boolean(existing?.completed)||bestPercent>=90,lastWatchedAt:new Date()}},
   {upsert:true,new:true,runValidators:true}
  ).lean();
  return NextResponse.json({progress:{_id:String(progress?._id),watched_seconds:progress?.watchedSeconds,progress_percent:progress?.progressPercent,completed:progress?.completed},completionThreshold:90});
 }catch(error){console.error("MongoDB lesson progress failed:",error);return NextResponse.json({error:"Unable to save lesson progress."},{status:503});}
}
