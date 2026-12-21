const C="hub-v16",F=["./","index.html","style.css","holo.css","app.js","bg.js","carousel.js","chat.js","boto-ai.js","mascot.js","agenda.js","agenda.css","diario.js","diario.css","musica.js","musica.css","lib/three.module.min.js","lib/three.core.min.js","manifest.webmanifest","icon-192.png","icon-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener("fetch",e=>{if(e.request.method!=="GET"||/script\.google|generativelanguage|youtube|ytimg|googlevideo|accounts\.google|googleapis\.com\/youtube|anthropic\.com|workers\.dev/.test(e.request.url))return;e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(C).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request)))});
// Ripasso: su una riga a parte, eseguita prima di "install"
F.push("flashcard.js","flashcard.css");
