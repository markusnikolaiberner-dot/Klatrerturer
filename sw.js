const V='klatreturer-v3';
const SKALL=['./','index.html','turer.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png',
 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css',
 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SKALL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==V&&n!=='kartfliser').map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET')return;
 // Værvarsel: alltid fra nett
 if(u.hostname==='api.met.no')return;
 // Kartfliser: nett først, lagret kopi uten dekning
 if(u.hostname==='cache.kartverket.no'||u.hostname==='server.arcgisonline.com'){
  e.respondWith(fetch(e.request).then(r=>{const k=r.clone();if(r.ok)caches.open('kartfliser').then(c=>c.put(e.request,k));return r}).catch(()=>caches.match(e.request)));
  return;
 }
 // Appen: nett først (så oppdateringer kommer), cache uten dekning
 e.respondWith(fetch(e.request).then(r=>{if(r.ok&&(u.origin===location.origin||u.hostname==='cdnjs.cloudflare.com')){const k=r.clone();caches.open(V).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
