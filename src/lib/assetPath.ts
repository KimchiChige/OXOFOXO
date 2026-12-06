// next/image с unoptimized: true не добавляет basePath к src сам.
// Эта функция добавляет префикс (/OXOFOXO) к путям вида "/hero.png".
export function withBase(src: string): string {
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  if (!src || /^(https?:)?\/\//.test(src) || src.startsWith("data:")) return src;
  if (base && src.startsWith(`${base}/`)) return src;
  return src.startsWith("/") ? `${base}${src}` : src;
}