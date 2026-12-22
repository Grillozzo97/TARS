// Il giardino zen di BOTO: niente punti né obiettivi. Si rastrella la ghiaia, si
// scavano laghetti e ruscelli, si posano piante, sassi e decorazioni; intanto
// BOTO vive il giardino. Tutto si salva da solo in localStorage "giardino", che
// viaggia fra i dispositivi come gli altri dati (vedi accesso.js: per questo gli
// oggetti hanno un id e posizione e vista sono testi, non elenchi).
import {COSE,Tela,R,sprite,boto,gatto,gru,dimentica,lim,mischia} from "./zen-pixel.js";
import {Terra,PP,LX,LZ,RASTRELLI,DIR} from "./zen-terra.js";
import {Scena} from "./zen-scena.js";
import * as Au from "./audio.js";
const CHIAVE="giardino",SETE=12,MAX=260,rnd=(a,b)=>a+Math.random()*(b-a),scelta=a=>a[Math.random()*a.length|0];
const esc=t=>String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
export const stagione=d=>[3,3,0,0,0,1,1,1,2,2,2,3][d.getMonth()];
const GRUPPI={piante:"Piante",sassi:"Sassi",decori:"Decori"};
const PUNTE=[["m","Medio"],["f","Fine"],["l","Largo"],["o","Onde"],["c","Cerchi"],["d","Dritto"],["x","Liscia"]];
const TERRENI=[["lago","Laghetto",1.05,2],["ruscello","Ruscello",.62,3],["muschio","Muschio",.85,1],["ghiaia","Ghiaia",.75,0]];

// il giardino della prima volta: già curato, da cambiare a piacere
function iniziale(){
 const t=new Terra(1),p=(a,r,v)=>{for(let i=0;i<a.length-1;i++){const [x0,z0]=a[i],[x1,z1]=a[i+1],n=Math.ceil(Math.hypot(x1-x0,z1-z0)*4),d=v===3?3+(Math.round(Math.atan2(z1-z0,x1-x0)/(Math.PI/4))+8)%8:v;for(let k=0;k<=n;k++)t.pennella(mischia(x0,x1,k/n),mischia(z0,z1,k/n),r,d)}};
 p([[0,1.2],[6,1.1],[14.5,1.3]],1.1,1);p([[24.8,2],[25,9],[24.4,15]],1.4,1);p([[14,1.3],[25,1.4]],1.4,1);p([[7,7.6],[8.6,7.3]],1.25,1);p([[1,14.6],[4.5,15.2]],1.3,1);
 p([[17.6,4.4],[20.8,4.3]],1.75,2);p([[21.6,5.2],[21,6.2]],1.2,2);p([[20.4,7],[19.6,9],[20.4,11.4],[19.4,13.6],[19.8,16]],.72,3);
 const O=[["pino",21.9,2.1],["pino",1.7,15,1],["acero",24.2,7.4],["ciliegio",3.4,2.7],["bambu",12.6,1.5],["bambu",14.1,1.3,1],["azalea",23.6,9.4],["camelia",6.1,1.9],["camelia",24.9,12.6],["bosso",7.4,1.6],["bosso",23.4,14.6,1],["felce",16.1,2.4],["felce",25,10.7],["iris",15.6,4.9],["iris",22.9,5.4],["ninfea",17,3.7],["ninfea",19.5,5.3,1],
  ["trio",7.9,7.5],["largo",16.2,2.9],["tondo",22.6,6.4,1],["ciottolo",9.2,8.1],["alto",3.6,14.5],["tondo",4.900,15.1],["piatto",13.4,11.6],["lanterna",15,6.2],["neve",22.6,3.9],["andon",10.6,1.6],["ponte",20,11],["shishi",15.4,8.6],["torii",9.3,1.5],["pagoda",24.9,3.6],["panca",24.1,11.3],["koi",18.2,4.4],["koi",19.8,4],["koi",20.6,5]];
 for(let i=0;i<6;i++)O.push(["passo",22.7-i*.02+(i%2)*.5,12.2+i*.62]);
 const h=n=>Math.round(n).toString(36).padStart(2,"0"),riga=(t,a)=>t+a.map(q=>h(q[0]*PP)+h(q[1]*PP)).join(""),r=[];
 for(let k=0;k<11;k++)r.push(riga("l",[[.3,3.4+k*1.35],[18.900,3.4+k*1.35]]));r.push("c"+h(13.4*PP)+h(11.7*PP)+h(2.7*PP)+h(0));r.push("c"+h(7.8*PP)+h(7.4*PP)+h(3*PP)+h(0));r.push(riga("o",[[1,11.8],[4,12.4],[7,11.900],[10,12.8]]));
 return {v:1,t:t.scrivi(),r,o:O.map(([k,x,z,m],i)=>({id:"s"+i,k,x,z,...(m?{m:1}:{}),...(COSE[k].ore?{g:COSE[k].ore}:{})})),b:"11.5,9.6",c:""}}

const disegnino=t=>{const k=t.canvas();k.className="z-px";return k};
function trama(k){const t=new Tela(34,22);for(let y=0;y<22;y++)for(let x=0;x<34;x++){let d=0;if(k==="c")d=Math.hypot(x-17,y-11);else if(k==="o")d=y+Math.sin(x*.28)*3;else if(k==="d")d=(x*.5+y)*.9;else d=y-Math.sin(x*.09)*3;const dentro=k==="f"?Math.abs(d-10)<5:k==="m"?Math.abs(d-10)<8:true,s=k==="f"?4:5,v=k==="x"||!dentro?0:Math.cos(d/s*6.283);t.p(x,y,["#8d8272","#aea28d","#c9bda5","#dcd1ba","#ece3cf"][lim(Math.round(2.4-v*1.8),0,4)])}return t}
function zolla(k){const t=new Tela(34,22);for(let y=0;y<22;y++)for(let x=0;x<34;x++){const d=((x-17)/15)**2+((y-11)/9)**2,q=k==="ruscello"?Math.abs(y-11-Math.sin(x*.25)*3)<5:d<1;t.p(x,y,!q||k==="ghiaia"?["#aea28d","#c9bda5","#dcd1ba"][(x*7+y*13)%3]:k==="muschio"?R.muschio[1+(x*5+y*3+(x*y>>2))%4]:(x*2+y*5)%17<3?"#9fe0e4":y<8?"#2a6f86":"#3b93a6")}return t}

export class Giardino{
 constructor(box,casa){
  Object.assign(this,{zen:true,libero:true,box,casa,finito:0,t:0,lento:0,scossaV:0,lampo:0,rosso:0,attrezzo:"guarda",punta:"m",terreno:"lago",cosa:{piante:"pino",sassi:"trio",decori:"lanterna"},specchio:0,sel:null,storia:[],dita:new Map(),mov:null,chiuso:false,orologio:99,quieto:0});
  const el=this.el=document.createElement("div");el.className="zen";
  el.innerHTML=`<canvas class="z-tela" tabindex="-1" aria-label="Giardino zen"></canvas><div class="z-fumetto" hidden></div><div class="z-dico" role="status"></div>
<div class="z-su"><button type="button" class="z-tondo" data-z="annulla" aria-label="Annulla" disabled><svg viewBox="0 0 20 20"><path d="M7 4L3 8l4 4M3 8h8a5 5 0 010 10H8"/></svg></button><button type="button" class="z-tondo" data-z="foto" aria-label="Modalità foto"><svg viewBox="0 0 20 20"><path d="M2 6h4l1.500-2h5L14 6h4v10H2z"/><circle cx="10" cy="11" r="3"/></svg></button></div>
<div class="z-giu"><div class="z-vassoio"></div><div class="z-barra" role="group" aria-label="Attrezzi"></div></div>
<div class="z-scatto"><button type="button" data-z="scatta">Salva la foto</button><button type="button" data-z="finefoto">Chiudi</button></div>`;
  box.querySelector("canvas").after(el);this.cv=el.querySelector(".z-tela");
  const g=this.g=stagione(new Date());this.terra=new Terra(g);
  try{this.sc=new Scena(this.cv,this.terra,{n1:casa.n1,n2:casa.n2,stagione:g,fermo:casa.fermo})}catch(e){el.remove();throw e}
  let d=null;try{d=JSON.parse(localStorage.getItem(CHIAVE)||"null")}catch(e){}if(!d||typeof d!=="object"||!Array.isArray(d.o))d=iniziale();
  const c=String(d.c||"").split(",").map(Number),b=String(d.b||"").split(",").map(Number);this.b={x:b[0]>=0&&b[0]<=LX?b[0]:12,z:b[1]>=0&&b[1]<=LZ?b[1]:10,vx:0,vz:0,vista:0,sp:false,att:"porta",y:.1,batte:0};
  this.O=[];this.applica(d);this.oraria(true);for(const o of this.O)if(COSE[o.k].luce)o.acc=!o.s;this.sc.luciVecchie=true;this.fiori();
  this.misura(box.clientWidth,box.clientHeight);const m=this.sc.mira;if(c.length===3&&c.every(isFinite))[m.x,m.z,m.d]=c;else{m.x=this.stretto?this.b.x:LX/2;m.z=8.4;m.d=this.stretto?46:33}this.sc.limiti();Object.assign(this.sc.vista,m,{d:Math.max(12,m.d*.62),z:m.z-2.5});
  this.barra();this.ascolta();this.visite={gatto:rnd(18,45),gru:rnd(70,140)}}
 get stretto(){return this.box.clientHeight>this.box.clientWidth}
 misura(w,h){if(w&&h)this.sc.misura(w,h,Math.min(devicePixelRatio||1,2)*(this.qual||1))}
 rallentato(){this.qual=Math.max(.5,(this.qual||1)-.15);this.misura(this.box.clientWidth,this.box.clientHeight)}

 // ------------------------------------------------------------ dati
 stato(){const v=this.sc.mira,n=q=>+q.toFixed(2);return {v:1,t:this.terra.scrivi(),r:this.terra.tratti.filter(Boolean),o:this.O.map(o=>{const q={id:o.id,k:o.k,x:n(o.x),z:n(o.z)};if(o.m)q.m=1;if(o.g)q.g=n(o.g);if(o.a)q.a=o.a;if(o.s)q.s=1;return q}),b:n(this.b.x)+","+n(this.b.z),c:n(v.x)+","+n(v.z)+","+n(v.d)}}
 applica(d){const prima=new Map(this.O.map(o=>[o.id,o]));this.terra.leggi(d.t);this.terra.leggiTratti(d.r);const visti=new Set();
  this.O=(d.o||[]).filter(o=>o&&COSE[o.k]&&o.id!=null&&isFinite(o.x)&&isFinite(o.z)&&!visti.has(o.id)&&visti.add(o.id)).map(o=>{const q=prima.get(o.id);return {...o,x:lim(+o.x,0,LX),z:lim(+o.z,0,LZ),...(q?{g:q.g,a:q.a,acc:q.acc}:{})}});this.terra.sporco=[0,0,PP*LX-1,PP*LZ-1];this.sc.sincronizza(this.O);this.sc.aggiornaAcqua()}
 // si salva poco dopo ogni modifica e comunque quando si esce o si cambia app
 cambiato(){this.daSalvare=true;clearTimeout(this.tm);this.tm=setTimeout(()=>this.salva(),3000)}
 salva(){clearTimeout(this.tm);if(!this.daSalvare)return true;try{localStorage.setItem(CHIAVE,JSON.stringify(this.stato()));this.daSalvare=false;return true}catch(e){this.dico("Memoria del browser piena: il giardino non si salva.");return false}}
 ricorda(){this.storia.push(JSON.stringify(this.stato()));if(this.storia.length>40)this.storia.shift();this.su()}
 dimenticaUltimo(){this.storia.pop();this.su()}
 annulla(){const s=this.storia.pop();if(!s)return;this.scegli(null);this.applica(JSON.parse(s));Au.suona("fruscio");this.cambiato();this.su()}
 svuota(){this.ricorda();this.scegli(null);this.applica({t:"",r:[],o:[]});this.cambiato();this.dico("Giardino vuoto. Con «annulla» torna com'era.")}
 su(){this.el.querySelector("[data-z=annulla]").disabled=!this.storia.length}
 fiori(){let a=null;try{a=JSON.parse(localStorage.getItem("abitudini")||"null")}catch(e){}const L=[];if(a&&Array.isArray(a.list)&&a.log)for(const d of Object.keys(a.log).sort().slice(-90))a.list.forEach((h,i)=>{const r=a.log[d];if(r&&r.h&&r.h[h.id]){let s=7;for(const c of d+h.id)s=s*31+c.charCodeAt(0)|0;L.push({seme:s,tinta:i,n:h.n,d})}});this.sc.fiori(L.slice(-200))}

 // ------------------------------------------------------------ interfaccia
 dico(s){const d=this.el.querySelector(".z-dico");d.textContent=s;d.classList.add("on");clearTimeout(this.td);this.td=setTimeout(()=>d.classList.remove("on"),3200)}
 parla(){const V=window.BotoVoce,C=window.BotoChat,s=V&&C?V.di("zen",C.P):"Il giardino è tranquillo.";const f=this.el.querySelector(".z-fumetto");f.textContent=s;f.hidden=false;this.fum=Math.max(3.2,s.length*.075)}
 barra(){const B=this.el.querySelector(".z-barra"),V=[["guarda","Guarda",()=>{const b=boto(0,"porta",this.casa.n1,this.casa.n2),t=new Tela(26,24);for(let y=0;y<24;y++)for(let x=0;x<26;x++){const i=((y+1)*b.w+x+19)*4;if(b.c[i+3])t.p(x,y,[b.c[i],b.c[i+1],b.c[i+2]])}return t}],["rastrello","Rastrello",()=>{const t=new Tela(28,24);t.linea(20,0,12,15,R.canna[4]);t.linea(21,0,13,15,R.canna[2]);t.r(3,16,20,2,R.legno[4]);for(let i=0;i<6;i++)t.r(3+i*3.8,18,1,5,R.legno[3]);return t}],["terreno","Terreno",()=>zolla("lago")],["piante","Piante",()=>sprite("pino",0,0)],["sassi","Sassi",()=>sprite("largo",0,0)],["decori","Decori",()=>sprite("lanterna",0,0)]];
  for(const [k,n,f] of V){const b=document.createElement("button");b.type="button";b.dataset.z="attrezzo";b.dataset.k=k;b.append(disegnino(f()));const s=document.createElement("span");s.textContent=n;b.append(s);B.append(b)}this.usa("guarda")}
 usa(k){this.attrezzo=k;this.scegli(null,true);this.el.querySelectorAll(".z-barra button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.k===k));this.sc.anteprima(null);this.sc.cerchio(0,0,0);this.cv.style.cursor=k==="guarda"?"grab":"crosshair";this.vassoio();
  if(k==="rastrello"){this.b.seg=null;this.compito=null;this.attesa=0}}
 vassoio(){const v=this.el.querySelector(".z-vassoio"),k=this.attrezzo;v.textContent="";v.scrollLeft=0;const voce=(z,id,n,t,on)=>{const b=document.createElement("button");b.type="button";b.dataset.z=z;b.dataset.k=id;b.setAttribute("aria-pressed",!!on);if(t)b.append(disegnino(t));const s=document.createElement("span");s.textContent=n;b.append(s);v.append(b);return b};
  if(k==="rastrello"){PUNTE.forEach(([q,n])=>voce("punta",q,n,trama(q),q===this.punta));voce("spiana","","Liscia tutto").className="z-testo"}
  else if(k==="terreno")TERRENI.forEach(([q,n])=>voce("terra",q,n,zolla(q),q===this.terreno));
  else if(GRUPPI[k]){voce("specchia","","Specchia",null,this.specchio).className="z-testo";for(const q in COSE)if(COSE[q].g===k)voce("cosa",q,COSE[q].n,sprite(q,COSE[q].ore?2:0,this.g),q===this.cosa[k])}
  else if(this.sel){const o=this.sel,c=COSE[o.k],p=document.createElement("p");const m=c.ore?c.ore-this.sc.crescita(o):0;p.innerHTML=`<b>${esc(c.n)}</b><small>${c.ore?m<=0?"Adulta":"Cresce: ancora "+(m<1?"meno di un'ora":Math.ceil(m)+" ore da bagnata"):"Trascinalo per spostarlo"}</small>`;v.append(p);
   if(c.ore&&!c.su)voce("innaffia","","Innaffia").className="z-testo";if(c.luce)voce("luce","",o.s?"Accendi":"Spegni").className="z-testo";voce("gira","","Specchia").className="z-testo";voce("togli","","Togli").className="z-testo z-no"}
  v.hidden=!v.childNodes.length}
 scegli(o,muto){this.sel=o;this.sc.segna(o?o.id:null);if(!muto)this.vassoio()}
 comando(b){const k=b.dataset.k,o=this.sel;Au.suona("clic");({attrezzo:()=>{this.usa(k);const p={rastrello:"Trascina il dito sulla ghiaia",terreno:"Dipingi laghetti, ruscelli e muschio",piante:"Tocca dove vuoi piantare",sassi:"I solchi girano da soli attorno ai sassi",decori:"Tocca dove vuoi posare"}[k];if(p&&!(this.detti||(this.detti={}))[k]){this.detti[k]=1;this.dico(p+(this.casa.tocco&&/rast|terr/.test(k)?". Con due dita sposti la vista":""))}},
   punta:()=>{this.punta=k;this.vassoio()},terra:()=>{this.terreno=k;this.vassoio()},cosa:()=>{this.cosa[this.attrezzo]=k;const v=this.el.querySelector(".z-vassoio"),s=v.scrollLeft;this.vassoio();v.scrollLeft=s},specchia:()=>{this.specchio=!this.specchio;b.setAttribute("aria-pressed",this.specchio)},
   spiana:()=>{if(!this.terra.tratti.length)return;this.ricorda();this.terra.leggiTratti([]);this.terra.sporco=[0,0,PP*LX-1,PP*LZ-1];Au.suona("scivola");this.cambiato();this.dico("Ghiaia liscia. Con «annulla» torna il disegno.")},
   annulla:()=>this.annulla(),innaffia:()=>{this.ordina({t:"versa",o});this.scegli(null)},luce:()=>{this.ordina({t:"luce",o});this.scegli(null)},
   gira:()=>{this.ricorda();o.m=o.m?0:1;this.sc.sincronizza(this.O);this.cambiato()},togli:()=>{this.ricorda();this.O=this.O.filter(q=>q!==o);this.scegli(null);this.sc.sincronizza(this.O);Au.suona("posa");this.cambiato()},
   foto:()=>{this.usa("guarda");this.el.classList.add("foto");this.casa.foto(true)},finefoto:()=>this.finefoto(),scatta:()=>this.scatta()})[b.dataset.z]()}
 finefoto(){this.el.classList.remove("foto");this.casa.foto(false)}
 async scatta(){const f=this.el.querySelector(".z-fumetto");f.hidden=true;try{const b=await this.sc.foto();if(!b)throw 0;const a=document.createElement("a"),u=URL.createObjectURL(b),d=new Date();a.href=u;a.download=`giardino-${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}-${String(d.getHours()).padStart(2,"0")}${String(d.getMinutes()).padStart(2,"0")}.png`;a.click();setTimeout(()=>URL.revokeObjectURL(u),6e4);Au.suona("scattofoto");this.el.classList.add("lampo");setTimeout(()=>this.el.classList.remove("lampo"),300);this.dico("Foto salvata nei download.")}catch(e){this.dico("La foto non si è salvata: riprova.")}}

 // ------------------------------------------------------------ dita e mouse
 valido(k,x,z,io){const c=COSE[k];if(x<.3||x>LX-.3||z<1||z>LZ-.15)return false;const a=this.terra.bagnato(x,z);if(c.su==="acqua"&&!a||!c.su&&a)return false;return !this.O.some(o=>o!==io&&Math.hypot(o.x-x,(o.z-z)*1.3)<(o.k===k?.22:.1))}
 ascolta(){const cv=this.cv,ac=this.ac=new AbortController(),op={signal:ac.signal};
  this.el.addEventListener("click",e=>{const b=e.target.closest("[data-z]");if(b&&!b.disabled){Au.sblocca();this.comando(b)}},op);
  // il motore blocca la rotellina: qui scorre il vassoio
  const v=this.el.querySelector(".z-vassoio");v.addEventListener("wheel",e=>{v.scrollLeft+=e.deltaY+e.deltaX;e.stopPropagation()},{...op,passive:true});
  const xy=e=>{const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
  cv.addEventListener("pointerdown",e=>{e.preventDefault();Au.sblocca();cv.setPointerCapture(e.pointerId);const [x,y]=xy(e);this.dita.set(e.pointerId,{x,y});
   if(this.dita.size===2){this.interrompi();const [a,b]=[...this.dita.values()];this.mov={t:"pizzico",l:Math.hypot(a.x-b.x,a.y-b.y),d:this.sc.mira.d,x:(a.x+b.x)/2,y:(a.y+b.y)/2};return}if(this.dita.size>2)return;
   const sposta=e.button>0,p=this.sc.terreno(x,y),k=this.attrezzo;this.mov={t:"vista",x,y,x0:x,y0:y,tocco:!sposta,quando:performance.now()};if(sposta||!p)return;
   if(k==="rastrello"){if(p[0]<-.5||p[0]>LX+.5||p[1]<-.5||p[1]>LZ+.5)return;this.ricorda();const T=this.terra,q=[p[0]*PP,p[1]*PP];T.inizia(this.punta==="d"?"m":this.punta);this.mov={t:"solco",da:q};if(this.punta!=="c"&&this.punta!=="d")T.punto(q);this.b.seg=p;this.compito=null}
   else if(k==="terreno"){if(p[0]<-.5||p[0]>LX+.5||p[1]<0||p[1]>LZ+.5)return;this.ricorda();this.mov={t:"terra",p,dir:3,mosso:false};this.dipingi(p)}
   else if(k==="guarda"&&this.sel&&this.sc.colpisci(x,y,2)===this.sel)this.mov={t:"porta",o:this.sel,dx:this.sel.x-p[0],dz:this.sel.z-p[1],da:[this.sel.x,this.sel.z],x0:x,y0:y,tocco:true}},op);
  cv.addEventListener("pointermove",e=>{const [x,y]=xy(e),d=this.dita.get(e.pointerId);if(!d){if(e.pointerType==="mouse")this.sorvola(x,y);return}d.x=x;d.y=y;const m=this.mov;if(!m)return;
   if(m.t==="pizzico"){const [a,b]=[...this.dita.values()];if(!b)return;const l=Math.hypot(a.x-b.x,a.y-b.y),X=(a.x+b.x)/2,Y=(a.y+b.y)/2;this.sc.mira.d=lim(m.d*m.l/Math.max(20,l),this.sc.dMin,this.sc.dMax);this.trascina(X-m.x,Y-m.y);m.x=X;m.y=Y;return}
   const p=this.sc.terreno(x,y);if(m.t==="vista"){if(m.tocco&&Math.hypot(x-m.x0,y-m.y0)<9)return;m.tocco=false;this.sc.anteprima(null);this.trascina(x-m.x,y-m.y);m.x=x;m.y=y;cv.style.cursor="grabbing"}
   else if(m.t==="solco"&&p){const T=this.terra,q=[p[0]*PP,p[1]*PP];
    if(this.punta==="c"||this.punta==="d"){const r=Math.hypot(q[0]-m.da[0],q[1]-m.da[1]);if(r<6)return;T.riparti();if(this.punta==="c"){T.cerchio(m.da,Math.min(r,PP*9));const a=Math.atan2(q[1]-m.da[1],q[0]-m.da[0]);this.b.seg=[(m.da[0]+Math.cos(a)*r)/PP,(m.da[1]+Math.sin(a)*r)/PP]}else{T.dritta(m.da,q);this.b.seg=p}m.ok=true;this.raschia()}
    else{for(const c of e.getCoalescedEvents?e.getCoalescedEvents():[e]){const [a,b]=xy(c),s=this.sc.terreno(a,b);if(s&&T.punto([s[0]*PP,s[1]*PP]))this.raschia()}this.b.seg=p}}
   else if(m.t==="terra"&&p){const l=Math.hypot(p[0]-m.p[0],p[1]-m.p[1]);if(l<.12)return;m.dir=3+(Math.round(Math.atan2(p[1]-m.p[1],p[0]-m.p[0])/(Math.PI/4))+8)%8;const n=Math.ceil(l*4);if(l>.3||m.mosso){m.mosso=true}for(let i=1;i<=n;i++)this.dipingi([mischia(m.p[0],p[0],i/n),mischia(m.p[1],p[1],i/n)]);m.p=p}
   else if(m.t==="porta"&&p){if(m.tocco&&Math.hypot(x-m.x0,y-m.y0)<6)return;if(m.tocco){m.tocco=false;this.ricorda()}const o=m.o;o.x=lim(p[0]+m.dx,0,LX);o.z=lim(p[1]+m.dz,0,LZ);const q=this.sc.voci.get(o.id);q.position.x=o.x;q.position.z=o.z;if(q.rif){q.rif.position.x=o.x;q.rif.position.z=o.z}this.sc.cerchio(o.x,o.z,.7,this.valido(o.k,o.x,o.z,o)?1:2)}},op);
  const su=e=>{if(!this.dita.delete(e.pointerId))return;const m=this.mov;if(this.dita.size){this.mov=m&&m.t==="pizzico"?{t:"nulla"}:m;return}this.mov=null;const [x,y]=xy(e);if(this.attrezzo==="guarda")cv.style.cursor="grab";if(!m)return;
   if(m.t==="solco")this.finisci(m);else if(m.t==="terra"){this.O.some(o=>COSE[o.k].su==="acqua"&&!this.terra.bagnato(o.x,o.z))&&this.asciuga();this.sc.sincronizza(this.O);this.cambiato()}
   else if(m.t==="porta"){this.sc.cerchio(0,0,0);if(!m.tocco){const o=m.o;if(!this.valido(o.k,o.x,o.z,o)){[o.x,o.z]=m.da;this.dimenticaUltimo();this.dico(this.perche(o.k))}else{Au.suona("posa");this.cambiato()}this.sc.sincronizza(this.O);this.sc.segna(o.id)}}
   else if(m.t==="vista"){this.daSalvare=true;if(m.tocco&&e.type==="pointerup"&&performance.now()-m.quando<700)this.tocca(x,y)}};
  cv.addEventListener("pointerup",su,op);cv.addEventListener("pointercancel",su,op);cv.addEventListener("pointerleave",e=>{if(!this.dita.size){this.sc.anteprima(null);this.sc.cerchio(0,0,0)}},op);
  cv.addEventListener("wheel",e=>{const m=this.sc.mira;m.d=lim(m.d*Math.exp(lim(e.deltaY,-120,120)*.0016),this.sc.dMin,this.sc.dMax);this.daSalvare=true},{...op,passive:true});
  addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.code==="KeyZ"&&!this.casa.fermato()){e.preventDefault();e.stopPropagation();this.annulla()}},{capture:true,signal:ac.signal});
  addEventListener("pagehide",()=>this.salva(),op)}
 perche(k){const c=COSE[k];return this.O.length>=MAX?"Il giardino è pieno: togli qualcosa prima.":c.su==="acqua"?"Va posata nell'acqua: prima scava un laghetto.":!c.su?"Qui non si può: serve terra libera.":"Qui non si può."}
 trascina(dx,dy){const v=this.sc.vista,k=2*v.d*Math.tan(13*Math.PI/180)/this.sc.h;this.sc.sposta(-dx*k,-dy*k/Math.sin(this.sc.p||.7));this.daSalvare=true}
 // secondo dito appoggiato: il gesto in corso non conta
 interrompi(){const m=this.mov;if(!m)return;if(m.t==="solco"){this.terra.fine();this.annullaMuto()}else if(m.t==="terra")this.annullaMuto();else if(m.t==="porta"&&!m.tocco){[m.o.x,m.o.z]=m.da;this.dimenticaUltimo();this.sc.sincronizza(this.O);this.sc.segna(m.o.id)}this.sc.cerchio(0,0,0);this.b.seg=null}
 annullaMuto(){const s=this.storia.pop();if(s)this.applica(JSON.parse(s));this.su()}
 finisci(m){const T=this.terra,lib=this.punta!=="c"&&this.punta!=="d";if(lib&&T.t.p.length>1)T.chiudi();if(!lib&&!m.ok)T.t.p=[];if(!T.fine())this.dimenticaUltimo();else{if(T.tratti.length%12===0)T.pota();this.cambiato()}this.b.seg=null;this.quieto=3}
 raschia(){const t=performance.now();if(t-(this.ur||0)>110){this.ur=t;Au.suona("raschio")}const s=this.b.seg;if(s&&Math.random()<.5)this.sc.grano({x:s[0]+rnd(-.3,.3),y:.05,z:s[1]+rnd(-.2,.2),vx:rnd(-.4,.4),vy:rnd(.4,1),g:4,l:.5,c:[.85,.8,.7],d:1})}
 dipingi(p){const [,,r,v]=TERRENI.find(q=>q[0]===this.terreno),m=this.mov;if(this.terra.pennella(p[0],Math.max(p[1],1.1+(v>1?r:0)),r,v===3?m.dir:v)){this.sc.aggiornaAcqua();const t=performance.now();if(v>1&&t-(this.ur||0)>160){this.ur=t;Au.suona("goccia");this.schizzo(p[0],p[1],3)}}}
 asciuga(){this.O=this.O.filter(o=>COSE[o.k].su!=="acqua"||this.terra.bagnato(o.x,o.z))}
 schizzo(x,z,n){for(let i=0;i<n;i++)this.sc.grano({x,y:.08,z,vx:rnd(-.8,.8),vy:rnd(.8,1.8),vz:rnd(-.5,.5),g:6,l:.7,c:[.75,.93,1],d:1.4,goccia:1})}
 sorvola(x,y){const p=this.sc.terreno(x,y),k=this.attrezzo;if(!p||this.el.classList.contains("foto"))return;if(GRUPPI[k])this.sc.anteprima(this.cosa[k],p[0],p[1],this.specchio,this.valido(this.cosa[k],p[0],p[1]));else if(k==="rastrello")this.sc.cerchio(p[0],p[1],(RASTRELLI[this.punta]?.l||21)/PP/2);else if(k==="terreno")this.sc.cerchio(p[0],p[1],TERRENI.find(q=>q[0]===this.terreno)[2])}
 tocca(x,y){const k=this.attrezzo,p=this.sc.terreno(x,y);
  if(GRUPPI[k]){if(!p)return;const c=this.cosa[k];if(this.O.length>=MAX||!this.valido(c,p[0],p[1])){this.dico(this.perche(c));Au.suona("segno");return}
   this.ricorda();this.O.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),k:c,x:+p[0].toFixed(2),z:+p[1].toFixed(2),...(this.specchio?{m:1}:{})});this.sc.sincronizza(this.O);this.sc.anteprima(null);Au.suona(COSE[c].su==="acqua"?"goccia":"posa");if(COSE[c].su==="acqua")this.schizzo(p[0],p[1],8);else for(let i=0;i<10;i++)this.sc.grano({x:p[0]+rnd(-.4,.4),y:.05,z:p[1]+.05,vx:rnd(-1,1),vy:rnd(.3,1.1),vz:rnd(-.2,.5),g:3,l:.6,c:[.8,.74,.62],d:1.5});this.cambiato();return}
  if(k!=="guarda")return;const h=this.sc.colpisci(x,y)||this.sc.colpisci(x,y,3);
  if(this.el.classList.contains("foto")){if(p)this.ordina({t:"vai",x:p[0],z:p[1]});return}
  if(h==="boto"){this.parla();this.compito=null;this.b.att="porta";this.b.vista=0;this.attesa=4;Au.suona("pronto");return}
  const a=this.ga;if(a&&p&&Math.hypot(a.x-p[0],a.z-p[1])<1.1){Au.suona("miao");for(let i=0;i<5;i++)this.sc.grano({x:a.x+rnd(-.3,.3),y:.8,z:a.z+.05,vy:rnd(.4,.8),vx:rnd(-.2,.2),l:1.2,c:[1,.45,.6],d:2,lum:1});return}
  if(h){this.scegli(h);return}if(this.sel){this.scegli(null);return}if(!p)return;
  if(p[1]<1.2){const f=(this.sc.fioriti||[]).map(q=>[Math.hypot(q.x-p[0],q.z-.35-p[1]),q]).sort((a,b)=>a[0]-b[0])[0];if(f&&f[0]<.5){const [Y,M,D]=f[1].d.split("-");this.dico(f[1].n+", "+new Date(+Y,M-1,+D).toLocaleDateString("it-IT",{day:"numeric",month:"long"}));Au.suona("cristallo",f[1].x|0);return}}
  if(p[0]>0&&p[0]<LX&&p[1]>0&&p[1]<LZ){this.ordina({t:"vai",x:p[0],z:Math.max(1.2,p[1])});this.sc.cerchio(p[0],p[1],.3);setTimeout(()=>{if(!this.chiuso)this.sc.cerchio(0,0,0)},450)}}

 // ------------------------------------------------------------ la vita di BOTO
 ordina(c){this.compito={...c,ordine:true};this.attesa=0;this.prepara(this.compito)}
 // dove mettersi per ogni compito
 prepara(c){const o=c.o;if(o){const l=this.b.x<o.x?-1:1,d=c.t==="siedi"?.95:1.15;c.x=o.x+l*d;if(c.x<.6||c.x>LX-.6)c.x=o.x-l*d;c.z=lim(o.z+(c.t==="siedi"?.35:.1),1.2,LZ-.3)}c.stallo=0;c.via=0}
 decidi(){const n=this.sc.notte,b=this.b,vic=a=>a.sort((p,q)=>Math.hypot(p.x-b.x,p.z-b.z)-Math.hypot(q.x-b.x,q.z-b.z))[0];let c;
  const spente=n>.3?this.O.filter(o=>COSE[o.k].luce&&!o.acc&&!o.s):[],sete=this.O.filter(o=>COSE[o.k].ore&&!COSE[o.k].su&&(!o.a||Date.now()-o.a>SETE*36e5)),alb=this.O.filter(o=>COSE[o.k].albero&&this.sc.stadio(o)>0),r=Math.random();
  if(spente.length)c={t:"luce",o:vic(spente)};else if(sete.length&&r<.62)c={t:"versa",o:vic(sete)};else if(alb.length&&r<.74)c={t:"siedi",o:scelta(alb),dur:rnd(12,22)};else if(r<.84)c={t:"medita",x:rnd(3,LX-3),z:rnd(4,LZ-2),dur:rnd(12,20)};else c={t:"vai",x:rnd(2,LX-2),z:rnd(2.5,LZ-1)};
  this.prepara(c);return c}
 vive(dt){const b=this.b,seg=b.seg;let tx,tz,vel=2.1;b.batte=(b.batte||0)-dt;if(b.batte<-3.5)b.batte=.13;
  if(this.attrezzo==="rastrello"){b.att="rastrella";if(seg){tx=lim(seg[0]-1,0,LX);tz=seg[1]-.12;vel=Math.max(3,Math.hypot(tx-b.x,tz-b.z)*7);b.vista=2;b.sp=false}}
  else{if(b.att==="rastrella")b.att="porta";
   if(this.attesa>0){this.attesa-=dt;if(b.att==="medita"&&this.compito&&!this.casa.fermo&&Math.random()<dt*2.2)this.sc.grano({x:b.x+rnd(-.7,.7),y:.3,z:b.z+.1,vy:rnd(.25,.5),l:2.2,c:[.4,.95,1],d:1.3,lum:1});
    if(this.versa>0){this.versa-=dt;const s=b.sp?-1:1;if(Math.random()<dt*46)this.sc.grano({x:b.x+s*1.42+rnd(-.05,.05),y:.92,z:b.z+.06,vx:s*rnd(.1,.6),vy:rnd(-.2,.2),g:6,l:.8,c:[.7,.92,1],d:1.4,goccia:1});if(this.versa<=0)this.bagna(this.compito&&this.compito.o)}
    if(this.attesa<=0){b.att="porta";this.compito=null;this.attesa=0}}
   else{if(!this.compito)this.compito=this.decidi();const c=this.compito;tx=c.x;tz=c.z;c.via+=dt;if(Math.hypot(tx-b.x,tz-b.z)<.12||c.stallo>1.2||c.via>25){tx=undefined;this.arrivato(c)}}}
  let vx=0,vz=0;if(tx!==undefined){const dx=tx-b.x,dz=tz-b.z,l=Math.hypot(dx,dz);if(l>.03){const v=Math.min(vel,l*5);vx=dx/l*v;vz=dz/l*v}}
  const k=1-Math.exp(-dt*7);b.vx+=(vx-b.vx)*k;b.vz+=(vz-b.vz)*k;const ox=b.x,oz=b.z;b.x+=b.vx*dt;b.z+=b.vz*dt;
  // gira attorno a sassi e tronchi
  if(!seg)for(const o of this.O){const r=COSE[o.k].r;if(!r)continue;const dx=b.x-o.x,dz=(b.z-o.z)*1.35,l=Math.hypot(dx,dz),R_=r+.34;if(l<R_&&l>.001){const s=(R_-l)/l;b.x+=dx*s;b.z+=dz*s/1.35;const g=(b.vx*dz-b.vz*dx)>0?1:-1;b.x+=dz/l*g*dt*1.3;b.z-=dx/l*g*dt*1.3}}
  b.x=lim(b.x,.3,LX-.3);b.z=lim(b.z,.95,LZ-.1);const fatto=Math.hypot(b.x-ox,b.z-oz)/Math.max(dt,.001),c=this.compito;if(c&&tx!==undefined&&!seg)c.stallo=fatto<.25?c.stallo+dt:0;
  if(!seg&&fatto>.35&&b.att==="porta"){if(Math.abs(b.vx)>Math.abs(b.vz)*.75){b.vista=2;b.sp=b.vx<0}else{b.vista=b.vz<0?1:0;b.sp=false}}else if(this.attrezzo==="rastrello"&&!seg&&fatto<.2){b.vista=0;b.sp=false}
  const sed=b.att==="medita",y=sed?.2+Math.sin(this.t*1.3)*.05:.1+Math.sin(this.t*2.4)*.045;b.y+=(y-b.y)*k;
  this.sc.posa(this.sc.bot,boto(b.vista,b.att,this.casa.n1,this.casa.n2,sed||b.batte>0),b.x,b.y,b.z,b.sp);this.sc.U.uBoto.value.set(b.x,.3,b.z);this.macchia(0,b.x,b.z,.42)}
 macchia(i,x,z,r){this.sc.mS.uniforms.macchie.value[i].set(x,z,r)}
 arrivato(c){const b=this.b;c.o=c.o&&this.O.find(o=>o.id===c.o.id);b.vx=b.vz=0;if(c.o){b.sp=c.o.x<b.x;b.vista=2}
  if(c.t==="versa"&&c.o){b.att="versa";this.versa=2;this.attesa=2.4;Au.suona("annaffia")}
  else if(c.t==="luce"&&c.o){const o=c.o;if(c.ordine&&o.acc&&!o.s){o.s=1;o.acc=false}else{delete o.s;o.acc=true;if(this.sc.notte<.13&&c.ordine)this.dico("Si accenderà al tramonto.")}this.sc.luciVecchie=true;Au.suona("accendi");for(let i=0;i<8;i++)this.sc.grano({x:o.x+rnd(-.3,.3),y:1.1,z:o.z+.1,vy:rnd(.2,.7),vx:rnd(-.3,.3),l:.9,c:[1,.75,.35],d:1.5,lum:1});this.attesa=1.2;if(c.ordine)this.cambiato()}
  else if(c.t==="medita"||c.t==="siedi"){b.att="medita";b.vista=0;b.sp=false;this.attesa=c.dur;if(c.t==="medita")Au.suona("campana")}
  else{this.attesa=c.ordine?5:rnd(1,4);if(b.vista===1)b.vista=0}}
 bagna(o){if(!o||!this.O.includes(o))return;const p=this.sc.stadio(o);o.g=+Math.min(COSE[o.k].ore,this.sc.crescita(o)).toFixed(2);o.a=Date.now();this.sc.ombreVecchie=true;this.cambiato();for(let i=0;i<9;i++)this.sc.grano({x:o.x+rnd(-.5,.5),y:rnd(.2,1.2),z:o.z+.1,vy:rnd(.2,.5),l:1.1,c:[.65,1,.6],d:1.4,lum:1});if(p!==this.sc.stadio(o))this.sc.sincronizza(this.O)}

 // ------------------------------------------------------------ visitatori, carpe, aria
 animali(dt){const s=this.sc,V=this.visite;
  let a=this.ga;if(!a){if((V.gatto-=dt)<0){const l=Math.random()<.5;a=this.ga={x:l?-2:LX+2,z:rnd(5,LZ-2),l:l?1:-1,f:"va",t:0,T:rnd(6,LX-6)}}}
  else{a.t+=dt;let q=4,y=0;if(a.f==="va"||a.f==="via"){a.x+=a.l*1.25*dt;q=(a.t*7|0)%4;const r=Math.min(Math.abs(a.x+.3),Math.abs(a.x-LX-.3));if(r<.9)y=1.35*Math.cos(r/.9*Math.PI/2);if(a.f==="va"&&(a.l>0?a.x>a.T:a.x<a.T)&&!this.terra.bagnato(a.x,a.z)){a.f="sta";a.t=0;a.dorme=Math.random()<.5}if(a.x<-2.5||a.x>LX+2.5){this.ga=null;V.gatto=rnd(110,240);s.gat.visible=s.gat.rif.visible=false;return this.volo(dt)}}
   else{q=a.t<6?4:a.t<9?5:a.t<11?4:a.dorme?6:4;if(a.t>(a.dorme?34:15)){a.f="via";a.t=0;if(Math.random()<.4)a.l*=-1}}
   s.posa(s.gat,gatto(q),a.x,y,a.z,a.l<0);this.macchia(1,a.x,a.z,y<.3?.36:0)}
  this.volo(dt)}
 volo(dt){const s=this.sc,V=this.visite;let a=this.gr;if(!a){this.macchia(2,0,0,0);if((V.gru-=dt)<0&&s.notte<.6){let x=0,z=0,ok=false;for(let i=0;i<60&&!ok;i++){x=rnd(3,LX-3);z=rnd(3,LZ-2);const b=this.terra.bagnato(x,z);ok=!b&&(i>40||this.terra.bagnato(x+1,z)||this.terra.bagnato(x-1,z))&&!this.O.some(o=>COSE[o.k].r&&Math.hypot(o.x-x,o.z-z)<COSE[o.k].r+.7)}if(ok){a=this.gr={X:x,z,l:Math.random()<.5?1:-1,f:"giu",t:0}}else V.gru=30}return}
  a.t+=dt;const D=4.5;let x=a.X,y=0,q=0;if(a.f!=="sta"){const k=a.f==="giu"?1-Math.min(1,a.t/D):Math.min(1,a.t/D),e=k*k*(3-2*k);x=a.X+(a.f==="giu"?-1:1)*a.l*k*17;y=e*8;q=2+[0,1,2,1][(a.t*(k<.25?9:5)|0)%4];if(a.f==="giu"&&k<=0){a.f="sta";a.t=0;this.terra.bagnato(a.X+.4,a.z)&&this.schizzo(a.X,a.z,5)}else if(a.f==="via"&&k>=1){this.gr=null;V.gru=rnd(200,400);s.gru.visible=s.gru.rif.visible=false;return}}
  else{q=a.t%7>5.4&&a.t%.8<.5?1:0;if(a.t>26||Math.hypot(this.b.x-a.X,this.b.z-a.z)<1.1){a.f="via";a.t=0;Au.suona("ali")}}
  s.posa(s.gru,gru(q),x,y,a.z,a.l<0);this.macchia(2,x,a.z,y<4?.4:0)}
 carpe(dt){const T=this.terra;for(const m of this.sc.voci.values()){const o=m.o;if(!COSE[o.k].pesce)continue;let p=m.p;if(!p||p.ox!==o.x||p.oz!==o.z)p=m.p={x:o.x,z:o.z,a:rnd(0,6.28),v:.5,ox:o.x,oz:o.z,s:rnd(0,9)};p.a+=Math.sin(this.t*.6+p.s)*dt*.7;const q=Math.cos(p.a),r=Math.sin(p.a);let l=0;if(!T.bagnato(p.x+q*.75,p.z+r*.75)){l=T.bagnato(p.x+Math.cos(p.a+.9)*.75,p.z+Math.sin(p.a+.9)*.75)?1:-1;p.a+=l*dt*3.2}const v=(l?.18:.45)+.2*Math.sin(this.t*.9+p.s);if(T.bagnato(p.x+q*.35,p.z+r*.35)){p.x+=q*v*dt;p.z+=r*v*dt}m.position.set(p.x,.013,p.z);m.rotation.y=-p.a+Math.sin(this.t*7+p.s)*.09;if(Math.random()<dt*.02)this.schizzo(p.x,p.z,4)}}
 aria(dt){const s=this.sc,v=s.vista,g=this.g,f=this.casa.fermo?.3:1;
  if(g===3&&Math.random()<dt*22*f)s.grano({x:v.x+rnd(-14,14),y:rnd(6,8),z:v.z+rnd(-9,7),vy:-rnd(.7,1.2),fo:1,s:rnd(0,6),l:9,c:[.95,.97,1],d:Math.random()<.3?2:1.2});
  for(const o of this.O){const p=COSE[o.k].petali;if(p&&p[g]&&s.stadio(o)>0&&Math.random()<dt*.9*f){const c=scelta(p[g]),n=parseInt(c.slice(1),16);s.grano({x:o.x+rnd(-1.4,1.4),y:rnd(1.8,3.2),z:o.z+rnd(-.1,.5),vy:-rnd(.35,.6),fo:1,s:rnd(0,6),l:8,c:[(n>>16)/255,(n>>8&255)/255,(n&255)/255],d:2})}}
  // lucciole: tante d'estate, poche d'inverno
  if(s.notte>.5&&Math.random()<dt*[2.6,4.2,1.8,.9][g])s.grano({x:lim(v.x+rnd(-9,9),0,LX),y:rnd(.4,1.8),z:lim(v.z+rnd(-6,6),1,LZ),lib:1,s:rnd(0,6),l:rnd(6,10),c:[.85,1,.4],d:2,lum:1})}
 oraria(){const d=this.casa.adesso();this.sc.ora(d);if(this.sc.notte<.1)for(const o of this.O)o.acc=false;Au.ambiente({acqua:Math.min(1,this.terra.quanta/420),notte:this.sc.notte>.5,stagione:this.g})}

 // ------------------------------------------------------------ ciclo
 passo(dt,tasti={}){this.t+=dt;const x=(tasti.dx?1:0)-(tasti.sx?1:0),z=(tasti.giu?1:0)-(tasti.su?1:0);if(x||z)this.sc.sposta(x*dt*9,z*dt*9);this.vive(dt);this.animali(dt);this.carpe(dt);this.aria(dt);
  if((this.orologio-=dt)<0||this.orologio>60){this.orologio=20;this.oraria();if(this.O.some(o=>{const s=this.sc.stadio(o),c=o.st!==undefined&&o.st!==s;o.st=s;return c}))this.sc.sincronizza(this.O)}
  for(const m of this.sc.voci.values())if(m.o.k==="shishi"){const c=(this.t+m.o.x)%7,q=c<5.6?0:c<5.85?1:c<6.7?2:1;if(q!==m.q){if(q===2&&m.q!==undefined){Au.suona("tok");this.schizzo(m.o.x-.6,m.o.z+.1,3)}m.q=q;this.sc.vesti(m,sprite("shishi",q,this.g));this.sc.vesti(m.rif,sprite("shishi",q,this.g))}}
  if(this.fum>0){this.fum-=dt;const f=this.el.querySelector(".z-fumetto"),[X,Y]=this.sc.schermo(this.b.x,2.5,this.b.z),w=f.offsetWidth/2+8;f.style.transform=`translate(${Math.round(lim(X,w,this.sc.w-w))}px,${Math.round(Math.max(Y,f.offsetHeight+60))}px) translate(-50%,-100%)`;if(this.fum<=0)f.hidden=true}
  this.dt=dt}
 disegna(){this.sc.disegna(this.dt||0);this.dt=0}
 // posto di BOTO sullo schermo, per il volo di ritorno
 posto(){const [x,y]=this.sc.schermo(this.b.x,1,this.b.z),[,q]=this.sc.schermo(this.b.x,0,this.b.z);return {x,y,l:Math.max(80,Math.abs(q-y)*2.9)}}
 esci(){if(this.el.classList.contains("foto")){this.finefoto();return true}if(this.sel){this.scegli(null);return true}if(this.attrezzo!=="guarda"){this.usa("guarda");return true}return false}
 chiudi(){if(this.chiuso)return;this.chiuso=true;if(this.mov)this.interrompi();if(this.storia.length||this.daSalvare){this.terra.pota();this.daSalvare=true}this.salva();clearTimeout(this.td);this.ac.abort();dimentica();const el=this.el;el.classList.add("via");el.inert=true;setTimeout(()=>{this.sc.chiudi();el.remove()},420)}
}
