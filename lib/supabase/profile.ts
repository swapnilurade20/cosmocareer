import type { User } from "@supabase/supabase-js";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type AppRole = "student" | "teacher" | "employee" | "counsellor" | "employer" | "admin";
const allowedRoles: AppRole[] = ["student", "teacher", "employee", "counsellor", "employer", "admin"];

export type AppProfile = {
  id: string;
  name: string;
  email: string;
  role: AppRole;
  isActive: boolean;
  preferredLanguage: string;
  permissions: string[];
};

export async function getCurrentProfile(user?: User | null): Promise<AppProfile | null> {
  const supabase = await createSupabaseServerClient();
  let authUser = user;
  if (!authUser) {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) return null;
    authUser = data.user;
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", authUser.id)
    .maybeSingle();

  if (error || !profile) return null;
  const row = profile as Record<string, unknown>;
  const metadata = authUser.user_metadata ?? {};
  const rawRole = String(row.role ?? "student");
  const role = allowedRoles.includes(rawRole as AppRole) ? rawRole as AppRole : "student";
  const isActive = row.is_active !== false;
  if (!isActive) return null;

  return {
    id: authUser.id,
    name: String(row.name ?? row.full_name ?? row.display_name ?? metadata.name ?? metadata.full_name ?? ""),
    email: authUser.email ?? "",
    role,
    isActive,
    preferredLanguage: String(row.preferred_language ?? "en"),
    permissions: Array.isArray(row.permissions) ? row.permissions.map(String) : [],
  };
}
