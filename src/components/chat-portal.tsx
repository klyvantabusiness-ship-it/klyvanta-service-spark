import { LOGO_URL } from "@/lib/logo";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useSession } from "@/lib/session-context";
import { listThreads, createThread, getThreadMessages } from "@/lib/threads.functions";
import { ChatWindow } from "./chat-window";
import { SignIn } from "./sign-in";
import type { Business } from "@/lib/chatbuddy";
import { Button } from "@/components/ui/button";
import { Plus, MessageCircle, ArrowLeft } from "lucide-react";
export function ChatPortal({ business, threadId }: { business: Business; threadId?: string }) {
  const { user, ready } = useSession();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const getList = useServerFn(listThreads);
  const getMessages = useServerFn(getThreadMessages);
  const newThread = useServerFn(createThread);
  const list = useQuery({
    queryKey: ["threads", business.id, user?.id],
    queryFn: () => getList({ data: { businessId: business.id } }),
    enabled: !!user,
  });
  const messages = useQuery({
    queryKey: ["thread-messages", threadId, user?.id],
    queryFn: () => getMessages({ data: { threadId: threadId! } }),
    enabled: !!user && !!threadId,
  });
  const create = useMutation({
    mutationFn: newThread,
    onSuccess: (thread) => {
      void qc.invalidateQueries({ queryKey: ["threads"] });
      void navigate({
        to: "/chat/$businessId/$threadId",
        params: { businessId: business.id, threadId: thread.id },
      });
    },
  });
  return (
    <div className="mx-auto flex min-h-dvh max-w-[950px] flex-col gap-4 p-4 sm:p-6">
      <div className="flex items-center justify-between">
        <div className="brand">
          <img src={LOGO_URL} alt="" width={40} height={40} className="size-10 shrink-0 object-contain" />
          <div className="text-sm font-semibold">
            AVXRO <span className="text-primary">ChatBuddy</span>
          </div>
        </div>
        <Link to="/" className="text-[11px] text-muted-foreground">
          <ArrowLeft size={12} className="mr-1 inline" />
          Workspace
        </Link>
      </div>
      <div className="grid gap-4 md:grid-cols-[210px_minmax(0,1fr)]">
        <aside className="panel p-4">
          <h1 className="text-sm font-semibold">{business.name}</h1>
          <p className="mt-2 text-[11px] leading-5 text-muted-foreground">
            Your questions. Your conversations. A friendly hand whenever you need one.
          </p>
          {ready && user ? (
            <>
              <Button
                className="mt-5 w-full"
                size="sm"
                disabled={create.isPending}
                onClick={() => create.mutate({ data: { businessId: business.id } })}
              >
                <Plus size={14} />
                New conversation
              </Button>
              {create.isError && (
                <p role="alert" className="mt-2 text-xs text-destructive">
                  Could not create a conversation.
                </p>
              )}
              <div className="mt-4 space-y-2">
                {list.data?.map((t) => (
                  <Link
                    key={t.id}
                    to="/chat/$businessId/$threadId"
                    params={{ businessId: business.id, threadId: t.id }}
                    className={`flex items-start gap-2 rounded-lg p-2.5 text-xs ${t.id === threadId ? "bg-secondary text-primary" : "text-muted-foreground hover:bg-secondary"}`}
                  >
                    <MessageCircle size={13} className="mt-0.5 shrink-0" />
                    <span>{t.title}</span>
                  </Link>
                ))}
              </div>
              {list.isError && (
                <p role="alert" className="mt-3 text-xs text-destructive">
                  Could not load conversations.
                </p>
              )}
            </>
          ) : (
            <p className="mt-5 text-[11px] text-muted-foreground">
              Sign in to save and return to your conversations.
            </p>
          )}
        </aside>
        <div>
          {!ready ? (
            <div className="panel p-8 text-sm text-muted-foreground">Getting ChatBuddy ready…</div>
          ) : !user ? (
            <section className="panel p-7">
              <img src={LOGO_URL} alt="AVXRO logo" width={56} height={56} className="size-14 object-contain" />
              <h2 className="mt-5 text-lg font-semibold">A helpful conversation, saved for you.</h2>
              <p className="mt-3 mb-7 text-sm leading-6 text-muted-foreground">
                Sign in to start separate chats and pick up right where you left off. Your chat
                history is private to your account.
              </p>
              <SignIn />
              {business.is_demo && !threadId && (
                <div className="mt-7">
                  <p className="mb-3 text-xs text-muted-foreground">
                    Or try the Live ChatBuddy Demo. It answers about AVXRO as an example, and the conversation isn’t saved:
                  </p>
                  <ChatWindow business={business} />
                </div>
              )}
            </section>
          ) : !threadId ? (
            <section className="panel p-12 text-center">
              <MessageCircle className="mx-auto text-primary" size={40} />
              <h2 className="mt-5 text-lg font-semibold">What can we help you with?</h2>
              <p className="mt-3 text-sm text-muted-foreground">
                Start a conversation about services, pricing, hours, or appointments.
              </p>
              <Button
                className="mt-6"
                disabled={create.isPending}
                onClick={() => create.mutate({ data: { businessId: business.id } })}
              >
                <Plus size={14} />
                Start a conversation
              </Button>
            </section>
          ) : messages.isPending ? (
            <div className="panel p-8 text-sm">Loading your conversation…</div>
          ) : messages.isError ? (
            <div role="alert" className="panel p-8 text-sm text-destructive">
              This conversation could not be loaded. It may not belong to your account.
            </div>
          ) : (
            <ChatWindow
              key={threadId}
              business={business}
              threadId={threadId}
              initialMessages={messages.data.map((m) => ({
                id: m.id,
                role: m.role === "user" ? "user" : "assistant",
                parts: [{ type: "text", text: m.content }],
              }))}
              onComplete={() => {
                void qc.invalidateQueries({ queryKey: ["threads"] });
                void qc.invalidateQueries({ queryKey: ["thread-messages", threadId] });
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
