import { createServerClient } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";

export async function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;
  const accept = req.headers.get("accept") || "";

  if (path === "/" && accept.includes("text/markdown")) {
    const url = req.nextUrl.clone();
    url.pathname = "/agent-markdown";
    url.searchParams.set("source", "accept");
    return NextResponse.rewrite(url);
  }

  let response = NextResponse.next({ request: req });
  let refreshedCookies: { name: string; value: string; options?: Record<string, unknown> }[] = [];
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    if (path.startsWith("/admin/")) {
      const preview = req.nextUrl.clone();
      preview.pathname = "/admin-preview/" + path.slice("/admin/".length);
      return NextResponse.rewrite(preview);
    }
    const protectedPath = ["/admin", "/dashboard", "/teacher", "/employee", "/employer", "/counsellor", "/notifications", "/service-orders"]
      .some((prefix) => path === prefix || path.startsWith(prefix + "/"));
    if (protectedPath) {
      const login = new URL("/login", req.url);
      login.searchParams.set("next", path);
      return NextResponse.redirect(login);
    }
    return response;
  }

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll(values) {
        refreshedCookies = values;
        values.forEach(({ name, value }) => req.cookies.set(name, value));
        response = NextResponse.next({ request: req });
        values.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  // getUser validates the access token with Supabase and refreshes the session cookies.
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  const protectedPath = ["/admin", "/dashboard", "/teacher", "/employee", "/employer", "/counsellor", "/notifications", "/service-orders"]
    .some((prefix) => path === prefix || path.startsWith(prefix + "/"));

  const redirectWithCookies = (url: URL) => {
    const redirect = NextResponse.redirect(url);
    refreshedCookies.forEach(({ name, value, options }) => redirect.cookies.set(name, value, options as never));
    return redirect;
  };

  if (protectedPath && (!user || authError)) {
    if (path.startsWith("/admin/")) {
      const preview = req.nextUrl.clone();
      preview.pathname = "/admin-preview/" + path.slice("/admin/".length);
      return NextResponse.rewrite(preview);
    }
    const login = new URL("/login", req.url);
    login.searchParams.set("next", path);
    return redirectWithCookies(login);
  }

  if (!user) return response;

  const needsRole = ["/admin", "/employer", "/counsellor", "/employee", "/teacher"]
    .some((prefix) => path === prefix || path.startsWith(prefix + "/"));

  if (needsRole) {
    const { data: profile, error } = await supabase
      .from("profiles")
      .select("role,is_active")
      .eq("id", user.id)
      .maybeSingle();

    const role = profile?.role;
    const active = profile?.is_active === true;
    const allowed = !error && active && (
      path.startsWith("/admin") ? role === "admin" :
      path.startsWith("/employer") ? role === "employer" :
      path.startsWith("/counsellor") ? ["admin", "counsellor"].includes(role) :
      path.startsWith("/employee") ? ["admin", "employee", "teacher"].includes(role) :
      ["admin", "teacher"].includes(role)
    );

    if (!allowed) {
      return redirectWithCookies(new URL("/dashboard?denied=1", req.url));
    }
  }

  return response;
}

export const config = {
  matcher: ["/", "/admin/:path*", "/dashboard/:path*", "/teacher/:path*", "/employee/:path*", "/employer/:path*", "/counsellor/:path*", "/notifications/:path*", "/service-orders/:path*"],
};
