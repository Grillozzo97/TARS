// Parti comuni alle due modalità senza fine (jetpack e corsa): distanza,
// cristalli, scudo, colpo finale e scritte. Il motore usa questi oggetti come "g".
import {TAU,C,clamp,fuori,rgba,alone,neon,via,Effetti} from "./arte.js";
import {suona,ferma} from "./audio.js";

export class Infinito{
 // casa: {boto, tocco, fermo, rec, nome} forniti dal motore
 constructor(casa){Object.assign(this,{casa,libero:true,t:0,dist:0,cristalli:0,scudo:false,inv:0,finito:0,scossaV:0,lento:0,lampo:0,rosso:0,scritte:[],fx:new Effetti(),rec:casa.rec,passato:!casa.rec,tappa:500,serie:0,serieT:0})}
 get metri(){return Math.floor(this.dist)}
 scossa(v){this.scossaV=Math.max(this.scossaV,this.casa.fermo?v*.25:v)}
 avviso(s,col=C.sole){this.scritte=[{s,col,t:0}]}
 comune(dt){this.t+=dt;this.inv=Math.max(0,this.inv-dt);this.serieT-=dt;this.fx.passo(dt);
  for(const s of this.scritte)s.t+=dt;this.scritte=this.scritte.filter(s=>s.t<1.4);
  if(!this.finito){if(!this.passato&&this.dist>this.rec){this.passato=true;this.avviso("NUOVO RECORD!",C.oro);suona("cura")}
   else if(this.dist>=this.tappa){this.avviso(this.tappa+" m",C.n1);suona("pronto");this.tappa+=500}}
  else this.finito+=dt}
 // cristalli presi di fila: la nota sale
 prendi(x,y){this.cristalli++;this.serie=this.serieT>0?this.serie+1:0;this.serieT=.6;suona("cristallo",Math.min(this.serie,14));this.fx.scintille(x,y,4,C.sole,150)}
 prendiScudo(x,y){this.scudo=true;suona("cura");this.fx.anello(x,y,80,C.mare)}
 // restituisce true se il colpo chiude la partita
 colpo(x,y){if(this.inv>0||this.finito)return false;try{navigator.vibrate&&navigator.vibrate(60)}catch(e){}this.scossa(10);this.lampo=.45;suona("colpito");
  if(this.scudo){this.scudo=false;this.inv=1.6;this.lento=.14;this.fx.scoppio(x,y,24,C.mare);return false}
  this.finito=.01;this.rosso=1;this.lento=.6;this.fx.scoppio(x,y,34,C.rosso);ferma();suona("boato");return true}
 hud(c,W,H,S,m){c.save();c.scale(S,S);const X=W/S,B=H/S,x0=22+m[1]/S,y0=m[0]/S;c.lineCap=c.lineJoin="round";c.textAlign="left";
  const scrivi=(s,x,y,f,col)=>{c.font=`700 ${f}px Orbitron,system-ui,sans-serif`;c.lineWidth=f*.24;c.strokeStyle="rgba(3,5,13,.8)";c.strokeText(s,x,y);c.fillStyle=col;c.fillText(s,x,y)};
  scrivi(this.metri+" m",x0,48+y0,32,"#e6f6ff");cristallo(c,x0+9,72+y0,.8,this.t);scrivi(String(this.cristalli),x0+26,79+y0,18,C.sole);
  if(this.rec)scrivi("Record "+this.rec+" m",x0,102+y0,12,this.passato?C.oro:"#9fb8cc");
  for(const s of this.scritte){const k=s.t/1.4,e=k<.14?1.6-.6*fuori(k/.14):1,f=Math.min(46,X/(s.s.length*.9));c.save();c.translate(X/2,B*.3);c.scale(e,e);c.globalAlpha=k>.75?(1-k)/.25:1;c.textAlign="center";scrivi(s.s,0,0,f,s.col);c.restore()}
  // i comandi, finché non si è capito
  if(this.t<4.5&&!this.finito){c.globalAlpha=clamp(4.5-this.t,0,1);c.textAlign="center";const righe=this.aiuto(),f=Math.min(18,X/(Math.max(...righe.map(r=>r.length))*.72));righe.forEach((r,i)=>scrivi(r,X/2,B*.56+i*f*1.5,f,"#e6f6ff"));c.globalAlpha=1}
  c.restore()}
}
const GEM=via("M0-13L9-3L0 13L-9-3Z"),GEM2=via("M-9-3H9M-3-3L0 13L3-3L0-13Z");
export function cristallo(c,x,y,s,t){alone(c,x,y,20*s,C.sole,.5);c.save();c.translate(x,y);c.scale(s*(.55+.45*Math.abs(Math.cos(t*3))),s);c.fillStyle="#7a5408";c.fill(GEM);c.strokeStyle=C.sole;c.lineWidth=2;c.stroke(GEM);c.lineWidth=1;c.strokeStyle="rgba(255,250,215,.8)";c.stroke(GEM2);c.restore()}
const SCU=via("M0-17L14-11V2C14 10 7 15 0 19C-7 15-14 10-14 2V-11Z");
export function scudo(c,x,y,s,t){alone(c,x,y,38*s,C.mare,.6);c.save();c.translate(x,y);c.rotate(Math.sin(t*2)*.12);c.scale(s,s);neon(c,SCU,C.mare,2.2,"#07372a");c.strokeStyle="#d8fff2";c.lineWidth=1.6;c.stroke(via("M0-9V10M-7-1H7"));c.restore()}
// bolla attorno a BOTO quando lo scudo è attivo
export function bolla(c,x,y,r,t){alone(c,x,y,r*1.35,C.mare,.3);c.strokeStyle=rgba(C.mare,.75);c.lineWidth=2;c.beginPath();c.arc(x,y,r+Math.sin(t*5)*1.5,0,TAU);c.stroke();c.strokeStyle="rgba(255,255,255,.55)";c.lineWidth=2.5;c.beginPath();c.arc(x,y,r-5,-2.5,-1.7);c.stroke()}
