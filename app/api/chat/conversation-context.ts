import { z } from "zod";
import type { CategoryId } from "@/components/dashboard/data";

const serviceByCategory: Record<CategoryId, string> = {
  baby: "new-parents",
  home: "mortgage-protection",
  bereavement: "family-planning",
  business: "business-protection",
};

const firestoreText = z.object({ stringValue: z.string() }).transform((field) => field.stringValue);
const postSchema = z.object({
  fields: z.object({
    category: firestoreText.pipe(z.enum(["baby", "home", "bereavement", "business"])),
    text: firestoreText.pipe(z.string().max(5000)),
  }),
});
const discussionSchema = z.array(z.object({
  document: z.object({
    fields: z.object({
      text: firestoreText,
      parentId: z.union([firestoreText, z.object({ nullValue: z.union([z.null(), z.literal("NULL_VALUE")]) })]),
    }),
  }).optional(),
}));

export type ConversationContext = {
  serviceSlug: string;
  post: string;
  discussion: { kind: "comment" | "reply"; text: string }[];
};

export class ConversationContextError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

async function readFirestore(url: string, options: RequestInit) {
  const response = await fetch(url, { ...options, cache: "no-store" });
  if (response.ok) return response.json() as Promise<unknown>;
  if (response.status === 401) throw new ConversationContextError("Sign in again to load this conversation.", 401);
  if (response.status === 403) throw new ConversationContextError("You do not have access to this conversation.", 403);
  if (response.status === 404) throw new ConversationContextError("This conversation was not found.", 404);
  console.error("Firestore chat read failed:", response.status);
  throw new ConversationContextError("The shared feed could not be reached. Try again.", 502);
}

export async function loadConversationContext(
  conversationId: string,
  token: string,
  requestSignal: AbortSignal,
): Promise<ConversationContext> {
  const project = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  if (!project) throw new ConversationContextError("The shared feed is not configured.", 500);

  const documentsUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(project)}/databases/(default)/documents`;
  const timeout = AbortSignal.timeout(8000);
  const signal = AbortSignal.any([requestSignal, timeout]);
  const headers = { Authorization: `Bearer ${token}` };

  try {
    const post = postSchema.parse(await readFirestore(
      `${documentsUrl}/conversationPosts/${encodeURIComponent(conversationId)}?mask.fieldPaths=category&mask.fieldPaths=text`,
      { headers, signal },
    )).fields;

    const rows = discussionSchema.parse(await readFirestore(`${documentsUrl}:runQuery`, {
      method: "POST",
      headers: { ...headers, "Content-Type": "application/json" },
      signal,
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: "conversationMessages" }],
          select: { fields: [{ fieldPath: "text" }, { fieldPath: "parentId" }] },
          where: {
            fieldFilter: {
              field: { fieldPath: "conversationId" },
              op: "EQUAL",
              value: { stringValue: conversationId },
            },
          },
          limit: 8,
        },
      }),
    }));

    const discussion = rows.flatMap(({ document }) => document ? [{
      kind: typeof document.fields.parentId === "string" ? "reply" as const : "comment" as const,
      text: document.fields.text.slice(0, 600),
    }] : []);
    return { serviceSlug: serviceByCategory[post.category], post: post.text, discussion };
  } catch (error) {
    if (error instanceof ConversationContextError) throw error;
    if (timeout.aborted) throw new ConversationContextError("The shared feed took too long to respond.", 504);
    console.error("Firestore chat context failed:", error instanceof Error ? error.name : typeof error);
    throw new ConversationContextError("The assistant could not load the shared conversation.", 502);
  }
}
