import { NextRequest, NextResponse } from "next/server";
import { getCurrentProfile } from "@/lib/supabase/profile";
import { getSupabaseAdmin } from "@/lib/supabase-auth";

export async function GET(req: NextRequest) {
  const p = await getCurrentProfile();
  if (!p?.isActive || !(p.role === "admin" || p.permissions.includes("reports.read"))) {
    return NextResponse.json({ error: "Reports permission required." }, { status: 403 });
  }
  try {
    const params = req.nextUrl.searchParams;
    const status = params.get("status") || "all";
    const search = (params.get("q") || "").trim().slice(0, 120);
    const admin = getSupabaseAdmin();
    let query = admin.from("payments").select("*,profiles:student_id(id,full_name,email,phone),courses:course_id(id,title,slug)", { count: "exact" })
      .order("created_at", { ascending: false }).limit(500);
    if (["created","paid","failed","refunded"].includes(status)) query = query.eq("status", status);
    if (search) {
      const safe = search.replace(/[,%()]/g, " ").trim();
      query = query.or("razorpay_order_id.ilike.%"+safe+"%,razorpay_payment_id.ilike.%"+safe+"%");
    }
    const { data, error, count } = await query;
    if (error) throw error;
    const rows = data ?? [];
    const { data: allForStats, error: statsError } = await admin.from("payments").select("status,amount");
    if (statsError) throw statsError;
    const stats = { count: allForStats.length, paidCount: 0, paidAmount: 0, pendingCount: 0, failedCount: 0, refundedCount: 0 };
    for (const row of allForStats) {
      if (row.status === "paid") { stats.paidCount++; stats.paidAmount += Number(row.amount); }
      if (row.status === "created") stats.pendingCount++;
      if (row.status === "failed") stats.failedCount++;
      if (row.status === "refunded") stats.refundedCount++;
    }
    return NextResponse.json({ payments: rows, total: count ?? rows.length, stats, limit: 500 });
  } catch (error) {
    console.error("Admin payments GET:", error);
    return NextResponse.json({ error: "Unable to load payment reports." }, { status: 503 });
  }
}
