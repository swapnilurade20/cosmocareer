import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase=await createSupabaseServerClient();
    const {data,error}=await supabase.from("courses")
      .select("id,title,slug,short_description,description,category,level,duration_weeks,price,language")
      .eq("is_published",true).order("created_at",{ascending:false});
    if(error) throw error;
    const courses=(data??[]).map(course=>({
      ...course,shortDescription:course.short_description,durationWeeks:course.duration_weeks
    }));
    return NextResponse.json({courses},{headers:{"Cache-Control":"no-store"}});
  } catch(error) {
    console.error("Supabase public course catalogue failed:",error);
    return NextResponse.json({error:"Course catalogue is temporarily unavailable. Please try again shortly."},{status:503,headers:{"Cache-Control":"no-store"}});
  }
}