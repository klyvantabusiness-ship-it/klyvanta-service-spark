import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { getBusiness } from "@/lib/business.functions";
import { pageMeta } from "@/lib/chatbuddy";
import { ChatPortal } from "@/components/chat-portal";
export const Route = createFileRoute("/chat/$businessId")({
  staticData: { sitemap: false },
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(
      queryOptions({
        queryKey: ["business", params.businessId],
        queryFn: () => getBusiness({ data: { id: params.businessId } }),
      }),
    ),
  head: () => pageMeta("Customer chat"),
  component: CustomerChat,
  errorComponent: () => (
    <div className="p-8">ChatBuddy could not load. Please refresh and try again.</div>
  ),
  notFoundComponent: () => <div className="p-8">Business not found.</div>,
});
function CustomerChat() {
  const { businessId } = Route.useParams();
  const { data } = useSuspenseQuery({
    queryKey: ["business", businessId],
    queryFn: () => getBusiness({ data: { id: businessId } }),
  });
  return data ? <ChatPortal business={data} /> : <div className="p-8">Business not found.</div>;
}
