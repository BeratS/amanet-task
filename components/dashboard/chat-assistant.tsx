"use client";

import { Popover } from "@base-ui/react/popover";
import { getAuth } from "firebase/auth";
import { getFirebaseApp } from "@/lib/firebase-client";
import { EventType } from "@tanstack/ai/client";
import { useChat, type ConnectConnectionAdapter } from "@tanstack/ai-react";
import {
  ArrowDownLeft,
  ArrowRight,
  Check,
  CircleHelp,
  Copy,
  MessageCircle,
  MoreHorizontal,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import {
  useId,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import {
  categoryTones,
  getCategory,
  suggestedPrompts,
  type Conversation,
} from "./data";
import { makeDemoResponse } from "./demo-response";
import { SlideOver } from "./slide-over";

type ChatAssistantProps = {
  conversation: Conversation | null;
  selectionVersion: number;
};

function messageText(message: Parameters<ConnectConnectionAdapter["connect"]>[0][number]) {
  if ("parts" in message) {
    return message.parts.map((part) => part.type === "text" ? part.content : "").join("");
  }
  return typeof message.content === "string" ? message.content : "";
}

export function ChatAssistant({
  conversation,
  selectionVersion,
}: ChatAssistantProps) {
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<"demo" | "ai">("demo");
  const [copyError, setCopyError] = useState("");
  const [copied, setCopied] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const startedSelection = useRef(0);
  const regenerate = useRef(false);
  const chatId = useId();

  const connection: ConnectConnectionAdapter = {
    async *connect(messages, _data, signal, { threadId, runId }) {
      if (!conversation) throw new Error("Select a conversation first.");

      const history = messages.flatMap((message) =>
        message.role === "user" || message.role === "assistant"
          ? [{ role: message.role, content: messageText(message) }]
          : [],
      );
      const latest = history.pop();
      if (!latest || latest.role !== "user") return;

      const prompt = regenerate.current
        ? `Write a fresh version of the reply to this request: ${latest.content}`.slice(0, 2000)
        : latest.content;
      regenerate.current = false;

      const auth = getAuth(getFirebaseApp());
      await auth.authStateReady();
      const token = await auth.currentUser?.getIdToken();
      const headers = new Headers({ "Content-Type": "application/json" });
      if (token) headers.set("Authorization", `Bearer ${token}`);

      const response = await fetch("/api/chat", {
        method: "POST",
        headers,
        signal,
        body: JSON.stringify({
          conversationId: conversation.id,
          prompt,
          history: history.slice(-8),
        }),
      });

      let reply: string;
      if (response.status === 503) {
        reply = makeDemoResponse(conversation, prompt);
        signal?.throwIfAborted();
        setMode("demo");
      } else {
        const result = await response.json().catch((error: unknown) => {
          if (error instanceof SyntaxError) return null;
          throw error;
        });
        if (!response.ok || typeof result?.reply !== "string" || !result.reply.trim()) {
          throw new Error(result?.error || "The assistant could not respond.");
        }
        signal?.throwIfAborted();
        reply = result.reply;
        setMode("ai");
      }

      const messageId = crypto.randomUUID();
      yield { type: EventType.RUN_STARTED, threadId, runId };
      yield { type: EventType.TEXT_MESSAGE_START, messageId, role: "assistant" };
      yield { type: EventType.TEXT_MESSAGE_CONTENT, messageId, delta: reply };
      yield { type: EventType.TEXT_MESSAGE_END, messageId };
      yield { type: EventType.RUN_FINISHED, threadId, runId, finishReason: "stop" };
    },
  };

  const {
    messages,
    isLoading,
    error: chatError,
    sendMessage: sendChatMessage,
    reload,
    clear,
  } = useChat({ connection, threadId: `${chatId}-${selectionVersion}` });
  const error = copyError || chatError?.message;

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages, isLoading, assistantOpen]);

  useEffect(() => {
    if (!conversation || selectionVersion === 0 || startedSelection.current === selectionVersion) return;

    startedSelection.current = selectionVersion;
    setAssistantOpen(true);
    setInput("");
    setCopyError("");
    regenerate.current = false;
    void sendChatMessage("Draft a thoughtful public reply that responds to what the author shared.");
  }, [conversation, selectionVersion, sendChatMessage]);

  useEffect(() => {
    if (!assistantOpen) return;

    function closeOnEscape(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") setAssistantOpen(false);
    }

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [assistantOpen]);

  function sendMessage(event?: FormEvent<HTMLFormElement>, prompt?: string) {
    event?.preventDefault();
    const content = (prompt ?? input).trim();
    if (!content || !conversation || isLoading) return;

    setInput("");
    setCopyError("");
    void sendChatMessage(content);
  }

  function regenerateResponse() {
    if (!conversation || isLoading) return;
    setCopyError("");
    regenerate.current = true;
    void reload();
  }

  async function copyLatestResponse() {
    const latestResponse = [...messages]
      .reverse()
      .find((message) => message.role === "assistant");
    if (!latestResponse) return;

    try {
      await navigator.clipboard.writeText(messageText(latestResponse));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopyError("Could not copy the response. Please select and copy it manually.");
    }
  }

  function handleInputKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  }

  const hasAssistantResponse = messages.some(
    (message) => message.role === "assistant",
  );

  return (
    <>
      {!assistantOpen && (
        <button
          type="button"
          onClick={() => setAssistantOpen(true)}
          aria-label="Open Amanet AI chat"
          className="cursor-pointer fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 rounded-full bg-emerald-800 px-4 py-3.5 text-sm font-semibold text-white shadow-xl shadow-emerald-950/20 transition hover:-translate-y-0.5 hover:bg-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 sm:bottom-7 sm:right-7"
        >
          <span className="grid size-7 place-items-center rounded-full bg-white/15">
            <MessageCircle size={16} />
          </span>
          Amanet AI
          <span className="hidden rounded-full bg-white/15 px-2 py-1 text-[10px] font-medium sm:inline">
            Chat
          </span>
        </button>
      )}

      <SlideOver
        open={assistantOpen}
        onClose={() => setAssistantOpen(false)}
        side="right"
        label="Amanet AI conversation assistant"
        zIndexClassName="z-50"
        panelClassName="inset-0 flex flex-col overflow-hidden bg-[#fbfcfa] shadow-2xl sm:inset-y-4 sm:right-4 sm:left-auto sm:w-[440px] sm:max-w-[calc(100vw-2rem)] sm:rounded-2xl sm:border sm:border-white/70"
      >
        <header className="border-b border-slate-200 bg-white px-4 py-4 sm:px-5">
          <div className="flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-800 ring-1 ring-emerald-900/5">
              <Sparkles size={18} />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-semibold text-slate-900">
                Amanet AI assistant
              </h2>
              <p className="mt-0.5 text-[11px] text-slate-500">
                A thoughtful partner for life insurance conversations
              </p>
            </div>
            <span
              className={`hidden rounded-full px-2.5 py-1 text-[10px] font-semibold sm:inline-flex ${
                mode === "ai"
                  ? "bg-emerald-50 text-emerald-800"
                  : "bg-amber-50 text-amber-800"
              }`}
            >
              {mode === "ai" ? "Claude AI" : "Demo mode"}
            </span>
            <button
              type="button"
              aria-label="Clear chat"
              title="Clear chat"
              disabled={messages.length === 0 || isLoading}
              onClick={() => {
                clear();
                setCopyError("");
              }}
              className="cursor-pointer grid size-9 shrink-0 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Trash2 size={16} />
            </button>
            <button
              className="cursor-pointer grid size-9 shrink-0 place-items-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
              type="button"
              aria-label="Close Amanet AI chat"
              onClick={() => setAssistantOpen(false)}
            >
              <X size={18} />
            </button>
          </div>
          <div className="mt-3 flex items-center justify-between">
            <span
              className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold sm:hidden ${
                mode === "ai"
                  ? "bg-emerald-50 text-emerald-800"
                  : "bg-amber-50 text-amber-800"
              }`}
            >
              {mode === "ai" ? "Claude AI" : "Demo mode"}
            </span>
            <span className="ml-auto inline-flex items-center gap-1.5 text-[10px] font-medium text-slate-500">
              <ShieldCheck size={13} className="text-emerald-700" />
              Human review required
            </span>
          </div>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-5">
          {!conversation ? (
            <div className="flex min-h-full flex-col items-center justify-center px-4 py-10 text-center">
              <span className="mb-5 grid size-16 place-items-center rounded-2xl bg-emerald-50 text-emerald-800 ring-1 ring-emerald-900/5">
                <MessageCircle size={27} />
              </span>
              <h3 className="text-lg font-semibold tracking-tight text-slate-900">
                Let’s find the right words.
              </h3>
              <p className="mt-2 max-w-xs text-xs leading-5 text-slate-500">
                Choose a conversation and I’ll help you understand the context
                and draft a kind, no-pressure response.
              </p>
              <div className="mt-5 flex items-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50/70 px-3 py-2.5 text-left text-[11px] leading-4 text-emerald-900">
                <ShieldCheck size={16} className="shrink-0" />
                Drafts only. Amanet AI never posts or messages anyone.
              </div>
            </div>
          ) : (
            <div className="flex min-h-full flex-col gap-4">
              <section className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.13em] text-slate-400">
                    <ArrowDownLeft size={13} className="text-emerald-700" />
                    Conversation context
                  </div>
                </div>
                <p className="mt-2 line-clamp-4 text-xs leading-5 text-slate-600">
                  “{conversation.text}”
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2 text-[10px] text-slate-500">
                  <span className="font-semibold text-slate-700">
                    {conversation.author}
                  </span>
                  <span>·</span>
                  <span
                    className={`rounded-md px-2 py-0.5 font-semibold ring-1 ring-inset ${categoryTones[conversation.category]}`}
                  >
                    {getCategory(conversation.category).label}
                  </span>
                </div>
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => sendMessage(undefined, "Draft a short private message if it is appropriate for this conversation.")}
                  className="mt-3 cursor-pointer rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Draft private message
                </button>
              </section>

              <div className="flex items-center gap-3 text-[9px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                <span className="h-px flex-1 bg-slate-200" />
                Today
                <span className="h-px flex-1 bg-slate-200" />
              </div>

              <div className="flex flex-col gap-3" aria-live="polite">
                {messages.map((message, index) => {
                  const isUser = message.role === "user";
                  const isLatestAssistant =
                    !isUser &&
                    index === messages.length - 1 &&
                    hasAssistantResponse;

                  return (
                    <div
                      className={`flex items-start gap-2 ${
                        isUser ? "justify-end" : "justify-start"
                      }`}
                      key={message.id}
                    >
                      {!isUser && (
                        <span className="mt-1 grid size-7 shrink-0 place-items-center rounded-lg bg-emerald-50 text-emerald-800">
                          <Sparkles size={13} />
                        </span>
                      )}
                      <div
                        className={`max-w-[88%] rounded-2xl px-3.5 py-3 text-xs leading-[1.7] ${
                          isUser
                            ? "rounded-tr-sm bg-emerald-800 text-white"
                            : "rounded-tl-sm border border-slate-200 bg-white text-slate-700 shadow-sm"
                        }`}
                      >
                        {!isUser && (
                          <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold text-emerald-800">
                            Amanet AI
                            <span className="size-1.5 rounded-full bg-emerald-500" />
                          </div>
                        )}
                        <p className="whitespace-pre-wrap">{messageText(message)}</p>
                        {isLatestAssistant && (
                          <div className="mt-3 flex items-center gap-3 border-t border-slate-100 pt-2.5">
                            <button
                              type="button"
                              onClick={() => void copyLatestResponse()}
                              className="cursor-pointer inline-flex items-center gap-1.5 text-[10px] font-medium text-slate-500 transition hover:text-emerald-800"
                            >
                              {copied ? <Check size={12} /> : <Copy size={12} />}
                              {copied ? "Copied" : "Copy"}
                            </button>
                            <button
                              type="button"
                              onClick={regenerateResponse}
                              disabled={isLoading}
                              className="cursor-pointer disabled:cursor-not-allowed inline-flex items-center gap-1.5 text-[10px] font-medium text-slate-500 transition hover:text-emerald-800 disabled:opacity-50"
                            >
                              <RefreshCw size={12} />
                              Regenerate
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}

                {isLoading && (
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="grid size-7 place-items-center rounded-lg bg-emerald-50 text-emerald-800">
                      <Sparkles size={13} />
                    </span>
                    Thinking through the context…
                  </div>
                )}
                {error && (
                  <div
                    className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800"
                    role="alert"
                  >
                    <CircleHelp size={15} className="mt-0.5 shrink-0" />
                    <span className="flex-1">{error}</span>
                    {!copyError && (
                      <button
                        type="button"
                        className="cursor-pointer font-semibold underline underline-offset-2"
                        onClick={() => void reload()}
                      >
                        Retry
                      </button>
                    )}
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>
            </div>
          )}
        </div>

        {conversation ? (
          <div className="border-t border-slate-200 bg-white px-4 pb-3 pt-3 sm:px-5">
            {messages.length === 0 && !isLoading && (
              <button
                className="cursor-pointer mb-3 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-4 py-3 text-xs font-semibold text-white transition hover:bg-emerald-900"
                type="button"
                onClick={() =>
                  sendMessage(
                    undefined,
                    "Analyze this conversation and suggest a thoughtful reply.",
                  )
                }
              >
                <Sparkles size={14} />
                Generate a suggested response
                <ArrowRight size={14} />
              </button>
            )}
            <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
              Suggested prompts
            </p>
            <div className="mb-2 flex items-center justify-between gap-2">
              <button
                type="button"
                disabled={isLoading}
                className="min-w-0 cursor-pointer rounded-full border border-slate-200 bg-white px-3 py-2 text-left text-xs font-medium text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                onClick={() => sendMessage(undefined, suggestedPrompts[conversation.category][0])}
              >
                {suggestedPrompts[conversation.category][0]}
              </button>
              <Popover.Root>
                <Popover.Trigger
                  type="button"
                  aria-label="Show more suggested prompts"
                  className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-emerald-700"
                >
                  <MoreHorizontal size={18} aria-hidden="true" />
                </Popover.Trigger>
                <Popover.Portal>
                  <Popover.Positioner side="top" align="end" sideOffset={8} className="z-[60]">
                    <Popover.Popup
                      aria-label="Suggested insurance questions"
                      className="w-64 max-w-[calc(100vw-2rem)] rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl"
                    >
                      {suggestedPrompts[conversation.category].slice(1).map((prompt) => (
                        <Popover.Close
                          key={prompt}
                          type="button"
                          disabled={isLoading}
                          className="w-full cursor-pointer rounded-lg px-3 py-2 text-left text-xs leading-5 text-slate-700 hover:bg-emerald-50 focus-visible:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                          onClick={() => sendMessage(undefined, prompt)}
                        >
                          {prompt}
                        </Popover.Close>
                      ))}
                    </Popover.Popup>
                  </Popover.Positioner>
                </Popover.Portal>
              </Popover.Root>
            </div>
            <form
              className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm transition focus-within:border-emerald-400 focus-within:ring-4 focus-within:ring-emerald-100"
              onSubmit={sendMessage}
            >
              <textarea
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={handleInputKeyDown}
                placeholder="Ask Amanet AI about this conversation..."
                rows={2}
                aria-label="Message Amanet AI"
                disabled={isLoading}
                className="max-h-28 min-h-12 w-full resize-y bg-transparent text-xs leading-5 text-slate-700 outline-none placeholder:text-slate-400"
              />
              <div className="flex items-center justify-between pt-2">
                <span className="text-[10px] text-slate-400">
                  Enter to send · Shift + Enter for a new line
                </span>
                <button
                  type="submit"
                  className="cursor-pointer grid size-9 place-items-center rounded-lg bg-emerald-800 text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:bg-slate-300"
                  aria-label="Send message"
                  disabled={!input.trim() || isLoading}
                >
                  <Send size={15} />
                </button>
              </div>
            </form>
            <p className="mt-2 text-center text-[10px] text-slate-400">
              AI can make mistakes. Review each draft before using it.
            </p>
          </div>
        ) : (
          <div className="flex items-center justify-center gap-2 border-t border-slate-200 bg-white px-4 py-3 text-[10px] text-slate-500">
            <ShieldCheck size={13} className="text-emerald-700" />
            Always under your control. Never auto-published.
          </div>
        )}
      </SlideOver>
    </>
  );
}
