"use client";

import { useState, type FormEvent } from "react";
import type { Location } from "@/lib/locations";
import { addReview } from "@/lib/reviews";

const inputCls =
  "w-full min-w-0 rounded-lg border border-latte bg-white px-3 py-2.5 text-base outline-none transition sm:py-2 sm:text-sm focus:border-espresso";

type Status = "idle" | "sending" | "done";

export default function ReviewForm({ locations }: { locations: Location[] }) {
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [rating, setRating] = useState(5);
  const [locationId, setLocationId] = useState("");
  const [trap, setTrap] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    // Ловушка для ботов: настоящий человек это поле не видит и не заполняет
    if (trap) {
      setStatus("done");
      return;
    }

    const cleanName = name.trim();
    const cleanText = text.trim();
    if (!cleanName || !cleanText) {
      setError("Заполните имя и текст отзыва.");
      return;
    }

    setStatus("sending");
    try {
      await addReview({
        name: cleanName,
        text: cleanText,
        rating,
        locationId,
      });
      setName("");
      setText("");
      setRating(5);
      setLocationId("");
      setStatus("done");
    } catch {
      setStatus("idle");
      setError("Не удалось отправить отзыв. Попробуйте позже.");
    }
  }

  if (status === "done") {
    return (
      <div className="text-center">
        <p className="text-lg font-semibold">Спасибо за отзыв!</p>
        <p className="mt-1 text-sm text-muted">
          Он появится на сайте после проверки.
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-4 rounded-lg border border-espresso px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] transition hover:bg-espresso hover:text-cream"
        >
          Написать ещё один
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="text-center font-display text-2xl font-light tracking-tight">
        Оставить отзыв
      </h3>

      <div>
        <p className="mb-1 text-sm font-medium">Оценка</p>
        <div className="flex gap-0.5" role="group" aria-label="Оценка">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setRating(n)}
              aria-label={`${n} из 5`}
              aria-pressed={n === rating}
              className={`flex h-11 w-11 items-center justify-center text-3xl leading-none transition sm:h-10 sm:w-10 ${
                n <= rating ? "text-espresso" : "text-latte/70"
              }`}
            >
              ★
            </button>
          ))}
        </div>
      </div>

      <div>
        <label htmlFor="review-name" className="mb-1 block text-sm font-medium">
          Ваше имя
        </label>
        <input
          id="review-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={60}
          autoComplete="given-name"
          className={inputCls}
          required
        />
      </div>

      {locations.length > 0 && (
        <div>
          <label
            htmlFor="review-location"
            className="mb-1 block text-sm font-medium"
          >
            Адрес (необязательно)
          </label>
          <select
            id="review-location"
            value={locationId}
            onChange={(e) => setLocationId(e.target.value)}
            className={inputCls}
          >
            <option value="">Не указывать</option>
            {locations.map((loc) => (
              <option key={loc.id} value={loc.id}>
                {loc.name}: {loc.address}
              </option>
            ))}
          </select>
        </div>
      )}

      <div>
        <label htmlFor="review-text" className="mb-1 block text-sm font-medium">
          Отзыв
        </label>
        <textarea
          id="review-text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={1000}
          rows={4}
          className={inputCls}
          required
        />
      </div>

      {/* Скрытое поле-ловушка для ботов */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="review-website">Не заполняйте это поле</label>
        <input
          id="review-website"
          value={trap}
          onChange={(e) => setTrap(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      {error && <p className="text-sm text-red-700">{error}</p>}

      <button
        type="submit"
        disabled={status === "sending"}
        className="w-full rounded-lg bg-espresso px-5 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-cream transition hover:bg-caramel disabled:opacity-50"
      >
        {status === "sending" ? "Отправляем…" : "Отправить отзыв"}
      </button>

      <p className="text-center text-xs text-muted">
        Отправляя отзыв, вы соглашаетесь на публикацию имени и текста на сайте
        после проверки.
      </p>
    </form>
  );
}