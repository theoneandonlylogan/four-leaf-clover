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

/** Adjacent transpositions count as one edit. */
export function damerauLevenshtein(a: string, b: string): number {
  if (a === b) return 0;
  const al = a.length;
  const bl = b.length;
  const dp: number[][] = Array.from({ length: al + 1 }, () =>
    new Array<number>(bl + 1).fill(0),
  );
  for (let i = 0; i <= al; i++) dp[i][0] = i;
  for (let j = 0; j <= bl; j++) dp[0][j] = j;
  for (let i = 1; i <= al; i++) {
    for (let j = 1; j <= bl; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost,
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1);
      }
    }
  }
  return dp[al][bl];
}

function maxEdits(queryLength: number): number {
  if (queryLength >= 6) return 2;
  if (queryLength >= 4) return 1;
  return 0;
}

export type CorrectionCandidate = {
  name: string;
  labels?: string[];
};

/**
 * One accepted word, only when the query is a near-miss of exactly one
 * candidate. Exact matches and prefix lists return null.
 */
export function closestAccepted(
  query: string,
  candidates: CorrectionCandidate[],
): string | null {
  const q = key(query);
  const maxD = maxEdits(q.length);
  if (!maxD) return null;

  const hits: { name: string; d: number }[] = [];
  for (const candidate of candidates) {
    const labels = [candidate.name, ...(candidate.labels ?? [])];
    let best = Infinity;
    for (const label of labels) {
      const c = key(label);
      if (!c) continue;
      if (c === q) return null;
      const d = damerauLevenshtein(q, c);
      if (d < 1 || d > maxD) continue;
      if (Math.abs(c.length - q.length) > d) continue;
      if (d < best) best = d;
    }
    if (best < Infinity) hits.push({ name: candidate.name, d: best });
  }
  if (!hits.length) return null;
  const min = Math.min(...hits.map((row) => row.d));
  const top = hits.filter((row) => row.d === min);
  const unique = new Set(top.map((row) => key(row.name)));
  if (unique.size !== 1) return null;
  return top[0].name;
}
