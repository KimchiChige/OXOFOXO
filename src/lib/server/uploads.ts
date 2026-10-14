import path from "node:path";

// Папка, где хранятся загруженные фото.
// На сервере задай UPLOAD_DIR вне папки проекта, чтобы обновления её не стирали.
export const UPLOAD_DIR =
  process.env.UPLOAD_DIR ?? path.join(process.cwd(), "uploads");