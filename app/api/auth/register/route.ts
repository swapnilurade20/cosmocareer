import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const schema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  password: z.string().min(10).max(128),
  phone: z.string().trim().max(20).optional(),
  preferredLanguage: z.enum(["en", "hi"]).default("en"),
});

export async function POST(req: NextRequest) {
  try {
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Check your details. Password must be at least 10 characters." }, { status: 400 });
    }

    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.signUp({
      email: parsed.data.email.toLowerCase(),
      password: parsed.data.password,
      options: {
        data: {
          name: parsed.data.name,
          full_name: parsed.data.name,
          phone: parsed.data.phone ?? "",
          preferred_language: parsed.data.preferredLanguage,
        },
      },
    });

    if (error) {
      const duplicate = /already|registered|exists/i.test(error.message);
      return NextResponse.json(
        { error: duplicate ? "An account with this email already exists. Please sign in." : "Unable to create your account. Please check your details and try again." },
        { status: duplicate ? 409 : 400 },
      );
    }
    if (!data.user) return NextResponse.json({ error: "Registration could not be completed." }, { status: 502 });

    // Supabase's configured auth trigger is responsible for creating the public.profiles row.
    // If email confirmation is enabled, the user must confirm before signing in.
    return NextResponse.json({
      success: true,
      requiresEmailConfirmation: !data.session,
      message: data.session ? "Your account has been created." : "Please check your email to confirm your account.",
      user: { id: data.user.id, email: data.user.email, name: parsed.data.name, role: "student" },
    }, { status: 201 });
  } catch (error) {
    console.error("Supabase registration failed:", error);
    return NextResponse.json({ error: "Unable to create account right now. Please try again." }, { status: 500 });
  }
}
