"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { submitPlayAction } from "@/app/actions/play";
import type { ConfirmNeed, PuzzleQuestion } from "@/lib/types";

export function PlayForm({
  date,
  questions,
  catchUp,
}: {
  date: string;
  questions: PuzzleQuestion[];
  catchUp: boolean;
}) {
  const router = useRouter();
  const [answers, setAnswers] = useState(["", "", "", ""]);
  const [locked, setLocked] = useState<(string | null)[]>([null, null, null, null]);
  const [confirm, setConfirm] = useState<ConfirmNeed[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function submit() {
    setError(null);
    startTransition(async () => {
      const result = await submitPlayAction(date, answers, locked);
      if (!result) return;
      if (result.ok) {
        router.refresh();
        return;
      }
      if ("confirm" in result && result.confirm) {
        setConfirm(result.confirm);
        return;
      }
      if ("error" in result && result.error) setError(result.error);
    });
  }

  return (
    <div className="flex flex-col gap-4">
      {catchUp ? (
        <p className="rounded-2xl bg-gold/20 px-4 py-3 text-sm text-moss">
          Catch-up day — you can still play for fun, but it will not count toward
          your streak.
        </p>
      ) : null}
      {questions.map((question, index) => (
        <label
          key={question.id}
          className="block rounded-3xl bg-card p-4 shadow-[0_8px_30px_rgba(20,56,40,0.06)]"
        >
          <p className="text-[11px] tracking-[0.16em] text-leaf uppercase">
            {question.position} · {question.category}
          </p>
          <p className="mt-1 font-[family-name:var(--font-display)] text-xl leading-snug text-moss">
            {question.prompt}
          </p>
          <input
            value={answers[index]}
            onChange={(event) => {
              const next = [...answers];
              next[index] = event.target.value;
              setAnswers(next);
            }}
            className="mt-3 w-full rounded-2xl border border-moss/10 bg-white px-4 py-3"
            placeholder="Type an answer"
            autoCapitalize="words"
            enterKeyHint="next"
          />
        </label>
      ))}

      {confirm?.length ? (
        <div className="rounded-3xl bg-white p-4">
          <p className="font-medium text-moss">Did you mean…</p>
          <p className="mb-3 text-sm text-weed">
            Pick the entity before we lock the score. We will not choose the
            rarer name for you.
          </p>
          {confirm.map((item) => (
            <fieldset key={item.position} className="mb-3 grid gap-2">
              <legend className="text-sm text-moss">{item.prompt}</legend>
              {item.candidates.map((candidate) => (
                <label
                  key={candidate.wikipediaTitle}
                  className="flex items-center gap-2 rounded-xl bg-cream px-3 py-2 text-sm"
                >
                  <input
                    type="radio"
                    name={`confirm-${item.position}`}
                    onChange={() => {
                      const next = [...locked];
                      next[item.position - 1] = candidate.wikipediaTitle;
                      setLocked(next);
                    }}
                  />
                  {candidate.name}
                </label>
              ))}
            </fieldset>
          ))}
        </div>
      ) : null}

      {error ? (
        <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-800">
          {error}
        </p>
      ) : null}

      <button
        type="button"
        onClick={submit}
        disabled={pending}
        className="sticky bottom-4 rounded-full bg-moss px-5 py-3.5 text-cream shadow-lg disabled:opacity-60"
      >
        {pending ? "Judging & looking up frequency…" : "Submit four answers"}
      </button>
    </div>
  );
}
