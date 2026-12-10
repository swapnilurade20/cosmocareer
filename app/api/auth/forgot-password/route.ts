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
  if (isRateLimited("forgot:" + requestIp(req), 5, 15 * 60 * 1000)) return NextResponse.json({ error: "Too many requests. Please wait and try again." }, { status: 429 });
  const generic = { success: true, message: "If an account exists for that email, a password-reset link will be sent." };
  try {
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
    await connectDB();
    const user = await User.findOne({ email: parsed.data.email.toLowerCase(), isActive: true }).select("+passwordResetTokenHash +passwordResetExpires");
    if (user) {
      const token = randomBytes(32).toString("hex");
      user.passwordResetTokenHash = createHash("sha256").update(token).digest("hex");
      user.passwordResetExpires = new Date(Date.now() + 30 * 60 * 1000);
      await user.save();
      const url = appUrl("/reset-password?token=" + token);
      await sendCosmoEmail({ to: user.email, name: user.name, subject: "Reset your CosmoCareer password", heading: "Password reset requested", message: "Use this secure link within 30 minutes to choose a new password. If you did not request this, ignore this email.", actionUrl: url, actionLabel: "Reset password" });
    }
    return NextResponse.json(generic, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Password reset request failed:", error);
    return NextResponse.json({ error: "We could not process your request right now. Please try again later." }, { status: 503 });
  }
}
