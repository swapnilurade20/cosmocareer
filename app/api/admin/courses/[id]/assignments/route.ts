import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentProfile } from "@/lib/supabase/profile";
import { getSupabaseAdmin } from "@/lib/supabase-auth";

const schema = z.object({
  title: z.string().trim().min(2).max(160),
  instructions: z.string().trim().min(5).max(10000),
  moduleId: z.string().uuid().optional(),
  dueAt: z.string().datetime().optional(),
  maxScore: z.number().int().min(1).max(1000).default(100),
  isPublished: z.boolean().default(false),
});
async function authorize(permission: string) {
  const p = await getCurrentProfile();
  return p?.isActive && (p.role === "admin" || p.permissions.includes(permission)) ? p : null;
}
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const p = await authorize("courses.read");
  if (!p) return NextResponse.json({ error: "Course read permission required." }, { status: 403 });
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) return NextResponse.json({ error: "Invalid course." }, { status: 400 });
  try {
    const admin = getSupabaseAdmin();
    const { data, error } = await admin.from("assignments").select("*").eq("course_id", id).order("created_at", { ascending: false });
    if (error) throw error;
    return NextResponse.json({ assignments: data ?? [] });
  } catch (error) {
    console.error("Admin assignments GET:", error);
    return NextResponse.json({ error: "Unable to load assignments." }, { status: 503 });
  }
}
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const p = await authorize("courses.manage");
  if (!p) return NextResponse.json({ error: "Course management permission required." }, { status: 403 });
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) return NextResponse.json({ error: "Invalid course." }, { status: 400 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid assignment details." }, { status: 400 });
  try {
    const admin = getSupabaseAdmin();
    const { data: course, error: courseError } = await admin.from("courses").select("id").eq("id", id).maybeSingle();
    if (courseError) throw courseError;
    if (!course) return NextResponse.json({ error: "Course not found." }, { status: 404 });
    if (parsed.data.moduleId) {
      const { data: module, error } = await admin.from("course_modules").select("id").eq("id", parsed.data.moduleId).eq("course_id", id).maybeSingle();
      if (error) throw error;
      if (!module) return NextResponse.json({ error: "Module does not belong to this course." }, { status: 400 });
    }
    const v = parsed.data;
    const { data, error } = await admin.from("assignments").insert({
      course_id: id, title: v.title, instructions: v.instructions, module_id: v.moduleId ?? null,
      due_at: v.dueAt ?? null, max_score: v.maxScore, is_published: v.isPublished, created_by: p.id,
    }).select("*").single();
    if (error) throw error;
    return NextResponse.json({ assignment: data }, { status: 201 });
  } catch (error) {
    console.error("Admin assignments POST:", error);
    return NextResponse.json({ error: "Unable to create assignment." }, { status: 503 });
  }
}
