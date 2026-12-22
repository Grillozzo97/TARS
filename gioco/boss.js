// Ctatototot: sfera cosmica tentacolata con la benda su un occhio, tre fasi.
// Gli attacchi sono generatori: ogni "yield" è l'attesa in secondi.
import {PI,TAU,C,clamp,lerp,rnd,liscio,fuori,rgba,mix,neon,via,alone,curva,tentacolo} from "./arte.js";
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
  tentacolo(c,this.curva(),{col,f:this.oro?"#6b4c17":"#0b3d48",w:2.4,ven:this.ang<0?1:this.ang===PI?-1:-1,luce:this.oro?.5:0,lc:this.oro?"#fff6da":C.acido})}
}

const FASI=[0,215,245,285];
export class Boss{
 constructor(g){this.x=g.VW+330;this.y=270;this.cx=g.VW-172;this.t=0;this.fase=1;this.vita=this.max=FASI[1];this.stato="arrivo";this.k=0;this.lampo=0;this.sx=1;this.vs=0;this.espr="calmo";this.urlo=0;this.divo=0;this.luce=0;this.arm=[[],[],[],[]];this.luceB=[0,0,0,0];this.su=[0,0,0,0];this.ch=0;this.att=null;this.att_t=1;this.ult="";this.raggi=[];for(let i=0;i<22;i++)this.raggi.push([]);this.spinta=new Float32Array(22);this.ban=null}
 get frazione(){return clamp(this.vita/this.max,0,1)}
 get bersaglio(){return this.stato==="lotta"}
 centro(){return [this.x-4,this.y-46]}
 tocca(x,y,r){return ((x-this.x+4)/(114+r))**2+((y-this.y+50)/(110+r))**2<1}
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
   this.att_t-=dt;if(this.att_t<=0){if(!this.att)this.att=this.scegli(g);const r=this.att.next();if(r.done){this.att=null;this.espr="calmo";this.att_t=[0,.7,.65,.6][this.fase]*(this.frazione<.4?.7:1)}else this.att_t=r.value}}
  else if(this.stato==="cambio"){this.x=lerp(this.x,qui,1-Math.exp(-dt*2));this.y=lerp(this.y,270,1-Math.exp(-dt*3));
   if(Math.random()<dt*14)g.fx.scoppio(this.x+rnd(-100,90),this.y+rnd(-130,90),rnd(14,28),this.fase===1?C.abisso:C.viola);
   if(this.fase===1){if(this.k>1.1&&!this.gr2){this.gr2=true;this.urlo=1.4;suona("ruggito");g.scossa(10);fase_(2);}if(this.k>1.2)for(let i=0;i<4;i++)this.su[i]=lerp(this.su[i],1,1-Math.exp(-dt*4));if(this.k>2.9)this.nuova(g,2)}
   else{ // trasfigurazione: la luce viene risucchiata, poi esplode
    this.espr="sereno";const[a,b]=this.centro();if(this.k>.8&&this.k<2.5){if(Math.random()<dt*90){const q=rnd(0,TAU),r=rnd(200,420);g.fx.add({k:"s",x:a+Math.cos(q)*r,y:b+Math.sin(q)*r,vx:-Math.cos(q)*r*2.6,vy:-Math.sin(q)*r*2.6,d:.36,col:C.oro})}this.luce=liscio((this.k-.8)/1.7)}
    if(this.k>.9&&!this.gr3){this.gr3=true;suona("carica")}
    if(this.k>2.5&&!this.divo){this.divo=1;fase_(3);suona("divino");suona("boato");g.lampo=1;g.scossa(18);g.fx.anello(a,b,700,"#ffffff",.9,14);g.fx.anello(a,b,480,C.oro,1.1,10);g.avviso("FORMA PERFETTA",C.oro);this.k3=this.t}
    if(this.k>2.5)this.luce=Math.max(.0,1-(this.k-2.5)/1.2);if(this.k>4.3){this.nuova(g,3);g.bonus.push(new Cura(g.VW*.62,150))}}}
  else if(this.stato==="morte"){this.x+=Math.sin(this.t*60)*1.5;this.y+=dt*(this.k>2?70:12);if(this.k<3.2&&Math.random()<dt*16)g.fx.scoppio(this.x+rnd(-140,120),this.y+rnd(-150,120),rnd(18,40),[C.oro,C.fuoco,"#ffffff"][Math.random()*3|0]);
   if(this.k>1.1&&!this.ban){this.ban={x:this.x+40,y:this.y-58,vx:-90,vy:-160,a:0};suona("boato");g.lampo=.7;this.divo=0}
   if(this.ban){const b=this.ban;b.vy=Math.min(46,b.vy+190*dt);b.vx*=Math.exp(-dt*.4);b.x+=(b.vx+Math.sin(this.t*2.6)*50)*dt;b.y+=b.vy*dt;b.a=Math.sin(this.t*2.6)*.5}}}
 nuova(g,f){this.fase=f;this.vita=this.max=FASI[f];this.stato="lotta";this.k=0;this.att=null;this.att_t=.6;this.ult="";this.espr="calmo"}
 scegli(g){const L={1:["affondi","schiaffi","spazzata"],2:["ventaglio","acido","muro","misto"],3:["milleBraccia","preghiera","spirale","pioggia"]}[this.fase].filter(x=>x!==this.ult);
  // la prima mossa di ogni fase è sempre la più semplice, per insegnarla
  this.ult=this.primo===this.fase?L[Math.random()*L.length|0]:(this.primo=this.fase,L[0]);return this[this.ult](g)}
 lancia(g,o){g.fruste.push(new Frustata(o));suona("segno")}
 // --- fase 1: tentacoli ---
 *affondi(g){this.espr="ira";const d=this.frazione<.5,X=g.VW+30,L=g.VW+20;
  for(let i=0;i<(d?5:4);i++){const y=clamp(g.p.y,48,492);this.vs-=1.2;this.lancia(g,{x:X,y,lung:L,ferma:.16,annuncio:.7});if(d||i%2){const y2=y<270?y+190:y-190;this.lancia(g,{x:X,y:y2,lung:L,ferma:.16,annuncio:.7})}yield d?.96:1.04}yield .4}
 *schiaffi(g){this.espr="ira";const n=this.frazione<.5?7:5;for(let i=0;i<n;i++){const giu=i%2===0;this.vs-=1;if(i%3===1)this.lancia(g,{x:g.VW+30,y:g.p.y<270?clamp(g.p.y+170,48,492):clamp(g.p.y-170,48,492),lung:g.VW+20,annuncio:.75,ferma:.12});this.lancia(g,{x:clamp(g.p.x+(i%3===2?60:0),40,g.VW*.68),y:giu?-24:564,ang:giu?PI/2:-PI/2,lung:470,r:24,annuncio:.6,ferma:.12});yield .72}yield .4}
 *spazzata(g){this.espr="ira";const n=this.frazione<.5?4:3,p=g.p.y>270?1:0;for(let i=0;i<n;i++){const giu=(i+p)%2;this.vs-=1.4;this.lancia(g,{x:g.VW-290,y:giu?566:-26,ang:giu?-PI/2:PI/2,lung:285,r:30,annuncio:.85,corre:-500});if(this.frazione<.5)this.lancia(g,{x:g.VW+30,y:giu?90:450,lung:g.VW+20,annuncio:1.55,ferma:.12});yield 1.6}yield .5}
 // --- fase 2: ventose ---
 bocche(i){const b=this.arm[i],o=[];for(let j=12;j<b.length-6;j+=6)o.push([b[j],b[j+1]]);return o}
 *accendi(i,t=.6){this.luceB[i]=1;this.vs-=1;suona("segno");for(let k=0;k<t;k+=.1){this.luceB[i]=1.05;yield .1}}
 *ventaglio(g){this.espr="ira";const n=this.frazione<.5?5:4;for(let r=0;r<n;r++){const i=r%4;this.lc="#d9b0ff";yield* this.accendi(i);const b=this.bocche(i),v=285+(1-this.frazione)*55;for(let j=0;j<8;j++){const[x,y]=b[Math.min(j,b.length-1)],a=Math.atan2(g.p.y-y,g.p.x-x)+(j-3.5)*.17;g.spara(r%2&&j===3?"rosa":"nera",x,y,a,v,12);suona("sputo");this.luceB[i]=.8;yield .07}yield .3}}
 *acido(g){this.espr="ira";this.lc=C.acido;for(let r=0;r<(this.frazione<.5?4:3);r++){yield* this.accendi(r%2);yield* this.accendi(r%2,.1);for(let j=0;j<6;j++){const b=this.bocche(r%2),[x,y]=b[Math.min(j,b.length-1)],T=1.7,mx=g.VW*(.08+.115*((j*2+r)%6)),k=g.spara("acida",x,y,0,0,13);if(k){k.g=330;k.vx=(mx-x)/T;k.vy=(560-y-.5*330*T*T)/T}suona("sputo");this.luceB[r%2]=.9;if(j%2){const a=Math.atan2(g.p.y-y,g.p.x-x);g.spara("nera",x,y,a,270,12)}yield .17}yield .45}}
 *muro(g){this.espr="ira";let gy=clamp(g.p.y,120,420);for(let r=0;r<4;r++){this.lc=r%2?C.acido:"#d9b0ff";for(let i=0;i<4;i++)this.luceB[i]=1;this.vs-=1.5;suona("carica");yield .35;for(let i=0;i<4;i++)this.luceB[i]=1;yield .35;
   gy=clamp(gy+(Math.random()<.5?-1:1)*rnd(80,150),100,440);for(let y=18;y<540;y+=42)if(Math.abs(y-gy)>70)g.spara(r%2?"acida":"nera",this.x-120+Math.abs(y-270)*.2,y,PI,275,12);suona("lampo");yield .75}yield .5}
 *misto(g){this.espr="ira";this.lc=C.acido;for(let r=0;r<4;r++){this.lancia(g,{x:g.VW+30,y:clamp(g.p.y,48,492),lung:g.VW+20,annuncio:.7,ferma:.16});this.luceB[r%4]=1;yield .55;const[x,y]=this.bocche(r%4)[1]||[this.x,this.y];for(let j=-2;j<=2;j++)g.spara(j%2?"acida":"nera",x,y,Math.atan2(g.p.y-y,g.p.x-x)+j*.26,260,12);suona("sputo");yield .75}}
 // --- fase 3: forma perfetta ---
 mano(i){this.spinta[(i*5+3)%22]=1}
 // quattro corsie su cinque: il varco è sempre accanto a quello di prima
 *milleBraccia(g){this.espr="ira";const n=this.frazione<.45?6:5;let v=clamp(Math.floor(g.p.y/108),0,4);for(let r=0;r<n;r++){v=clamp(v+(v===0?1:v===4?-1:Math.random()<.5?1:-1),0,4);for(let i=0;i<5;i++)if(i!==v){this.mano(i+r);this.lancia(g,{x:g.VW+30,y:54+i*108,lung:g.VW+20,r:25,oro:true,annuncio:r?1:1.25,ferma:.14})}this.vs-=1.2;yield r?1.24:1.5}yield .5}
 *preghiera(g){this.espr="prega";this.vs-=2;suona("carica");yield .8;const varchi=[],n=this.frazione<.45?6:4;for(let r=0;r<n;r++){const[x,y]=this.centro(),m=30,o=rnd(0,1),v1=clamp(Math.atan2(g.p.y-y,x-g.p.x)+rnd(-.3,.3),-.45,.5),v2=v1+(v1>0?-.8:.8);suona("divino");g.fx.anello(x,y,230,C.oro,.5,8);this.vs+=2;for(let i=0;i<m;i++){const a=PI/2+(i+o)/m*PI,q=PI-a;if(Math.abs(q-v1)<.18||Math.abs(q-v2)<.18)continue;g.spara(i%9===4?"rosa":r%2?"acida":"nera",x+Math.cos(a)*70,y+Math.sin(a)*70,a,235,12)}yield .45;varchi.push(y+Math.tan(v1)*(x-g.p.x),y+Math.tan(v2)*(x-g.p.x));if(varchi.length>4)varchi.splice(0,2);
   // il tentacolo non chiude mai i varchi degli ultimi due anelli
   let ly=null;for(let q=54;q<=486;q+=24)if(varchi.every(w=>Math.abs(w-q)>92)&&(ly===null||Math.abs(q-g.p.y)<Math.abs(ly-g.p.y)))ly=q;if(ly!==null&&(r%2===0||this.frazione<.45))this.lancia(g,{x:g.VW+30,y:ly,lung:g.VW+20,oro:true,annuncio:.8,ferma:.14});yield .8}yield .4}
 *spirale(g){this.espr="sereno";suona("carica");yield .7;const s=Math.random()<.5?1:-1,n=this.frazione<.45?64:50;for(let i=0;i<n;i++){const[x,y]=this.centro();for(let b=0;b<3;b++){const a=PI+s*Math.sin(i*.13)*.3+(b-1)*.62;g.spara(b===1&&i%8===4?"rosa":(i>>2)%2?"acida":"nera",x+Math.cos(a)*80,y+Math.sin(a)*80,a,240,11)}if(i%16===12)this.lancia(g,{x:g.VW+30,y:clamp(g.p.y,48,492),lung:g.VW+20,oro:true,annuncio:.85,ferma:.12});if(i%4===0){this.mano(i);suona("sputo")}yield .12}yield .4}
 *pioggia(g){this.espr="ira";const n=this.frazione<.45?9:7;for(let i=0;i<n;i++){this.mano(i);const su=i%2;this.lancia(g,{x:clamp(g.p.x,40,g.VW*.62),y:su?564:-24,ang:su?-PI/2:PI/2,lung:480,r:23,oro:true,annuncio:.6,ferma:.12});if(i%2){const[x,y]=this.centro();for(let j=-1;j<=1;j++)g.spara(j?"acida":"nera",x-60,y,Math.atan2(g.p.y-y,g.p.x-x)+j*.36,240,12)}yield .78}yield .7}

 // ------------------------------------------------------------ disegno
 disegna(c,g){
  const D=this.divo,[cx,cy]=this.centro(),col=D?C.oro:C.abisso,t=this.t,ira=this.espr==="ira"||this.urlo>0;
  if(D)this.mandala(c,cx,cy);else{alone(c,this.x,this.y-40,270,"#2a8fd0",.34);this.ali(c)}
  // tentacoli della fase 2: quattro bracci con le ventose che si accendono
  if(!D)for(let i=0;i<4;i++){const u=i<2?-1:1;if(this.su[i]<.02&&this.fase!==1)continue;
   tentacolo(c,this.arm[i],{col,f:"#0b3444",w:2.2,ven:u,luce:clamp(this.luceB[i],0,1),lc:this.lc||C.acido})}
  c.save();c.translate(this.x,this.y);const s=this.sx;c.scale(s,1/s);c.translate(Math.sin(t*50)*(this.lampo>0?1.5:0),0);
  this.corpo(c,D,ira);this.testa(c,g,D,ira);c.restore();
  if(this.luce>0){alone(c,cx,cy,140+this.luce*330,"#ffe9b0",this.luce);alone(c,cx,cy,60+this.luce*170,"#ffffff",this.luce)}
  if(this.ban){const b=this.ban;c.save();c.translate(b.x,b.y);c.rotate(b.a);c.translate(-40,58);this.benda(c,true,true);c.restore()}}
 // posa dei quattro bracci laterali: serve al disegno e a sapere da dove partono i colpi
 braccia(){const t=this.t;for(let i=0;i<4;i++){const u=i<2?-1:1,j=i%2,q=this.fase===1?Math.max(.55,this.su[i]):this.su[i];
   curva(this.arm[i],this.x+30+j*34,this.y+(i<2?-30:46),PI+u*(j?1.12:.62),q*(j?350:310),15,30,7,.34,3.2,t*1.5+i*1.7,u*-(j?1.2:.75)+Math.sin(t*.8+i)*.15);}}
 ali(c){const b=.5+Math.sin(this.t*2)*.5,x=this.x+30,y=this.y-10;for(const s of[-1,1]){c.save();c.translate(x,y);c.scale(1,s);c.rotate(-.1-b*.13);const p=via("M0 0C10-60 -30-150 -96-196C-70-170-62-150-64-128C-40-150-10-160 10-206C22-170 40-150 74-160C60-120 70-60 40 0Z");neon(c,p,"#2f86b4",1.8,"rgba(8,26,50,.92)");c.strokeStyle="rgba(80,170,215,.45)";c.lineWidth=1.3;c.stroke(via("M12-6C0-70-30-130-94-194M16-6C16-70 14-130 10-204M24-6C40-70 56-120 73-159"));c.restore()}}
 // raggiera di tentacoli e cerchi di luce della forma perfetta
 mandala(c,x,y){const t=this.t,ap=clamp((t-(this.k3||0))/1.2,0,1),e=1-Math.exp(-5*ap)*Math.cos(ap*9);
  alone(c,x,y,350,"#d8a13a",.55);alone(c,x,y,210,"#fff3cf",.5);c.save();c.translate(x,y);
  c.lineWidth=1.6;[[232,.5,36],[206,-.35,24]].forEach(([R,v,n],k)=>{c.save();c.rotate(t*v*.4);c.scale(e,e);c.strokeStyle=rgba(C.oro,.75);c.beginPath();c.arc(0,0,R,0,TAU);c.stroke();const p=new Path2D();for(let i=0;i<n;i++){const a=i/n*TAU,q=TAU/n/2;if(k){p.moveTo(Math.cos(a)*R,Math.sin(a)*R);p.quadraticCurveTo(Math.cos(a+q)*(R+22),Math.sin(a+q)*(R+22),Math.cos(a+q*2)*R,Math.sin(a+q*2)*R)}else{p.moveTo(Math.cos(a)*(R+6),Math.sin(a)*(R+6));p.lineTo(Math.cos(a)*(R+(i%3?14:30)),Math.sin(a)*(R+(i%3?14:30)))}}c.strokeStyle=rgba("#fff3cf",.7);c.stroke(p);c.restore()});c.restore();
  for(let i=0;i<22;i++){const f=i%2,a=i/22*TAU+Math.sin(t*.6)*.05,s=this.spinta[i],l=(f?196:150)*e*(1+s*.45+Math.sin(t*2+i*.9)*.035);
   curva(this.raggi[i],x+Math.cos(a)*46,y+Math.sin(a)*46,a,l,11,15,4,.2,3.4,t*2+i*.7,(i%4<2?1:-1)*(1.15-s*1.1));
   tentacolo(c,this.raggi[i],{col:f?C.oro:"#fff1c9",f:f?"#6a4a1a":"#8a6a30",w:1.7,ven:i%4<2?1:-1,luce:.25+s*.75,lc:"#fff8e0"})}}
 // sotto la sfera: una corona di grossi tentacoli, senza busto né spalle
 corpo(c,D,ira){const col=D?"#fff1c9":C.abisso,t=this.t;
  for(const i of[0,7,1,6,2,5,3,4]){const u=i/7,a=lerp(2.75,.4,u);curva(TB,-4+Math.cos(a)*96,-40+Math.sin(a)*96,lerp(2.5,.64,u),(i%2?205:250)+(ira?18:0),15,27,5,.34,3.6,t*1.5+i*1.3,(u<.5?-1:1)*(D?.9:.75)+Math.sin(t*.7+i)*.3);tentacolo(c,TB,{col:i%2?col:mix(col,D?"#d8a13a":"#3f8fe8",.4),f:D?"#6a4d1e":i%2?"#0a3a42":"#0b2c4a",w:2,ven:u<.5?1:-1,luce:D?.25:0,lc:"#fff8e0"})}}
 testa(c,g,D,ira){const t=this.t,col=D?"#fff1c9":C.abisso,mo=this.espr==="ko",buf=TB;
  // corpo: una sfera viva, appena irregolare, che respira
  const p=new Path2D(),R=112;for(let i=0;i<=40;i++){const a=i/40*TAU,r=R+Math.sin(a*3+t*1.1)*2.2+Math.sin(a*7-t*.8)*1.3,x=-4+Math.cos(a)*r*1.03,y=-52+Math.sin(a)*r;i?p.lineTo(x,y):p.moveTo(x,y)}p.closePath();
  const gr=c.createRadialGradient(-44,-102,8,-4,-52,R*1.15);
  if(D){gr.addColorStop(0,"#fffbea");gr.addColorStop(.5,"#e2b965");gr.addColorStop(1,"#6b4716")}else{gr.addColorStop(0,"#7fe6e0");gr.addColorStop(.3,"#2c9fae");gr.addColorStop(.65,"#125a6e");gr.addColorStop(1,"#071c30")}
  // piccole creste tentacolari sulla sommità
  for(let i=0;i<9;i++){const a=-PI/2+(i-4)*.3;curva(buf,-4+Math.cos(a)*(R-6),-52+Math.sin(a)*(R-6),a,30+(i%2)*14,8,8,2.5,.4,3,t*2.2+i*1.7,(i-4)*.16);tentacolo(c,buf,{col:mix(col,D?"#d8a13a":"#3f8fe8",.35),f:D?"#7a5a22":"#0d4257",w:1.6})}
  neon(c,p,col,2.6,gr);c.save();c.clip(p);
  // pelle: vene ramificate, pieghe e chiazze che pulsano piano
  c.strokeStyle=rgba(D?"#8a5c18":"#9af5e6",.3);c.lineWidth=1.5;c.stroke(via("M-110-92C-84-104-70-128-60-160M-78-116C-66-112-54-120-46-136M20-162C26-138 46-130 66-134M40-133C48-118 66-108 92-108M108-60C90-54 82-40 84-18M88-46C74-44 68-34 66-22M-114-30C-98-24-92-10-96 10"));
  [[-24,-138,9],[4,-126,5],[34,-112,7],[-60,-104,6],[76,-78,8],[-94,-58,6],[86,-4,7],[56,-146,4],[-8,-150,4]].forEach(([x,y,r],i)=>{const k=1+Math.sin(t*1.6+i)*.1;c.fillStyle=rgba(D?"#fff6dc":i%2?"#5fd0ff":"#7dffc0",.26);c.beginPath();c.ellipse(x,y,r*k,r*k*.8,.3,0,TAU);c.fill();c.strokeStyle=rgba(D?"#8a5c18":"#d8fff6",.3);c.lineWidth=1;c.stroke()});
  c.restore();if(this.lampo>0){c.fillStyle="rgba(255,255,255,.3)";c.fill(p)}
  // fauci: un pozzo rotondo con cerchi di denti, visibile solo quando ruggisce
  const ap=clamp(this.urlo*1.6,0,1);if(ap>0||mo){const r=mo?17:32*ap+Math.sin(t*50)*1.5;c.fillStyle="#08020c";c.beginPath();c.ellipse(-16,22,r,r*.9,0,0,TAU);c.fill();c.strokeStyle=col;c.lineWidth=2;c.stroke();c.fillStyle=D?"#fff3cf":"#d9efe6";for(let k=0;k<2;k++)for(let i=0;i<14-k*4;i++){const a=i/(14-k*4)*TAU+t*(k?-.8:.5),q=r*(k?.62:.96),l=r*(k?.2:.28);c.beginPath();c.moveTo(-16+Math.cos(a-.12)*q,22+Math.sin(a-.12)*q*.9);c.lineTo(-16+Math.cos(a)*(q-l),22+Math.sin(a)*(q-l)*.9);c.lineTo(-16+Math.cos(a+.12)*q,22+Math.sin(a+.12)*q*.9);c.fill()}}
  // l'unico occhio scoperto: palpebra pesante, pupilla a fessura orizzontale
  const a=Math.atan2(g.p.y-this.y+40,g.p.x-this.x),lx=Math.cos(a),ly=Math.sin(a),X=-46,Y=-54,chiuso=mo,cieco=D&&!ira;
  const battito=(t%5.1)<.16?.1:1,h=chiuso?0:(ira?25:cieco?12:16)*battito;
  c.fillStyle=D?"#7a551c":"#062434";c.beginPath();c.ellipse(X,Y,41,33,-.08,0,TAU);c.fill();c.strokeStyle=rgba(col,.55);c.lineWidth=1.5;c.stroke();
  if(h>1){alone(c,X,Y,58,D?"#ffffff":ira?C.fuoco:"#8effd0",.45);const o=new Path2D();o.moveTo(X-35,Y+2);o.quadraticCurveTo(X,Y-h*1.75,X+35,Y-2);o.quadraticCurveTo(X,Y+h*1.75,X-35,Y+2);const og=c.createRadialGradient(X+lx*7,Y+ly*4,2,X,Y,34);if(D){og.addColorStop(0,"#ffffff");og.addColorStop(1,"#f3cf7a")}else{og.addColorStop(0,ira?"#ffe08a":"#e6ffc9");og.addColorStop(.5,ira?"#ff8a3c":"#8fd46a");og.addColorStop(1,ira?"#7a1420":"#14503f")}c.fillStyle=og;c.fill(o);
   c.save();c.clip(o);c.strokeStyle=rgba(D?"#a06a1c":"#5a0f1c",.5);c.lineWidth=1;c.beginPath();for(let i=0;i<14;i++){const q=i/14*TAU+.2;c.moveTo(X+Math.cos(q)*34,Y+Math.sin(q)*24);c.quadraticCurveTo(X+Math.cos(q+.16)*24,Y+Math.sin(q+.16)*17,X+Math.cos(q)*18,Y+Math.sin(q)*12)}c.stroke();
   if(cieco){c.fillStyle="#ffffff";c.fillRect(X-40,Y-30,80,60)} // forma perfetta a riposo: solo luce, senza pupilla
   else{c.fillStyle="#020306";c.beginPath();c.ellipse(X+lx*10,Y+ly*6,ira?13:17,ira?7:4,0,0,TAU);c.fill()}c.fillStyle="rgba(255,255,255,.75)";c.beginPath();c.arc(X+lx*10-9,Y+ly*6-6,2.2,0,TAU);c.fill();c.restore();c.strokeStyle=col;c.lineWidth=2.2;c.stroke(o)}
  else{c.strokeStyle=D?"#3a2206":"#010a12";c.lineWidth=4;c.stroke(via(`M${X-34} ${Y}Q${X} ${Y+13} ${X+34} ${Y-3}`))}
  c.strokeStyle=rgba(col,.5);c.lineWidth=1.6;c.stroke(via("M-88-74C-74-94-34-98-10-82M-82-86C-66-102-36-106-14-94M-82-30C-64-18-34-18-14-28"));
  if(!this.ban)this.benda(c,D);else{ // sotto la benda caduta c'è solo il vuoto
   c.fillStyle="#010208";c.beginPath();c.ellipse(40,-58,25,21,.08,0,TAU);c.fill();c.strokeStyle=rgba(col,.7);c.lineWidth=1.8;c.stroke();for(let i=0;i<7;i++){c.fillStyle=["#fff","#9fe8ff","#ffb3dc"][i%3];c.fillRect(26+i*31%28,-70+i*17%24,1.8,1.8)}}
  // cortina di tentacoli sotto l'occhio
  for(let k=0;k<11;k++){const i=[0,10,1,9,2,8,3,7,4,6,5][k],u=i/10,x=lerp(-86,76,u),y=-6+Math.sin(u*PI)*28,ap2=this.urlo>0?(i-5)*.13:0,pr=this.espr==="prega"&&(i===4||i===6);
   curva(buf,x,y,PI/2-(i-5)*(D?.05:.085)-ap2,(80+Math.sin(u*PI)*62)*(ira?1.1:1),12,12.5,3.5,D?.16:.3,4,t*(ira?4.5:1.9)+i*(D?0:1.1),pr?(i===4?-.8:.8):(D?(i-5)*-.1:Math.sin(t*1.1+i)*.7));
   tentacolo(c,buf,{col:k%2?col:mix(col,D?"#ffffff":"#4aa0ff",.4),f:D?"#9a7634":k%2?"#0f4d56":"#103f63",w:1.7,ven:i<5?1:-1,luce:D?.2:0,lc:"#ffffff"})}}
 // benda da pirata su un occhio solo, con il laccio che gira attorno alla sfera
 benda(c,D,libera){const w="#0a0a12",o=D?"#d8b56a":"#b9c4d6";
  if(!libera){c.strokeStyle=w;c.lineWidth=8;const l=via("M-88-124C-50-116-8-98 20-76M62-48C84-38 98-26 107-12");c.stroke(l);c.strokeStyle=rgba(o,.75);c.lineWidth=1.2;c.stroke(via("M-86-128C-48-120-6-102 23-80M-90-120C-52-112-11-94 16-71M64-52C86-42 100-31 109-17M60-43C81-34 95-22 104-8"))}
  const p=via("M8-82C28-92 58-88 72-72C78-52 66-28 42-24C20-26 4-52 8-82Z"),g=c.createLinearGradient(8,-90,66,-26);g.addColorStop(0,"#34364a");g.addColorStop(.5,"#13141f");g.addColorStop(1,"#050509");neon(c,p,o,1.9,g);
  c.strokeStyle=rgba(o,.6);c.lineWidth=1.2;c.setLineDash([4,4]);c.stroke(via("M14-78C31-86 54-82 66-69C71-53 60-33 42-30C25-32 11-54 14-78Z"));c.setLineDash([]);c.strokeStyle=rgba("#ffffff",.25);c.lineWidth=2.5;c.stroke(via("M20-72C28-78 38-78 46-76"))}
}
const TB=[];
