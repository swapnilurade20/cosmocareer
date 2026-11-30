import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentProfile } from "@/lib/supabase/profile";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseAdmin } from "@/lib/supabase-auth";

const createSchema = z.object({
  name:z.string().trim().min(2).max(100),
  email:z.string().trim().email().max(254).optional().or(z.literal("")),
  phone:z.string().trim().min(1).max(20),
  source:z.string().trim().max(80).optional(),
  interest:z.string().trim().max(160).optional(),
});
async function authorize() {
  const profile=await getCurrentProfile();
  if(!profile?.isActive || !(profile.role==="admin" || profile.permissions.includes("students.manage"))) return null;
  return profile;
}

export async function GET() {
  try {
    const profile=await authorize();
    if(!profile) return NextResponse.json({error:"Student management permission required."},{status:403});
    const supabase=await createSupabaseServerClient();
    let query=supabase.from("counsellor_leads").select("*").order("next_follow_up_at",{ascending:true,nullsFirst:false}).order("created_at",{ascending:false}).limit(500);
    if(profile.role!=="admin") query=query.eq("assigned_to",profile.id);
    const {data,error}=await query;
    if(error) throw error;
    const ids=[...new Set((data??[]).flatMap(row=>[row.assigned_to,row.created_by]).filter(Boolean))];
    const {data:people, error:peopleError}=ids.length
      ? await getSupabaseAdmin().from("profiles").select("id,full_name,email").in("id",ids)
      : {data:[],error:null};
    if(peopleError) throw peopleError;
    const peopleById=new Map((people??[]).map(p=>[p.id,p]));
    const leads=(data??[]).map(row=>({_id:row.id,name:row.name,email:row.email,phone:row.phone,source:row.source,interest:row.interest,status:row.status,assignedTo:row.assigned_to?peopleById.get(row.assigned_to)??null:null,createdBy:row.created_by?peopleById.get(row.created_by)??null:null,nextFollowUpAt:row.next_follow_up_at,createdAt:row.created_at,notes:row.notes?[{body:row.notes,authorId:null,createdAt:row.created_at}]:[]}));
    return NextResponse.json({leads});
  } catch(error) {
    console.error("Counsellor leads GET failed:",error);
    return NextResponse.json({error:"Unable to load counsellor leads."},{status:503});
  }
}

export async function POST(req:NextRequest) {
  try {
    const profile=await authorize();
    if(!profile) return NextResponse.json({error:"Student management permission required."},{status:403});
    const parsed=createSchema.safeParse(await req.json().catch(()=>null));
    if(!parsed.success) return NextResponse.json({error:"Provide a valid name and phone number."},{status:400});
    const supabase=await createSupabaseServerClient();
    const {data:lead,error}=await supabase.from("counsellor_leads").insert({
      name:parsed.data.name,email:parsed.data.email||null,phone:parsed.data.phone,
      source:parsed.data.source||"website",interest:parsed.data.interest||null,
      assigned_to:profile.id,created_by:profile.id
    }).select("*").single();
    if(error) throw error;
    return NextResponse.json({lead:{_id:lead.id,name:lead.name,email:lead.email,phone:lead.phone,source:lead.source,interest:lead.interest,status:lead.status,assignedTo:{id:profile.id,name:profile.name,email:profile.email},createdBy:profile.id,createdAt:lead.created_at,notes:[]}},{status:201});
  } catch(error) {
    console.error("Counsellor lead creation failed:",error);
    return NextResponse.json({error:"Unable to create counsellor lead."},{status:503});
  }
}