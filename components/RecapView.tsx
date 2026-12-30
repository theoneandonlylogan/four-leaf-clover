"use client";

import Link from "next/link";
import { useState } from "react";
import type { SubmissionRecap } from "@/lib/types";
import { formatPretty } from "@/lib/dates";
import { CloverMark } from "./CloverMark";
import { SharePanel } from "./SharePanel";

export function RecapView({
  recap,
  liveStreak,
}: {
  recap: SubmissionRecap;
  liveStreak: number;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex flex-col gap-4">
      <section className="rounded-3xl bg-moss px-5 py-6 text-cream">
        <p className="text-xs tracking-[0.18em] uppercase opacity-80">
          {formatPretty(recap.date)}
        </p>
        <p className="mt-2 font-[family-name:var(--font-display)] text-5xl">
          {recap.totalPoints}
          <span className="ml-2 text-lg opacity-70">/ 400</span>
        </p>
        <p className="mt-2 text-sm">
          {recap.countsForStreak
            ? `Streak ${recap.streakAtSubmit}`
            : "Catch-up — no streak credit"}
          {recap.countsForStreak ? ` · live ${liveStreak}` : null}
        </p>
      </section>

      {recap.answers.map((answer) => (
        <article
          key={answer.questionId}
          className="rounded-3xl bg-card p-4 shadow-[0_8px_30px_rgba(20,56,40,0.06)]"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] tracking-[0.16em] text-leaf uppercase">
                {answer.position} · {answer.category}
              </p>
              <p className="mt-1 text-sm text-weed">{answer.prompt}</p>
            </div>
            <div className="text-right">
              <CloverMark label={answer.cloverLabel} size={40} muted={!answer.valid} />
              <p className="text-xs font-medium text-moss">{answer.cloverLabel}</p>
            </div>
          </div>
          <p className="mt-3 font-[family-name:var(--font-display)] text-2xl text-moss">
            {answer.points} pts
          </p>
          <p className="text-sm">
            You wrote <span className="font-medium">{answer.rawText || "—"}</span>
          </p>
          {answer.valid ? (
            <p className="text-sm text-leaf">
              Matched {answer.canonicalName}
              {answer.frequency != null
                ? ` · ${answer.frequency.toLocaleString()} monthly pageviews`
                : null}
            </p>
          ) : (
            <p className="text-sm text-red-800">
              Invalid: {answer.invalidReason ?? "not accepted"}
            </p>
          )}
        </article>
      ))}

      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-full bg-gold px-5 py-3 font-medium text-ink"
      >
        Share card
      </button>
      <Link href="/history" className="text-center text-sm text-leaf">
        Open history calendar
      </Link>
      {open ? (
        <SharePanel recap={recap} onClose={() => setOpen(false)} />
      ) : null}
    </div>
  );
}
