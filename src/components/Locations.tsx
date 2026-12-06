import type { Location } from "@/lib/locations";
import { site } from "@/lib/site";
import LocationCard from "@/components/LocationCard";
import Reveal from "@/components/Reveal";
import { overviewMapSrc } from "@/lib/yandex";

export default function Locations({ locations }: { locations: Location[] }) {
  const socials = [
    { href: site.telegram, label: "Telegram" },
    { href: site.instagram, label: "Instagram" },
  ].filter((s) => s.href);
  const mapSrc = overviewMapSrc(locations);

  return (
    <section id="locations" className="scroll-mt-16 bg-mist">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <Reveal>
        <p className="eyebrow mb-4 text-center">Адреса</p>
        <h2 className="mb-12 text-center font-display text-3xl font-light tracking-tight sm:mb-16 sm:text-5xl">
          Наши точки
        </h2>
        </Reveal>

        {locations.length === 0 ? (
          <p className="text-center text-muted">Адреса скоро появятся.</p>
        ) : (
          <div className="grid gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
            {locations.map((loc, i) => (
              <Reveal key={loc.id} className="h-full" delay={(i % 3) * 120}>
                <LocationCard loc={loc} />
              </Reveal>
            ))}
          </div>
        )}

        {mapSrc && (
          <Reveal className="mt-12 sm:mt-16">
            <p className="eyebrow mb-4 text-center">Все точки на карте</p>
            <div className="overflow-hidden rounded-2xl border border-latte/60 bg-white">
              <iframe
                src={mapSrc}
                title="Все точки OXOFOXO на карте"
                loading="lazy"
                className="block h-80 w-full sm:h-[440px]"
              />
            </div>
          </Reveal>
        )}

        {socials.length > 0 && (
          <div className="mt-12 flex flex-wrap justify-center gap-3 sm:mt-16">
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border border-espresso px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] transition hover:bg-espresso hover:text-cream"
              >
                {s.label}
              </a>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}