"use server";

import { requireUser } from "@/lib/auth";
import { closestCorrection, lockAnswer } from "@/lib/play";
import type { LockedDraft, PublicRecap } from "@/lib/types";

export type LockState =
  | { ok: true; draft: LockedDraft; recap: PublicRecap | null }
  | { ok: false; error: string }
  | { ok: false; correction: string };

export async function lockAnswerAction(
  date: string,
  position: number,
  text: string,
  skipCorrection = false,
): Promise<LockState> {
  const user = await requireUser();
  return lockAnswer({ user, date, position, text, skipCorrection });
}

export async function closestCorrectionAction(
  date: string,
  position: number,
  query: string,
): Promise<string | null> {
  const user = await requireUser();
  return closestCorrection({
    userId: user.id,
    date,
    position,
    query,
  });
}
