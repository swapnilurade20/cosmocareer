import {NextResponse} from "next/server";
import mongoose from "mongoose";
import {connectDB} from "@/lib/db";
import {getCurrentProfile} from "@/lib/supabase/profile";
import JobApplication from "@/models/JobApplication";
import PlacementJob from "@/models/PlacementJob";
export async function GET(){try{const p=await getCurrentProfile();if(!p||p.role!=="student"||!p.isActive||!mongoose.isValidObjectId(p.id))return NextResponse.json({error:"Active student account required."},{status:403});await connectDB();const rows=await JobApplication.find({studentId:new mongoose.Types.ObjectId(p.id)}).sort({createdAt:-1}).populate({path:"jobId",model:PlacementJob,select:"title company location employmentType"}).lean();return NextResponse.json({applications:rows.map(a=>{const j=a.jobId as any;return {id:String(a._id),resume_url:a.resumeUrl,cover_letter:a.coverLetter,status:a.status,interview_at:a.interviewAt??null,status_history:a.statusHistory,created_at:a.createdAt,placement_jobs:j?{title:j.title,company:j.company,location:j.location,employment_type:j.employmentType}:null};})});}catch(e){console.error("MongoDB student applications:",e);return NextResponse.json({error:"Unable to load your applications."},{status:503});}}
