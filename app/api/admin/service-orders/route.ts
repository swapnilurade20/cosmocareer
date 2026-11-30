import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentProfile } from "@/lib/supabase/profile";
import { getSupabaseAdmin } from "@/lib/supabase-auth";

const statuses = ["new","reviewing","awaiting_advance","in_progress","review","completed","cancelled"] as const;
const schema = z.object({
  id: z.string().uuid(),
  status: z.enum(statuses).optional(),
  assignedTo: z.string().uuid().or(z.literal("")).optional(),
  note: z.string().trim().min(1).max(2000).optional(),
  advancePaid: z.number().min(0).optional(),
  balancePaid: z.number().min(0).optional(),
}).refine(v => Object.keys(v).some(k => k !== "id"));
async function authorize() {
  const p = await getCurrentProfile();
  return p?.isActive && (p.role === "admin" || p.permissions.includes("services.manage")) ? p : null;
}
export async function GET() {
  if (!await authorize()) return NextResponse.json({ error: "Services management permission required." }, { status: 403 });
  try {
    const admin = getSupabaseAdmin();
    const { data, error } = await admin.from("service_orders")
      .select("*,assigned_staff:profiles!service_orders_assigned_to_fkey(id,full_name,email),customer:profiles!service_orders_customer_id_fkey(id,full_name,email,phone),service_order_staff_notes(id,staff_id,note,created_at)")
      .order("created_at", { ascending: false }).limit(300);
    if (error) throw error;
    return NextResponse.json({ orders: data ?? [] });
  } catch (error) {
    console.error("Admin service orders GET:", error);
    return NextResponse.json({ error: "Unable to load service orders." }, { status: 503 });
  }
}
export async function PATCH(req: NextRequest) {
  const actor = await authorize();
  if (!actor) return NextResponse.json({ error: "Services management permission required." }, { status: 403 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid service order update." }, { status: 400 });
  const v = parsed.data, admin = getSupabaseAdmin();
  try {
    const { data: current, error: loadError } = await admin.from("service_orders").select("*").eq("id", v.id).maybeSingle();
    if (loadError) throw loadError;
    if (!current) return NextResponse.json({ error: "Order not found." }, { status: 404 });
    const patch: Record<string, unknown> = {};
    if (v.status !== undefined) patch.status = v.status;
    if (v.assignedTo !== undefined) {
      if (v.assignedTo === "") patch.assigned_to = null;
      else {
        const { data: staff, error } = await admin.from("profiles").select("id,role,is_active").eq("id", v.assignedTo).maybeSingle();
        if (error) throw error;
        if (!staff || !staff.is_active || !["admin","teacher","employee"].includes(staff.role)) {
          return NextResponse.json({ error: "Assigned account must be an active admin, teacher or employee." }, { status: 400 });
        }
        patch.assigned_to = staff.id;
      }
    }
    if (v.advancePaid !== undefined || v.balancePaid !== undefined) {
      const advance = v.advancePaid ?? Number(current.advance_paid);
      const balance = v.balancePaid ?? Number(current.balance_paid);
      if (advance < 0 || balance < 0 || advance + balance > Number(current.total_amount)) {
        return NextResponse.json({ error: "Payment amounts must be valid and cannot exceed the order total." }, { status: 400 });
      }
      patch.advance_paid = advance;
      patch.balance_paid = balance;
      patch.payment_status = advance + balance === 0 ? "unpaid" : advance + balance >= Number(current.total_amount) ? "paid" : "partially_paid";
    }
    let updated = current;
    if (Object.keys(patch).length) {
      const { data, error } = await admin.from("service_orders").update(patch).eq("id", v.id).select("*").single();
      if (error) throw error;
      updated = data;
    }
    if (v.note) {
      const { error } = await admin.from("service_order_staff_notes").insert({ order_id: v.id, staff_id: actor.id, note: v.note });
      if (error) throw error;
    }
    if (v.status !== undefined && v.status !== current.status) {
      const { error } = await admin.from("notifications").insert({
        user_id: current.customer_id, title: "Service order updated",
        message: "Your " + current.service_name + " order status is now " + v.status.replace(/_/g, " ") + ".",
        href: "/service-orders", category: "general",
      });
      if (error) console.error("Service order notification failed:", error);
    }
    return NextResponse.json({ order: updated });
  } catch (error) {
    console.error("Admin service order PATCH:", error);
    return NextResponse.json({ error: "Unable to update service order." }, { status: 503 });
  }
}
