import { NextRequest, NextResponse } from "next/server";
import { createHash } from "node:crypto";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import User from "@/models/User";

export const runtime = "nodejs";
const schema = z.object({ token: z.string().regex(/^[a-f0-9]{64}$/i), password: z.string().min(10).max(72) });
export async function POST(req: NextRequest) {
  try {
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "The reset link or new password is invalid. Passwords must be at least 10 characters." }, { status: 400 });
    await connectDB();
    const hash = createHash("sha256").update(parsed.data.token).digest("hex");
    const passwordHash = await bcrypt.hash(parsed.data.password, 12);
    const user = await User.findOneAndUpdate(
      { passwordResetTokenHash: hash, passwordResetExpires: { $gt: new Date() } },
      { $set: { passwordHash }, $unset: { passwordResetTokenHash: 1, passwordResetExpires: 1 } },
      { new: true },
    );
    if (!user) return NextResponse.json({ error: "This password-reset link is invalid, expired or already used. Request a new one." }, { status: 400 });
    return NextResponse.json({ success: true, message: "Your password has been changed. You can now sign in." }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Password reset failed:", error);
    return NextResponse.json({ error: "Unable to reset your password. Please try again." }, { status: 503 });
  }
}
