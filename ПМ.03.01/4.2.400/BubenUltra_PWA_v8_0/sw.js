const CACHE_NAME = 'buben-ultra-v8.0';
const ASSETS = [
  './index.html', './manifest.json', './assets/logo.svg',
  './css/themes.css', './css/style.css',
  './js/i18n.js', './js/audio.js', './js/device.js', './js/canvas.js',
  './js/calc.js', './js/quiz.js', './js/admin.js', './js/app.js'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(ASSETS)).catch(() => {}));
});
self.addEventListener('fetch', e => {
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
