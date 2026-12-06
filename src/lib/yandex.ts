import type { Location } from "./locations";

function hasCoords(loc: Location): loc is Location & { lat: number; lon: number } {
  return typeof loc.lat === "number" && typeof loc.lon === "number";
}

// Ссылка, которая открывает Яндекс Карты с маршрутом до точки.
// Точка отправления — местоположение человека (Яндекс спросит сам).
export function routeUrl(loc: Location): string {
  const to = hasCoords(loc)
    ? `${loc.lat}%2C${loc.lon}`
    : encodeURIComponent(loc.address || loc.name);
  return `https://yandex.ru/maps/?rtext=~${to}&rtt=auto`;
}

// Общая карта со всеми точками, у которых указаны координаты.
// Возвращает пустую строку, если ни у одной точки координат нет.
export function overviewMapSrc(locations: Location[]): string {
  const pts = locations.filter(hasCoords).slice(0, 50);
  if (pts.length === 0) return "";

  const lats = pts.map((p) => p.lat);
  const lons = pts.map((p) => p.lon);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLon = Math.min(...lons);
  const maxLon = Math.max(...lons);
  const centerLat = Number(((minLat + maxLat) / 2).toFixed(6));
  const centerLon = Number(((minLon + maxLon) / 2).toFixed(6));

  // Масштаб подбираем так, чтобы все точки поместились на карте
  const span = Math.max(maxLon - minLon, (maxLat - minLat) * 2);
  const zoom =
    span === 0
      ? 15
      : Math.max(3, Math.min(16, Math.floor(Math.log2(600 / span))));

  const marks = pts
    .map((p, i) => `${p.lon},${p.lat},pm2rdm${i + 1}`)
    .join("~");

  return `https://yandex.ru/map-widget/v1/?ll=${centerLon}%2C${centerLat}&z=${zoom}&l=map&pt=${marks}`;
}