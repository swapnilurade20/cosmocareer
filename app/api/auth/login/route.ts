import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { createSession, SESSION_COOKIE } from "@/lib/session";

const schema = z.object({ email: z.string().trim().email().max(254), password: z.string().min(1).max(128) });

export async function POST(req: NextRequest) {
  try {
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "Enter a valid email and password." }, { status: 400 });
    await connectDB();
    const user = await User.findOne({ email: parsed.data.email.toLowerCase() }).select("+passwordHash");
    if (!user || !user.isActive || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) {
      return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
    }
    if (user.isEmailVerified === false) return NextResponse.json({ error: "Please verify your email before signing in. Check your inbox for the verification link." }, { status: 403, headers: { "Cache-Control": "no-store" } });
    const token = await createSession({ userId: String(user._id), role: user.role, email: user.email });
    const response = NextResponse.json({ user: { id: String(user._id), name: user.name, email: user.email, role: user.role, preferredLanguage: user.preferredLanguage, permissions: user.permissions } });
    response.cookies.set(SESSION_COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7 });
    return response;
  } catch (error) {
    console.error("MongoDB login failed:", error);
    return NextResponse.json({ error: !process.env.MONGODB_URI ? "Server setup incomplete: MongoDB connection is not configured." : !process.env.AUTH_SECRET || process.env.AUTH_SECRET.length < 32 ? "Server setup incomplete: authentication secret is missing or invalid." : "Unable to sign in. Check the server logs and /api/health/auth diagnostic.", code: !process.env.MONGODB_URI ? "MONGODB_NOT_CONFIGURED" : !process.env.AUTH_SECRET || process.env.AUTH_SECRET.length < 32 ? "AUTH_SECRET_NOT_CONFIGURED" : "LOGIN_FAILED" }, { status: 500 });
  }
}
