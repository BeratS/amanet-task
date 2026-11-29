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
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { v4 as uuidv4 } from "uuid";
import { z } from "zod";
import {
  categories,
  categoryTones,
  getCategory,
  sampleConversations,
  type CategoryId,
  type Conversation,
  type ConversationComment,
} from "./data";
import { SlideOver } from "./slide-over";

const createPostSchema = z.object({
  author: z
    .string()
    .trim()
    .min(2, "Enter a name with at least 2 characters.")
    .max(60, "Name must be 60 characters or fewer."),
  category: z.enum(["baby", "home", "bereavement", "business"]),
  text: z
    .string()
    .trim()
    .min(20, "Add at least 20 characters to the post.")
    .max(1200, "Post must be 1,200 characters or fewer."),
});

type CreatePostValues = z.infer<typeof createPostSchema>;

type ConversationFeedProps = {
  selectedConversationId: string | null;
  onSelectConversation: (conversation: Conversation) => void;
};

function CommentForm({
  label,
  submitLabel,
  onSubmit,
}: {
  label: string;
  submitLabel: string;
  onSubmit: (text: string) => void;
}) {
  return (
    <form
      className="mt-3 flex items-end gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const text = String(
          new FormData(form).get("comment") ?? "",
        ).trim();
        if (!text || text.length > 1200) return;
        form.reset();
        onSubmit(text);
      }}
    >
      <textarea
        name="comment"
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
        className="cursor-pointer grid size-10 shrink-0 place-items-center rounded-lg bg-emerald-800 text-white transition hover:bg-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
      >
        <Send size={16} aria-hidden="true" />
      </button>
    </form>
  );
}

function CommentBody({ comment }: { comment: ConversationComment }) {
  const isOwn = comment.author === "You";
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
        <p className="text-xs font-semibold text-slate-800">{comment.author}</p>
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
  onReply: (text: string) => void;
}) {
  const [replyOpen, setReplyOpen] = useState(false);

  return (
    <li>
      <CommentBody comment={comment} />
      <button
        type="button"
        aria-expanded={replyOpen}
        onClick={() => setReplyOpen((open) => !open)}
        className="cursor-pointer mt-1 ml-10 block rounded px-1 py-0.5 text-xs font-semibold text-emerald-800 hover:underline"
      >
        {replyOpen ? "Cancel reply" : "Reply"}
      </button>
      {replies.length > 0 && (
        <ul className="mt-2 ml-4 space-y-2 border-l-2 border-slate-200 pl-3 sm:ml-10">
          {replies.map((reply) => (
            <li key={reply.id}>
              <CommentBody comment={reply} />
            </li>
          ))}
        </ul>
      )}
      {replyOpen && (
        <CommentForm
          label={`Reply to ${comment.author}`}
          submitLabel="Post reply"
          onSubmit={(text) => {
            onReply(text);
            setReplyOpen(false);
          }}
        />
      )}
    </li>
  );
}

export function ConversationFeed({
  selectedConversationId,
  onSelectConversation,
}: ConversationFeedProps) {
  const [activeCategory, setActiveCategory] = useState<CategoryId | "all">(
    "all",
  );
  const [search, setSearch] = useState("");
  const [userPosts, setUserPosts] = useState<Conversation[]>([]);
  const [commentsByParentId, setCommentsByParentId] = useState<
    Record<string, ConversationComment[]>
  >({});
  const [createPostOpen, setCreatePostOpen] = useState(false);
  const createPostForm = useForm<CreatePostValues>({
    resolver: zodResolver(createPostSchema),
    defaultValues: {
      author: "",
      category: "baby",
      text: "",
    },
  });

  const filteredConversations = useMemo(() => {
    const query = search.trim().toLowerCase();
    return [...userPosts, ...sampleConversations].filter((conversation) => {
      const categoryMatches =
        activeCategory === "all" || conversation.category === activeCategory;
      const searchMatches =
        query.length === 0 ||
        [
          conversation.author,
          conversation.text,
          getCategory(conversation.category).label,
        ]
          .join(" ")
          .toLowerCase()
          .includes(query);
      return categoryMatches && searchMatches;
    });
  }, [activeCategory, search, userPosts]);

  function addComment(parentId: string, text: string) {
    const comment = { id: uuidv4(), author: "You", text };
    setCommentsByParentId((current) => ({
      ...current,
      [parentId]: [...(current[parentId] ?? []), comment],
    }));
  }

  function addLocalPost(values: CreatePostValues) {
    const initials = values.author
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0))
      .join("")
      .toUpperCase();
    const avatarByCategory: Record<CategoryId, string> = {
      baby: "bg-violet-100 text-violet-700",
      home: "bg-emerald-100 text-emerald-700",
      bereavement: "bg-rose-100 text-rose-700",
      business: "bg-sky-100 text-sky-700",
    };
    const post: Conversation = {
      id: uuidv4(),
      author: values.author.trim(),
      postedAt: "Just now",
      category: values.category,
      text: values.text.trim(),
      sourceUrl: null,
      initials,
      avatar: avatarByCategory[values.category],
      isLocalDemo: true,
    };

    setUserPosts((current) => [post, ...current]);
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
                Conversations
              </h2>
              <span className="rounded-md bg-slate-200/70 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                {filteredConversations.length}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Sample conversations across life’s big transitions.
            </p>
          </div>
          <div className="flex w-full items-center gap-2 sm:w-auto">
            <label className="flex h-10 min-w-0 flex-1 items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3 text-slate-400 shadow-sm transition focus-within:border-emerald-400 focus-within:ring-4 focus-within:ring-emerald-100 sm:w-[270px] sm:flex-none">
              <Search size={16} aria-hidden="true" />
              <input
                type="search"
                placeholder="Search conversations"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                aria-label="Search conversations"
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
              onClick={() => setCreatePostOpen(true)}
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

        <div className="space-y-3">
          {filteredConversations.map((conversation) => {
            const category = getCategory(conversation.category);
            const Icon = category.icon;
            const comments = [
              ...(conversation.comments ?? []),
              ...(commentsByParentId[conversation.id] ?? []),
            ];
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
                        <span>{conversation.postedAt}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <p className="my-4 text-[13px] leading-[1.75] text-slate-600">
                  {conversation.text}
                </p>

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
                    onClick={() => onSelectConversation(conversation)}
                  >
                    {isSelected ? (
                      <Check size={14} />
                    ) : (
                      <Sparkles size={14} />
                    )}
                    {isSelected ? "Chat open" : "Chat with AI"}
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
                            replies={commentsByParentId[comment.id] ?? []}
                            onReply={(text) => addComment(comment.id, text)}
                          />
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-2 text-xs text-slate-500">No comments yet.</p>
                    )}
                  </div>
                  <CommentForm
                    label={`Comment on ${conversation.author}'s post`}
                    submitLabel="Add comment"
                    onSubmit={(text) => addComment(conversation.id, text)}
                  />
                </div>
              </article>
            );
          })}

          {filteredConversations.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
              <span className="mx-auto grid size-11 place-items-center rounded-xl bg-slate-100 text-slate-500">
                <Search size={19} />
              </span>
              <h3 className="mt-3 text-sm font-semibold text-slate-800">
                No conversations found
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Try another keyword or choose a different life event.
              </p>
              <button
                type="button"
                className="cursor-pointer mt-4 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                onClick={() => {
                  setSearch("");
                  setActiveCategory("all");
                }}
              >
                Clear filters
              </button>
            </div>
          )}
        </div>

        <p className="py-6 text-center text-[11px] text-slate-400">
          Fictional examples for product demonstration
        </p>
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
              Add a conversation example for this session.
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
            void createPostForm.handleSubmit(addLocalPost)(event);
          }}
          className="flex flex-1 flex-col"
        >
          <div className="flex-1 space-y-5 px-5 py-6 sm:px-7">
            <p className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-[11px] leading-5 text-amber-900">
              This demo post stays in your feed for this session.
            </p>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                Author name
              </span>
              <input
                {...createPostForm.register("author")}
                autoComplete="name"
                placeholder="e.g. Jamie Lee"
                aria-invalid={Boolean(createPostForm.formState.errors.author)}
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50"
              />
              {createPostForm.formState.errors.author && (
                <span role="alert" className="mt-1 block text-[11px] text-rose-700">
                  {createPostForm.formState.errors.author.message}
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
              className="cursor-pointer inline-flex items-center gap-2 rounded-lg bg-emerald-800 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-900"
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
