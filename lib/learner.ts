import { NextResponse } from "next/server";
import { getCurrentProfile } from "@/lib/supabase/profile";

export async function requireLearner(_req?: Request) {
  const profile = await getCurrentProfile();
  if (!profile) return { error: NextResponse.json({ error: "Sign in required." }, { status: 401 }) };
  if (!profile.isActive || profile.role !== "student") {
    return { error: NextResponse.json({ error: "Active student account required." }, { status: 403 }) };
  }
  return {
    session: { userId: profile.id, role: profile.role, email: profile.email },
    user: profile,
  };
}
