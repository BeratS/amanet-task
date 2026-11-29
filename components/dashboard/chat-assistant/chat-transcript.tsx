import type { UIMessage } from "@tanstack/ai-react";
import { ArrowDownLeft, Check, CircleHelp, Copy, MessageCircle, RefreshCw, ShieldCheck, Sparkles } from "lucide-react";
import type { RefObject } from "react";
import { categoryTones, getCategory, type Conversation } from "../data";
import { messageText } from "./chat-connection";

export function ChatTranscript({
  conversation, messages, isLoading, copied, error, canRetry, endRef,
  onDraftPrivateMessage, onCopy, onRegenerate, onRetry,
}: {
  conversation: Conversation | null;
  messages: readonly UIMessage[];
  isLoading: boolean;
  copied: boolean;
  error?: string;
  canRetry: boolean;
  endRef: RefObject<HTMLDivElement | null>;
  onDraftPrivateMessage: () => void;
  onCopy: () => Promise<void>;
  onRegenerate: () => void;
  onRetry: () => Promise<void>;
}) {
  return (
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
              onClick={onDraftPrivateMessage}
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
                !isUser && index === messages.length - 1;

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
                          onClick={() => void onCopy()}
                          className="cursor-pointer inline-flex items-center gap-1.5 text-[10px] font-medium text-slate-500 transition hover:text-emerald-800"
                        >
                          {copied ? <Check size={12} /> : <Copy size={12} />}
                          {copied ? "Copied" : "Copy"}
                        </button>
                        <button
                          type="button"
                          onClick={onRegenerate}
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
                {canRetry && (
                  <button
                    type="button"
                    className="cursor-pointer font-semibold underline underline-offset-2"
                    onClick={() => void onRetry()}
                  >
                    Retry
                  </button>
                )}
              </div>
            )}
            <div ref={endRef} />
          </div>
        </div>
      )}
    </div>

  );
}
