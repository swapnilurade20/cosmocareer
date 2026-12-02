import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/supabase/profile";

export async function GET() {
  try {
    const profile = await getCurrentProfile();
    if (!profile) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
    const supabase = await createSupabaseServerClient();
    const [{ data: notifications, error }, { count, error: countError }] = await Promise.all([
      supabase.from("notifications").select("id,title,message,href,category,read_at,created_at")
        .eq("user_id", profile.id).order("created_at", { ascending: false }).limit(100),
      supabase.from("notifications").select("id", { count: "exact", head: true })
        .eq("user_id", profile.id).is("read_at", null),
    ]);
    if (error) throw error;
    if (countError) throw countError;
    return NextResponse.json({notifications:(notifications??[]).map(n=>({_id:n.id,title:n.title,message:n.message,href:n.href,category:n.category,readAt:n.read_at,createdAt:n.created_at})),unread:count??0});
  } catch (error) {
    console.error("Notifications GET failed:", error);
    return NextResponse.json({ error: "Unable to load notifications." }, { status: 503 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
    const body = await req.json().catch(() => ({}));
    const supabase = await createSupabaseServerClient();
    const readAt = new Date().toISOString();
    if (body.markAllRead === true) {
      const { error } = await supabase.from("notifications").update({ read_at: readAt })
        .eq("user_id", profile.id).is("read_at", null);
      if (error) throw error;
      return NextResponse.json({ success: true });
    }
    const id = typeof body.id === "string" ? body.id : "";
    if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: "A valid notification id is required." }, { status: 400 });
    const { error } = await supabase.from("notifications").update({ read_at: readAt })
      .eq("id", id).eq("user_id", profile.id);
    if (error) throw error;
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Notifications PATCH failed:", error);
    return NextResponse.json({ error: "Unable to update notification." }, { status: 500 });
  }
}
