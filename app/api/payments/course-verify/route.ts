import { NextRequest, NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "node:crypto";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/supabase/profile";
import { getSupabaseAdmin } from "@/lib/supabase-auth";

export async function POST(req: NextRequest) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
    const body = await req.json().catch(() => ({}));
    const orderId = typeof body.razorpay_order_id === "string" ? body.razorpay_order_id : "";
    const paymentId = typeof body.razorpay_payment_id === "string" ? body.razorpay_payment_id : "";
    const signature = typeof body.razorpay_signature === "string" ? body.razorpay_signature : "";
    if (!orderId || !paymentId || !signature) return NextResponse.json({ error: "Payment details are incomplete." }, { status: 400 });

    const secret = process.env.RAZORPAY_KEY_SECRET;
    const keyId = process.env.RAZORPAY_KEY_ID;
    if (!secret || !keyId) return NextResponse.json({ error: "Payment verification is not configured." }, { status: 503 });

    const admin = getSupabaseAdmin();
    const { data: payment, error: paymentError } = await admin.from("payments")
      .select("id,student_id,course_id,amount,currency,status,razorpay_order_id")
      .eq("razorpay_order_id", orderId).eq("student_id", profile.id).maybeSingle();
    if (paymentError || !payment) return NextResponse.json({ error: "Payment order not found for your account." }, { status: 404 });
    if (payment.status === "paid") return NextResponse.json({ success: true, alreadyProcessed: true });
    if (payment.status !== "created") return NextResponse.json({ error: "This payment order cannot be verified." }, { status: 409 });

    const expected = createHmac("sha256", secret).update(orderId + "|" + paymentId).digest();
    let supplied: Buffer;
    try { supplied = Buffer.from(signature, "hex"); } catch { supplied = Buffer.alloc(0); }
    if (supplied.length !== expected.length || !timingSafeEqual(expected, supplied)) {
      return NextResponse.json({ error: "Payment signature could not be verified." }, { status: 400 });
    }

    const verifyResponse = await fetch("https://api.razorpay.com/v1/payments/" + encodeURIComponent(paymentId), {
      headers: { Authorization: "Basic " + Buffer.from(keyId + ":" + secret).toString("base64") },
      cache: "no-store",
    });
    const paymentDetails = await verifyResponse.json().catch(() => null);
    const expectedPaise = Math.round(Number(payment.amount) * 100);
    if (!verifyResponse.ok || paymentDetails?.order_id !== orderId || paymentDetails?.status !== "captured" ||
        paymentDetails?.amount !== expectedPaise || paymentDetails?.currency !== "INR") {
      return NextResponse.json({ error: "Payment is not yet captured. If money was deducted, contact support with your payment ID." }, { status: 409 });
    }

    const { error: updateError } = await admin.from("payments").update({
      status: "paid",
      razorpay_payment_id: paymentId,
      razorpay_signature: signature,
      paid_at: new Date().toISOString(),
    }).eq("id", payment.id).eq("status", "created");
    if (updateError) throw updateError;

    const { error: enrollmentError } = await admin.from("enrollments").upsert({
      student_id: profile.id,
      course_id: payment.course_id,
      status: "active",
      source: "payment",
      enrolled_at: new Date().toISOString(),
    }, { onConflict: "student_id,course_id" });
    if (enrollmentError) throw enrollmentError;
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Course payment verification failed:", error);
    return NextResponse.json({ error: "We could not confirm enrolment yet. Please contact support before making another payment." }, { status: 500 });
  }
}
