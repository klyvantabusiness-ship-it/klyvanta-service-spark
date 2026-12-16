import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
export async function readBusiness(id: string) {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  const client = createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`)
          headers.delete("Authorization");
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
  const { data, error } = await client.from("businesses").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error("Business information is unavailable.");
  return data;
}
