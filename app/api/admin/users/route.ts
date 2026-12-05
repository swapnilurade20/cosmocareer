import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentProfile } from "@/lib/supabase/profile";
import { getSupabaseAdmin } from "@/lib/supabase-auth";

const permissions = ["students.read","students.manage","courses.read","courses.manage","enrollments.read","enrollments.manage","placements.manage","services.manage","reports.read","staff.manage"] as const;
const schema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  password: z.string().min(12).max(72),
  phone: z.string().trim().max(20).optional(),
  role: z.enum(["teacher","employee","counsellor"]),
  permissions: z.array(z.enum(permissions)).default([]),
});
async function adminOnly() {
  const p = await getCurrentProfile();
  return p?.isActive && p.role === "admin" ? p : null;
}
export async function GET() {
  if (!await adminOnly()) return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
  try {
    const admin = getSupabaseAdmin();
    const { data, error } = await admin.from("profiles")
      .select("id,full_name,email,phone,role,is_active,preferred_language,created_at,staff_permissions(permission)")
      .order("created_at", { ascending: false }).limit(500);
    if (error) throw error;
    const users = (data ?? []).map((u) => ({
      id: u.id, name: u.full_name, email: u.email, phone: u.phone, role: u.role,
      isActive: u.is_active, preferredLanguage: u.preferred_language,
      createdAt: u.created_at, permissions: (u.staff_permissions ?? []).map((x: { permission: string }) => x.permission),
    }));
    return NextResponse.json({ users });
  } catch (error) {
    console.error("Admin users GET:", error);
    return NextResponse.json({ error: "Unable to load users." }, { status: 503 });
  }
}
export async function POST(req: NextRequest) {
  if (!await adminOnly()) return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Check the details. Use a valid email and a password of at least 12 characters." }, { status: 400 });
  const v = parsed.data, email = v.email.toLowerCase(), admin = getSupabaseAdmin();
  let createdId: string | null = null;
  try {
    const { data: created, error: createError } = await admin.auth.admin.createUser({
      email, password: v.password, email_confirm: true, user_metadata: { name: v.name },
    });
    if (createError) {
      if (createError.message.toLowerCase().includes("already")) return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
      throw createError;
    }
    if (!created.user) throw new Error("Supabase did not return a user.");
    createdId = created.user.id;
    const { error: profileError } = await admin.from("profiles").insert({
      id: createdId, full_name: v.name, email, phone: v.phone ?? null, role: v.role,
      is_active: true, preferred_language: "en",
    });
    if (profileError) throw profileError;
    if (v.permissions.length) {
      const { error } = await admin.from("staff_permissions").insert(v.permissions.map(permission => ({ user_id: createdId!, permission })));
      if (error) throw error;
    }
    return NextResponse.json({ user: { id: createdId, name: v.name, email, phone: v.phone ?? "", role: v.role, isActive: true, permissions: v.permissions } }, { status: 201 });
  } catch (error) {
    console.error("Admin user creation:", error);
    if (createdId) {
      await admin.from("profiles").delete().eq("id", createdId);
      await admin.auth.admin.deleteUser(createdId);
    }
    return NextResponse.json({ error: "Unable to create staff account." }, { status: 503 });
  }
}
