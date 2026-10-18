"use client";

import { useState } from "react";
import Image from "next/image";
import type { MenuItem } from "@/lib/menu";

function formatVolume(volume: string) {
  return volume ? `${volume.replace(".", ",")} л` : "";
}

export default function MenuCard({ item }: { item: MenuItem }) {
  const [sizeIndex, setSizeIndex] = useState(0);

  const current = item.sizes[sizeIndex] ?? item.sizes[0];
  const hasChoice = item.sizes.length > 1;

  return (
    <li className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-latte/30 bg-white/60 shadow-sm">
      <div className="relative aspect-square bg-latte/20">
        {item.image ? (
          <Image
            src={item.image}
            alt={item.name}
            fill
            sizes="(min-width: 768px) 33vw, 50vw"
            // Загруженные через админку фото уже сжаты, оптимизатор не нужен
            unoptimized={item.image.startsWith("/uploads/")}
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-5xl">
            ☕
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <h4 className="text-sm font-semibold leading-snug sm:text-base">{item.name}</h4>
        {item.description && (
          <p className="mt-1 text-xs text-espresso/70 sm:text-sm">{item.description}</p>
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
                className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                  i === sizeIndex
                    ? "border-espresso bg-espresso text-cream"
                    : "border-latte text-espresso hover:bg-latte/30"
                }`}
              >
                {formatVolume(size.volume)}
              </button>
            ))}
          </div>
        )}

        {current && (
          <p className="mt-auto pt-3 text-base font-semibold text-caramel sm:text-lg">
            {current.price} ₽
          </p>
        )}
      </div>
    </li>
  );
}