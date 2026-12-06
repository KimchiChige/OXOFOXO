import { auth } from "./firebase";

// square — 800×800 (напитки), wide — 1200×900, 4:3 (фото точек)
export type ImageShape = "square" | "wide";

export async function uploadImage(
  file: File,
  shape: ImageShape = "square",
): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error("Войдите в админку заново.");

  const token = await user.getIdToken();
  const body = new FormData();
  body.append("file", file);
  body.append("shape", shape);

  const res = await fetch("/api/upload", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body,
  });

  const data = (await res.json().catch(() => null)) as {
    path?: string;
    error?: string;
  } | null;

  if (!res.ok || !data?.path) {
    throw new Error(data?.error ?? "Не удалось загрузить фото.");
  }
  return data.path;
}