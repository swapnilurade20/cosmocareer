import { NextResponse } from "next/server";
import { getCurrentProfile } from "@/lib/supabase/profile";
import { getSupabaseAdmin } from "@/lib/supabase-auth";
export async function GET() {
  const p=await getCurrentProfile();
  if(!p||!p.isActive||p.role!=="admin")return NextResponse.json({error:"Administrator access required."},{status:403});
  try {
    const admin=getSupabaseAdmin();
    const {data,error}=await admin.from("employer_profiles")
      .select("*,profiles:owner_id(full_name,email,phone,is_active)")
      .order("created_at",{ascending:false});
    if(error)throw error;
    return NextResponse.json({profiles:data??[]});
  } catch(e){console.error("Admin employers GET:",e);return NextResponse.json({error:"Unable to load employer profiles."},{status:503});}
}
