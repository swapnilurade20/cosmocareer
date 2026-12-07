import {NextRequest,NextResponse} from "next/server";
import mongoose from "mongoose";
import {connectDB} from "@/lib/db";
import {getCurrentProfile} from "@/lib/supabase/profile";
import Course from "@/models/Course";
import CourseModule from "@/models/CourseModule";
import Enrollment from "@/models/Enrollment";
import LessonProgress from "@/models/LessonProgress";
export async function GET(_req:NextRequest,{params}:{params:Promise<{slug:string}>}){
 try{
  const {slug}=await params;if(!slug)return NextResponse.json({error:"A course slug is required."},{status:400});
  await connectDB();const course=await Course.findOne({slug,isPublished:true}).lean();
  if(!course)return NextResponse.json({error:"This course is not published or could not be found."},{status:404});
  const profile=await getCurrentProfile();let enrolled=false,completedLessonIds:string[]=[];
  if(profile&&mongoose.isValidObjectId(profile.id)){
   const studentId=new mongoose.Types.ObjectId(profile.id);
   const enrollment=await Enrollment.findOne({studentId,courseId:course._id,status:"active"}).select("_id").lean();enrolled=Boolean(enrollment);
   if(enrolled){const progress=await LessonProgress.find({studentId,courseId:course._id,completed:true}).select("lessonId").lean();completedLessonIds=progress.map(p=>String(p.lessonId));}
  }
  const modules=await CourseModule.find({courseId:course._id}).sort({order:1}).lean();
  const safeModules=modules.map(module=>({_id:String(module._id),title:module.title,description:module.description,order:module.order,lessons:module.lessons.filter(lesson=>enrolled||lesson.isPreview).sort((a,b)=>a.order-b.order).map(lesson=>({_id:String(lesson._id),title:lesson.title,description:lesson.description,durationMinutes:lesson.durationMinutes,isPreview:Boolean(lesson.isPreview),videoUrl:enrolled||lesson.isPreview?lesson.videoUrl??"":"",isCompleted:completedLessonIds.includes(String(lesson._id))}))}));
  const publicCourse={_id:String(course._id),id:String(course._id),title:course.title,slug:course.slug,short_description:course.shortDescription,description:course.description,category:course.category,level:course.level,duration_weeks:course.durationWeeks,price:course.price,language:course.language};
  return NextResponse.json({course:publicCourse,modules:safeModules,enrolled,lessonWarning:""},{headers:{"Cache-Control":"private, no-store, max-age=0"}});
 }catch(error){console.error("MongoDB course detail failed:",error);return NextResponse.json({error:"Course lessons are temporarily unavailable."},{status:503,headers:{"Cache-Control":"no-store"}});}
}
