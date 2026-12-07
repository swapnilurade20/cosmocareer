import {NextRequest,NextResponse} from "next/server";
import {z} from "zod";
import mongoose from "mongoose";
import {connectDB} from "@/lib/db";
import {getCurrentProfile} from "@/lib/supabase/profile";
import PlacementJob from "@/models/PlacementJob";
import JobApplication from "@/models/JobApplication";
import Notification from "@/models/Notification";
const schema=z.object({resumeUrl:z.string().url().max(1500).optional().or(z.literal("")),coverLetter:z.string().max(5000).optional()});
export async function POST(req:NextRequest,{params}:{params:Promise<{id:string}>}){try{
 const p=await getCurrentProfile();if(!p||p.role!=="student"||!p.isActive||!mongoose.isValidObjectId(p.id))return NextResponse.json({error:"Active student account required."},{status:403});
 const {id}=await params;if(!mongoose.isValidObjectId(id))return NextResponse.json({error:"Invalid job."},{status:400});
 const parsed=schema.safeParse(await req.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:"Check your application details."},{status:400});
 await connectDB();const job=await PlacementJob.findOne({_id:id,isPublished:true}).lean();if(!job||(job.applyBy&&job.applyBy.getTime()<Date.now()))return NextResponse.json({error:"This opportunity is unavailable or closed."},{status:404});
 const studentId=new mongoose.Types.ObjectId(p.id);if(await JobApplication.exists({jobId:job._id,studentId}))return NextResponse.json({error:"You have already applied for this opportunity."},{status:409});
 const application=await JobApplication.create({jobId:job._id,studentId,resumeUrl:parsed.data.resumeUrl||undefined,coverLetter:parsed.data.coverLetter||"",status:"applied",statusHistory:[{status:"applied",changedBy:p.id,note:"Application submitted",changedAt:new Date()}]});
 await Notification.create({userId:studentId,title:"Application submitted",message:"Your application for "+job.title+" at "+job.company+" has been received.",href:"/dashboard",category:"placement"});
 return NextResponse.json({application:{id:String(application._id),status:application.status}},{status:201});
}catch(e){if((e as any)?.code===11000)return NextResponse.json({error:"You have already applied for this opportunity."},{status:409});console.error("MongoDB placement application:",e);return NextResponse.json({error:"Unable to submit your application."},{status:503});}}
