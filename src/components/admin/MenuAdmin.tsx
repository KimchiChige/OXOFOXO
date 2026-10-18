"use client";

import {
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import Image from "next/image";
import { getLocations, type Location } from "@/lib/locations";
import {
  addMenuItem,
  deleteMenuItem,
  getMenu,
  updateMenuItem,
  type MenuItem,
  type MenuItemInput,
} from "@/lib/menu";
import { site } from "@/lib/site";
import { uploadImage } from "@/lib/uploadImage";
import { btnDanger, btnGhost, btnPrimary, inputCls, labelCls } from "./ui";

interface SizeRow {
  volume: string;
  price: string;
}

interface FormProps {
  initial: MenuItem | null;
  locations: Location[];
  onCancel: () => void;
  onSaved: () => void;
}

function MenuForm({ initial, locations, onCancel, onSaved }: FormProps) {
  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [category, setCategory] = useState(initial?.category ?? "");
  const [image, setImage] = useState(initial?.image ?? "");
  const [hidden, setHidden] = useState(initial?.hidden ?? false);
  const [locationIds, setLocationIds] = useState<string[]>(
    initial?.locationIds ?? [],
  );
  const [sizes, setSizes] = useState<SizeRow[]>(
    initial && initial.sizes.length > 0
      ? initial.sizes.map((s) => ({ volume: s.volume, price: String(s.price) }))
      : [{ volume: "", price: "" }],
  );
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [error, setError] = useState("");

  function updateSize(index: number, patch: Partial<SizeRow>) {
    setSizes((prev) =>
      prev.map((row, i) => (i === index ? { ...row, ...patch } : row)),
    );
  }

  function toggleLocation(id: string) {
    setLocationIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  async function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploadError("");
    if (!file.type.startsWith("image/")) {
      setUploadError("Выберите изображение (JPG, PNG или WebP).");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setUploadError("Файл больше 10 МБ.");
      return;
    }

    setUploading(true);
    try {
      setImage(await uploadImage(file));
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Не удалось загрузить фото.",
      );
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    const cleanSizes = sizes
      .filter((s) => s.price.trim() !== "")
      .map((s) => ({
        volume: s.volume.trim().replace(",", "."),
        price: Number(s.price),
      }));

    if (!name.trim() || !category.trim()) {
      setError("Укажите название и раздел.");
      return;
    }
    if (
      cleanSizes.length === 0 ||
      cleanSizes.some((s) => !Number.isFinite(s.price) || s.price < 0)
    ) {
      setError("Укажите хотя бы одну корректную цену.");
      return;
    }

    const data: MenuItemInput = {
      name: name.trim(),
      description: description.trim(),
      category: category.trim(),
      image,
      hidden,
      sizes: cleanSizes,
      locationIds,
    };

    setSaving(true);
    try {
      if (initial) {
        await updateMenuItem(initial.id, data);
      } else {
        await addMenuItem(data);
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
        {initial ? "Редактирование позиции" : "Новая позиция"}
      </h2>

      <div>
        <label className={labelCls}>Название</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={inputCls}
          required
        />
      </div>

      <div>
        <label className={labelCls}>Описание</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
          className={inputCls}
        />
      </div>

      <div>
        <label className={labelCls}>Раздел</label>
        <input
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          list="categories"
          className={inputCls}
          required
        />
        <datalist id="categories">
          {site.categoryOrder.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
      </div>

      <div>
        <label className={labelCls}>Фото</label>
        <div className="flex items-center gap-4">
          <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-latte/40 bg-latte/20">
            {image ? (
              <Image
                src={image}
                alt=""
                fill
                sizes="96px"
                unoptimized
                className="object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-3xl">
                ☕
              </div>
            )}
          </div>
          <div className="min-w-0 space-y-2">
            <label
              className={`${btnGhost} inline-block cursor-pointer ${
                uploading ? "opacity-50" : ""
              }`}
            >
              {uploading
                ? "Загружаем…"
                : image
                  ? "Заменить фото"
                  : "Выбрать фото"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFile}
                disabled={uploading}
                className="sr-only"
              />
            </label>
            {image && !uploading && (
              <button
                type="button"
                onClick={() => setImage("")}
                className="block text-sm text-red-700 hover:underline"
              >
                Убрать фото
              </button>
            )}
          </div>
        </div>
        <p className="mt-1 text-xs text-espresso/60">
          Фото автоматически обрезается до квадрата и сжимается. Нажмите
          «Сохранить», чтобы применить.
        </p>
        {uploadError && (
          <p className="mt-1 text-sm text-red-700">{uploadError}</p>
        )}
      </div>

      <div>
        <label className={labelCls}>Объёмы и цены</label>
        <p className="mb-2 text-xs text-espresso/60">
          Объём в литрах (например 0.3). Если у позиции одна цена, оставьте
          объём пустым.
        </p>
        <div className="space-y-2">
          {sizes.map((row, i) => (
            <div key={i} className="flex items-center gap-2">
              <input
                value={row.volume}
                onChange={(e) => updateSize(i, { volume: e.target.value })}
                placeholder="Объём, л"
                inputMode="decimal"
                className={inputCls}
              />
              <input
                value={row.price}
                onChange={(e) => updateSize(i, { price: e.target.value })}
                placeholder="Цена, ₽"
                inputMode="numeric"
                className={inputCls}
              />
              <button
                type="button"
                onClick={() =>
                  setSizes((prev) => prev.filter((_, idx) => idx !== i))
                }
                disabled={sizes.length === 1}
                className={`${btnGhost} disabled:opacity-40`}
                aria-label="Удалить размер"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setSizes((prev) => [...prev, { volume: "", price: "" }])}
          className={`${btnGhost} mt-2`}
        >
          + размер
        </button>
      </div>

      {locations.length > 0 && (
        <fieldset>
          <legend className={labelCls}>Доступно на адресах</legend>
          <p className="mb-2 text-xs text-espresso/60">
            Ничего не выбрано = позиция показывается на всех адресах (для
            классики и айс). Для авторских отметьте нужные адреса.
          </p>
          <div className="flex flex-wrap gap-4">
            {locations.map((loc) => (
              <label key={loc.id} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={locationIds.includes(loc.id)}
                  onChange={() => toggleLocation(loc.id)}
                />
                {loc.name}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={hidden}
          onChange={(e) => setHidden(e.target.checked)}
        />
        Скрыть с сайта
      </label>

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

export default function MenuAdmin() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<MenuItem | "new" | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const reload = () => setReloadKey((k) => k + 1);

  useEffect(() => {
    let cancelled = false;
    Promise.all([getMenu(), getLocations()])
      .then(([m, l]) => {
        if (cancelled) return;
        setItems(m);
        setLocations(l);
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

  async function handleDelete(item: MenuItem) {
    if (!window.confirm(`Удалить «${item.name}»?`)) return;
    try {
      await deleteMenuItem(item.id);
      reload();
    } catch {
      setError("Не удалось удалить позицию.");
    }
  }

  async function toggleHidden(item: MenuItem) {
    try {
      await updateMenuItem(item.id, { hidden: !item.hidden });
      reload();
    } catch {
      setError("Не удалось изменить видимость.");
    }
  }

  function sizesSummary(item: MenuItem) {
    return item.sizes
      .map((s) => (s.volume ? `${s.volume} л — ${s.price} ₽` : `${s.price} ₽`))
      .join(", ");
  }

  function placesSummary(item: MenuItem) {
    if (item.locationIds.length === 0) return "все адреса";
    return item.locationIds
      .map((id) => locations.find((l) => l.id === id)?.name ?? id)
      .join(", ");
  }

  if (editing) {
    return (
      <MenuForm
        key={editing === "new" ? "new" : editing.id}
        initial={editing === "new" ? null : editing}
        locations={locations}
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
        <h2 className="font-display text-xl font-bold">Позиции меню</h2>
        <button onClick={() => setEditing("new")} className={btnPrimary}>
          + Добавить
        </button>
      </div>

      {error && <p className="mb-3 text-sm text-red-700">{error}</p>}

      {loading ? (
        <p className="text-espresso/70">Загрузка…</p>
      ) : items.length === 0 ? (
        <p className="text-espresso/70">Позиций пока нет.</p>
      ) : (
        <ul className="space-y-2">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex flex-col gap-3 rounded-xl border border-latte/40 bg-white/60 p-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between"
            >
              <div className="min-w-0 break-words">
                <p className="font-semibold">
                  {item.name}
                  {item.hidden && (
                    <span className="ml-2 rounded-full bg-latte/40 px-2 py-0.5 text-xs">
                      скрыто
                    </span>
                  )}
                </p>
                <p className="text-sm text-espresso/70">
                  {item.category} · {sizesSummary(item)} · {placesSummary(item)}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button onClick={() => toggleHidden(item)} className={btnGhost}>
                  {item.hidden ? "Показать" : "Скрыть"}
                </button>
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