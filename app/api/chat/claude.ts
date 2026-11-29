import { chat, EventType } from "@tanstack/ai";
import { ANTHROPIC_MODELS, createAnthropicChat } from "@tanstack/ai-anthropic";
import type { ChatInput } from "./input";
import type { ConversationContext } from "./conversation-context";

export async function draftReply({
  apiKey, systemPrompt, context, input: { prompt, history }, requestSignal,
}: {
  apiKey: string;
  systemPrompt: string;
  context: ConversationContext;
  input: ChatInput;
  requestSignal: AbortSignal;
}) {
  const configuredModel = process.env.CLAUDE_MODEL?.trim() || "claude-haiku-5-5";
  const model = ANTHROPIC_MODELS.find((candidate) => candidate === configuredModel);
  if (!model) {
    console.error("Unsupported Claude model:", configuredModel);
    return Response.json({ error: "The configured AI model is unavailable." }, { status: 502 });
  }

  const timeout = AbortSignal.timeout(30000);
  const signal = AbortSignal.any([timeout, requestSignal]);
  const abortController = new AbortController();
  const abort = () => abortController.abort(signal.reason);
  if (signal.aborted) abort();
  else signal.addEventListener("abort", abort, { once: true });

  const timeoutResponse = () => Response.json(
    { error: "The AI service took too long to respond. Please try again." },
    { status: 504 },
  );
  let reply = "";
  try {
    const events = chat({
      adapter: createAnthropicChat(model, apiKey, { maxRetries: 0 }),
      threadId: crypto.randomUUID(),
      systemPrompts: [systemPrompt],
      messages: [
        {
          role: "user",
          content: `Firestore conversation context (JSON):\n${JSON.stringify(context)}`,
        },
        ...history.map(({ role, content }) => ({ role, content })),
        { role: "user", content: prompt },
      ],
      ...(model === "claude-haiku-5-5" && { reasoning: "off" as const }),
      modelOptions: { max_tokens: 500 },
      abortController,
    });

    for await (const event of events) {
      if (event.type === EventType.TEXT_MESSAGE_CONTENT) {
        reply += event.delta ?? "";
      }
      if (event.type === EventType.RUN_FINISHED && event.finishReason === "content_filter") {
        return Response.json(
          { error: "The AI assistant could not help with that request. Try rephrasing it." },
          { status: 422 },
        );
      }
      if (event.type === EventType.RUN_ERROR) {
        const code = event.code ?? event.error?.code;
        const { errorType, requestId, retryAfterMs } = event.metadata?.tanstack ?? {};
        console.error("Claude API returned an error:", { code, errorType, requestId, model });
        if (timeout.aborted || code === "504" || errorType === "timeout_error") {
          return timeoutResponse();
        }
        if (code === "429" || errorType === "rate_limit_error") {
          return Response.json(
            { error: "The AI service reached a usage limit. Please try again later." },
            {
              status: 429,
              headers: retryAfterMs === undefined
                ? undefined
                : { "Retry-After": String(Math.ceil(retryAfterMs / 1000)) },
            },
          );
        }
        const error =
          code === "401" || code === "403"
            ? "The AI provider rejected the configured credentials or access."
            : code === "404"
              ? "The configured AI model is unavailable."
              : "The AI service could not complete this request.";
        return Response.json({ error }, { status: 502 });
      }
    }
  } catch (error) {
    console.error("AI provider request failed:", error instanceof Error ? error.name : typeof error);
    if (timeout.aborted) return timeoutResponse();
    return Response.json(
      { error: "The AI service could not be reached. Please try again." },
      { status: 502 },
    );
  } finally {
    signal.removeEventListener("abort", abort);
  }

  if (timeout.aborted) return timeoutResponse();
  reply = reply.trim();
  if (!reply) {
    return Response.json(
      { error: "The AI service returned an empty response." },
      { status: 502 },
    );
  }

  return Response.json({ reply, mode: "ai" });
}
