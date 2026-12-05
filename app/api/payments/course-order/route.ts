import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/supabase/profile";
import { getSupabaseAdmin } from "@/lib/supabase-auth";

export async function POST(req: NextRequest) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) return NextResponse.json({ error: "Please sign in before checkout." }, { status: 401 });
    const body = await req.json().catch(() => ({}));
    const courseId = typeof body.courseId === "string" ? body.courseId : "";
    if (!/^[0-9a-f-]{36}$/i.test(courseId)) return NextResponse.json({ error: "Choose a valid course." }, { status: 400 });

    const supabase = await createSupabaseServerClient();
    const { data: course, error: courseError } = await supabase.from("courses")
      .select("id,title,slug,price,is_published").eq("id", courseId).eq("is_published", true).maybeSingle();
    if (courseError || !course) return NextResponse.json({ error: "This course is unavailable." }, { status: 404 });
    const amountRupees = Number(course.price);
    if (!Number.isFinite(amountRupees) || amountRupees <= 0 || amountRupees > 1000000) {
      return NextResponse.json({ error: "This course is not configured for online checkout." }, { status: 409 });
    }

    const { data: existing } = await supabase.from("enrollments").select("id")
      .eq("student_id", profile.id).eq("course_id", courseId).eq("status", "active").maybeSingle();
    if (existing) return NextResponse.json({ error: "You are already enrolled in this course." }, { status: 409 });

    const keyId = process.env.RAZORPAY_KEY_ID;
    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !secret) return NextResponse.json({ error: "Online payments are not configured yet. Please contact support." }, { status: 503 });

    const receipt = ("cc_" + randomUUID().replace(/-/g, "")).slice(0, 40);
    const amountPaise = Math.round(amountRupees * 100);
    const response = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: { Authorization: "Basic " + Buffer.from(keyId + ":" + secret).toString("base64"), "Content-Type": "application/json" },
      body: JSON.stringify({ amount: amountPaise, currency: "INR", receipt, notes: { studentId: profile.id, courseId } }),
      cache: "no-store",
    });
    const order = await response.json().catch(() => null);
    if (!response.ok || !order?.id) {
      console.error("Razorpay order creation failed:", order);
      return NextResponse.json({ error: "Unable to start payment. Please try again." }, { status: 502 });
    }

    const admin = getSupabaseAdmin();
    const { error: insertError } = await admin.from("payments").insert({
      student_id: profile.id,
      course_id: courseId,
      amount: amountRupees,
      currency: "INR",
      status: "created",
      razorpay_order_id: order.id,
    });
    if (insertError) throw insertError;
    return NextResponse.json({ keyId, orderId: order.id, amount: order.amount, currency: order.currency, courseName: course.title });
  } catch (error) {
    console.error("Course checkout order failed:", error);
    return NextResponse.json({ error: "Unable to start checkout. Please try again." }, { status: 500 });
  }
}
