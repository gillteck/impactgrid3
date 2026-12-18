import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { SUPABASE_URL, supabaseFetch } from "./supabase-config";

function createAdminClient() {
  const key = process.env["NEW_SUPABASE_SECRET_KEY"];
  if (!key) throw new Error("The website database connection is not configured.");
  return createClient<Database>(SUPABASE_URL, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: supabaseFetch(key) },
  });
}

let adminClient: ReturnType<typeof createAdminClient> | undefined;

// Lazy creation keeps the private key inside server handlers and out of browser bundles.
export const supabaseAdmin = new Proxy({} as ReturnType<typeof createAdminClient>, {
  get(_, property, receiver) {
    if (!adminClient) adminClient = createAdminClient();
    return Reflect.get(adminClient, property, receiver);
  },
});
