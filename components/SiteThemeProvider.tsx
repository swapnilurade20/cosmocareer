"use client";
import { useEffect, useState, type ReactNode } from "react";

export default function SiteThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  useEffect(() => {
    let active = true;
    const apply = (next: "light" | "dark") => {
      if (!active) return;
      setTheme(next);
      document.documentElement.dataset.siteTheme = next;
      document.documentElement.style.colorScheme = next;
    };
    fetch("/api/settings/theme", { cache: "no-store" })
      .then((response) => response.ok ? response.json() : null)
      .then((data) => { if (data?.theme === "light" || data?.theme === "dark") apply(data.theme); })
      .catch(() => {});
    const onTheme = (event: Event) => {
      const next = (event as CustomEvent).detail;
      if (next === "light" || next === "dark") apply(next);
    };
    window.addEventListener("cosmocareer-theme-change", onTheme);
    return () => { active = false; window.removeEventListener("cosmocareer-theme-change", onTheme); };
  }, []);
  return <div data-site-theme={theme}>{children}</div>;
}
