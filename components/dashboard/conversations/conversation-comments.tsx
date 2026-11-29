import { Send } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { ConversationComment } from "../data";
import { PostedTime } from "./posted-time";

export function CommentForm({
  label,
  submitLabel,
  focusOnOpen = false,
  onSubmit,
}: {
  label: string;
  submitLabel: string;
  focusOnOpen?: boolean;
  onSubmit: (text: string) => Promise<void>;
}) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  return (
    <form
      className="mt-3 flex flex-wrap items-end gap-2"
      onSubmit={async (event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const text = String(
          new FormData(form).get("comment") ?? "",
        ).trim();
        if (saving || !text || text.length > 1200) return;
        setSaving(true);
        setError("");
        try {
          await onSubmit(text);
          form.reset();
        } catch {
          setError("Could not save. Check your connection and try again.");
        } finally {
          setSaving(false);
        }
      }}
    >
      <textarea
        name="comment"
        autoFocus={focusOnOpen}
        readOnly={saving}
        aria-label={label}
        placeholder={label}
        rows={2}
        required
        maxLength={1200}
        onChange={(event) => {
          const input = event.currentTarget;
          input.setCustomValidity(
            input.value && !input.value.trim() ? "Enter a comment." : "",
          );
        }}
        className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50"
      />
      <button
        type="submit"
        aria-label={submitLabel}
        title={submitLabel}
        disabled={saving}
        className="cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 grid size-10 shrink-0 place-items-center rounded-lg bg-emerald-800 text-white transition hover:bg-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
      >
        <Send size={16} aria-hidden="true" />
      </button>
      {error && <p role="alert" className="w-full text-xs text-rose-700">{error}</p>}
    </form>
  );
}

function CommentBody({ comment }: { comment: ConversationComment }) {
  const { isOwn } = comment;
  const initials = comment.author
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((name) => name.charAt(0))
    .join("")
    .toUpperCase();

  return (
    <div className="flex items-start gap-2.5">
      <span
        aria-hidden="true"
        className={`grid size-8 shrink-0 place-items-center rounded-full text-[11px] font-bold ring-1 ring-inset ${
          isOwn
            ? "bg-emerald-800 text-white ring-emerald-800"
            : "bg-slate-100 text-slate-700 ring-slate-200"
        }`}
      >
        {initials}
      </span>
      <div
        className={`min-w-0 rounded-2xl px-3 py-2 ring-1 ring-inset min-w-50 sm:max-w-[80%] ${
          isOwn
            ? "bg-emerald-50 ring-emerald-100"
            : "bg-slate-50 ring-slate-200/70"
        }`}
      >
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <p className="text-xs font-semibold text-slate-800">{comment.author}</p>
          {comment.createdAt && (
            <span className="text-[10px] text-slate-500">
              <PostedTime dateTime={comment.createdAt} />
            </span>
          )}
        </div>
        <p className="mt-0.5 whitespace-pre-wrap [overflow-wrap:anywhere] text-xs leading-5 text-slate-700">
          {comment.text}
        </p>
      </div>
    </div>
  );
}

export function CommentThread({
  comment,
  replies,
  onReply,
}: {
  comment: ConversationComment;
  replies: ConversationComment[];
  onReply?: (text: string) => Promise<void>;
}) {
  const [replyOpen, setReplyOpen] = useState(false);

  return (
    <li>
      <CommentBody comment={comment} />
      {onReply ? (
        <button
          type="button"
          aria-expanded={replyOpen}
          onClick={() => setReplyOpen((open) => !open)}
          className="cursor-pointer mt-1 ml-10 block rounded px-1 py-0.5 text-xs font-semibold text-emerald-800 hover:underline"
        >
          {replyOpen ? "Cancel reply" : "Reply"}
        </button>
      ) : (
        <Link href="/login" className="mt-1 ml-10 inline-block px-1 py-0.5 text-xs font-semibold text-emerald-800 hover:underline">
          Sign in to reply
        </Link>
      )}
      {replyOpen && onReply && (
        <div className="ml-4 border-l-2 border-slate-200 pl-3 sm:ml-10">
          <CommentForm
            label={`Reply to ${comment.author}`}
            submitLabel="Post reply"
            focusOnOpen
            onSubmit={async (text) => {
              await onReply(text);
              setReplyOpen(false);
            }}
          />
        </div>
      )}
      {replies.length > 0 && (
        <ul className="mt-2 ml-4 space-y-2 border-l-2 border-slate-200 pl-3 sm:ml-10">
          {replies.map((reply) => (
            <li key={reply.id}>
              <CommentBody comment={reply} />
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}
