// Nemici del livello. Ognuno ha un ritmo diverso e annuncia l'attacco per
// almeno mezzo secondo (campo "ira", da 0 a 1, usato anche per l'espressione).
import {PI,TAU,C,clamp,lerp,rnd,liscio,fuori,dentro,curva,tentacolo,disco,ariete,medusa,polpo,madre,batteria,rgba,alone} from "./arte.js";
import {suona} from "./audio.js";

class Nemico{
 constructor(x,y,o){Object.assign(this,{x,y,t:0,ira:0,lampo:0,vx:0,vy:0,inc:0,sx:1,vs:0,r:30,vita:5,punti:100,col:C.viola},o)}
 molla(dt){this.vs+=((1-this.sx)*260-this.vs*13)*dt;this.sx+=this.vs*dt} // squash and stretch
 sguardo(g){const a=Math.atan2(g.p.y-this.y,g.p.x-this.x);return [Math.cos(a),Math.sin(a)]}
 passo(g,dt){this.t+=dt;this.lampo=Math.max(0,this.lampo-dt);this.molla(dt);this.muovi(g,dt)}
 tocca(x,y,r){return Math.hypot(x-this.x,y-this.y)<this.r+r}
 colpito(g,d){this.vita-=d;this.lampo=.09;this.vs+=1.6;if(this.vita<=0&&!this.via){this.via=true;this.muore(g)}}
 muore(g){g.fx.scoppio(this.x,this.y,this.r*1.1,this.col);g.fx.scritta(this.x,this.y-30,"+"+this.punti,this.col);g.punti+=this.punti;g.uccisi++;g.scossa(3);suona("scoppio")}
 disegna(c,g){c.save();c.translate(this.x,this.y);c.rotate(this.inc);const s=clamp(this.sx,.6,1.5);c.scale(s,1/s);if(this.lampo>0)c.filter=LAMPO;const [a,b]=this.sguardo(g);this.figura(c,a,b);c.restore()}
}
// il lampo bianco usa filter dove esiste, altrimenti resta il sobbalzo
const LAMPO="brightness(2.2) saturate(.6)";

// Disco volante classico: ondeggia e spara un colpo mirato
export class Disco extends Nemico{
 constructor(x,y,o){super(x,y,{vita:5,r:33,v:115,amp:46,fr:1.5,cad:2.6,punti:100,y0:y,att:rnd(.8,1.4),...o})}
 muovi(g,dt){this.x-=this.v*dt*(this.ira>0?.45:1);const y=this.y0+Math.sin(this.t*this.fr+(this.f||0))*this.amp;this.inc=clamp((y-this.y)/dt*.0011,-.25,.25)-.05;this.y=y;
  if(this.x<60||!this.cad){this.ira=0}else if(this.x<g.VW-30){this.att-=dt;if(this.att<.6){if(!this.ira)this.vs-=1.5;this.ira=clamp(1-this.att/.6,0,1)}
   if(this.att<=0){this.att=this.cad;this.ira=0;this.vs+=5;const x=this.x-20,yy=this.y+18,a=Math.atan2(g.p.y-yy,g.p.x-x);g.spara("plasma",x,yy,a,this.vb||300,8.5);suona("lampo");g.fx.scintille(x,yy,5,C.fuoco,140,a,1.4)}}
  if(this.x<-60)this.via=true}
 figura(c,a,b){disco(c,this,a,b)}}

// Squalo razzo: si apposta, arretra tremando, poi carica in orizzontale
export class Ariete extends Nemico{
 constructor(x,y,o){super(x,y,{vita:7,r:27,punti:150,col:C.fuoco,st:0,q:rnd(.7,1),...o})}
 muovi(g,dt){const X=g.VW-95-(this.arr||0);
  if(this.st===0){this.x=lerp(this.x,X,1-Math.exp(-dt*3.4));this.y=lerp(this.y,clamp(g.p.y,50,490),1-Math.exp(-dt*2.2));if(this.t>this.q+.45){this.st=1;this.k=0;suona("carica")}}
  else if(this.st===1){this.k+=dt;this.ira=Math.min(1,this.k/.7);this.x=X+this.ira*34+Math.sin(this.t*70)*2.5*this.ira;this.sx=1-this.ira*.2;if(this.k>.7){this.st=2;this.corsa=true;this.sx=1.35;this.vx=-300;suona("scatto");g.fx.nuvole(this.x+50,this.y,5,C.fuoco,130,18)}}
  else{this.vx=Math.max(-1050,this.vx-3000*dt);this.x+=this.vx*dt;if(Math.random()<dt*40)g.fx.add({k:"n",x:this.x+55,y:this.y+rnd(-8,8),vx:120,vy:rnd(-20,20),d:.5,r:rnd(8,14),a:rnd(0,6),col:C.fuoco});if(this.x<-90)this.via=true}}
 tocca(x,y,r){return Math.abs(y-this.y)<18+r&&Math.abs(x-this.x)<42+r}
 disegna(c,g){if(this.st===1){const k=this.ira,l=c.createLinearGradient(0,0,this.x,0);l.addColorStop(0,rgba(C.fuoco,0));l.addColorStop(1,rgba(C.fuoco,.28*k));c.fillStyle=l;c.fillRect(0,this.y-20*k,this.x-50,40*k);c.strokeStyle=rgba(C.fuoco,.8*k);c.lineWidth=1.5;c.setLineDash([14,10]);c.lineDashOffset=this.t*160;c.beginPath();c.moveTo(this.x-60,this.y);c.lineTo(0,this.y);c.stroke();c.setLineDash([])}super.disegna(c,g)}
 figura(c,a,b){ariete(c,this,a,b)}}

// Medusa spaziale: avanza a pulsazioni verso BOTO e lascia spore
export class Medusa extends Nemico{
 constructor(x,y,o){super(x,y,{vita:6,r:29,punti:120,col:C.mare,batt:0,k:rnd(0,1),spore:0,...o})}
 muovi(g,dt){this.k+=dt/1.35;const f=this.k%1;if(this.k>1){this.k-=1;const a=Math.atan2(g.p.y-this.y,-240);this.vx=Math.cos(a)*280;this.vy=Math.sin(a)*200;this.spore++;if(this.x>g.p.x+160&&this.x<g.VW-20&&this.spore%2===0){const ro=this.spore%4===0;for(let i=-1;i<=1;i++)if(i||ro)g.spara(ro&&!i?"rosa":"acida",this.x-10,this.y+10,PI+i*.42,195,ro&&!i?12:9);suona("plop")}}
  this.batt=f>.55?liscio((f-.55)/.45):-.5*Math.max(0,1-f*3);this.ira=this.spore%2?clamp((f-.5)*2,0,1):0;
  const q=Math.exp(-dt*1.9);this.vx*=q;this.vy*=q;this.x+=(this.vx-34)*dt;this.y=clamp(this.y+this.vy*dt,50,490);this.inc=clamp(this.vy*.0014,-.25,.25);if(this.x<-70)this.via=true}
 figura(c,a,b){medusa(c,this,a,b)}}

// Polpo ciclope: spunta dal bordo e frusta in verticale con un tentacolo
export class Polpo extends Nemico{
 constructor(x,su,o){super(x,su>0?-70:610,{vita:10,r:36,punti:200,col:C.sole,su,k:-1.1,n:0,buf:[],l:0,...o})}
 muovi(g,dt){const Y=this.su>0?24:516;this.k+=dt;this.y=lerp(this.y,this.esce?this.su>0?-90:630:Y+Math.sin(this.t*2)*4,1-Math.exp(-dt*4));this.x-=26*dt;
  if(this.esce){if(Math.abs(this.y-270)>345)this.via=true;return}
  // 0-.7 mira (il punto d'arrivo si blocca), .7-.85 colpo, .85-1.2 fermo, poi rientra
  if(this.k>=0&&this.k<.7){if(!this.ira){this.mx=clamp(g.p.x,60,this.x+40);suona("segno")}this.ira=Math.max(.05,this.k/.7);this.l=30-this.ira*22}
  else if(this.k<.85&&this.k>=.7){if(!this.fatto){this.fatto=true;suona("frusta");this.vs+=4}this.l=lerp(10,430,fuori((this.k-.7)/.15))}
  else if(this.k<1.2&&this.k>=.85)this.l=430;
  else if(this.k<1.65&&this.k>=1.2){this.ira=0;this.l=430*(1-liscio((this.k-1.2)/.45))}
  else if(this.k>=1.65){this.k=-1;this.fatto=false;this.l=0;if(++this.n>=(this.giri||3))this.esce=true}}
 dir(){return Math.atan2(this.su*400,(this.mx||0)-this.x)}
 braccio(){return curva(this.buf,this.x,this.y+this.su*22,this.dir(),this.l,16,15,5,this.l>300?.09:.5,3,this.t*9,0)}
 tocca(x,y,r){if(Math.hypot(x-this.x,y-this.y)<this.r+r)return true;return false}
 frusta(x,y,r){if(this.l<120||this.k<.7||this.k>1.45)return false;const b=this.braccio();for(let i=0;i<b.length-3;i+=3)if(dseg(x,y,b[i],b[i+1],b[i+3],b[i+4])<b[i+2]*.75+r)return true;return false}
 disegna(c,g){
  if(this.k>0&&this.k<.7){const k=this.ira,a=this.dir();c.save();c.translate(this.x,this.y);c.rotate(a);const l=c.createLinearGradient(0,0,440,0);l.addColorStop(0,rgba(C.sole,.3*k));l.addColorStop(1,rgba(C.sole,0));c.fillStyle=l;c.fillRect(20,-15*k,430,30*k);c.strokeStyle=rgba(C.sole,.8*k);c.lineWidth=1.5;c.setLineDash([10,9]);c.beginPath();c.moveTo(30,0);c.lineTo(440,0);c.stroke();c.setLineDash([]);c.restore()}
  if(this.l>12)tentacolo(c,this.braccio(),{col:C.sole,f:"#4a2608",w:2,ven:1});super.disegna(c,g)}
 figura(c,a,b){c.scale(1,this.su);polpo(c,this,a,b,this.su)}}

// Nave madre: a metà livello, ventagli di colpi e raggio traente
export class Madre extends Nemico{
 constructor(x,y,o){super(x,y,{vita:105,max:105,r:60,punti:1500,col:C.viola,raggio:0,largo:70,carica:0,k:0,m:0,...o})}
 muovi(g,dt){this.k+=dt;const X=g.VW-200;
  if(this.m===0){this.x=lerp(this.x,X,1-Math.exp(-dt*1.8));this.y=lerp(this.y,190+Math.sin(this.t*1.4)*60,1-Math.exp(-dt*2));if(this.k>2){this.m=1;this.k=0;this.n=0}}
  else if(this.m===1){ // tre ventagli, ciascuno annunciato
   this.y=lerp(this.y,190+Math.sin(this.t*1.4)*70,1-Math.exp(-dt*2));this.ira=clamp(this.k/.65,0,1);
   if(this.k>.75){this.k=-.5;this.ira=0;this.vs+=3;const a=Math.atan2(g.p.y-this.y-30,g.p.x-this.x);for(let i=-3;i<=3;i++)g.spara(this.n===1&&i===0?"rosa":"plasma",this.x-40,this.y+26,a+i*.24,265,this.n===1&&!i?12:8.5);suona("lampo");if(++this.n>=3){this.m=2;this.k=0}}}
  else if(this.m===2){ // raggio: si carica sopra, poi attraversa lo schermo
   this.y=lerp(this.y,120,1-Math.exp(-dt*2.5));this.carica=clamp(this.k/1,0,1);if(!this.sg){this.sg=true;suona("carica")}
   if(this.k>1){this.raggio=Math.min(1,(this.k-1)/.25);if(this.k>1.25)this.x-=this.x>160?265*dt:0;if(this.x<=160){this.m=3;this.k=0}}}
  else{this.raggio=Math.max(0,this.raggio-dt*4);this.carica=0;this.sg=false;this.x=lerp(this.x,X,1-Math.exp(-dt*1.6));if(this.k>2){this.m=1;this.k=0;this.n=0}}
  this.inc=Math.sin(this.t*1.7)*.05}
 tocca(x,y,r){return Math.abs(x-this.x)<118+r&&Math.abs(y-this.y-4)<30+r&&((x-this.x)/(130+r))**2+((y-this.y-4)/(40+r))**2<1||Math.hypot(x-this.x,y-this.y+66)<32+r}
 frusta(x,y,r){if(this.raggio<.8||y<this.y+40)return false;return Math.abs(x-this.x)<lerp(26,this.largo,(y-this.y-40)/400)*.85+r*.6}
 muore(g){super.muore(g);suona("boato");g.scossa(14);g.rallenta(.5);for(let i=0;i<5;i++)g.dopo(i*.12,()=>g.fx.scoppio(this.x+rnd(-90,90),this.y+rnd(-50,40),rnd(26,44),i%2?C.viola:C.fuoco));g.bonus.push(new Cura(this.x,this.y))}
 figura(c,a,b){madre(c,this,a,b)}}

export class Cura{constructor(x,y){this.x=x;this.y=y;this.t=0}
 passo(g,dt){this.t+=dt;this.x-=70*dt;this.y=clamp(this.y+Math.sin(this.t*2.4)*40*dt,60,480);if(this.x<-40)this.via=true;if(g.dist(this.x,this.y)<34){this.via=true;g.cura(this)}}
 disegna(c){c.save();c.translate(this.x,this.y);batteria(c,this.t);c.restore()}}

export function dseg(px,py,x1,y1,x2,y2){const dx=x2-x1,dy=y2-y1,l=dx*dx+dy*dy||1,t=clamp(((px-x1)*dx+(py-y1)*dy)/l,0,1);return Math.hypot(px-x1-dx*t,py-y1-dy*t)}

// Copione del livello: un generatore che a ogni "yield" dice quanti secondi
// aspettare. L'altezza è in frazione dello schermo; g.nemici è l'elenco vivo.
export function* livello(g){
 const N=g.nemici,Y=f=>540*f,X=()=>g.VW+60,add=(...a)=>N.push(...a);
 const fila=(n,y,o={})=>{for(let i=0;i<n;i++)add(new Disco(X()+i*85,Y(y),{cad:0,vita:3,f:-i*.55,amp:70,v:150,...o}))};
 const vuoto=function*(max){let k=0;while(N.length&&k<max){k+=.25;yield .25}};
 const nave=(f,o={})=>add(new Disco(X(),Y(f),{cad:1.9,...o})),ar=f=>add(new Ariete(X(),Y(f))),me=(f,d=0)=>add(new Medusa(X()+d,Y(f)));
 yield 1.3;
 // 1. formazioni, già accompagnate da chi spara
 fila(5,.32);yield 2.6;fila(5,.7,{amp:-70});yield 2.4;nave(.25);nave(.75);yield 2.6;fila(4,.5,{amp:130});nave(.5,{v:95});yield* vuoto(5);
 // 2. squali
 ar(.5);yield 1.5;ar(.25);nave(.75);yield 1.7;ar(.7);yield .8;ar(.35);nave(.2);yield* vuoto(5);
 // 3. meduse
 me(.3);me(.7,40);yield 2.6;fila(4,.5,{v:175});me(.5,60);yield 2.6;nave(.2);nave(.8);yield* vuoto(6);
 // 4. polpi dai bordi, con pressione frontale
 add(new Polpo(g.VW*.66,1));nave(.6);yield 2.6;add(new Polpo(g.VW*.5,-1));yield 2;ar(.4);nave(.35);yield 2.2;me(.5);ar(.7);yield* vuoto(7);
 // 5. tutti insieme
 ar(.3);yield 1;ar(.7);yield 1.4;nave(.2);nave(.8);yield 2;fila(6,.5,{amp:140,v:175});yield 2;me(.25);me(.75,40);add(new Polpo(g.VW*.7,1,{giri:2}));yield* vuoto(8);
 yield .6;g.avviso("NAVE MADRE IN ARRIVO");yield 1.4;add(new Madre(g.VW+180,170));{let k=0;while(N.length){yield .3;if((k+=.3)>7){k=0;if(N.length<3)Math.random()<.5?fila(3,.8,{amp:40,v:190}):ar(.8)}}}
 g.musica("outrun");yield 1.8;
 // 6. seconda metà: ritmo serrato
 fila(5,.28,{v:210});fila(5,.72,{v:210,amp:-60});yield 2.2;nave(.2);nave(.5);nave(.8);yield 2;ar(.35);yield .9;ar(.65);yield* vuoto(5);
 add(new Polpo(g.VW*.72,1));yield .9;add(new Polpo(g.VW*.45,-1,{giri:2}));yield 1.6;fila(5,.5,{v:200});yield 1.6;nave(.3);me(.6);yield* vuoto(6);
 ar(.2);yield .9;ar(.5);yield .9;ar(.8);yield 2;me(.3);me(.7,50);nave(.5,{cad:1.6});yield 2.6;ar(.5);yield* vuoto(6);
 add(new Polpo(g.VW*.7,-1));add(new Polpo(g.VW*.35,1,{giri:2}));nave(.3,{cad:1.6});nave(.6,{cad:1.6,v:95});yield 3;ar(.5);yield 1;fila(6,.4,{v:215,amp:110});yield 1.6;ar(.7);me(.4);yield* vuoto(7);
 fila(5,.25,{v:220});fila(5,.75,{v:220,amp:-70});yield 2.2;ar(.5);nave(.35);nave(.65);yield 2.2;ar(.7);yield* vuoto(7);
 g.bonus.push(new Cura(X(),270));yield 3}
