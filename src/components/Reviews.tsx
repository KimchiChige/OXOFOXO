import type { Location } from "@/lib/locations";
import type { Review } from "@/lib/reviews";
import ReviewForm from "./ReviewForm";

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
    <span className="whitespace-nowrap text-caramel" aria-label={`${value} из 5`}>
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
    <section id="reviews" className="scroll-mt-16 bg-latte/20">
      <div className="mx-auto max-w-5xl px-4 py-12 sm:py-16">
        <h2 className="mb-2 text-center font-display text-3xl font-bold">
          Отзывы
        </h2>

        {count > 0 && (
          <p className="mb-10 text-center text-espresso/70">
            <span className="text-caramel">★</span>{" "}
            {average.toFixed(1).replace(".", ",")} · {count} {plural(count)}
          </p>
        )}

        {count === 0 ? (
          <p className="mb-10 text-center text-espresso/70">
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
                  className="min-w-0 rounded-2xl border border-latte/30 bg-white/70 p-4 sm:p-5"
                >
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <p className="font-semibold">{review.name}</p>
                    <Stars value={review.rating} />
                  </div>
                  <p className="whitespace-pre-line leading-relaxed">
                    {review.text}
                  </p>
                  {(place || date) && (
                    <p className="mt-3 text-xs text-espresso/60">
                      {[place?.name, date].filter(Boolean).join(" · ")}
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        )}

        <div className="mx-auto mt-10 max-w-xl rounded-2xl border border-latte/40 bg-white/70 p-4 sm:mt-12 sm:p-5">
          <ReviewForm locations={locations} />
        </div>
      </div>
    </section>
  );
}