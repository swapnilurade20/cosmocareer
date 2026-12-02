import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentProfile } from "@/lib/supabase/profile";
import { getSupabaseAdmin } from "@/lib/supabase-auth";
const schema=z.object({isPublished:z.boolean()});
export async function PATCH(req:NextRequest,{params}:{params:Promise<{id:string}>}) {
  const p=await getCurrentProfile();
  if(!p||!p.isActive||!(p.role==="admin"||p.permissions.includes("placements.manage")))return NextResponse.json({error:"Placement management permission required."},{status:403});
  const {id}=await params;if(!/^[0-9a-f-]{36}$/i.test(id))return NextResponse.json({error:"Invalid job."},{status:400});
  const parsed=schema.safeParse(await req.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:"Invalid publication update."},{status:400});
  try {const admin=getSupabaseAdmin();const {data,error}=await admin.from("placement_jobs").update({is_published:parsed.data.isPublished}).eq("id",id).select("*").maybeSingle();if(error)throw error;if(!data)return NextResponse.json({error:"Job not found."},{status:404});return NextResponse.json({job:data});}
  catch(e){console.error("Admin placement publish failed:",e);return NextResponse.json({error:"Unable to update job."},{status:500});}
}
