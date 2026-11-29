import { EventType } from "@tanstack/ai/client";
import type { ConnectConnectionAdapter } from "@tanstack/ai-react";
import { getAuth } from "firebase/auth";
import { getFirebaseApp } from "@/lib/firebase-client";
import type { Conversation } from "../data";
import { makeDemoResponse } from "./demo-response";

export type ChatMode = "demo" | "ai";

export function messageText(message: Parameters<ConnectConnectionAdapter["connect"]>[0][number]) {
  if ("parts" in message) {
    return message.parts.map((part) => part.type === "text" ? part.content : "").join("");
  }
  return typeof message.content === "string" ? message.content : "";
}

export async function* connectChat(
  conversation: Conversation | null,
  takeRegenerationRequest: () => boolean,
  setMode: (mode: ChatMode) => void,
  ...[messages, , signal, { threadId, runId }]: Parameters<ConnectConnectionAdapter["connect"]>
): ReturnType<ConnectConnectionAdapter["connect"]> {
  if (!conversation) throw new Error("Select a conversation first.");

  const history = messages.flatMap((message) =>
    message.role === "user" || message.role === "assistant"
      ? [{ role: message.role, content: messageText(message) }]
      : [],
  );
  const latest = history.pop();
  if (!latest || latest.role !== "user") return;

  const prompt = takeRegenerationRequest()
    ? `Write a fresh version of the reply to this request: ${latest.content}`.slice(0, 2000)
    : latest.content;

  const auth = getAuth(getFirebaseApp());
  await auth.authStateReady();
  const token = await auth.currentUser?.getIdToken();
  const headers = new Headers({ "Content-Type": "application/json" });
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch("/api/chat", {
    method: "POST",
    headers,
    signal,
    body: JSON.stringify({
      conversationId: conversation.id,
      prompt,
      history: history.slice(-8),
    }),
  });

  let reply: string;
  if (response.status === 503) {
    reply = makeDemoResponse(conversation, prompt);
    signal?.throwIfAborted();
    setMode("demo");
  } else {
    const result = await response.json().catch((error: unknown) => {
      if (error instanceof SyntaxError) return null;
      throw error;
    });
    if (!response.ok || typeof result?.reply !== "string" || !result.reply.trim()) {
      throw new Error(result?.error || "The assistant could not respond.");
    }
    signal?.throwIfAborted();
    reply = result.reply;
    setMode("ai");
  }

  const messageId = crypto.randomUUID();
  yield { type: EventType.RUN_STARTED, threadId, runId };
  yield { type: EventType.TEXT_MESSAGE_START, messageId, role: "assistant" };
  yield { type: EventType.TEXT_MESSAGE_CONTENT, messageId, delta: reply };
  yield { type: EventType.TEXT_MESSAGE_END, messageId };
  yield { type: EventType.RUN_FINISHED, threadId, runId, finishReason: "stop" };
}
