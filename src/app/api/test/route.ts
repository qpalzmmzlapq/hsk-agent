import { NextRequest, NextResponse } from "next/server";
import { currentUser } from "@/lib/session";
import { getPlanByUserId, getTestResultsByUserId, saveTestResult } from "@/lib/plan";

export async function GET(req: NextRequest) {
  const user = await currentUser();
  if (!user) {
    return NextResponse.json({ error: "Не авторизован" }, { status: 401 });
  }

  const plan = getPlanByUserId(user.id);
  if (!plan) {
    return NextResponse.json({ error: "План не найден" }, { status: 404 });
  }

  const results = getTestResultsByUserId(user.id);

  return NextResponse.json({ plan, results });
}

export async function POST(req: NextRequest) {
  const user = await currentUser();
  if (!user) {
    return NextResponse.json({ error: "Не авторизован" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const { section_id, answers } = body;

  if (!section_id || !answers) {
    return NextResponse.json({ error: "Неверные данные" }, { status: 400 });
  }

  const plan = getPlanByUserId(user.id);
  if (!plan) {
    return NextResponse.json({ error: "План не найден" }, { status: 404 });
  }

  const section = plan.sections.find((s) => s.id === section_id);
  if (!section) {
    return NextResponse.json({ error: "Раздел не найден" }, { status: 404 });
  }

  // Подсчитываем результат
  let score = 0;
  section.test_questions.forEach((q, idx) => {
    if (answers[idx] === q.correct) {
      score++;
    }
  });

  const total = section.test_questions.length;
  const passed = score / total >= 0.7;

  // Сохраняем результат
  saveTestResult(user.id, section_id, score, total);

  return NextResponse.json({ score, total, passed });
}