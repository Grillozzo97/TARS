// Carosello degli ambiti: schede olografiche che scorrono col dito (scroll-snap
// nativo), la scheda al centro è quella scelta. Sostituisce il vecchio disco 3D
// ma ne mantiene l'interfaccia: window.Disc.choose(i), eventi hub:select/hub:open.
(function(){
 var track=$("car"),dots=$("cdots"),N=segs.length,cur=0,cards=[],raf=0,settle=0,prog=0;
 var DESC={panel:"Cerca e annota in Obsidian",idee:"Catturale prima che scappino",sport:"Allenamenti e statistiche",canto:"Sessioni e progressi della voce",fin:"Il tuo foglio dei conti",phil:"Un pensiero per oggi"};
 segs.forEach(function(s,i){
  var b=document.createElement("button");b.type="button";b.className="card";b.style.setProperty("--c",s.c);
  b.setAttribute("role","option");b.setAttribute("aria-label",s.n);
  b.innerHTML='<span class="ci">'+s.ic+'</span><span class="cn">'+s.n+'</span><span class="cd">'+(DESC[s.id]||"")+'</span><span class="cgo">Apri</span>';
  b.onclick=function(){if(i===cur&&!prog)openIt();else choose(i)};
  track.appendChild(b);cards.push(b);
  var d=document.createElement("i");d.style.setProperty("--c",s.c);dots.appendChild(d);
 });
 // posizione di scorrimento che centra la scheda i
 function leftOf(i){var c=cards[i];return c.offsetLeft+c.offsetWidth/2-track.clientWidth/2}
 function nearest(){var m=track.scrollLeft+track.clientWidth/2,best=0,bd=1e9;cards.forEach(function(c,i){var d=Math.abs(c.offsetLeft+c.offsetWidth/2-m);if(d<bd){bd=d;best=i}});return best}
 // effetto "coverflow": scala, rotazione e trasparenza in base alla distanza dal centro
 function paint(){raf=0;var m=track.scrollLeft+track.clientWidth/2;
  cards.forEach(function(c){var d=(c.offsetLeft+c.offsetWidth/2-m)/c.offsetWidth;d=Math.max(-2,Math.min(2,d));c.style.setProperty("--d",d.toFixed(3));c.style.setProperty("--ad",Math.abs(d).toFixed(3))})}
 function mark(){cards.forEach(function(c,i){c.classList.toggle("on",i===cur);c.setAttribute("aria-selected",i===cur)});
  [].forEach.call(dots.children,function(d,i){d.classList.toggle("on",i===cur)});$("go").textContent="Apri "+segs[cur].n}
 function select(i){if(i===cur)return;var from=cur;cur=i;mark();
  seq([[PEN[i],0,.16]]);try{navigator.vibrate&&navigator.vibrate(10)}catch(e){}
  document.dispatchEvent(new CustomEvent("hub:select",{detail:{i:i,seg:segs[i],from:from,dir:i>from?1:-1}}))}
 // scelta da codice, frecce, tastiera o tocco su una scheda laterale
 function choose(i){i=(i%N+N)%N;prog=1;clearTimeout(prog._t);prog._t=setTimeout(function(){prog=0},700);
  track.scrollTo({left:leftOf(i),behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});select(i)}
 track.addEventListener("scroll",function(){if(!raf)raf=requestAnimationFrame(paint);
  clearTimeout(settle);settle=setTimeout(function(){if(!prog)select(nearest())},110)},{passive:true});
 function openIt(){var s=segs[cur];seq(OK);document.dispatchEvent(new CustomEvent("hub:open",{detail:s}));setTimeout(function(){openSec(s)},260)}
 $("go").onclick=openIt;
 $("prev").onclick=function(){choose(cur-1)};$("next").onclick=function(){choose(cur+1)};
 document.addEventListener("keydown",function(e){if(home.hidden||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
  if(e.key==="ArrowLeft"){e.preventDefault();choose(cur-1)}else if(e.key==="ArrowRight"){e.preventDefault();choose(cur+1)}});
 // rotella del mouse sul desktop: una scheda per scatto
 track.addEventListener("wheel",function(e){if(Math.abs(e.deltaY)<4||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;e.preventDefault();if(track._w)return;track._w=1;setTimeout(function(){track._w=0},300);choose(cur+(e.deltaY>0?1:-1))},{passive:false});
 // il carosello è nascosto quando una sezione è aperta: al ritorno ricentra senza animazione
 function recenter(){track.scrollLeft=leftOf(cur);paint()}
 new ResizeObserver(function(){if(track.clientWidth)recenter()}).observe(track);
 window.Disc={choose:choose,get cur(){return cur}};
 mark();requestAnimationFrame(recenter);
})();
