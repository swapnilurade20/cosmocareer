import { NextResponse } from "next/server";
import { getCurrentProfile } from "@/lib/supabase/profile";
import { getSupabaseAdmin } from "@/lib/supabase-auth";

export async function GET() {
  try {
    const profile=await getCurrentProfile();
    if(!profile) return NextResponse.json({error:"Sign in required."},{status:401});
    if(profile.role!=="employer") return NextResponse.json({error:"Employer account required."},{status:403});
    const admin=getSupabaseAdmin();
    const {data:jobs,error:jobsError}=await admin.from("placement_jobs").select("id").eq("owner_id",profile.id);
    if(jobsError) throw jobsError;
    const jobIds=(jobs??[]).map(job=>job.id);
    if(!jobIds.length) return NextResponse.json({applications:[]});
    const {data:applications,error}=await admin.from("job_applications")
      .select("*,job:job_id(id,title,company,location),student:student_id(id,full_name,email,phone)")
      .in("job_id",jobIds).order("updated_at",{ascending:false}).limit(500);
    if(error) throw error;
    return NextResponse.json({applications:(applications??[]).map(a=>({_id:a.id,status:a.status,interviewAt:a.interview_at,studentId:a.student?{name:a.student.full_name,email:a.student.email,phone:a.student.phone}:null,jobId:a.job?{title:a.job.title,company:a.job.company,location:a.job.location}:null,createdAt:a.created_at,updatedAt:a.updated_at}))});
  } catch(error) {
    console.error("Employer applications GET failed:",error);
    return NextResponse.json({error:"Unable to load applications."},{status:503});
  }
}