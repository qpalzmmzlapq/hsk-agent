"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { BookOpen, MessageCircle, BarChart3, User, LogOut } from "lucide-react";
import { useEffect, useState } from "react";

const NAV = [
  { href: "/plan", label: "План", icon: BookOpen },
  { href: "/chat", label: "Чат", icon: MessageCircle },
  { href: "/progress", label: "Прогресс", icon: BarChart3 },
];

export function Header() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [hasPlan, setHasPlan] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (user) {
      fetch("/api/plan/generate")
        .then((r) => r.json())
        .then((data) => setHasPlan(!!data.plan))
        .catch(() => setHasPlan(false));
    } else {
      setHasPlan(false);
    }
  }, [user]);

  const handleLogout = async () => {
    await logout();
    router.replace("/");
  };

  const isLanding = pathname === "/";
  const solid = !isLanding || scrolled;

  return (
    <header
      className={`fixed top-0 z-50 w-full transition-all duration-300 ${
        solid
          ? "border-b border-[#D9D0C3] bg-[#F5F0E8]"
          : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-6 md:px-12 lg:px-20">
        <Link href="/" className="flex items-center gap-3">
          <span
            className={`text-xl font-light transition-colors ${
              solid ? "text-[#2C2420]" : "text-white"
            }`}
          >
            Chinese<span className="font-normal text-[#C9A961]">Agent</span>
          </span>
        </Link>

        {user ? (
          <>
            {/* Навигация показывается только если есть план */}
            {hasPlan && (
              <nav className="hidden items-center gap-6 md:flex">
                {NAV.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center gap-2 text-sm transition-colors ${
                        solid
                          ? active
                            ? "text-[#B8322F]"
                            : "text-[#2C2420]/80 hover:text-[#2C2420]"
                          : active
                          ? "text-white"
                          : "text-white/80 hover:text-white"
                      }`}
                    >
                      <Icon className="h-4 w-4" strokeWidth={1.5} />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            )}
            <div className="flex items-center gap-3">
              <Link
                href="/profile"
                className={`flex items-center gap-2 rounded-sm border px-4 py-2 text-sm transition-colors ${
                  solid
                    ? "border-[#D9D0C3] text-[#2C2420] hover:bg-[#EDE7DC]"
                    : "border-white/30 text-white hover:bg-white/10"
                }`}
              >
                <User className="h-4 w-4" strokeWidth={1.5} />
                <span className="hidden sm:inline">{user.username}</span>
              </Link>
              <button
                onClick={handleLogout}
                className={`rounded-sm p-2 transition-colors ${
                  solid
                    ? "text-[#2C2420]/70 hover:bg-[#EDE7DC] hover:text-[#2C2420]"
                    : "text-white/70 hover:bg-white/10 hover:text-white"
                }`}
                aria-label="Выйти"
              >
                <LogOut className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
          </>
        ) : (
          <div className="flex items-center gap-3">
            <Link
              href="/auth/login"
              className={`rounded-sm border px-5 py-2.5 text-sm transition-colors ${
                solid
                  ? "border-[#D9D0C3] text-[#2C2420] hover:bg-[#EDE7DC]"
                  : "border-white/30 text-white hover:bg-white/10"
              }`}
            >
              Войти
            </Link>
            <Link
              href="/auth/register"
              className="rounded-sm bg-[#B8322F] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#9A2A27]"
            >
              Начать
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}