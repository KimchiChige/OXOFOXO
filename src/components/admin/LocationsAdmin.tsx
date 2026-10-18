"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  addLocation,
  deleteLocation,
  getLocations,
  updateLocation,
  type Location,
  type LocationInput,
} from "@/lib/locations";
import { btnDanger, btnGhost, btnPrimary, inputCls, labelCls } from "./ui";

interface FormProps {
  initial: Location | null;
  nextOrder: number;
  onCancel: () => void;
  onSaved: () => void;
}

function LocationForm({ initial, nextOrder, onCancel, onSaved }: FormProps) {
  const [name, setName] = useState(initial?.name ?? "");
  const [address, setAddress] = useState(initial?.address ?? "");
  const [phone, setPhone] = useState(initial?.phone ?? "");
  const [hours, setHours] = useState(initial?.hours ?? "");
  const [mapSrc, setMapSrc] = useState(initial?.mapSrc ?? "");
  const [order, setOrder] = useState(String(initial?.order ?? nextOrder));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    if (!name.trim() || !address.trim()) {
      setError("Укажите название и адрес.");
      return;
    }

    const data: LocationInput = {
      name: name.trim(),
      address: address.trim(),
      phone: phone.trim(),
      hours: hours.trim(),
      mapSrc: mapSrc.trim().replace(/&amp;/g, "&"),
      order: Number(order) || 0,
    };

    setSaving(true);
    try {
      if (initial) {
        await updateLocation(initial.id, data);
      } else {
        await addLocation(data);
      }
      onSaved();
    } catch {
      setError("Не удалось сохранить. Проверьте вход и правила Firestore.");
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-2xl border border-latte/40 bg-white/70 p-4 sm:p-5"
    >
      <h2 className="font-display text-xl font-bold">
        {initial ? "Редактирование адреса" : "Новый адрес"}
      </h2>

      <div>
        <label className={labelCls}>Короткое название (на кнопке)</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Центр"
          className={inputCls}
          required
        />
      </div>

      <div>
        <label className={labelCls}>Адрес</label>
        <input
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          className={inputCls}
          required
        />
      </div>

      <div>
        <label className={labelCls}>Телефон</label>
        <input
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="+7 (900) 000-00-00"
          className={inputCls}
        />
      </div>

      <div>
        <label className={labelCls}>Часы работы</label>
        <textarea
          value={hours}
          onChange={(e) => setHours(e.target.value)}
          rows={3}
          placeholder={"Пн–Пт: 08:00–21:00\nСб–Вс: 09:00–22:00"}
          className={inputCls}
        />
      </div>

      <div>
        <label className={labelCls}>Ссылка на карту (src из iframe)</label>
        <input
          value={mapSrc}
          onChange={(e) => setMapSrc(e.target.value)}
          className={inputCls}
        />
      </div>

      <div>
        <label className={labelCls}>Порядок (меньше = левее)</label>
        <input
          value={order}
          onChange={(e) => setOrder(e.target.value)}
          inputMode="numeric"
          className={inputCls}
        />
      </div>

      {error && <p className="text-sm text-red-700">{error}</p>}

      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={saving} className={btnPrimary}>
          {saving ? "Сохраняем…" : "Сохранить"}
        </button>
        <button type="button" onClick={onCancel} className={btnGhost}>
          Отмена
        </button>
      </div>
    </form>
  );
}

export default function LocationsAdmin() {
  const [items, setItems] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<Location | "new" | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const reload = () => setReloadKey((k) => k + 1);

  useEffect(() => {
    let cancelled = false;
    getLocations()
      .then((data) => {
        if (cancelled) return;
        setItems(data);
        setError("");
      })
      .catch(() => {
        if (!cancelled) {
          setError("Не удалось загрузить данные. Проверьте правила Firestore.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  async function handleDelete(item: Location) {
    const ok = window.confirm(
      `Удалить адрес «${item.name}»? Авторские напитки, привязанные только к нему, перестанут показываться на сайте.`,
    );
    if (!ok) return;
    try {
      await deleteLocation(item.id);
      reload();
    } catch {
      setError("Не удалось удалить адрес.");
    }
  }

  if (editing) {
    return (
      <LocationForm
        key={editing === "new" ? "new" : editing.id}
        initial={editing === "new" ? null : editing}
        nextOrder={items.length + 1}
        onCancel={() => setEditing(null)}
        onSaved={() => {
          reload();
          setEditing(null);
        }}
      />
    );
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-xl font-bold">Адреса</h2>
        <button onClick={() => setEditing("new")} className={btnPrimary}>
          + Добавить
        </button>
      </div>

      {error && <p className="mb-3 text-sm text-red-700">{error}</p>}

      {loading ? (
        <p className="text-espresso/70">Загрузка…</p>
      ) : items.length === 0 ? (
        <p className="text-espresso/70">Адресов пока нет.</p>
      ) : (
        <ul className="space-y-2">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex flex-col gap-3 rounded-xl border border-latte/40 bg-white/60 p-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between"
            >
              <div className="min-w-0 break-words">
                <p className="font-semibold">{item.name}</p>
                <p className="text-sm text-espresso/70">{item.address}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button onClick={() => setEditing(item)} className={btnGhost}>
                  Изменить
                </button>
                <button onClick={() => handleDelete(item)} className={btnDanger}>
                  Удалить
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}