import { NextRequest, NextResponse } from "next/server";
import { getUserByEmail, verifyPassword, toPublicUser } from "@/lib/auth";
import { startSession } from "@/lib/session";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const email = String(body.email ?? "").trim();
  const password = String(body.password ?? "");

  const user = getUserByEmail(email);
  if (!user || !verifyPassword(password, user.password_hash)) {
    return NextResponse.json(
      { error: "Неверный email или пароль" },
      { status: 401 }
    );
  }

  await startSession(user.id);
  return NextResponse.json({ user: toPublicUser(user) });
}