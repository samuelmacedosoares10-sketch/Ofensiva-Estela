const CACHE_NAME = "ofensiva-estela-v4";
const FILES = ["/Ofensiva-Estela/", "/Ofensiva-Estela/index.html", "/Ofensiva-Estela/manifest.webmanifest", "/Ofensiva-Estela/icon-192.png", "/Ofensiva-Estela/icon-512.png", "/Ofensiva-Estela/apple-touch-icon.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(FILES.map((url) => new Request(url, { cache: "reload" }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key.startsWith("ofensiva-estela-") && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  // A consulta de hora online e outros endereços passam direto pela rede
  if (request.method !== "GET" || url.origin !== self.location.origin || !url.pathname.startsWith("/Ofensiva-Estela/")) return;

  event.respondWith(
    caches.match(request, { cacheName: CACHE_NAME, ignoreSearch: true })
      .then((cached) => cached || fetch(request).then((response) => {
        // Se o cache tiver sido apagado, guarda de novo os arquivos do app
        if (response.ok && FILES.includes(url.pathname)) {
          const copy = response.clone();
          event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.put(url.pathname, copy)));
        }
        return response;
      }))
      .catch(() => caches.match("/Ofensiva-Estela/index.html", { cacheName: CACHE_NAME }))
  );
});
