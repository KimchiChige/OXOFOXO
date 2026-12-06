"use client";

import { useState } from "react";
import Link from "next/link";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import MenuAdmin from "./MenuAdmin";
import LocationsAdmin from "./LocationsAdmin";
import ReviewsAdmin from "./ReviewsAdmin";
import { btnGhost } from "./ui";

type Tab = "menu" | "locations" | "reviews";

const TABS: { key: Tab; label: string }[] = [
  { key: "menu", label: "Меню" },
  { key: "locations", label: "Адреса" },
  { key: "reviews", label: "Отзывы" },
];

export default function AdminPanel({ email }: { email: string }) {
  const [tab, setTab] = useState<Tab>("menu");

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:py-8">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3 sm:mb-8">
        <div className="min-w-0 break-all">
          <h1 className="font-display text-2xl font-semibold tracking-tight">Админка</h1>
          <p className="text-sm text-muted">{email}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/" target="_blank" className={btnGhost}>
            Открыть сайт
          </Link>
          <button onClick={() => signOut(auth)} className={btnGhost}>
            Выйти
          </button>
        </div>
      </header>

      <div className="mb-6 grid grid-cols-3 gap-2 sm:flex sm:flex-wrap">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`rounded-lg border px-3 py-2.5 text-sm font-semibold transition sm:px-5 sm:py-2 ${
              tab === t.key
                ? "border-espresso bg-espresso text-cream"
                : "border-latte hover:border-espresso"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "menu" && <MenuAdmin />}
      {tab === "locations" && <LocationsAdmin />}
      {tab === "reviews" && <ReviewsAdmin />}

      <p className="mt-10 text-xs text-muted">
        Изменения на сайте появляются в течение минуты.
      </p>
    </div>
  );
}