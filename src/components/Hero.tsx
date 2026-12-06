import Image from "next/image";
import { site } from "@/lib/site";
import { withBase } from "@/lib/assetPath";

/* ───────────── НАСТРОЙКИ ГЛАВНОГО ЭКРАНА (меняй только здесь) ─────────────
   Фото положи в папку public/ и впиши имя файла в image.
   Если файла нет, показывается обычный светлый фон. */
const HERO = {
  image: "/hero.png",
  alt: "Кофейня OXOFOXO",

  // Положение фото, если его обрезает: "center", "top", "bottom", "left", "70% 30%"
  position: "center",

  // Обработка фото (1 = без изменений)
  brightness: 0.9, // экспозиция: < 1 темнее, > 1 светлее
  contrast: 1.05, // контраст
  saturate: 0.8, // насыщенность цвета (0 = чёрно-белое)
  grayscale: 0, // 0–1: доля чёрно-белого
  blur: 0, // размытие в пикселях (0 = нет)
  opacity: 1, // прозрачность фото 0–1 (проступает цвет фона секции)

  // Цветной слой поверх фото: холодный оттенок и затемнение под текст
  overlayColor: "#0e1318",
  overlayOpacity: 0.35, // 0 = без слоя, 1 = сплошной цвет

  // "light" — белый текст (для тёмного фото), "dark" — чёрный (для светлого)
  textTone: "light" as "light" | "dark",

  // Высота блока
  minHeight: "80svh",
};
/* ────────────────────────────────────────────────────────────────────── */

export default function Hero() {
  const light = HERO.textTone === "light";

  const filter = [
    `brightness(${HERO.brightness})`,
    `contrast(${HERO.contrast})`,
    `saturate(${HERO.saturate})`,
    `grayscale(${HERO.grayscale})`,
    HERO.blur > 0 ? `blur(${HERO.blur}px)` : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <section
      id="top"
      className={`relative isolate overflow-hidden bg-taupe ${
        light ? "text-white" : "text-espresso"
      }`}
    >
      {/* Фото */}
      <Image
        src={withBase(HERO.image)}
        alt={HERO.alt}
        fill
        priority
        sizes="100vw"
        className="-z-20 object-cover"
        style={{
          objectPosition: HERO.position,
          filter,
          opacity: HERO.opacity,
          // при размытии края светлеют, чуть увеличиваем фото
          transform: HERO.blur > 0 ? "scale(1.08)" : undefined,
        }}
      />

      {/* Цветной слой */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10"
        style={{
          backgroundColor: HERO.overlayColor,
          opacity: HERO.overlayOpacity,
        }}
      />

      <div
        className="mx-auto flex max-w-6xl flex-col items-center justify-center px-4 py-20 text-center sm:px-6"
        style={{ minHeight: HERO.minHeight }}
      >
        <p className={`eyebrow mb-8 ${light ? "text-white/80!" : ""}`}>
          Кофейня
        </p>
        <h1 className="font-display text-5xl font-light tracking-[0.12em] sm:text-8xl">
          {site.name}
        </h1>
        <p
          className={`mx-auto mt-8 max-w-md text-sm leading-relaxed sm:text-base ${
            light ? "text-white/85" : "text-muted"
          }`}
        >
          {site.tagline}
        </p>
        <div className="mt-12 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <a
            href="#menu"
            className={`rounded-lg px-8 py-4 text-center text-xs font-semibold uppercase tracking-[0.18em] transition ${
              light
                ? "bg-white text-espresso hover:bg-white/85"
                : "bg-espresso text-cream hover:bg-caramel"
            }`}
          >
            Меню
          </a>
          <a
            href="#locations"
            className={`rounded-lg border px-8 py-4 text-center text-xs font-semibold uppercase tracking-[0.18em] transition ${
              light
                ? "border-white hover:bg-white hover:text-espresso"
                : "border-espresso hover:bg-espresso hover:text-cream"
            }`}
          >
            Наши точки
          </a>
        </div>
      </div>
    </section>
  );
}