"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useRequireAuth } from "@/hooks/use-require-auth";
import { Sparkles, Loader2, CheckCircle } from "lucide-react";

const LEVELS = [
  { value: "beginner", label: "Начинающий" },
  { value: "elementary", label: "Элементарный" },
  { value: "intermediate", label: "Средний" },
  { value: "advanced", label: "Продвинутый" },
];

export default function OnboardingPage() {
  const { user, loading: authLoading } = useRequireAuth();
  const router = useRouter();
  const [experience, setExperience] = useState("");
  const [goalsText, setGoalsText] = useState("");
  const [level, setLevel] = useState("beginner");
  const [hskLevel, setHskLevel] = useState<number | null>(null);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const [step, setStep] = useState<"form" | "generating" | "done">("form");

  useEffect(() => {
    if (!authLoading && user) {
      setExperience(user.experience || "");
      fetch("/api/plan/generate")
        .then((r) => r.json())
        .then((data) => {
          if (data.plan) router.push("/plan");
        });
    }
  }, [authLoading, user, router]);

  const handleGenerate = async () => {
    if (goalsText.trim().length < 5) {
      setError("Опишите цели хотя бы в одном предложении");
      return;
    }
    setGenerating(true);
    setError("");
    setStep("generating");
    try {
      await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          experience,
          goals: [goalsText],
          level,
          hsk_level: hskLevel,
        }),
      });

      const res = await fetch("/api/plan/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          experience,
          goals: [goalsText],
          level,
          hsk_level: hskLevel,
          force_regenerate: true,
        }),
      });
      const data = await res.json();
      if (res.ok && data.plan) {
        setStep("done");
        setTimeout(() => router.push("/plan"), 1500);
      } else {
        setError(data.error || "Ошибка генерации");
        setStep("form");
      }
    } catch (err) {
      setError("Ошибка сети. Проверьте, что прокси запущен (uvicorn на :8000).");
      setStep("form");
    } finally {
      setGenerating(false);
    }
  };

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F0E8]">
        <Loader2 className="h-8 w-8 animate-spin text-[#B8322F]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F0E8]">
      <header className="border-b border-[#D9D0C3] bg-white">
        <div className="mx-auto flex h-20 max-w-6xl items-center justify-center px-6">
          <span className="text-2xl font-light text-[#2C2420]">
            Chinese<span className="font-normal text-[#C9A961]">Agent</span>
          </span>
        </div>
      </header>

      <main className="flex-1">
        {step === "form" && (
          <div className="mx-auto max-w-3xl px-6 py-16">
            <div className="mb-12 text-center">
              <div className="mb-4 flex items-center justify-center gap-3">
                <span className="h-px w-12 bg-[#C9A961]" />
                <span className="text-xs uppercase tracking-[0.3em] text-[#8B7D6B]">
                  Начало пути
                </span>
                <span className="h-px w-12 bg-[#C9A961]" />
              </div>
              <h1 className="text-4xl font-light text-[#2C2420] md:text-5xl">
                Расскажите о себе
              </h1>
              <p className="mx-auto mt-4 max-w-2xl text-lg text-[#8B7D6B]">
                Опишите опыт и цели своими словами — ИИ построит план под вас
              </p>
            </div>

            <div className="space-y-6">
              <div className="rounded-sm border border-[#D9D0C3] bg-white p-6 md:p-8">
                <h2 className="text-xl font-medium text-[#2C2420]">
                  Ваш опыт в китайском
                </h2>
                <p className="mt-1 text-sm text-[#8B7D6B]">
                  Что уже знаете: иероглифы, тоны, слова, грамматика. Если с нуля — так и напишите.
                </p>
                <textarea
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                  rows={4}
                  placeholder="Например: знаю 50 слов, могу представиться, путаю тоны..."
                  className="mt-4 w-full resize-none rounded-sm border border-[#D9D0C3] bg-[#F5F0E8] px-4 py-3 text-sm text-[#2C2420] placeholder:text-[#8B7D6B] focus:border-[#B8322F] focus:outline-none"
                />
              </div>

              <div className="rounded-sm border border-[#D9D0C3] bg-white p-6 md:p-8">
                <h2 className="text-xl font-medium text-[#2C2420]">
                  Ваши цели и план
                </h2>
                <p className="mt-1 text-sm text-[#8B7D6B]">
                  Зачем учите, к чему хотите прийти, в какие сроки.
                </p>
                <textarea
                  value={goalsText}
                  onChange={(e) => setGoalsText(e.target.value)}
                  rows={4}
                  placeholder="Например: хочу сдать HSK 3 через 3 месяца, свободно общаться с коллегами..."
                  className="mt-4 w-full resize-none rounded-sm border border-[#D9D0C3] bg-[#F5F0E8] px-4 py-3 text-sm text-[#2C2420] placeholder:text-[#8B7D6B] focus:border-[#B8322F] focus:outline-none"
                />
              </div>

              <div className="rounded-sm border border-[#D9D0C3] bg-white p-6 md:p-8">
                <h2 className="text-xl font-medium text-[#2C2420]">Уровень</h2>
                <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {LEVELS.map((lvl) => (
                    <button
                      key={lvl.value}
                      onClick={() => setLevel(lvl.value)}
                      className={`rounded-sm border px-3 py-3 text-sm transition-colors ${
                        level === lvl.value
                          ? "border-[#B8322F] bg-[#B8322F]/10 text-[#B8322F]"
                          : "border-[#D9D0C3] bg-[#F5F0E8] text-[#2C2420] hover:border-[#B8322F]/50"
                      }`}
                    >
                      {lvl.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-sm border border-[#D9D0C3] bg-white p-6 md:p-8">
                <h2 className="text-xl font-medium text-[#2C2420]">
                  Текущий HSK <span className="font-normal text-[#8B7D6B]">(необязательно)</span>
                </h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    onClick={() => setHskLevel(null)}
                    className={`rounded-sm border px-4 py-2 text-sm transition-colors ${
                      hskLevel === null
                        ? "border-[#B8322F] bg-[#B8322F]/10 text-[#B8322F]"
                        : "border-[#D9D0C3] bg-[#F5F0E8] text-[#8B7D6B] hover:border-[#B8322F]/50"
                    }`}
                  >
                    Не указывал
                  </button>
                  {[1, 2, 3, 4, 5, 6].map((lvl) => (
                    <button
                      key={lvl}
                      onClick={() => setHskLevel(lvl)}
                      className={`rounded-sm border px-4 py-2 text-sm transition-colors ${
                        hskLevel === lvl
                          ? "border-[#B8322F] bg-[#B8322F]/10 text-[#B8322F]"
                          : "border-[#D9D0C3] bg-[#F5F0E8] text-[#2C2420] hover:border-[#B8322F]/50"
                      }`}
                    >
                      HSK {lvl}
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <div className="rounded-sm border border-[#B8322F]/30 bg-[#B8322F]/5 px-4 py-3 text-sm text-[#B8322F]">
                  {error}
                </div>
              )}

              <button
                onClick={handleGenerate}
                disabled={generating}
                className="group flex w-full items-center justify-center gap-2 rounded-sm bg-[#B8322F] px-6 py-4 text-sm font-medium text-white transition-colors hover:bg-[#9A2A27] disabled:opacity-50"
              >
                <Sparkles className="h-4 w-4" strokeWidth={1.5} />
                Сгенерировать план
              </button>
              <p className="text-center text-xs text-[#8B7D6B]">
                Обычно занимает 10-15 секунд
              </p>
            </div>
          </div>
        )}

        {step === "generating" && (
          <div className="mx-auto max-w-2xl px-6 py-32 text-center">
            <div className="mb-8 flex justify-center">
              <div className="relative">
                <Loader2 className="h-16 w-16 animate-spin text-[#B8322F]" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-2xl text-[#C9A961]">中</span>
                </div>
              </div>
            </div>
            <h2 className="text-3xl font-light text-[#2C2420]">ИИ создаёт ваш план</h2>
            <p className="mt-4 text-[#8B7D6B]">
              Анализируем ваш опыт и цели, подбираем уроки и тесты...
            </p>
          </div>
        )}

        {step === "done" && (
          <div className="mx-auto max-w-2xl px-6 py-32 text-center">
            <div className="mb-8 flex justify-center">
              <CheckCircle className="h-16 w-16 text-[#B8322F]" />
            </div>
            <h2 className="text-3xl font-light text-[#2C2420]">План готов!</h2>
            <p className="mt-4 text-[#8B7D6B]">Перенаправляем вас к обучению...</p>
          </div>
        )}
      </main>
    </div>
  );
}