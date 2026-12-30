import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { AppFrame, ShellSkeleton } from "@/components/AppFrame";
import { PlayForm } from "@/components/PlayForm";
import { RecapView } from "@/components/RecapView";
import { requireUser } from "@/lib/auth";
import { compareIso, formatPretty, todayET } from "@/lib/dates";
import { getPuzzleByDate, getSubmission, liveStreak } from "@/lib/play";

export const instant = false;
export const maxDuration = 60;

export default function DayPage({
  params,
}: {
  params: Promise<{ date: string }>;
}) {
  return (
    <Suspense fallback={<ShellSkeleton />}>
      <DayInner params={params} />
    </Suspense>
  );
}

async function DayInner({
  params,
}: {
  params: Promise<{ date: string }>;
}) {
  await connection();
  const { date } = await params;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) notFound();
  const user = await requireUser();
  const today = todayET();
  if (compareIso(date, today) > 0) notFound();
  const puzzle = await getPuzzleByDate(date);
  if (!puzzle) notFound();
  const recap = await getSubmission(user.id, puzzle.id);
  const streak = liveStreak(user, today);

  return (
    <AppFrame signedIn streak={streak}>
      <p className="mb-4 text-sm text-leaf">{formatPretty(date)} · Eastern</p>
      {recap ? (
        <RecapView recap={recap} liveStreak={streak} />
      ) : (
        <PlayForm
          date={date}
          questions={puzzle.questions}
          catchUp={date !== today}
        />
      )}
    </AppFrame>
  );
}
