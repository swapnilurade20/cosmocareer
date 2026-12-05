import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/supabase/profile";

export async function GET() {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user) return NextResponse.json({ user: null }, { status: 401 });

    const profile = await getCurrentProfile(user);
    if (!profile) return NextResponse.json({ user: null }, { status: 401 });
    return NextResponse.json({ user: {
      id: profile.id,
      name: profile.name,
      email: profile.email,
      role: profile.role,
      preferredLanguage: profile.preferredLanguage,
      permissions: profile.permissions,
    } });
  } catch (error) {
    console.error("Unable to load current Supabase user:", error);
    return NextResponse.json({ user: null, error: "Unable to verify session." }, { status: 500 });
  }
}
