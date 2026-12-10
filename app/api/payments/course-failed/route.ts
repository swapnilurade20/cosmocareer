import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { getCurrentProfile } from "@/lib/supabase/profile";
import Payment from "@/models/Payment";
import Course from "@/models/Course";
import User from "@/models/User";
import { sendCosmoEmail } from "@/lib/email";
import { notifyAdmins } from "@/lib/notify";

export async function POST(req: NextRequest) {
  try {
    const profile = await getCurrentProfile();
    if (!profile || !mongoose.isValidObjectId(profile.id)) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
    const body = await req.json().catch(() => ({}));
    const orderId = typeof body.orderId === "string" ? body.orderId : "";
    const paymentId = typeof body.paymentId === "string" ? body.paymentId : "";
    if (!orderId || !paymentId) return NextResponse.json({ error: "Payment references are required." }, { status: 400 });
    const keyId = process.env.RAZORPAY_KEY_ID, secret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !secret) return NextResponse.json({ error: "Payment verification is not configured." }, { status: 503 });
    await connectDB();
    const payment = await Payment.findOne({ razorpayOrderId: orderId, studentId: new mongoose.Types.ObjectId(profile.id) });
    if (!payment) return NextResponse.json({ error: "Payment order not found." }, { status: 404 });
    const response = await fetch("https://api.razorpay.com/v1/payments/" + encodeURIComponent(paymentId), { headers: { Authorization: "Basic " + Buffer.from(keyId + ":" + secret).toString("base64") }, cache: "no-store" });
    const details = await response.json().catch(() => null);
    if (!response.ok || details?.order_id !== orderId || details?.status !== "failed") return NextResponse.json({ error: "Razorpay has not confirmed this payment as failed." }, { status: 409 });
    if (payment.status === "paid") return NextResponse.json({ error: "This payment is already marked as paid." }, { status: 409 });
    payment.status = "failed";
    payment.razorpayPaymentId = paymentId;
    await payment.save();
    try {
      const [student, course] = await Promise.all([User.findById(profile.id).select("name email").lean(), Course.findById(payment.courseId).select("title").lean()]);
      if (student?.email) await sendCosmoEmail({ to: student.email, name: student.name, subject: "CosmoCareer payment was not completed", heading: "Payment unsuccessful", message: "Razorpay confirmed that your payment for " + (course?.title || "the course") + " was unsuccessful. No course access was granted. You can retry checkout from the course page.", actionUrl: new URL("/courses", req.nextUrl.origin).toString(), actionLabel: "Browse courses" });
      await notifyAdmins({ subject: "CosmoCareer payment failed", heading: "Payment failure confirmed", message: "Student: " + (student?.email || profile.email) + "\nCourse: " + (course?.title || "Unknown") + "\nOrder: " + orderId + "\nPayment: " + paymentId, actionPath: "/admin/payments" });
    } catch (emailError) { console.error("Payment failure email failed:", emailError); }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Payment failure handling failed:", error);
    return NextResponse.json({ error: "Unable to process the payment status." }, { status: 503 });
  }
}
