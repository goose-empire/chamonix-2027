// Офлайн-кеш апки. Дані з Firebase кешує сам Firestore, тут лише файли сайту.
// Після оновлення файлів на хостингу зміни VERSION, щоб телефони підтягнули нове.
const VERSION = 'chamonix-2027-v16';
const SHELL = [
  './', 'index.html', 'css/app.css', 'manifest.webmanifest',
  'js/app.js', 'js/config.js', 'js/backend-firebase.js', 'js/backend-demo.js',
  'assets/img/logo.png', 'assets/img/logo-full.png', 'assets/img/cover.jpg', 'assets/img/cover-wide.jpg', 'assets/img/valley.jpg',
  'assets/fonts/martian-mono-cyrillic-standard-normal.woff2',
  'assets/fonts/martian-mono-latin-standard-normal.woff2',
  'assets/fonts/martian-mono-latin-ext-standard-normal.woff2'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== 'firebase-sdk').map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (req.headers.has('range')) return; // частини PDF віддає мережа
  // Код Firebase має версію в адресі й не міняється: спершу з кешу.
  if (url.href.startsWith('https://www.gstatic.com/firebasejs/')) {
    e.respondWith(caches.open('firebase-sdk').then(c => c.match(req.url).then(hit => hit || fetch(req).then(res => {
      if (res.ok && res.type === 'cors') c.put(req.url, res.clone());
      return res;
    }))));
    return;
  }
  if (url.origin !== location.origin) return; // Firebase, CDN — без кешу тут
  const isAsset = url.pathname.includes('/assets/');
  if (isAsset) {
    // Картинки й шрифти: спершу з кешу.
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
      return res;
    })));
  } else {
    // Сторінка, код, стилі: спершу з мережі, без мережі — з кешу.
    // no-cache: GitHub Pages дозволяє браузеру 10 хв тримати старі файли, тож щоразу звіряємось із сервером.
    e.respondWith(fetch(req, { cache: 'no-cache' }).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req).then(hit => hit || caches.match('index.html'))));
  }
});
