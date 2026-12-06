"use client";

import { useEffect, useState } from "react";
import { getLocations, type Location } from "@/lib/locations";
import {
  deleteReview,
  getAllReviews,
  setReviewStatus,
  type Review,
  type ReviewStatus,
} from "@/lib/reviews";
import { btnDanger, btnGhost, btnPrimary } from "./ui";

const FILTERS: { key: ReviewStatus; label: string }[] = [
  { key: "pending", label: "На проверке" },
  { key: "approved", label: "Опубликованные" },
  { key: "rejected", label: "Отклонённые" },
];

export default function ReviewsAdmin() {
  const [items, setItems] = useState<Review[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<ReviewStatus>("pending");
  const [reloadKey, setReloadKey] = useState(0);

  const reload = () => setReloadKey((k) => k + 1);

  useEffect(() => {
    let cancelled = false;
    Promise.all([getAllReviews(), getLocations()])
      .then(([r, l]) => {
        if (cancelled) return;
        setItems(r);
        setLocations(l);
        setError("");
      })
      .catch(() => {
        if (!cancelled) {
          setError("Не удалось загрузить отзывы. Проверьте правила Firestore.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  async function changeStatus(review: Review, status: ReviewStatus) {
    try {
      await setReviewStatus(review.id, status);
      reload();
    } catch {
      setError("Не удалось изменить статус отзыва.");
    }
  }

  async function handleDelete(review: Review) {
    if (!window.confirm(`Удалить отзыв от «${review.name}» навсегда?`)) return;
    try {
      await deleteReview(review.id);
      reload();
    } catch {
      setError("Не удалось удалить отзыв.");
    }
  }

  const counts: Record<ReviewStatus, number> = {
    pending: items.filter((r) => r.status === "pending").length,
    approved: items.filter((r) => r.status === "approved").length,
    rejected: items.filter((r) => r.status === "rejected").length,
  };
  const visible = items.filter((r) => r.status === filter);

  return (
    <div>
      <h2 className="mb-4 font-display text-xl font-semibold tracking-tight">Отзывы</h2>

      <div className="mb-5 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`rounded-lg border px-4 py-2.5 text-sm font-semibold transition sm:py-2 ${
              filter === f.key
                ? "border-espresso bg-espresso text-cream"
                : "border-latte hover:border-espresso"
            }`}
          >
            {f.label} ({counts[f.key]})
          </button>
        ))}
      </div>

      {error && <p className="mb-3 text-sm text-red-700">{error}</p>}

      {loading ? (
        <p className="text-muted">Загрузка…</p>
      ) : visible.length === 0 ? (
        <p className="text-muted">Здесь пока пусто.</p>
      ) : (
        <ul className="space-y-3">
          {visible.map((review) => {
            const place = locations.find((l) => l.id === review.locationId);
            const date = review.createdAt
              ? new Date(review.createdAt).toLocaleString("ru-RU", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : "";

            return (
              <li
                key={review.id}
                className="min-w-0 wrap-break-word rounded-xl border border-latte/60 bg-white p-3 sm:p-4"
              >
                <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold">{review.name}</p>
                  <span className="whitespace-nowrap text-espresso">
                    {"★".repeat(review.rating)}
                    <span className="text-latte/60">
                      {"★".repeat(5 - review.rating)}
                    </span>
                  </span>
                </div>
                <p className="whitespace-pre-line">{review.text}</p>
                <p className="mt-2 text-xs text-muted">
                  {[place ? `${place.name}: ${place.address}` : "Адрес не указан", date]
                    .filter(Boolean)
                    .join(" · ")}
                </p>

                <div className="mt-3 flex flex-wrap gap-2">
                  {review.status !== "approved" && (
                    <button
                      onClick={() => changeStatus(review, "approved")}
                      className={btnPrimary}
                    >
                      Опубликовать
                    </button>
                  )}
                  {review.status !== "rejected" && (
                    <button
                      onClick={() => changeStatus(review, "rejected")}
                      className={btnGhost}
                    >
                      {review.status === "approved"
                        ? "Снять с публикации"
                        : "Отклонить"}
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(review)}
                    className={btnDanger}
                  >
                    Удалить
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}