function key(input: string): string {
  return input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const prev = new Array<number>(b.length + 1);
  const cur = new Array<number>(b.length + 1);
  for (let j = 0; j <= b.length; j++) prev[j] = j;
  for (let i = 1; i <= a.length; i++) {
    cur[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      cur[j] = Math.min(cur[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= b.length; j++) prev[j] = cur[j];
  }
  return prev[b.length];
}

/** Higher is better. 0 means do not suggest. */
export function suggestionScore(query: string, candidate: string): number {
  const q = key(query);
  const c = key(candidate);
  if (q.length < 2 || !c) return 0;
  if (c === q) return 1000;
  if (c.startsWith(q)) return 900 - Math.min(80, c.length - q.length);
  const words = c.split(" ");
  if (words.some((word) => word.startsWith(q))) return 820;
  if (c.includes(q)) return 700 - Math.min(80, c.indexOf(q));
  if (Math.abs(c.length - q.length) > 3 && !c.startsWith(q.slice(0, 2))) return 0;
  const distance = levenshtein(q, c);
  const cap = Math.max(q.length, c.length);
  if (q.length >= 3 && distance <= 2) return 500 - distance * 80;
  if (q.length >= 4 && distance / cap <= 0.4) return 360 - distance * 40;
  return 0;
}

export function rankSuggestions(
  query: string,
  candidates: string[],
  limit = 5,
): string[] {
  const seen = new Set<string>();
  return candidates
    .map((name) => ({ name, score: suggestionScore(query, name) }))
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name))
    .map((row) => row.name)
    .filter((name) => {
      const id = key(name);
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    })
    .slice(0, limit);
}
