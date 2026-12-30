import { Suspense } from "react";
import { connection } from "next/server";
import { AppFrame, ShellSkeleton } from "@/components/AppFrame";
import { HistoryCalendar } from "@/components/HistoryCalendar";
import { requireUser } from "@/lib/auth";
import { todayET } from "@/lib/dates";
import { calendarForUser, liveStreak } from "@/lib/play";

export const instant = false;

export default function HistoryPage() {
  return (
    <Suspense fallback={<ShellSkeleton />}>
      <HistoryInner />
    </Suspense>
  );
}

async function HistoryInner() {
  await connection();
  const user = await requireUser();
  const today = todayET();
  const { months } = await calendarForUser(user.id, today);
  return (
    <AppFrame signedIn streak={liveStreak(user, today)}>
      <h1 className="mb-2 font-[family-name:var(--font-display)] text-3xl text-moss">
        History
      </h1>
      <p className="mb-6 text-sm text-weed">
        Missed days stay playable for fun. They never restore a streak. Days
        lock at midnight America/New_York.
      </p>
      <HistoryCalendar months={months} />
    </AppFrame>
  );
}
