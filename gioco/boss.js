// Capitan Abisso: mostro cosmico con bandana da pirata, tre fasi.
// Gli attacchi sono generatori: ogni "yield" è l'attesa in secondi.
import {PI,TAU,C,clamp,lerp,rnd,liscio,fuori,rgba,mix,neon,via,alone,curva,tentacolo,occhio} from "./arte.js";
import {dseg,Cura} from "./nemici.js";
import {suona,fase_} from "./audio.js";

// Tentacolo che colpisce: annuncio (corsia luminosa e punta che spunta),
// affondo, pausa, ritirata. Con "corre" si sposta di lato e spazza.
export class Frustata{
 constructor(o){Object.assign(this,{t:0,annuncio:.7,ferma:.28,r:26,ang:PI,lung:800,oro:false,corre:0,vita:0,buf:[],s:rnd(0,9)},o);this.l=0;this.x0=this.x;this.y0=this.y}
 get attivo(){const t=this.t-this.annuncio;return this.corre?t>0&&!this.fine:t>.03&&t<.16+this.ferma+.06}
 passo(g,dt){this.t+=dt;const T=this.t-this.annuncio;
  if(this.corre){const su=Math.min(1,this.t/this.annuncio);
   if(T<0){this.l=this.lung*(.25+.75*fuori(su));this.piega=-.32*Math.sign(this.corre)*liscio(su)}
   else{if(!this.via1){this.via1=true;suona("frusta")}this.x+=this.corre*dt*Math.min(1,T*3+.25);this.piega=lerp(this.piega,.26*Math.sign(this.corre),1-Math.exp(-dt*5));
    if(this.x<-90||this.x>g.VW+120){this.fine=true;this.via=true}}
   return}
  if(T<0){const k=this.t/this.annuncio;this.l=k<.75?46+Math.sin(this.t*24)*6:lerp(46,14,(k-.75)/.25)} // si ritrae prima di colpire
  else if(T<.16){if(!this.via1){this.via1=true;suona("frusta");g.scossa(2.5)}this.l=lerp(14,this.lung,fuori(T/.16))}
  else if(T<.16+this.ferma)this.l=this.lung;
  else{const k=(T-.16-this.ferma)/.34;this.l=this.lung*(1-liscio(Math.min(1,k)));if(k>=1)this.via=true}}
 curva(){const c=this.corre,am=c?.16:this.l>this.lung*.8?.05:.3;return curva(this.buf,this.x,this.y,this.ang+(this.piega||0)*(this.ang<0?1:-1)*-1,Math.max(8,this.l),this.l>300?20:9,this.r,this.r*.32,am,3.4,this.t*(c?7:9)+this.s,c?-.35*Math.sign(this.corre)*(this.ang<0?1:-1)*(this.t<this.annuncio?-1:1):0)}
 tocca(x,y,r){if(!this.attivo||this.l<30)return false;const b=this.curva();for(let i=0;i<b.length-3;i+=3)if(dseg(x,y,b[i],b[i+1],b[i+3],b[i+4])<(b[i+2]+b[i+5])*.4+r)return true;return false}
 disegna(c,g){const col=this.oro?C.oro:C.abisso,k=clamp(this.t/this.annuncio,0,1);
  if(this.t<this.annuncio){const a=.35+.3*Math.sin(this.t*26);c.save();
   if(this.corre){ // freccia nella direzione della spazzata
    const y=this.ang<0?540-this.lung-14:this.lung+14,l=c.createLinearGradient(this.x,0,0,0);l.addColorStop(0,rgba(col,.3*k));l.addColorStop(1,rgba(col,.04));c.fillStyle=l;this.ang<0?c.fillRect(0,y+14,this.x,540-y+80):c.fillRect(0,-80,this.x,y+66);
    c.strokeStyle=rgba(col,.35+a*k);c.lineWidth=2;c.setLineDash([16,12]);c.lineDashOffset=this.t*200;c.beginPath();c.moveTo(this.x-30,y);c.lineTo(0,y);c.stroke()}
   else{c.translate(this.x,this.y);c.rotate(this.ang);const l=c.createLinearGradient(0,0,this.lung,0);l.addColorStop(0,rgba(col,.34*k));l.addColorStop(1,rgba(col,.1*k));c.fillStyle=l;const h=this.r*1.05*k;c.fillRect(0,-h,this.lung,h*2);c.strokeStyle=rgba(col,(.3+a)*k);c.lineWidth=1.8;c.setLineDash([16,12]);c.lineDashOffset=-this.t*160;c.beginPath();c.moveTo(0,-h);c.lineTo(this.lung,-h);c.moveTo(0,h);c.lineTo(this.lung,h);c.stroke()}
   c.restore()}
  tentacolo(c,this.curva(),{col,f:this.oro?"#6b4c17":"#0b3a34",w:2.4,ven:this.ang<0?1:this.ang===PI?-1:-1,luce:this.oro?.5:0,lc:this.oro?"#fff6da":C.acido})}
}

const FASI=[0,190,215,240];
export class Boss{
 constructor(g){this.x=g.VW+330;this.y=270;this.cx=g.VW-172;this.t=0;this.fase=1;this.vita=this.max=FASI[1];this.stato="arrivo";this.k=0;this.lampo=0;this.sx=1;this.vs=0;this.espr="calmo";this.urlo=0;this.divo=0;this.luce=0;this.arm=[[],[],[],[]];this.luceB=[0,0,0,0];this.su=[0,0,0,0];this.ch=0;this.att=null;this.att_t=1;this.ult="";this.raggi=[];for(let i=0;i<22;i++)this.raggi.push([]);this.spinta=new Float32Array(22);this.ban=null}
 get frazione(){return clamp(this.vita/this.max,0,1)}
 get bersaglio(){return this.stato==="lotta"}
 centro(){return [this.x-14,this.y-30]}
 tocca(x,y,r){return ((x-this.x+8)/(104+r))**2+((y-this.y+34)/(122+r))**2<1}
 colpito(g,d){if(!this.bersaglio||g.p.ko)return;this.vita-=d;this.lampo=.06;this.vs+=.35;if(this.vita<=0){this.vita=0;this.cade(g)}}
 cade(g){g.pulisci();g.scossa(16);g.rallenta(.7);this.att=null;this.k=0;suona("boato");suona("ruggito");
  if(this.fase===3){this.stato="morte";this.espr="ko";g.bossMorto();return}
  this.stato="cambio";this.espr="ira";g.punti+=2000}
 passo(g,dt){this.t+=dt;this.k+=dt;this.lampo=Math.max(0,this.lampo-dt);this.vs+=((1-this.sx)*150-this.vs*9)*dt;this.sx=clamp(this.sx+this.vs*dt,.8,1.25);
  const qui=this.fase===3?g.VW-205:g.VW-172;this.urlo=Math.max(0,this.urlo-dt);
  for(let i=0;i<22;i++)this.spinta[i]*=Math.exp(-dt*3.2);
  for(let i=0;i<4;i++){this.luceB[i]=Math.max(0,this.luceB[i]-dt*.9);this.su[i]=lerp(this.su[i],this.fase===2&&this.stato==="lotta"?1:0,1-Math.exp(-dt*3))}
  this.braccia();
  if(this.stato==="arrivo"){this.x=lerp(this.x,qui,1-Math.exp(-dt*1.6));if(this.k>1.7&&!this.gr){this.gr=true;this.urlo=1.3;this.espr="ira";this.vs-=3;suona("ruggito");g.scossa(9)}if(this.k>3.3){this.stato="lotta";this.k=0}}
  else if(this.stato==="lotta"){this.x=lerp(this.x,qui,1-Math.exp(-dt*2));this.y=270+Math.sin(this.t*(this.fase===3?.9:1.2))*(this.fase===3?16:24);
   this.att_t-=dt;if(this.att_t<=0){if(!this.att)this.att=this.scegli(g);const r=this.att.next();if(r.done){this.att=null;this.espr="calmo";this.att_t=[0,1,.95,.85][this.fase]*(this.frazione<.4?.75:1)}else this.att_t=r.value}}
  else if(this.stato==="cambio"){this.x=lerp(this.x,qui,1-Math.exp(-dt*2));this.y=lerp(this.y,270,1-Math.exp(-dt*3));
   if(Math.random()<dt*14)g.fx.scoppio(this.x+rnd(-100,90),this.y+rnd(-130,90),rnd(14,28),this.fase===1?C.abisso:C.viola);
   if(this.fase===1){if(this.k>1.1&&!this.gr2){this.gr2=true;this.urlo=1.4;suona("ruggito");g.scossa(10);fase_(2);g.avviso("LE VENTOSE SI ACCENDONO",C.acido)}if(this.k>1.2)for(let i=0;i<4;i++)this.su[i]=lerp(this.su[i],1,1-Math.exp(-dt*4));if(this.k>2.9)this.nuova(g,2)}
   else{ // trasfigurazione: la luce viene risucchiata, poi esplode
    this.espr="sereno";const[a,b]=this.centro();if(this.k>.8&&this.k<2.5){if(Math.random()<dt*90){const q=rnd(0,TAU),r=rnd(200,420);g.fx.add({k:"s",x:a+Math.cos(q)*r,y:b+Math.sin(q)*r,vx:-Math.cos(q)*r*2.6,vy:-Math.sin(q)*r*2.6,d:.36,col:C.oro})}this.luce=liscio((this.k-.8)/1.7)}
    if(this.k>.9&&!this.gr3){this.gr3=true;suona("carica")}
    if(this.k>2.5&&!this.divo){this.divo=1;fase_(3);suona("divino");suona("boato");g.lampo=1;g.scossa(18);g.fx.anello(a,b,700,"#ffffff",.9,14);g.fx.anello(a,b,480,C.oro,1.1,10);g.avviso("FORMA PERFETTA",C.oro);this.k3=this.t}
    if(this.k>2.5)this.luce=Math.max(.0,1-(this.k-2.5)/1.2);if(this.k>4.3){this.nuova(g,3);g.bonus.push(new Cura(g.VW*.62,150))}}}
  else if(this.stato==="morte"){this.x+=Math.sin(this.t*60)*1.5;this.y+=dt*(this.k>2?70:12);if(this.k<3.2&&Math.random()<dt*16)g.fx.scoppio(this.x+rnd(-140,120),this.y+rnd(-150,120),rnd(18,40),[C.oro,C.fuoco,"#ffffff"][Math.random()*3|0]);
   if(this.k>1.1&&!this.ban){this.ban={x:this.x-10,y:this.y-100,vx:-90,vy:-160,a:0};suona("boato");g.lampo=.7;this.divo=0}
   if(this.ban){const b=this.ban;b.vy=Math.min(46,b.vy+190*dt);b.vx*=Math.exp(-dt*.4);b.x+=(b.vx+Math.sin(this.t*2.6)*50)*dt;b.y+=b.vy*dt;b.a=Math.sin(this.t*2.6)*.5}}}
 nuova(g,f){this.fase=f;this.vita=this.max=FASI[f];this.stato="lotta";this.k=0;this.att=null;this.att_t=.6;this.ult="";this.espr="calmo"}
 scegli(g){const L={1:["affondi","schiaffi","spazzata"],2:["ventaglio","acido","muro","misto"],3:["milleBraccia","preghiera","spirale","pioggia"]}[this.fase].filter(x=>x!==this.ult);
  // la prima mossa di ogni fase è sempre la più semplice, per insegnarla
  this.ult=this.primo===this.fase?L[Math.random()*L.length|0]:(this.primo=this.fase,L[0]);return this[this.ult](g)}
 lancia(g,o){g.fruste.push(new Frustata(o));suona("segno")}
 // --- fase 1: tentacoli ---
 *affondi(g){this.espr="ira";const d=this.frazione<.45,X=g.VW+30,L=g.VW+20;
  for(let i=0;i<(d?4:3);i++){const y=clamp(g.p.y,48,492);this.vs-=1.2;this.lancia(g,{x:X,y,lung:L,ferma:.2});if(d&&i%2){const y2=y<270?y+190:y-190;this.lancia(g,{x:X,y:y2,lung:L,ferma:.2})}yield d?.88:.95}yield .5}
 *schiaffi(g){this.espr="ira";const n=this.frazione<.45?6:4;for(let i=0;i<n;i++){const giu=i%2===0;this.vs-=1;this.lancia(g,{x:clamp(g.p.x+(i%3===2?60:0),40,g.VW*.68),y:giu?-24:564,ang:giu?PI/2:-PI/2,lung:470,r:24,annuncio:.65,ferma:.12});yield .75}yield .6}
 *spazzata(g){this.espr="ira";const n=this.frazione<.45?3:2,p=g.p.y>270?1:0;for(let i=0;i<n;i++){const giu=(i+p)%2;this.vs-=1.4;this.lancia(g,{x:g.VW-290,y:giu?566:-26,ang:giu?-PI/2:PI/2,lung:285,r:30,annuncio:.95,corre:-430});yield 1.75}yield .5}
 // --- fase 2: ventose ---
 bocche(i){const b=this.arm[i],o=[];for(let j=12;j<b.length-6;j+=6)o.push([b[j],b[j+1]]);return o}
 *accendi(i,t=.6){this.luceB[i]=1;this.vs-=1;suona("segno");for(let k=0;k<t;k+=.1){this.luceB[i]=1.05;yield .1}}
 *ventaglio(g){this.espr="ira";const n=this.frazione<.5?4:3;for(let r=0;r<n;r++){const i=r%4;this.lc="#d9b0ff";yield* this.accendi(i);const b=this.bocche(i),v=235+(1-this.frazione)*45;for(let j=0;j<Math.min(6,b.length);j++){const[x,y]=b[j],a=Math.atan2(g.p.y-y,g.p.x-x)+(j-2.5)*.2;g.spara(r%2&&j===3?"rosa":"nera",x,y,a,v,12);suona("sputo");this.luceB[i]=.8;yield .09}yield .45}}
 *acido(g){this.espr="ira";this.lc=C.acido;for(let r=0;r<(this.frazione<.5?3:2);r++){yield* this.accendi(r%2);yield* this.accendi(r%2,.1);for(let j=0;j<6;j++){const b=this.bocche(r%2),[x,y]=b[Math.min(j,b.length-1)],T=1.7,mx=g.VW*(.08+.115*((j*2+r)%6)),k=g.spara("acida",x,y,0,0,13);if(k){k.g=330;k.vx=(mx-x)/T;k.vy=(560-y-.5*330*T*T)/T}suona("sputo");this.luceB[r%2]=.9;yield .2}yield .7}}
 *muro(g){this.espr="ira";let gy=clamp(g.p.y,120,420);for(let r=0;r<3;r++){this.lc=r%2?C.acido:"#d9b0ff";for(let i=0;i<4;i++)this.luceB[i]=1;this.vs-=1.5;suona("carica");yield .35;for(let i=0;i<4;i++)this.luceB[i]=1;yield .35;
   gy=clamp(gy+(Math.random()<.5?-1:1)*rnd(70,130),110,430);for(let y=18;y<540;y+=42)if(Math.abs(y-gy)>78)g.spara(r%2?"acida":"nera",this.x-120+Math.abs(y-270)*.2,y,PI,225,12);suona("lampo");yield 1.05}yield .5}
 *misto(g){this.espr="ira";this.lc=C.acido;for(let r=0;r<3;r++){this.lancia(g,{x:g.VW+30,y:clamp(g.p.y,48,492),lung:g.VW+20,annuncio:.8});this.luceB[r%4]=1;yield .55;const[x,y]=this.bocche(r%4)[1]||[this.x,this.y];for(let j=-1;j<=1;j++)g.spara(j?"acida":"nera",x,y,Math.atan2(g.p.y-y,g.p.x-x)+j*.36,210,12);suona("sputo");yield .75}}
 // --- fase 3: forma perfetta ---
 mano(i){this.spinta[(i*5+3)%22]=1}
 // quattro corsie su cinque: il varco è sempre accanto a quello di prima
 *milleBraccia(g){this.espr="ira";const n=this.frazione<.45?5:4;let v=clamp(Math.floor(g.p.y/108),0,4);for(let r=0;r<n;r++){v=clamp(v+(v===0?1:v===4?-1:Math.random()<.5?1:-1),0,4);for(let i=0;i<5;i++)if(i!==v){this.mano(i+r);this.lancia(g,{x:g.VW+30,y:54+i*108,lung:g.VW+20,r:25,oro:true,annuncio:r?1.05:1.25,ferma:.2})}this.vs-=1.2;yield r?1.32:1.55}yield .5}
 *preghiera(g){this.espr="prega";this.vs-=2;suona("carica");yield .8;const n=this.frazione<.45?4:3;for(let r=0;r<n;r++){const[x,y]=this.centro(),m=26,o=rnd(0,1),v1=clamp(Math.atan2(g.p.y-y,x-g.p.x)+rnd(-.3,.3),-.45,.5),v2=v1+(v1>0?-.8:.8);suona("divino");g.fx.anello(x,y,230,C.oro,.5,8);this.vs+=2;for(let i=0;i<m;i++){const a=PI/2+(i+o)/m*PI,q=PI-a;if(Math.abs(q-v1)<.2||Math.abs(q-v2)<.2)continue;g.spara(i%9===4?"rosa":r%2?"acida":"nera",x+Math.cos(a)*70,y+Math.sin(a)*70,a,190,12)}yield .55;if(r%2===0||this.frazione<.45)this.lancia(g,{x:g.VW+30,y:clamp(g.p.y,48,492),lung:g.VW+20,oro:true,annuncio:.85});yield .8}yield .4}
 *spirale(g){this.espr="sereno";suona("carica");yield .7;const s=Math.random()<.5?1:-1,n=this.frazione<.45?46:36;for(let i=0;i<n;i++){const[x,y]=this.centro();for(let b=0;b<3;b++){const a=PI+s*Math.sin(i*.13)*.3+(b-1)*.62;g.spara(b===1&&i%8===4?"rosa":(i>>2)%2?"acida":"nera",x+Math.cos(a)*80,y+Math.sin(a)*80,a,205,11)}if(i%4===0){this.mano(i);suona("sputo")}yield .13}yield .6}
 *pioggia(g){this.espr="ira";const n=this.frazione<.45?8:6;for(let i=0;i<n;i++){this.mano(i);const su=i%2;this.lancia(g,{x:clamp(g.p.x,40,g.VW*.62),y:su?564:-24,ang:su?-PI/2:PI/2,lung:480,r:23,oro:true,annuncio:.65,ferma:.12});if(i%3===2){const[x,y]=this.centro();for(let j=-1;j<=1;j++)g.spara(j?"acida":"nera",x-60,y,Math.atan2(g.p.y-y,g.p.x-x)+j*.4,200,12)}yield .74}yield .7}

 // ------------------------------------------------------------ disegno
 disegna(c,g){
  const D=this.divo,[cx,cy]=this.centro(),col=D?C.oro:C.abisso,t=this.t,ira=this.espr==="ira"||this.urlo>0;
  if(D)this.mandala(c,cx,cy);else{alone(c,this.x,this.y-20,270,C.abisso,.3);this.ali(c)}
  // tentacoli della fase 2: quattro bracci con le ventose che si accendono
  if(!D)for(let i=0;i<4;i++){const u=i<2?-1:1;if(this.su[i]<.02&&this.fase!==1)continue;
   tentacolo(c,this.arm[i],{col,f:"#0b332f",w:2.2,ven:u,luce:clamp(this.luceB[i],0,1),lc:this.lc||C.acido})}
  c.save();c.translate(this.x,this.y);const s=this.sx;c.scale(s,1/s);c.translate(Math.sin(t*50)*(this.lampo>0?1.5:0),0);
  this.corpo(c,D,ira);this.testa(c,g,D,ira);c.restore();
  if(this.luce>0){alone(c,cx,cy,140+this.luce*330,"#ffe9b0",this.luce);alone(c,cx,cy,60+this.luce*170,"#ffffff",this.luce)}
  if(this.ban){const b=this.ban;c.save();c.translate(b.x,b.y);c.rotate(b.a);c.translate(0,104);this.bandana(c);c.restore()}}
 // posa dei quattro bracci laterali: serve al disegno e a sapere da dove partono i colpi
 braccia(){const t=this.t;for(let i=0;i<4;i++){const u=i<2?-1:1,j=i%2,q=this.fase===1?Math.max(.55,this.su[i]):this.su[i];
   curva(this.arm[i],this.x+30+j*34,this.y+(i<2?-30:46),PI+u*(j?1.12:.62),q*(j?350:310),15,30,7,.34,3.2,t*1.5+i*1.7,u*-(j?1.2:.75)+Math.sin(t*.8+i)*.15);}}
 ali(c){const b=.5+Math.sin(this.t*2)*.5,x=this.x+30,y=this.y-10;for(const s of[-1,1]){c.save();c.translate(x,y);c.scale(1,s);c.rotate(-.1-b*.13);const p=via("M0 0C10-60 -30-150 -96-196C-70-170-62-150-64-128C-40-150-10-160 10-206C22-170 40-150 74-160C60-120 70-60 40 0Z");neon(c,p,"#2a8f86",1.8,"rgba(8,30,44,.92)");c.strokeStyle="rgba(60,190,170,.5)";c.lineWidth=1.3;c.stroke(via("M12-6C0-70-30-130-94-194M16-6C16-70 14-130 10-204M24-6C40-70 56-120 73-159"));c.restore()}}
 // raggiera di tentacoli e cerchi di luce della forma perfetta
 mandala(c,x,y){const t=this.t,ap=clamp((t-(this.k3||0))/1.2,0,1),e=1-Math.exp(-5*ap)*Math.cos(ap*9);
  alone(c,x,y,350,"#d8a13a",.55);alone(c,x,y,210,"#fff3cf",.5);c.save();c.translate(x,y);
  c.lineWidth=1.6;[[232,.5,36],[206,-.35,24]].forEach(([R,v,n],k)=>{c.save();c.rotate(t*v*.4);c.scale(e,e);c.strokeStyle=rgba(C.oro,.75);c.beginPath();c.arc(0,0,R,0,TAU);c.stroke();const p=new Path2D();for(let i=0;i<n;i++){const a=i/n*TAU,q=TAU/n/2;if(k){p.moveTo(Math.cos(a)*R,Math.sin(a)*R);p.quadraticCurveTo(Math.cos(a+q)*(R+22),Math.sin(a+q)*(R+22),Math.cos(a+q*2)*R,Math.sin(a+q*2)*R)}else{p.moveTo(Math.cos(a)*(R+6),Math.sin(a)*(R+6));p.lineTo(Math.cos(a)*(R+(i%3?14:30)),Math.sin(a)*(R+(i%3?14:30)))}}c.strokeStyle=rgba("#fff3cf",.7);c.stroke(p);c.restore()});c.restore();
  for(let i=0;i<22;i++){const f=i%2,a=i/22*TAU+Math.sin(t*.6)*.05,s=this.spinta[i],l=(f?196:150)*e*(1+s*.45+Math.sin(t*2+i*.9)*.035);
   curva(this.raggi[i],x+Math.cos(a)*46,y+Math.sin(a)*46,a,l,11,15,4,.2,3.4,t*2+i*.7,(i%4<2?1:-1)*(1.15-s*1.1));
   tentacolo(c,this.raggi[i],{col:f?C.oro:"#fff1c9",f:f?"#6a4a1a":"#8a6a30",w:1.7,ven:i%4<2?1:-1,luce:.25+s*.75,lc:"#fff8e0"})}}
 corpo(c,D,ira){const col=D?"#fff1c9":C.abisso,f=D?"#7a5c26":"#0a2c2b",t=this.t;
  // spalle e collare di pieghe
  // sotto le spalle il corpo si scioglie in grossi tentacoli
  for(const i of[0,5,1,4,2,3]){const u=i/5;curva(TB,lerp(-62,84,u),lerp(118,112,u)+Math.sin(u*PI)*14,PI/2-(u-.5)*1.1,(i%2?175:205)+(ira?16:0),14,25,5,.32,3.6,t*1.8+i*1.3,(u<.5?1:-1)*(D?1.5:-1.5));tentacolo(c,TB,{col:i%2?col:mix(col,D?"#d8a13a":C.n1,.3),f:D?"#6a4d1e":"#0a3533",w:2,ven:u<.5?-1:1,luce:D?.25:0,lc:"#fff8e0"})}
  neon(c,via("M-58 40C-92 58-108 92-96 128C-70 152-44 134-20 150C6 162 34 138 62 148C94 152 114 134 112 112C116 82 98 52 74 34Z"),col,2.2,f);
  c.strokeStyle=rgba(col,.4);c.lineWidth=1.4;c.stroke(via("M-70 78C-30 100 50 100 96 70M-86 112C-40 134 60 134 108 100"))}
 testa(c,g,D,ira){const t=this.t,col=D?"#fff1c9":C.abisso,sc=D?"#8f6d2e":"#0c3b37",mo=this.espr==="ko",buf=TB;
  // pinne laterali con orecchino d'oro
  neon(c,via("M84-46C118-78 140-70 150-92C152-56 146-26 128-12C120-2 98 0 86 0Z"),col,2,D?"#6b4f1e":"#092a2c");c.strokeStyle=rgba(col,.45);c.lineWidth=1.3;c.stroke(via("M90-34C112-52 132-58 146-78M90-20C112-32 130-34 142-46"));
  c.strokeStyle=C.sole;c.lineWidth=3;c.beginPath();c.arc(122,8+Math.sin(t*3)*1.5,11,-1.2,4.2);c.stroke();
  // cranio
  const p=via("M-86 20C-104 2-108-30-100-58C-104-118-62-160-6-162C56-164 102-122 100-62C108-34 104 6 84 26C64 52 30 62-6 62C-44 62-70 46-86 20Z"),gr=c.createRadialGradient(-34,-76,10,0,-40,150);
  if(D){gr.addColorStop(0,"#fffbea");gr.addColorStop(.5,"#e2b965");gr.addColorStop(1,"#6b4716")}else{gr.addColorStop(0,"#2f8f7d");gr.addColorStop(.45,"#125048");gr.addColorStop(1,"#071c24")}
  if(this.lampo>0){gr.addColorStop(0,"#ffffff")}
  neon(c,p,col,2.6,gr);if(this.lampo>0){c.fillStyle="rgba(255,255,255,.28)";c.fill(p)}
  // rughe, macchie, branchie
  c.strokeStyle=rgba(D?"#7a4f12":col,.55);c.lineWidth=1.5;c.stroke(via("M70-30C84-16 84 6 72 20M56-22C68-10 68 6 60 18M-92-20C-84-6-84 8-76 18"));
  c.fillStyle=rgba(D?"#fff6dc":C.acido,.4);[[66,-48,5],[82,-38,3],[60,38,4],[48,46,2.5],[-84,-34,3]].forEach(([x,y,r])=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fill()});
  // bocca: si apre quando ruggisce, sotto la barba
  const ap=clamp(this.urlo*1.6,0,1);if(ap>0||mo){const h=mo?14:30*ap+Math.sin(t*50)*2;c.fillStyle="#12020c";const b=new Path2D();b.ellipse(-20,44,34,Math.max(4,h),0,0,TAU);c.fill(b);c.strokeStyle=col;c.lineWidth=2;c.stroke(b);c.fillStyle="#fff7dc";for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(-20+i*12-5,44-h*.86+Math.abs(i)*3);c.lineTo(-20+i*12,44-h*.35);c.lineTo(-20+i*12+5,44-h*.86+Math.abs(i)*3);c.fill()}}
  // occhi
  const a=Math.atan2(g.p.y-this.y+18,g.p.x-this.x),lx=Math.cos(a),ly=Math.sin(a);
  if(mo){c.strokeStyle="#fff";c.lineWidth=4;c.stroke(via("M-66-34L-42-12M-42-34L-66-12M4-34L28-12M28-34L4-12"))}
  else if(D&&this.espr!=="ira"&&!(this.urlo>0)){c.strokeStyle="#5a3608";c.lineWidth=3.5;c.stroke(via("M-72-22Q-54-8-36-20M4-20Q22-8 40-22"));c.lineWidth=1.6;c.stroke(via("M-66-14L-70-9M-54-11L-55-5M-42-14L-39-9M10-14L7-9M22-11L22-5M34-14L38-9"))}
  else{const o={b:D?"#ffffff":"#ffe98a",iride:D?C.oro:C.fuoco,fess:1,pal:D?"#d3a552":"#115047"};alone(c,-54,-20,38,D?"#ffffff":C.fuoco,.5);alone(c,22,-20,38,D?"#ffffff":C.fuoco,.5);occhio(c,-54,-20,20,15,lx,ly,ira?.62:.4,col,{...o,lato:1});occhio(c,22,-20,20,15,lx,ly,ira?.62:.4,col,{...o,lato:-1})}
  // arcata sopracciliare
  if(!mo){const h=ira?9:0;neon(c,via(`M-92 ${-46-h*.3}C-74 ${-54-h*.4}-46 ${-42+h}-24 ${-30+h}C-16 ${-24+h}-6 ${-24+h} 2 ${-30+h}C22 ${-44+h} 52 ${-54-h*.4} 72 ${-46-h*.3}C50 ${-40-h*.2} 26 ${-30+h} 6 ${-18+h}C-6 ${-12+h}-18 ${-12+h}-28 ${-18+h}C-48 ${-30+h}-70 ${-40-h*.2}-92 ${-46-h*.3}Z`),col,1.6,sc)}
  if(!this.ban)this.bandana(c);
  // barba di tentacoli: composta e simmetrica nella forma perfetta
  for(let k=0;k<9;k++){const i=[0,8,1,7,2,6,3,5,4][k],u=i/8,x=lerp(-74,46,u),y=30+Math.sin(u*PI)*20,ap2=this.urlo>0?(i-4)*.13:0,pr=this.espr==="prega"&&(i===3||i===5);
   curva(buf,x,y,PI/2-(i-4)*(D?.06:.1)-ap2,(74+Math.sin(u*PI)*52)*(ira?1.1:1),11,11,3.5,D?.16:.3,4,t*(ira?5:2.4)+i*(D?0:1.1),pr?(i===3?-.8:.8):(D?(i-4)*-.12:Math.sin(t*1.3+i)*.7));
   tentacolo(c,buf,{col:k%2?col:mix(col,D?"#ffffff":C.n1,.35),f:D?"#9a7634":"#0f443e",w:1.7,ven:i<4?1:-1,luce:D?.2:0,lc:"#ffffff"})}}
 // bandana rossa: fascia, calotta, emblema (teschio con tentacoli), nodo e code al vento
 bandana(c){const t=this.t,r=C.rosso,o=this.ban?1.7:1;
  for(const[k,l]of[[0,86],[1,70]]){curva(TB,88,-84,.1+k*.42,l,8,11,8,.32*o,3.4,t*6+k*1.4,.25);tentacolo(c,TB,{col:r,f:"#5c0f22",w:1.8})}
  const g=c.createLinearGradient(-60,-160,60,-60);g.addColorStop(0,"#ff5a72");g.addColorStop(.5,"#a81a36");g.addColorStop(1,"#4a0a1c");
  neon(c,via("M-104-62C-110-124-64-168-6-170C58-172 106-128 104-66C62-88 20-94-8-92C-44-90-80-80-104-62Z"),"#ff8094",2.4,g);
  neon(c,via("M-106-58C-78-78-42-88-8-90C22-92 64-86 106-62L107-78C64-102 22-108-8-106C-44-104-82-94-108-74Z"),"#ff8094",1.8,"#7a1228");
  c.strokeStyle="rgba(255,190,200,.45)";c.lineWidth=1.3;c.stroke(via("M66-140C82-124 90-104 92-86M50-152C68-134 76-112 78-92"));
  c.fillStyle="rgba(255,235,238,.85)";[[-78,-104],[-62,-134],[36,-150],[42,-116],[70,-112],[-4,-158]].forEach(([x,y])=>{c.beginPath();c.arc(x,y,3.4,0,TAU);c.fill()});
  neon(c,via("M84-88C94-98 106-94 106-82C106-72 94-68 86-74Z"),"#ff8094",1.8,"#8f1630");
  c.save();c.translate(-22,-130);c.fillStyle="#fff4ee";c.strokeStyle="#3a0614";c.lineWidth=1.6;
  c.lineCap="round";c.strokeStyle="#fff4ee";c.lineWidth=4;c.stroke(via("M-20-10C-10-2-6 6-22 14M20-10C10-2 6 6 22 14"));
  const s=via("M0-16C12-16 17-8 16 0C16 5 11 7 10 9C10 15 7 17 5 12C3 17-3 17-5 12C-7 17-10 15-10 9C-11 7-16 5-16 0C-17-8-12-16 0-16Z");c.fill(s);c.fillStyle="#3a0614";c.fill(via("M-10-3C-9-8-2-6-3 0C-4 4-10 3-10-3ZM10-3C9-8 2-6 3 0C4 4 10 3 10-3Z"));c.fill(via("M0 3L-2 7H2Z"));c.restore()}
}
const TB=[];
