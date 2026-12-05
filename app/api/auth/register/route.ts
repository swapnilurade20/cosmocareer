import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseAdmin } from "@/lib/supabase-auth";

const schema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  password: z.string().min(10).max(128),
  phone: z.string().trim().max(20).optional(),
  preferredLanguage: z.enum(["en", "hi", "mr"]).default("en"),
});

export async function POST(req: NextRequest) {
  try {
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) return NextResponse.json({ error: "Check your details. Password must be at least 10 characters." }, { status: 400 });

    const email = parsed.data.email.toLowerCase();
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.signUp({
      email,
      password: parsed.data.password,
      options: { data: { name: parsed.data.name, full_name: parsed.data.name, phone: parsed.data.phone ?? "", preferred_language: parsed.data.preferredLanguage } },
    });

    if (error) {
      const duplicate = /already|registered|exists/i.test(error.message);
      return NextResponse.json({ error: duplicate ? "An account with this email already exists. Please sign in." : "Unable to create your account. Please check your details and try again." }, { status: duplicate ? 409 : 400 });
    }
    if (!data.user) return NextResponse.json({ error: "Registration could not be completed." }, { status: 502 });

    // profiles has no client INSERT policy; create the student profile with the server-only key.
    const admin = getSupabaseAdmin();
    const { error: profileError } = await admin.from("profiles").upsert({
      id: data.user.id,
      full_name: parsed.data.name,
      email,
      phone: parsed.data.phone ?? null,
      role: "student",
      preferred_language: parsed.data.preferredLanguage,
      is_active: true,
    }, { onConflict: "id" });

    if (profileError) {
      await admin.auth.admin.deleteUser(data.user.id);
      console.error("Profile creation failed after signup:", profileError);
      return NextResponse.json({ error: "Your account profile could not be created. Please try again." }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      requiresEmailConfirmation: !data.session,
      message: data.session ? "Your account has been created." : "Please check your email to confirm your account.",
      user: { id: data.user.id, email, name: parsed.data.name, role: "student" },
    }, { status: 201 });
  } catch (error) {
    console.error("Supabase registration failed:", error);
    return NextResponse.json({ error: "Unable to create account right now. Please try again." }, { status: 500 });
  }
}
