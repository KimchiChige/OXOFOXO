"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import type { Location } from "@/lib/locations";
import { routeUrl } from "@/lib/yandex";
import { withBase } from "@/lib/assetPath";

export default function LocationCard({ loc }: { loc: Location }) {
  const [index, setIndex] = useState(0);
  const scroller = useRef<HTMLDivElement>(null);

  const count = loc.images.length;
  const title = loc.name || loc.address;
  const showAddress = loc.address && loc.address !== loc.name;

  function onScroll() {
    const el = scroller.current;
    if (!el || el.clientWidth === 0) return;
    setIndex(Math.round(el.scrollLeft / el.clientWidth));
  }

  function go(dir: 1 | -1) {
    const el = scroller.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth, behavior: "smooth" });
  }

  return (
    <article className="flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-latte/60 bg-white">
      <div className="relative aspect-4/3 overflow-hidden bg-mist">
        {count > 0 ? (
          <>
            <div
              ref={scroller}
              onScroll={onScroll}
              className="no-scrollbar flex h-full snap-x snap-mandatory overflow-x-auto"
            >
              {loc.images.map((src, i) => (
                <div
                  key={src}
                  className="relative h-full w-full shrink-0 snap-center"
                >
                  <Image
                    src={withBase(src)}
                    alt={`${title}, фото ${i + 1}`}
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                    unoptimized={src.startsWith("/uploads/")}
                    className="object-cover"
                  />
                </div>
              ))}
            </div>

            {count > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label="Предыдущее фото"
                  className="absolute left-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-espresso transition hover:bg-white"
                >
                  ‹
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label="Следующее фото"
                  className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-espresso transition hover:bg-white"
                >
                  ›
                </button>
                <p className="absolute bottom-2 right-2 rounded-md bg-white/85 px-2 py-1 text-[0.6875rem] tabular-nums tracking-widest">
                  {Math.min(index + 1, count)} / {count}
                </p>
              </>
            )}
          </>
        ) : (
          <div className="flex h-full items-center justify-center">
            <span className="font-display text-xs font-semibold tracking-[0.3em] text-latte">
              OXOFOXO
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-5 p-5 sm:p-6">
        <div>
          <h3 className="font-display text-xl font-medium tracking-tight">
            {title}
          </h3>
          {showAddress && (
            <p className="mt-1 text-sm text-muted">{loc.address}</p>
          )}
        </div>

        {loc.hours && (
          <div>
            <p className="eyebrow mb-2">Часы работы</p>
            <p className="whitespace-pre-line text-sm leading-relaxed">
              {loc.hours}
            </p>
          </div>
        )}

        {loc.phone && (
          <div>
            <p className="eyebrow mb-2">Телефон</p>
            <a
              href={`tel:${loc.phone.replace(/[^\d+]/g, "")}`}
              className="text-sm transition hover:text-caramel"
            >
              {loc.phone}
            </a>
          </div>
        )}

        <a
          href={routeUrl(loc)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-auto rounded-lg border border-espresso px-4 py-3 text-center text-xs font-semibold uppercase tracking-[0.18em] transition hover:bg-espresso hover:text-cream"
        >
          На карте
        </a>
      </div>
    </article>
  );
}