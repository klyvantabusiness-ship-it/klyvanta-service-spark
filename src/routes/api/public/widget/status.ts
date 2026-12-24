import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { widgetForeground } from "@/lib/widget-colors";

// Any website may ask whether a business's chatbot is on; the answer holds no private data.
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Cache-Control": "no-store",
};
export const Route = createFileRoute("/api/public/widget/status")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      OPTIONS: async () => new Response(null, { status: 204, headers: cors }),
      GET: async ({ request }) => {
        const id = z.uuid().safeParse(new URL(request.url).searchParams.get("id"));
        if (!id.success) return Response.json({ active: false }, { status: 400, headers: cors });
        try {
          const { readBusiness } = await import("@/lib/business.server");
          const business = await readBusiness(id.data);
          if (!business) return Response.json({ active: false }, { status: 404, headers: cors });
          const { businessChatAllowed } = await import("@/lib/widget.server");
          const active = await businessChatAllowed(business.id);
          return Response.json(active ? { active, name: business.name, color: business.widget_accent_color, foreground: widgetForeground(business.widget_accent_color) } : { active }, { headers: cors });
        } catch (e) {
          console.error("Widget status failed:", e);
          return Response.json({ active: false }, { status: 500, headers: cors });
        }
      },
    },
  },
});
