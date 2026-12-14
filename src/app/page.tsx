import Link from "next/link";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { ArrowRight, BookOpen, MessageCircle, TrendingUp } from "lucide-react";

const STATS = [
  { value: "30+", label: "уроков в программе HSK 3" },
  { value: "12", label: "недель до экзамена" },
  { value: "24/7", label: "поддержка наставника" },
];

const FEATURES = [
  {
    icon: BookOpen,
    title: "Персональный план",
    text: "Граф тем HSK 3.0 под ваши цели: экзамен, работа или разговорный китайский.",
  },
  {
    icon: MessageCircle,
    title: "ИИ-наставник",
    text: "Агент помнит ваши ошибки и возвращает к слабым местам без напоминаний.",
  },
  {
    icon: TrendingUp,
    title: "Прогресс и аналитика",
    text: "Точность по темам, streak, слабые места и итоговые тесты по разделам.",
  },
];

const TESTIMONIALS = [
  {
    quote:
      "За два месяца закрыл HSK 3 с первого раза. Планировщик реально возвращал к 把 и 被, пока я не перестал их путать.",
    name: "Артём К.",
    role: "сдал HSK 3",
  },
  {
    quote:
      "Готовилась к релокации. Аудирование с разбором тонов — то, чего не хватало в приложениях-карточках.",
    name: "Мария С.",
    role: "переезд в Шанхай",
  },
];

export default function Landing() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F5F0E8] text-[#2C2420]">
      <Header />

      <main className="flex-1">
        {/* HERO */}
        <section className="relative h-screen w-full overflow-hidden">
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: "url('/hero-shanghai.jpg')",
              filter: "blur(2px) brightness(0.7)",
              transform: "scale(1.05)",
            }}
          />
          <div className="absolute inset-0 bg-black/45" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/60" />

          <div className="relative z-10 flex h-full items-center justify-center px-6 md:px-12 lg:px-20">
            <div className="max-w-4xl text-center">
              <div className="mb-4 flex items-center justify-center gap-2 md:mb-6 md:gap-3">
                <span className="h-px w-8 bg-[#C9A961] md:w-12" />
                <span className="text-[10px] uppercase tracking-[0.3em] text-white/80 md:text-xs">
                  HSK 2 → HSK 3
                </span>
                <span className="h-px w-8 bg-[#C9A961] md:w-12" />
              </div>

              <h1 className="text-4xl font-light leading-[1.1] text-white sm:text-5xl md:text-7xl lg:text-8xl">
                Изучайте
                <br />
                китайский
                <br />
                <span className="font-normal text-[#C9A961]">с наставником</span>
              </h1>

              <p className="mx-auto mt-6 max-w-md px-2 text-base text-white/85 sm:text-lg md:mt-8 md:max-w-xl md:text-xl">
                Персональный план, адаптивные упражнения и ИИ-агент, который
                помнит ваши ошибки и возвращает к слабым местам.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center md:mt-10">
                <Link
                  href="/auth/register"
                  className="inline-flex items-center justify-center gap-2 rounded-sm bg-[#B8322F] px-6 py-3.5 text-sm font-medium text-white transition-colors hover:bg-[#9A2A27] sm:px-8 sm:py-4"
                >
                  Начать бесплатно
                  <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                </Link>
                <a
                  href="#about"
                  className="inline-flex items-center justify-center gap-2 rounded-sm border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-medium text-white backdrop-blur-sm transition-colors hover:bg-white/20 sm:px-8 sm:py-4"
                >
                  Узнать больше
                </a>
              </div>
            </div>
          </div>

          {/* Статистика */}
          <div className="absolute bottom-0 left-0 right-0 z-10 border-t border-white/10 bg-[#2C2420]/60 backdrop-blur-md">
            <div className="mx-auto flex max-w-6xl flex-col divide-y divide-white/10 px-6 py-6 sm:divide-x sm:divide-y-0 sm:flex-row sm:px-12 md:px-20">
              {STATS.map((s) => (
                <div key={s.label} className="flex-1 px-0 py-3 sm:px-6 sm:first:pl-0">
                  <div className="text-3xl font-light text-white sm:text-4xl md:text-5xl">
                    {s.value}
                  </div>
                  <div className="mt-1 text-[10px] uppercase tracking-wider text-white/60 sm:text-xs">
                    {s.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ABOUT — белый фон */}
        <section id="about" className="bg-white py-16 md:py-24 lg:py-32">
          <div className="mx-auto max-w-4xl px-6 text-center">
            <div className="mb-4 flex items-center justify-center gap-2 md:mb-6 md:gap-3">
              <span className="h-px w-8 bg-[#C9A961] md:w-12" />
              <span className="text-[10px] uppercase tracking-[0.3em] text-[#8B7D6B] md:text-xs">
                О методе
              </span>
              <span className="h-px w-8 bg-[#C9A961] md:w-12" />
            </div>

            <h2 className="text-3xl font-light text-[#2C2420] sm:text-4xl md:text-5xl">
              Не чат с моделью,
              <br />
              а <span className="text-[#B8322F]">система обучения</span>
            </h2>

            <p className="mx-auto mt-6 max-w-2xl px-2 text-base leading-relaxed text-[#8B7D6B] md:mt-8 md:text-lg">
              Мы создали платформу, где ИИ не просто отвечает на вопросы, а
              ведёт вас по структурированному плану HSK 3.0, запоминает ошибки
              и адаптирует программу под ваш темп.
            </p>
          </div>
        </section>

        {/* Декоративный разделитель */}
        <div className="bg-white py-6">
          <div className="mx-auto flex max-w-6xl items-center justify-center gap-4 px-6">
            <span className="h-px flex-1 bg-[#D9D0C3]" />
            <span className="text-xl text-[#C9A961] md:text-2xl">学</span>
            <span className="h-px flex-1 bg-[#D9D0C3]" />
          </div>
        </div>

        {/* FEATURES — кремовый фон */}
        <section className="bg-[#EDE7DC] py-16 md:py-24 lg:py-32">
          <div className="mx-auto max-w-6xl px-6">
            <div className="mb-12 text-center md:mb-16">
              <div className="mb-4 flex items-center justify-center gap-2 md:mb-6 md:gap-3">
                <span className="h-px w-8 bg-[#B8322F] md:w-12" />
                <span className="text-[10px] uppercase tracking-[0.3em] text-[#2C2420] md:text-xs">
                  Что внутри
                </span>
                <span className="h-px w-8 bg-[#B8322F] md:w-12" />
              </div>
              <h2 className="text-3xl font-light text-[#2C2420] sm:text-4xl md:text-5xl">
                Три опоры системы
              </h2>
            </div>

            <div className="grid gap-6 md:grid-cols-3 md:gap-10">
              {FEATURES.map((f, i) => {
                const Icon = f.icon;
                return (
                  <div
                    key={f.title}
                    className="group relative rounded-sm border border-[#D9D0C3] bg-[#F5F0E8] p-6 transition-all hover:border-[#B8322F]/40 hover:shadow-soft md:p-8"
                  >
                    <div className="absolute right-4 top-4 font-serif text-5xl font-light leading-none text-[#2C2420]/10 md:right-6 md:top-6 md:text-6xl">
                      {String(i + 1).padStart(2, "0")}
                    </div>

                    <div className="relative mb-4 flex h-10 w-10 items-center justify-center rounded-sm bg-[#B8322F] md:mb-6 md:h-12 md:w-12">
                      <Icon className="h-5 w-5 text-white md:h-6 md:w-6" strokeWidth={1.5} />
                    </div>

                    <h3 className="relative text-lg font-medium text-[#2C2420] md:text-xl">
                      {f.title}
                    </h3>
                    <p className="relative mt-2 text-sm leading-relaxed text-[#8B7D6B] md:mt-3 md:text-base">
                      {f.text}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Чёткая граница перед тёмной секцией */}
        <div className="h-px bg-[#D9D0C3]" />

        {/* TESTIMONIALS — тёмный фон */}
        <section className="bg-[#2C2420] py-16 md:py-24 lg:py-32">
          <div className="mx-auto max-w-6xl px-6">
            <div className="mb-10 text-center md:mb-16">
              <div className="mb-4 flex items-center justify-center gap-2 md:mb-6 md:gap-3">
                <span className="h-px w-8 bg-[#C9A961] md:w-12" />
                <span className="text-[10px] uppercase tracking-[0.3em] text-white/60 md:text-xs">
                  Отзывы
                </span>
                <span className="h-px w-8 bg-[#C9A961] md:w-12" />
              </div>
              <h2 className="text-3xl font-light text-white sm:text-4xl md:text-5xl">
                Истории учеников
              </h2>
            </div>

            <div className="grid gap-6 md:grid-cols-2 md:gap-8">
              {TESTIMONIALS.map((t) => (
                <div
                  key={t.name}
                  className="rounded-sm border border-white/10 bg-white/5 p-6 backdrop-blur-sm md:p-8"
                >
                  <p className="text-base leading-relaxed text-white/90 md:text-lg">
                    «{t.quote}»
                  </p>
                  <div className="mt-4 border-t border-white/10 pt-4 md:mt-6">
                    <div className="font-medium text-white">{t.name}</div>
                    <div className="text-xs text-white/60 md:text-sm">{t.role}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA — фото с красным тинтом */}
        <section className="relative overflow-hidden py-20 md:py-32 lg:py-40">
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: "url('/cta-night.jpg')",
              filter: "blur(1px) brightness(0.6)",
              transform: "scale(1.05)",
            }}
          />
          <div className="absolute inset-0 bg-[#B8322F]/80" />

          <div className="relative z-10 mx-auto max-w-4xl px-6 text-center">
            <h2 className="text-3xl font-light text-white sm:text-4xl md:text-6xl">
              Начните изучать
              <br />
              китайский сегодня
            </h2>
            <p className="mx-auto mt-4 max-w-xl px-2 text-base text-white/85 md:mt-6 md:text-lg">
              Первый урок бесплатно. Без карты и обязательств.
            </p>
            <Link
              href="/auth/register"
              className="mt-8 inline-flex items-center gap-2 rounded-sm bg-white px-8 py-4 text-sm font-medium text-[#B8322F] transition-transform hover:-translate-y-0.5 md:mt-10 md:px-10 md:py-5"
            >
              Создать аккаунт
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}