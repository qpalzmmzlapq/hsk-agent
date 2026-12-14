"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useRequireAuth } from "@/hooks/use-require-auth";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { ArrowLeft, CheckCircle, Loader2, XCircle } from "lucide-react";
import type { PlanSection, TestQuestion } from "@/lib/plan";

export default function TestPage() {
  const { section_id } = useParams();
  const { user, loading: authLoading } = useRequireAuth();
  const router = useRouter();
  const [section, setSection] = useState<PlanSection | null>(null);
  const [loading, setLoading] = useState(true);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState<{ score: number; total: number; passed: boolean } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && user && section_id) {
      loadTest();
    }
  }, [authLoading, user, section_id]);

  const loadTest = async () => {
    try {
      const res = await fetch("/api/test");
      const data = await res.json();
      if (res.ok) {
        const found = data.plan.sections.find((s: PlanSection) => s.id === section_id);
        if (found) {
          setSection(found);
        } else {
          router.push("/plan");
        }
      }
    } catch (err) {
      console.error("Load test error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = (questionIdx: number, optionIdx: number) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [questionIdx]: optionIdx }));
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const res = await fetch("/api/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section_id, answers }),
      });
      const data = await res.json();
      if (res.ok) {
        setResult(data);
        setSubmitted(true);
      }
    } catch (err) {
      console.error("Submit test error:", err);
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex min-h-screen flex-col bg-[#F5F0E8]">
        <Header />
        <main className="flex flex-1 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-[#B8322F]" />
        </main>
        <Footer />
      </div>
    );
  }

  if (!section) {
    return (
      <div className="flex min-h-screen flex-col bg-[#F5F0E8]">
        <Header />
        <main className="flex flex-1 items-center justify-center">
          <p className="text-[#8B7D6B]">Раздел не найден</p>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F0E8]">
      <Header />

      <main className="flex-1">
        <div className="mx-auto max-w-3xl px-6 py-12 md:py-16">
          <button
            onClick={() => router.push("/plan")}
            className="mb-8 flex items-center gap-2 text-sm text-[#8B7D6B] hover:text-[#B8322F]"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
            Назад к плану
          </button>

          <div className="mb-8">
            <div className="flex items-baseline gap-3">
              <h1 className="text-3xl font-light text-[#2C2420] md:text-4xl">
                {section.title}
              </h1>
              <span className="text-xl text-[#B8322F]">{section.title_cn}</span>
            </div>
            <p className="mt-2 text-[#8B7D6B]">Итоговый тест по разделу</p>
          </div>

          <div className="space-y-6">
            {section.test_questions.map((q, idx) => {
              const selected = answers[idx];
              const isCorrect = submitted && selected === q.correct;
              const isWrong = submitted && selected !== undefined && selected !== q.correct;

              return (
                <div
                  key={q.id}
                  className="rounded-sm border border-[#D9D0C3] bg-white p-6"
                >
                  <div className="mb-4 flex items-start gap-3">
                    <span className="text-lg font-medium text-[#B8322F]">
                      {idx + 1}.
                    </span>
                    <p className="text-base text-[#2C2420]">{q.question}</p>
                  </div>

                  <div className="space-y-2">
                    {q.options.map((opt, optIdx) => {
                      let cls =
                        "w-full rounded-sm border border-[#D9D0C3] bg-[#F5F0E8] px-4 py-3 text-left text-sm text-[#2C2420] transition-colors hover:border-[#B8322F]/50";
                      
                      if (submitted) {
                        if (optIdx === q.correct) {
                          cls += " border-[#B8322F] bg-[#B8322F]/10";
                        } else if (optIdx === selected) {
                          cls += " border-[#B8322F]/50 bg-[#B8322F]/5";
                        }
                      } else if (selected === optIdx) {
                        cls += " border-[#B8322F] bg-[#B8322F]/10";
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

                  {submitted && (
                    <div className="mt-3 flex items-center gap-2 text-sm">
                      {isCorrect ? (
                        <>
                          <CheckCircle className="h-4 w-4 text-[#B8322F]" strokeWidth={1.5} />
                          <span className="text-[#B8322F]">Верно</span>
                        </>
                      ) : isWrong ? (
                        <>
                          <XCircle className="h-4 w-4 text-[#B8322F]" strokeWidth={1.5} />
                          <span className="text-[#B8322F]">
                            Правильный ответ: {q.options[q.correct]}
                          </span>
                        </>
                      ) : null}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {!submitted ? (
            <button
              onClick={handleSubmit}
              disabled={submitting || Object.keys(answers).length < section.test_questions.length}
              className="mt-8 w-full rounded-sm bg-[#B8322F] px-6 py-4 text-sm font-medium text-white transition-colors hover:bg-[#9A2A27] disabled:opacity-50"
            >
              {submitting ? "Проверка..." : "Завершить тест"}
            </button>
          ) : result ? (
            <div className="mt-8 rounded-sm border border-[#D9D0C3] bg-white p-6 text-center">
              <div className="text-5xl font-light text-[#B8322F]">
                {result.score} / {result.total}
              </div>
              <div className="mt-2 text-lg text-[#2C2420]">
                {result.passed ? "✓ Тест сдан" : "✗ Тест не сдан"}
              </div>
              <p className="mt-2 text-sm text-[#8B7D6B]">
                {result.passed
                  ? "Отлично! Можете переходить к следующему разделу."
                  : "Повторите материал и пройдите тест снова."}
              </p>
              <button
                onClick={() => router.push("/plan")}
                className="mt-6 rounded-sm border border-[#B8322F] px-6 py-2 text-sm font-medium text-[#B8322F] transition-colors hover:bg-[#B8322F] hover:text-white"
              >
                Вернуться к плану
              </button>
            </div>
          ) : null}
        </div>
      </main>

      <Footer />
    </div>
  );
}