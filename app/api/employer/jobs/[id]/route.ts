import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentProfile } from "@/lib/supabase/profile";
import { getSupabaseAdmin } from "@/lib/supabase-auth";

const schema = z.object({
  title: z.string().trim().min(3).max(160).optional(),
  location: z.string().trim().min(2).max(120).optional(),
  employmentType: z.enum(["full-time","internship","contract","remote"]).optional(),
  description: z.string().trim().min(20).max(12000).optional(),
  requirements: z.array(z.string().trim().min(1).max(300)).max(30).optional(),
  skills: z.array(z.string().trim().min(1).max(80)).max(30).optional(),
  salaryMin: z.number().min(0).nullable().optional(), salaryMax: z.number().min(0).nullable().optional(),
  applyBy: z.string().datetime().nullable().optional(),
}).refine(v => Object.keys(v).length > 0)
  .refine(v => v.salaryMin == null || v.salaryMax == null || v.salaryMax >= v.salaryMin);

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const profile = await getCurrentProfile();
    if (!profile || profile.role !== "employer" || !profile.isActive) return NextResponse.json({ error: "Active employer account required." }, { status: 403 });
    const { id } = await params;
    if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: "Invalid job." }, { status: 400 });
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "Invalid job update." }, { status: 400 });
    const v = parsed.data;
    const patch: Record<string, unknown> = {};
    if (v.title !== undefined) patch.title = v.title;
    if (v.location !== undefined) patch.location = v.location;
    if (v.employmentType !== undefined) patch.employment_type = v.employmentType;
    if (v.description !== undefined) patch.description = v.description;
    if (v.requirements !== undefined) patch.requirements = v.requirements.join("\n");
    if (v.skills !== undefined) patch.skills = v.skills;
    if (v.salaryMin !== undefined) patch.salary_min = v.salaryMin;
    if (v.salaryMax !== undefined) patch.salary_max = v.salaryMax;
    if (v.applyBy !== undefined) patch.apply_by = v.applyBy;
    patch.is_published = false;
    const admin = getSupabaseAdmin();
    const { data, error } = await admin.from("placement_jobs").update(patch)
      .eq("id", id).eq("owner_id", profile.id).select("*").maybeSingle();
    if (error) throw error;
    if (!data) return NextResponse.json({ error: "Job not found." }, { status: 404 });
    return NextResponse.json({ job: data, message: "Changes saved as a draft for admin review." });
  } catch (error) {
    console.error("Employer job update failed:", error);
    return NextResponse.json({ error: "Unable to update job." }, { status: 500 });
  }
}
