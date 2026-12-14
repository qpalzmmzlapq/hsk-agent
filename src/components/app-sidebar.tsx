"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, MessageCircle, BarChart3, GraduationCap } from "lucide-react";

const navItems = [
  { href: "/plan", label: "План", icon: BookOpen },
  { href: "/chat", label: "Чат с агентом", icon: MessageCircle },
  { href: "/progress", label: "Прогресс", icon: BarChart3 },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex h-screen w-[240px] flex-col border-r border-border bg-card">
      <div className="flex h-14 items-center border-b border-border px-4">
        <GraduationCap className="mr-2 h-5 w-5 text-primary" />
        <span className="h-display text-lg text-foreground">HSK Agent</span>
      </div>

      <nav className="flex-1 space-y-1 p-3">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              }`}
            >
              <Icon className="mr-2 h-4 w-4" strokeWidth={1.5} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border p-4">
        <div className="text-xs text-muted-foreground">HSK 2 → 3</div>
        <div className="mt-1 text-sm font-medium text-foreground">Ученик</div>
                <button
          onClick={() => alert("ЮKassa подключим позже. Цена: 2000 ₽/мес")}
          className="mt-3 w-full rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-[var(--primary-hover)]"
        >
          Оплатить 2000 ₽
        </button>
      </div>
    </aside>
  );
}