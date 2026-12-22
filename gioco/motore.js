// Motore del videogioco di BOTO: ciclo, comandi, regole e schermate.
// Quattro modalità: la battaglia (qui), il jetpack (jet.js), la corsa (corsa.js)
// e il giardino zen (giardino.js, caricato solo quando serve: ha una scena sua).
// Il mondo è alto 540 unità; la larghezza segue lo schermo. La simulazione
// avanza a passetti di circa 1/120 s che riempiono esattamente il fotogramma: la
// velocità non dipende dagli FPS e il moto resta liscio con qualunque schermo.
import * as Arte from "./arte.js";
import {PI,TAU,C,Q,clamp,lerp,rnd,liscio,fuori,rgba,alone,Effetti,Sfondo,testa,boto2D,colpo,sparo,svuota,via,neon} from "./arte.js";
import * as Au from "./audio.js";
import {suona} from "./audio.js";
import {livello,Cura,dseg} from "./nemici.js";
import {Boss} from "./boss.js";
import {Jet} from "./jet.js";
import {Corsa} from "./corsa.js";

const PASSO=1/120,RIENTRO=.8,V=390,CHIAVE="gioco";
const fermo=matchMedia("(prefers-reduced-motion: reduce)").matches,tocco=matchMedia("(pointer:coarse)");
let salvati={rec:0,tempo:0,vinte:0,mus:70,eff:80,jet:0,corsa:0,modo:"boss"}; // jet e corsa: record in metri
try{Object.assign(salvati,JSON.parse(localStorage.getItem(CHIAVE)||"{}"))}catch(e){}
const salva=()=>{try{localStorage.setItem(CHIAVE,JSON.stringify(salvati))}catch(e){}};

let qual=1; // resta fra una partita e l'altra
export function avvia(box,casa){
 [C.n1,C.n2]=casa.colori;svuota();
 const cv=document.createElement("canvas"),c=cv.getContext("2d");box.appendChild(cv);
 let modo=salvati.modo,daT=null,sprB=null,sprE="",sprN=0,scheda=null,W=0,H=0,S=1,oy=0,dens=1,chiuso=false;
 const M=window.Mascot,sf=new Sfondo();
 let Zen=null,adesso=null,stato="entra",tS=0,g=null,ultimo=0,lenti=0,attesa=false,velo=0,intro=null,ruotato=false,prova=false;
 if(tocco.matches)Q.meta=true;
 const tasti={},leva={id:null,x:0,y:0},puls={};
 // posizione di BOTO sullo schermo, in pixel: usata fuori dalla partita
 const bs={x:0,y:0,l:300,yaw:0,rot:0,sq:1,alone:1,espr:""};

 // ------------------------------------------------------------ misure
 function misura(){
  W=box.clientWidth;H=box.clientHeight;if(!W||!H)return;
  dens=Math.min(devicePixelRatio||1,2,1400/Math.max(1,H),2200/W)*qual;cv.width=Math.round(W*dens);cv.height=Math.round(H*dens);
  S=Math.min(H/540,W/860);oy=(H/S-540)/2;if(g){g.VW=W/S;if(g.misura)g.misura(W,H);if(g.boss)g.boss.cx=g.VW-172}
  if(ruotato&&innerWidth>innerHeight){ruotato=false;box.classList.remove("ruota");return} // il telefono si è girato davvero
  if(stato==="gioco"&&verticale())pausa();
  // girato in orizzontale: l'invito se ne va da solo
  if(scheda&&scheda.nome==="gira"&&!verticale())stato==="gioco"?mostra("pausa"):(togli(),partenza())}
 const libera=()=>modo==="corsa"||modo==="zen"; // giochi che vanno bene anche in verticale
 const verticale=()=>!libera()&&tocco.matches&&!ruotato&&innerHeight>innerWidth;
 const ro=new ResizeObserver(misura);ro.observe(box);

 // ------------------------------------------------------------ partita
 const LIBERE={jet:Jet,corsa:Corsa};
 function nuovaPartita(){
  if(modo==="zen"){g=new Zen(box,{n1:C.n1,n2:C.n2,fermo,tocco:tocco.matches,adesso:()=>adesso||new Date(),fermato:()=>attesa,foto:si=>{pBtn.hidden=aBtn.hidden=si}});return}
  if(LIBERE[modo]){g=new LIBERE[modo]({boto,fermo,tocco:tocco.matches,rec:salvati[modo]});g.VW=W/S;if(g.misura)g.misura(W,H);return}
  g={VW:W/S,t:0,p:{x:-80,y:270,vx:0,vy:0,vita:3,inv:0,sc:0,ric:0,cad:0,sq:1,vs:0,rinc:0,scia:[],dir:[1,0],ko:false,mira:0},
   nemici:[],spari:[],colpi:[],fruste:[],bonus:[],fx:new Effetti(),boss:null,punti:0,uccisi:0,rosa:0,colpiti:0,usati:0,energia:0,raggio:0,
   scossaV:0,lento:0,lampo:0,rosso:0,code:[],scritte:[],livello:null,wait:0,finito:0,brano:"livello",
   scossa(v){this.scossaV=Math.max(this.scossaV,fermo?v*.25:v)},rallenta(s){this.lento=Math.max(this.lento,s)},dopo(s,f){this.code.push({s,f})},
   avviso(s,col=C.sole){this.scritte=[{s,col,t:0}]},musica(n){this.brano=n;Au.musica(n)},
   dist(x,y){const p=this.p;return dseg(x,y,p.x,p.y-17,p.x,p.y+17)},
   spara(k,x,y,a,v,r){if(this.colpi.length>150)return null;const b={k,x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r,t:0,g:0,s:rnd(0,9)};this.colpi.push(b);return b},
   pulisci(){this.colpi.forEach(b=>this.fx.nuvole(b.x,b.y,1,b.k==="acida"?C.acido:C.viola,40,10));this.colpi.length=0;this.fruste.forEach(f=>{if(f.corre||f.t<f.annuncio)f.via=true;else f.t=Math.max(f.t,f.annuncio+f.ferma+.23)});this.raggio=Math.min(this.raggio,.2)},
   cura(o){suona("cura");this.fx.anello(o.x,o.y,70,"#7dff9a");if(this.p.vita<3){this.p.vita++;this.fx.scritta(o.x,o.y-30,"+1 VITA","#7dff9a")}else{this.punti+=500;this.fx.scritta(o.x,o.y-30,"+500","#7dff9a")}},
   bossMorto(){this.finito=.01;this.punti+=5000;this.avviso("K.O.!",C.oro);Au.ferma()}};
  g.livello=copione();lenti=0}
 function* copione(){g.avviso("PRONTI…",C.n1);yield 1.1;g.avviso("DECOLLO!",C.sole);yield* livello(g);
  g.nemici.forEach(n=>{n.cad=0});g.avviso("ATTENZIONE",C.rosso);suona("ruggito");Au.ferma();yield 1.6;g.boss=new Boss(g);g.musica("boss");Au.fase_(1);yield 1.2;g.avviso("CTATOTOTOT",C.abisso)}

 function direzione(){let x=(tasti.dx?1:0)-(tasti.sx?1:0),y=(tasti.giu?1:0)-(tasti.su?1:0);const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}if(leva.id!==null){x=leva.x;y=leva.y}return [x,y]}
 function passo(dt){
  const p=g.p;g.t+=dt;sf.passo(dt,g.boss?70:lerp(120,170,clamp(g.t/110,0,1)));
  for(const q of g.code)if((q.s-=dt)<=0)q.f();g.code=g.code.filter(q=>q.s>0);
  // --- BOTO ---
  p.inv=Math.max(0,p.inv-dt);p.ric=Math.max(0,p.ric-dt);p.cad-=dt;p.rinc=Math.max(0,p.rinc-dt*9);p.vs+=((1-p.sq)*300-p.vs*15)*dt;p.sq+=p.vs*dt;
  if(p.ko){p.vy+=130*dt;p.vx*=Math.exp(-dt);p.x+=p.vx*dt;p.y+=p.vy*dt;if(Math.random()<dt*22)g.fx.nuvole(p.x,p.y-20,1,"#8fb3c9",40,13)}
  else{
   const [ix,iy]=direzione(),v=g.raggio>0?V*.45:V;if(Math.hypot(ix,iy)>.25){const l=Math.hypot(ix,iy);p.dir=[ix/l,iy/l]}
   if(tasti.scatto&&p.ric<=0&&g.raggio<=0){const d=Math.hypot(ix,iy)>.25?p.dir:[1,0];p.sc=.19;p.sd=d;p.ric=1;p.inv=Math.max(p.inv,.34);p.vs+=7;suona("scatto");g.fx.nuvole(p.x-d[0]*20,p.y-d[1]*20,6,C.n1,120,15)}tasti.scatto=false;
   if(p.sc>0){p.sc-=dt;p.vx=p.sd[0]*1050;p.vy=p.sd[1]*1050;p.sq=1.3;p.tr=(p.tr||0)-dt;if(p.tr<=0){p.tr=.028;p.scia.push({x:p.x,y:p.y,t:0,nuova:true})}if(p.sc<=0){p.vx*=.3;p.vy*=.3;p.vs-=5}}
   else{const k=1-Math.exp(-dt*17);p.vx+=(ix*v-p.vx)*k;p.vy+=(iy*v-p.vy)*k}
   p.x+=p.vx*dt;p.y+=p.vy*dt;if(g.t<1.2&&p.x<170)p.x+=(180-p.x)*dt*4;else p.x=clamp(p.x,34,g.boss?g.VW-400:g.VW-60);p.y=clamp(p.y,46,494);
   if(!fermo&&Math.random()<dt*26)g.fx.pixel(p.x-6,p.y+26,1,-150,[C.n1,C.n2]);
   const fuoco=tasti.spara;p.mira=lerp(p.mira,fuoco||g.raggio>0?1:.55,1-Math.exp(-dt*12));
   if(tasti.super&&g.energia>=5&&p.sc<=0&&g.finito===0){g.energia=0;g.raggio=1.5;g.usati++;suona("raggio");g.scossa(8);g.lampo=.35;p.vs+=5;g.fx.anello(p.x+46,p.y,90,C.n1,.4,8)}tasti.super=false;
   if(g.raggio>0){g.raggio-=dt;p.inv=Math.max(p.inv,.25);g.scossa(2.2);const x0=p.x+44,h=34;g.colpi=g.colpi.filter(b=>{if(b.x>x0&&Math.abs(b.y-p.y)<h+b.r){g.fx.scintille(b.x,b.y,3,C.n1);return false}return true});
    for(const n of g.nemici)if(n.x>x0-20&&Math.abs(n.y-p.y)<h+n.r)n.colpito(g,26*dt);if(g.boss&&g.boss.tocca(g.boss.x-60,p.y,h))g.boss.colpito(g,26*dt)}
   else if(fuoco&&p.cad<=0&&g.finito===0){p.cad=.12;p.rinc=1;g.spari.push({x:p.x+48,y:p.y+2,vx:980,vy:p.vy*.12,t:0});g.fx.stella(p.x+50,p.y+2,11,C.n1,.07);suona("sparo")}}
  for(const s of p.scia)s.t+=dt;p.scia=p.scia.filter(s=>s.t<.32);
  // --- copione ---
  if(g.livello&&!p.ko){g.wait-=dt;if(g.wait<=0){const r=g.livello.next();if(r.done)g.livello=null;else g.wait+=r.value}}
  // --- nemici, colpi, boss ---
  for(const n of g.nemici)n.passo(g,dt);if(g.boss)g.boss.passo(g,dt);for(const f of g.fruste)f.passo(g,dt);for(const b of g.bonus)b.passo(g,dt);
  for(const s of g.spari){s.x+=s.vx*dt;s.y+=s.vy*dt;s.t+=dt;if(s.x>g.VW+40){s.via=true;continue}
   let preso=null;for(const n of g.nemici)if(!n.via&&n.x<g.VW+20&&n.tocca(s.x,s.y,6)){preso=n;break}if(!preso&&g.boss&&g.boss.stato!=="morte"&&g.boss.tocca(s.x,s.y,4))preso=g.boss;
   if(preso){s.via=true;preso.colpito(g,1);g.fx.scintille(s.x,s.y,3,"#ffffff",200,PI,2);if(g.energia<5){g.energia=Math.min(5,g.energia+.03);if(g.energia===5)suona("pronto")}}}
  for(const b of g.colpi){b.t+=dt;b.vy+=b.g*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.x<-40||b.x>g.VW+90||b.y>590||(b.y<-50&&!b.g)||b.y<-420){b.via=true;continue}
   if(p.ko||g.finito)continue;const d=g.dist(b.x,b.y);
   if(b.k==="rosa"&&p.sc>0&&d<b.r+34){b.via=true;g.rosa++;g.punti+=250;g.energia=Math.min(5,g.energia+1);p.ric=Math.min(p.ric,.15);g.fx.anello(b.x,b.y,80,C.rosa);g.fx.stella(b.x,b.y,34,C.rosa);g.fx.scritta(b.x,b.y-26,"PRESA!",C.rosa);suona("rosa");continue}
   if(d<b.r*.78+11){b.via=true;ferisci(b.x,b.y)}}
  if(!p.ko&&p.inv<=0&&!g.finito){
   const punti=[p.y-17,p.y,p.y+17];
   fuoriTutto:{for(const n of g.nemici){for(const y of punti)if(n.tocca(p.x,y,8)||n.frusta&&n.frusta(p.x,y,10)){ferisci(p.x+20,p.y);break fuoriTutto}}
    for(const f of g.fruste)for(const y of punti)if(f.tocca(p.x,y,10)){ferisci(p.x+20,p.y);break fuoriTutto}}}
  const vivi=a=>{let j=0;for(const e of a)if(!e.via)a[j++]=e;a.length=j};[g.nemici,g.spari,g.colpi,g.fruste,g.bonus].forEach(vivi);
  g.fx.passo(dt);for(const s of g.scritte)s.t+=dt;g.scritte=g.scritte.filter(s=>s.t<1.5);
  if(g.finito){g.finito+=dt;if(p.ko?g.finito>2:g.finito>6.2)esito(!p.ko)}
  sf.tinta=lerp(sf.tinta,g.boss?(g.boss.divo?2:1):0,1-Math.exp(-dt*1.4))}
 function ferisci(x,y){const p=g.p;if(p.inv>0||p.ko||g.finito)return;p.vita--;g.colpiti++;p.inv=1.5;p.vs-=8;g.rosso=1;g.lampo=.45;g.scossa(9);g.rallenta(.16);suona("colpito");g.fx.scoppio(x,y,20,C.rosso);p.ahi=.7;try{navigator.vibrate&&navigator.vibrate(60)}catch(e){}
  if(p.vita<=0){p.ko=true;p.vx=-60;p.vy=-190;g.finito=.01;g.rallenta(.9);Au.ferma();suona("boato");g.avviso("ACCIDENTI!",C.rosso)}}

 // ------------------------------------------------------------ disegno
 // BOTO: x,y centro del corpo in pixel logici, l lato del riquadro
 function boto(x,y,l,o={}){
  c.save();c.translate(x,y);c.rotate(o.rot||0);const q=o.sq||1;c.scale(q,1/q);c.globalAlpha*=o.a===undefined?1:o.a;
  if(M){let s=sprB;const px=clamp(l*dens*(o.gioco?(o.k||S)*1.15:1),160,900);
   // in partita il 3D si ridisegna un fotogramma sì e uno no; posizione e rotazione restano fluide
   if(!o.gioco||!s||o.espr!==sprE||++sprN%2===0){const t=M.posa({lato:px,yaw:o.yaw||0,espr:o.espr,alone:o.alone||0,mira:o.mira||0,colpo:o.colpo||0,sguardo:o.sguardo,casa:o.casa,arrivo:o.arrivo});
    if(o.gioco){sprE=o.espr;if(!s)s=sprB=document.createElement("canvas");if(s.width!==t.width)s.width=s.height=t.width;const z=s.getContext("2d");z.globalCompositeOperation="copy";z.drawImage(t,0,0)}else s=t}
   c.drawImage(s,-l/2,-l/2+l*.09,l,l)}
  else{c.scale(l/141,l/141);boto2D(c,performance.now()/1000)}
  c.restore()}
 // il boss ha decine di tentacoli: sui dispositivi lenti si ridisegna un fotogramma
 // sì e uno no su un foglio a parte, che segue comunque la sua posizione
 let fB=null,nB=0,xB=0,yB=0;
 function disegnaBoss(){const b=g.boss,X=g.VW-580;if(!Q.meta||b.luce>0||b.ban||b.stato==="morte"){fB=null;b.disegna(c,g);return}
  const z=S*dens,w=Math.ceil(700*z),h=Math.ceil(620*z);
  if(!fB||fB.width!==w||fB.height!==h||++nB%2===0){if(!fB||fB.width!==w||fB.height!==h){fB=document.createElement("canvas");fB.width=w;fB.height=h}
   const k=fB.getContext("2d");k.setTransform(1,0,0,1,0,0);k.clearRect(0,0,w,h);k.setTransform(z,0,0,z,-X*z,40*z);k.lineCap=k.lineJoin="round";b.disegna(k,g);xB=b.x;yB=b.y}
  c.drawImage(fB,X+b.x-xB,-40+b.y-yB,700,620)}
 function disegnaLibera(){c.save();const s=g.scossaV;if(s>.1)c.translate(rnd(-s,s),rnd(-s,s));c.lineCap=c.lineJoin="round";
  if(modo==="jet"){c.scale(S,S);c.translate(0,oy);g.disegna(c,oy)}else g.disegna(c);c.restore();veli();g.hud(c,W,H,Math.max(S,Math.min(W/460,.95)),sa)}
 function veli(){
  if(g.rosso>.01){const l=c.createRadialGradient(W/2,H/2,H*.35,W/2,H/2,W*.62);l.addColorStop(0,"rgba(255,50,80,0)");l.addColorStop(1,`rgba(255,50,80,${g.rosso*.5})`);c.fillStyle=l;c.fillRect(0,0,W,H)}
  if(g.lampo>.01){c.fillStyle=`rgba(255,255,255,${g.lampo*(fermo?.3:.8)})`;c.fillRect(0,0,W,H)}}
 function disegnaPartita(k){
  const p=g.p,X=g.VW;c.save();c.scale(S,S);c.translate(0,oy);
  const sc=g.scossaV;if(sc>.1)c.translate(rnd(-sc,sc),rnd(-sc,sc));c.lineCap=c.lineJoin="round";
  for(const f of g.fruste)f.disegna(c,g);if(g.boss)disegnaBoss();for(const n of g.nemici)n.disegna(c,g);for(const b of g.bonus)b.disegna(c);
  for(const s of g.spari)sparo(c,s);
  if(g.raggio>0){const x=p.x+44,z=Math.min(1,g.raggio*6,(1.5-g.raggio)*9),h=(34+Math.sin(g.t*60)*4)*z,l=c.createLinearGradient(0,p.y-h,0,p.y+h);l.addColorStop(0,rgba(C.n1,.1));l.addColorStop(.25,C.n1);l.addColorStop(.5,"#ffffff");l.addColorStop(.75,C.n1);l.addColorStop(1,rgba(C.n1,.1));c.fillStyle=l;c.beginPath();c.moveTo(x-6,p.y);c.quadraticCurveTo(x+6,p.y-h,x+50,p.y-h);c.lineTo(X+40,p.y-h);c.lineTo(X+40,p.y+h);c.lineTo(x+50,p.y+h);c.quadraticCurveTo(x+6,p.y+h,x-6,p.y);c.fill();c.strokeStyle=rgba(C.n2,.9);c.lineWidth=2;for(let i=0;i<2;i++){c.beginPath();for(let a=x+20;a<X+40;a+=16){const y=p.y+Math.sin(a*.035-g.t*30+i*PI)*h*1.12;a===x+20?c.moveTo(a,y):c.lineTo(a,y)}c.stroke()}alone(c,x,p.y,80,C.n1,z)}
  // scia dello scatto: copie di BOTO a pixel, come la scia olografica della home
  c.imageSmoothingEnabled=false;for(const s of p.scia)if(s.img){c.globalAlpha=(1-s.t/.32)*.6;c.drawImage(s.img,s.x-79,s.y-79+14,158,158)}c.globalAlpha=1;c.imageSmoothingEnabled=true;
  if(k>0){const l=clamp(p.vx/V,-1,1),lampeggia=p.inv>.34&&!p.ko&&Math.sin(g.t*38)>.35;p.ahi=Math.max(0,(p.ahi||0)-1/60);
   const espr=p.ko?"ko":p.ahi>0?"ahi":g.finito?"happy":p.sc>0?"wow":g.raggio>0||tasti.spara||g.boss?"grinta":"";
   if(p.inv>0&&p.sc<=0&&p.inv<.34)alone(c,p.x,p.y,60,C.n1,.4);
   const sq=p.sq*(1-p.rinc*.05);alone(c,p.x,p.y,78,C.n1,p.ko?0:.22);boto(p.x-p.rinc*3,p.y,158,{gioco:true,yaw:p.ko?g.t*7:.92-(l<0?-l*.35:0),rot:p.ko?Math.sin(g.t*5)*.5:l*.2+clamp(p.vy/V,-1,1)*.1+.06,sq,a:lampeggia?.3:1,espr,mira:p.ko?0:p.mira,colpo:p.rinc,sguardo:[.5,clamp(p.vy/V,-1,1)*.7]});
   const n=p.scia.find(s=>s.nuova);if(n&&M){n.nuova=false;const q=document.createElement("canvas");q.width=q.height=44;const z=q.getContext("2d");z.drawImage(sprB,0,0,44,44);z.globalCompositeOperation="source-atop";z.fillStyle=p.scia.length%2?C.n1:C.n2;z.globalAlpha=.75;z.fillRect(0,0,44,44);n.img=q}}
  for(const b of g.colpi)colpo(c,b,g.t);g.fx.disegna(c);
  c.restore();
  veli();hud()}
 let sa=[0,0,0,0];
 function margini(){const s=getComputedStyle(pBtn);sa=[Math.max(0,parseFloat(s.top)-10)||0,Math.max(0,parseFloat(s.right)-12)||0]}
 function hud(){const p=g.p;c.save();c.scale(S,S);c.lineCap=c.lineJoin="round";const x0=sa[1]/S,y0=sa[0]/S,X=g.VW,B=H/S;
  for(let i=0;i<3;i++){const on=i<p.vita,ult=p.vita===1&&i===0;testa(c,36+x0+i*42,44+y0,1.05+(ult?Math.sin(g.t*9)*.08:0),on?"ok":"ko")}
  // energia: cinque celle a losanga
  for(let i=0;i<5;i++){const x=28+x0+i*24,y=82+y0,f=clamp(g.energia-i,0,1),pieno=g.energia>=5;const q=new Path2D(`M${x-4} ${y+8}L${x+4} ${y-8}H${x+18}L${x+10} ${y+8}Z`);c.fillStyle="rgba(6,12,28,.7)";c.fill(q);if(f>0){c.save();c.clip(q);c.fillStyle=pieno&&Math.sin(g.t*10)>0?"#fff6d0":C.sole;c.fillRect(x-4,y-8,22*f,16);c.restore()}c.strokeStyle=C.sole;c.lineWidth=1.4;c.stroke(q)}
  if(g.energia>=5){c.font="700 10px Orbitron,system-ui,sans-serif";c.textAlign="left";c.fillStyle=C.sole;c.fillText(tocco.matches?"RAGGIO":"RAGGIO: E",26+x0,106+y0)}
  c.font="700 17px Orbitron,system-ui,sans-serif";c.textAlign="right";c.fillStyle="#e6f6ff";c.lineWidth=5;c.strokeStyle="rgba(3,5,13,.8)";const pt=String(Math.round(g.punti)).padStart(6,"0");c.strokeText(pt,X-124/S-x0-8,36+y0);c.fillText(pt,X-124/S-x0-8,36+y0);
  const b=g.boss;if(b&&b.stato!=="arrivo"){const w=Math.min(380,X*.36),x=X/2-w/2,y=26+y0;c.textAlign="center";c.font="700 11px Orbitron,system-ui,sans-serif";c.fillStyle=b.divo?C.oro:"#c9ffe9";c.lineWidth=4;c.strokeStyle="rgba(3,5,13,.8)";c.strokeText("CTATOTOTOT",X/2,y-6);c.fillText("CTATOTOTOT",X/2,y-6);
   const seg=(w-12)/3;for(let i=0;i<3;i++){const f=b.fase>i+1||b.stato==="morte"?0:b.fase===i+1?b.frazione:1,xx=x+i*(seg+6),q=new Path2D();q.roundRect(xx,y,seg,10,5);c.fillStyle="rgba(4,8,20,.8)";c.fill(q);if(f>0){c.save();c.clip(q);c.fillStyle=[C.abisso,C.acido,C.oro][i];c.fillRect(xx,y,seg*f,10);c.restore()}c.strokeStyle=rgba("#ffffff",.55);c.lineWidth=1.2;c.stroke(q)}}
  for(const s of g.scritte){const k=s.t/1.5,e=k<.14?1.7-.7*fuori(k/.14):1,a=k>.75?(1-k)/.25:1,gr=Math.min(54,X/(s.s.length*.95));c.save();c.translate(X/2,B/2-60);c.scale(e,e);c.rotate(-.03);c.globalAlpha=a;c.textAlign="center";c.font=`700 ${gr}px Orbitron,system-ui,sans-serif`;c.lineWidth=9;c.strokeStyle="rgba(3,5,13,.85)";c.strokeText(s.s,0,0);c.lineWidth=2.5;c.strokeStyle=s.col;c.strokeText(s.s,0,0);c.fillStyle="#fff";c.fillText(s.s,0,0);c.restore()}
  c.restore()}

 // posizioni di BOTO fuori dalla partita
 function posCasa(){const r=casa.stage.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2-r.height*.09,l:r.height}}
 function posTitolo(t){const v=H>W*1.05,l=v?Math.min(W*1.05,H*.44):Math.min(H*.92,W*.5);return {x:v?W/2:W*.26,y:(v?H*.27:H*.5)+Math.sin(t*1.6)*l*.02,l}}
 function posGioco(){return modo==="zen"?{x:W/2,y:H*.5,l:H*.34,yaw:.2}:modo==="corsa"&&g?g.posto():modo==="jet"?{x:190*S,y:(448+oy)*S,l:124*S,yaw:.92}:{x:180*S,y:(270+oy)*S,l:158*S,yaw:.92}}
 function disegna(){
  if(chiuso)return;
  c.setTransform(dens,0,0,dens,0,0);
  if(stato==="entra"||stato==="esce"){
   const D=stato==="entra"?1.5:RIENTRO,k=clamp(tS/D,0,1);velo=stato==="entra"?liscio(clamp((tS-.25)/.9,0,1)):1-liscio(clamp((tS-.05)/.5,0,1));
   c.clearRect(0,0,W,H);c.globalAlpha=velo;sf.disegna(c,W,H,stato==="entra"?Math.sin(k*PI)*.8:0);c.globalAlpha=1;
   const A=stato==="entra"?intro:bs.da,B=stato==="entra"?posTitolo(tS):posCasa();
   // anticipazione: si accuccia, poi parte in volo con una giravolta
   const T0=stato==="entra"?.24:.08,a=clamp(tS/(T0+.04),0,1),q=liscio(clamp((tS-T0)/(D-T0),0,1)),casa_=stato==="entra"?1-clamp(tS/.5,0,1):clamp((q-.6)*2.5,0,1),v=Math.sin(q*PI);
   boto(lerp(A.x,B.x,q),lerp(A.y,B.y,q)-v*Math.min(H,W)*.1+Math.sin(a*PI)*A.l*.03,lerp(A.l,B.l,q),{yaw:stato==="entra"?.45*q+TAU*q*(fermo?0:1):lerp(.45,0,q)-TAU*q*(fermo?0:1),rot:v*(B.x>=A.x?.24:-.24),sq:1+Math.sin(a*PI)*.13-v*.08,alone:stato==="entra"?1-clamp(tS/.5,0,1):clamp((q-.8)*5,0,1),espr:stato==="entra"&&tS<.5?"wow":"happy",casa:casa_,arrivo:stato==="esce"});return}
  if(stato==="titolo"){sf.disegna(c,W,H);let p=posTitolo(tS+1.5),y=.45;if(daT){const q=liscio(clamp(tS/.7,0,1));p={x:lerp(daT.x,p.x,q),y:lerp(daT.y,p.y,q),l:lerp(daT.l,p.l,q)};y=lerp(daT.yaw,.45,q);if(q>=1)daT=null}
   boto(p.x,p.y,p.l,{yaw:y+Math.sin(tS*.8)*.12,rot:Math.sin(tS*1.1)*.03,sq:1+Math.sin(tS*3.2)*.012,espr:tS%7>5.4?"happy":""});return}
  if(stato==="lancio"){const k=clamp(tS/1,0,1),q=liscio(k),A=posTitolo(1.5),B=posGioco();sf.disegna(c,W,H,Math.sin(k*PI));boto(lerp(A.x,B.x,q)+Math.sin(k*PI)*W*.06,lerp(A.y,B.y,q),lerp(A.l,B.l,q),{yaw:lerp(.45,B.yaw||PI,q),rot:Math.sin(k*PI)*.3,sq:1+Math.sin(k*PI)*.18,espr:"grinta",mira:modo==="boss"?q*.55:0});return}
  if(!g)return;if(g.zen){g.disegna();return}sf.disegna(c,W,H);g.libero?disegnaLibera():disegnaPartita(1)}

 function ciclo(t){
  if(chiuso)return;requestAnimationFrame(ciclo);if(prova)return;let dt=ultimo?(t-ultimo)/1000:.016;ultimo=t;
  if(document.hidden)return;
  // se per circa un secondo non regge: boss a fotogrammi alterni, poi risoluzione, poi aloni
  if(stato==="gioco"&&!attesa){lenti=dt>.0215?lenti+1:Math.max(0,lenti-.5);if(lenti>50){lenti=0;if(g.zen)g.rallentato();else if(!Q.meta)Q.meta=true;else if(qual>.55){qual-=.2;misura()}else Q.alone=false}}
  avanza(Math.min(dt,.05));disegna()}
 function avanza(dt){
  if(attesa)return;tS+=dt;
  if(stato==="entra"){sf.passo(dt,90);if(tS>1.05&&!intro.coperto){intro.coperto=true;casa.coperto()}if(tS>=1.5){vai("titolo");mostra("titolo")}}
  else if(stato==="esce"){if(tS>=RIENTRO)fine()}
  else if(stato==="titolo")sf.passo(dt,60);
  else if(stato==="lancio"){sf.passo(dt,60+Math.sin(clamp(tS,0,1)*PI)*900);if(tS>=1){vai("gioco");if(!g.libero)g.p.x=180;if(g.zen)g.el.classList.add("on");comandi(true)}}
  else if(stato==="gioco"&&g.zen)g.passo(dt,tasti);
  else if(stato==="gioco"){let k=dt;if(g.lento>0){g.lento-=dt;k*=.3}g.scossaV*=Math.exp(-dt*7);g.lampo=Math.max(0,g.lampo-dt*2.6);g.rosso=Math.max(0,g.rosso-dt*1.6);
   const n=Math.max(1,Math.round(k/PASSO));for(let i=0;i<n&&stato==="gioco"&&!attesa;i++)g.libero?passoLibero(k/n):passo(k/n)}}
 function passoLibero(dt){sf.passo(dt,modo==="jet"?g.v*.35:26);g.passo(dt,tasti);if(g.finito>2.1)esito(false)}
 function vai(s){stato=s;tS=0}

 // ------------------------------------------------------------ schermate
 const el=(h)=>{const d=document.createElement("div");d.innerHTML=h;return d.firstElementChild};
 const pBtn=el('<button type="button" class="g-pausa" aria-label="Pausa" hidden><svg viewBox="0 0 20 20"><path d="M6 3v14M14 3v14"/></svg></button>');
 const cmd=el('<div hidden><div class="g-leva"><i><b></b></i></div><button type="button" class="g-tasto g-super" aria-label="Raggio"><svg viewBox="0 0 24 24"><path d="M13 2L5 13h6l-1 9 9-12h-6z"/></svg></button><button type="button" class="g-tasto g-scatto" aria-label="Scatto"><svg viewBox="0 0 24 24"><path d="M12 5l7 7-7 7M4 5l7 7-7 7"/></svg></button><button type="button" class="g-tasto g-spara" aria-label="Spara"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="6"/><path d="M12 1v6M12 17v6M1 12h6M17 12h6"/></svg></button></div>');
 // l'audio del gioco ha un suo interruttore, sempre visibile e indipendente da quello della home
 const aBtn=el('<button type="button" class="g-pausa g-audio"><svg viewBox="0 0 20 20" stroke-linejoin="round"><path d="M3 8v4h3l4 3V5L6 8z"/><path class="onde" d="M13 7.500q2 2.500 0 5M15.500 5q4 5 0 10"/><path class="croce" d="M13.500 8l4 4M17.500 8l-4 4"/></svg></button>');
 const segnaAudio=()=>{const m=Au.volumi().muto;aBtn.classList.toggle("spento",m);aBtn.setAttribute("aria-label",m?"Attiva audio":"Disattiva audio");const b=box.querySelector("[data-a=muto]");if(b)b.textContent=m?"Attiva audio":"Disattiva audio"};
 const cambiaAudio=()=>{const m=!Au.volumi().muto;Au.volumi({muto:m});try{localStorage.setItem("gioco-muto",m?"1":"0")}catch(e){}if(!attesa||stato!=="gioco")Au.sblocca();segnaAudio()};
 aBtn.onclick=()=>{cambiaAudio();aBtn.blur()};
 // jetpack e corsa: tutto lo schermo è il comando
 const zonaL=el('<div class="g-zona" hidden></div>');
 box.append(zonaL,cmd,pBtn,aBtn);
 const VOL=()=>`<div class="g-vol"><label for="g-mus">Musica</label><input id="g-mus" type="range" min="0" max="100" value="${salvati.mus}"><label for="g-eff">Effetti</label><input id="g-eff" type="range" min="0" max="100" value="${salvati.eff}"></div>`;
 const MUTO=()=>`<button type="button" data-a="muto">${Au.volumi().muto?"Attiva audio":"Disattiva audio"}</button>`;
 const GIOCHI={
  boss:{nome:"Ctatototot",sotto:"Spara, schiva e abbatti il mostro",ico:'<circle cx="24" cy="19" r="12"/><path d="M17 19q5-6 10 0q-5 4-10 0M29 13l7 2v6l-6 1zM27 9l9 6M14 29q-6 5-3 11M20 31q-3 6 0 11M28 31q3 6 0 11M34 29q6 5 3 11"/>',
   rec:()=>salvati.rec?salvati.rec+" punti":"",
   istr:()=>(tocco.matches?[["LEVA","A sinistra: vola in ogni direzione"],["MIRINO","Tieni premuto per sparare"],["FRECCE","Scatto: per un attimo nulla ti colpisce"],["FULMINE","Raggio, quando l'energia è piena"]]:[["FRECCE / WASD","Vola in ogni direzione"],["SPAZIO","Tieni premuto per sparare"],["SHIFT","Scatto: per un attimo nulla ti colpisce"],["E","Raggio, quando l'energia è piena"]]),
   nota:"Attraversa con lo scatto le sfere rosa con la stella: ricaricano l'energia. Hai 3 vite e nessun checkpoint."},
  jet:{nome:"Jetpack",sotto:"Vola più lontano che puoi",ico:'<path d="M19 8h10l3 9-3 13h-10l-3-13zM17 15h14M12 14v12M36 14v12M21 33l3 10 3-10M5 20H1M6 27H2"/>',
   rec:()=>salvati.jet?salvati.jet+" m":"",
   istr:()=>[[tocco.matches?"TOCCO":"SPAZIO / MOUSE","Tieni premuto per salire, lascia per scendere"],["BARRIERE","Passa sopra, sotto o in mezzo"],["SQUALI","Il segnale sul bordo mostra da dove arrivano"],["RAGGI","Vai nella fascia rimasta libera"]],
   nota:"Un colpo solo e la corsa finisce, a meno di avere lo scudo verde."},
  corsa:{nome:"Corsa stellare",sotto:"Tre corsie: schiva, salta, scivola",ico:'<path d="M18 6L4 43M30 6L44 43M22 6L18 43M26 6L30 43M20 28h8v8h-8zM11 16h7M30 16h7"/>',
   rec:()=>salvati.corsa?salvati.corsa+" m":"",
   istr:()=>tocco.matches?[["DESTRA, SINISTRA","Scorri per cambiare corsia"],["SU","Scorri per saltare le transenne gialle"],["GIÙ","Scorri per passare sotto i portali rosa"]]:[["DESTRA, SINISTRA","Frecce o A e D: cambi corsia"],["SU","Freccia, W o spazio: salti le transenne gialle"],["GIÙ","Freccia o S: passi sotto i portali rosa"]],
   nota:"I vagoni si evitano cambiando corsia. Se ne urti uno di lato barcolli: due urti ravvicinati e la corsa finisce."}};
 GIOCHI.zen={nome:"Giardino zen",sotto:"Rastrella, pianta, respira",ico:'<path d="M6 38q18-9 36 0M10 43q14-6 28 0M24 34V20M24 24q-9 0-11-7q9-1 11 7M24 20q0-9 9-11q2 10-9 11"/><circle cx="37" cy="29" r="3.500"/>',rec:()=>"",
  istr:()=>[["RASTRELLO","Trascina sulla ghiaia: linee, onde, cerchi"],["TERRENO","Dipingi laghetti, ruscelli e muschio"],["OGGETTI","Scegli e tocca dove posare. Con «Guarda» li tocchi per spostarli o toglierli"],["VISTA",tocco.matches?"Con due dita sposti e ingrandisci":"Trascina con «Guarda» o col tasto destro; rotellina per ingrandire"]],
  nota:"Niente punti né scadenze. Giorno, notte e stagioni sono quelli veri, le piante non appassiscono e tutto si salva da solo."};
 const ISTR=m=>`<div class="g-tab" role="group" aria-label="Gioco">${Object.keys(GIOCHI).map(k=>`<button type="button" data-a="istr" data-m="${k}" aria-pressed="${k===m}">${GIOCHI[k].nome}</button>`).join("")}</div><dl class="g-istr">${GIOCHI[m].istr().map(x=>`<dt>${x[0]}</dt><dd>${x[1]}</dd>`).join("")}</dl><p>${GIOCHI[m].nota}</p>`;
 const tempo=s=>Math.floor(s/60)+":"+String(Math.floor(s%60)).padStart(2,"0");
 const FRASI=[["Il vuoto non ti ha nemmeno notato.","Neanche i miei dischi si sono scaldati."],["Bel volo. Peccato per l'atterraggio.","I miei tentacoli dormivano ancora."],["Più ti agiti, più ti trovo.","Ti guardo con un occhio solo. Basta."],["Le mie ventose ricordano il tuo nome.","Non eri il primo. Non sei stato l'ultimo."],["Quasi perfetto. Io lo sono già.","Eri a un soffio. Un soffio cosmico."]];
 function mostra(q,d){
  togli();const T={
   titolo:()=>`<div class="g-velo g-titolo"><div class="g-scheda"><h2>BOTO<small>SCEGLI IL GIOCO</small></h2><div class="g-giochi">${Object.keys(GIOCHI).map(k=>{const q=GIOCHI[k],r=q.rec();return `<button type="button" data-a="gioca" data-m="${k}"${k===modo?' class="main"':""}><svg viewBox="0 0 48 48" aria-hidden="true">${q.ico}</svg><span><b>${q.nome}</b><small>${q.sotto}</small></span>${r?`<em><small>Record</small>${r}</em>`:""}</button>`}).join("")}</div><div class="g-bott"><button type="button" data-a="istr">Istruzioni</button><button type="button" data-a="audio">Volume</button><button type="button" data-a="esci">Esci</button></div></div></div>`,
   istr:()=>`<div class="g-velo scuro"><div class="g-scheda"><h2>Istruzioni</h2>${ISTR(d||modo)}<div class="g-bott"><button type="button" class="main" data-a="titolo">Ho capito</button></div></div></div>`,
   audio:()=>`<div class="g-velo scuro"><div class="g-scheda"><h2>Volume</h2>${VOL()}<div class="g-bott">${MUTO()}<button type="button" class="main" data-a="titolo">Fatto</button></div></div></div>`,
   fine:()=>`<div class="g-velo scuro"><div class="g-scheda"><h2>${GIOCHI[modo].nome}</h2><div class="g-voto">${d.m} m</div>${d.rec?'<p class="g-nuovo">Nuovo record!</p>':`<p class="g-rec">Record ${d.r} m</p>`}<p>${d.cr===1?"1 cristallo raccolto":d.cr+" cristalli raccolti"}</p><div class="g-bott"><button type="button" class="main" data-a="rifai">Rigioca</button><button type="button" data-a="menu">Altri giochi</button><button type="button" data-a="esci">Esci</button></div></div></div>`,
  zen:()=>`<div class="g-velo scuro"><div class="g-scheda"><h2>Giardino zen</h2>${VOL()}<div class="g-bott"><button type="button" class="main" data-a="riprendi">Riprendi</button>${MUTO()}<button type="button" data-a="svuota">Svuota il giardino</button><button type="button" data-a="menu">Altri giochi</button><button type="button" data-a="esci">Esci</button></div><p class="g-rec">Si salva da solo: puoi uscire quando vuoi.</p></div></div>`,
   errore:()=>`<div class="g-velo scuro"><div class="g-scheda"><h2>Giardino zen</h2><p>Il giardino non si è aperto. Riprova: la prima volta serve la rete.</p><div class="g-bott"><button type="button" class="main" data-a="menu">Altri giochi</button><button type="button" data-a="esci">Esci</button></div></div></div>`,
   pausa:()=>`<div class="g-velo scuro"><div class="g-scheda"><h2>Pausa</h2>${VOL()}<div class="g-bott"><button type="button" class="main" data-a="riprendi">Riprendi</button><button type="button" data-a="rifai">Ricomincia</button>${MUTO()}<button type="button" data-a="menu">Altri giochi</button><button type="button" data-a="esci">Esci</button></div></div></div>`,
   gira:()=>`<div class="g-velo scuro"><div class="g-scheda g-gira"><svg viewBox="0 0 48 48"><rect x="15" y="6" width="18" height="36" rx="4"/><path d="M22 37h4"/></svg><h2>Gira il telefono</h2><p>Si gioca in orizzontale.</p><div class="g-bott"><button type="button" class="main" data-a="ruota">Lo schermo non gira</button><button type="button" data-a="esci">Esci</button></div></div></div>`,
   perso:()=>{const f=FRASI[clamp(d.k*5|0,0,4)];return `<div class="g-velo scuro"><div class="g-scheda"><h2>Sconfitta</h2><p>«${f[Math.random()*f.length|0]}»<br><small>Ctatototot</small></p><div class="g-via" role="img" aria-label="Sei arrivato al ${Math.round(d.k*100)} per cento"><i style="left:55%"></i><i style="left:70%"></i><i style="left:85%"></i><i style="left:100%"></i><span style="left:0%"></span></div><p>${d.punti} punti${d.rec?" · nuovo record!":" · record "+salvati.rec}</p><div class="g-bott"><button type="button" class="main" data-a="rifai">Riprova</button><button type="button" data-a="menu">Altri giochi</button><button type="button" data-a="esci">Esci</button></div></div></div>`},
   vinto:()=>`<div class="g-velo scuro"><div class="g-scheda"><h2>Vittoria!</h2><div class="g-voto">${d.voto}</div><div class="g-dati"><span>Tempo</span><b>${tempo(d.t)}</b><span>Vite rimaste</span><b>${d.vita} / 3</b><span>Sfere rosa prese</span><b>${d.rosa}</b><span>Nemici abbattuti</span><b>${d.ucc}</b><span>Punti${d.rec?" (nuovo record!)":""}</span><b>${d.punti}</b></div><div class="g-bott"><button type="button" class="main" data-a="rifai">Rigioca</button><button type="button" data-a="menu">Altri giochi</button><button type="button" data-a="esci">Esci</button></div></div></div>`};
  scheda=el(T[q]());scheda.nome=q;box.appendChild(scheda);
  if(q==="perso"){const s=scheda.querySelector(".g-via span"),k=document.createElement("canvas");k.width=56;k.height=68;const z=k.getContext("2d");z.scale(2,2);z.lineCap=z.lineJoin="round";testa(z,14,30,.8,"ok");s.appendChild(k);setTimeout(()=>{s.style.left=d.k*100+"%"},150)}
  const m=scheda.querySelector(".main");if(m)m.focus({preventScroll:true})}
 function togli(){if(scheda){scheda.remove();scheda=null}}
 const AZ={
  gioca(b){modo=b.dataset.m;if(salvati.modo!==modo){salvati.modo=modo;salva()}lancia()},istr:b=>mostra("istr",b.dataset.m),audio:()=>mostra("audio"),menu,titolo:()=>mostra("titolo"),riprendi,esci,
  rifai(){togli();Au.sospendi(false);attesa=false;sf.tinta=0;partenza()},
  muto:cambiaAudio,
  svuota(){riprendi();g.svuota()},
  ruota(){ruotato=true;box.classList.add("ruota");misura();togli();if(stato==="gioco")riprendi();else partenza()}};
 box.addEventListener("click",e=>{const b=e.target.closest("[data-a]");if(!b)return;Au.sblocca();suona("clic");AZ[b.dataset.a](b)});
 box.addEventListener("input",e=>{if(e.target.id==="g-mus")salvati.mus=+e.target.value;else if(e.target.id==="g-eff")salvati.eff=+e.target.value;else return;Au.volumi({musica:salvati.mus/100,effetti:salvati.eff/100})});
 box.addEventListener("change",e=>{if(/^g-(mus|eff)$/.test(e.target.id)){salva();suona("clic")}});
 // al primo contatto: subito dopo uno scorrimento il browser può scartare il clic
 pBtn.onclick=pBtn.onpointerdown=e=>{e.preventDefault();pausa()};

 // su telefono prova a mettersi da solo a schermo intero e in orizzontale
 async function lancia(){
  togli();attesa=true;
  if(libera()){if(ruotato){ruotato=false;box.classList.remove("ruota")}try{screen.orientation.unlock()}catch(e){}}
  if(tocco.matches){const f=(async()=>{try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen({navigationUI:"hide"});if(!libera())await screen.orientation.lock("landscape")}catch(e){}})();
   await Promise.race([f,new Promise(r=>setTimeout(r,900))]);await new Promise(r=>setTimeout(r,250))}
  if(modo==="zen"&&!Zen)try{Zen=(await import("./giardino.js")).Giardino}catch(e){console.error(e)}
  if(chiuso||stato==="esce")return;attesa=false;misura();if(verticale()){mostra("gira");return}partenza()}
 function partenza(){try{nuovaPartita()}catch(e){console.error(e);g=null;mostra("errore");return}vai("lancio");margini();comandi(false);Au.musica(modo==="zen"?"giardino":modo==="jet"?"outrun":"livello")}
 // dalla partita alla scelta dei giochi: BOTO torna al suo posto accanto al menu
 function menu(){togli();daT=g?doveBoto():null;if(g&&g.zen)g.chiudi();g=null;sf.tinta=0;comandi(false);Au.ferma();Au.sospendi(false);attesa=false;Au.musica("titolo");vai("titolo");mostra("titolo")}
 function doveBoto(){return modo==="zen"?{...g.posto(),yaw:.2}:modo==="corsa"?{...g.posto(),yaw:PI}:{x:g.p.x*S,y:(g.p.y+oy)*S,l:(modo==="jet"?124:158)*S,yaw:.92}}
 function comandi(si){pBtn.hidden=!si;cmd.hidden=!(si&&tocco.matches&&modo==="boss");zonaL.hidden=!(si&&modo!=="boss"&&modo!=="zen");if(!si){rilascia()}}
 function rilascia(){for(const k in tasti)tasti[k]=false;dito=null;leva.id=null;leva.x=leva.y=0;pomo.style.transform="";cmd.querySelectorAll(".giu").forEach(b=>b.classList.remove("giu"))}
 function pausa(){if(stato!=="gioco"||attesa||chiuso)return;if(g.finito){return}attesa=true;comandi(false);Au.sospendi(true);if(g.zen)g.salva();mostra(verticale()?"gira":g.zen?"zen":"pausa")}
 function riprendi(){if(verticale()){mostra("gira");return}togli();Au.sospendi(false);attesa=false;ultimo=0;margini();comandi(true)}
 function esito(vinto){comandi(false);attesa=true;if(g.libero){const m=g.metri,rec=m>salvati[modo];if(rec)salvati[modo]=m;salva();suona("sconfitta");mostra("fine",{m,rec,r:salvati[modo],cr:g.cristalli});return}
  const b=g.boss;
  const k=b?.55+.45*((b.fase-1)+(1-b.frazione))/3:Math.min(.54,g.t/120*.54);
  if(vinto)g.punti+=g.p.vita*2000+Math.max(0,Math.round((420-g.t)*20));const punti=Math.round(g.punti),rec=punti>salvati.rec;if(rec)salvati.rec=punti;
  if(vinto){salvati.vinte++;if(!salvati.tempo||g.t<salvati.tempo)salvati.tempo=Math.round(g.t);const v=g.p.vita*2+Math.min(3,g.rosa)+(g.t<300?1:0)+(g.colpiti===0?1:0);suona("vittoria");salva();mostra("vinto",{t:g.t,vita:g.p.vita,rosa:g.rosa,ucc:g.uccisi+1,punti,rec,voto:v>=10?"A+":v>=8?"A":v>=6?"B+":v>=4?"B":"C"})}
  else{suona("sconfitta");salva();mostra("perso",{k,punti,rec})}}

 // ------------------------------------------------------------ uscita
 function esci(){
  if(stato==="esce"||chiuso)return;togli();comandi(false);aBtn.hidden=true;Au.ferma();Au.sospendi(false);
  // punto da cui BOTO rientra, in coordinate dello schermo non ruotato
  let da=stato==="titolo"?posTitolo(tS):g?doveBoto():posGioco();if(g&&g.zen){g.chiudi();g=null}
  if(ruotato){da={x:W?H-da.y:0,y:da.x,l:da.l};ruotato=false;box.classList.remove("ruota")}
  da.x=clamp(da.x,20,innerWidth-20);da.y=clamp(da.y,40,innerHeight-40);
  const via=()=>{if(chiuso)return;misura();bs.da=da;attesa=false;vai("esce");casa.torna()};
  if(document.fullscreenElement){attesa=true;try{screen.orientation.unlock()}catch(e){}document.exitFullscreen().catch(()=>{}).then(()=>setTimeout(via,350))}else via()}
 function fine(){chiuso=true;ro.disconnect();ac.abort();if(M)M.gioca(false);if(history.state&&history.state.gioco)history.back();casa.fine()}

 // ------------------------------------------------------------ comandi
 const ac=new AbortController(),op={signal:ac.signal};
 const MAPPA={ArrowLeft:"sx",KeyA:"sx",ArrowRight:"dx",KeyD:"dx",ArrowUp:"su",KeyW:"su",ArrowDown:"giu",KeyS:"giu",Space:"spara",ShiftLeft:"scatto",ShiftRight:"scatto",KeyE:"super"};
 // in cattura: mentre si gioca, le scorciatoie della home non devono reagire
 addEventListener("keydown",e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;e.stopPropagation();
  if(e.code==="Escape"){e.preventDefault();if(e.repeat)return;if(stato==="gioco")attesa?scheda&&/^(pausa|zen)$/.test(scheda.nome)&&riprendi():g.zen&&g.esci()||pausa();else if(scheda&&/istr|audio/.test(scheda.nome))mostra("titolo");return}
  const k=MAPPA[e.code];if(!k||stato!=="gioco"&&stato!=="lancio"||attesa)return;e.preventDefault();if((k==="scatto"||k==="super")&&e.repeat)return;tasti[k]=true;if(g&&g.premi&&stato==="gioco"&&!e.repeat)g.premi(k)},{capture:true,signal:ac.signal});
 addEventListener("keyup",e=>{e.stopPropagation();const k=MAPPA[e.code];if(k&&k!=="scatto"&&k!=="super")tasti[k]=false},{capture:true,signal:ac.signal});
 const pomo=cmd.querySelector("b"),base=cmd.querySelector("i"),zona=cmd.querySelector(".g-leva");
 function muoviLeva(e){const r=base.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2),y=(e.clientY-r.top-r.height/2);if(ruotato)[x,y]=[y,-x];const R=46,l=Math.hypot(x,y),k=l>R?R/l:1;x*=k;y*=k;pomo.style.transform=`translate(${x}px,${y}px)`;const m=Math.hypot(x,y)/R;if(m<.16){leva.x=leva.y=0}else{const f=Math.min(1,(m-.16)/.62)/m;leva.x=x/R*f;leva.y=y/R*f}}
 zona.addEventListener("pointerdown",e=>{if(leva.id!==null)return;e.preventDefault();leva.id=e.pointerId;zona.setPointerCapture(e.pointerId);muoviLeva(e)});
 zona.addEventListener("pointermove",e=>{if(e.pointerId===leva.id)muoviLeva(e)});
 const molla=e=>{if(e.pointerId!==leva.id)return;leva.id=null;leva.x=leva.y=0;pomo.style.transform=""};zona.addEventListener("pointerup",molla);zona.addEventListener("pointercancel",molla);
 // jetpack: si tiene premuto ovunque. Corsa: si scorre col dito; il gesto vale appena
 // supera la soglia e nello stesso tocco se ne possono incatenare altri
 let dito=null;
 zonaL.addEventListener("pointerdown",e=>{if(e.button>0||dito)return;e.preventDefault();zonaL.setPointerCapture(e.pointerId);dito={id:e.pointerId,x:e.clientX,y:e.clientY,k:""};if(modo==="jet")tasti.spara=true});
 zonaL.addEventListener("pointermove",e=>{if(!dito||e.pointerId!==dito.id||modo!=="corsa"||!g||!g.premi)return;const x=e.clientX-dito.x,y=e.clientY-dito.y;if(Math.max(Math.abs(x),Math.abs(y))<26)return;
  const k=Math.abs(x)>Math.abs(y)?x>0?"dx":"sx":y>0?"giu":"su";dito.x=e.clientX;dito.y=e.clientY;if(k!==dito.k){dito.k=k;g.premi(k)}});
 const alza=e=>{if(!dito||e.pointerId!==dito.id)return;dito=null;tasti.spara=false};zonaL.addEventListener("pointerup",alza);zonaL.addEventListener("pointercancel",alza);
 const spr=cmd.querySelector(".g-super");
 [[".g-spara","spara",1],[".g-scatto","scatto"],[".g-super","super"]].forEach(([s,k,tieni])=>{const b=cmd.querySelector(s);b.addEventListener("pointerdown",e=>{e.preventDefault();b.setPointerCapture(e.pointerId);b.classList.add("giu");tasti[k]=true});const su=()=>{b.classList.remove("giu");if(tieni)tasti[k]=false};b.addEventListener("pointerup",su);b.addEventListener("pointercancel",su)});
 const tm=setInterval(()=>{if(chiuso)return clearInterval(tm);if(g)spr.classList.toggle("pronto",g.energia>=5)},150);
 box.addEventListener("contextmenu",e=>e.preventDefault(),op);box.addEventListener("wheel",e=>e.preventDefault(),{passive:false}); // il giardino legge la rotellina prima, sulla sua tela
 const nascosto=()=>{if(g&&g.zen){if(document.hidden)g.salva();Au.sospendi(document.hidden||attesa)}else if(stato==="gioco"&&!g.finito)pausa();else Au.sospendi(document.hidden)};
 document.addEventListener("visibilitychange",()=>{ultimo=0;nascosto()},op);
 addEventListener("blur",()=>{if(stato==="gioco"&&!g.zen)pausa()},op);
 document.addEventListener("fullscreenchange",()=>{if(!document.fullscreenElement&&!(g&&g.zen))pausa()},op);
 // tasto Indietro di Android: in partita mette in pausa, nei menu esce dal gioco
 history.pushState({gioco:1},"");
 addEventListener("popstate",()=>{if(chiuso)return;if(stato==="gioco"&&!attesa){history.pushState({gioco:1},"");if(!(g.zen&&g.esci()))pausa()}else esci()},op);

 // ------------------------------------------------------------ via
 Au.volumi({musica:salvati.mus/100,effetti:salvati.eff/100,muto:localStorage.getItem("gioco-muto")==="1"});Au.sblocca();Au.musica("titolo");segnaAudio();
 misura();intro=posCasa();if(M)M.gioca(true);sf.prepara();disegna();requestAnimationFrame(ciclo);
 // appigli per le prove automatiche
 return {get g(){return g},get stato(){return stato},get attesa(){return attesa},tasti,leva,avanza,disegna,set prova(v){prova=v},set adesso(v){adesso=v}}}
