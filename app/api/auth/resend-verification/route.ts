import { NextRequest, NextResponse } from "next/server";
import { createHash, randomBytes } from "node:crypto";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { appUrl, sendCosmoEmail } from "@/lib/email";
import { isRateLimited, requestIp } from "@/lib/rate-limit";

export const runtime = "nodejs";
const schema = z.object({ email: z.string().trim().email().max(254) });
export async function POST(req: NextRequest) {
  if (isRateLimited("verify-resend:" + requestIp(req), 5, 15 * 60 * 1000)) return NextResponse.json({ error: "Too many requests. Please wait and try again." }, { status: 429 });
  try {
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
    await connectDB();
    const user = await User.findOne({ email: parsed.data.email.toLowerCase(), isActive: true, isEmailVerified: false }).select("+emailVerificationTokenHash +emailVerificationExpires");
    if (user) {
      const token = randomBytes(32).toString("hex");
      user.emailVerificationTokenHash = createHash("sha256").update(token).digest("hex");
      user.emailVerificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
      await user.save();
      await sendCosmoEmail({ to: user.email, name: user.name, subject: "Verify your CosmoCareer email", heading: "Confirm your email address", message: "Use this link within 24 hours to activate your account.", actionUrl: appUrl("/api/auth/verify-email?token=" + token), actionLabel: "Verify email" });
    }
    return NextResponse.json({ success: true, message: "If your account needs verification, a new link has been sent." }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Resend verification email failed:", error);
    return NextResponse.json({ error: "Unable to send a verification email right now. Please try again later." }, { status: 503 });
  }
}
