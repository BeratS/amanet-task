import { getAuth, signInAnonymously } from "firebase/auth";
import {
  addDoc, collection, getFirestore, onSnapshot, orderBy, query, serverTimestamp,
  type Timestamp,
} from "firebase/firestore";
import { getFirebaseApp } from "@/lib/firebase-client";
import type { CategoryId, Conversation, ConversationComment } from "./data";

type Post = Pick<Conversation, "author" | "category" | "text">;

const avatars: Record<CategoryId, string> = {
  baby: "bg-violet-100 text-violet-700",
  home: "bg-emerald-100 text-emerald-700",
  bereavement: "bg-rose-100 text-rose-700",
  business: "bg-sky-100 text-sky-700",
};

let guestSignIn: Promise<string> | undefined;

async function getFeed() {
  const app = getFirebaseApp();
  const auth = getAuth(app);
  await auth.authStateReady();
  const uid = auth.currentUser?.uid ?? await (guestSignIn ??= signInAnonymously(auth)
    .then(({ user }) => user.uid)
    .finally(() => { guestSignIn = undefined; }));
  const db = getFirestore(app);
  return {
    uid,
    posts: collection(db, "conversationPosts"),
    messages: collection(db, "conversationMessages"),
  };
}

export async function subscribeToFeed(
  onPosts: (posts: Conversation[]) => void,
  onComments: (comments: Record<string, ConversationComment[]>) => void,
  onError: (error: Error) => void,
) {
  const { uid, posts, messages } = await getFeed();
  const stopPosts = onSnapshot(query(posts, orderBy("createdAt", "desc")), (snapshot) => {
    onPosts(snapshot.docs.map((doc) => {
      const { author, category, text, createdAt } = doc.data() as Post & { createdAt: Timestamp | null };
      return {
        id: doc.id,
        author,
        category,
        text,
        postedAt: createdAt ? new Intl.DateTimeFormat(undefined, {
          dateStyle: "medium", timeStyle: "short",
        }).format(createdAt.toDate()) : "Just now",
        initials: author.split(/\s+/).slice(0, 2).map((name) => name[0]).join("").toUpperCase(),
        avatar: avatars[category],
      };
    }));
  }, onError);
  const stopMessages = onSnapshot(query(messages, orderBy("createdAt")), (snapshot) => {
    const grouped: Record<string, ConversationComment[]> = Object.create(null);
    for (const doc of snapshot.docs) {
      const { conversationId, parentId, authorId, text } = doc.data();
      const key = threadKey(conversationId, parentId);
      (grouped[key] ??= []).push({ id: doc.id, author: authorId === uid ? "You" : "Guest", text });
    }
    onComments(grouped);
  }, onError);
  return () => { stopPosts(); stopMessages(); };
}

export function threadKey(conversationId: string, parentId: string | null = null) {
  return parentId ? `${conversationId}/${parentId}` : conversationId;
}

export async function savePost(post: Post) {
  const { uid, posts } = await getFeed();
  await addDoc(posts, { ...post, authorId: uid, createdAt: serverTimestamp() });
}

export async function saveComment(conversationId: string, text: string, parentId: string | null = null) {
  const { uid, messages } = await getFeed();
  await addDoc(messages, { conversationId, parentId, text, authorId: uid, createdAt: serverTimestamp() });
}
