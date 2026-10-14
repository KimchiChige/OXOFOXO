import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "./firebase";

export type ReviewStatus = "pending" | "approved" | "rejected";

export interface Review {
  id: string;
  name: string;
  text: string;
  rating: number;
  // ID адреса из коллекции locations, пусто = не указан
  locationId: string;
  status: ReviewStatus;
  // Время создания в миллисекундах (0 = неизвестно)
  createdAt: number;
}

export interface ReviewInput {
  name: string;
  text: string;
  rating: number;
  locationId: string;
}

const col = collection(db, "reviews");

function toReview(id: string, data: Record<string, unknown>): Review {
  const created = data.createdAt as { toMillis?: () => number } | null | undefined;
  const status = data.status;
  return {
    id,
    name: String(data.name ?? ""),
    text: String(data.text ?? ""),
    rating: Number(data.rating ?? 0),
    locationId: String(data.locationId ?? ""),
    status:
      status === "approved" || status === "rejected" ? status : "pending",
    createdAt: created?.toMillis?.() ?? 0,
  };
}

// Для сайта: только одобренные, новые сверху
export async function getApprovedReviews(): Promise<Review[]> {
  const snap = await getDocs(query(col, where("status", "==", "approved")));
  return snap.docs
    .map((d) => toReview(d.id, d.data()))
    .sort((a, b) => b.createdAt - a.createdAt);
}

// Для админки: все отзывы
export async function getAllReviews(): Promise<Review[]> {
  const snap = await getDocs(col);
  return snap.docs
    .map((d) => toReview(d.id, d.data()))
    .sort((a, b) => b.createdAt - a.createdAt);
}

export async function addReview(input: ReviewInput) {
  await addDoc(col, {
    ...input,
    status: "pending",
    createdAt: serverTimestamp(),
  });
}

export async function setReviewStatus(id: string, status: ReviewStatus) {
  await updateDoc(doc(db, "reviews", id), { status });
}

export async function deleteReview(id: string) {
  await deleteDoc(doc(db, "reviews", id));
}