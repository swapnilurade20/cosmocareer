import { NextRequest, NextResponse } from "next/server";
import { getCurrentProfile } from "@/lib/supabase/profile";
import { getSupabaseAdmin } from "@/lib/supabase-auth";
export async function GET(req:NextRequest) {
  const p=await getCurrentProfile();
  if(!p||!p.isActive||!(p.role==="admin"||p.permissions.includes("placements.manage")))return NextResponse.json({error:"Placement management permission required."},{status:403});
  try {
    const status=req.nextUrl.searchParams.get("status");
    const admin=getSupabaseAdmin();
    let query=admin.from("job_applications").select("*,profiles:student_id(full_name,email,phone),placement_jobs:job_id(title,company,location)").order("updated_at",{ascending:false}).limit(500);
    if(status)query=query.eq("status",status);
    const {data,error}=await query;if(error)throw error;return NextResponse.json({applications:data??[]});
  } catch(e){console.error("Admin applications GET:",e);return NextResponse.json({error:"Unable to load applications."},{status:503});}
}
