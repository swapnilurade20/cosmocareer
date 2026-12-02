import { getSupabaseAdmin } from "@/lib/supabase-auth";

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[character] ?? character));
}

export async function notifyUser(input: {
  userId: string;
  title: string;
  message: string;
  href?: string;
  category?: "placement" | "learning" | "account" | "general";
  email?: boolean;
}) {
  const admin = getSupabaseAdmin();
  const { data: notification, error } = await admin.from("notifications").insert({
    user_id: input.userId,
    title: input.title.slice(0, 140),
    message: input.message.slice(0, 1000),
    href: input.href ?? null,
    category: input.category ?? "general",
  }).select("*").single();

  if (error) {
    console.error("In-app notification creation failed:", error);
    return null;
  }

  if (input.email === false || !process.env.RESEND_API_KEY || !process.env.RESEND_FROM_EMAIL) {
    return notification;
  }

  try {
    const { data: user, error: profileError } = await admin
      .from("profiles").select("full_name,email").eq("id", input.userId).maybeSingle();
    if (profileError) throw profileError;
    if (user?.email) {
      const base = (process.env.NEXT_PUBLIC_APP_URL || "").replace(/\/$/, "");
      const link = input.href && base ? base + input.href : base;
      const html = "<div style=\"font-family:Arial,sans-serif;max-width:600px;margin:auto\"><h2>" +
        escapeHtml(input.title) + "</h2><p>" + escapeHtml(input.message) + "</p>" +
        (link ? "<p><a href=\"" + escapeHtml(link) + "\">Open CosmoCareer</a></p>" : "") + "</div>";
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: "Bearer " + process.env.RESEND_API_KEY, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: process.env.RESEND_FROM_EMAIL,
          to: [user.email],
          subject: input.title,
          text: input.message + (link ? "\n\n" + link : ""),
          html,
        }),
      });
      if (!response.ok) console.error("Resend notification failed:", response.status, await response.text());
    }
  } catch (emailError) {
    console.error("Notification email error:", emailError);
  }

  return notification;
}
