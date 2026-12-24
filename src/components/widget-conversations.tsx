import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { MessageCircle } from "lucide-react";
import { getWidgetMessages, listWidgetConversations } from "@/lib/widget.functions";

/** The owner's view of chats customers had with this business's website chatbot. */
export function WidgetConversations({ businessId, userId }: { businessId: string; userId: string }) {
  const [open, setOpen] = useState<string | null>(null);
  const getList = useServerFn(listWidgetConversations);
  const getMessages = useServerFn(getWidgetMessages);
  const list = useQuery({
    queryKey: ["widget-conversations", businessId, userId],
    queryFn: () => getList({ data: { businessId } }),
    refetchOnMount: "always",
  });
  const messages = useQuery({
    queryKey: ["widget-messages", open, userId],
    queryFn: () => getMessages({ data: { conversationId: open! } }),
    enabled: !!open,
  });
  return (
    <section className="panel p-7">
      <h2 className="text-lg font-semibold">Website chat conversations</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Chats customers had with your chatbot on your website, most recent first. Only you can see
        them.
      </p>
      {list.isError ? (
        <p role="alert" className="mt-8 text-destructive">
          Could not load conversations. Please try again.
        </p>
      ) : list.data?.length ? (
        <ul className="mt-6 space-y-3">
          {list.data.map((c) => (
            <li key={c.id} className="rounded-lg border border-border">
              <button
                type="button"
                aria-expanded={open === c.id}
                onClick={() => setOpen(open === c.id ? null : c.id)}
                className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-4 text-left"
              >
                <span className="truncate text-sm font-medium">{c.preview || "Conversation"}</span>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {new Date(c.last_message_at).toLocaleString()}
                </span>
              </button>
              {open === c.id && (
                <div className="space-y-3 border-t border-border p-4">
                  {messages.isPending ? (
                    <p className="text-xs text-muted-foreground">Loading…</p>
                  ) : messages.isError ? (
                    <p role="alert" className="text-xs text-destructive">
                      Could not load this conversation.
                    </p>
                  ) : (
                    messages.data.map((m) => (
                      <div key={m.id} className="text-sm leading-6">
                        <span className="mr-2 text-xs font-semibold text-primary">
                          {m.role === "user" ? "Customer" : "ChatBuddy"}
                        </span>
                        <span className="whitespace-pre-wrap">{m.content}</span>
                      </div>
                    ))
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <div className="py-14 text-center">
          <MessageCircle className="mx-auto mb-4 text-primary" size={35} />
          <h3 className="font-medium">No website chats yet</h3>
          <p className="mt-2 text-xs text-muted-foreground">
            Conversations appear here once customers use the chatbot on your website.
          </p>
        </div>
      )}
    </section>
  );
}
