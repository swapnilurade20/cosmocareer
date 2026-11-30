import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/supabase/profile";

export async function GET() {
  try {
    const profile = await getCurrentProfile();
    if (!profile) return NextResponse.json({error:"Sign in required."},{status:401});
    const supabase = await createSupabaseServerClient();
    const {data:orders,error} = await supabase.from("service_orders")
      .select("id,service_id,service_name,customer_id,customer_name,customer_email,customer_phone,brief,reference_urls,requested_deadline,total_amount,advance_required,assigned_to,status,payment_status,advance_paid,balance_paid,created_at")
      .eq("customer_id",profile.id).order("created_at",{ascending:false}).limit(100);
    if (error) throw error;
    return NextResponse.json({orders:(orders??[]).map(o=>({_id:o.id,serviceName:o.service_name,status:o.status,createdAt:o.created_at,totalAmount:Number(o.total_amount),advanceRequired:Number(o.advance_required),paymentStatus:o.payment_status,brief:o.brief,advancePaid:Number(o.advance_paid??0),balancePaid:Number(o.balance_paid??0)}))});
  } catch(error) {
    console.error("Customer service orders GET failed:",error);
    return NextResponse.json({error:"Unable to load your service orders."},{status:503});
  }
}