import { createBrowserClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
export const hasSupabase = Boolean(SUPABASE_URL && SUPABASE_KEY);

let browser: SupabaseClient | null = null;

/** Browser client (keeps the admin session in cookies). */
export function getBrowserClient(): SupabaseClient | null {
  if (!hasSupabase) return null;
  if (!browser) browser = createBrowserClient(SUPABASE_URL, SUPABASE_KEY);
  return browser;
}

/** Server client for public, read-only data (never cached, so publishing shows up immediately). */
export function getServerClient(): SupabaseClient | null {
  if (!hasSupabase) return null;
  return createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
  });
}
