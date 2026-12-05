import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/supabase/profile";

const schema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(128),
});

export async function POST(req: NextRequest) {
  try {
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) return NextResponse.json({ error: "Enter a valid email and password." }, { status: 400 });

    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email.toLowerCase(),
      password: parsed.data.password,
    });
    if (error || !data.user) {
      return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
    }

    const profile = await getCurrentProfile(data.user);
    if (!profile) {
      await supabase.auth.signOut();
      return NextResponse.json({ error: "Your profile is not ready or your account is inactive. Please contact support." }, { status: 403 });
    }

    return NextResponse.json({ user: {
      id: profile.id,
      name: profile.name,
      email: profile.email,
      role: profile.role,
      preferredLanguage: profile.preferredLanguage,
      permissions: profile.permissions,
    } });
  } catch (error) {
    console.error("Supabase login failed:", error);
    return NextResponse.json({ error: "Unable to sign in right now. Please try again." }, { status: 500 });
  }
}
