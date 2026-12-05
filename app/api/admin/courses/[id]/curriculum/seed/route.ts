import {NextRequest,NextResponse} from "next/server";
import mongoose from "mongoose";
import {requireAdmin} from "@/lib/admin";
import {connectDB} from "@/lib/db";
import Course from "@/models/Course";
import CourseModule from "@/models/CourseModule";
import {starterCurriculum} from "@/lib/course-curriculum";
import AuditLog from "@/models/AuditLog";
export async function POST(req:NextRequest,{params}:{params:Promise<{id:string}>}){
 const auth=await requireAdmin(req);if("error" in auth)return auth.error;
 const {id}=await params;if(!mongoose.isValidObjectId(id))return NextResponse.json({error:"Invalid course id."},{status:400});
 await connectDB();const course=await Course.findById(id).select("_id slug title");if(!course)return NextResponse.json({error:"Course not found."},{status:404});
 const template=starterCurriculum[course.slug];if(!template)return NextResponse.json({error:"No starter curriculum is available for this course yet."},{status:404});
 const existing=await CourseModule.countDocuments({courseId:id});if(existing>0)return NextResponse.json({error:"This course already has curriculum modules. Existing content was not changed."},{status:409});
 const docs=template.map((m,index)=>({...m,courseId:course._id,order:index,lessons:m.lessons.map((l,li)=>({...l,order:li}))}));
 const modules=await CourseModule.insertMany(docs);
 await AuditLog.create({actorId:auth.session.userId,action:"curriculum.starter_seeded",targetType:"course",targetId:id,details:{slug:course.slug,moduleCount:modules.length,lessonCount:modules.reduce((n,m)=>n+m.lessons.length,0)}});
 return NextResponse.json({message:"Starter curriculum added.",moduleCount:modules.length,lessonCount:modules.reduce((n,m)=>n+m.lessons.length,0)},{status:201});
}