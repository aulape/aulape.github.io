/* AulaPE - service worker simples e seguro.
   Network-first: sempre busca a versao nova; o cache e so reserva offline.
   Nao toca no progresso salvo (localStorage), que fica fora daqui. */
const CACHE = "aulape-2026-12-25-v76-certificado";
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./aulape-logo.webp", "./aulape-plus.js?v=7.6", "./aulape-aulas.js", "./aulape-extras.js?v=7.3", "./paginas.css", "./aulape-rebrand.css?v=7.3", "./aulape-rebrand.js?v=7.6", "./aulape-logo.svg", "./aulape-icon.svg", "./simulados/", "./pratica/", "./laboratorios/", "./laboratorios/programar/", "./laboratorios/montar-pc/", "./laboratorios/formatar-pc/", "./verificar-certificado/", "./certificado/", "./pratica.css", "./laboratorios.css", "./simulados.js?v=7.6", "./pratica.js?v=7.6", "./sobre/", "./privacidade/", "./termos/", "./contato/", "./cursos-gratuitos/", "./cursos-gratuitos/emprego-clt/", "./cursos-gratuitos/pernambuco/"]))
      .then(() => self.skipWaiting())
  );
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // Supabase etc.: rede direta
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match("./index.html")))
  );
});
