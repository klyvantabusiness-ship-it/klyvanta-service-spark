import { useState, useRef, useEffect } from "react";
import type { UIMessage } from "ai";
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputTextarea,
  PromptInputSubmit,
  PromptInputFooter,
} from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { Button } from "@/components/ui/button";
import { LOGO_URL } from "@/lib/logo";
import {
  CalendarDays,
  Clock3,
  Tag,
  ArrowUp,
  RotateCcw,
  ShieldCheck,
  MessageCircle,
} from "lucide-react";
import { InquiryForm } from "./inquiry-form";
import { supabase } from "@/integrations/supabase/client";
import type { Business } from "@/lib/chatbuddy";
export function ChatWindow({
  business,
  threadId,
  initialMessages = [],
  onComplete,
  widget = false,
}: {
  business: Business;
  threadId?: string;
  initialMessages?: UIMessage[];
  onComplete?: () => void;
  /** Shown inside a business's website widget: no account, and the chat is saved for the business. */
  widget?: boolean;
}) {
  const [messages, setMessages] = useState<UIMessage[]>(initialMessages);
  const [input, setInput] = useState("");
  const [status, setStatus] = useState<"ready" | "submitted" | "streaming" | "error">("ready");
  const [error, setError] = useState("");
  const [form, setForm] = useState<"inquiry" | "appointment" | null>(null);
  const textarea = useRef<HTMLTextAreaElement>(null);
  const busy = status === "submitted" || status === "streaming";
  const conversation = useRef<string | null>(null);
  const storageKey = `chatbuddy-widget-${business.id}`;
  // Keeps the visitor's chat while they move between pages of the business's website.
  useEffect(() => {
    if (!widget) return;
    try {
      const saved = JSON.parse(sessionStorage.getItem(storageKey) ?? "null") as {
        conversation?: string;
        messages?: UIMessage[];
      } | null;
      if (saved?.conversation && Array.isArray(saved.messages)) {
        conversation.current = saved.conversation;
        setMessages(saved.messages);
      }
    } catch {
      // Some browsers block storage inside embedded pages; the chat still works without it.
    }
  }, [widget, storageKey]);
  function remember(list: UIMessage[]) {
    if (!widget) return;
    try {
      if (conversation.current)
        sessionStorage.setItem(
          storageKey,
          JSON.stringify({ conversation: conversation.current, messages: list }),
        );
      else sessionStorage.removeItem(storageKey);
    } catch {
      // Storage unavailable: nothing to keep.
    }
  }
  useEffect(() => {
    textarea.current?.focus();
  }, []);
  const textOf = (m: UIMessage) =>
    m.parts
      .filter((p) => p.type === "text")
      .map((p) => p.text)
      .join("");
  async function send(text: string) {
    if (busy || !text.trim()) return;
    setError("");
    const user: UIMessage = {
      id: crypto.randomUUID(),
      role: "user",
      parts: [{ type: "text", text: text.trim() }],
    };
    const history = [...messages, user];
    setMessages(history);
    setInput("");
    setStatus("submitted");
    const assistantId = crypto.randomUUID();
    let responseText = "";
    try {
      const token = widget
        ? undefined
        : (await supabase.auth.getSession()).data.session?.access_token;
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          businessId: business.id,
          ...(threadId ? { threadId } : {}),
          ...(widget
            ? { widget: true, ...(conversation.current ? { conversationId: conversation.current } : {}) }
            : {}),
          // Widget chats are rebuilt from the saved conversation, so only the new message is sent.
          messages: (widget ? [user] : history)
            .filter((m) => textOf(m))
            .map((m) => ({ role: m.role, content: textOf(m) })),
        }),
      });
      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error ?? "Chat could not be started.");
      }
      if (!response.body) throw new Error("Chat response was empty.");
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let doneReceived = false;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.trim()) continue;
          const event = JSON.parse(line);
          if (event.error) throw new Error(event.error);
          if (typeof event.conversation === "string") conversation.current = event.conversation;
          if (event.delta) {
            responseText += event.delta;
            setStatus("streaming");
            setMessages([
              ...history,
              { id: assistantId, role: "assistant", parts: [{ type: "text", text: responseText }] },
            ]);
          }
          if (event.done) doneReceived = true;
        }
      }
      if (!doneReceived) throw new Error("The answer was interrupted. Your message is preserved.");
      setStatus("ready");
      remember([
        ...history,
        { id: assistantId, role: "assistant", parts: [{ type: "text", text: responseText }] },
      ]);
      onComplete?.();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Chat could not be completed.");
      setStatus("error");
    } finally {
      textarea.current?.focus();
    }
  }
  return (
    <div className="chat-frame">
      <header className="flex items-center gap-3 border-b border-border px-5 py-4">
        <div className="chat-mark">
          <img src={LOGO_URL} alt="" width={28} height={28} className="size-7 object-contain" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold">{business.name}</h3>
          <p className="mt-1 flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-success" />
            Your friendly AI assistant
          </p>
        </div>
        {!threadId && (
          <button
            aria-label={widget ? "Start a new chat" : "Reset demo chat"}
            disabled={busy}
            onClick={() => {
              setMessages([]);
              conversation.current = null;
              remember([]);
              setError("");
              setStatus("ready");
            }}
            className="rounded-md border border-primary/40 bg-primary/10 p-1.5 text-primary shadow-sm shadow-primary/10 hover:bg-primary/20"
          >
            <RotateCcw size={16} />
          </button>
        )}
      </header>
      {form ? (
        <div className="flex-1 overflow-auto">
          <InquiryForm
            businessId={business.id}
            appointment={form === "appointment"}
            onClose={() => setForm(null)}
          />
        </div>
      ) : (
        <>
          <Conversation className="chat-body">
            <ConversationContent className="gap-5 p-5">
              <div className="text-center text-[10px] uppercase tracking-widest text-muted-foreground">
                {business.is_demo && !widget
                  ? "AVXRO · Live ChatBuddy Demo"
                  : "Let’s start a conversation"}
              </div>
              <Message from="assistant">
                <div className="mb-2 flex items-center gap-2 text-[11px] font-medium text-muted-foreground">
                  <MessageCircle size={13} />
                  ChatBuddy
                </div>
                <MessageContent className="text-[13px] leading-6">
                  <MessageResponse>{`Hi there! 👋 Welcome to **${business.name}**. I’m ChatBuddy, here to help with services, pricing, and appointments.\n\nWhat can I help you with today?`}</MessageResponse>
                </MessageContent>
              </Message>
              {messages.length === 0 && (
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => send("What services do you offer?")}
                    className="rounded-lg border border-primary/50 bg-primary/10 px-3 py-2 text-[11px] font-medium text-primary shadow-sm shadow-primary/10 hover:border-primary hover:bg-primary/20"
                  >
                    <Tag size={12} className="mr-1.5 inline" />
                    Services & pricing
                  </button>
                  <button
                    onClick={() => send("What are your business hours?")}
                    className="rounded-lg border border-primary/50 bg-primary/10 px-3 py-2 text-[11px] font-medium text-primary shadow-sm shadow-primary/10 hover:border-primary hover:bg-primary/20"
                  >
                    <Clock3 size={12} className="mr-1.5 inline" />
                    Business hours
                  </button>
                  <button
                    onClick={() => setForm("appointment")}
                    className="rounded-lg border border-primary/50 bg-primary/10 px-3 py-2 text-[11px] font-medium text-primary shadow-sm shadow-primary/10 hover:border-primary hover:bg-primary/20"
                  >
                    <CalendarDays size={12} className="mr-1.5 inline" />
                    Book an appointment
                  </button>
                </div>
              )}
              {messages.map((message) => (
                <Message key={message.id} from={message.role}>
                  <MessageContent
                    className={
                      message.role === "user"
                        ? "!bg-primary !text-primary-foreground text-[13px]"
                        : "text-[13px] leading-6"
                    }
                  >
                    {message.parts.map((part, index) =>
                      part.type === "text" ? (
                        <MessageResponse key={index}>{part.text}</MessageResponse>
                      ) : null,
                    )}
                  </MessageContent>
                </Message>
              ))}
              {status === "submitted" && (
                <Shimmer className="text-xs">ChatBuddy is thinking…</Shimmer>
              )}
              {error && (
                <p
                  role="alert"
                  className="rounded-lg bg-destructive/5 p-3 text-xs text-destructive"
                >
                  {error}
                </p>
              )}
            </ConversationContent>
            <ConversationScrollButton />
          </Conversation>
          <div className="border-t border-border px-4 pb-3 pt-3">
            <div className="mb-3 flex gap-3">
              <button
                onClick={() => setForm("inquiry")}
                className="rounded-md bg-primary/10 px-2 py-1 text-[10px] font-semibold text-primary hover:bg-primary/20"
              >
                Leave an inquiry
              </button>
              <span className="text-[10px] text-border">|</span>
              <button
                onClick={() => setForm("appointment")}
                className="rounded-md bg-primary/10 px-2 py-1 text-[10px] font-semibold text-primary hover:bg-primary/20"
              >
                Request appointment
              </button>
            </div>
            <PromptInput onSubmit={({ text }) => send(text)}>
              <PromptInputTextarea
                ref={textarea}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={busy}
                maxLength={6000}
                placeholder="Type your message…"
                aria-label="Your message"
                className="min-h-11 text-xs"
              />
              <PromptInputFooter className="justify-between">
                <span className="text-[10px] text-muted-foreground">
                  A little help, whenever you need it.
                </span>
                <PromptInputSubmit
                  aria-label="Send message"
                  status={status}
                  disabled={busy || !input.trim()}
                  className="rounded-lg"
                >
                  <ArrowUp size={16} />
                </PromptInputSubmit>
              </PromptInputFooter>
            </PromptInput>
            <p className="mt-3 flex items-center justify-center gap-1 text-[9px] text-muted-foreground">
              <ShieldCheck size={10} />
              Powered by <span className="font-semibold">AVXRO ChatBuddy</span> · AI can make
              mistakes
            </p>
          </div>
        </>
      )}
    </div>
  );
}
