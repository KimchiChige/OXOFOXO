import { readFile } from "node:fs/promises";
import path from "node:path";
import { UPLOAD_DIR } from "@/lib/server/uploads";

export const dynamic = 'force-static'

export const runtime = "nodejs";

export async function generateStaticParams() {
  // Генерируем одну "заглушку", чтобы удовлетворить требование Next.js
  return [{ name: 'dummy.webp' }]; 
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ name: string }> },
) {
  const { name } = await params;

  // Принимаем только имена, которые создаёт наш загрузчик
  if (!/^[a-f0-9-]{36}\.webp$/.test(name)) {
    return new Response("Not found", { status: 404 });
  }

  try {
    const data = await readFile(path.join(UPLOAD_DIR, name));
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}