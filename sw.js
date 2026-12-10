// Service worker: membolehkan app dipasang dan dibuka dengan pantas.
// Fail sentiasa diambil dari internet dahulu (supaya kemas kini sampai); salinan simpanan hanya digunakan bila tiada internet.
const CACHE = 'laporan-guru-v1';
const ASAS = ['./', './index.html', './tetapan.js', './manifest.webmanifest', './ikon-192.png', './ikon-512.png', './ikon-180.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASAS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req, { cache: 'no-cache' })
      .then(res => {
        if (res.ok) { const salinan = res.clone(); caches.open(CACHE).then(c => c.put(req, salinan)); }
        return res;
      })
      .catch(() => caches.match(req).then(r => r || (req.mode === 'navigate' ? caches.match('./index.html') : undefined)))
  );
});
