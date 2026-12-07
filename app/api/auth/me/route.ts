import { NextResponse } from "next/server";
import { getCurrentProfile } from "@/lib/supabase/profile";

export async function GET() {
  const profile = await getCurrentProfile();
  if (!profile) return NextResponse.json({ user: null }, { status: 401 });
  return NextResponse.json({ user: {
    id: profile.id, name: profile.name, email: profile.email, role: profile.role,
    preferredLanguage: profile.preferredLanguage, permissions: profile.permissions,
  } });
}
