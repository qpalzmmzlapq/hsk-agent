import { NextRequest, NextResponse } from "next/server";
import { updateUserProfile, toPublicUser } from "@/lib/auth";
import { currentUser } from "@/lib/session";

export async function PATCH(req: NextRequest) {
  const me = await currentUser();
  if (!me) return NextResponse.json({ error: "Не авторизован" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const updated = updateUserProfile(me.id, {
    goals: Array.isArray(body.goals) ? body.goals : undefined,
    level: typeof body.level === "string" ? body.level : undefined,
    experience: typeof body.experience === "string" ? body.experience : undefined,
    hsk_level: "hsk_level" in body ? (body.hsk_level ?? null) : undefined,
  });

  return NextResponse.json({ user: toPublicUser(updated!) });
}