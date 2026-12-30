import { Suspense } from "react";
import Link from "next/link";
import { AppFrame } from "@/components/AppFrame";
import { AuthForm } from "@/components/AuthForm";

export const instant = false;

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>;
}) {
  return (
    <AppFrame>
      <Suspense>
        <LoginInner searchParams={searchParams} />
      </Suspense>
    </AppFrame>
  );
}

async function LoginInner({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>;
}) {
  const { mode } = await searchParams;
  const signup = mode === "signup";
  return (
    <div className="rounded-3xl bg-card p-5">
      <h1 className="font-[family-name:var(--font-display)] text-3xl text-moss">
        {signup ? "Create account" : "Sign in"}
      </h1>
      <p className="mt-2 mb-5 text-sm text-weed">
        Email and password. No Clerk keys required. Streaks and history stay
        with your account.
      </p>
      <AuthForm mode={signup ? "signup" : "login"} />
      <p className="mt-4 text-sm text-leaf">
        {signup ? (
          <Link href="/login">Already have an account? Sign in</Link>
        ) : (
          <Link href="/login?mode=signup">New here? Create an account</Link>
        )}
      </p>
      <p className="mt-4 text-xs text-weed">
        Demo: demo@clover.local / cloverleaf
      </p>
    </div>
  );
}
