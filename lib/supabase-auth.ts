import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let adminClient: SupabaseClient | null = null;
let publicClient: SupabaseClient | null = null;

function getSupabaseUrl() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  if (!url) throw new Error("Supabase URL is missing. Set NEXT_PUBLIC_SUPABASE_URL in the server environment.");
  return url;
}

function getPublicKey() {
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;
  if (!key) throw new Error("Supabase publishable/anon key is missing. Set NEXT_PUBLIC_SUPABASE_ANON_KEY.");
  return key;
}

function getServiceRoleKey() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("SUPABASE_SERVICE_ROLE_KEY is missing. Configure it as a server-only environment variable.");
  return key;
}

export function getSupabasePublic() {
  if (publicClient) return publicClient;
  publicClient = createClient(getSupabaseUrl(), getPublicKey(), {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  });
  return publicClient;
}

export function getSupabaseAdmin() {
  if (adminClient) return adminClient;
  adminClient = createClient(getSupabaseUrl(), getServiceRoleKey(), {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  });
  return adminClient;
}

export async function createSupabaseIdentity(email: string, password: string, name: string) {
  const { data, error } = await getSupabaseAdmin().auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { name },
  });
  if (error) throw error;
  if (!data.user) throw new Error("Supabase did not return a user.");
  return data.user;
}

export async function findSupabaseUserByEmail(email: string) {
  const admin = getSupabaseAdmin();
  for (let page = 1; page <= 20; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) throw error;
    const found = data.users.find((user) => user.email?.toLowerCase() === email.toLowerCase());
    if (found) return found;
    if (data.users.length < 1000) return null;
  }
  throw new Error("Supabase user lookup exceeded the safety limit.");
}

export async function ensureSupabaseUser(
  email: string,
  password: string,
  metadata: Record<string, string> = {},
) {
  const admin = getSupabaseAdmin();
  const existingUser = await findSupabaseUserByEmail(email);
  let user;

  if (existingUser) {
    const { data, error } = await admin.auth.admin.updateUserById(existingUser.id, {
      password,
      user_metadata: { ...existingUser.user_metadata, ...metadata },
    });
    if (error) throw error;
    user = data.user;
  } else {
    const { data, error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: metadata,
    });
    if (error) throw error;
    user = data.user;
  }

  if (!user) throw new Error("Supabase did not return a user.");
  return user;
}
