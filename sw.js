const C="hub-v36",F=["./","index.html","style.css","holo.css","app.js","bg.js","carousel.js","battute.js","chat.js","boto-ai.js","mascot.js","google.js","drive.js","accesso.js","accesso.css","calendario.js","calendario.css","briefing.js","agenda.js","agenda.css","diario.js","diario.css","musica.js","musica.css","lib/three.module.min.js","lib/three.core.min.js","manifest.webmanifest","icon-192.png","icon-512.png","foglio.js","finanze.js","finanze.css"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)));self.skipWaiting()});
F.push("impostazioni.js","abitudini.js","abitudini.css","scorciatoie.js");
// Scorciatoie e condivisione aprono "./?azione=…" o "./?c_testo=…": si risponde con la pagina base, così il testo condiviso non esce dal telefono e non finisce in cache.
self.addEventListener("fetch",e=>{if(e.request.mode!=="navigate"||!/[?&](azione|c_titolo|c_testo|c_url)=/.test(e.request.url))return;e.stopImmediatePropagation();const casa=()=>caches.match("./");e.respondWith(fetch("./").then(async r=>r.ok&&!r.redirected?r:await casa()||r).catch(casa))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
// Con Cloudflare Access, a sessione scaduta ogni richiesta viene rimandata alla pagina di login:
// quelle risposte non vanno mai salvate in cache al posto dei file dell'app.
const API=/script\.google|generativelanguage|youtube|ytimg|googlevideo|accounts\.google|(www|sheets|docs)\.googleapis\.com|anthropic\.com|workers\.dev/;
self.addEventListener("fetch",e=>{
 const q=e.request,u=new URL(q.url),mio=u.origin===self.location.origin,nav=q.mode==="navigate";
 if(q.method!=="GET"||API.test(q.url)||(mio&&u.pathname.startsWith("/cdn-cgi/")))return;
 const salvata=()=>caches.match(q).then(r=>nav&&(!r||r.redirected)?caches.match("./"):r);
 e.respondWith(fetch(q).then(r=>{
  if(mio&&!nav&&(r.type==="opaque"||r.redirected))return salvata().then(c=>c||r);
  if(mio?r.ok&&!r.redirected:r.ok||r.type==="opaque"){const c=r.clone();e.waitUntil(caches.open(C).then(x=>x.put(q,c)))}
  return r;
 }).catch(()=>salvata().then(c=>c||Response.error())));
});
// Ripasso: su una riga a parte, eseguita prima di "install"
F.push("flashcard.js","flashcard.css");
// Videogioco di BOTO: caricato solo quando lo si apre, ma salvato subito per giocare senza rete
F.push("gioco/gioco.css","gioco/avvio.js","gioco/motore.js","gioco/arte.js","gioco/nemici.js","gioco/boss.js","gioco/infinito.js","gioco/jet.js","gioco/corsa.js","gioco/audio.js","gioco/giardino.js","gioco/zen-terra.js","gioco/zen-scena.js","gioco/zen-pixel.js");
