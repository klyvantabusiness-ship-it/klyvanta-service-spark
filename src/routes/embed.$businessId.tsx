import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { getWidgetBusiness } from "@/lib/widget.functions";
import { ChatWindow } from "@/components/chat-window";
import type { CSSProperties } from "react";
import { widgetForeground } from "@/lib/widget-colors";

const widgetOptions = (id: string) =>
  queryOptions({
    queryKey: ["widget-business", id],
    queryFn: () => getWidgetBusiness({ data: { id } }),
  });
// The chat window a business's website shows inside the ChatBuddy widget.
export const Route = createFileRoute("/embed/$businessId")({
  staticData: { sitemap: false },
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(widgetOptions(params.businessId)),
  head: () => ({
    meta: [
      { title: "Chat · Klyvanta ChatBuddy" },
      { name: "description", content: "Chat with this business's AI assistant." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Chat · Klyvanta ChatBuddy" },
      { property: "og:description", content: "Chat with this business's AI assistant." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: EmbeddedChat,
  errorComponent: () => <Unavailable />,
  notFoundComponent: () => <Unavailable />,
});
function Unavailable() {
  return (
    <div className="widget-page flex items-center justify-center p-8 text-center text-sm text-muted-foreground">
      This chat isn’t available right now.
    </div>
  );
}
function EmbeddedChat() {
  const { businessId } = Route.useParams();
  const { data } = useSuspenseQuery(widgetOptions(businessId));
  if (!data?.active) return <Unavailable />;
  return (
    <div className="widget-page" style={{ "--primary": data.business.widget_accent_color, "--primary-foreground": widgetForeground(data.business.widget_accent_color) } as CSSProperties}>
      <ChatWindow business={data.business} widget />
    </div>
  );
}
