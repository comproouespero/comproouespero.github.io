// Guarda a "casca" do site para abrir rápido e funcionar sem internet (os preços continuam vindo da internet)
const V = "coe-site-v1";
const FILES = ["./", "index.html", "logo_small.png", "logo_bg.png", "icon-192.png", "manifest.webmanifest",
  "fonts/Inter-Regular.otf", "fonts/Inter-SemiBold.otf", "fonts/Inter-Bold.otf", "fonts/Inter-ExtraBold.otf"];
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;  // preços: sempre da internet
  // Página: tenta a internet primeiro (versão mais nova); sem internet, usa a guardada
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(V).then(k => k.put(e.request, c)); return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match("index.html"))));
});
