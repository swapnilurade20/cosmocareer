import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { createSession, SESSION_COOKIE } from "@/lib/session";

const schema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  password: z.string().min(10).max(128),
  phone: z.string().trim().max(20).optional(),
  preferredLanguage: z.enum(["en", "hi", "mr"]).default("en"),
});

export async function POST(req: NextRequest) {
  try {
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "Check your details. Password must be at least 10 characters." }, { status: 400 });
    await connectDB();
    const email = parsed.data.email.toLowerCase();
    if (await User.exists({ email })) return NextResponse.json({ error: "An account with this email already exists. Please sign in." }, { status: 409 });
    const passwordHash = await bcrypt.hash(parsed.data.password, 12);
    const user = await User.create({
      name: parsed.data.name, email, phone: parsed.data.phone ?? "",
      passwordHash, role: "student", preferredLanguage: parsed.data.preferredLanguage,
      isActive: true, permissions: [],
    });
    const token = await createSession({ userId: String(user._id), role: user.role, email: user.email });
    const response = NextResponse.json({
      success: true, requiresEmailConfirmation: false, message: "Your account has been created.",
      user: { id: String(user._id), email: user.email, name: user.name, role: user.role },
    }, { status: 201 });
    response.cookies.set(SESSION_COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7 });
    return response;
  } catch (error) {
    console.error("MongoDB registration failed:", error);
    return NextResponse.json({ error: "Unable to create account right now. Please try again." }, { status: 500 });
  }
}
