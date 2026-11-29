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
