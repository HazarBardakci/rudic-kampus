// Çevrimdışı: sayfa, betik ve veri önce ağdan (yoksa kasadan); ağır model/doku sürüm numarasıyla kasadan.
const KASA = 'rudic-619c479b';
const CEKIRDEK = ['./', 'index.html', 'stil.css?v=619c479b', 'manifest.webmanifest', 'js/uygulama.js?v=619c479b', 'js/sahne.js?v=619c479b', 'js/iz.js?v=619c479b', 'js/serit.js?v=619c479b', 'js/asansor.js?v=619c479b', 'js/rota.js?v=619c479b', 'js/dil.js?v=619c479b', 'vendor/three.module.min.js', 'vendor/three.core.min.js', 'vendor/meshopt_decoder.module.js', 'vendor/addons/loaders/GLTFLoader.js', 'vendor/addons/utils/BufferGeometryUtils.js', 'vendor/addons/utils/SkeletonUtils.js', 'vendor/qrcode.min.js', 'vendor/manrope.woff2', 'vendor/manrope-ext.woff2', 'vendor/roboto-slab.woff2', 'doku/amblem.webp'];
self.addEventListener('install', e => e.waitUntil(caches.open(KASA).then(c => c.addAll(CEKIRDEK)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(L => Promise.all(L.filter(k => k.startsWith('rudic-') && k !== KASA).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const agir = /\/(model|doku|vendor)\//.test(u.pathname), anahtar = e.request.mode === 'navigate' ? 'index.html' : e.request;
  const agdan = () => fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(KASA).then(c => c.put(anahtar, k)); } return r; });
  e.respondWith(agir ? caches.match(e.request).then(r => r || agdan()) : agdan().catch(() => caches.match(anahtar, { ignoreSearch: e.request.mode === 'navigate' })));
});
