import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentProfile } from "@/lib/supabase/profile";
import { getSupabaseAdmin } from "@/lib/supabase-auth";
const schema=z.object({status:z.enum(["screening","interview","offered","hired","rejected","withdrawn"]),interviewAt:z.string().datetime().optional()});
export async function PATCH(req:NextRequest,{params}:{params:Promise<{id:string}>}) {
  const p=await getCurrentProfile();
  if(!p||!p.isActive||!(p.role==="admin"||p.permissions.includes("placements.manage")))return NextResponse.json({error:"Placement management permission required."},{status:403});
  const {id}=await params;if(!/^[0-9a-f-]{36}$/i.test(id))return NextResponse.json({error:"Invalid application."},{status:400});
  const parsed=schema.safeParse(await req.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:"Invalid application update."},{status:400});
  try {
    const admin=getSupabaseAdmin();
    const {data:old,error:readError}=await admin.from("job_applications").select("id,status,status_history").eq("id",id).maybeSingle();
    if(readError)throw readError;if(!old)return NextResponse.json({error:"Application not found."},{status:404});
    const history=Array.isArray(old.status_history)?old.status_history:[];
    const patch:Record<string,unknown>={status:parsed.data.status,status_history:[...history,{status:parsed.data.status,changedBy:p.id,changedAt:new Date().toISOString()}]};
    if(parsed.data.interviewAt)patch.interview_at=parsed.data.interviewAt;
    const {data,error}=await admin.from("job_applications").update(patch).eq("id",id).select("*").single();
    if(error)throw error;return NextResponse.json({application:data});
  } catch(e){console.error("Admin application PATCH:",e);return NextResponse.json({error:"Unable to update application."},{status:500});}
}
