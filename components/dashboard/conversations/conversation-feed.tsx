"use client";

import { getAuth } from "firebase/auth";
import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { getFirebaseApp } from "@/lib/firebase-client";
import type { CategoryId, Conversation, ConversationComment } from "../data";
import { ConversationCard } from "./conversation-card";
import { ConversationControls } from "./conversation-controls";
import { CreatePostPanel } from "./create-post-panel";
import { saveComment, subscribeToFeed } from "./firestore-feed";
import { matchTopics, parseTopics } from "./topic-search";

type ConversationFeedProps = {
  signedIn: boolean;
  selectedConversationId: string | null;
  onSelectConversation: (conversation: Conversation) => void;
};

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

  return (
    <>
      <section aria-label="Conversation feed" className="min-w-0">
        <ConversationControls
          search={search}
          activeCategory={activeCategory}
          resultCount={filteredConversations.length}
          onSearchChange={setSearch}
          onCategoryChange={setActiveCategory}
          onCreatePost={startPost}
        />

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
          {filteredConversations.map(({ conversation, matches }) => (
            <ConversationCard
              key={conversation.id}
              conversation={conversation}
              matches={matches}
              commentsByParentId={commentsByParentId}
              isSelected={selectedConversationId === conversation.id}
              activeTopic={search.trim()}
              onSelectHashtag={(tag) => {
                setSearch((current) => current.trim().toLowerCase() === tag.toLowerCase() ? "" : tag);
                setActiveCategory("all");
              }}
              onDraft={() => signedIn ? onSelectConversation(conversation) : router.push("/login")}
              onComment={signedIn ? (text, parentId) => saveComment(conversation.id, text, parentId) : undefined}
            />
          ))}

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

      <CreatePostPanel
        open={createPostOpen}
        postAuthor={postAuthor}
        onClose={() => setCreatePostOpen(false)}
        onCreated={() => {
          setActiveCategory("all");
          setSearch("");
          setCreatePostOpen(false);
        }}
      />
    </>
  );
}
