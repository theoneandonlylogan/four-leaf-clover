import "server-only";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { sql } from "./db";
import { clearSession, getSession, setSession } from "./session";

export type User = {
  id: string;
  email: string;
  displayName: string;
  streak: number;
  lastStreakDate: string | null;
};

type UserRow = {
  id: string;
  email: string;
  display_name: string;
  streak: number;
  last_streak_date: string | Date | null;
  password_hash: string;
};

function asIsoDate(value: string | Date | null): string | null {
  if (!value) return null;
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value).slice(0, 10);
}

function mapUser(row: UserRow): User {
  return {
    id: row.id,
    email: row.email,
    displayName: row.display_name,
    streak: row.streak,
    lastStreakDate: asIsoDate(row.last_streak_date),
  };
}

export async function findUserById(id: string): Promise<User | null> {
  const row = (
    await sql<UserRow>("select * from users where id = $1", [id])
  )[0];
  return row ? mapUser(row) : null;
}

export async function getCurrentUser(): Promise<User | null> {
  "use cache: private";
  const { userId } = await getSession();
  if (!userId) return null;
  return findUserById(userId);
}

export async function requireUser(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function registerUser(input: {
  email: string;
  password: string;
  displayName: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const email = input.email.trim().toLowerCase();
  const displayName = input.displayName.trim() || email.split("@")[0];
  if (!email.includes("@")) return { ok: false, error: "Enter a valid email." };
  if (input.password.length < 8) {
    return { ok: false, error: "Password must be at least 8 characters." };
  }
  const existing = (
    await sql<{ id: string }>("select id from users where email = $1", [email])
  )[0];
  if (existing) return { ok: false, error: "That email is already registered." };
  const id = crypto.randomUUID();
  const passwordHash = await bcrypt.hash(input.password, 10);
  await sql(
    `insert into users (id, email, password_hash, display_name)
     values ($1,$2,$3,$4)`,
    [id, email, passwordHash, displayName],
  );
  await setSession({ userId: id });
  return { ok: true };
}

export async function loginUser(input: {
  email: string;
  password: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const email = input.email.trim().toLowerCase();
  const row = (
    await sql<UserRow>("select * from users where email = $1", [email])
  )[0];
  if (!row) return { ok: false, error: "Email or password is wrong." };
  const match = await bcrypt.compare(input.password, row.password_hash);
  if (!match) return { ok: false, error: "Email or password is wrong." };
  await setSession({ userId: row.id });
  return { ok: true };
}

export async function logoutUser(): Promise<void> {
  await clearSession();
}
