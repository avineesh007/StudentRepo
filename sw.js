const CACHE='yogita-poetry-v4';
const FILES=['./','./index.html','./styles.css','./app.js','./manifest.webmanifest','./backgrounds/floral.svg','./backgrounds/nature.svg','./backgrounds/night.svg','./backgrounds/rain.svg','./backgrounds/sunrise.svg','./backgrounds/parchment.svg','./icon-192.png','./icon-512.png','./assets/inkpot-peacock-quill.svg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k))))));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(response=>{const copy=response.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));return response;}))));
