"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { AppLayout } from "@/components/app-layout";
import lessonsData from "@/data/lessons.json";
import { useRequireAuth } from "@/hooks/use-require-auth";

export default function LessonPage() {
  const { loading } = useRequireAuth();
  const params = useParams();
  const lessonId = parseInt(params.id as string, 10);
  const lesson = lessonsData.groups
    .flatMap((g) => g.lessons)
    .find((l) => l.id === lessonId);

  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);

  if (!lesson) {
    return (
      <AppLayout>
        <div className="py-12">
          <h1 className="h-display text-2xl text-foreground">Урок не найден</h1>
          <p className="mt-2 text-muted-foreground">
            Идентификатор: «{params.id}». Проверьте, что файл лежит в
            <code> src/app/lesson/[id]/page.tsx</code> и папка названа именно
            <code> [id]</code> в квадратных скобках.
          </p>
          <Link
            href="/plan"
            className="mt-6 inline-block rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
          >
            ← К плану
          </Link>
        </div>
      </AppLayout>
    );
  }

  const handleAnswer = (exIdx: number, optIdx: number) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [exIdx]: optIdx }));
  };

  const handleSubmit = async () => {
    for (let i = 0; i < lesson.exercises.length; i++) {
      const ex = lesson.exercises[i];
      const correct = answers[i] === ex.correct;
      await fetch("/api/student", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ exercise: { topic: lesson.title, correct } }),
      });
    }
    await fetch("/api/student", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lesson_completed: lessonId }),
    });
    setSubmitted(true);
  };

  const correctCount = lesson.exercises.filter(
    (ex, i) => answers[i] === ex.correct
  ).length;

  return (
    <AppLayout>
      <div>
        <Link href="/plan" className="text-sm text-muted-foreground hover:text-foreground">
          ← Назад к плану
        </Link>

        <h1 className="mt-4 h-display text-2xl text-foreground">{lesson.title}</h1>
        <div className="mt-2 text-sm text-muted-foreground">
          HSK {lesson.hsk_level} · Урок {lesson.order_index}
        </div>

        <div className="mt-6 rounded-xl border border-border bg-card p-6 shadow-soft">
          <h2 className="h-display text-lg text-foreground">Теория</h2>
          <div className="mt-4 whitespace-pre-wrap text-foreground leading-relaxed">
            {lesson.theory_md}
          </div>
        </div>

        <div className="mt-6 space-y-4">
          <h2 className="h-display text-lg text-foreground">Упражнения</h2>
          {lesson.exercises.map((ex, idx) => {
            const selected = answers[idx];
            return (
              <div
                key={idx}
                className="rounded-xl border border-border bg-card p-6 shadow-soft"
              >
                <div className="text-sm font-medium text-foreground">{ex.question}</div>
                <div className="mt-3 space-y-2">
                  {ex.options.map((opt, optIdx) => {
                    let cls =
                      "w-full rounded-lg border border-border bg-background px-4 py-2 text-left text-sm text-foreground transition-colors hover:bg-secondary";
                    if (submitted) {
                      if (optIdx === ex.correct) cls += " border-success bg-success/10";
                      else if (optIdx === selected) cls += " border-destructive bg-destructive/10";
                    } else if (selected === optIdx) {
                      cls += " border-primary bg-primary/10";
                    }
                    return (
                      <button
                        key={optIdx}
                        onClick={() => handleAnswer(idx, optIdx)}
                        className={cls}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {submitted && (
          <div className="mt-6 rounded-xl border border-border bg-card p-6 shadow-soft">
            <div className="flex items-center gap-3">
              <div className="text-lg font-medium text-foreground">Результат</div>
              <div className="rounded-lg bg-secondary px-3 py-1 text-sm font-medium text-foreground">
                {correctCount} / {lesson.exercises.length}
              </div>
            </div>
            <div className="mt-3 space-y-2">
              {lesson.exercises.map((ex, i) => {
                const isCorrect = answers[i] === ex.correct;
                return (
                  <div key={i} className="flex items-start gap-2 text-sm">
                    <span className={isCorrect ? "text-success" : "text-destructive"}>
                      {isCorrect ? "✓" : "✗"}
                    </span>
                    <div>
                      <span className="text-foreground">{ex.question}</span>
                      {!isCorrect && (
                        <div className="mt-1 text-muted-foreground">
                          Правильный ответ: {ex.options[ex.correct]}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-6 flex gap-2">
          {!submitted ? (
            <button
              onClick={handleSubmit}
              disabled={Object.keys(answers).length < lesson.exercises.length}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-[var(--primary-hover)] disabled:opacity-50"
            >
              Проверить
            </button>
          ) : (
            <Link
              href={`/chat?topic=${encodeURIComponent(lesson.title)}`}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-[var(--primary-hover)]"
            >
              Спросить агента
            </Link>
          )}
          <Link
            href="/progress"
            className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
          >
            Прогресс
          </Link>
        </div>
      </div>
    </AppLayout>
  );
}