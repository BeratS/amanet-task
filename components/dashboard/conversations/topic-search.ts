function foldTopic(text: string) {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

function normalizeTopic(text: string) {
  return foldTopic(text.replace(/(\p{Ll})(\p{Lu})/gu, "$1 $2"));
}

export function parseTopics(input: string) {
  const seen = new Set<string>();
  return Array.from(input.matchAll(/"([^"]+)"|[^\s,"]+/gu)).flatMap(([text, phrase]) => {
    const label = phrase ?? text;
    const canonicalLabel = label.normalize("NFKC");
    const folded = foldTopic(canonicalLabel);
    if (!folded || seen.has(folded)) return [];
    seen.add(folded);
    return [{ label, normalized: normalizeTopic(canonicalLabel), folded }];
  });
}

export function matchTopics(text: string, topics: ReturnType<typeof parseTopics>) {
  const canonicalText = text.normalize("NFKC");
  const foldedWords = ` ${foldTopic(canonicalText)} `;
  const splitWords = ` ${normalizeTopic(canonicalText)} `;
  return topics.filter(({ normalized, folded }) =>
    foldedWords.includes(` ${folded} `) || splitWords.includes(` ${normalized} `),
  );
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
