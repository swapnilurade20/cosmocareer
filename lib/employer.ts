import { NextResponse } from "next/server";
import { getCurrentProfile } from "@/lib/supabase/profile";

export async function requireEmployer(_req?: Request) {
  const profile = await getCurrentProfile();
  if (!profile) return { error: NextResponse.json({ error: "Sign in required." }, { status: 401 }) };
  if (!profile.isActive || profile.role !== "employer") {
    return { error: NextResponse.json({ error: "An active employer account is required. Ask an administrator to assign the employer role." }, { status: 403 }) };
  }
  return {
    session: { userId: profile.id, role: profile.role, email: profile.email },
    user: profile,
  };
}
