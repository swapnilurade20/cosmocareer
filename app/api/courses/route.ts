import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Course from "@/models/Course";
export async function GET() {
  try {
    await connectDB();
    const rows = await Course.find({ isPublished: true }).sort({ createdAt: -1 }).lean();
    const courses = rows.map((c) => ({ id: String(c._id), title: c.title, slug: c.slug, short_description: c.shortDescription, shortDescription: c.shortDescription, description: c.description, category: c.category, level: c.level, duration_weeks: c.durationWeeks, durationWeeks: c.durationWeeks, price: c.price, language: c.language }));
    return NextResponse.json({ courses }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("MongoDB public course catalogue failed:", error);
    return NextResponse.json({ error: "Course catalogue is temporarily unavailable. Please try again shortly." }, { status: 503 });
  }
}
