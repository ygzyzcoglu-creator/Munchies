// Sayfalar önce ağdan, dosyalar önce önbellekten gelir.
const AD = 'munchies-f3016c69';
self.addEventListener('install', e => e.waitUntil(caches.open(AD).then(c => c.addAll(['/Munchies/', '/Munchies/cevrimdisi/', '/Munchies/assets/logo.png'])).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== AD).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const sakla = r => { if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(AD).then(c => c.put(e.request, k))); } return r; };
  if (e.request.mode === 'navigate') e.respondWith(fetch(e.request).then(sakla).catch(async () => (await caches.match(e.request)) || caches.match('/Munchies/cevrimdisi/')));
  else if (/^\/Munchies\/(assets|sayi\/\d+\/img)\//.test(u.pathname)) e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(sakla)));
});
