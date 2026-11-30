import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentProfile } from "@/lib/supabase/profile";
import { getSupabaseAdmin } from "@/lib/supabase-auth";

const schema = z.object({
  title: z.string().trim().min(3).max(160), location: z.string().trim().min(2).max(120),
  employmentType: z.enum(["full-time","internship","contract","remote"]),
  description: z.string().trim().min(20).max(12000),
  requirements: z.array(z.string().trim().min(1).max(300)).max(30).default([]),
  skills: z.array(z.string().trim().min(1).max(80)).max(30).default([]),
  salaryMin: z.number().min(0).optional(), salaryMax: z.number().min(0).optional(),
  applyBy: z.string().datetime().optional(),
}).refine(v => v.salaryMin === undefined || v.salaryMax === undefined || v.salaryMax >= v.salaryMin);

export async function GET() {
  try {
    const profile = await getCurrentProfile();
    if (!profile || profile.role !== "employer" || !profile.isActive) return NextResponse.json({ error: "Active employer account required." }, { status: 403 });
    const admin = getSupabaseAdmin();
    const { data, error } = await admin.from("placement_jobs").select("*").eq("owner_id", profile.id).order("created_at", { ascending: false });
    if (error) throw error;
    return NextResponse.json({jobs:(data??[]).map(j=>({_id:j.id,title:j.title,location:j.location??"",employmentType:j.employment_type,isPublished:j.is_published,description:j.description,requirements:j.requirements,skills:j.skills,salaryMin:j.salary_min,salaryMax:j.salary_max,applyBy:j.apply_by,createdAt:j.created_at}))});
  } catch (error) {
    console.error("Employer jobs GET failed:", error);
    return NextResponse.json({ error: "Unable to load employer jobs." }, { status: 503 });
  }
}
export async function POST(req: NextRequest) {
  try {
    const profile = await getCurrentProfile();
    if (!profile || profile.role !== "employer" || !profile.isActive) return NextResponse.json({ error: "Active employer account required." }, { status: 403 });
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "Invalid job details." }, { status: 400 });
    const admin = getSupabaseAdmin();
    const { data: company, error: companyError } = await admin.from("employer_profiles")
      .select("company_name,verification_status").eq("owner_id", profile.id).maybeSingle();
    if (companyError) throw companyError;
    if (!company || company.verification_status !== "approved") return NextResponse.json({ error: "Your company profile must be approved before posting jobs." }, { status: 403 });
    const v = parsed.data;
    const { data, error } = await admin.from("placement_jobs").insert({
      title: v.title, company: company.company_name, location: v.location, employment_type: v.employmentType,
      description: v.description, requirements: v.requirements.join("\n"), skills: v.skills,
      salary_min: v.salaryMin ?? null, salary_max: v.salaryMax ?? null, apply_by: v.applyBy ?? null,
      is_published: false, created_by: profile.id, owner_id: profile.id,
    }).select("*").single();
    if (error) throw error;
    return NextResponse.json({ job: data, message: "Job submitted as a draft for admin review." }, { status: 201 });
  } catch (error) {
    console.error("Employer jobs POST failed:", error);
    return NextResponse.json({ error: "Unable to submit job." }, { status: 500 });
  }
}
