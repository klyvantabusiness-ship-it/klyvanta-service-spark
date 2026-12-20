import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/** The signed-in customer's Whop membership, checked on the server; null when they have none. */
export const getWhopAccess = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { syncWhopAccess } = await import("./whop.server");
    return syncWhopAccess(context.userId);
  });
