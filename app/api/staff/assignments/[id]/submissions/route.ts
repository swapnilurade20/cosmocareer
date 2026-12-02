import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentProfile } from "@/lib/supabase/profile";
import { getSupabaseAdmin } from "@/lib/supabase-auth";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const p = await getCurrentProfile();
  if (!p?.isActive || !(p.role === "admin" || p.permissions.includes("courses.manage"))) {
    return NextResponse.json({ error: "Course management permission required." }, { status: 403 });
  }
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) return NextResponse.json({ error: "Invalid assignment." }, { status: 400 });
  try {
    const admin = getSupabaseAdmin();
    const { data: assignment, error: assignmentError } = await admin.from("assignments").select("id").eq("id", id).maybeSingle();
    if (assignmentError) throw assignmentError;
    if (!assignment) return NextResponse.json({ error: "Assignment not found." }, { status: 404 });
    const { data, error } = await admin.from("assignment_submissions")
      .select("*,profiles:student_id(id,full_name,email)").eq("assignment_id", id).order("submitted_at", { ascending: true });
    if (error) throw error;
    return NextResponse.json({ submissions: data ?? [] });
  } catch (error) {
    console.error("Staff assignment submissions GET:", error);
    return NextResponse.json({ error: "Unable to load submissions." }, { status: 503 });
  }
}
