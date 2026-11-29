import { serviceCatalog } from "@/lib/service-markdown";

export function renderLlmsText(origin: string) {
  const services = serviceCatalog.map(
    ({ slug, category, summary }) =>
      `- [${category}](${origin}/services/${slug}): ${summary}`,
  );

  return [
    "# Amanet Insurance Service",
    "",
    "> A demo conversation feed and AI assistant for drafting thoughtful, human-reviewed responses around major life events.",
    "",
    "The feed contains fictional conversations.",
    "",
    "## Overview",
    "",
    `- [Conversation feed](${origin}/): Browse the demo conversations.`,
    `- [Help](${origin}/help): Learn how to use the app.`,
    "",
    "## Insurance service guides",
    "",
    ...services,
    "",
  ].join("\n");
}
