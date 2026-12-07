import {NextRequest,NextResponse} from "next/server";
import mongoose from "mongoose";
import {connectDB} from "@/lib/db";
import {getCurrentProfile} from "@/lib/supabase/profile";
import JobApplication from "@/models/JobApplication";
import User from "@/models/User";
import PlacementJob from "@/models/PlacementJob";
export async function GET(req:NextRequest){const p=await getCurrentProfile();if(!p?.isActive||!(p.role==="admin"||p.permissions.includes("placements.manage")))return NextResponse.json({error:"Placement management permission required."},{status:403});try{await connectDB();const status=req.nextUrl.searchParams.get("status");const filter:any={};if(status)filter.status=status;const rows=await JobApplication.find(filter).sort({updatedAt:-1}).limit(500).populate({path:"studentId",model:User,select:"name email phone"}).populate({path:"jobId",model:PlacementJob,select:"title company location"}).lean();return NextResponse.json({applications:rows.map(a=>{const s=a.studentId as any,j=a.jobId as any;return {...a,_id:String(a._id),student_id:s?{full_name:s.name,email:s.email,phone:s.phone}:null,job_id:j?{title:j.title,company:j.company,location:j.location}:null,created_at:a.createdAt,updated_at:a.updatedAt};})});}catch(e){console.error("MongoDB admin applications:",e);return NextResponse.json({error:"Unable to load applications."},{status:503});}}
