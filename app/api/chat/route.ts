import { getServiceDocument } from "@/lib/service-markdown";
import { draftReply } from "./claude";
import { ConversationContextError, loadConversationContext } from "./conversation-context";
import { chatInputSchema } from "./input";
import { buildSystemPrompt } from "./system-prompt";

export async function POST(request: Request) {
  const apiKey = process.env.CLAUDE_API_KEY?.trim();
  if (!apiKey) {
    return Response.json({ error: "AI credentials are not configured." }, { status: 503 });
  }

  const input = chatInputSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) {
    return Response.json({ error: "The conversation or message is invalid." }, { status: 400 });
  }

  const token = /^Bearer ([\w-]+\.[\w-]+\.[\w-]+)$/i.exec(
    request.headers.get("authorization") ?? "",
  )?.[1];
  if (!token) {
    return Response.json({ error: "Sign in to load this conversation." }, { status: 401 });
  }

  try {
    const context = await loadConversationContext(input.data.conversationId, token, request.signal);
    const service = getServiceDocument(context.serviceSlug);
    if (!service) {
      return Response.json({ error: "The service guide is unavailable." }, { status: 500 });
    }

    return await draftReply({
      apiKey,
      systemPrompt: buildSystemPrompt(service),
      context,
      input: input.data,
      requestSignal: request.signal,
    });
  } catch (error) {
    if (error instanceof ConversationContextError) {
      return Response.json({ error: error.message }, { status: error.status });
    }
    console.error("Chat preparation failed:", error instanceof Error ? error.name : typeof error);
    return Response.json({ error: "The assistant could not load the conversation." }, { status: 500 });
  }
}
