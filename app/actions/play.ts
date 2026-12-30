"use server";

import { requireUser } from "@/lib/auth";
import { lockAnswer, suggestAnswers } from "@/lib/play";
import type { LockedDraft, PublicRecap } from "@/lib/types";

export type LockState =
  | { ok: true; draft: LockedDraft; recap: PublicRecap | null }
  | { ok: false; error: string }
  | { ok: false; confirm: { name: string }[] };

export async function lockAnswerAction(
  date: string,
  position: number,
  text: string,
): Promise<LockState> {
  const user = await requireUser();
  return lockAnswer({ user, date, position, text });
}

export async function suggestAnswersAction(
  date: string,
  position: number,
  query: string,
): Promise<string[]> {
  const user = await requireUser();
  return suggestAnswers({
    userId: user.id,
    date,
    position,
    query,
  });
}
