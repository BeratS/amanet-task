import { z } from "zod";

export const chatInputSchema = z.object({
  conversationId: z.string().regex(/^[A-Za-z0-9-]{1,64}$/),
  prompt: z.string().max(2000).trim().min(1),
  history: z.array(z.object({
    role: z.enum(["user", "assistant"]),
    content: z.string().max(2000),
  })).max(8),
});

export type ChatInput = z.infer<typeof chatInputSchema>;
