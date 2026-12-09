import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { createHash, randomBytes } from "node:crypto";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { appUrl, sendCosmoEmail } from "@/lib/email";
import { notifyAdmins } from "@/lib/notify";
import { isRateLimited, requestIp } from "@/lib/rate-limit";

export const runtime = "nodejs";
const schema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  password: z.string().min(10).max(128),
  phone: z.string().trim().max(20).optional(),
  preferredLanguage: z.enum(["en", "hi", "mr"]).default("en"),
});

export async function POST(req: NextRequest) {
  if (isRateLimited("register:" + requestIp(req), 5, 15 * 60 * 1000)) return NextResponse.json({ error: "Too many registration attempts. Please wait and try again." }, { status: 429 });
  try {
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "Check your details. Password must be at least 10 characters." }, { status: 400 });
    await connectDB();
    const email = parsed.data.email.toLowerCase();
    if (await User.exists({ email })) return NextResponse.json({ error: "An account with this email already exists. Please sign in." }, { status: 409 });
    const token = randomBytes(32).toString("hex");
    const user = await User.create({
      name: parsed.data.name, email, phone: parsed.data.phone ?? "",
      passwordHash: await bcrypt.hash(parsed.data.password, 12), role: "student",
      preferredLanguage: parsed.data.preferredLanguage, isActive: true, permissions: [],
      isEmailVerified: false, emailVerificationTokenHash: createHash("sha256").update(token).digest("hex"),
      emailVerificationExpires: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });
    const verifyUrl = appUrl("/api/auth/verify-email?token=" + token);
    try { await sendCosmoEmail({ to: user.email, name: user.name, subject: "Verify your CosmoCareer email", heading: "Confirm your email address", message: "Please verify your email address within 24 hours to activate your CosmoCareer account.", actionUrl: verifyUrl, actionLabel: "Verify email" }); } catch (emailError) { console.error("Registration verification email failed; user can request resend:", emailError); }
    await notifyAdmins({ subject: "New CosmoCareer student registration", heading: "New student registration", message: user.name + " registered with " + user.email, actionPath: "/admin" });
    return NextResponse.json({ success: true, requiresEmailConfirmation: true, message: "Your account has been created. Check your email for a verification link. The link expires in 24 hours." }, { status: 201 });
  } catch (error) {
    console.error("MongoDB registration/email failed:", error);
    return NextResponse.json({ error: "Unable to create your account or send the verification email. Please try again or contact support." }, { status: 500 });
  }
}
