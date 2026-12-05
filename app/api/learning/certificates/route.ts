import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/supabase/profile";

export async function GET(req: NextRequest) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.from("certificates")
      .select("id,certificate_number,verification_code,issued_at,status,courses(title)")
      .eq("student_id", profile.id).order("issued_at", { ascending: false });
    if (error) throw error;
    return NextResponse.json({
      certificates: (data ?? []).map((certificate) => ({
        certificateNumber: certificate.certificate_number,
        issuedAt: certificate.issued_at,
        status: certificate.status,
        course: certificate.courses,
        verificationUrl: new URL("/verify-certificate/" + certificate.verification_code, req.nextUrl.origin).toString(),
      })),
    });
  } catch (error) {
    console.error("Certificates GET failed:", error);
    return NextResponse.json({ error: "Unable to load certificates." }, { status: 503 });
  }
}
