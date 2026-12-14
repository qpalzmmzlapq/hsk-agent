"use client";

import { useEffect, useState } from "react";
import { AppLayout } from "@/components/app-layout";
import type { StudentState } from "@/lib/student-state";
import { useRequireAuth } from "@/hooks/use-require-auth";

export default function ProgressPage() {
  const { loading } = useRequireAuth();
  const [state, setState] = useState<StudentState | null>(null);

  const loadState = () => {
    fetch("/api/student")
      .then((r) => r.json())
      .then(setState);
  };

  useEffect(() => {
    loadState();
  }, []);

  if (!state) {
    return (
      <AppLayout>
        <div className="flex h-screen items-center justify-center">
          <div className="text-muted-foreground">Загрузка...</div>
        </div>
      </AppLayout>
    );
  }

  const totalLessons = 30;
  const completedCount = state.completed_lessons.length;

  return (
    <AppLayout>
      <div>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="h-display text-2xl text-foreground">Прогресс</h1>
            <p className="mt-2 text-muted-foreground">Ваша статистика обучения</p>
          </div>
          <button
            onClick={loadState}
            className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
          >
            Обновить
          </button>
        </div>

        <div className="mt-8 grid grid-cols-3 gap-4">
          <div className="rounded-xl border border-border bg-card p-6 shadow-soft">
            <div className="text-sm text-muted-foreground">Пройдено уроков</div>
            <div className="mt-2 text-3xl font-semibold text-primary">{completedCount}</div>
            <div className="mt-1 text-xs text-muted-foreground">из {totalLessons}</div>
          </div>

          <div className="rounded-xl border border-border bg-card p-6 shadow-soft">
            <div className="text-sm text-muted-foreground">Streak</div>
            <div className="mt-2 text-3xl font-semibold text-foreground">{state.streak}</div>
            <div className="mt-1 text-xs text-muted-foreground">дня</div>
          </div>

          <div className="rounded-xl border border-border bg-card p-6 shadow-soft">
            <div className="text-sm text-muted-foreground">Слабых тем</div>
            <div className="mt-2 text-3xl font-semibold text-destructive">
              {state.weak_topics.length}
            </div>
            <div className="mt-1 text-xs text-muted-foreground">
              {state.weak_topics.length > 0 ? "требуют внимания" : "нет"}
            </div>
          </div>
        </div>

        <div className="mt-8 rounded-xl border border-border bg-card p-6 shadow-soft">
          <h2 className="h-display text-lg text-foreground">Слабые темы</h2>
          {state.weak_topics.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">
              Пока нет данных. Пройдите несколько уроков.
            </p>
          ) : (
            <ul className="mt-3 space-y-1">
              {state.weak_topics.map((t) => (
                <li key={t} className="text-sm text-foreground">• {t}</li>
              ))}
            </ul>
          )}
        </div>

        <div className="mt-8 rounded-xl border border-border bg-card p-6 shadow-soft">
          <h2 className="h-display text-lg text-foreground">Точность по темам</h2>
          {Object.keys(state.accuracy).length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">Нет данных</p>
          ) : (
            <div className="mt-3 space-y-2">
              {Object.entries(state.accuracy).map(([topic, v]) => {
                const pct = Math.round((v.correct / v.total) * 100);
                return (
                  <div key={topic} className="flex items-center gap-3">
                    <div className="w-32 text-sm text-foreground">{topic}</div>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-secondary">
                      <div
                        className={`h-full ${pct >= 60 ? "bg-primary" : "bg-destructive"}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="w-12 text-right text-xs text-muted-foreground">
                      {v.correct}/{v.total} ({pct}%)
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}