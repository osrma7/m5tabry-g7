// Service Worker: تخزين منصة الفصل الدراسي الثاني للعمل دون اتصال (PWA)
// اسم الذاكرة مختلف عن منصة الفصل الأول، ولا يحذف إلا ذاكرات هذه المنصة القديمة (mysl2-*).
const CACHE = 'mysl2-v6';
const CORE = [
  './', 'index.html', 'manifest.webmanifest', 'css/app.css', 'icons/icon.svg', 'icons/icon-192.png',
  'vendor/three/three.module.min.js',
  'vendor/three/addons/OrbitControls.js', 'vendor/three/addons/RoomEnvironment.js', 'vendor/three/addons/RoundedBoxGeometry.js', 'vendor/three/addons/USDZExporter.js', 'vendor/three/libs/fflate.module.js',
  'vendor/three/addons/BufferGeometryUtils.js', 'vendor/three/addons/SimplexNoise.js', 'vendor/three/addons/ConvexGeometry.js', 'vendor/three/addons/ConvexHull.js',
  'assets/fonts/cairo-arabic-400-normal.woff2', 'assets/fonts/cairo-arabic-700-normal.woff2', 'assets/fonts/cairo-arabic-900-normal.woff2',
  'assets/fonts/cairo-latin-400-normal.woff2', 'assets/fonts/cairo-latin-700-normal.woff2', 'assets/fonts/cairo-latin-900-normal.woff2',
  'js/app.js', 'js/content/curriculum.js',
  'js/core/store.js', 'js/core/ui.js', 'js/core/stage.js', 'js/core/explorer.js', 'js/core/ar.js', 'js/core/activities.js', 'js/core/assistant.js',
  'js/core/mascot.js', 'js/core/voice.js', 'js/core/fauna.js', 'js/core/hero.js', 'js/core/thumbnails.js', 'js/core/sim.js', 'js/core/bgfx.js', 'js/core/qr.js',
  'js/pages/lab.js', 'js/pages/homelab.js', 'js/pages/test.js', 'js/pages/teacher.js', 'js/pages/about.js', 'js/pages/share.js',
  ...['charges', 'circuits', 'invert1', 'invert2', 'vert1', 'vert2', 'plates', 'weathering', 'energy', 'sources'].map(l => `js/labs/${l}.js`),
  ...['kit', 'gallery', 'inv1', 'inv2a', 'inv2b', 'vert1z', 'vert2z', 'bird-hd'].map(z => `js/labs/zoo/${z}.js`),
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => null)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('mysl2-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Network-first (so updates arrive when online), cache fallback (offline). API calls are never cached.
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.pathname.includes('/api/') || url.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
