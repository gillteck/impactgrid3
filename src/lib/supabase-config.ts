import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

// These values identify the public project and are safe to ship to the browser.
const runtimeUrl =
  typeof import.meta !== "undefined" && import.meta.env
    ? import.meta.env.VITE_SUPABASE_URL
    : undefined;
const runtimeKey =
  typeof import.meta !== "undefined" && import.meta.env
    ? import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
    : undefined;

export const SUPABASE_URL =
  runtimeUrl || "https://vnwkmnmmcdnicncfkwqt.supabase.co";
export const SUPABASE_PUBLISHABLE_KEY =
  runtimeKey || "sb_publishable_dNbhAebt0lszngyt3HX5kw_R9NH99nt";

export function supabaseFetch(key: string): typeof fetch {
  return (input, init) => {
    const headers = new Headers(
      typeof Request !== "undefined" && input instanceof Request ? input.headers : undefined,
    );
    if (init?.headers) new Headers(init.headers).forEach((value, name) => headers.set(name, value));
    if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
      headers.delete("Authorization");
    }
    headers.set("apikey", key);
    return fetch(input, { ...init, headers });
  };
}

export function createPublicClient() {
  return createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: supabaseFetch(SUPABASE_PUBLISHABLE_KEY) },
  });
}

// Public browser operations, including signed media uploads, use this client.
export const supabase = createPublicClient();
