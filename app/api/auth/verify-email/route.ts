import { NextRequest, NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { sendCosmoEmail } from "@/lib/email";

export const runtime = "nodejs";
export async function GET(req: NextRequest) {
  try {
    const token = req.nextUrl.searchParams.get("token") || "";
    if (!/^[a-f0-9]{64}$/i.test(token)) return NextResponse.redirect(new URL("/login?verified=invalid", req.url));
    await connectDB();
    const hash = createHash("sha256").update(token).digest("hex");
    const user = await User.findOneAndUpdate(
      { emailVerificationTokenHash: hash, emailVerificationExpires: { $gt: new Date() }, isEmailVerified: false },
      { $set: { isEmailVerified: true }, $unset: { emailVerificationTokenHash: 1, emailVerificationExpires: 1 } },
      { new: true },
    ).select("name email");
    if (!user) return NextResponse.redirect(new URL("/login?verified=invalid", req.url));
    try { await sendCosmoEmail({ to: user.email, name: user.name, subject: "Welcome to CosmoCareer", heading: "Your email is verified", message: "Your account is now active. Sign in to explore courses and start learning.", actionUrl: new URL("/login", req.url).toString(), actionLabel: "Sign in" }); } catch (emailError) { console.error("Welcome email failed after verification:", emailError); }
    return NextResponse.redirect(new URL("/login?verified=success", req.url));
  } catch (error) {
    console.error("Email verification failed:", error);
    return NextResponse.redirect(new URL("/login?verified=error", req.url));
  }
}
