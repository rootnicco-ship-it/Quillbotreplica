import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { getSupabaseConfig, getSupabaseServiceKey } from "@/lib/server/env";

/**
 * Supabase client bound to the current visitor's session cookies.
 * Returns null when Supabase has not been configured yet.
 */
export async function createSupabaseServerClient() {
  const config = getSupabaseConfig();
  if (!config) return null;
  const cookieStore = await cookies();
  return createServerClient(config.url, config.anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Called from a context where cookies are read-only. The proxy refreshes sessions instead.
        }
      },
    },
  });
}

/**
 * Admin client using the service-role key. Bypasses row-level security, so it is
 * only used by trusted server code (the Stripe webhook). Never expose this key.
 */
export function createSupabaseAdminClient() {
  const config = getSupabaseConfig();
  const serviceKey = getSupabaseServiceKey();
  if (!config || !serviceKey) return null;
  return createClient(config.url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
