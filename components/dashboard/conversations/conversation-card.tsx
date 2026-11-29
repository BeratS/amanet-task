import { Check, Sparkles } from "lucide-react";
import Link from "next/link";
import { categoryTones, getCategory, type Conversation, type ConversationComment } from "../data";
import { CommentForm, CommentThread } from "./conversation-comments";
import { threadKey } from "./firestore-feed";
import { PostedTime } from "./posted-time";
import { PostText } from "./post-text";
import type { matchTopics } from "./topic-search";

type ConversationCardProps = {
  conversation: Conversation;
  matches: ReturnType<typeof matchTopics>;
  commentsByParentId: Record<string, ConversationComment[]>;
  isSelected: boolean;
  activeTopic: string;
  onSelectHashtag: (tag: string) => void;
  onDraft: () => void;
  onComment?: (text: string, parentId?: string) => Promise<void>;
};

export function ConversationCard({
  conversation,
  matches,
  commentsByParentId,
  isSelected,
  activeTopic,
  onSelectHashtag,
  onDraft,
  onComment,
}: ConversationCardProps) {
  const category = getCategory(conversation.category);
  const Icon = category.icon;
  const comments = commentsByParentId[threadKey(conversation.id)] ?? [];

  return (
    <article
      className={`rounded-2xl border bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md sm:p-5 ${
        isSelected
          ? "border-emerald-400 ring-2 ring-emerald-100"
          : "border-slate-200/90 hover:border-slate-300"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span
            className={`grid size-10 shrink-0 place-items-center rounded-full text-xs font-bold ${conversation.avatar}`}
          >
            {conversation.initials}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="text-sm font-semibold text-slate-800">
                {conversation.author}
              </span>
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-500">
              {conversation.createdAt ? (
                <PostedTime dateTime={conversation.createdAt} />
              ) : (
                <span>{conversation.postedAt ?? "Posting time unavailable"}</span>
              )}
            </div>
          </div>
        </div>
      </div>

      <PostText text={conversation.text} activeTopic={activeTopic} onSelectHashtag={onSelectHashtag} />

      {matches.length > 0 && (
        <ul aria-label="Matched topics" className="mb-3 flex flex-wrap gap-1.5">
          {matches.map(({ label, normalized }) => (
            <li key={normalized} className="max-w-full rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-600 [overflow-wrap:anywhere]">
              {label}
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
        <div className="flex items-center gap-3">
          <span
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${categoryTones[conversation.category]}`}
          >
            <Icon size={12} />
            {category.label}
          </span>
        </div>
        <button
          type="button"
          className={`cursor-pointer inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${
            isSelected
              ? "bg-emerald-50 text-emerald-800"
              : "bg-emerald-800 text-white shadow-sm hover:bg-emerald-900"
          }`}
          onClick={onDraft}
        >
          {isSelected ? (
            <Check size={14} />
          ) : (
            <Sparkles size={14} />
          )}
          {isSelected ? "Chat open" : onComment ? "Draft a reply" : "Sign in to draft"}
        </button>
      </div>
      <div className="mt-4 border-t border-slate-100 pt-3">
        <h3 className="text-xs font-semibold text-slate-800">
          Comments ({comments.length})
        </h3>
        <div aria-live="polite">
          {comments.length > 0 ? (
            <ul className="mt-3 space-y-4">
              {comments.map((comment) => (
                <CommentThread
                  key={comment.id}
                  comment={comment}
                  replies={commentsByParentId[threadKey(conversation.id, comment.id)] ?? []}
                  onReply={onComment ? (text) => onComment(text, comment.id) : undefined}
                />
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-xs text-slate-500">No comments yet.</p>
          )}
        </div>
        {onComment ? (
          <CommentForm
            label={`Comment on ${conversation.author}'s post`}
            submitLabel="Add comment"
            onSubmit={onComment}
          />
        ) : (
          <Link href="/login" className="mt-3 inline-block text-xs font-semibold text-emerald-800 hover:underline">
            Sign in to comment
          </Link>
        )}
      </div>
    </article>
  );
}
