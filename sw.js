// Çevrimdışı: sayfa, betik ve veri önce ağdan (yoksa kasadan); ağır model/doku sürüm numarasıyla kasadan.
const KASA = 'rudic-a9d90da7';
const CEKIRDEK = ['./', 'index.html', 'stil.css?v=a9d90da7', 'manifest.webmanifest', 'js/uygulama.js?v=a9d90da7', 'js/sahne.js?v=a9d90da7', 'js/iz.js?v=a9d90da7', 'js/serit.js?v=a9d90da7', 'js/takip.js?v=a9d90da7', 'js/canli.js?v=a9d90da7', 'js/adim.js?v=a9d90da7', 'js/qroku.js?v=a9d90da7', 'js/asansor.js?v=a9d90da7', 'js/rota.js?v=a9d90da7', 'js/dil.js?v=a9d90da7', 'vendor/three.module.min.js', 'vendor/three.core.min.js', 'vendor/meshopt_decoder.module.js', 'vendor/addons/loaders/GLTFLoader.js', 'vendor/addons/utils/BufferGeometryUtils.js', 'vendor/addons/utils/SkeletonUtils.js', 'vendor/qrcode.min.js', 'vendor/manrope.woff2', 'vendor/manrope-ext.woff2', 'vendor/roboto-slab.woff2', 'doku/amblem.webp'];
self.addEventListener('install', e => e.waitUntil(caches.open(KASA).then(c => c.addAll(CEKIRDEK)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(L => Promise.all(L.filter(k => k.startsWith('rudic-') && k !== KASA).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const agir = /\/(model|doku|vendor)\//.test(u.pathname), anahtar = e.request.mode === 'navigate' ? 'index.html' : e.request;
  const agdan = () => fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(KASA).then(c => c.put(anahtar, k)); } return r; });
  e.respondWith(agir ? caches.match(e.request).then(r => r || agdan()) : agdan().catch(() => caches.match(anahtar, { ignoreSearch: e.request.mode === 'navigate' })));
});
