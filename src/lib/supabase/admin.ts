import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import { supabaseUrl } from "./env";

/**
 * Service-role client: bypasses Row Level Security. Server code only, for the few
 * steps no signed-in session can do (filing a mentor application at sign-up, before
 * the email is confirmed). The key comes from SUPABASE_SECRET_KEY, which never has a
 * NEXT_PUBLIC_ prefix, so it never reaches the browser. Returns null when it isn't set.
 */
export function createAdminClient() {
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!key) return null;
  return createClient<Database>(supabaseUrl(), key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
