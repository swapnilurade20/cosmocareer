import {NextRequest,NextResponse} from "next/server";
import {requireAdmin} from "@/lib/admin";
import {connectDB} from "@/lib/db";
import Course from "@/models/Course";
import CourseModule from "@/models/CourseModule";
import Assignment from "@/models/Assignment";
import AuditLog from "@/models/AuditLog";
import {starterCurriculum,starterAssignments} from "@/lib/course-curriculum";
const catalogue=[
 {title:"Video Editing",slug:"video-editing",shortDescription:"Learn to edit reels, YouTube videos and advertisements.",description:"A practical beginner-friendly video editing programme with guided exercises and portfolio projects.",category:"Creative Skills"},
 {title:"Content Creator",slug:"content-creator",shortDescription:"Plan, produce and publish useful content for digital platforms.",description:"Learn niche selection, research, scripting, production, publishing and audience development.",category:"Content Creation"},
 {title:"AI Video Creation",slug:"ai-video-creation",shortDescription:"Create responsible AI-assisted videos from idea to final edit.",description:"Learn prompting, storyboarding, AI media generation, editing, quality checks and responsible publishing.",category:"Artificial Intelligence"}
];
export async function POST(req:NextRequest){
 const auth=await requireAdmin(req);if("error" in auth)return auth.error;
 try{
  await connectDB();
  const results=[];
  for(const item of catalogue){
   let course=await Course.findOne({slug:item.slug});
   let created=false;
   if(!course){
    course=await Course.create({...item,level:"beginner",durationWeeks:6,price:30000,language:"Bilingual",isPublished:true,createdBy:auth.session.userId});
    created=true;
   }else if(!course.isPublished){
    course.isPublished=true;await course.save();
   }
   let modulesAdded=0,lessonsAdded=0;
   const existing=await CourseModule.countDocuments({courseId:course._id});
   if(existing===0){
    const template=starterCurriculum[item.slug]||[];
    if(template.length){
     const docs=template.map((m,index)=>({...m,courseId:course!._id,order:index,lessons:m.lessons.map((l,li)=>({...l,order:li}))}));
     const modules=await CourseModule.insertMany(docs);
     modulesAdded=modules.length;lessonsAdded=modules.reduce((n,m)=>n+m.lessons.length,0);
    }
   }
   let assignmentsAdded=0;
   const taskTemplates=starterAssignments[item.slug]||[];
   const courseModules=await CourseModule.find({courseId:course._id}).sort({order:1}).select("_id").lean();
   for(const task of taskTemplates){
    const exists=await Assignment.exists({courseId:course._id,title:task.title});
    if(!exists){
     const module=courseModules[task.moduleIndex];
     await Assignment.create({courseId:course._id,moduleId:module?._id,title:task.title,instructions:task.instructions,maxScore:task.maxScore,isPublished:true,createdBy:auth.session.userId});
     assignmentsAdded++;
    }
   }
   results.push({title:course.title,slug:course.slug,created,published:course.isPublished,modulesAdded,lessonsAdded,assignmentsAdded});
  }
  await AuditLog.create({actorId:auth.session.userId,action:"course.flagship_catalogue.seeded",targetType:"course",details:{courses:results}});
  return NextResponse.json({message:"Flagship courses are ready.",courses:results},{status:200});
 }catch(error){
  console.error("[POST /api/admin/courses/seed-flagship]",error);
  return NextResponse.json({error:"Could not create the flagship courses. Check the database connection and try again."},{status:500});
 }
}