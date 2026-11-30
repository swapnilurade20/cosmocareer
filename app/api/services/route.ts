import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/supabase/profile";
import { getSupabaseAdmin } from "@/lib/supabase-auth";

export async function GET() {
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("services")
      .select("*")
      .eq("is_published", true)
      .order("category", { ascending: true });
    if (error) throw error;
    return NextResponse.json({ services: data ?? [] });
  } catch (error) {
    console.error("Supabase services catalogue failed:", error);
    return NextResponse.json({ error: "Services are temporarily unavailable." }, { status: 503 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const supabase = await createSupabaseServerClient();
    const profile = await getCurrentProfile();
    if (!profile) return NextResponse.json({ error: "Sign in to request a service." }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const serviceId = typeof body.serviceId === "string" ? body.serviceId : "";
    const brief = typeof body.brief === "string" ? body.brief.trim() : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
    if (!serviceId || brief.length < 20 || brief.length > 5000 || !phone || phone.length > 20) {
      return NextResponse.json({ error: "Choose a service, add a project brief (at least 20 characters), and provide a phone number." }, { status: 400 });
    }

    const { data: service, error: serviceError } = await supabase
      .from("services").select("*").eq("id", serviceId).eq("is_published", true).maybeSingle();
    if (serviceError || !service) return NextResponse.json({ error: "This service is not available." }, { status: 404 });

    // Use the server-only service key for the write; never expose it to the browser.
    // RLS still governs normal user reads. This endpoint derives customer identity from Auth.
    const admin = getSupabaseAdmin();
    const { data: order, error } = await admin.from("service_orders").insert({
      service_id: service.id,
      customer_id: profile.id,
      brief,
      customer_phone: phone,
      status: "pending",
    }).select("*").single();

    if (error) {
      console.error("Service order insert failed:", error);
      return NextResponse.json({ error: "Unable to submit your service request right now." }, { status: 500 });
    }
    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    console.error("Supabase service order failed:", error);
    return NextResponse.json({ error: "Unable to submit your service request right now." }, { status: 500 });
  }
}
