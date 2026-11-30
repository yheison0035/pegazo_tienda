/* Service worker de la tienda (PWA).
 *
 * Estrategia conservadora para un e-commerce (no servir precios/stock viejos):
 *  - Navegación (abrir páginas): primero la RED; si no hay conexión, muestra la
 *    página offline cacheada.
 *  - Estáticos de Next (/_next/static), imágenes y fuentes del mismo origen:
 *    cache-first con refresco en segundo plano (stale-while-revalidate).
 *  - Todo lo demás (incluida la API, que va a otro origen): directo a la red.
 *
 * El caché es por-origen, así que cada dominio (cada tienda) tiene el suyo
 * aislado automáticamente.
 */
const VERSION = "v1";
const STATIC_CACHE = `pzg-static-${VERSION}`;
const OFFLINE_URL = "/offline.html";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => cache.add(OFFLINE_URL)),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith("pzg-") && k !== STATIC_CACHE)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

function isStaticAsset(url) {
  return (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/_next/image") ||
    /\.(?:css|js|woff2?|ttf|otf|png|jpg|jpeg|webp|avif|svg|gif|ico)$/.test(
      url.pathname,
    )
  );
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  const sameOrigin = url.origin === self.location.origin;

  // Navegación → red primero, página offline como respaldo.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(() =>
        caches.match(OFFLINE_URL, { ignoreSearch: true }),
      ),
    );
    return;
  }

  // Estáticos del mismo origen → cache-first + refresco en segundo plano.
  if (sameOrigin && isStaticAsset(url)) {
    event.respondWith(
      caches.open(STATIC_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        const network = fetch(request)
          .then((res) => {
            if (res && res.status === 200) cache.put(request, res.clone());
            return res;
          })
          .catch(() => cached);
        return cached || network;
      }),
    );
    return;
  }

  // Resto (API en otro origen, etc.) → red directa.
});

// Permite que la página pida activar el SW nuevo inmediatamente.
self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});
