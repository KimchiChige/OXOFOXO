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
    <li className="group flex flex-col overflow-hidden rounded-2xl border border-latte/30 bg-white/60 shadow-sm">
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
        <h4 className="font-semibold leading-snug">{item.name}</h4>
        {item.description && (
          <p className="mt-1 text-sm text-espresso/70">{item.description}</p>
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
                className={`rounded-full border px-2.5 py-1 text-xs font-semibold transition ${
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
          <p className="mt-auto pt-3 text-lg font-semibold text-caramel">
            {current.price} ₽
          </p>
        )}
      </div>
    </li>
  );
}