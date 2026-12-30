import Link from "next/link";
import type { CalendarDay } from "@/lib/types";
import { monthTitle } from "@/lib/dates";

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];

export function HistoryCalendar({
  months,
}: {
  months: { year: number; month: number; days: CalendarDay[] }[];
}) {
  return (
    <div className="flex flex-col gap-8">
      {months.map((block) => (
        <section key={`${block.year}-${block.month}`}>
          <h2 className="mb-3 font-[family-name:var(--font-display)] text-2xl text-moss">
            {monthTitle(block.year, block.month)}
          </h2>
          <div className="grid grid-cols-7 gap-1 text-center text-[11px] text-weed">
            {WEEKDAYS.map((day, index) => (
              <div key={`${day}-${index}`}>{day}</div>
            ))}
            {block.days.map((day, index) => (
              <DayCell key={`${day.date}-${index}`} day={day} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function DayCell({ day }: { day: CalendarDay }) {
  if (!day.date) {
    return <div className="h-11" />;
  }
  if (day.status === "empty") {
    const number = Number(day.date.slice(-2));
    return (
      <div className="flex h-11 items-center justify-center text-xs text-weed/40">
        {number}
      </div>
    );
  }
  const number = Number(day.date.slice(-2));
  const playable = day.status === "missed" || day.status === "today" || day.status === "played";
  const className =
    day.status === "played"
      ? "bg-leaf text-cream"
      : day.status === "today"
        ? "bg-gold text-ink"
        : day.status === "missed"
          ? "bg-white text-weed"
          : "bg-transparent text-weed/50";
  const inner = (
    <div
      className={`flex h-11 flex-col items-center justify-center rounded-2xl text-xs ${className}`}
    >
      <span>{number}</span>
      {day.points != null ? <span className="text-[10px]">{day.points}</span> : null}
    </div>
  );
  if (!playable) return inner;
  return <Link href={`/day/${day.date}`}>{inner}</Link>;
}
