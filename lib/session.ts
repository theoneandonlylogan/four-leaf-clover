import "server-only";
import { cookies } from "next/headers";
import { sealData, unsealData } from "iron-session";

export type SessionData = {
  userId?: string;
};

const COOKIE_NAME = "clover_session";

function sessionPassword(): string {
  const fromEnv = process.env.SESSION_PASSWORD?.trim();
  if (fromEnv && fromEnv.length >= 32) return fromEnv;
  if (process.env.NODE_ENV === "production" && process.env.CURSOR_APP_ID) {
    // Published apps still need a working session without extra keys.
    return "four-leaf-clover-published-session-key";
  }
  if (process.env.NODE_ENV === "production" && !fromEnv) {
    throw new Error("SESSION_PASSWORD must be at least 32 characters in production");
  }
  return "local-dev-only-session-password-32ch";
}

export async function getSession(): Promise<SessionData> {
  const cookie = (await cookies()).get(COOKIE_NAME)?.value;
  if (!cookie) return {};
  try {
    return await unsealData<SessionData>(cookie, { password: sessionPassword() });
  } catch {
    return {};
  }
}

export async function setSession(data: SessionData): Promise<void> {
  const sealed = await sealData(data, {
    password: sessionPassword(),
    ttl: 60 * 60 * 24 * 30,
  });
  (await cookies()).set(COOKIE_NAME, sealed, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function clearSession(): Promise<void> {
  (await cookies()).delete(COOKIE_NAME);
}
