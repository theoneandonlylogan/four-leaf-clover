"use client";

import { useActionState } from "react";
import { loginAction, signupAction } from "@/app/actions/auth";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const action = mode === "login" ? loginAction : signupAction;
  const [state, formAction, pending] = useActionState(action, null);

  return (
    <form action={formAction} className="flex flex-col gap-3">
      {mode === "signup" ? (
        <label className="grid gap-1 text-sm">
          Display name
          <input
            name="name"
            autoComplete="nickname"
            className="rounded-2xl border border-moss/15 bg-white px-4 py-3"
            placeholder="Lucky"
          />
        </label>
      ) : null}
      <label className="grid gap-1 text-sm">
        Email
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          className="rounded-2xl border border-moss/15 bg-white px-4 py-3"
          placeholder="you@example.com"
        />
      </label>
      <label className="grid gap-1 text-sm">
        Password
        <input
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          className="rounded-2xl border border-moss/15 bg-white px-4 py-3"
          placeholder="at least 8 characters"
        />
      </label>
      {state?.error ? (
        <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-800">
          {state.error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="mt-2 rounded-full bg-moss px-5 py-3 font-medium text-cream disabled:opacity-60"
      >
        {pending ? "Working…" : mode === "login" ? "Sign in" : "Create account"}
      </button>
    </form>
  );
}
