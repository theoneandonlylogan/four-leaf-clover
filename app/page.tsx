import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { AppFrame, ShellSkeleton } from "@/components/AppFrame";
import { PlayForm } from "@/components/PlayForm";
import { RecapView } from "@/components/RecapView";
import { CloverMark } from "@/components/CloverMark";
import { getCurrentUser } from "@/lib/auth";
import { formatPretty, todayET } from "@/lib/dates";
import { getPuzzleByDate, getSubmission, liveStreak } from "@/lib/play";

export const instant = false;
export const maxDuration = 60;

export default function Page() {
  return (
    <Suspense fallback={<ShellSkeleton />}>
      <Home />
    </Suspense>
  );
}

async function Home() {
  await connection();
  const user = await getCurrentUser();
  if (!user) return <Landing />;

  const today = todayET();
  const puzzle = await getPuzzleByDate(today);
  const recap = puzzle ? await getSubmission(user.id, puzzle.id) : null;
  const streak = liveStreak(user, today);

  return (
    <AppFrame signedIn streak={streak}>
      <p className="mb-4 text-sm text-leaf">{formatPretty(today)} · Eastern</p>
      {!puzzle ? (
        <p className="rounded-3xl bg-card p-5">
          No puzzle is seeded for today yet.
        </p>
      ) : recap ? (
        <RecapView recap={recap} liveStreak={streak} />
      ) : (
        <PlayForm date={today} questions={puzzle.questions} catchUp={false} />
      )}
    </AppFrame>
  );
}

function Landing() {
  return (
    <AppFrame>
      <div className="mt-6 rounded-3xl bg-moss px-5 py-8 text-cream">
        <CloverMark label="Four-leaf" size={72} />
        <h1 className="mt-4 font-[family-name:var(--font-display)] text-4xl leading-tight">
          Four blanks. Rarer is better.
        </h1>
        <p className="mt-3 text-sm leading-6 text-cream/85">
          Each day, name four real things. A judge checks they count. Wikipedia
          pageviews decide how rare they are — never a model’s “this feels
          obscure.”
        </p>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-2xl bg-card p-4">
          <p className="font-medium text-moss">Four-leaf</p>
          <p className="text-weed">Rarest</p>
        </div>
        <div className="rounded-2xl bg-card p-4">
          <p className="font-medium text-moss">Weed</p>
          <p className="text-weed">Most common</p>
        </div>
      </div>
      <Link
        href="/login"
        className="mt-8 rounded-full bg-gold px-5 py-3.5 text-center font-medium text-ink"
      >
        Sign in to play
      </Link>
    </AppFrame>
  );
}
