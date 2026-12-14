import { NextRequest, NextResponse } from "next/server";
import { currentUser } from "@/lib/session";
import { savePlan, getPlanByUserId } from "@/lib/plan";
import type { Plan } from "@/lib/plan";
import { updateUserProfile } from "@/lib/auth";

const PROXY = process.env.GIGACHAT_PROXY_URL || "http://127.0.0.1:8000";

function extractJson(text: string): unknown | null {
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {}
  const start = text.indexOf("{");
  if (start === -1) return null;
  let depth = 0;
  for (let i = start; i < text.length; i++) {
    if (text[i] === "{") depth++;
    else if (text[i] === "}") {
      depth--;
      if (depth === 0) {
        try {
          return JSON.parse(text.slice(start, i + 1));
        } catch {
          return null;
        }
      }
    }
  }
  return null;
}

function validatePlan(obj: unknown): obj is Plan {
  if (!obj || typeof obj !== "object") return false;
  const p = obj as Record<string, unknown>;
  if (!Array.isArray(p.sections) || p.sections.length === 0) return false;
  return p.sections.every((s) => {
    if (!s || typeof s !== "object") return false;
    const sec = s as Record<string, unknown>;
    if (
      typeof sec.id !== "string" ||
      typeof sec.title !== "string" ||
      !Array.isArray(sec.lessons) ||
      !Array.isArray(sec.test_questions)
    )
      return false;
    return (sec.test_questions as unknown[]).every((q) => {
      const qq = q as Record<string, unknown>;
      return (
        typeof qq.question === "string" &&
        Array.isArray(qq.options) &&
        qq.options.length >= 2 &&
        typeof qq.correct === "number" &&
        qq.correct >= 0 &&
        qq.correct < (qq.options as unknown[]).length
      );
    });
  });
}

function fallbackPlan(): Plan {
  return {
    sections: [
      {
        id: "listening",
        title: "Аудирование",
        title_cn: "听力",
        description: "Понимание речи на слух, тоны и интонация.",
        lessons: [
          "Урок 1: Различение четырёх тонов",
          "Урок 2: Числа и даты на слух",
          "Урок 3: Диалоги в кафе и магазине",
        ],
        test_questions: [
          {
            id: "l1",
            question: "Какое слово означает «привет»?",
            options: ["你好 (nǐ hǎo)", "谢谢 (xièxie)", "再见 (zàijiàn)", "对不起 (duìbùqǐ)"],
            correct: 0,
          },
          {
            id: "l2",
            question: "Что означает 谢谢 (xièxie)?",
            options: ["пожалуйста", "спасибо", "извините", "до свидания"],
            correct: 1,
          },
          {
            id: "l3",
            question: "Какое число — 三 (sān)?",
            options: ["2", "3", "4", "5"],
            correct: 1,
          },
        ],
      },
      {
        id: "reading",
        title: "Чтение",
        title_cn: "阅读",
        description: "Узнавание иероглифов и чтение коротких текстов.",
        lessons: [
          "Урок 1: Ключевые иероглифы HSK 2",
          "Урок 2: Простые предложения",
          "Урок 3: Короткие диалоги",
        ],
        test_questions: [
          {
            id: "r1",
            question: "Что означает 水 (shuǐ)?",
            options: ["огонь", "вода", "земля", "дерево"],
            correct: 1,
          },
          {
            id: "r2",
            question: "Как читается 妈妈?",
            options: ["māma", "bàba", "gēge", "jiějie"],
            correct: 0,
          },
          {
            id: "r3",
            question: "Иероглиф 人 означает:",
            options: ["небо", "человек", "гора", "дом"],
            correct: 1,
          },
        ],
      },
      {
        id: "grammar",
        title: "Грамматика",
        title_cn: "语法",
        description: "Конструкции 把, 被, 了 и порядок слов.",
        lessons: [
          "Урок 1: Порядок слов в китайском",
          "Урок 2: Конструкция 把",
          "Урок 3: Конструкция 被",
          "Урок 4: Частица 了",
        ],
        test_questions: [
          {
            id: "g1",
            question: "Где 把 в «Я закрыл дверь»?",
            options: ["我关门了", "我把门关了", "门把我关了", "我关了把门"],
            correct: 1,
          },
          {
            id: "g2",
            question: "Что означает 被?",
            options: ["активное действие", "пассивный залог", "вопрос", "отрицание"],
            correct: 1,
          },
          {
            id: "g3",
            question: "Выберите корректное предложение:",
            options: ["我把书看了", "书把我看了", "我看了把书", "把书我看了"],
            correct: 0,
          },
        ],
      },
      {
        id: "vocabulary",
        title: "Лексика",
        title_cn: "词汇",
        description: "Базовая лексика HSK 2→3: семья, еда, транспорт.",
        lessons: [
          "Урок 1: Семья и люди",
          "Урок 2: Еда и напитки",
          "Урок 3: Транспорт и город",
        ],
        test_questions: [
          {
            id: "v1",
            question: "Как сказать «старшая сестра»?",
            options: ["姐姐", "妹妹", "哥哥", "弟弟"],
            correct: 0,
          },
          {
            id: "v2",
            question: "Что означает 吃 (chī)?",
            options: ["пить", "есть", "идти", "смотреть"],
            correct: 1,
          },
          {
            id: "v3",
            question: "Как сказать «автобус»?",
            options: ["火车", "公共汽车", "飞机", "自行车"],
            correct: 1,
          },
        ],
      },
      {
        id: "writing",
        title: "Письмо",
        title_cn: "书写",
        description: "Порядок черт и написание простых иероглифов.",
        lessons: [
          "Урок 1: Порядок черт",
          "Урок 2: Простые иероглифы",
          "Урок 3: Короткие записки",
        ],
        test_questions: [
          {
            id: "w1",
            question: "Сколько черт в 一 (yī)?",
            options: ["1", "2", "3", "4"],
            correct: 0,
          },
          {
            id: "w2",
            question: "Первая черта в 人 (rén):",
            options: ["точка", "наклон влево (撇)", "горизонталь", "крюк"],
            correct: 1,
          },
          {
            id: "w3",
            question: "Иероглиф 口 это:",
            options: ["рот", "глаз", "рука", "нога"],
            correct: 0,
          },
        ],
      },
    ],
    total_lessons: 16,
    estimated_weeks: 12,
  };
}

function buildPrompt(
  experience: string,
  goals: string,
  level: string,
  hskLevel: string
): string {
  const lines = [
    "Ты — методист по китайскому языку, эксперт HSK 3.0.",
    "",
    "Создай персональный план обучения на основе СВОБОДНОГО ТЕКСТА ученика.",
    "",
    "Опыт ученика:",
    experience || "не указан",
    "",
    "Цели и план ученика:",
    goals || "не указаны",
    "",
    "Уровень: " + level,
    "Текущий HSK: " + hskLevel,
    "",
    "Требования:",
    "- План опирается на цели и опыт ученика, а не шаблон.",
    "- Разделы (id строго эти): listening, reading, grammar, vocabulary, writing.",
    "- В каждом разделе 3-5 уроков и 3-5 вопросов итогового теста.",
    "- Вопрос: поле question (строка), options (ровно 4 строки), correct (число 0-3).",
    "- total_lessons = сумма уроков, estimated_weeks реалистично под цели.",
    "",
    "ВАЖНО: верни ТОЛЬКО валидный JSON. Без markdown, без пояснений, без комментариев.",
    "Первая строка ответа — {, последняя — }.",
    "",
    'Формат: {"sections":[{"id":"listening","title":"Аудирование","title_cn":"听力","description":"...","lessons":["..."],"test_questions":[{"id":"q1","question":"...","options":["...","...","...","..."],"correct":0}]}],"total_lessons":30,"estimated_weeks":12}',
  ];
  return lines.join("\n");
}

export async function POST(req: NextRequest) {
  const user = await currentUser();
  if (!user) {
    return NextResponse.json({ error: "Не авторизован" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const goals: string[] = body.goals || JSON.parse(user.goals || "[]");
  const level: string = body.level || user.level;
  const hskLevel: number | null =
    body.hsk_level !== undefined ? body.hsk_level : user.hsk_level;
  const experience: string = body.experience || user.experience || "";

  const existingPlan = getPlanByUserId(user.id);
  if (existingPlan && !body.force_regenerate) {
    return NextResponse.json({ plan: existingPlan });
  }

  const prompt = buildPrompt(
    experience,
    goals.join(" "),
    level,
    hskLevel ? "HSK " + hskLevel : "не указан"
  );

  let plan: Plan;

  try {
    const response = await fetch(PROXY + "/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: [{ role: "user", content: prompt }],
        student_state: { goals, level, hsk_level: hskLevel, experience },
      }),
    });

    if (!response.ok) {
      throw new Error("GigaChat error: " + response.status);
    }

    const data = await response.json();
    const parsed = extractJson(data.content);

    if (validatePlan(parsed)) {
      plan = parsed;
    } else {
      console.warn("Plan JSON invalid, using fallback");
      plan = fallbackPlan();
    }
  } catch (error) {
    console.error("Plan generation error:", error);
    plan = fallbackPlan();
  }

  try {
    savePlan(user.id, goals, level, hskLevel, plan);
    updateUserProfile(user.id, {
      goals,
      level,
      hsk_level: hskLevel,
      experience,
    });
  } catch (e) {
    console.error("savePlan error:", e);
  }

  return NextResponse.json({ plan });
}

export async function GET() {
  const user = await currentUser();
  if (!user) {
    return NextResponse.json({ error: "Не авторизован" }, { status: 401 });
  }
  const plan = getPlanByUserId(user.id);
  return NextResponse.json({ plan });
}