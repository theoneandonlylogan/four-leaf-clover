import type { SubmissionRecap } from "@/lib/types";
import { formatShort } from "@/lib/dates";
import { CloverMark } from "./CloverMark";

export function ShareCard({ recap }: { recap: SubmissionRecap }) {
  return (
    <div className="overflow-hidden rounded-3xl bg-moss p-5 text-cream">
      <p className="text-[11px] tracking-[0.2em] uppercase opacity-80">
        Four-Leaf Clover
      </p>
      <p className="mt-1 text-sm opacity-90">{formatShort(recap.date)}</p>
      <p className="mt-4 font-[family-name:var(--font-display)] text-5xl">
        {recap.totalPoints}
        <span className="ml-2 text-lg opacity-70">/ 400</span>
      </p>
      <p className="mt-1 text-sm">Streak {recap.streakAtSubmit}</p>
      <div className="mt-5 grid grid-cols-4 gap-2">
        {recap.answers.map((answer) => (
          <div
            key={answer.questionId}
            className="flex flex-col items-center rounded-2xl bg-white/10 px-1 py-3"
          >
            <CloverMark label={answer.cloverLabel} size={36} />
            <p className="mt-1 text-center text-[10px] leading-tight">
              {answer.cloverLabel}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
