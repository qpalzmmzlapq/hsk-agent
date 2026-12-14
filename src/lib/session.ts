import { cookies } from "next/headers";
import {
  createSession,
  destroySession,
  getSessionUser,
  type UserRow,
} from "./auth";

const COOKIE = "ca_session";
const MAX_AGE = 60 * 60 * 24 * 7;

export async function startSession(userId: string): Promise<void> {
  const token = createSession(userId);
  const c = await cookies();
  c.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
    secure: process.env.NODE_ENV === "production",
  });
}

export async function currentUser(): Promise<UserRow | null> {
  const c = await cookies();
  const token = c.get(COOKIE)?.value;
  if (!token) return null;
  return getSessionUser(token) ?? null;
}

export async function endSession(): Promise<void> {
  const c = await cookies();
  const token = c.get(COOKIE)?.value;
  if (token) destroySession(token);
  c.delete(COOKIE);
}