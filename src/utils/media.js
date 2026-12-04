// Galería de productos con fotos y videos cortos. Un video se reconoce por su
// URL de Cloudinary ("/video/upload/") o por su extensión.
const VIDEO_EXTENSIONS = [".mp4", ".webm", ".mov"];

export function isVideoUrl(url) {
  if (!url || typeof url !== "string") return false;
  const lower = url.toLowerCase();
  if (lower.includes("/video/upload/")) return true;
  const path = lower.split(/[?#]/)[0];
  return VIDEO_EXTENSIONS.some((ext) => path.endsWith(ext));
}

// Solo las fotos de una lista (para cards, SEO, carrito…). Acepta un arreglo o
// un string suelto.
export function onlyImages(source) {
  const list = Array.isArray(source) ? source : source ? [source] : [];
  return list.filter((url) => url && !isVideoUrl(url));
}

// Primera foto (nunca un video) o null.
export function firstImage(source) {
  return onlyImages(source)[0] || null;
}

// Fotograma de un video de Cloudinary: misma URL cambiando la extensión a .jpg
// (Cloudinary genera la imagen al vuelo). Fuera de Cloudinary no hay póster.
export function videoPosterUrl(url) {
  if (!url || !String(url).includes("/video/upload/")) return null;
  const [path, query] = String(url).split("?");
  const lastSlash = path.lastIndexOf("/");
  const dot = path.lastIndexOf(".");
  const base = dot > lastSlash ? path.slice(0, dot) : path;
  return `${base}.jpg${query ? `?${query}` : ""}`;
}

// URL para reproducir: los .mov (típicos del iPhone) no se ven en Chrome ni en
// Android; Cloudinary los entrega convertidos a .mp4 con solo cambiar la
// extensión. Fuera de Cloudinary se deja igual.
export function videoPlayUrl(url) {
  if (!url || !String(url).includes("/video/upload/")) return url;
  return String(url).replace(/\.mov(\?|#|$)/i, ".mp4$1");
}
