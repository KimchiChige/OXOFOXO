import {
  addDoc,
  collection,
  deleteDoc,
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
}

export type LocationInput = Omit<Location, "id">;

const col = collection(db, "locations");

export async function getLocations(): Promise<Location[]> {
  const snap = await getDocs(col);
  const items = snap.docs.map((d) => {
    const data = d.data() as Partial<LocationInput>;
    return {
      id: d.id,
      name: data.name ?? "",
      address: data.address ?? "",
      phone: data.phone ?? "",
      hours: data.hours ?? "",
      mapSrc: data.mapSrc ?? "",
      order: data.order ?? 0,
    };
  });
  return items.sort((a, b) => a.order - b.order);
}

export async function addLocation(item: LocationInput) {
  await addDoc(col, item);
}

export async function updateLocation(id: string, item: Partial<LocationInput>) {
  await updateDoc(doc(db, "locations", id), item);
}

export async function deleteLocation(id: string) {
  await deleteDoc(doc(db, "locations", id));
}