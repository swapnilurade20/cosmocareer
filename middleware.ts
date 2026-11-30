import { NextRequest, NextResponse } from "next/server";
import { refreshSupabaseSession } from "@/lib/supabase/middleware";
import { createServerClient } from "@supabase/ssr";

export async function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;
  const accept = req.headers.get("accept") || "";
  if (path === "/" && accept.includes("text/markdown")) {
    const url = req.nextUrl.clone();
    url.pathname = "/agent-markdown";
    url.searchParams.set("source", "accept");
    return NextResponse.rewrite(url);
  }

  const refreshed = await refreshSupabaseSession(req);
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return refreshed;

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: () => {},
    },
  });
  const { data: { user } } = await supabase.auth.getUser();
  const protectedPath = ["/admin", "/dashboard", "/teacher", "/employee", "/employer", "/counsellor", "/notifications", "/service-orders"]
    .some((prefix) => path === prefix || path.startsWith(prefix + "/"));

  if (protectedPath && !user) {
    const login = new URL("/login", req.url);
    login.searchParams.set("next", path);
    return NextResponse.redirect(login);
  }

  if (!user) return refreshed;
  const needsRole = path.startsWith("/admin") || path.startsWith("/employer") ||
    path.startsWith("/counsellor") || path.startsWith("/employee") || path.startsWith("/teacher");

  if (needsRole) {
    const { data: profile } = await supabase.from("profiles").select("role,is_active").eq("id", user.id).maybeSingle();
    const role = profile?.role;
    const active = profile?.is_active !== false;
    const allowed =
      active &&
      (path.startsWith("/admin") ? role === "admin" :
       path.startsWith("/employer") ? role === "employer" :
       path.startsWith("/counsellor") ? ["admin", "counsellor"].includes(role) :
       path.startsWith("/employee") ? ["admin", "employee", "teacher"].includes(role) :
       ["admin", "teacher"].includes(role));
    if (!allowed) return NextResponse.redirect(new URL("/dashboard?denied=1", req.url));
  }
  return refreshed;
}

export const config = {
  matcher: ["/", "/admin/:path*", "/dashboard/:path*", "/teacher/:path*", "/employee/:path*", "/employer/:path*", "/counsellor/:path*", "/notifications/:path*", "/service-orders/:path*"],
};
