function normalizeTopic(text: string) {
  return text
    .normalize("NFKC")
    .replace(/(\p{Ll})(\p{Lu})/gu, "$1 $2")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

export function parseTopics(input: string) {
  const seen = new Set<string>();
  return Array.from(input.matchAll(/"([^"]+)"|[^\s,"]+/gu)).flatMap(([text, phrase]) => {
    const label = phrase ?? text;
    const normalized = normalizeTopic(label);
    if (!normalized || seen.has(normalized)) return [];
    seen.add(normalized);
    return [{ label, normalized }];
  });
}

export function matchTopics(text: string, topics: ReturnType<typeof parseTopics>) {
  const words = ` ${normalizeTopic(text)} `;
  return topics.filter(({ normalized }) => words.includes(` ${normalized} `));
}

export function extractPostTags(text: string) {
  const trailingTags = /(?:^|\s)(#[\p{L}\p{N}_]+(?:\s+#[\p{L}\p{N}_]+)*)\s*$/u.exec(text);
  if (!trailingTags) return { body: text, tags: [] };

  const seen = new Set<string>();
  const tags = trailingTags[1].split(/\s+/u).filter((tag) => {
    const key = tag.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return { body: text.slice(0, trailingTags.index).trimEnd(), tags };
}
