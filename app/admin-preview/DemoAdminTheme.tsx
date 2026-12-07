"use client";
import { useEffect, useState, type ReactNode } from "react";

export default function DemoAdminTheme({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [message, setMessage] = useState("");
  useEffect(() => {
    fetch("/api/settings/theme", { cache: "no-store" })
      .then((r) => r.ok ? r.json() : null)
      .then((data) => {
        if (data?.theme === "light" || data?.theme === "dark") {
          setTheme(data.theme);
          document.documentElement.dataset.siteTheme = data.theme;
          document.documentElement.style.colorScheme = data.theme;
        }
      }).catch(() => {});
  }, []);

  async function toggle() {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    document.documentElement.dataset.siteTheme = next;
    document.documentElement.style.colorScheme = next;
    window.dispatchEvent(new CustomEvent("cosmocareer-theme-change", { detail: next }));
    try {
      const response = await fetch("/api/settings/theme", {
        method: "PUT", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme: next }),
      });
      if (response.ok) setMessage("Published site-wide for all visitors.");
      else if (response.status === 403) setMessage("Preview only. Sign in as an administrator to publish this theme site-wide.");
      else setMessage("Theme changed in this preview, but could not be published.");
    } catch {
      setMessage("Theme changed in this preview, but could not be published.");
    }
  }

  return <div data-admin-demo-theme={theme} style={{ position: "relative", minHeight: "75vh", background: theme === "dark" ? "#0b1220" : "#f4f6fb", color: theme === "dark" ? "#e7ecf5" : "#18233c" }}>
    <div style={{ position: "absolute", right: 18, top: 12, zIndex: 20, display: "grid", justifyItems: "end", gap: 5 }}>
      <button type="button" onClick={toggle} aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"} style={{ border: "1px solid " + (theme === "dark" ? "#46536a" : "#d8deea"), borderRadius: 999, padding: "10px 15px", background: theme === "dark" ? "#202c40" : "#fff", color: theme === "dark" ? "#f8fafc" : "#18233c", fontWeight: 750, fontSize: 13, boxShadow: "0 5px 18px rgba(15,23,42,.14)", cursor: "pointer" }}>
        {theme === "light" ? "☾ Dark mode" : "☀ Light mode"}
      </button>
      {message && <span role="status" style={{ maxWidth: 290, padding: "6px 9px", borderRadius: 8, background: theme === "dark" ? "#172235" : "#fff", color: theme === "dark" ? "#dbe5f2" : "#4b5563", fontSize: 11, textAlign: "right" }}>{message}</span>}
    </div>
    {children}
  </div>;
}
