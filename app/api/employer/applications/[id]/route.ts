import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentProfile } from "@/lib/supabase/profile";
import { getSupabaseAdmin } from "@/lib/supabase-auth";

const schema=z.object({
  status:z.enum(["screening","interview","offered","hired","rejected"]),
  interviewAt:z.string().datetime().optional(),
  staffNotes:z.string().trim().max(3000).optional()
});
export async function PATCH(req:NextRequest,{params}:{params:Promise<{id:string}>}) {
  try {
    const profile=await getCurrentProfile();
    if(!profile) return NextResponse.json({error:"Sign in required."},{status:401});
    if(profile.role!=="employer") return NextResponse.json({error:"Employer account required."},{status:403});
    const {id}=await params;
    if(!z.string().uuid().safeParse(id).success) return NextResponse.json({error:"Invalid application."},{status:400});
    const parsed=schema.safeParse(await req.json().catch(()=>null));
    if(!parsed.success) return NextResponse.json({error:"Invalid application update."},{status:400});
    const admin=getSupabaseAdmin();
    const {data:application,error:applicationError}=await admin.from("job_applications").select("*").eq("id",id).maybeSingle();
    if(applicationError) throw applicationError;
    if(!application) return NextResponse.json({error:"Application not found."},{status:404});
    const {data:job,error:jobError}=await admin.from("placement_jobs").select("id,owner_id,title,company").eq("id",application.job_id).maybeSingle();
    if(jobError) throw jobError;
    if(!job || job.owner_id!==profile.id) return NextResponse.json({error:"You cannot access this application."},{status:403});
    const history=Array.isArray(application.status_history)?application.status_history:[];
    history.push({status:parsed.data.status,note:parsed.data.staffNotes||null,changedBy:profile.id,changedAt:new Date().toISOString()});
    const patch:Record<string,unknown>={status:parsed.data.status,status_history:history,updated_at:new Date().toISOString()};
    if(parsed.data.interviewAt) patch.interview_at=parsed.data.interviewAt;
    const {data:updated,error:updateError}=await admin.from("job_applications").update(patch).eq("id",id).select("id,status,interview_at").single();
    if(updateError) throw updateError;
    const {error:auditError}=await admin.from("audit_logs").insert({actor_id:profile.id,action:"employer.application.updated",target_type:"jobApplication",target_id:id,details:{status:parsed.data.status,job_id:job.id}});
    if(auditError) console.error("Employer application audit log failed:",auditError);
    const {error:notificationError}=await admin.from("notifications").insert({
      user_id:application.student_id,title:"Placement application update",
      message:"Your application status for "+job.title+" at "+job.company+" is now: "+parsed.data.status.replace(/_/g," ")+".",
      href:"/dashboard",category:"placement"
    });
    if(notificationError) console.error("Employer application notification failed:",notificationError);
    return NextResponse.json({application:{id:updated.id,status:updated.status,interviewAt:updated.interview_at}});
  } catch(error) {
    console.error("Employer application PATCH failed:",error);
    return NextResponse.json({error:"Unable to update application."},{status:503});
  }
}