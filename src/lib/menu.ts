import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  updateDoc,
} from "firebase/firestore";
import { db } from "./firebase";

export interface MenuSize {
  // Объём в литрах строкой, например "0.2". Пусто = позиция без выбора объёма
  volume: string;
  price: number;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  category: string;
  hidden: boolean;
  // Путь к фото, например "/menu/cappuccino.webp". Пусто = без фото
  image: string;
  // Варианты объёма и цены (отсортированы по объёму)
  sizes: MenuSize[];
  // Пустой массив = позиция есть на всех адресах
  locationIds: string[];
}

export type MenuItemInput = Omit<MenuItem, "id">;

const col = collection(db, "menu");

function volumeValue(volume: string) {
  return parseFloat(volume.replace(",", ".")) || 0;
}

export async function getMenu(): Promise<MenuItem[]> {
  const snap = await getDocs(col);
  const items = snap.docs.map((d) => {
    const data = d.data() as Partial<MenuItemInput> & { price?: number };

    let sizes: MenuSize[] = Array.isArray(data.sizes)
      ? data.sizes.map((s) => ({
          volume: String(s.volume ?? ""),
          price: Number(s.price ?? 0),
        }))
      : [];

    // Старый формат: одно поле price без объёмов
    if (sizes.length === 0 && typeof data.price === "number") {
      sizes = [{ volume: "", price: data.price }];
    }

    sizes.sort((a, b) => volumeValue(a.volume) - volumeValue(b.volume));

    return {
      id: d.id,
      name: data.name ?? "",
      description: data.description ?? "",
      category: data.category ?? "",
      hidden: data.hidden ?? false,
      image: data.image ?? "",
      sizes,
      locationIds: data.locationIds ?? [],
    };
  });

  return items.sort(
    (a, b) =>
      a.category.localeCompare(b.category, "ru") ||
      a.name.localeCompare(b.name, "ru"),
  );
}

export async function addMenuItem(item: MenuItemInput) {
  await addDoc(col, item);
}

export async function updateMenuItem(id: string, item: Partial<MenuItemInput>) {
  await updateDoc(doc(db, "menu", id), item);
}

export async function deleteMenuItem(id: string) {
  await deleteDoc(doc(db, "menu", id));
}