import { z } from "zod";

export const maxPostLength = 1200;

export const createPostSchema = z.object({
  category: z.enum(["baby", "home", "bereavement", "business"]),
  text: z
    .string()
    .trim()
    .min(20, "Add at least 20 characters to the post.")
    .max(maxPostLength, "Post must be 1,200 characters or fewer."),
});

export type CreatePostValues = z.infer<typeof createPostSchema>;
