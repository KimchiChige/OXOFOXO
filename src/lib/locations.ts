import {
  addDoc,
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDocs,
  updateDoc,
} from "firebase/firestore";
import { db } from "./firebase";

export interface Location {
  id: string;
  name: string;
  address: string;
  phone: string;
  hours: string;
  mapSrc: string;
  order: number;
  // Пути к фото точки, например "/uploads/xxx.webp". Первое = обложка
  images: string[];
  // Координаты для маршрута и общей карты (null = не указаны)
  lat: number | null;
  lon: number | null;
}

export type LocationInput = Omit<Location, "id">;

const col = collection(db, "locations");

export async function getLocations(): Promise<Location[]> {
  const snap = await getDocs(col);
  const items = snap.docs.map((d) => {
    // В базе раньше могло быть поле с опечаткой "adress" — читаем оба варианта
    const data = d.data() as Partial<LocationInput> & { adress?: string };
    return {
      id: d.id,
      name: data.name ?? "",
      address: data.address ?? data.adress ?? "",
      phone: data.phone ?? "",
      hours: data.hours ?? "",
      mapSrc: data.mapSrc ?? "",
      order: data.order ?? 0,
      images: Array.isArray(data.images)
        ? data.images.filter((x): x is string => typeof x === "string" && !!x)
        : [],
      lat: typeof data.lat === "number" ? data.lat : null,
      lon: typeof data.lon === "number" ? data.lon : null,
    };
  });
  return items.sort((a, b) => a.order - b.order);
}

export async function addLocation(item: LocationInput) {
  await addDoc(col, item);
}

export async function updateLocation(id: string, item: Partial<LocationInput>) {
  // Заодно убираем старое поле "adress" с опечаткой, адрес теперь в "address"
  await updateDoc(doc(db, "locations", id), { ...item, adress: deleteField() });
}

export async function deleteLocation(id: string) {
  await deleteDoc(doc(db, "locations", id));
}