import { FirebaseError } from "firebase/app";
import { getAuth } from "firebase/auth";
import {
  addDoc, collection, getFirestore, onSnapshot, orderBy, query, serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import { getFirebaseApp } from "@/lib/firebase-client";
import type { CategoryId, Conversation, ConversationComment } from "../data";

type Post = Pick<Conversation, "author" | "category" | "text">;

function timestampToIso(value: unknown) {
  return value instanceof Timestamp ? value.toDate().toISOString() : undefined;
}

const avatars: Record<CategoryId, string> = {
  baby: "bg-violet-100 text-violet-700",
  home: "bg-emerald-100 text-emerald-700",
  bereavement: "bg-rose-100 text-rose-700",
  business: "bg-sky-100 text-sky-700",
};

async function getFeed() {
  const app = getFirebaseApp();
  const auth = getAuth(app);
  await auth.authStateReady();
  const currentUser = auth.currentUser;
  const user = currentUser?.isAnonymous ? null : currentUser;
  const db = getFirestore(app);
  return {
    user,
    posts: collection(db, "conversationPosts"),
    messages: collection(db, "conversationMessages"),
  };
}

export async function subscribeToFeed(
  onPosts: (posts: Conversation[]) => void,
  onComments: (comments: Record<string, ConversationComment[]>) => void,
  onError: (error: Error) => void,
) {
  const { user, posts, messages } = await getFeed();
  const stopPosts = onSnapshot(query(posts, orderBy("createdAt", "desc")), (snapshot) => {
    onPosts(snapshot.docs.map((doc) => {
      const { author, category, text, createdAt } = doc.data() as Post & { createdAt?: unknown };
      return {
        id: doc.id,
        author,
        category,
        text,
        createdAt: timestampToIso(createdAt),
        postedAt: doc.metadata.hasPendingWrites ? "Posting…" : undefined,
        initials: author.split(/\s+/).slice(0, 2).map((name) => name[0]).join("").toUpperCase(),
        avatar: avatars[category],
      };
    }));
  }, onError);
  const stopMessages = onSnapshot(query(messages, orderBy("createdAt")), (snapshot) => {
    const grouped: Record<string, ConversationComment[]> = Object.create(null);
    for (const doc of snapshot.docs) {
      const { conversationId, parentId, authorId, authorName, text, createdAt } = doc.data();
      const key = threadKey(conversationId, parentId);
      const isOwn = user !== null && authorId === user.uid;
      const name = typeof authorName === "string" ? authorName.trim() : "";
      (grouped[key] ??= []).push({
        id: doc.id,
        author: isOwn ? "You" : name || "Name unavailable",
        isOwn,
        text,
        createdAt: timestampToIso(createdAt),
      });
    }
    onComments(grouped);
  }, onError);
  return () => { stopPosts(); stopMessages(); };
}

export function threadKey(conversationId: string, parentId: string | null = null) {
  return parentId ? `${conversationId}/${parentId}` : conversationId;
}

export async function savePost(post: Omit<Post, "author">) {
  const { user, posts } = await getFeed();
  if (!user) throw new Error("Sign in to create a post.");
  const author = user.displayName?.trim() ?? "";
  if (author.length < 2 || author.length > 60) throw new Error("Set a display name before posting.");
  await addDoc(posts, { ...post, author, authorId: user.uid, createdAt: serverTimestamp() });
}

export async function saveComment(conversationId: string, text: string, parentId: string | null = null) {
  const { user, messages } = await getFeed();
  if (!user) throw new Error("Sign in to comment or reply.");
  const { claims } = await user.getIdTokenResult();
  const name = claims.name;
  const message = { conversationId, parentId, text, authorId: user.uid, createdAt: serverTimestamp() };
  if (typeof name === "string" && name.trim() && name.length <= 60) {
    try {
      await addDoc(messages, { ...message, authorName: name });
      return;
    } catch (error) {
      // Older deployed rules may still reject the optional name field.
      if (!(error instanceof FirebaseError) || error.code !== "permission-denied") throw error;
    }
  }
  await addDoc(messages, message);
}
