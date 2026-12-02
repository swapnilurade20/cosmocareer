import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase-auth";

export async function GET(_req: Request, { params }: { params: Promise<{ code: string }> }) {
  try {
    const { code } = await params;
    if (!/^[a-f0-9]{32,64}$/i.test(code)) return NextResponse.json({ valid: false, error: "Certificate not found or revoked." }, { status: 404 });
    const admin = getSupabaseAdmin();
    const { data: certificate, error } = await admin.from("certificates")
      .select("certificate_number,issued_at,status,profiles:student_id(full_name),courses:course_id(title)")
      .eq("verification_code", code).eq("status", "valid").maybeSingle();
    if (error || !certificate) return NextResponse.json({ valid: false, error: "Certificate not found or revoked." }, { status: 404 });
    const student = Array.isArray(certificate.profiles) ? certificate.profiles[0] : certificate.profiles;
    const course = Array.isArray(certificate.courses) ? certificate.courses[0] : certificate.courses;
    return NextResponse.json({
      valid: true,
      certificateNumber: certificate.certificate_number,
      studentName: student?.full_name ?? "Learner",
      courseTitle: course?.title ?? "Course",
      issuedAt: certificate.issued_at,
    });
  } catch (error) {
    console.error("Certificate verification failed:", error);
    return NextResponse.json({ valid: false, error: "Certificate verification is temporarily unavailable." }, { status: 503 });
  }
}
