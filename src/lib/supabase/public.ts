import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import { supabaseKey, supabaseUrl } from "./env";

/**
 * Cookie-less client for public data (anon role). Safe inside "use cache": it never
 * reads the request, and Row Level Security only lets it see published content.
 */
export function createPublicClient() {
  return createClient<Database>(supabaseUrl(), supabaseKey(), {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
