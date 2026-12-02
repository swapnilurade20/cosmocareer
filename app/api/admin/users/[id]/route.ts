import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentProfile } from "@/lib/supabase/profile";
import { getSupabaseAdmin } from "@/lib/supabase-auth";

const permissions = ["students.read","students.manage","courses.read","courses.manage","enrollments.read","enrollments.manage","placements.manage","services.manage","reports.read","staff.manage"] as const;
const schema = z.object({
  role: z.enum(["student","teacher","employee","counsellor","employer","admin"]).optional(),
  isActive: z.boolean().optional(),
  permissions: z.array(z.enum(permissions)).optional(),
}).refine(v => Object.keys(v).length > 0);
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const actor = await getCurrentProfile();
  if (!actor?.isActive || actor.role !== "admin") return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) return NextResponse.json({ error: "Invalid user." }, { status: 400 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid user update." }, { status: 400 });
  const v = parsed.data;
  if (id === actor.id && v.isActive === false) return NextResponse.json({ error: "You cannot deactivate your own account." }, { status: 400 });
  if (id === actor.id && v.role && v.role !== "admin") return NextResponse.json({ error: "You cannot remove your own administrator role." }, { status: 400 });
  const admin = getSupabaseAdmin();
  try {
    const { data: current, error: loadError } = await admin.from("profiles").select("id,role").eq("id", id).maybeSingle();
    if (loadError) throw loadError;
    if (!current) return NextResponse.json({ error: "User not found." }, { status: 404 });
    const nextRole = v.role ?? current.role;
    const patch: Record<string, unknown> = {};
    if (v.role !== undefined) patch.role = v.role;
    if (v.isActive !== undefined) patch.is_active = v.isActive;
    const { data, error } = await admin.from("profiles").update(patch).eq("id", id)
      .select("id,full_name,email,phone,role,is_active").single();
    if (error) throw error;
    if (v.permissions !== undefined || !["teacher","employee","counsellor"].includes(nextRole)) {
      const { error: deleteError } = await admin.from("staff_permissions").delete().eq("user_id", id);
      if (deleteError) throw deleteError;
      const nextPermissions = ["teacher","employee","counsellor"].includes(nextRole) ? (v.permissions ?? []) : [];
      if (nextPermissions.length) {
        const { error: insertError } = await admin.from("staff_permissions").insert(nextPermissions.map(permission => ({ user_id: id, permission })));
        if (insertError) throw insertError;
      }
    }
    if (v.isActive !== undefined) {
      const { error: authError } = await admin.auth.admin.updateUserById(id, { ban_duration: v.isActive ? "none" : "876000h" });
      if (authError) console.error("Supabase Auth ban update:", authError);
    }
    const { data: permissionRows, error: permissionError } = await admin.from("staff_permissions").select("permission").eq("user_id", id);
    if (permissionError) throw permissionError;
    return NextResponse.json({ user: { id: data.id, name: data.full_name, email: data.email, phone: data.phone, role: data.role, isActive: data.is_active, permissions: (permissionRows ?? []).map(x => x.permission) } });
  } catch (error) {
    console.error("Admin user PATCH:", error);
    return NextResponse.json({ error: "Unable to update user." }, { status: 503 });
  }
}
