import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AppFrame, ShellSkeleton } from "@/components/AppFrame";
import { ShareCard } from "@/components/ShareCard";
import { getShare, toPublicRecap } from "@/lib/play";

export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ shareId: string }>;
}): Promise<Metadata> {
  await connection();
  const { shareId } = await params;
  const recap = await getShare(shareId);
  if (!recap) return { title: "Four-Leaf Clover" };
  return {
    title: `${recap.totalPoints}/400 · Four-Leaf Clover`,
    description: `Streak ${recap.streakAtSubmit}. Four clover labels, no spoilers.`,
  };
}

export default function SharePage({
  params,
}: {
  params: Promise<{ shareId: string }>;
}) {
  return (
    <Suspense fallback={<ShellSkeleton />}>
      <ShareInner params={params} />
    </Suspense>
  );
}

async function ShareInner({
  params,
}: {
  params: Promise<{ shareId: string }>;
}) {
  await connection();
  const { shareId } = await params;
  const recap = await getShare(shareId);
  if (!recap) notFound();
  const publicRecap = toPublicRecap(recap);

  return (
    <AppFrame>
      <ShareCard recap={publicRecap} />
      <p className="mt-4 text-center text-sm text-weed">
        Answers stay hidden. Play your own four blanks.
      </p>
      <Link
        href="/"
        className="mt-6 rounded-full bg-gold px-5 py-3.5 text-center font-medium text-ink"
      >
        Play today
      </Link>
    </AppFrame>
  );
}
