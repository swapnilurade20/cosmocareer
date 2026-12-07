import { NextRequest, NextResponse } from "next/server";
import { readSession, SESSION_COOKIE } from "@/lib/session";

export async function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;
  const accept = req.headers.get("accept") || "";
  if (path === "/" && accept.includes("text/markdown")) {
    const url = req.nextUrl.clone();
    url.pathname = "/agent-markdown";
    url.searchParams.set("source", "accept");
    return NextResponse.rewrite(url);
  }

  const token = req.cookies.get(SESSION_COOKIE)?.value;
  const session = token ? await readSession(token) : null;
  const protectedPath = ["/admin", "/dashboard", "/teacher", "/employee", "/employer", "/counsellor", "/notifications", "/service-orders"]
    .some((prefix) => path === prefix || path.startsWith(prefix + "/"));

  if (protectedPath && !session) {
    if (path.startsWith("/admin/")) {
      const preview = req.nextUrl.clone();
      preview.pathname = "/admin-preview/" + path.slice("/admin/".length);
      return NextResponse.rewrite(preview);
    }
    const login = new URL("/login", req.url);
    login.searchParams.set("next", path);
    return NextResponse.redirect(login);
  }

  if (!session) return NextResponse.next();

  const rolePath = ["/admin", "/employer", "/counsellor", "/employee", "/teacher"]
    .some((prefix) => path === prefix || path.startsWith(prefix + "/"));
  if (rolePath) {
    const role = session.role;
    const allowed =
      (path.startsWith("/admin") && role === "admin") ||
      (path.startsWith("/employer") && role === "employer") ||
      (path.startsWith("/counsellor") && ["admin", "counsellor"].includes(role)) ||
      (path.startsWith("/employee") && ["admin", "employee", "teacher"].includes(role)) ||
      (path.startsWith("/teacher") && ["admin", "teacher"].includes(role));
    if (!allowed) return NextResponse.redirect(new URL("/dashboard?denied=1", req.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/admin/:path*", "/dashboard/:path*", "/teacher/:path*", "/employee/:path*", "/employer/:path*", "/counsellor/:path*", "/notifications/:path*", "/service-orders/:path*"],
};
