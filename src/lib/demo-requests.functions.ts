import { createServerFn } from "@tanstack/react-start";
import { demoRequestSchema } from "./chatbuddy";

/** The home page "Get my free demo" form: saved first, then emailed to Klyvanta. */
export const requestDemo = createServerFn({ method: "POST" })
  .inputValidator((d) => demoRequestSchema.parse(d))
  .handler(async ({ data }) => {
    const id = crypto.randomUUID();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("demo_requests").insert({
      id,
      name: data.name,
      company: data.company,
      website: data.website,
      email: data.email,
    });
    if (error) {
      console.error(`Demo request could not be saved: ${error.message}`);
      return { ok: false };
    }
    const { alertKlyvantaOfDemoRequest } = await import("./lead-alerts.server");
    await alertKlyvantaOfDemoRequest(id, data);
    return { ok: true };
  });
