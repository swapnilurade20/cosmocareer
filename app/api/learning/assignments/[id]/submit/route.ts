import {NextRequest,NextResponse} from "next/server";
import {z} from "zod";
import mongoose from "mongoose";
import {connectDB} from "@/lib/db";
import {getCurrentProfile} from "@/lib/supabase/profile";
import Assignment from "@/models/Assignment";
import Enrollment from "@/models/Enrollment";
import AssignmentSubmission from "@/models/AssignmentSubmission";
const schema=z.object({text:z.string().trim().max(12000).default(""),attachmentUrl:z.string().url().max(1000).or(z.literal("")).default("")}).refine(v=>v.text.length>0||v.attachmentUrl.length>0);
export async function POST(req:NextRequest,{params}:{params:Promise<{id:string}>}){
 try{
  const profile=await getCurrentProfile();if(!profile)return NextResponse.json({error:"Please sign in."},{status:401});
  const {id}=await params;const parsed=schema.safeParse(await req.json().catch(()=>null));
  if(!mongoose.isValidObjectId(id)||!mongoose.isValidObjectId(profile.id))return NextResponse.json({error:"Invalid assignment."},{status:400});
  if(!parsed.success)return NextResponse.json({error:"Provide written work or a valid attachment URL."},{status:400});
  await connectDB();const assignment=await Assignment.findOne({_id:id,isPublished:true}).lean();if(!assignment)return NextResponse.json({error:"Assignment unavailable."},{status:404});
  const studentId=new mongoose.Types.ObjectId(profile.id);
  const enrollment=await Enrollment.findOne({studentId,courseId:assignment.courseId,status:"active"}).select("_id").lean();if(!enrollment)return NextResponse.json({error:"Enrolment required."},{status:403});
  if(assignment.dueAt&&assignment.dueAt<new Date())return NextResponse.json({error:"Submission deadline has passed."},{status:409});
  const existing=await AssignmentSubmission.findOne({assignmentId:assignment._id,studentId});
  if(existing?.status==="graded")return NextResponse.json({error:"This project has already been graded. Contact your teacher for help."},{status:409});
  if((existing?.attemptCount??0)>=3)return NextResponse.json({error:"You have used all 3 submissions. Contact your teacher for help."},{status:409});
  const payload={text:parsed.data.text,attachmentUrl:parsed.data.attachmentUrl,status:"submitted" as const,submittedAt:new Date(),attemptCount:(existing?.attemptCount??0)+1,score:undefined,feedback:"",gradedBy:undefined,gradedAt:undefined};
  const submission=existing?Object.assign(existing,payload):new AssignmentSubmission({assignmentId:assignment._id,studentId,...payload});
  await submission.save();
  return NextResponse.json({submission:{id:String(submission._id),assignment_id:String(assignment._id),status:submission.status,submitted_at:submission.submittedAt,attempt_count:submission.attemptCount},attemptsUsed:submission.attemptCount,attemptsAllowed:3},{status:201});
 }catch(error){console.error("MongoDB assignment submission:",error);return NextResponse.json({error:"Unable to submit this assignment right now."},{status:503});}
}
