const C='spese-12'; // cambia numero a ogni aggiornamento dell'app
const FILES=['./','index.html','app.js','scan.js','map.js','leaflet.js','leaflet.css','tesseract.min.js','worker.min.js','core.js','ita.traineddata.gz','manifest.webmanifest','finny-180.png','finny-192.png','finny-512.png','finny-maskable.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('spese-')&&n!==C).map(n=>caches.delete(n))))));
self.addEventListener('fetch',e=>{
 if(new URL(e.request.url).origin!==location.origin)return;
 e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)));
});
