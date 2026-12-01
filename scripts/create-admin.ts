import "dotenv/config";
import { createClient } from "@supabase/supabase-js";

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME?.trim() || "CosmoCareer Admin";
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!email || !password || password.length < 14) {
    throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD (minimum 14 characters) in the server environment before running this script.");
  }
  if (!url || !serviceKey) {
    throw new Error("Set NEXT_PUBLIC_SUPABASE_URL (or SUPABASE_URL) and SUPABASE_SERVICE_ROLE_KEY before running this script.");
  }

  // This script is server-only. Never expose the service-role key to browser code.
  const supabase = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  });

  let authUser = null;
  for (let page = 1; page <= 20; page++) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) throw error;
    authUser = data.users.find((user) => user.email?.toLowerCase() === email) ?? null;
    if (authUser || data.users.length < 1000) break;
  }

  if (authUser) {
    const { data, error } = await supabase.auth.admin.updateUserById(authUser.id, {
      password,
      email_confirm: true,
      user_metadata: { ...authUser.user_metadata, name, full_name: name },
    });
    if (error) throw error;
    authUser = data.user;
  } else {
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { name, full_name: name },
    });
    if (error) throw error;
    authUser = data.user;
  }

  if (!authUser) throw new Error("Supabase did not return an administrator user.");
  const { error: profileError } = await supabase.from("profiles").upsert({
    id: authUser.id,
    full_name: name,
    email,
    role: "admin",
    is_active: true,
    preferred_language: "en",
  }, { onConflict: "id" });
  if (profileError) throw profileError;

  console.log("Supabase administrator account is ready.");
  console.log("Sign in using ADMIN_EMAIL and ADMIN_PASSWORD.");
}

main().catch((error) => {
  console.error("Supabase admin bootstrap failed:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
