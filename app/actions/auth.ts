"use server";

import { redirect } from "next/navigation";
import { loginUser, logoutUser, registerUser } from "@/lib/auth";

export async function signupAction(
  _prev: { error?: string } | null,
  formData: FormData,
): Promise<{ error?: string }> {
  const result = await registerUser({
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
    displayName: String(formData.get("name") ?? ""),
  });
  if (!result.ok) return { error: result.error };
  redirect("/");
}

export async function loginAction(
  _prev: { error?: string } | null,
  formData: FormData,
): Promise<{ error?: string }> {
  const result = await loginUser({
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  });
  if (!result.ok) return { error: result.error };
  redirect("/");
}

export async function logoutAction(): Promise<void> {
  await logoutUser();
  redirect("/login");
}
