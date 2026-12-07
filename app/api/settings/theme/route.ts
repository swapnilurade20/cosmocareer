import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import SiteSetting from "@/models/SiteSetting";
import { getCurrentProfile } from "@/lib/supabase/profile";

export async function GET() {
  try {
    await connectDB();
    const setting = await SiteSetting.findOne({ key: "site_theme" }).lean();
    const theme = setting?.value === "dark" ? "dark" : "light";
    return NextResponse.json({ theme }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Theme settings GET:", error);
    return NextResponse.json({ theme: "light" }, { status: 200 });
  }
}

export async function PUT(req: NextRequest) {
  const profile = await getCurrentProfile();
  if (!profile?.isActive || profile.role !== "admin") {
    return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
  }
  const body = await req.json().catch(() => null);
  if (!body || !["light", "dark"].includes(body.theme)) {
    return NextResponse.json({ error: "Choose light or dark mode." }, { status: 400 });
  }
  try {
    await connectDB();
    await SiteSetting.findOneAndUpdate(
      { key: "site_theme" },
      { $set: { value: body.theme, updatedBy: profile.id } },
      { upsert: true, new: true, runValidators: true },
    );
    return NextResponse.json({ success: true, theme: body.theme });
  } catch (error) {
    console.error("Theme settings PUT:", error);
    return NextResponse.json({ error: "Unable to save the website theme." }, { status: 503 });
  }
}
