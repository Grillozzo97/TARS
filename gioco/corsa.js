// Modalità corsa: tre corsie in prospettiva, visuale alle spalle di BOTO.
// Si cambia corsia, si salta e si scivola. Il percorso nasce attorno a una
// corsia "sicura" che si sposta al massimo di uno per volta, quindi esiste sempre
// un modo di passare.
import {PI,TAU,C,clamp,lerp,rnd,rgba,mix,alone} from "./arte.js";
import {Infinito,cristallo,scudo,bolla} from "./infinito.js";
import {suona} from "./audio.js";

const LC=2.2,LONT=92,G=27,SALTO=8.9,SCIV=.62; // larghezza corsia, orizzonte, gravità, salto, durata scivolata
export class Corsa extends Infinito{
 constructor(casa){super(casa);Object.assign(this,{p:{c:1,da:1,x:0,y:0,vy:0,sciv:0,sbanda:0,inc:0,a:0,sq:1},v:15,cose:[],z:34,sic:1,tr:0,curva:0,prossScudo:260,fila_:0})}
 aiuto(){return this.casa.tocco?["Scorri a destra o sinistra per cambiare corsia","Su per saltare, giù per scivolare"]:["Frecce sinistra e destra: cambi corsia","Su: salti. Giù: scivoli"]}
 // prospettiva: x laterale, y altezza, z distanza da BOTO
 misura(W,H){this.W=W;this.H=H;const k0=this.k0=Math.min(W*.92,H*.98)/(LC*3),vert=H>W;this.or=H*(vert?.34:.3);this.hc=(H*(vert?.8:.87)-this.or)/k0;this.zc=Math.max(4.6,this.hc*.95)}
 px(x,y,z){const k=this.k0*this.zc/(z+this.zc),q=z>0?z*z*.0055*k:0;return [this.W/2+(x-this.p.x*.55)*k+this.curva*q,this.or+(this.hc-y)*k+q*.35,k]}
 // posizione iniziale di BOTO, per l'arrivo dal menu
 posto(){const l=this.k0*3.3,[x,y]=this.px(0,0,0);return {x,y:y-l*.31,l}}
 premi(k){const p=this.p;if(this.finito)return;
  if(k==="sx"||k==="dx"){const n=p.c+(k==="dx"?1:-1);if(n<0||n>2){p.inc=(k==="dx"?1:-1)*.25;return}p.da=p.c;p.c=n;suona("fruscio")}
  else if(k==="su"||k==="spara"){if(p.y<=.02){p.vy=SALTO;p.y=.03;p.sciv=0;p.sq=.86;suona("salto")}else p.vuole=.18}
  else if(k==="giu"){if(p.y>.02){p.vy=-15;p.poi=true}else this.scivola()}}
 scivola(){this.p.sciv=SCIV;suona("scivola")}
 passo(dt){this.comune(dt);const p=this.p,fine=this.finito>0;
  this.v=fine?this.v*Math.exp(-dt*4):15+18*(1-Math.exp(-this.dist/900));const d0=this.dist;if(!fine)this.dist+=this.v*dt;
  this.curva=Math.sin(this.dist*.0052)*1.1+Math.sin(this.dist*.0021+1)*.7;
  // BOTO
  const X=(p.c-1)*LC,vx=(X-p.x);const passoX=LC/.15*dt;p.x+=clamp(vx,-passoX,passoX);p.inc=lerp(p.inc,clamp(vx*.28,-.34,.34),1-Math.exp(-dt*16));p.sbanda=Math.max(0,p.sbanda-dt);p.vuole=Math.max(0,(p.vuole||0)-dt);
  if(p.y>0||p.vy>0){p.vy-=G*dt;p.y+=p.vy*dt;if(p.y<=0){p.y=0;p.vy=0;p.sq=1.14;if(p.poi){p.poi=false;this.scivola()}else if(p.vuole&&!fine)this.premi("su")}}
  p.sciv=Math.max(0,p.sciv-dt);p.sq=lerp(p.sq,p.sciv>0?1.42:1,1-Math.exp(-dt*(p.sciv>0?26:11)));if(fine)p.a+=dt*8*Math.exp(-this.finito*1.6);
  if(!fine)while(this.z<this.dist+LONT+30)this.genera();
  const mio=this.dist;for(const o of this.cose){const z=o.z-mio,dx=Math.abs(o.c*LC-LC-p.x);
   if(o.k==="g"){if(!fine&&z<.9&&z>-1&&dx<1&&Math.abs(o.y-p.y-.8)<1.15){o.via=true;const q=this.px(p.x,p.y+.9,0);this.prendi(q[0],q[1])}}
   else if(o.k==="s"){if(!fine&&z<.9&&z>-1&&dx<1.1&&p.y<1.8){o.via=true;const q=this.px(p.x,p.y+.9,0);this.prendiScudo(q[0],q[1])}}
   else if(o.k==="t"){if(!fine&&z<.45&&z+o.l>-.3&&dx<1.32){
     // di lato: si rimbalza nella corsia di prima; due botte ravvicinate chiudono la corsa
     if(o.z-d0<.2&&p.da!==p.c&&dx>.5){const c=p.c;p.c=p.da;p.da=c;p.inc*=-1;this.scossa(6);suona("segno");if(p.sbanda>0)this.preso(o);else{p.sbanda=3.5;p.da=p.c;this.fx.scintille(...this.px(p.x+(o.c*LC-LC-p.x)*.6,1,0).slice(0,2),12,C.fuoco,240)}}
     else if(dx<1.05)this.preso(o)}}
   else if(!fine&&z<.4&&z>-.35&&dx<1.2){if(o.k==="b"?p.y<.62:p.sciv<=0&&!(p.sq>1.2))this.preso(o)}
   if(z+(o.l||0)<-this.zc)o.via=true}
  this.cose=this.cose.filter(o=>!o.via);
  if(p.sciv>0&&!this.casa.fermo&&Math.random()<dt*50){const q=this.px(p.x,0,0);this.fx.scintille(q[0]+rnd(-14,14),q[1],1,C.sole,160,-PI/2,1.6)}}
 // con lo scudo l'ostacolo va in pezzi
 preso(o){const q=this.px(this.p.x,this.p.y+.9,0);if(o&&this.scudo)o.via=true;if(this.colpo(q[0],q[1])){this.p.vy=5;this.p.y=Math.max(this.p.y,.02);this.p.sciv=0;this.avviso("ACCIDENTI!",C.rosso)}}

 // ------------------------------------------------------------ percorso
 // Un blocco alla volta, lungo circa un secondo. Nel primo 42% ci si può spostare
 // dalla corsia sicura di prima a quella nuova: lì entrambe sono sgombre.
 genera(){const d=clamp(this.dist/1600,0,1),v=15+18*(1-Math.exp(-this.z/900)),L=v*lerp(1.25,.92,d),z=this.z,prima=this.sic;
  const mosse=[prima-1,prima+1].filter(c=>c>=0&&c<3);this.sic=Math.random()<.68?mosse[Math.random()*mosse.length|0]:prima;const s=this.sic,add=o=>this.cose.push(o);
  for(let c=0;c<3;c++){if(c===s)continue;const libera=c===prima;
   if(Math.random()<.24-d*.16){if(!libera&&Math.random()<.5)add({k:"a",c,z:z+L*.6});continue}
   if(libera)add({k:Math.random()<.55?"t":Math.random()<.5?"a":"b",c,z:z+L*.45,l:L*.5,f:Math.random()*4|0});
   else add({k:"t",c,z:z+L*.02,l:L*(Math.random()<.5?.92:.55),f:Math.random()*4|0})}
  // sulla corsia sicura: cristalli e, spesso, qualcosa da saltare o da passare sotto
  const o=Math.random(),q=z+L*.72;
  if(this.z>60&&o<.34+d*.12){add({k:"b",c:s,z:q});for(let i=-2;i<=2;i++)add({k:"g",c:s,z:q+i*v*.11,y:2.05-i*i*.27})}
  else if(this.z>60&&o<.62+d*.2){add({k:"a",c:s,z:q});for(let i=-2;i<=2;i++)add({k:"g",c:s,z:q+i*1.5,y:.45})}
  else if(z>this.prossScudo){this.prossScudo=z+rnd(420,700);add({k:"s",c:s,z:q})}
  else for(let i=0;i<5;i++)add({k:"g",c:s,z:z+L*.5+i*1.7,y:.8});
  this.z+=L}

 // ------------------------------------------------------------ disegno (in pixel dello schermo)
 disegna(c){const W=this.W,H=this.H,t=this.t,z0=1.1-this.zc,ZONE=[C.n1,C.n2,"#ff9a5a",C.mare],Z=ZONE[Math.floor(this.dist/500)%4],Z2=mix(Z,"#ffffff",.3);
  const poli=(ps,f,s,w)=>{c.beginPath();ps.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}};
  this.poli=poli;const B=LC*1.5+.25,TZ=[z0,-1.5,0,2,5,9,14,21,30,42,58,75,LONT];
  // bagliore all'orizzonte e strada
  const o=this.px(0,0,LONT);alone(c,o[0],o[1],H*.42,Z,.5);
  const sx=TZ.map(z=>this.px(-B,0,z)),dx=TZ.map(z=>this.px(B,0,z)).reverse(),g=c.createLinearGradient(0,o[1],0,H);g.addColorStop(0,"#111b3a");g.addColorStop(1,"#070c1b");poli(sx.concat(dx),g);
  // spessore della strada, che galleggia nel vuoto
  poli(TZ.map(z=>this.px(-B,0,z)).concat(TZ.map(z=>this.px(-B,-.5,z)).reverse()),rgba(Z,.22));poli(TZ.map(z=>this.px(B,0,z)).concat(TZ.map(z=>this.px(B,-.5,z)).reverse()),rgba(Z,.22));
  const linea=(x,col,w)=>{c.beginPath();TZ.forEach((z,i)=>{const q=this.px(x,0,z);i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])});c.strokeStyle=col;c.lineWidth=w;c.stroke()};
  c.beginPath();for(let z=6-(this.dist%6);z<LONT;z+=6)if(z<48){const a=this.px(-B,0,z-6<z0?z0:z-6),b=this.px(B,0,z-6<z0?z0:z-6);c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1])}c.strokeStyle=rgba(Z,.2);c.lineWidth=1.4;c.stroke();
  linea(-LC/2,rgba(Z2,.35),1.6);linea(LC/2,rgba(Z2,.35),1.6);for(const s of[-B,B]){linea(s,rgba(Z,.25),8);linea(s,Z,2.4)}
  // oggetti dal più lontano al più vicino; pali e archi ai lati danno il ritmo
  const L=this.cose.filter(q=>q.z-this.dist<LONT).map(q=>({q,z:q.z-this.dist}));
  for(let z=14-(this.dist%14);z<LONT;z+=14){const n=Math.round((z+this.dist)/14);L.push({z,palo:n})}
  L.push({z:0,io:true});L.sort((a,b)=>b.z-a.z);
  if(this.rec&&!this.passato){const z=this.rec-this.dist;if(z>0&&z<LONT){const a=this.px(-B,.02,z),b=this.px(B,.02,z);c.strokeStyle=C.oro;c.lineWidth=Math.max(2,a[2]*.12);c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke()}}
  for(const e of L){if(e.io){this.boto(c);continue}if(e.palo!==undefined){if(e.z>z0+1)this.palo(c,e.z,e.palo,Z);continue}
   const f=clamp((LONT-e.z)/14,0,1);c.globalAlpha=f;const q=e.q,x=(q.c-1)*LC;
   if(q.k==="t")this.vagone(c,x,e.z,q,z0);else if(e.z>z0){if(q.k==="g"){if(e.z<-1.5)continue;const p=this.px(x,q.y,e.z);cristallo(c,p[0],p[1],p[2]*.026,t+q.z*.1)}else if(q.k==="s"){const p=this.px(x,1+Math.sin(t*3)*.12,e.z);scudo(c,p[0],p[1],p[2]*.036,t)}else if(q.k==="b")this.bassa(c,x,e.z);else this.arco(c,x,e.z)}c.globalAlpha=1}
  this.fx.disegna(c)}
 boto(c){const p=this.p,ko=this.finito>0,l=this.k0*3.3,b=this.px(p.x,0,0),q=this.px(p.x,p.y,0),k=this.k0,cor=Math.sin(this.t*13)*(p.y>0||p.sciv>0||ko?0:1);
  c.fillStyle="rgba(0,0,0,.45)";c.beginPath();c.ellipse(b[0],b[1],k*(.62-p.y*.12)*p.sq,k*.17,0,0,TAU);c.fill();alone(c,b[0],b[1],k*1.1,C.n1,.45);
  const y=q[1]-l*.31+(p.sq-1)*l*.24+cor*k*.05,a=this.inv>0&&Math.sin(this.t*38)>.35?.35:p.sbanda>0&&Math.sin(this.t*20)>.6?.6:1;
  this.casa.boto(q[0],y,l,{gioco:true,k:1,yaw:PI+(ko?p.a:-p.inc*1.6),rot:ko?Math.sin(p.a)*.6:p.inc+cor*.035,sq:p.sq,a,espr:ko?"ko":"grinta",mira:0});if(this.scudo)bolla(c,q[0],y,k*1.15,this.t)}
 palo(c,z,n,Z){const lato=LC*1.5+1,grande=n%4===0;if(grande){const a=this.px(-lato,0,z),b=this.px(-lato,5,z),d=this.px(lato,5,z),e=this.px(lato,0,z),k=a[2];c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(b[0]+k*.8,b[1]-k*.6);c.lineTo(d[0]-k*.8,d[1]-k*.6);c.lineTo(d[0],d[1]);c.lineTo(e[0],e[1]);c.strokeStyle=rgba(Z,.2);c.lineWidth=k*.34;c.stroke();c.strokeStyle=rgba(Z,.85);c.lineWidth=Math.max(1,k*.06);c.stroke();return}
  for(const s of[-1,1]){const a=this.px(s*lato,-.4,z),b=this.px(s*lato,1.7,z),k=a[2];c.strokeStyle=rgba(Z,.7);c.lineWidth=Math.max(1,k*.07);c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke();alone(c,b[0],b[1],k*.55,Z,.8);c.fillStyle="#fff";c.fillRect(b[0]-k*.05,b[1]-k*.05,k*.1,k*.1)}}
 // vagone merci: muso con fanali rossi, fianchi e tetto a pannelli
 vagone(c,x,z,o,z0){const w=.95,h=2.5,a=Math.max(z,z0),b=z+o.l;if(b<=z0+.2)return;const P=this.poli,col=["#8f7bff","#4fb8ff","#ff7ab8","#5fe0b0"][o.f],n=Math.max(1,Math.ceil((b-a)/6)),zz=[];for(let i=0;i<=n;i++)zz.push(lerp(a,b,i/n));
  const lato=(X,Y)=>zz.map(q=>this.px(X,Y,q)),lw=Math.max(1,this.px(0,0,Math.max(0,z))[2]*.035);
  const cam=this.p.x*.55,s=x>cam?-w:w; // il fianco che si vede
  if(Math.abs(x-cam)>w*.6||this.curva)P(lato(x+s,0).concat(lato(x+s,h).reverse()),mix("#0a1024",col,.2),rgba(col,.7),lw);
  P(lato(x-w,h).concat(lato(x+w,h).reverse()),mix("#0c142c",col,.32),col,lw);
  c.beginPath();for(let i=1;i<n;i++){const q=this.px(x-w,h,zz[i]),r=this.px(x+w,h,zz[i]);c.moveTo(q[0],q[1]);c.lineTo(r[0],r[1])}c.strokeStyle=rgba(col,.5);c.lineWidth=lw;c.stroke();
  if(z<z0+.4)return;const m=this.px(x,0,z),k=m[2],X=q=>m[0]+q*k,Y=q=>m[1]-q*k;const g=c.createLinearGradient(0,Y(h),0,Y(0));g.addColorStop(0,mix("#141c3a",col,.35));g.addColorStop(1,"#0a0f20");
  P([[X(-w),Y(0)],[X(-w),Y(h-.25)],[X(-w+.25),Y(h)],[X(w-.25),Y(h)],[X(w),Y(h-.25)],[X(w),Y(0)]],g,col,Math.max(1.2,k*.05));
  c.fillStyle="#04070f";c.fillRect(X(-.7),Y(2.15),k*1.4,k*.62);c.strokeStyle=rgba(col,.6);c.lineWidth=Math.max(1,k*.025);c.strokeRect(X(-.7),Y(2.15),k*1.4,k*.62);
  c.beginPath();for(const y of[1.25,.95,.65]){c.moveTo(X(-.45),Y(y));c.lineTo(X(.45),Y(y))}c.stroke();
  for(const q of[-.68,.68]){alone(c,X(q),Y(.45),k*.5,C.rosso,.9);c.fillStyle="#ffd9d0";c.beginPath();c.arc(X(q),Y(.45),k*.1,0,TAU);c.fill()}}
 // da saltare: transenna gialla. Da passare sotto: portale magenta con frecce in giù
 bassa(c,x,z){const m=this.px(x,0,z),k=m[2],X=q=>m[0]+q*k,Y=q=>m[1]-q*k,P=this.poli;alone(c,m[0],Y(.4),k*1.3,C.sole,.4);P([[X(-.98),Y(.3)],[X(-.98),Y(.88)],[X(.98),Y(.88)],[X(.98),Y(.3)]],"#2c2206",C.sole,Math.max(1.4,k*.055));
  c.fillStyle=C.sole;for(let i=0;i<4;i++){const q=-.86+i*.46;c.beginPath();c.moveTo(X(q),Y(.36));c.lineTo(X(q+.2),Y(.36));c.lineTo(X(q+.36),Y(.82));c.lineTo(X(q+.16),Y(.82));c.fill()}
  c.strokeStyle=C.sole;c.lineWidth=Math.max(1.4,k*.07);c.beginPath();for(const q of[-.8,.8]){c.moveTo(X(q),Y(0));c.lineTo(X(q),Y(.3))}c.stroke()}
 arco(c,x,z){const m=this.px(x,0,z),k=m[2],X=q=>m[0]+q*k,Y=q=>m[1]-q*k,P=this.poli,col=C.rosa;alone(c,m[0],Y(1.9),k*1.5,col,.45);
  c.strokeStyle=col;c.lineWidth=Math.max(1.4,k*.08);c.beginPath();for(const q of[-1,1]){c.moveTo(X(q),Y(0));c.lineTo(X(q),Y(1.2))}c.stroke();P([[X(-1.05),Y(1.15)],[X(-1.05),Y(2.7)],[X(1.05),Y(2.7)],[X(1.05),Y(1.15)]],"#32102c",col,Math.max(1.4,k*.055));
  c.lineWidth=Math.max(1.5,k*.1);c.strokeStyle="#ffe3f6";c.beginPath();const s=Math.sin(this.t*8)*.06;for(const q of[-.55,0,.55]){c.moveTo(X(q-.18),Y(2.1+s));c.lineTo(X(q),Y(1.8+s));c.lineTo(X(q+.18),Y(2.1+s))}c.stroke()}
}
