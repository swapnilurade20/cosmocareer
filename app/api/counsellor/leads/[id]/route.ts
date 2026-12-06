import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentProfile } from "@/lib/supabase/profile";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseAdmin } from "@/lib/supabase-auth";

const schema=z.object({
  status:z.enum(["new","contacted","counselling","interested","enrolled","not_interested","follow_up"]).optional(),
  nextFollowUpAt:z.string().datetime().nullable().optional(),
  note:z.string().trim().max(3000).optional(),
  assignedToId:z.string().uuid().nullable().optional()
});
export async function PATCH(req:NextRequest,{params}:{params:Promise<{id:string}>}) {
  try {
    const profile=await getCurrentProfile();
    if(!profile?.isActive || !(profile.role==="admin" || profile.permissions.includes("students.manage"))) return NextResponse.json({error:"Student management permission required."},{status:403});
    const {id}=await params;
    if(!z.string().uuid().safeParse(id).success) return NextResponse.json({error:"Invalid lead id."},{status:400});
    const parsed=schema.safeParse(await req.json().catch(()=>null));
    if(!parsed.success || Object.keys(parsed.data).length===0) return NextResponse.json({error:"Invalid lead update."},{status:400});
    if(parsed.data.assignedToId!==undefined && profile.role!=="admin") return NextResponse.json({error:"Only administrators can reassign leads."},{status:403});
    const supabase=await createSupabaseServerClient();
    let lookup=supabase.from("counsellor_leads").select("*").eq("id",id);
    if(profile.role!=="admin") lookup=lookup.eq("assigned_to",profile.id);
    const {data:lead,error:lookupError}=await lookup.maybeSingle();
    if(lookupError) throw lookupError;
    if(!lead) return NextResponse.json({error:"Lead not found or not assigned to you."},{status:404});
    const patch:Record<string,unknown>={};
    if(parsed.data.status!==undefined) patch.status=parsed.data.status;
    if(parsed.data.nextFollowUpAt!==undefined) patch.next_follow_up_at=parsed.data.nextFollowUpAt;
    if(parsed.data.assignedToId!==undefined){
      if(parsed.data.assignedToId){
        const {data:assignee,error:assigneeError}=await getSupabaseAdmin().from("profiles").select("id,role,is_active,staff_permissions(permission)").eq("id",parsed.data.assignedToId).maybeSingle();
        if(assigneeError) throw assigneeError;
        const permissions=(assignee?.staff_permissions??[]).map((x:{permission:string})=>x.permission);
        if(!assignee?.is_active || !(assignee.role==="admin" || permissions.includes("students.manage"))) return NextResponse.json({error:"Choose an active counsellor or staff member with student-management permission."},{status:400});
      }
      patch.assigned_to=parsed.data.assignedToId;
    }
    if(parsed.data.note){
      const entry=`[${new Date().toISOString()}] ${profile.name||profile.email}: ${parsed.data.note}`;
      patch.notes=lead.notes?[lead.notes,entry].join("\n\n"):entry;
    }
    const {data:updated,error}=await getSupabaseAdmin().from("counsellor_leads").update(patch).eq("id",id).select("*").single();
    if(error) throw error;
    let assignedTo=null;
    if(updated.assigned_to){const {data:p}=await getSupabaseAdmin().from("profiles").select("id,full_name,email").eq("id",updated.assigned_to).maybeSingle();if(p) assignedTo={id:p.id,name:p.full_name,email:p.email};}
    return NextResponse.json({lead:{_id:updated.id,name:updated.name,email:updated.email,phone:updated.phone,source:updated.source,interest:updated.interest,status:updated.status,nextFollowUpAt:updated.next_follow_up_at,assignedTo,createdAt:updated.created_at,notes:updated.notes?[{body:updated.notes,authorId:null,createdAt:updated.created_at}]:[]}});
  } catch(error) {
    console.error("Counsellor lead update failed:",error);
    return NextResponse.json({error:"Unable to update counsellor lead."},{status:503});
  }
}