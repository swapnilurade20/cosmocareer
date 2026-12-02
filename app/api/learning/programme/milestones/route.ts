import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/supabase/profile";
import { getSupabaseAdmin } from "@/lib/supabase-auth";

const schema = z.object({ courseId:z.string().uuid(), resumeUrl:z.string().url().max(1000) });

export async function PATCH(req:NextRequest) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) return NextResponse.json({error:"Please sign in."},{status:401});
    if (profile.role !== "student") return NextResponse.json({error:"Student account required."},{status:403});
    const parsed = schema.safeParse(await req.json().catch(()=>null));
    if (!parsed.success) return NextResponse.json({error:"Provide a valid course and resume/portfolio URL."},{status:400});
    const supabase = await createSupabaseServerClient();
    const {data:enrollment,error:enrollmentError} = await supabase.from("enrollments").select("id")
      .eq("student_id",profile.id).eq("course_id",parsed.data.courseId).eq("status","active").maybeSingle();
    if (enrollmentError || !enrollment) return NextResponse.json({error:"Active enrolment required."},{status:403});
    // programme_records is staff-write only under the existing RLS policies.
    const {data:record,error} = await getSupabaseAdmin().from("programme_records")
      .upsert({student_id:profile.id,course_id:parsed.data.courseId,resume_submitted:true,resume_url:parsed.data.resumeUrl},{onConflict:"student_id,course_id"})
      .select("*").single();
    if (error) throw error;
    return NextResponse.json({record});
  } catch(error) {
    console.error("Student resume milestone update failed:",error);
    return NextResponse.json({error:"Unable to update your resume milestone."},{status:503});
  }
}