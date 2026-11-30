import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/supabase/profile";

export async function GET() {
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.from("services").select("*").eq("is_published", true).order("category", { ascending: true });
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
    const phone = typeof body.phone === "string" ? body.phone.trim() : profile.phone;
    if (!serviceId || brief.length < 20 || brief.length > 5000 || !phone || phone.length > 20) {
      return NextResponse.json({ error: "Choose a service, add a project brief (at least 20 characters), and provide a phone number." }, { status: 400 });
    }

    const { data: service, error: serviceError } = await supabase.from("services").select("id,name,price,advance_amount").eq("id", serviceId).eq("is_published", true).maybeSingle();
    if (serviceError || !service) return NextResponse.json({ error: "This service is not available." }, { status: 404 });

    const referenceUrls = Array.isArray(body.referenceUrls)
      ? body.referenceUrls.slice(0, 8).map((v: unknown) => String(v).trim()).filter((v: string) => /^https?:\/\//i.test(v)).map((v: string) => v.slice(0, 500))
      : [];
    const requestedDeadline = body.requestedDeadline ? new Date(body.requestedDeadline) : null;
    if (requestedDeadline && Number.isNaN(requestedDeadline.getTime())) return NextResponse.json({ error: "Invalid requested deadline." }, { status: 400 });

    const { data: order, error } = await supabase.from("service_orders").insert({
      service_id: service.id,
      service_name: service.name,
      customer_id: profile.id,
      customer_name: profile.name,
      customer_email: profile.email,
      customer_phone: phone,
      brief,
      reference_urls: referenceUrls,
      requested_deadline: requestedDeadline?.toISOString() ?? null,
      total_amount: service.price,
      advance_required: service.advance_amount,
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
