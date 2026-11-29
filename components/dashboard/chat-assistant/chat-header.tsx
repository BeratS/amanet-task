import { ShieldCheck, Sparkles, Trash2, X } from "lucide-react";
import type { ChatMode } from "./chat-connection";

export function ChatHeader({ mode, canClear, onClear, onClose }: {
  mode: ChatMode;
  canClear: boolean;
  onClear: () => void;
  onClose: () => void;
}) {
  return (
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
          disabled={!canClear}
          onClick={onClear}
          className="cursor-pointer grid size-9 shrink-0 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Trash2 size={16} />
        </button>
        <button
          className="cursor-pointer grid size-9 shrink-0 place-items-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
          type="button"
          aria-label="Close Amanet AI chat"
          onClick={onClose}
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

  );
}
