import { lists } from "@/data/lists";
import { closestAccepted } from "./fuzzy";
import type { PuzzleQuestion } from "./types";

/** One accepted word, or null when the query is not a unique near-miss. */
export function closestForQuestion(
  question: PuzzleQuestion,
  query: string,
): string | null {
  const trimmed = query.trim();
  if (trimmed.length < 4 || !question.list_id) return null;
  const entries = lists[question.list_id] ?? [];
  return closestAccepted(
    trimmed,
    entries.map((entry) => ({
      name: entry.name,
      labels: [entry.wikipediaTitle, ...(entry.aliases ?? [])],
    })),
  );
}
