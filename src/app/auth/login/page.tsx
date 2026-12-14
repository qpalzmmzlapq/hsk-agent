"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { ArrowRight } from "lucide-react";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      router.push("/plan");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F5F0E8]">
      {/* Левая часть — фото + брендинг */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: "url('/hero-shanghai.jpg')",
            filter: "blur(1px) brightness(0.6)",
            transform: "scale(1.05)",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#B8322F]/60 to-[#2C2420]/80" />
        
        <div className="relative z-10 flex flex-col justify-between p-12 xl:p-16">
          <div>
            <Link href="/" className="inline-block">
              <span className="text-2xl font-light text-white">
                Chinese<span className="font-normal text-[#C9A961]">Agent</span>
              </span>
            </Link>
          </div>

          <div className="max-w-md">
            <div className="mb-4 flex items-center gap-2">
              <span className="h-px w-8 bg-[#C9A961]" />
              <span className="text-xs uppercase tracking-[0.3em] text-white/80">
                Возвращение
              </span>
            </div>
            <h2 className="text-4xl font-light leading-tight text-white xl:text-5xl">
              Снова в деле
              <br />
              <span className="text-[#C9A961]">ученик</span>
            </h2>
            <p className="mt-6 text-lg text-white/85">
              Войдите, чтобы продолжить обучение. Ваш прогресс и персональный план сохранены.
            </p>
          </div>

          <div className="text-xs text-white/60">
            © 2026 ChineseAgent. Все права защищены.
          </div>
        </div>
      </div>

      {/* Правая часть — форма */}
      <div className="flex w-full flex-col lg:w-1/2">
        {/* Мобильный хедер */}
        <div className="flex items-center justify-between border-b border-[#D9D0C3] bg-white px-6 py-4 lg:hidden">
          <Link href="/">
            <span className="text-xl font-light text-[#2C2420]">
              Chinese<span className="font-normal text-[#C9A961]">Agent</span>
            </span>
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center px-6 py-12 lg:px-12 xl:px-16">
          <div className="w-full max-w-md">
            <div className="mb-8">
              <h1 className="text-3xl font-light text-[#2C2420] md:text-4xl">
                Вход в аккаунт
              </h1>
              <p className="mt-2 text-[#8B7D6B]">
                Введите данные для продолжения
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-[#2C2420]">
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="your@email.com"
                  className="w-full rounded-sm border border-[#D9D0C3] bg-white px-4 py-3 text-sm text-[#2C2420] placeholder:text-[#8B7D6B] focus:border-[#B8322F] focus:outline-none focus:ring-1 focus:ring-[#B8322F]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[#2C2420]">
                  Пароль
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="Ваш пароль"
                  className="w-full rounded-sm border border-[#D9D0C3] bg-white px-4 py-3 text-sm text-[#2C2420] placeholder:text-[#8B7D6B] focus:border-[#B8322F] focus:outline-none focus:ring-1 focus:ring-[#B8322F]"
                />
              </div>

              {error && (
                <div className="rounded-sm border border-[#B8322F]/30 bg-[#B8322F]/5 px-4 py-3 text-sm text-[#B8322F]">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="group flex w-full items-center justify-center gap-2 rounded-sm bg-[#B8322F] px-6 py-3.5 text-sm font-medium text-white transition-colors hover:bg-[#9A2A27] disabled:opacity-50"
              >
                {loading ? "Вход..." : "Войти"}
                {!loading && <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" strokeWidth={1.5} />}
              </button>
            </form>

            <div className="mt-8 text-center text-sm text-[#8B7D6B]">
              Нет аккаунта?{" "}
              <Link href="/auth/register" className="text-[#B8322F] hover:underline">
                Зарегистрироваться
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}