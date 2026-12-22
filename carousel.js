// Carosello "planetario" degli ambiti: la scheda scelta sta in primo piano, le
// altre girano su un'orbita alle sue spalle, piccole e lontane come pianeti.
// Si trascina col dito (con inerzia), la posizione è continua e una molla
// smorzata la porta sulla scheda più vicina. Mantiene l'interfaccia del vecchio
// disco: window.Disc.choose(i), Disc.cur, eventi hub:select / hub:open.
(function(){
 var box=$("car"),dots=$("cdots"),N=segs.length,cards=[],cur=0;
 var pos=0,vel=0,target=0,drag=null,last=0,raf=0;
 var still=matchMedia("(prefers-reduced-motion: reduce)").matches;
 var DESC={panel:"Cerca e annota in Obsidian",idee:"Catturale prima che scappino",sport:"Allenamenti e statistiche",musica:"Le tue canzoni da YouTube",fin:"Spese, entrate e budget",phil:"Un pensiero per oggi"};
 segs.forEach(function(s,i){
  var b=document.createElement("button");b.type="button";b.className="card";b.style.setProperty("--c",s.c);b.dataset.i=i;
  b.setAttribute("role","option");b.setAttribute("aria-label",s.n);
  b.innerHTML='<span class="ci">'+s.ic+'</span><span class="cn">'+s.n+'</span><span class="cd">'+(DESC[s.id]||s.d||"")+'</span><span class="cgo">Apri</span>';
  box.appendChild(b);cards.push({el:b,ic:b.firstChild});
  var d=document.createElement("i");d.style.setProperty("--c",s.c);dots.appendChild(d);
 });
 function wrap(d){return ((d%N)+N*1.5)%N-N/2} // distanza circolare in [-N/2, N/2)
 function idx(p){return ((Math.round(p)%N)+N)%N}
 // disegna ogni scheda secondo la sua distanza (continua) dalla posizione corrente
 // più schede ci sono, più in fretta rimpicciolisce la vicina: accanto a quella scelta ha sempre la stessa misura
 var E=Math.log(.125)/Math.log(Math.cos(2*Math.PI/N));
 function layout(){
  var W=box.clientWidth,H=box.clientHeight,cw=cards[0].el.offsetWidth,ch=cards[0].el.offsetHeight,Rx=Math.min(W*.4,210),Ry=Math.min(H*.5,140);
  cards.forEach(function(c,i){
   var d=wrap(i-pos),th=d*2*Math.PI/N,co=Math.cos(th),f=Math.pow(Math.max(0,co),E), // f=1 in primo piano, ~0 sull'orbita
    s=.13+.87*f,x=Math.sin(th)*Rx,y=-(1-co)/2*Ry,sx=s,sy=s,q=(.5+.5*f), // da lontano resta un rettangolo, solo più piccolo
    depth=(co+1)/2;
   c.el.style.transform="translate3d("+x.toFixed(1)+"px,"+y.toFixed(1)+"px,0) scale("+sx.toFixed(4)+","+sy.toFixed(4)+")";
   c.el.style.opacity=(f>.02?1:.6+.4*depth).toFixed(3);
   c.el.style.zIndex=Math.round(depth*100);
   c.el.style.setProperty("--f",f.toFixed(3));
   c.ic.style.transform="scale("+(q/sx).toFixed(3)+","+(q/sy).toFixed(3)+")";
  })}
 function mark(){cards.forEach(function(c,i){c.el.classList.toggle("on",i===cur);c.el.setAttribute("aria-selected",i===cur);c.el.tabIndex=i===cur?0:-1});
  [].forEach.call(dots.children,function(d,i){d.classList.toggle("on",i===cur)});$("go").textContent="Apri "+segs[cur].n}
 function select(i,dir){if(i===cur)return;var from=cur;cur=i;mark();
  seq([[PEN[i%PEN.length],0,.16]]);try{navigator.vibrate&&navigator.vibrate(10)}catch(e){}
  document.dispatchEvent(new CustomEvent("hub:select",{detail:{i:i,seg:segs[i],from:from,dir:dir||1}}))}
 // molla smorzata critica, indipendente dal frame rate
 function tick(t){raf=0;var dt=Math.min(.05,last?(t-last)/1000:.016);last=t;
  if(!drag){var k=still?400:90,c=2*Math.sqrt(k);vel+=((target-pos)*k-vel*c)*dt;pos+=vel*dt;
   if(Math.abs(target-pos)<.0005&&Math.abs(vel)<.001){pos=target;vel=0}}
  layout();if(drag||pos!==target)raf=requestAnimationFrame(tick);else last=0}
 function run(){if(!raf)raf=requestAnimationFrame(tick)}
 function goTo(t){var dir=t>target?1:t<target?-1:0;target=t;var i=idx(t);if(i!==cur)select(i,dir||1);run()}
 // scelta da codice, frecce, tastiera, rotella o tocco su un pianeta: via più breve
 function choose(i){i=((i%N)+N)%N;goTo(target+wrap(i-target))}
 function step(d){goTo(target+d)}
 // trascinamento: segue il dito 1:1, al rilascio l'inerzia decide dove fermarsi
 box.addEventListener("pointerdown",function(e){if(e.button>0)return;drag={x:e.clientX,y:e.clientY,p:pos,t:e.timeStamp,v:0,moved:false,id:e.pointerId};vel=0;run()});
 window.addEventListener("pointermove",function(e){if(!drag||e.pointerId!==drag.id)return;var dx=e.clientX-drag.x;
  if(!drag.moved){if(Math.abs(dx)<7)return;if(Math.abs(e.clientY-drag.y)>Math.abs(dx)){drag=null;goTo(Math.round(pos));return}drag.moved=true;try{box.setPointerCapture(e.pointerId)}catch(_){}}
  var unit=Math.min(box.clientWidth*.42,220),np=drag.p-dx/unit,dt=Math.max(1,e.timeStamp-drag.t);
  drag.v=drag.v*.6+((np-pos)/dt*1000)*.4;drag.t=e.timeStamp;pos=np;run()});
 function up(e){if(!drag||(e&&e.pointerId!==drag.id))return;var d=drag;drag=null;
  if(!d.moved){var c=e&&e.target.closest&&e.target.closest(".card");if(c){var i=+c.dataset.i;if(i===cur&&Math.abs(wrap(i-pos))<.3)openIt();else choose(i)}run();return}
  vel=d.v;var proj=pos+Math.max(-2.4,Math.min(2.4,d.v*.22)),t=Math.round(proj);if(t===target&&Math.abs(d.v)>1.2)t+=d.v>0?1:-1;goTo(t)}
 window.addEventListener("pointerup",up);window.addEventListener("pointercancel",function(){if(drag){drag=null;goTo(Math.round(pos))}});
 // da tastiera: Invio sulla scheda in primo piano la apre
 box.addEventListener("click",function(e){if(e.detail===0){var c=e.target.closest(".card");if(c&&+c.dataset.i===cur)openIt()}});
 function openIt(){var s=segs[cur];seq(OK);document.dispatchEvent(new CustomEvent("hub:open",{detail:s}));setTimeout(function(){openSec(s)},260)}
 $("go").onclick=openIt;
 $("prev").onclick=function(){step(-1)};$("next").onclick=function(){step(1)};
 document.addEventListener("keydown",function(e){if(home.hidden||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
  if(e.key==="ArrowLeft"){e.preventDefault();step(-1)}else if(e.key==="ArrowRight"){e.preventDefault();step(1)}});
 box.addEventListener("wheel",function(e){var d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;if(Math.abs(d)<4)return;e.preventDefault();if(box._w)return;box._w=1;setTimeout(function(){box._w=0},260);step(d>0?1:-1)},{passive:false});
 new ResizeObserver(function(){if(box.clientWidth)layout()}).observe(box);
 window.Disc={choose:choose,get cur(){return cur}};
 mark();layout();
})();
