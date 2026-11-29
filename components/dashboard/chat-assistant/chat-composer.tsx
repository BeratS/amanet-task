import { Popover } from "@base-ui/react/popover";
import { ArrowRight, MoreHorizontal, Send, Sparkles } from "lucide-react";
import type { KeyboardEvent } from "react";
import { suggestedPrompts, type CategoryId } from "../data";

export function ChatComposer({ category, input, isLoading, showDraftButton, onInputChange, onSend }: {
  category: CategoryId;
  input: string;
  isLoading: boolean;
  showDraftButton: boolean;
  onInputChange: (input: string) => void;
  onSend: (prompt?: string) => void;
}) {
  const prompts = suggestedPrompts[category];

  function handleInputKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      onSend();
    }
  }

  return (
    <div className="border-t border-slate-200 bg-white px-4 pb-3 pt-3 sm:px-5">
      {showDraftButton && (
        <button
          className="cursor-pointer mb-3 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-4 py-3 text-xs font-semibold text-white transition hover:bg-emerald-900"
          type="button"
          onClick={() => onSend("Analyze this conversation and suggest a thoughtful reply.")}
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
          onClick={() => onSend(prompts[0])}
        >
          {prompts[0]}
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
                {prompts.slice(1).map((prompt) => (
                  <Popover.Close
                    key={prompt}
                    type="button"
                    disabled={isLoading}
                    className="w-full cursor-pointer rounded-lg px-3 py-2 text-left text-xs leading-5 text-slate-700 hover:bg-emerald-50 focus-visible:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                    onClick={() => onSend(prompt)}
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
        onSubmit={(event) => {
          event.preventDefault();
          onSend();
        }}
      >
        <textarea
          value={input}
          onChange={(event) => onInputChange(event.target.value)}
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
  );
}
