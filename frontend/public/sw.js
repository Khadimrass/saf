// Le site marche sans réseau après une première visite : on en a besoin au fond du supermarché.
// À changer quand les images de /img sont redessinées : elles gardent leur nom, et la copie serait l'ancienne
const CACHE = "saf-2";
const ESSENTIEL = ["/", "/api/pays", "/api/plats", "/api/ingredients"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ESSENTIEL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((cles) => Promise.all(cles.filter((c) => c !== CACHE).map((c) => caches.delete(c)))).then(() => self.clients.claim()));
});

const garder = async (requete, reponse) => {
  if (reponse.ok) (await caches.open(CACHE)).put(requete, reponse.clone());
  return reponse;
};

self.addEventListener("fetch", (e) => {
  const { request } = e;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== location.origin) return;
  // Le nom des fichiers de /assets change à chaque version : la copie gardée est toujours la bonne
  if (url.pathname.startsWith("/assets/") || url.pathname.startsWith("/img/")) {
    e.respondWith(caches.match(request).then((r) => r ?? fetch(request).then((n) => garder(request, n))));
    return;
  }
  // Le reste vient du réseau, et de la copie s'il ne répond pas
  const cle = request.mode === "navigate" ? "/" : request;
  e.respondWith(fetch(request).then((n) => garder(cle, n)).catch(async () => (await caches.match(cle)) ?? Response.error()));
});
