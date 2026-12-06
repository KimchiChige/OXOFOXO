"use client";

import { useState } from "react";
import { site } from "@/lib/site";

const links = [
  { href: "#about", label: "О нас" },
  { href: "#menu", label: "Меню" },
  { href: "#locations", label: "Наши точки" },
  { href: "#reviews", label: "Отзывы" },
];

export default function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-latte/60 bg-cream/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <a
          href="#top"
          onClick={() => setOpen(false)}
          className="font-display text-lg font-semibold tracking-[0.28em]"
        >
          {site.name}
        </a>

        {/* Компьютер и планшет: ссылки в строку */}
        <nav className="hidden gap-8 sm:flex">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-xs font-medium uppercase tracking-[0.18em] text-muted transition hover:text-espresso"
            >
              {l.label}
            </a>
          ))}
        </nav>

        {/* Телефон: кнопка-«бургер» */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Закрыть меню" : "Открыть меню"}
          className="-mr-2 flex h-11 w-11 items-center justify-center sm:hidden"
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden="true"
          >
            {open ? (
              <path d="M6 6l12 12M18 6L6 18" />
            ) : (
              <path d="M4 8h16M4 16h16" />
            )}
          </svg>
        </button>
      </div>

      {open && (
        <nav
          id="mobile-nav"
          className="border-t border-latte/60 bg-cream px-4 pb-2 sm:hidden"
        >
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block border-b border-latte/40 py-4 text-xs font-medium uppercase tracking-[0.18em] last:border-b-0"
            >
              {l.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}