"use client";

import { useState } from "react";
import type { Location } from "@/lib/locations";
import type { MenuItem } from "@/lib/menu";
import { site } from "@/lib/site";
import MenuCard from "@/components/MenuCard";

interface Props {
  locations: Location[];
  menu: MenuItem[];
}

function categoryRank(category: string) {
  const i = site.categoryOrder.indexOf(category);
  return i === -1 ? 999 : i;
}

export default function LocationMenu({ locations, menu }: Props) {
  const [activeId, setActiveId] = useState(locations[0]?.id ?? "");
  const active = locations.find((l) => l.id === activeId) ?? locations[0];

  const visible = menu.filter(
    (item) =>
      !item.hidden &&
      (item.locationIds.length === 0 ||
        !active ||
        item.locationIds.includes(active.id)),
  );

  const groups = new Map<string, MenuItem[]>();
  for (const item of visible) {
    const list = groups.get(item.category) ?? [];
    list.push(item);
    groups.set(item.category, list);
  }
  const categories = Array.from(groups.entries()).sort(
    ([a], [b]) => categoryRank(a) - categoryRank(b) || a.localeCompare(b, "ru"),
  );

  return (
    <>
      {/* Меню */}
      <section id="menu" className="mx-auto max-w-5xl scroll-mt-16 px-4 py-12 sm:py-16">
        <h2 className="mb-6 text-center font-display text-3xl font-bold">
          Меню
        </h2>

        {locations.length > 1 && (
          <div
            role="tablist"
            className="mb-6 flex flex-wrap justify-center gap-2"
          >
            {locations.map((loc) => (
              <button
                key={loc.id}
                role="tab"
                aria-selected={loc.id === active?.id}
                onClick={() => setActiveId(loc.id)}
                className={`rounded-full border px-4 py-2.5 text-sm font-semibold transition sm:px-5 sm:py-2 ${
                  loc.id === active?.id
                    ? "border-espresso bg-espresso text-cream"
                    : "border-latte text-espresso hover:bg-latte/30"
                }`}
              >
                {loc.name}
              </button>
            ))}
          </div>
        )}

        {active && (
          <p className="mb-8 text-center text-sm text-espresso/70 sm:mb-12 sm:text-base">{active.address}</p>
        )}

        {categories.length === 0 ? (
          <p className="text-center text-espresso/70">Меню скоро появится.</p>
        ) : (
          <div className="space-y-10 sm:space-y-14">
            {categories.map(([category, items]) => (
              <div key={category}>
                <h3 className="mb-4 border-b border-latte pb-2 font-display text-xl text-caramel sm:mb-6 sm:text-2xl">
                  {category}
                </h3>
                <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 md:gap-6">
                  {items.map((item) => (
                    <MenuCard key={item.id} item={item} />
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Контакты выбранного адреса */}
      <section
        id="contacts"
        className="mx-auto max-w-5xl scroll-mt-16 px-4 pb-12 sm:pb-16"
      >
        <h2 className="mb-8 text-center font-display text-3xl font-bold sm:mb-10">
          Контакты
        </h2>

        {active ? (
          <div className="grid gap-8 md:grid-cols-2">
            <div className="space-y-5">
              <div>
                <p className="text-sm uppercase tracking-wide text-caramel">
                  Адрес
                </p>
                <p className="text-lg">{active.address}</p>
              </div>
              {active.phone && (
                <div>
                  <p className="text-sm uppercase tracking-wide text-caramel">
                    Телефон
                  </p>
                  <a
                    href={`tel:${active.phone.replace(/[^\d+]/g, "")}`}
                    className="text-lg hover:text-caramel"
                  >
                    {active.phone}
                  </a>
                </div>
              )}
              {active.hours && (
                <div>
                  <p className="text-sm uppercase tracking-wide text-caramel">
                    Часы работы
                  </p>
                  <p className="whitespace-pre-line text-lg">{active.hours}</p>
                </div>
              )}
              <div className="flex flex-wrap gap-3">
                {site.telegram && (
                  <a
                    href={site.telegram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full bg-espresso px-5 py-2 text-sm font-semibold text-cream hover:bg-caramel"
                  >
                    Telegram
                  </a>
                )}
                {site.instagram && (
                  <a
                    href={site.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full bg-espresso px-5 py-2 text-sm font-semibold text-cream hover:bg-caramel"
                  >
                    Instagram
                  </a>
                )}
              </div>
            </div>

            {active.mapSrc && (
              <div className="overflow-hidden rounded-2xl border border-latte/40">
                <iframe
                  key={active.id}
                  src={active.mapSrc}
                  title={`Карта: ${active.address}`}
                  loading="lazy"
                  className="block h-72 w-full sm:h-[360px]"
                />
              </div>
            )}
          </div>
        ) : (
          <p className="text-center text-espresso/70">Адреса скоро появятся.</p>
        )}
      </section>
    </>
  );
}