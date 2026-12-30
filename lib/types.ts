import type { CloverLabel } from "./scoring";

export type PuzzleQuestion = {
  id: string;
  position: number;
  prompt: string;
  category: string;
  list_id: string | null;
  closed: boolean;
  wiki_hints: string[];
  synonyms: Record<string, string>;
};

export type PuzzleBundle = {
  id: string;
  date: string;
  questions: PuzzleQuestion[];
};

export type PublicQuestion = {
  id: string;
  position: number;
  prompt: string;
  category: string;
};

export type AnswerRecap = {
  questionId: string;
  position: number;
  prompt: string;
  category: string;
  rawText: string;
  valid: boolean;
  invalidReason: string | null;
  canonicalName: string | null;
  wikipediaTitle: string | null;
  frequency: number | null;
  points: number;
  cloverLabel: CloverLabel;
};

export type PublicAnswer = {
  questionId: string;
  position: number;
  prompt: string;
  category: string;
  points: number;
  cloverLabel: CloverLabel;
};

export type SubmissionRecap = {
  id: string;
  date: string;
  totalPoints: number;
  streakAtSubmit: number;
  countsForStreak: boolean;
  shareId: string;
  answers: AnswerRecap[];
};

export type PublicRecap = {
  date: string;
  totalPoints: number;
  streakAtSubmit: number;
  countsForStreak: boolean;
  shareId: string;
  answers: PublicAnswer[];
};

export type LockedDraft = {
  questionId: string;
  position: number;
  points: number;
  cloverLabel: CloverLabel;
};

export type ConfirmNeed = {
  position: number;
  prompt: string;
  candidates: { name: string; wikipediaTitle: string }[];
};

export type CalendarDay = {
  date: string;
  status: "played" | "missed" | "today" | "upcoming" | "empty";
  points: number | null;
};
