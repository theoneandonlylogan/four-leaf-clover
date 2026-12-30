import { lists, type CatalogEntry } from "@/data/lists";
import { sql } from "./db";
import { normalizeAnswer, titlesClose } from "./normalize";
import { hintsMatch, pageSummary, searchWikipedia } from "./wikipedia";

import type { PuzzleQuestion } from "./types";

export type JudgeQuestion = PuzzleQuestion;

export type JudgeCandidate = {
  name: string;
  wikipediaTitle: string;
};

export type JudgeResult = {
  valid: boolean;
  reason: string;
  canonicalName: string | null;
  wikipediaTitle: string | null;
  needsConfirm?: boolean;
  candidates?: JudgeCandidate[];
};

type CacheRow = { result_json: string };

export async function judgeAnswer(
  question: JudgeQuestion,
  raw: string,
  lockedTitle?: string,
): Promise<JudgeResult> {
  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      valid: false,
      reason: `Empty answer — not a ${question.category}.`,
      canonicalName: null,
      wikipediaTitle: null,
    };
  }

  const normalized = normalizeAnswer(
    applySynonym(trimmed, question.synonyms),
  );
  if (!lockedTitle) {
    const cached = (
      await sql<CacheRow>(
        "select result_json from judge_cache where question_id = $1 and normalized_text = $2",
        [question.id, normalized],
      )
    )[0];
    if (cached) {
      return JSON.parse(cached.result_json) as JudgeResult;
    }
  }

  const result = await runJudge(question, trimmed, normalized, lockedTitle);
  if (!result.needsConfirm) {
    await sql(
      `insert into judge_cache (question_id, normalized_text, result_json)
       values ($1,$2,$3)
       on conflict (question_id, normalized_text) do update set result_json = excluded.result_json`,
      [question.id, normalized, JSON.stringify(result)],
    );
  }
  return result;
}

function applySynonym(raw: string, synonyms: Record<string, string>): string {
  const key = normalizeAnswer(raw);
  return synonyms[key] ?? raw;
}

async function runJudge(
  question: JudgeQuestion,
  raw: string,
  normalized: string,
  lockedTitle?: string,
): Promise<JudgeResult> {
  if (lockedTitle) {
    return {
      valid: true,
      reason: "Confirmed.",
      canonicalName: lockedTitle.replace(/_/g, " "),
      wikipediaTitle: lockedTitle,
    };
  }

  const listMatch = matchList(question, normalized);
  if (listMatch) {
    return {
      valid: true,
      reason: "Matched the category list.",
      canonicalName: listMatch.name,
      wikipediaTitle: listMatch.wikipediaTitle,
    };
  }

  if (question.closed) {
    return {
      valid: false,
      reason: `Not a ${question.category}.`,
      canonicalName: null,
      wikipediaTitle: null,
    };
  }

  const model = await judgeWithModel(question, raw);
  if (model && !model.needsConfirm) {
    if (model.valid && model.wikipediaTitle) {
      const exists = await pageSummary(model.wikipediaTitle);
      if (!exists) {
        return {
          valid: false,
          reason: `Could not match that to a real ${question.category}.`,
          canonicalName: null,
          wikipediaTitle: null,
        };
      }
      return {
        valid: true,
        reason: model.reason,
        canonicalName: model.canonicalName ?? exists.title,
        wikipediaTitle: exists.title,
      };
    }
    if (model.valid === false) return model;
  }

  return judgeWithWikipedia(question, raw);
}

function matchList(
  question: JudgeQuestion,
  normalized: string,
): CatalogEntry | null {
  if (!question.list_id) return null;
  const entries = lists[question.list_id] ?? [];
  for (const entry of entries) {
    const names = [entry.name, entry.wikipediaTitle, ...(entry.aliases ?? [])];
    if (names.some((name) => normalizeAnswer(name) === normalized)) {
      return entry;
    }
  }
  const loose = entries.filter((entry) => {
    const names = [entry.name, ...(entry.aliases ?? [])];
    return names.some((name) => {
      const n = normalizeAnswer(name);
      return n.length > 3 && (normalized.includes(n) || n.includes(normalized));
    });
  });
  if (loose.length === 1) return loose[0];
  return null;
}

async function judgeWithWikipedia(
  question: JudgeQuestion,
  raw: string,
): Promise<JudgeResult> {
  const query = `${raw} ${question.category}`;
  const hits = await searchWikipedia(query, 5);
  if (hits.length === 0) {
    return {
      valid: false,
      reason: `Not a ${question.category}.`,
      canonicalName: null,
      wikipediaTitle: null,
    };
  }

  const scored: { hit: (typeof hits)[0]; summary: string; ok: boolean }[] = [];
  for (const hit of hits.slice(0, 4)) {
    const summary = await pageSummary(hit.title);
    if (!summary) continue;
    const blob = `${summary.title} ${summary.description} ${summary.extract} ${hit.snippet}`;
    const ok =
      (question.wiki_hints.length === 0 ||
        hintsMatch(blob, question.wiki_hints)) &&
      titlesClose(raw, summary.title);
    scored.push({
      hit: { title: summary.title, snippet: summary.extract },
      summary: summary.title,
      ok,
    });
  }

  const good = scored.filter((row) => row.ok);
  if (good.length >= 2 && good[0].summary !== good[1].summary) {
    return {
      valid: false,
      reason: "Ambiguous — pick which one you meant.",
      canonicalName: null,
      wikipediaTitle: null,
      needsConfirm: true,
      candidates: good.slice(0, 3).map((row) => ({
        name: row.summary,
        wikipediaTitle: row.summary,
      })),
    };
  }
  if (good.length === 1) {
    return {
      valid: true,
      reason: "Matched Wikipedia.",
      canonicalName: good[0].summary,
      wikipediaTitle: good[0].summary,
    };
  }

  const close = scored.find((row) => titlesClose(raw, row.summary));
  if (close && question.wiki_hints.length > 0) {
    const summary = await pageSummary(close.summary);
    if (
      summary &&
      hintsMatch(
        `${summary.title} ${summary.description} ${summary.extract}`,
        question.wiki_hints,
      )
    ) {
      return {
        valid: true,
        reason: "Matched Wikipedia.",
        canonicalName: summary.title,
        wikipediaTitle: summary.title,
      };
    }
  }

  return {
    valid: false,
    reason: `Not a ${question.category}.`,
    canonicalName: null,
    wikipediaTitle: null,
  };
}

async function judgeWithModel(
  question: JudgeQuestion,
  raw: string,
): Promise<JudgeResult | null> {
  const key = process.env.OPENAI_API_KEY?.trim();
  if (!key) return null;
  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini",
        temperature: 0,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              "You judge trivia fill-in-the-blank answers. Decide if the answer is a real, on-topic entity for the given category, and map it to a canonical English Wikipedia article title. Never estimate rarity, popularity, or points. If two entities are plausible, set needsConfirm true and list candidates. Reply JSON: {valid, reason, canonicalName, wikipediaTitle, needsConfirm, candidates:[{name,wikipediaTitle}]}",
          },
          {
            role: "user",
            content: JSON.stringify({
              prompt: question.prompt,
              category: question.category,
              answer: raw,
            }),
          },
        ],
      }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const parsed = JSON.parse(data.choices?.[0]?.message?.content ?? "{}") as {
      valid?: boolean;
      reason?: string;
      canonicalName?: string | null;
      wikipediaTitle?: string | null;
      needsConfirm?: boolean;
      candidates?: JudgeCandidate[];
    };
    if (parsed.needsConfirm && parsed.candidates?.length) {
      return {
        valid: false,
        reason: parsed.reason ?? "Did you mean one of these?",
        canonicalName: null,
        wikipediaTitle: null,
        needsConfirm: true,
        candidates: parsed.candidates,
      };
    }
    return {
      valid: Boolean(parsed.valid),
      reason: parsed.reason ?? (parsed.valid ? "Matched." : `Not a ${question.category}.`),
      canonicalName: parsed.canonicalName ?? null,
      wikipediaTitle: parsed.wikipediaTitle ?? null,
    };
  } catch {
    return null;
  }
}
