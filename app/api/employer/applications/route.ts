import {NextResponse} from "next/server";
import mongoose from "mongoose";
import {connectDB} from "@/lib/db";
import {getCurrentProfile} from "@/lib/supabase/profile";
import PlacementJob from "@/models/PlacementJob";
import JobApplication from "@/models/JobApplication";
import User from "@/models/User";
export async function GET(){try{const p=await getCurrentProfile();if(!p||p.role!=="employer"||!p.isActive||!mongoose.isValidObjectId(p.id))return NextResponse.json({error:"Employer account required."},{status:403});await connectDB();const jobs=await PlacementJob.find({ownerId:new mongoose.Types.ObjectId(p.id)}).select("_id").lean();if(!jobs.length)return NextResponse.json({applications:[]});const rows=await JobApplication.find({jobId:{$in:jobs.map(j=>j._id)}}).sort({updatedAt:-1}).limit(500).populate({path:"jobId",model:PlacementJob,select:"title company location"}).populate({path:"studentId",model:User,select:"name email phone"}).lean();return NextResponse.json({applications:rows.map(a=>{const j=a.jobId as any,s=a.studentId as any;return {_id:String(a._id),status:a.status,interviewAt:a.interviewAt,studentId:s?{name:s.name,email:s.email,phone:s.phone}:null,jobId:j?{title:j.title,company:j.company,location:j.location}:null,createdAt:a.createdAt,updatedAt:a.updatedAt};})});}catch(e){console.error("MongoDB employer applications:",e);return NextResponse.json({error:"Unable to load applications."},{status:503});}}
