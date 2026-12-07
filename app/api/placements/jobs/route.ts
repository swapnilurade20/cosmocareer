import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import PlacementJob from "@/models/PlacementJob";
import { getCurrentProfile } from "@/lib/supabase/profile";

export async function GET(){
  try{
    const profile=await getCurrentProfile();
    if(!profile||profile.role!=="student"||!profile.isActive)return NextResponse.json({error:"Active student account required."},{status:403});
    await connectDB();
    const jobs=await PlacementJob.find({isPublished:true,$or:[{applyBy:null},{applyBy:{$gte:new Date()}}]}).sort({createdAt:-1}).limit(100).lean();
    return NextResponse.json({jobs:jobs.map(j=>({id:String(j._id),title:j.title,company:j.company,location:j.location,employment_type:j.employmentType,description:j.description,requirements:j.requirements,skills:j.skills,salary_min:j.salaryMin??null,salary_max:j.salaryMax??null,apply_by:j.applyBy??null,created_at:j.createdAt}))});
  }catch(e){console.error("MongoDB placement jobs:",e);return NextResponse.json({error:"Unable to load placement opportunities."},{status:503});}
}
