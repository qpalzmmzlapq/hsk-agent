import { NextRequest, NextResponse } from "next/server";
import {
  getUserByEmail,
  insertUser,
  toPublicUser,
} from "@/lib/auth";
import { startSession } from "@/lib/session";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const email = String(body.email ?? "").trim();
  const username = String(body.username ?? "").trim();
  const password = String(body.password ?? "");

  if (!username || username.length < 2)
    return NextResponse.json({ error: "Ник слишком короткий" }, { status: 400 });
  if (!EMAIL_RE.test(email))
    return NextResponse.json({ error: "Некорректный email" }, { status: 400 });
  if (password.length < 6)
    return NextResponse.json(
      { error: "Пароль минимум 6 символов" },
      { status: 400 }
    );
  if (getUserByEmail(email))
    return NextResponse.json(
      { error: "Email уже зарегистрирован" },
      { status: 409 }
    );

  const user = insertUser({ email, username, password });
  await startSession(user.id);

  return NextResponse.json({ user: toPublicUser(user) });
}