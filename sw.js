const CACHE = 'dianas-table-app-v5';
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./images/chicken-stew.jpg",
  "./images/fried-rice-feast.jpg",
  "./images/fried-rice-plate.jpg",
  "./images/jollof-chicken.jpg",
  "./images/logo.png",
  "./images/meat-pies.jpg",
  "./images/puff-puff.jpg",
  "./icons/apple-touch-icon.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./fonts/Poppins-Bold.woff",
  "./fonts/Poppins-ExtraBold.woff",
  "./fonts/Poppins-Medium.woff",
  "./fonts/Poppins-Regular.woff",
  "./fonts/Poppins-SemiBold.woff"
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith('dianas-table-app-') && key !== CACHE).map(key => caches.delete(key))
  )).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin || !url.href.startsWith(self.registration.scope)) return;
  event.respondWith(
    fetch(req).then(res => {
      if (res.ok && res.type === 'basic') {
        const copy = res.clone();
        caches.open(CACHE).then(cache => cache.put(req, copy));
      }
      return res;
    }).catch(async () => {
      const cached = await caches.match(req, {ignoreSearch: true});
      if (cached) return cached;
      if (req.mode === 'navigate') return caches.match('./index.html');
      return Response.error();
    })
  );
});
