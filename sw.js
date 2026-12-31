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
  const home = new URL(self.registration.scope);
  // only the game itself shares one copy across links; anything else keeps its own
  const page = url.pathname === home.pathname || url.pathname === home.pathname + 'index.html';
  const key = page ? home.href : url.origin + url.pathname;
  const net = fetch(page && e.request.mode === 'navigate' ? new Request(url.href, { cache: 'no-cache' }) : e.request);
  // saving is a side job: if storage is full or fails, the page still loads from the network
  const keep = net.then(res => {
    if(!res.ok) return;
    const copy = res.clone();
    return caches.open(CACHE).then(c => c.put(key, copy));
  }).catch(() => {});
  const saved = () => caches.open(CACHE).then(c => c.match(key)).catch(() => undefined);
  e.waitUntil(keep);
  e.respondWith((async () => {
    const slow = new Promise(r => setTimeout(r, 4000)).then(saved);
    try{ return (await Promise.race([net, slow])) || await net; }
    catch(err){ return (await saved()) || Response.error(); }
  })());
});
