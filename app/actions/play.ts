"use server";

import { requireUser } from "@/lib/auth";
import { submitPlay } from "@/lib/play";
import type { ConfirmNeed, SubmissionRecap } from "@/lib/types";

export type PlayActionState =
  | { ok: true; recap: SubmissionRecap }
  | { ok: false; error: string }
  | { ok: false; confirm: ConfirmNeed[] }
  | null;

export async function submitPlayAction(
  date: string,
  answers: string[],
  lockedTitles: (string | null)[],
): Promise<PlayActionState> {
  const user = await requireUser();
  return submitPlay({ user, date, answers, lockedTitles });
}
