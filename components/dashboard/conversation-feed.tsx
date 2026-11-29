"use client";

import {
  Check,
  Plus,
  Search,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { getAuth } from "firebase/auth";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { getFirebaseApp } from "@/lib/firebase-client";
import {
  categories,
  categoryTones,
  getCategory,
  type CategoryId,
  type Conversation,
  type ConversationComment,
} from "./data";
import { saveComment, savePost, subscribeToFeed, threadKey } from "./firestore-feed";
import { SlideOver } from "./slide-over";
import { matchTopics, parseTopics } from "./topic-search";

const createPostSchema = z.object({
  category: z.enum(["baby", "home", "bereavement", "business"]),
  text: z
    .string()
    .trim()
    .min(20, "Add at least 20 characters to the post.")
    .max(1200, "Post must be 1,200 characters or fewer."),
});

type CreatePostValues = z.infer<typeof createPostSchema>;

type ConversationFeedProps = {
  signedIn: boolean;
  selectedConversationId: string | null;
  onSelectConversation: (conversation: Conversation) => void;
};

function CommentForm({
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

const postedDateFormat = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
});

function PostedTime({ dateTime }: { dateTime: string }) {
  return <time dateTime={dateTime}>{postedDateFormat.format(new Date(dateTime))}</time>;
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

function CommentThread({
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

export function ConversationFeed({
  signedIn,
  selectedConversationId,
  onSelectConversation,
}: ConversationFeedProps) {
  const router = useRouter();
  const [activeCategory, setActiveCategory] = useState<CategoryId | "all">(
    "all",
  );
  const [search, setSearch] = useState("");
  const [userPosts, setUserPosts] = useState<Conversation[] | null>(null);
  const [commentsByParentId, setCommentsByParentId] = useState<
    Record<string, ConversationComment[]>
  >({});
  const [createPostOpen, setCreatePostOpen] = useState(false);
  const [postAuthor, setPostAuthor] = useState("");
  const hasPostAuthor = postAuthor.length >= 2 && postAuthor.length <= 60;
  const [feedError, setFeedError] = useState(false);
  const [feedAttempt, setFeedAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    let stop: (() => void) | undefined;
    const onError = () => { if (active) setFeedError(true); };

    void subscribeToFeed(
      (posts) => { if (active) setUserPosts(posts); },
      (comments) => { if (active) setCommentsByParentId(comments); },
      onError,
    ).then((unsubscribe) => {
      if (active) stop = unsubscribe;
      else unsubscribe();
    }, onError);

    return () => {
      active = false;
      stop?.();
    };
  }, [feedAttempt]);

  const createPostForm = useForm<CreatePostValues>({
    resolver: zodResolver(createPostSchema),
    defaultValues: {
      category: "baby",
      text: "",
    },
  });

  const topics = useMemo(() => parseTopics(search), [search]);
  const filteredConversations = useMemo(() => (userPosts ?? [])
    .filter((conversation) => activeCategory === "all" || conversation.category === activeCategory)
    .map((conversation) => ({
      conversation,
      matches: matchTopics(conversation.text, topics),
    }))
    .filter(({ matches }) => topics.length === 0 || matches.length > 0)
    .sort((first, second) => second.matches.length - first.matches.length),
  [activeCategory, topics, userPosts]);

  function startPost() {
    if (!signedIn) {
      router.push("/login");
      return;
    }

    setPostAuthor(getAuth(getFirebaseApp()).currentUser?.displayName?.trim() ?? "");
    setCreatePostOpen(true);
  }

  async function addPost(values: CreatePostValues) {
    if (!hasPostAuthor) return;
    try {
      await savePost(values);
    } catch {
      createPostForm.setError("root", { message: "Could not save the post. Check your connection and try again." });
      return;
    }
    setActiveCategory("all");
    setSearch("");
    setCreatePostOpen(false);
    createPostForm.reset();
  }

  return (
    <>
      <section aria-label="Conversation feed" className="min-w-0">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-semibold tracking-tight text-slate-900">
                Find conversations
              </h2>
              <span className="rounded-md bg-slate-200/70 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                {filteredConversations.length}
              </span>
            </div>
            <p id="topic-search-help" className="mt-1 text-xs text-slate-500">
              Search shared posts by keyword, #hashtag, or a phrase in quotes.
            </p>
          </div>
          <div className="flex w-full items-center gap-2 sm:w-auto">
            <label className="flex h-10 min-w-0 flex-1 items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3 text-slate-400 shadow-sm transition focus-within:border-emerald-400 focus-within:ring-4 focus-within:ring-emerald-100 sm:w-[270px] sm:flex-none">
              <Search size={16} aria-hidden="true" />
              <input
                type="search"
                placeholder='#Mortgage "life cover"'
                value={search}
                maxLength={200}
                onChange={(event) => setSearch(event.target.value)}
                aria-label="Search by keywords or hashtags"
                aria-describedby="topic-search-help"
                className="w-full bg-transparent text-xs text-slate-700 outline-none placeholder:text-slate-400"
              />
              {search && (
                <button
                  type="button"
                  className="cursor-pointer text-lg leading-none text-slate-400 hover:text-slate-700"
                  aria-label="Clear search"
                  onClick={() => setSearch("")}
                >
                  ×
                </button>
              )}
            </label>
            <button
              type="button"
              onClick={startPost}
              className="cursor-pointer inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-emerald-800 px-3 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
            >
              <Plus size={15} />
              Create post
            </button>
          </div>
        </div>

        <div className="mb-4 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <button
            type="button"
            className={`cursor-pointer shrink-0 rounded-lg px-3 py-2 text-xs font-semibold transition ${
              activeCategory === "all"
                ? "bg-slate-900 text-white shadow-sm"
                : "border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
            }`}
            onClick={() => setActiveCategory("all")}
            aria-pressed={activeCategory === "all"}
          >
            All conversations
          </button>
          {categories.map((category) => {
            const Icon = category.icon;
            const active = activeCategory === category.id;
            return (
              <button
                type="button"
                key={category.id}
                className={`cursor-pointer inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold ring-1 ring-inset transition ${
                  active
                    ? category.chip
                    : "bg-white text-slate-600 ring-slate-200 hover:bg-slate-50"
                }`}
                onClick={() =>
                  setActiveCategory(active ? "all" : category.id)
                }
                aria-pressed={active}
              >
                <Icon size={14} />
                {category.label}
              </button>
            );
          })}
        </div>

        {feedError && (
          <div role="status" className="mb-3 flex items-center justify-between gap-2 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-900">
            The shared feed is unavailable.
            <button
              type="button"
              className="cursor-pointer font-semibold underline"
              onClick={() => {
                setFeedError(false);
                setFeedAttempt((attempt) => attempt + 1);
              }}
            >
              Retry
            </button>
          </div>
        )}
        <div className="space-y-3">
          {topics.length > 0 && userPosts !== null && !feedError && (
            <p role="status" className="text-xs text-slate-600">
              {filteredConversations.length} matching {filteredConversations.length === 1 ? "post" : "posts"} in the shared feed
            </p>
          )}
          {filteredConversations.map(({ conversation, matches }) => {
            const category = getCategory(conversation.category);
            const Icon = category.icon;
            const comments = commentsByParentId[threadKey(conversation.id)] ?? [];
            const isSelected = selectedConversationId === conversation.id;
            return (
              <article
                className={`rounded-2xl border bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md sm:p-5 ${
                  isSelected
                    ? "border-emerald-400 ring-2 ring-emerald-100"
                    : "border-slate-200/90 hover:border-slate-300"
                }`}
                key={conversation.id}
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

                <p className="my-4 text-[13px] leading-[1.75] text-slate-600">
                  {conversation.text}
                </p>

                {matches.length > 0 && (
                  <ul aria-label="Matched topics" className="mb-3 flex flex-wrap gap-1.5">
                    {matches.map(({ label, normalized }) => (
                      <li key={normalized} className="max-w-full rounded-md bg-emerald-50 px-2 py-1 text-[11px] font-medium text-emerald-800 [overflow-wrap:anywhere]">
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
                    onClick={() => signedIn ? onSelectConversation(conversation) : router.push("/login")}
                  >
                    {isSelected ? (
                      <Check size={14} />
                    ) : (
                      <Sparkles size={14} />
                    )}
                    {isSelected ? "Chat open" : signedIn ? "Draft a reply" : "Sign in to draft"}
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
                            onReply={signedIn ? (text) => saveComment(conversation.id, text, comment.id) : undefined}
                          />
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-2 text-xs text-slate-500">No comments yet.</p>
                    )}
                  </div>
                  {signedIn ? (
                    <CommentForm
                      label={`Comment on ${conversation.author}'s post`}
                      submitLabel="Add comment"
                      onSubmit={(text) => saveComment(conversation.id, text)}
                    />
                  ) : (
                    <Link href="/login" className="mt-3 inline-block text-xs font-semibold text-emerald-800 hover:underline">
                      Sign in to comment
                    </Link>
                  )}
                </div>
              </article>
            );
          })}

          {!feedError && userPosts === null && (
            <p role="status" className="py-8 text-center text-sm text-slate-500">
              Loading conversations…
            </p>
          )}

          {!feedError && userPosts !== null && filteredConversations.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
              <span className="mx-auto grid size-11 place-items-center rounded-xl bg-slate-100 text-slate-500">
                <Search size={19} />
              </span>
              <h3 className="mt-3 text-sm font-semibold text-slate-800">
                {userPosts.length ? "No conversations found" : "No conversations yet"}
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                {userPosts.length
                  ? "Try another keyword or choose a different life event."
                  : "Create the first post to start a conversation."}
              </p>
              <button
                type="button"
                className="cursor-pointer mt-4 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                onClick={() => {
                  if (!userPosts.length) {
                    startPost();
                    return;
                  }
                  setSearch("");
                  setActiveCategory("all");
                }}
              >
                {userPosts.length ? "Clear filters" : "Create post"}
              </button>
            </div>
          )}
        </div>

      </section>

      <SlideOver
        open={createPostOpen}
        onClose={() => setCreatePostOpen(false)}
        side="left"
        label="Create a post"
        zIndexClassName="z-[80]"
        panelClassName="inset-y-0 left-0 flex w-full max-w-[440px] flex-col overflow-y-auto border-r border-white/70 bg-white shadow-2xl"
      >
        <header className="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-5 sm:px-7">
          <div>
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-800">
              <Plus size={12} />
              Add to your feed
            </div>
            <h2 className="text-lg font-semibold tracking-tight text-slate-900">
              Create a post
            </h2>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              Add a conversation to the shared feed.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCreatePostOpen(false)}
            aria-label="Close create post form"
            className="cursor-pointer grid size-9 shrink-0 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={18} />
          </button>
        </header>

        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            void createPostForm.handleSubmit(addPost)(event);
          }}
          className="flex flex-1 flex-col"
        >
          <div className="flex-1 space-y-5 px-5 py-6 sm:px-7">
            <p className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-[11px] leading-5 text-amber-900">
              Posts are visible to everyone using the shared feed.
            </p>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                Full name
              </span>
              <input
                value={postAuthor}
                readOnly
                className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-700 outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              />
              {!hasPostAuthor && (
                <span role="alert" className="mt-1 block text-[11px] text-rose-700">
                  Set a display name between 2 and 60 characters in User settings before posting.
                </span>
              )}
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                Life event
              </span>
              <select
                {...createPostForm.register("category")}
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50"
              >
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                Post
              </span>
              <textarea
                {...createPostForm.register("text")}
                rows={7}
                placeholder="Write the conversation you'd like to add..."
                aria-invalid={Boolean(createPostForm.formState.errors.text)}
                className="w-full resize-y rounded-lg border border-slate-200 px-3 py-2.5 text-sm leading-6 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50"
              />
              <div className="mt-1 flex items-start justify-between gap-2">
                {createPostForm.formState.errors.text ? (
                  <span role="alert" className="text-[11px] text-rose-700">
                    {createPostForm.formState.errors.text.message}
                  </span>
                ) : (
                  <span className="text-[11px] text-slate-400">
                    Keep it between 20 and 1,200 characters.
                  </span>
                )}
              </div>
            </label>
          </div>

          {createPostForm.formState.errors.root && (
            <p role="alert" className="px-5 pb-3 text-xs text-rose-700">
              {createPostForm.formState.errors.root.message}
            </p>
          )}
          <footer className="flex items-center justify-end gap-2 border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:px-7">
            <button
              type="button"
              onClick={() => setCreatePostOpen(false)}
              className="cursor-pointer rounded-lg px-3.5 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!hasPostAuthor || createPostForm.formState.isSubmitting}
              className="cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 inline-flex items-center gap-2 rounded-lg bg-emerald-800 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-900"
            >
              <Plus size={14} />
              Add to feed
            </button>
          </footer>
        </form>
      </SlideOver>
    </>
  );
}
