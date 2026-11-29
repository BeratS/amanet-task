"use client";

import { MessageCircle, ShieldCheck } from "lucide-react";
import type { Conversation } from "../data";
import { SlideOver } from "../slide-over";
import { ChatComposer } from "./chat-composer";
import { ChatHeader } from "./chat-header";
import { ChatTranscript } from "./chat-transcript";
import { useChatAssistant } from "./use-chat-assistant";

type ChatAssistantProps = {
  conversation: Conversation | null;
  selectionVersion: number;
};

export function ChatAssistant({
  conversation,
  selectionVersion,
}: ChatAssistantProps) {
  const {
    assistantOpen, setAssistantOpen, input, setInput, mode, copied, chatEndRef,
    messages, isLoading, error, canRetry, sendMessage, regenerateResponse,
    copyLatestResponse, reload, clearChat,
  } = useChatAssistant(conversation, selectionVersion);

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
        <ChatHeader
          mode={mode}
          canClear={messages.length > 0 && !isLoading}
          onClear={clearChat}
          onClose={() => setAssistantOpen(false)}
        />
        <ChatTranscript
          conversation={conversation}
          messages={messages}
          isLoading={isLoading}
          copied={copied}
          error={error}
          canRetry={canRetry}
          endRef={chatEndRef}
          onDraftPrivateMessage={() => sendMessage("Draft a short private message if it is appropriate for this conversation.")}
          onCopy={copyLatestResponse}
          onRegenerate={regenerateResponse}
          onRetry={reload}
        />
        {conversation ? (
          <ChatComposer
            category={conversation.category}
            input={input}
            isLoading={isLoading}
            showDraftButton={messages.length === 0 && !isLoading}
            onInputChange={setInput}
            onSend={sendMessage}
          />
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
