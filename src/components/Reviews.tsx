import type { Location } from "@/lib/locations";
import type { Review } from "@/lib/reviews";
import ReviewForm from "./ReviewForm";
import Reveal from "@/components/Reveal";

const MAX_SHOWN = 12;

function plural(n: number) {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return "отзыв";
  if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return "отзыва";
  return "отзывов";
}

function Stars({ value }: { value: number }) {
  return (
    <span className="whitespace-nowrap text-espresso" aria-label={`${value} из 5`}>
      {"★".repeat(value)}
      <span className="text-latte/60">{"★".repeat(5 - value)}</span>
    </span>
  );
}

export default function Reviews({
  reviews,
  locations,
}: {
  reviews: Review[];
  locations: Location[];
}) {
  const count = reviews.length;
  const average = count
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / count
    : 0;

  return (
    <section id="reviews" className="scroll-mt-16 bg-cream">
      <Reveal className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <p className="eyebrow mb-4 text-center">Гости о нас</p>
        <h2 className="mb-4 text-center font-display text-3xl font-light tracking-tight sm:text-5xl">
          Отзывы
        </h2>

        {count > 0 && (
          <p className="mb-12 text-center text-sm text-muted">
            <span className="text-espresso">★</span>{" "}
            {average.toFixed(1).replace(".", ",")} · {count} {plural(count)}
          </p>
        )}

        {count === 0 ? (
          <p className="mb-12 text-center text-muted">
            Пока нет отзывов. Станьте первым!
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {reviews.slice(0, MAX_SHOWN).map((review) => {
              const place = locations.find((l) => l.id === review.locationId);
              const date = review.createdAt
                ? new Date(review.createdAt).toLocaleDateString("ru-RU", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })
                : "";

              return (
                <article
                  key={review.id}
                  className="min-w-0 rounded-2xl border border-latte/60 bg-white p-5 sm:p-6"
                >
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold">{review.name}</p>
                    <Stars value={review.rating} />
                  </div>
                  <p className="whitespace-pre-line text-sm leading-relaxed sm:text-base">
                    {review.text}
                  </p>
                  {(place || date) && (
                    <p className="mt-4 text-xs text-muted">
                      {[place?.name, date].filter(Boolean).join(" · ")}
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        )}

        <div className="mx-auto mt-12 max-w-xl rounded-2xl border border-latte/60 bg-white p-5 sm:mt-16 sm:p-8">
          <ReviewForm locations={locations} />
        </div>
      </Reveal>
    </section>
  );
}