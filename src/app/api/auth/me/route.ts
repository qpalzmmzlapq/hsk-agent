import { NextResponse } from "next/server";
import { toPublicUser } from "@/lib/auth";
import { currentUser } from "@/lib/session";

export async function GET() {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Не авторизован" }, { status: 401 });
  return NextResponse.json({ user: toPublicUser(user) });
}