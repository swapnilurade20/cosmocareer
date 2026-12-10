import { NextRequest, NextResponse } from "next/server";
import { getCurrentProfile } from "@/lib/supabase/profile";
import { sendCosmoEmail } from "@/lib/email";

export const runtime = "nodejs";
export async function POST(_req: NextRequest) {
  const profile = await getCurrentProfile();
  if (!profile?.isActive || profile.role !== "admin" || !profile.email) {
    return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
  }
  try {
    const result = await sendCosmoEmail({
      to: profile.email, subject: "CosmoCareer SMTP test", heading: "SMTP is working",
      message: "This test email was sent through the Hostinger SMTP settings configured for CosmoCareer.",
      actionUrl: process.env.NEXT_PUBLIC_APP_URL, actionLabel: "Open CosmoCareer",
    });
    return NextResponse.json({ success: true, message: "Test email accepted by the SMTP server." });
  } catch (error) {
    console.error("Admin SMTP test failed:", error);
    return NextResponse.json({ success: false, error: "SMTP test failed. Check Hostinger SMTP settings and application logs." }, { status: 503 });
  }
}
