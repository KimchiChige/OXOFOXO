"use client";

import { useState } from "react";
import { site } from "@/lib/site";

const links = [
  { href: "#about", label: "О нас" },
  { href: "#menu", label: "Меню" },
  { href: "#contacts", label: "Контакты" },
  { href: "#reviews", label: "Отзывы" },
];

export default function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-latte/30 bg-cream/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
        <a
          href="#top"
          onClick={() => setOpen(false)}
          className="font-display text-xl font-bold"
        >
          {site.name}
        </a>

        {/* Компьютер и планшет: ссылки в строку */}
        <nav className="hidden gap-6 text-sm font-medium sm:flex">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="hover:text-caramel">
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
          className="-mr-2 flex h-11 w-11 items-center justify-center rounded-full hover:bg-latte/30 sm:hidden"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            {open ? (
              <path d="M6 6l12 12M18 6L6 18" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" />
            )}
          </svg>
        </button>
      </div>

      {open && (
        <nav
          id="mobile-nav"
          className="border-t border-latte/30 bg-cream px-4 pb-3 sm:hidden"
        >
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block border-b border-latte/20 py-3 text-base font-medium last:border-b-0 active:text-caramel"
            >
              {l.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}