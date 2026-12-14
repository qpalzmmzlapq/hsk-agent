export function Footer() {
  return (
    <footer className="border-t border-[#D9D0C3] bg-[#F5F0E8]">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-6 md:flex-row">
        <div className="flex items-center gap-2 text-sm text-[#8B7D6B]">
          <span className="flex h-6 w-6 items-center justify-center rounded bg-[#B8322F] text-xs font-bold text-white">
            中
          </span>
          © 2026 ChineseAgent
        </div>
        <div className="flex flex-wrap gap-6 text-sm text-[#8B7D6B]">
          <a href="/privacy" className="transition-colors hover:text-[#2C2420]">
            Конфиденциальность
          </a>
          <a href="/terms" className="transition-colors hover:text-[#2C2420]">
            Условия использования
          </a>
          <a href="/cookies" className="transition-colors hover:text-[#2C2420]">
            Cookie
          </a>
        </div>
      </div>
    </footer>
  );
}