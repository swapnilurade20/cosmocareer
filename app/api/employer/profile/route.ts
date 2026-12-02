import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/supabase/profile";

const schema = z.object({
  companyName: z.string().trim().min(2).max(160),
  website: z.string().url().max(300).optional().or(z.literal("")),
  industry: z.string().trim().min(2).max(100),
  companyDescription: z.string().trim().min(30).max(4000),
  contactName: z.string().trim().min(2).max(100),
  contactPhone: z.string().trim().max(20).optional(),
});
export async function GET() {
  try {
    const profile = await getCurrentProfile();
    if (!profile || profile.role !== "employer" || !profile.isActive) return NextResponse.json({ error: "Active employer account required." }, { status: 403 });
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.from("employer_profiles").select("*").eq("owner_id", profile.id).maybeSingle();
    if (error) throw error;
    return NextResponse.json({profile:data?{_id:data.id,companyName:data.company_name,website:data.website,industry:data.industry,companyDescription:data.company_description,contactName:data.contact_name,contactPhone:data.contact_phone,verificationStatus:data.verification_status,reviewNote:data.review_note}:null});
  } catch (error) {
    console.error("Employer profile GET failed:", error);
    return NextResponse.json({ error: "Unable to load company profile." }, { status: 503 });
  }
}
export async function POST(req: NextRequest) {
  try {
    const profile = await getCurrentProfile();
    if (!profile || profile.role !== "employer" || !profile.isActive) return NextResponse.json({ error: "Active employer account required." }, { status: 403 });
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "Please complete all required company details." }, { status: 400 });
    const supabase = await createSupabaseServerClient();
    const { data: existing, error: readError } = await supabase.from("employer_profiles")
      .select("id,verification_status").eq("owner_id", profile.id).maybeSingle();
    if (readError) throw readError;
    if (existing) return NextResponse.json({ error: "A company profile already exists. Contact support to update or review it.", verificationStatus: existing.verification_status }, { status: 409 });
    const v = parsed.data;
    const { data, error } = await supabase.from("employer_profiles").insert({
      owner_id: profile.id, company_name: v.companyName, website: v.website || null,
      industry: v.industry, company_description: v.companyDescription,
      contact_name: v.contactName, contact_phone: v.contactPhone || null,
      verification_status: "pending",
    }).select("*").single();
    if (error) throw error;
    return NextResponse.json({profile:{_id:data.id,companyName:data.company_name,website:data.website,industry:data.industry,companyDescription:data.company_description,contactName:data.contact_name,contactPhone:data.contact_phone,verificationStatus:data.verification_status,reviewNote:data.review_note}},{status:201});
  } catch (error) {
    console.error("Employer profile POST failed:", error);
    return NextResponse.json({ error: "Unable to submit company profile." }, { status: 500 });
  }
}
