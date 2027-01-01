const CACHE='dipsiz-v24';
const FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','js/ek.js?v=19','js/ilerleme.js?v=19','lib/three.module.min.js','js/game.js?v=19','js/city.js?v=19','js/coop.js?v=19','oda.js?v=2','peerjs.min.js','js/models.js?v=19','js/gorsel.js?v=19','js/audio.js?v=19'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('dipsiz-')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
const koy=(q,r)=>{if(r.ok||r.type==='opaque'){const c=r.clone();caches.open(CACHE).then(x=>x.put(q,c))}return r};
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||q.url.includes('abacus.'))return;
  if(q.url.includes('fonts.g')||q.url.includes('/lib/')){e.respondWith(caches.match(q).then(r=>r||fetch(q).then(r=>koy(q,r))));return}
  e.respondWith(fetch(q).then(r=>koy(q,r)).catch(()=>caches.match(q,{ignoreSearch:true})))});
