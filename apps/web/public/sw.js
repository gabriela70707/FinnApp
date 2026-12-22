/**
 * Service worker mínimo: sem internet, mostra uma página amigável.
 * De propósito NÃO guarda páginas nem dados financeiros no aparelho.
 */
const CACHE = "finnapp-v1";
const PAGINA_OFFLINE = "/sem-internet.html";

self.addEventListener("install", (evento) => {
  evento.waitUntil(caches.open(CACHE).then((cache) => cache.add(PAGINA_OFFLINE)));
  self.skipWaiting();
});

self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    caches
      .keys()
      .then((nomes) => Promise.all(nomes.filter((n) => n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (evento) => {
  if (evento.request.mode !== "navigate") return;
  evento.respondWith(fetch(evento.request).catch(() => caches.match(PAGINA_OFFLINE)));
});
