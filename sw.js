// offline cache: everything the game needs is in these few files
const C="sandstreak-v27",F=["./","index.html","manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==C).map(n=>caches.delete(n)))));self.clients.claim()});
// the game page comes from the network when online (updates show up right away), the cache is the offline fallback
self.addEventListener("fetch",e=>{const nav=e.request.mode==="navigate";
 e.respondWith(nav?fetch(e.request,{cache:"no-store"}).then(r=>{const c=r.clone();caches.open(C).then(x=>x.put("index.html",c));return r}).catch(()=>caches.match("index.html"))
  :caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))});
