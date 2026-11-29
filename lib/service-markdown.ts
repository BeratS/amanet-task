import { readFileSync } from "node:fs";
import { join } from "node:path";

export const serviceCatalog = [
  {
    slug: "new-parents",
    category: "New baby & growing families",
    summary: "Thoughtful life-cover guidance as your family grows.",
    icon: "baby",
  },
  {
    slug: "mortgage-protection",
    category: "Buying a house",
    summary: "Understand how life cover could support loved ones with mortgage commitments.",
    icon: "home",
  },
  {
    slug: "family-planning",
    category: "Family planning after loss",
    summary: "Sensitive, no-pressure guidance when you are ready to discuss your own plans.",
    icon: "heart",
  },
  {
    slug: "business-protection",
    category: "Starting a business",
    summary: "Explore personal and family protection considerations for business owners.",
    icon: "business",
  },
] as const;

export type ServiceBlock =
  | { type: "heading"; level: 2 | 3; text: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; items: string[] };

export type ServiceDocument = (typeof serviceCatalog)[number] & {
  title: string;
  blocks: ServiceBlock[];
};

function parseMarkdown(markdown: string): { title: string; blocks: ServiceBlock[] } {
  const blocks: ServiceBlock[] = [];
  let title = "";
  let paragraph: string[] = [];
  let listItems: string[] = [];

  const flushParagraph = () => {
    if (paragraph.length) {
      blocks.push({ type: "paragraph", text: paragraph.join(" ") });
      paragraph = [];
    }
  };

  const flushList = () => {
    if (listItems.length) {
      blocks.push({ type: "list", items: listItems });
      listItems = [];
    }
  };

  for (const rawLine of markdown.replace(/\r/g, "").split("\n")) {
    const line = rawLine.trim();
    const heading = /^(#{1,3})\s+(.+)$/.exec(line);
    const listItem = /^[-*]\s+(.+)$/.exec(line);

    if (!line) {
      flushParagraph();
      flushList();
    } else if (heading) {
      flushParagraph();
      flushList();
      if (heading[1].length === 1 && !title) {
        title = heading[2];
      } else if (heading[1].length > 1) {
        blocks.push({
          type: "heading",
          level: heading[1].length as 2 | 3,
          text: heading[2],
        });
      }
    } else if (listItem) {
      flushParagraph();
      listItems.push(listItem[1]);
    } else {
      flushList();
      paragraph.push(line);
    }
  }

  flushParagraph();
  flushList();

  if (!title) {
    throw new Error("Service Markdown must start with a level-one heading.");
  }

  return { title, blocks };
}

export function getServiceSlugs() {
  return serviceCatalog.map(({ slug }) => slug);
}

export function getServiceDocument(slug: string): ServiceDocument | null {
  const service = serviceCatalog.find((item) => item.slug === slug);
  if (!service) {
    return null;
  }

  const markdown = readFileSync(
    join(process.cwd(), "services", `${service.slug}.md`),
    "utf8",
  );
  return { ...service, ...parseMarkdown(markdown) };
}
