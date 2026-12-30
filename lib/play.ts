import { sql } from "./db";
import { addDays, compareIso, todayET, yesterdayET } from "./dates";
import { judgeAnswer, type JudgeResult } from "./judge";
import { normalizeAnswer } from "./normalize";
import { getOrFetchEntity } from "./pageviews";
import { scoreAnswer, type CloverLabel } from "./scoring";
import type { User } from "./auth";
import { closestForQuestion } from "./suggest";
import type {
  AnswerRecap,
  CalendarDay,
  ConfirmNeed,
  LockedDraft,
  PublicQuestion,
  PublicRecap,
  PuzzleBundle,
  PuzzleQuestion,
  SubmissionRecap,
} from "./types";

export type {
  AnswerRecap,
  CalendarDay,
  ConfirmNeed,
  LockedDraft,
  PublicQuestion,
  PublicRecap,
  PuzzleBundle,
  PuzzleQuestion,
  SubmissionRecap,
};

type PuzzleRow = { id: string; puzzle_date: string };
type QuestionRow = {
  id: string;
  position: number;
  prompt: string;
  category: string;
  list_id: string | null;
  closed: boolean | string;
  wiki_hints: string;
  synonyms: string;
};
type SubmissionRow = {
  id: string;
  puzzle_date: string;
  total_points: number;
  streak_at_submit: number;
  counts_for_streak: boolean | string;
  share_id: string;
};
type AnswerRow = {
  question_id: string;
  position: number;
  raw_text: string;
  valid: boolean | string;
  invalid_reason: string | null;
  canonical_name: string | null;
  wikipedia_title: string | null;
  frequency: string | number | null;
  points: number;
  clover_label: CloverLabel;
  prompt: string;
  category: string;
};

function asBool(value: boolean | string): boolean {
  return value === true || value === "t" || value === "true";
}

function mapQuestion(row: QuestionRow): PuzzleQuestion {
  return {
    id: row.id,
    position: row.position,
    prompt: row.prompt,
    category: row.category,
    list_id: row.list_id,
    closed: asBool(row.closed),
    wiki_hints: JSON.parse(row.wiki_hints || "[]") as string[],
    synonyms: JSON.parse(row.synonyms || "{}") as Record<string, string>,
  };
}

export async function getPuzzleByDate(date: string): Promise<PuzzleBundle | null> {
  const puzzle = (
    await sql<PuzzleRow>(
      "select id, puzzle_date::text as puzzle_date from puzzles where puzzle_date = $1",
      [date],
    )
  )[0];
  if (!puzzle) return null;
  const questions = await sql<QuestionRow>(
    `select id, position, prompt, category, list_id, closed, wiki_hints, synonyms
     from questions where puzzle_id = $1 order by position`,
    [puzzle.id],
  );
  return {
    id: puzzle.id,
    date: puzzle.puzzle_date.slice(0, 10),
    questions: questions.map(mapQuestion),
  };
}

export async function getSubmission(
  userId: string,
  puzzleId: string,
): Promise<SubmissionRecap | null> {
  const sub = (
    await sql<SubmissionRow>(
      `select id, puzzle_date::text as puzzle_date, total_points, streak_at_submit,
              counts_for_streak, share_id
       from submissions where user_id = $1 and puzzle_id = $2`,
      [userId, puzzleId],
    )
  )[0];
  if (!sub) return null;
  const answers = await sql<AnswerRow>(
    `select a.question_id, a.position, a.raw_text, a.valid, a.invalid_reason,
            a.canonical_name, a.wikipedia_title, a.frequency, a.points, a.clover_label,
            q.prompt, q.category
     from answers a
     join questions q on q.id = a.question_id
     where a.submission_id = $1
     order by a.position`,
    [sub.id],
  );
  return {
    id: sub.id,
    date: sub.puzzle_date.slice(0, 10),
    totalPoints: sub.total_points,
    streakAtSubmit: sub.streak_at_submit,
    countsForStreak: asBool(sub.counts_for_streak),
    shareId: sub.share_id,
    answers: answers.map((row) => ({
      questionId: row.question_id,
      position: row.position,
      prompt: row.prompt,
      category: row.category,
      rawText: row.raw_text,
      valid: asBool(row.valid),
      invalidReason: row.invalid_reason,
      canonicalName: row.canonical_name,
      wikipediaTitle: row.wikipedia_title,
      frequency: row.frequency == null ? null : Number(row.frequency),
      points: row.points,
      cloverLabel: row.clover_label,
    })),
  };
}

export async function getShare(shareId: string): Promise<SubmissionRecap | null> {
  const sub = (
    await sql<SubmissionRow & { user_id: string; puzzle_id: string }>(
      `select id, puzzle_date::text as puzzle_date, total_points, streak_at_submit,
              counts_for_streak, share_id, user_id, puzzle_id
       from submissions where share_id = $1`,
      [shareId],
    )
  )[0];
  if (!sub) return null;
  return getSubmission(sub.user_id, sub.puzzle_id);
}

export function liveStreak(user: User, today: string): number {
  if (!user.lastStreakDate) return 0;
  if (user.lastStreakDate === today || user.lastStreakDate === addDays(today, -1)) {
    return user.streak;
  }
  return 0;
}

export async function submitPlay(input: {
  user: User;
  date: string;
  answers: string[];
  lockedTitles?: (string | null)[];
}): Promise<
  | { ok: true; recap: SubmissionRecap }
  | { ok: false; error: string }
  | { ok: false; confirm: ConfirmNeed[] }
> {
  const today = todayET();
  if (compareIso(input.date, today) > 0) {
    return { ok: false, error: "That day is not open yet." };
  }
  const puzzle = await getPuzzleByDate(input.date);
  if (!puzzle) return { ok: false, error: "No puzzle for that date." };

  const existing = await getSubmission(input.user.id, puzzle.id);
  if (existing) return { ok: true, recap: existing };

  if (input.answers.length !== 4) {
    return { ok: false, error: "Submit all four answers together." };
  }

  const judged: { question: PuzzleQuestion; raw: string; result: JudgeResult }[] =
    [];
  const confirm: ConfirmNeed[] = [];
  for (const [index, question] of puzzle.questions.entries()) {
    const locked = input.lockedTitles?.[index] ?? undefined;
    const result = await judgeAnswer(question, input.answers[index] ?? "", locked);
    judged.push({ question, raw: input.answers[index] ?? "", result });
    if (result.needsConfirm && result.candidates?.length) {
      confirm.push({
        position: question.position,
        prompt: question.prompt,
        candidates: result.candidates,
      });
    }
  }
  if (confirm.length) return { ok: false, confirm };

  const scoredAnswers: (AnswerRecap & {
    entityId: string | null;
    source: string | null;
  })[] = [];
  for (const item of judged) {
    let frequency: number | null = null;
    let entityId: string | null = null;
    let canonical = item.result.canonicalName;
    let title = item.result.wikipediaTitle;
    if (item.result.valid && title) {
      const entity = await getOrFetchEntity({
        wikipediaTitle: title,
        canonicalName: canonical ?? title,
        category: item.question.category,
      });
      entityId = entity.id;
      frequency = entity.frequency;
      canonical = entity.canonical_name;
      title = entity.wikipedia_title;
    }
    const scored = scoreAnswer(item.result.valid, frequency);
    scoredAnswers.push({
      questionId: item.question.id,
      position: item.question.position,
      prompt: item.question.prompt,
      category: item.question.category,
      rawText: item.raw,
      valid: item.result.valid,
      invalidReason: item.result.valid ? null : item.result.reason,
      canonicalName: canonical,
      wikipediaTitle: title,
      frequency,
      points: scored.points,
      cloverLabel: scored.clover,
      entityId,
      source: frequency == null ? null : "wikimedia.pageviews.monthly",
    });
  }

  const total = scoredAnswers.reduce((sum, answer) => sum + answer.points, 0);
  const countsForStreak = input.date === today;
  let streakAtSubmit = liveStreak(input.user, today);
  if (countsForStreak) {
    if (input.user.lastStreakDate === yesterdayET()) {
      streakAtSubmit = input.user.streak + 1;
    } else if (input.user.lastStreakDate === today) {
      streakAtSubmit = input.user.streak;
    } else {
      streakAtSubmit = 1;
    }
    await sql(
      "update users set streak = $2, last_streak_date = $3 where id = $1",
      [input.user.id, streakAtSubmit, today],
    );
  }

  const submissionId = crypto.randomUUID();
  const shareId = crypto.randomUUID().replace(/-/g, "").slice(0, 12);
  await sql(
    `insert into submissions
      (id, user_id, puzzle_id, puzzle_date, total_points, streak_at_submit, counts_for_streak, share_id)
     values ($1,$2,$3,$4,$5,$6,$7,$8)`,
    [
      submissionId,
      input.user.id,
      puzzle.id,
      input.date,
      total,
      streakAtSubmit,
      countsForStreak,
      shareId,
    ],
  );

  for (const answer of scoredAnswers) {
    await sql(
      `insert into answers
        (id, submission_id, question_id, position, raw_text, normalized_text, valid,
         invalid_reason, canonical_name, wikipedia_title, entity_id, frequency,
         frequency_source, points, clover_label)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)`,
      [
        crypto.randomUUID(),
        submissionId,
        answer.questionId,
        answer.position,
        answer.rawText,
        normalizeAnswer(answer.rawText),
        answer.valid,
        answer.invalidReason,
        answer.canonicalName,
        answer.wikipediaTitle,
        answer.entityId,
        answer.frequency,
        answer.source,
        answer.points,
        answer.cloverLabel,
      ],
    );
  }

  const recap = await getSubmission(input.user.id, puzzle.id);
  if (!recap) return { ok: false, error: "Saved, but recap failed to load." };
  return { ok: true, recap };
}

export async function calendarForUser(
  userId: string,
  today: string,
): Promise<{ months: { year: number; month: number; days: CalendarDay[] }[] }> {
  const puzzles = await sql<PuzzleRow>(
    "select id, puzzle_date::text as puzzle_date from puzzles order by puzzle_date",
  );
  const subs = await sql<{ puzzle_date: string; total_points: number }>(
    `select puzzle_date::text as puzzle_date, total_points
     from submissions where user_id = $1`,
    [userId],
  );
  const byDate = new Map(
    subs.map((row) => [row.puzzle_date.slice(0, 10), row.total_points]),
  );
  const puzzleDates = new Set(puzzles.map((row) => row.puzzle_date.slice(0, 10)));
  const first = puzzles[0]?.puzzle_date.slice(0, 10);
  const last = puzzles[puzzles.length - 1]?.puzzle_date.slice(0, 10);
  if (!first || !last) return { months: [] };

  const months: { year: number; month: number; days: CalendarDay[] }[] = [];
  let cursor = first.slice(0, 7);
  const endMonth = last.slice(0, 7);
  while (cursor <= endMonth) {
    const [year, month] = cursor.split("-").map(Number);
    const start = new Date(Date.UTC(year, month - 1, 1));
    const days: CalendarDay[] = [];
    const pad = start.getUTCDay();
    for (let i = 0; i < pad; i++) {
      days.push({ date: "", status: "empty", points: null });
    }
    const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
    for (let day = 1; day <= lastDay; day++) {
      const date = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      if (!puzzleDates.has(date)) {
        days.push({ date, status: "empty", points: null });
        continue;
      }
      if (date === today) {
        days.push({
          date,
          status: "today",
          points: byDate.get(date) ?? null,
        });
      } else if (compareIso(date, today) > 0) {
        days.push({ date, status: "upcoming", points: null });
      } else if (byDate.has(date)) {
        days.push({ date, status: "played", points: byDate.get(date)! });
      } else {
        days.push({ date, status: "missed", points: null });
      }
    }
    months.push({ year, month, days });
    const next = month === 12 ? `${year + 1}-01` : `${year}-${String(month + 1).padStart(2, "0")}`;
    cursor = next;
  }
  return { months };
}

export async function earliestPuzzleDate(): Promise<string | null> {
  const row = (
    await sql<PuzzleRow>(
      "select id, puzzle_date::text as puzzle_date from puzzles order by puzzle_date limit 1",
    )
  )[0];
  return row ? row.puzzle_date.slice(0, 10) : null;
}

export function toPublicRecap(recap: SubmissionRecap): PublicRecap {
  return {
    date: recap.date,
    totalPoints: recap.totalPoints,
    streakAtSubmit: recap.streakAtSubmit,
    countsForStreak: recap.countsForStreak,
    shareId: recap.shareId,
    answers: recap.answers.map((answer) => ({
      questionId: answer.questionId,
      position: answer.position,
      prompt: answer.prompt,
      category: answer.category,
      points: answer.points,
      cloverLabel: answer.cloverLabel,
    })),
  };
}

function toPublicQuestion(question: PuzzleQuestion): PublicQuestion {
  return {
    id: question.id,
    position: question.position,
    prompt: question.prompt,
    category: question.category,
  };
}

type DraftRow = {
  question_id: string;
  position: number;
  points: number;
  clover_label: CloverLabel;
};

export async function getPlayState(
  userId: string,
  date: string,
): Promise<{
  questions: PublicQuestion[];
  drafts: LockedDraft[];
  recap: PublicRecap | null;
} | null> {
  const puzzle = await getPuzzleByDate(date);
  if (!puzzle) return null;
  const recap = await getSubmission(userId, puzzle.id);
  if (recap) {
    return {
      questions: puzzle.questions.map(toPublicQuestion),
      drafts: [],
      recap: toPublicRecap(recap),
    };
  }
  const drafts = await sql<DraftRow>(
    `select question_id, position, points, clover_label
     from play_drafts
     where user_id = $1 and puzzle_id = $2
     order by position`,
    [userId, puzzle.id],
  );
  return {
    questions: puzzle.questions.map(toPublicQuestion),
    drafts: drafts.map((row) => ({
      questionId: row.question_id,
      position: row.position,
      points: row.points,
      cloverLabel: row.clover_label,
    })),
    recap: null,
  };
}

export async function closestCorrection(input: {
  userId: string;
  date: string;
  position: number;
  query: string;
}): Promise<string | null> {
  const puzzle = await getPuzzleByDate(input.date);
  if (!puzzle) return null;
  const question = puzzle.questions.find((item) => item.position === input.position);
  if (!question) return null;
  const existing = await getSubmission(input.userId, puzzle.id);
  if (existing) return null;
  return closestForQuestion(question, input.query);
}

export async function lockAnswer(input: {
  user: User;
  date: string;
  position: number;
  text: string;
  lockedTitle?: string;
  skipCorrection?: boolean;
}): Promise<
  | { ok: true; draft: LockedDraft; recap: PublicRecap | null }
  | { ok: false; error: string }
  | { ok: false; correction: string }
> {
  const today = todayET();
  if (compareIso(input.date, today) > 0) {
    return { ok: false, error: "That day is not open yet." };
  }
  const puzzle = await getPuzzleByDate(input.date);
  if (!puzzle) return { ok: false, error: "No puzzle for that date." };

  const finished = await getSubmission(input.user.id, puzzle.id);
  if (finished) {
    const last = finished.answers[finished.answers.length - 1];
    return {
      ok: true,
      draft: {
        questionId: last.questionId,
        position: last.position,
        points: last.points,
        cloverLabel: last.cloverLabel,
      },
      recap: toPublicRecap(finished),
    };
  }

  const question = puzzle.questions.find((item) => item.position === input.position);
  if (!question) return { ok: false, error: "No such question." };

  const drafts = await sql<DraftRow>(
    `select question_id, position, points, clover_label
     from play_drafts
     where user_id = $1 and puzzle_id = $2
     order by position`,
    [input.user.id, puzzle.id],
  );
  const already = drafts.find((row) => row.position === input.position);
  if (already) {
    return {
      ok: true,
      draft: {
        questionId: already.question_id,
        position: already.position,
        points: already.points,
        cloverLabel: already.clover_label,
      },
      recap: null,
    };
  }
  const expected = drafts.length + 1;
  if (input.position !== expected) {
    return { ok: false, error: "Lock the previous question first." };
  }

  let result = await judgeAnswer(question, input.text, input.lockedTitle);
  if (result.needsConfirm && result.candidates?.length) {
    const picked = result.candidates.find(
      (candidate) =>
        normalizeAnswer(candidate.name) === normalizeAnswer(input.text) ||
        normalizeAnswer(candidate.wikipediaTitle) ===
          normalizeAnswer(input.lockedTitle ?? ""),
    );
    if (picked) {
      result = await judgeAnswer(question, input.text, picked.wikipediaTitle);
    }
  }
  if (!result.valid && !input.skipCorrection && !input.lockedTitle) {
    const correction = closestForQuestion(question, input.text);
    if (correction) {
      return { ok: false, correction };
    }
  }

  let frequency: number | null = null;
  let entityId: string | null = null;
  let canonical = result.canonicalName;
  let title = result.wikipediaTitle;
  if (result.valid && title) {
    const entity = await getOrFetchEntity({
      wikipediaTitle: title,
      canonicalName: canonical ?? title,
      category: question.category,
    });
    entityId = entity.id;
    frequency = entity.frequency;
    canonical = entity.canonical_name;
    title = entity.wikipedia_title;
  }
  const scored = scoreAnswer(result.valid, frequency);
  await sql(
    `insert into play_drafts
      (user_id, puzzle_id, question_id, position, raw_text, normalized_text, valid,
       invalid_reason, canonical_name, wikipedia_title, entity_id, frequency,
       frequency_source, points, clover_label)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)`,
    [
      input.user.id,
      puzzle.id,
      question.id,
      question.position,
      input.text,
      normalizeAnswer(input.text),
      result.valid,
      result.valid ? null : result.reason,
      canonical,
      title,
      entityId,
      frequency,
      frequency == null ? null : "wikimedia.pageviews.monthly",
      scored.points,
      scored.clover,
    ],
  );

  const draft: LockedDraft = {
    questionId: question.id,
    position: question.position,
    points: scored.points,
    cloverLabel: scored.clover,
  };

  if (drafts.length + 1 < 4) {
    return { ok: true, draft, recap: null };
  }
  const recap = await finalizeDrafts(input.user, puzzle, today);
  return { ok: true, draft, recap };
}

async function finalizeDrafts(
  user: User,
  puzzle: PuzzleBundle,
  today: string,
): Promise<PublicRecap | null> {
  const rows = await sql<{
    question_id: string;
    position: number;
    raw_text: string;
    normalized_text: string;
    valid: boolean | string;
    invalid_reason: string | null;
    canonical_name: string | null;
    wikipedia_title: string | null;
    entity_id: string | null;
    frequency: string | number | null;
    frequency_source: string | null;
    points: number;
    clover_label: CloverLabel;
  }>(
    `select * from play_drafts
     where user_id = $1 and puzzle_id = $2
     order by position`,
    [user.id, puzzle.id],
  );
  if (rows.length !== 4) return null;

  const total = rows.reduce((sum, row) => sum + row.points, 0);
  const countsForStreak = puzzle.date === today;
  let streakAtSubmit = liveStreak(user, today);
  if (countsForStreak) {
    if (user.lastStreakDate === yesterdayET()) {
      streakAtSubmit = user.streak + 1;
    } else if (user.lastStreakDate === today) {
      streakAtSubmit = user.streak;
    } else {
      streakAtSubmit = 1;
    }
    await sql(
      "update users set streak = $2, last_streak_date = $3 where id = $1",
      [user.id, streakAtSubmit, today],
    );
  }

  const submissionId = crypto.randomUUID();
  const shareId = crypto.randomUUID().replace(/-/g, "").slice(0, 12);
  await sql(
    `insert into submissions
      (id, user_id, puzzle_id, puzzle_date, total_points, streak_at_submit, counts_for_streak, share_id)
     values ($1,$2,$3,$4,$5,$6,$7,$8)`,
    [
      submissionId,
      user.id,
      puzzle.id,
      puzzle.date,
      total,
      streakAtSubmit,
      countsForStreak,
      shareId,
    ],
  );
  for (const row of rows) {
    await sql(
      `insert into answers
        (id, submission_id, question_id, position, raw_text, normalized_text, valid,
         invalid_reason, canonical_name, wikipedia_title, entity_id, frequency,
         frequency_source, points, clover_label)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)`,
      [
        crypto.randomUUID(),
        submissionId,
        row.question_id,
        row.position,
        row.raw_text,
        row.normalized_text,
        asBool(row.valid),
        row.invalid_reason,
        row.canonical_name,
        row.wikipedia_title,
        row.entity_id,
        row.frequency,
        row.frequency_source,
        row.points,
        row.clover_label,
      ],
    );
  }
  await sql("delete from play_drafts where user_id = $1 and puzzle_id = $2", [
    user.id,
    puzzle.id,
  ]);
  const recap = await getSubmission(user.id, puzzle.id);
  return recap ? toPublicRecap(recap) : null;
}
