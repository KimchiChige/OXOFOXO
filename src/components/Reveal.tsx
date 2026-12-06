"use client";

import { useEffect, useRef, type ReactNode } from "react";

/* Плавное появление блока при прокрутке вниз.
   Работает только на компьютере (экран от 1024 px) и у тех, кто не отключил
   анимацию в системе. На телефоне и без JS всё просто показывается сразу.
   Настройки скорости и сдвига: в src/app/globals.css (блок [data-reveal]). */
export default function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  // Задержка в мс: для каскада карточек
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const enabled = window.matchMedia(
      "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
    ).matches;
    if (!enabled) return;

    // Блок уже на экране (например, после перезагрузки) — не прячем
    if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return;

    el.dataset.reveal = "hidden";
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.dataset.reveal = "shown";
          io.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={className}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  );
}