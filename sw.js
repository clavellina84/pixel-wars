// Pixel Wars offline support.
// Network first: online you always get the newest version; the saved copy is only used
// when the network fails or takes too long. Links with settings (?wall=1&…) share one copy.
const PREFIX = 'pixel-wars-';
const CACHE = PREFIX + 'v1';
const FILES = ['./', 'assets/icon.svg', 'assets/icon-180.png', 'assets/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  // other games may live on this same domain: only ever delete our own old caches
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if(e.request.method !== 'GET' || url.origin !== location.origin) return;
  const page = e.request.mode === 'navigate';
  const key = page ? new URL('./', self.registration.scope).href : url.origin + url.pathname;
  const net = fetch(page ? new Request(url.href, { cache: 'no-cache' }) : e.request).then(async res => {
    if(res.ok){ const copy = res.clone(); const c = await caches.open(CACHE); await c.put(key, copy); }
    return res;
  });
  const saved = () => caches.open(CACHE).then(c => c.match(key));
  e.waitUntil(net.catch(() => {}));
  e.respondWith((async () => {
    const slow = new Promise(r => setTimeout(r, 4000)).then(saved);
    try{ return (await Promise.race([net, slow])) || await net; }
    catch(err){ return (await saved()) || Response.error(); }
  })());
});
