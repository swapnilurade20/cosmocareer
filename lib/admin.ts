import { NextResponse } from "next/server";
import { getCurrentProfile, type AppProfile } from "@/lib/supabase/profile";

export const STAFF_PERMISSIONS = [
  "students.read", "students.manage", "courses.read", "courses.manage",
  "enrollments.read", "enrollments.manage", "placements.manage",
  "services.manage", "reports.read", "staff.manage",
] as const;
export type StaffPermission = typeof STAFF_PERMISSIONS[number];

function sessionFromProfile(profile: AppProfile) {
  return { userId: profile.id, role: profile.role, email: profile.email };
}

export async function requireAdmin(_req?: Request) {
  const profile = await getCurrentProfile();
  if (!profile || profile.role !== "admin" || !profile.isActive) {
    return { error: NextResponse.json({ error: "Administrator access required." }, { status: 403 }) };
  }
  return { session: sessionFromProfile(profile), user: profile };
}

export async function requirePermission(_req: Request, permission: StaffPermission) {
  const profile = await getCurrentProfile();
  if (!profile) {
    return { error: NextResponse.json({ error: "Sign in required." }, { status: 401 }) };
  }
  if (!profile.isActive) {
    return { error: NextResponse.json({ error: "Account unavailable." }, { status: 403 }) };
  }
  if (profile.role !== "admin" &&
      (!["teacher", "employee", "counsellor"].includes(profile.role) || !profile.permissions.includes(permission))) {
    return { error: NextResponse.json({ error: "You do not have permission to do this." }, { status: 403 }) };
  }
  return { session: sessionFromProfile(profile), user: profile };
}
