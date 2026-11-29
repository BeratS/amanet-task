import { serviceCatalog } from "@/lib/service-markdown";

export function renderLlmsText(origin: string) {
  const services = serviceCatalog.map(
    ({ slug, category, summary }) =>
      `- [${category}](${origin}/services/${slug}): ${summary}`,
  );

  return [
    "# Amanet Insurance Service",
    "",
    "> A shared conversation feed and AI assistant for drafting thoughtful, human-reviewed responses around major life events.",
    "",
    "Visitors can create posts, leave comments, and reply to comments.",
    "",
    "## Overview",
    "",
    `- [Conversation feed](${origin}/): Browse shared conversations.`,
    `- [Help](${origin}/help): Learn how to use the app.`,
    "",
    "## Insurance service guides",
    "",
    ...services,
    "",
  ].join("\n");
}
