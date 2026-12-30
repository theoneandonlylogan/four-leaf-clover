import type { ReactNode } from "react";
import Link from "next/link";
import { logoutAction } from "@/app/actions/auth";
import { CloverMark } from "./CloverMark";

export function AppFrame({
  children,
  streak,
  signedIn,
}: {
  children: ReactNode;
  streak?: number;
  signedIn?: boolean;
}) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col px-4 pb-10 pt-4">
      <header className="mb-5 flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2">
          <CloverMark label="Four-leaf" size={32} />
          <div>
            <p className="font-[family-name:var(--font-display)] text-lg leading-none text-moss">
              Four-Leaf
            </p>
            <p className="text-[11px] tracking-[0.18em] text-leaf uppercase">
              Daily clover
            </p>
          </div>
        </Link>
        {signedIn ? (
          <div className="flex items-center gap-2">
            <Link
              href="/history"
              className="rounded-full bg-white/70 px-3 py-1.5 text-sm text-moss"
            >
              History
            </Link>
            <span className="rounded-full bg-moss px-3 py-1.5 text-sm text-cream">
              {streak ?? 0} streak
            </span>
            <form action={logoutAction}>
              <button className="text-sm text-weed" type="submit">
                Out
              </button>
            </form>
          </div>
        ) : null}
      </header>
      <main className="flex flex-1 flex-col">{children}</main>
    </div>
  );
}

export function ShellSkeleton() {
  return (
    <AppFrame>
      <div className="mt-16 flex flex-col items-center gap-3 text-leaf">
        <CloverMark label="Shamrock" size={64} />
        <p>Shuffling clovers…</p>
      </div>
    </AppFrame>
  );
}
