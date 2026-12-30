"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { lockAnswerAction, suggestAnswersAction } from "@/app/actions/play";
import { CloverMark } from "./CloverMark";
import type { LockedDraft, PublicQuestion } from "@/lib/types";

export function PlayForm({
  date,
  questions,
  initialDrafts,
  catchUp,
}: {
  date: string;
  questions: PublicQuestion[];
  initialDrafts: LockedDraft[];
  catchUp: boolean;
}) {
  const router = useRouter();
  const [drafts, setDrafts] = useState(initialDrafts);
  const [text, setText] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [confirm, setConfirm] = useState<string[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [justLocked, setJustLocked] = useState<LockedDraft | null>(null);
  const [pending, startTransition] = useTransition();
  const suggestSeq = useRef(0);

  const current = questions[drafts.length];
  const done = drafts.length >= 4;

  useEffect(() => {
    if (!current || justLocked) {
      setSuggestions([]);
      return;
    }
    const query = text.trim();
    if (query.length < 2) {
      setSuggestions([]);
      return;
    }
    const seq = ++suggestSeq.current;
    const timer = setTimeout(() => {
      void suggestAnswersAction(date, current.position, query).then((names) => {
        if (seq === suggestSeq.current) setSuggestions(names);
      });
    }, 160);
    return () => clearTimeout(timer);
  }, [text, current, date, justLocked]);

  function lock(answer = text) {
    if (!current || pending) return;
    setError(null);
    startTransition(async () => {
      const result = await lockAnswerAction(date, current.position, answer);
      if (result.ok) {
        setConfirm(null);
        setSuggestions([]);
        setText("");
        setJustLocked(result.draft);
        setDrafts((prev) =>
          prev.some((row) => row.position === result.draft.position)
            ? prev
            : [...prev, result.draft],
        );
        return;
      }
      if ("confirm" in result && result.confirm) {
        setConfirm(result.confirm.map((item) => item.name));
        return;
      }
      if ("error" in result) setError(result.error);
    });
  }

  function continueNext() {
    setJustLocked(null);
    setConfirm(null);
    setText("");
    if (drafts.length >= 4) router.refresh();
  }

  return (
    <div className="flex flex-col gap-4">
      {catchUp ? (
        <p className="rounded-2xl bg-gold/20 px-4 py-3 text-sm text-moss">
          Catch-up day — you can still play for fun, but it will not count toward
          your streak.
        </p>
      ) : null}

      <ol className="grid grid-cols-4 gap-2">
        {questions.map((question, index) => {
          const draft = drafts.find((row) => row.position === question.position);
          const active = !justLocked && current?.id === question.id;
          return (
            <li
              key={question.id}
              className={`flex flex-col items-center rounded-2xl px-1 py-2 ${
                active ? "bg-gold/30" : "bg-card"
              }`}
            >
              {draft ? (
                <CloverMark label={draft.cloverLabel} size={28} />
              ) : (
                <span className="grid h-7 w-7 place-items-center text-sm text-weed">
                  {index + 1}
                </span>
              )}
              {draft ? (
                <span className="text-[10px] text-moss">{draft.points}</span>
              ) : (
                <span className="text-[10px] text-weed">
                  {active ? "now" : ""}
                </span>
              )}
            </li>
          );
        })}
      </ol>

      {justLocked ? (
        <section className="rounded-3xl bg-card p-5 text-center">
          <CloverMark label={justLocked.cloverLabel} size={72} />
          <p className="mt-2 font-[family-name:var(--font-display)] text-3xl text-moss">
            {justLocked.cloverLabel}
          </p>
          <p className="text-lg text-leaf">{justLocked.points} pts</p>
          <button
            type="button"
            onClick={continueNext}
            className="mt-5 w-full rounded-full bg-moss px-5 py-3.5 text-cream"
          >
            {drafts.length >= 4 ? "See recap" : "Next question"}
          </button>
        </section>
      ) : current && !done ? (
        <section className="rounded-3xl bg-card p-4 shadow-[0_8px_30px_rgba(20,56,40,0.06)]">
          <p className="text-[11px] tracking-[0.16em] text-leaf uppercase">
            {current.position} of 4 · {current.category}
          </p>
          <p className="mt-1 font-[family-name:var(--font-display)] text-xl leading-snug text-moss">
            {current.prompt}
          </p>
          <input
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              setConfirm(null);
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                lock();
              }
            }}
            className="mt-3 w-full rounded-2xl border border-moss/10 bg-white px-4 py-3"
            placeholder="Type an answer"
            autoCapitalize="words"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="done"
          />
          {suggestions.length ? (
            <ul className="mt-2 overflow-hidden rounded-2xl bg-white">
              {suggestions.map((name) => (
                <li key={name}>
                  <button
                    type="button"
                    className="w-full px-4 py-2.5 text-left text-sm text-moss hover:bg-cream"
                    onClick={() => {
                      setText(name);
                      setSuggestions([]);
                      lock(name);
                    }}
                  >
                    {name}
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          {confirm?.length ? (
            <div className="mt-3">
              <p className="text-sm font-medium text-moss">Did you mean…</p>
              <div className="mt-2 grid gap-2">
                {confirm.map((name) => (
                  <button
                    key={name}
                    type="button"
                    className="rounded-2xl bg-cream px-4 py-2 text-left text-sm"
                    onClick={() => lock(name)}
                  >
                    {name}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
          {error ? (
            <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-800">
              {error}
            </p>
          ) : null}
          <button
            type="button"
            onClick={() => lock()}
            disabled={pending || !text.trim()}
            className="mt-4 w-full rounded-full bg-moss px-5 py-3.5 text-cream disabled:opacity-60"
          >
            {pending ? "Locking…" : "Lock answer"}
          </button>
        </section>
      ) : (
        <p className="text-center text-sm text-leaf">Loading recap…</p>
      )}
    </div>
  );
}
