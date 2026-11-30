import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentProfile } from "@/lib/supabase/profile";
import { getSupabaseAdmin } from "@/lib/supabase-auth";
const schema=z.object({verificationStatus:z.enum(["approved","rejected"]),reviewNote:z.string().max(1000).optional()});
export async function PATCH(req:NextRequest,{params}:{params:Promise<{id:string}>}) {
  const p=await getCurrentProfile();
  if(!p||!p.isActive||p.role!=="admin")return NextResponse.json({error:"Administrator access required."},{status:403});
  const {id}=await params;if(!/^[0-9a-f-]{36}$/i.test(id))return NextResponse.json({error:"Invalid company profile."},{status:400});
  const parsed=schema.safeParse(await req.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:"Invalid review decision."},{status:400});
  try {
    const admin=getSupabaseAdmin();
    const {data,error}=await admin.from("employer_profiles").update({
      verification_status:parsed.data.verificationStatus,review_note:parsed.data.reviewNote??null,
      reviewed_by:p.id,reviewed_at:new Date().toISOString(),
    }).eq("id",id).select("*").maybeSingle();
    if(error)throw error;if(!data)return NextResponse.json({error:"Company profile not found."},{status:404});
    return NextResponse.json({profile:data});
  } catch(e){console.error("Admin employer review:",e);return NextResponse.json({error:"Unable to review company profile."},{status:500});}
}
