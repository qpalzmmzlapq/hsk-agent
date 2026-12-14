"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useRequireAuth } from "@/hooks/use-require-auth";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";

const GOALS = [
  "Сдать HSK 3",
  "Сдать HSK 4",
  "Разговорный китайский",
  "Для работы",
  "Для путешествий",
  "Чтение иероглифов",
];

const LEVELS = [
  { value: "beginner", label: "Начинающий" },
  { value: "elementary", label: "Элементарный" },
  { value: "intermediate", label: "Средний" },
  { value: "advanced", label: "Продвинутый" },
];

export default function ProfilePage() {
  const { user, loading } = useRequireAuth();
  const router = useRouter();

  const [goals, setGoals] = useState<string[]>([]);
  const [level, setLevel] = useState("beginner");
  // null = «не указывал» — HSK опционален
  const [hskLevel, setHskLevel] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  // синхронизируем форму с профилем после загрузки юзера
  useEffect(() => {
    if (user) {
      setGoals(user.goals ?? []);
      setLevel(user.level ?? "beginner");
      setHskLevel(user.hsk_level ?? null);
    }
  }, [user]);

  const toggleGoal = (goal: string) =>
    setGoals((prev) =>
      prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal]
    );

  const handleSave = async () => {
    setSaving(true);
    await fetch("/api/auth/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ goals, level, hsk_level: hskLevel }),
    });
    setSaving(false);
    router.push("/onboarding"); // ← изменено
  };

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <Header />
        <main className="flex flex-1 items-center justify-center text-muted-foreground">
          Загрузка...
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />

      <main className="flex-1">
        <div className="mx-auto max-w-3xl px-6 py-10">
          <h2 className="h-display text-2xl text-foreground">Ваш профиль</h2>
          <p className="mt-2 text-muted-foreground">
            Расскажите о целях — ИИ соберёт персональный план. HSK можно не указывать.
          </p>

          <div className="mt-8 space-y-6">
            {/* Цели — обязательны */}
            <div className="rounded-xl border border-border bg-card p-6 shadow-soft">
              <h3 className="h-display text-lg text-foreground">Ваши цели</h3>
              <p className="mt-1 text-sm text-muted-foreground">Выберите хотя бы одну</p>
              <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {GOALS.map((goal) => (
                  <button
                    key={goal}
                    onClick={() => toggleGoal(goal)}
                    className={`rounded-lg border px-4 py-2 text-left text-sm transition-colors ${
                      goals.includes(goal)
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border text-foreground hover:bg-secondary"
                    }`}
                  >
                    {goal}
                  </button>
                ))}
              </div>
            </div>

            {/* Уровень */}
            <div className="rounded-xl border border-border bg-card p-6 shadow-soft">
              <h3 className="h-display text-lg text-foreground">Уровень владения</h3>
              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {LEVELS.map((lvl) => (
                  <button
                    key={lvl.value}
                    onClick={() => setLevel(lvl.value)}
                    className={`rounded-lg border px-3 py-2 text-sm transition-colors ${
                      level === lvl.value
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border text-foreground hover:bg-secondary"
                    }`}
                  >
                    {lvl.label}
                  </button>
                ))}
              </div>
            </div>

            {/* HSK — опционально, нельзя убрать поле, но можно «не указывал» */}
            <div className="rounded-xl border border-border bg-card p-6 shadow-soft">
              <h3 className="h-display text-lg text-foreground">
                Текущий HSK{" "}
                <span className="font-normal text-muted-foreground">(необязательно)</span>
              </h3>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  onClick={() => setHskLevel(null)}
                  className={`rounded-lg border px-3 py-2 text-sm transition-colors ${
                    hskLevel === null
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border text-muted-foreground hover:bg-secondary"
                  }`}
                >
                  Не указывал
                </button>
                {[1, 2, 3, 4, 5, 6].map((lvl) => (
                  <button
                    key={lvl}
                    onClick={() => setHskLevel(lvl)}
                    className={`rounded-lg border px-3 py-2 text-sm transition-colors ${
                      hskLevel === lvl
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border text-foreground hover:bg-secondary"
                    }`}
                  >
                    HSK {lvl}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleSave}
              disabled={saving || goals.length === 0}
              className="w-full rounded-lg bg-primary px-4 py-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-[var(--primary-hover)] disabled:opacity-50"
            >
              {saving ? "Сохранение..." : "Собрать план"}
            </button>
            {goals.length === 0 && (
              <p className="text-center text-xs text-muted-foreground">
                Выберите хотя бы одну цель, чтобы продолжить
              </p>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}