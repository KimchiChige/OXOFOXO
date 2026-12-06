"use client";

import { useState } from "react";
import Image from "next/image";
import type { MenuItem } from "@/lib/menu";
import { withBase } from "@/lib/assetPath";

function formatVolume(volume: string) {
  return volume ? `${volume.replace(".", ",")} л` : "";
}

export default function MenuCard({ item }: { item: MenuItem }) {
  const [sizeIndex, setSizeIndex] = useState(0);

  const current = item.sizes[sizeIndex] ?? item.sizes[0];
  const hasChoice = item.sizes.length > 1;

  return (
    <li className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-latte/60 bg-white">
      <div className="relative aspect-4/5 overflow-hidden bg-mist">
        {item.image ? (
          <Image
            src={withBase(item.image)}
            alt={item.name}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
            // Загруженные через админку фото уже сжаты, оптимизатор не нужен
            unoptimized={item.image.startsWith("/uploads/")}
            className="object-cover transition duration-700 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <span className="font-display text-xs font-semibold tracking-[0.3em] text-latte">
              OXOFOXO
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <h4 className="text-sm font-medium leading-snug sm:text-[0.9375rem]">
          {item.name}
        </h4>
        {item.description && (
          <p className="mt-1 text-xs leading-relaxed text-muted sm:text-[0.8125rem]">
            {item.description}
          </p>
        )}

        {hasChoice && (
          <div
            role="group"
            aria-label={`Объём: ${item.name}`}
            className="mt-3 flex flex-wrap gap-1.5"
          >
            {item.sizes.map((size, i) => (
              <button
                key={size.volume}
                type="button"
                aria-pressed={i === sizeIndex}
                onClick={() => setSizeIndex(i)}
                className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition ${
                  i === sizeIndex
                    ? "border-espresso bg-espresso text-cream"
                    : "border-latte text-muted hover:border-espresso hover:text-espresso"
                }`}
              >
                {formatVolume(size.volume)}
              </button>
            ))}
          </div>
        )}

        {current && (
          <p className="mt-auto pt-4 text-sm font-medium tabular-nums sm:text-base">
            {current.price} ₽
          </p>
        )}
      </div>
    </li>
  );
}