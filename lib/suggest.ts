import { lists, type CatalogEntry } from "@/data/lists";
import { suggestionScore } from "./fuzzy";
import { normalizeAnswer } from "./normalize";
import { searchWikipedia } from "./wikipedia";
import type { PuzzleQuestion } from "./types";

export async function suggestForQuestion(
  question: PuzzleQuestion,
  query: string,
): Promise<string[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  if (question.list_id) {
    return rankEntries(trimmed, lists[question.list_id] ?? []);
  }

  const hits = await searchWikipedia(`${trimmed} ${question.category}`, 8);
  const entries: CatalogEntry[] = hits.map((hit) => ({
    name: hit.title.replace(/ \([^)]+\)$/, ""),
    wikipediaTitle: hit.title,
  }));
  return rankEntries(trimmed, entries);
}

function rankEntries(query: string, entries: CatalogEntry[], limit = 5): string[] {
  const seen = new Set<string>();
  return entries
    .map((entry) => {
      const labels = [entry.name, ...(entry.aliases ?? [])];
      const score = Math.max(
        ...labels.map((label) => suggestionScore(query, label)),
      );
      return { name: entry.name, score };
    })
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name))
    .map((row) => row.name)
    .filter((name) => {
      const key = normalizeAnswer(name);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, limit);
}
