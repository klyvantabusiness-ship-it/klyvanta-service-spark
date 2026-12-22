import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { getBusiness } from "@/lib/business.functions";
import { pageMeta } from "@/lib/chatbuddy";
import { ChatPortal } from "@/components/chat-portal";
export const Route = createFileRoute("/chat/$businessId_/$threadId")({
  staticData: { sitemap: false },
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(
      queryOptions({
        queryKey: ["business", params.businessId],
        queryFn: () => getBusiness({ data: { id: params.businessId } }),
      }),
    ),
  head: () => pageMeta("Your conversation"),
  component: SavedChat,
  errorComponent: () => (
    <div className="p-8">This conversation could not load. Please refresh and try again.</div>
  ),
  notFoundComponent: () => <div className="p-8">Conversation not found.</div>,
});
function SavedChat() {
  const { businessId, threadId } = Route.useParams();
  const { data } = useSuspenseQuery({
    queryKey: ["business", businessId],
    queryFn: () => getBusiness({ data: { id: businessId } }),
  });
  return data ? (
    <ChatPortal business={data} threadId={threadId} />
  ) : (
    <div className="p-8">Business not found.</div>
  );
}
