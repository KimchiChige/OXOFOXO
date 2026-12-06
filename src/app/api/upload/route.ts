export const dynamic = 'force-static'
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import sharp from "sharp";
import { verifyAdmin } from "@/lib/server/auth";
import { UPLOAD_DIR } from "@/lib/server/uploads";

export const runtime = "nodejs";

const MAX_BYTES = 10 * 1024 * 1024;

function fail(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(request: Request) {
  const admin = await verifyAdmin(request);
  if (!admin) return fail("Нет доступа. Войдите в админку заново.", 401);

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return fail("Не удалось прочитать файл.", 400);
  }

  const file = formData.get("file");
  if (!(file instanceof File)) return fail("Файл не найден.", 400);
  if (file.size === 0 || file.size > MAX_BYTES) {
    return fail("Файл пустой или больше 10 МБ.", 400);
  }

  const wide = formData.get("shape") === "wide";

  let output: Buffer;
  try {
    const input = Buffer.from(await file.arrayBuffer());
    output = await sharp(input, { limitInputPixels: 50_000_000 })
      .rotate()
      .resize(wide ? 1200 : 800, wide ? 900 : 800, { fit: "cover" })
      .webp({ quality: 80 })
      .toBuffer();
  } catch {
    return fail("Это не изображение или файл повреждён.", 400);
  }

  const name = `${randomUUID()}.webp`;
  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(path.join(UPLOAD_DIR, name), output);

  return NextResponse.json({ path: `/uploads/${name}` });
}