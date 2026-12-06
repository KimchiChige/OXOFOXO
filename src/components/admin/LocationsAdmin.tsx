"use client";

import {
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import Image from "next/image";
import {
  addLocation,
  deleteLocation,
  getLocations,
  updateLocation,
  type Location,
  type LocationInput,
} from "@/lib/locations";
import { uploadImage } from "@/lib/uploadImage";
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
  const [coords, setCoords] = useState(
    initial?.lat != null && initial?.lon != null
      ? `${initial.lat}, ${initial.lon}`
      : "",
  );
  const [order, setOrder] = useState(String(initial?.order ?? nextOrder));
  const [images, setImages] = useState<string[]>(initial?.images ?? []);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [error, setError] = useState("");

  async function handleFiles(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length === 0) return;

    setUploadError("");
    setUploading(true);
    const added: string[] = [];
    try {
      for (const file of files) {
        if (!file.type.startsWith("image/")) {
          throw new Error("Выберите изображения (JPG, PNG или WebP).");
        }
        if (file.size > 10 * 1024 * 1024) {
          throw new Error(`Файл «${file.name}» больше 10 МБ.`);
        }
        added.push(await uploadImage(file, "wide"));
      }
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Не удалось загрузить фото.",
      );
    } finally {
      // Уже загруженные фото оставляем, даже если на одном из файлов ошибка
      if (added.length > 0) setImages((prev) => [...prev, ...added]);
      setUploading(false);
    }
  }

  function makeCover(index: number) {
    setImages((prev) => [prev[index], ...prev.filter((_, i) => i !== index)]);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    if (!name.trim() || !address.trim()) {
      setError("Укажите название и адрес.");
      return;
    }

    // Координаты из Яндекс Карт: «55.7001, 37.5802» (широта, долгота)
    let lat: number | null = null;
    let lon: number | null = null;
    if (coords.trim()) {
      const parts = coords
        .trim()
        .replace(/[;]/g, ",")
        .split(/[,\s]+/)
        .map((x) => Number(x.replace(",", ".")));
      if (
        parts.length !== 2 ||
        parts.some((x) => !Number.isFinite(x)) ||
        Math.abs(parts[0]) > 90 ||
        Math.abs(parts[1]) > 180
      ) {
        setError("Координаты нужны в виде «55.7001, 37.5802».");
        return;
      }
      [lat, lon] = parts;
    }

    const data: LocationInput = {
      name: name.trim(),
      address: address.trim(),
      phone: phone.trim(),
      hours: hours.trim(),
      // Старое поле карты больше не редактируется, но значение сохраняем
      mapSrc: initial?.mapSrc ?? "",
      order: Number(order) || 0,
      images,
      lat,
      lon,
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
      className="space-y-5 rounded-2xl border border-latte/60 bg-white p-4 sm:p-5"
    >
      <h2 className="font-display text-xl font-semibold tracking-tight">
        {initial ? "Редактирование адреса" : "Новый адрес"}
      </h2>

      <div>
        <label className={labelCls}>Название точки</label>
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
        <label className={labelCls}>Координаты (для маршрута и общей карты)</label>
        <input
          value={coords}
          onChange={(e) => setCoords(e.target.value)}
          placeholder="55.7001, 37.5802"
          inputMode="decimal"
          className={inputCls}
        />
        <p className="mt-1 text-xs text-muted">
          В Яндекс Картах кликните по точке правой кнопкой мыши и скопируйте
          координаты. Без них маршрут строится по адресу, а на общей карте
          точки не будет.
        </p>
      </div>

      <div>
        <label className={labelCls}>Фото точки</label>
        {images.length > 0 && (
          <ul className="mb-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {images.map((src, i) => (
              <li key={src} className="min-w-0">
                <div className="relative aspect-4/3 overflow-hidden rounded-xl border border-latte/60 bg-mist">
                  <Image
                    src={src}
                    alt=""
                    fill
                    sizes="200px"
                    unoptimized
                    className="object-cover"
                  />
                  {i === 0 && (
                    <span className="absolute left-0 top-0 rounded-br-lg bg-espresso px-2 py-1 text-[0.6875rem] uppercase tracking-widest text-cream">
                      Главное
                    </span>
                  )}
                </div>
                <div className="mt-1 flex flex-wrap gap-x-3 text-sm">
                  {i !== 0 && (
                    <button
                      type="button"
                      onClick={() => makeCover(i)}
                      className="hover:underline"
                    >
                      Сделать главным
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      setImages((prev) => prev.filter((_, idx) => idx !== i))
                    }
                    className="text-red-700 hover:underline"
                  >
                    Убрать
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
        <label
          className={`${btnGhost} inline-block cursor-pointer ${
            uploading ? "opacity-50" : ""
          }`}
        >
          {uploading ? "Загружаем…" : "+ Добавить фото"}
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFiles}
            disabled={uploading}
            className="sr-only"
          />
        </label>
        <p className="mt-1 text-xs text-muted">
          Можно выбрать сразу несколько. Фото обрезается до 4:3 и сжимается.
          Первое фото — главное. Нажмите «Сохранить», чтобы применить.
        </p>
        {uploadError && (
          <p className="mt-1 text-sm text-red-700">{uploadError}</p>
        )}
      </div>

      <div>
        <label className={labelCls}>Порядок (меньше = раньше)</label>
        <input
          value={order}
          onChange={(e) => setOrder(e.target.value)}
          inputMode="numeric"
          className={inputCls}
        />
      </div>

      {error && <p className="text-sm text-red-700">{error}</p>}

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={saving || uploading}
          className={btnPrimary}
        >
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
      `Удалить точку «${item.name}»?`,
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
        <h2 className="font-display text-xl font-semibold tracking-tight">Наши точки</h2>
        <button onClick={() => setEditing("new")} className={btnPrimary}>
          + Добавить
        </button>
      </div>

      {error && <p className="mb-3 text-sm text-red-700">{error}</p>}

      {loading ? (
        <p className="text-muted">Загрузка…</p>
      ) : items.length === 0 ? (
        <p className="text-muted">Адресов пока нет.</p>
      ) : (
        <ul className="space-y-2">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex flex-col gap-3 rounded-xl border border-latte/60 bg-white p-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 items-center gap-3 wrap-break-word">
                <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-md border border-latte/60 bg-mist">
                  {item.images[0] && (
                    <Image
                      src={item.images[0]}
                      alt=""
                      fill
                      sizes="64px"
                      unoptimized
                      className="object-cover"
                    />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="font-semibold">{item.name}</p>
                  <p className="text-sm text-muted">
                    {item.address}
                    {item.images.length > 0 && ` · фото: ${item.images.length}`}
                  </p>
                </div>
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