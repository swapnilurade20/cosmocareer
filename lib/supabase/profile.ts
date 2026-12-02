import type { User } from "@supabase/supabase-js";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type AppRole = "student" | "teacher" | "employee" | "counsellor" | "employer" | "admin";
const allowedRoles: AppRole[] = ["student", "teacher", "employee", "counsellor", "employer", "admin"];

export type AppProfile = {
  id: string;
  name: string;
  email: string;
  phone: string;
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
    .select("id,full_name,email,phone,role,preferred_language,is_active")
    .eq("id", authUser.id)
    .maybeSingle();

  if (error || !profile || !profile.is_active) return null;
  const rawRole = String(profile.role ?? "student");
  const role = allowedRoles.includes(rawRole as AppRole) ? rawRole as AppRole : "student";

  const { data: permissionRows } = await supabase
    .from("staff_permissions")
    .select("permission")
    .eq("user_id", authUser.id);

  return {
    id: authUser.id,
    name: profile.full_name || String(authUser.user_metadata?.name ?? ""),
    email: profile.email || authUser.email || "",
    phone: profile.phone || "",
    role,
    isActive: profile.is_active,
    preferredLanguage: profile.preferred_language || "en",
    permissions: (permissionRows ?? []).map((row) => row.permission),
  };
}
