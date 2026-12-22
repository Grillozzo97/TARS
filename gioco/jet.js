// Modalità jetpack: gravità, un solo comando (tenere premuto per salire) e
// un corridoio di stazione spaziale da percorrere il più lontano possibile.
// Il percorso è diviso in tratti (barriere, squali razzo, raggi) mai sovrapposti,
// e ogni tratto lascia sempre un passaggio più largo di BOTO.
import {PI,TAU,C,clamp,lerp,rnd,rgba,alone,ariete,neon,via} from "./arte.js";
import {Infinito,cristallo,scudo,bolla} from "./infinito.js";
import {dseg} from "./nemici.js";
import {suona} from "./audio.js";

export const SU=52,GIU=488,X=190,LATO=124;
const ALTO=SU+38,BASSO=GIU-40,PM=30; // PM: unità per metro
const CALDO="#ff5a7a",FASCE=5,FH=(GIU-SU)/FASCE;
export class Jet extends Infinito{
 constructor(casa){super(casa);Object.assign(this,{VW:960,v:330,p:{x:X,y:BASSO,vy:0,spinta:0,a:0,ko:0},barre:[],gemme:[],scudi:[],squali:[],raggi:[],tratto:"barre",resto:5,manca:520,att:0,prossScudo:380,scorsa:0,giro:0})}
 aiuto(){return this.casa.tocco?["Tieni premuto lo schermo per salire","Lascia per scendere"]:["Tieni premuto SPAZIO, freccia su o il mouse per salire","Lascia per scendere"]}
 get dura(){return clamp(this.dist/2200,0,1)}
 passo(dt,tasti){this.comune(dt);const p=this.p,su=!this.finito&&(tasti.spara||tasti.su);
  // gravità contro spinta
  p.spinta=lerp(p.spinta,su?1:0,1-Math.exp(-dt*14));p.vy=clamp(p.vy+(su?-2050:1650)*dt,-540,620);p.y+=p.vy*dt;
  if(p.y>=BASSO){if(this.finito&&p.vy>150){p.vy*=-.42;suona("segno")}else p.vy=0;p.y=BASSO}if(p.y<ALTO){p.y=ALTO;p.vy=Math.max(0,p.vy)}
  this.v=this.finito?this.v*Math.exp(-dt*1.9):330+340*(1-Math.exp(-this.dist/1700));
  const dx=this.v*dt;this.scorsa+=dx;if(!this.finito)this.dist+=dx/PM;else p.a+=dt*this.v*.02;
  if(su&&!this.casa.fermo&&Math.random()<dt*60)this.fx.add({k:"n",x:p.x-4+rnd(-5,5),y:p.y+36,vx:-this.v*.5,vy:rnd(160,300),d:rnd(.2,.4),r:rnd(5,10),a:rnd(0,6),col:Math.random()<.5?C.fuoco:C.sole});
  this.genera(dt,dx);
  const via=(l,f)=>{for(const o of l){o.x-=dx;f&&f(o)}return l.filter(o=>o.x>-260&&!o.via)};
  this.barre=via(this.barre,b=>{b.a+=b.va*dt;if(this.toccaBarra(b))this.preso()});
  this.gemme=via(this.gemme,q=>{if(!this.finito&&Math.abs(q.x-p.x)<34&&Math.abs(q.y-p.y)<44){q.via=true;this.prendi(q.x,q.y)}});
  this.scudi=via(this.scudi,q=>{q.y+=Math.sin(this.t*3)*.5;if(!this.finito&&Math.hypot(q.x-p.x,q.y-p.y)<48){q.via=true;this.prendiScudo(q.x,q.y)}});
  // squali: 0-.9 s segue BOTO sul bordo, .9-1.3 s fermo e acceso, poi parte
  for(const s of this.squali){s.t+=dt;if(s.t<0)continue;
   if(s.t<.9){if(s.segue)s.y=lerp(s.y,clamp(p.y,ALTO,BASSO),1-Math.exp(-dt*5))}else if(s.t<1.3){if(!s.ok){s.ok=true;suona("carica")}}
   else{if(!s.via1){s.via1=true;suona("scatto")}s.x-=(this.v+520)*dt;if(Math.abs(s.x-p.x)<46+10&&Math.abs(s.y-p.y)<16+22)this.preso();if(s.x<-120)s.via=true}}
  this.squali=this.squali.filter(s=>!s.via);
  // raggi: 1.25 s di carica, .7 s accesi
  for(const r of this.raggi){r.t+=dt;if(r.t>1.25&&!r.on){r.on=true;if(r.primo)suona("raggio")}if(r.t>1.25&&r.t<1.95&&Math.abs(r.y-p.y)<13+22)this.preso();if(r.t>2.3)r.via=true}
  this.raggi=this.raggi.filter(r=>!r.via)}
 toccaBarra(b){const l=b.l/2,cx=Math.cos(b.a)*l,cy=Math.sin(b.a)*l,p=this.p;for(const q of[-15,0,15])if(dseg(p.x,p.y+q,b.x-cx,b.y-cy,b.x+cx,b.y+cy)<18)return true;return false}
 preso(){const p=this.p;if(this.colpo(p.x,p.y)){p.vy=-260;this.avviso("ACCIDENTI!",C.rosso)}}

 // ------------------------------------------------------------ percorso
 genera(dt,dx){if(this.finito)return;const d=this.dura,B=this.VW+130;
  if(this.tratto==="barre"){this.manca-=dx;if(this.manca<=0){if(this.resto--<=0){this.cambia();return}this.manca=this.figura(B,d)+this.v*lerp(1.15,.86,d)}}
  else{this.att-=dt;if(this.att<=0){
    if(this.resto--<=0){this.tratto="barre";this.resto=Math.round(lerp(5,8,d));this.manca=60;return}
    if(this.tratto==="squali")this.att=this.branco(d);else this.att=this.griglia(d)}}
  if(this.dist>this.prossScudo&&!this.scudo&&this.tratto==="barre"){this.prossScudo=this.dist+rnd(550,900);this.scudi.push({x:B+this.v*.5,y:rnd(170,370)})}}
 // si passa al tratto dopo solo quando le barriere sono uscite di scena
 cambia(){this.giro++;this.tratto=this.giro%2?"squali":"raggi";this.att=(this.VW+200)/this.v*.8;this.resto=this.tratto==="squali"?Math.round(lerp(4,7,this.dura)):Math.round(lerp(3,5,this.dura));this.avviso(this.tratto==="squali"?"SQUALI RAZZO":"RAGGI",CALDO)}
 // aggiunge una figura e ne restituisce la larghezza
 figura(x,d){const b=(x,y,l,a,va=0)=>this.barre.push({x,y,l,a,va,s:rnd(0,9)}),n=this.dist<120?0:Math.random()*(this.dist<400?4:7)|0,V=PI/2;
  if(n===0){const alto=Math.random()<.5,l=rnd(150,210);b(x,alto?SU+l/2:GIU-l/2,l,V);this.fila(x-90,alto?GIU-90:SU+90,5);return 40}
  if(n===1){const g=lerp(185,150,d),y=rnd(SU+60+g/2,GIU-60-g/2),a=y-g/2-SU,q=GIU-y-g/2;b(x,SU+a/2,a,V);b(x,GIU-q/2,q,V);this.fila(x-70,y,4);return 40}
  if(n===2){const y=rnd(170,370),s=Math.random()<.5?1:-1;b(x+70,y,200,s*.8);this.fila(x-20,y+(y<270?150:-150),5);return 150}
  if(n===3){const y=Math.random()<.5?rnd(150,200):rnd(340,390);b(x+120,y,rnd(220,320),0);this.onda(x,y<270?390:150,8);return 240}
  if(n===4){b(x+100,270,200,rnd(0,PI),(Math.random()<.5?-1:1)*rnd(1.1,1.8));return 210}
  if(n===5){const g=lerp(180,150,d),y1=rnd(180,250),y2=540-y1,w=this.v*.62+60;for(const[k,y]of[[0,y1],[w,y2]]){const a=y-g/2-SU,q=GIU-y-g/2;if(a>30)b(x+k,SU+a/2,a,V);if(q>30)b(x+k,GIU-q/2,q,V)}this.fila(x+w*.5-40,270,3);return w+40}
  b(x+130,195,260,0);b(x+130,345,260,0);this.fila(x+60,[122,270,418][Math.random()*3|0],6);return 260}
 fila(x,y,n){for(let i=0;i<n;i++)this.gemme.push({x:x+i*36,y})}
 onda(x,y,n){for(let i=0;i<n;i++)this.gemme.push({x:x+i*34,y:y+Math.sin(i*.8)*34})}
 // squali in branco: il primo segue BOTO, gli altri partono da quote lontane
 branco(d){const n=1+(Math.random()<.35+d*.6?1:0)+(d>.5&&Math.random()<d*.6?1:0),y0=this.p.y;for(let i=0;i<n;i++)this.squali.push({x:this.VW-54,y:i?SU+60+((y0-SU-60+i*rnd(135,165))%(GIU-SU-120)):y0,segue:!i,t:-i*.28,f:rnd(0,9)});
  if(Math.random()<.6)this.onda(this.VW+80,rnd(150,390),7);return lerp(1.75,1.2,d)+n*.2}
 // fasce orizzontali: ne resta sempre almeno una libera, vicina a quella di prima
 griglia(d){const v=clamp((this.fv===undefined?2:this.fv)+(Math.random()<.5?-1:1)*(1+(Math.random()<.4?1:0)),0,4),largo=d<.5?1:0,q=v+(v>2?-1:1);this.fv=v;let primo=true;for(let i=0;i<FASCE;i++)if(i!==v&&!(largo&&i===q)){this.raggi.push({y:SU+FH*(i+.5),t:0,primo});primo=false}suona("carica");this.fila(this.VW+this.v*.9,SU+FH*(v+.5),6);return 2.35}

 // ------------------------------------------------------------ disegno
 // c è già in unità di gioco (altezza 540); k = fattore verso i pixel
 disegna(c,sotto){const W=this.VW,t=this.t,ZONE=[C.n1,C.n2,"#ff9a5a",C.mare],z=ZONE[Math.floor(this.dist/500)%4];
  // corridoio: pilastri lontani, soffitto e pavimento a pannelli
  c.strokeStyle=rgba(z,.16);c.lineWidth=10;c.beginPath();for(let x=-((this.scorsa*.35)%260);x<W+40;x+=260){c.moveTo(x,SU);c.lineTo(x+36,GIU)}c.stroke();c.strokeStyle=rgba(z,.3);c.lineWidth=1.2;c.beginPath();for(let x=-((this.scorsa*.35)%260);x<W+40;x+=260){c.moveTo(x-6,SU);c.lineTo(x+30,GIU);c.moveTo(x+6,SU);c.lineTo(x+42,GIU)}c.stroke();
  for(const[y,h,s]of[[SU,-SU-sotto,-1],[GIU,540-GIU+sotto,1]]){c.fillStyle="#080f20";c.fillRect(0,y,W,h);c.fillStyle=rgba(z,.1);c.fillRect(0,y,W,s*9);c.strokeStyle=rgba(z,.25);c.lineWidth=7;c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke();c.strokeStyle=z;c.lineWidth=2;c.stroke();
   c.strokeStyle=rgba(z,.35);c.lineWidth=1.4;c.beginPath();for(let x=-(this.scorsa%120);x<W+60;x+=120){c.moveTo(x,y+s*9);c.lineTo(x-s*22,y+h);}c.moveTo(0,y+s*9);c.lineTo(W,y+s*9);c.stroke();
   c.fillStyle=rgba(z,.7);for(let x=60-(this.scorsa%120);x<W;x+=120)c.fillRect(x-14,y+s*20-1.5,28,3)}
  // segno del record da superare
  if(this.rec){const x=this.p.x+(this.rec-this.dist)*PM;if(x>-60&&x<W+60){c.strokeStyle=rgba(C.oro,.8);c.lineWidth=2;c.setLineDash([10,8]);c.beginPath();c.moveTo(x,SU);c.lineTo(x,GIU);c.stroke();c.setLineDash([]);c.font="700 13px Orbitron,system-ui,sans-serif";c.textAlign="center";c.fillStyle=C.oro;c.fillText("RECORD",x,SU+22)}}
  for(const q of this.gemme)if(q.x<W+20)cristallo(c,q.x,q.y,1,t+q.x*.004);for(const q of this.scudi)scudo(c,q.x,q.y,1.1,t);
  for(const b of this.barre)if(b.x<W+200)this.barra(c,b);
  for(const r of this.raggi)this.raggio(c,r);
  this.boto(c);for(const s of this.squali)this.squalo(c,s);
  this.fx.disegna(c)}
 boto(c){const p=this.p,t=this.t,ko=this.finito>0;if(p.spinta>.05&&!ko){const l=(30+Math.sin(t*50)*7)*p.spinta;alone(c,p.x-4,p.y+44,46*p.spinta,C.fuoco,.8);c.fillStyle=rgba(C.fuoco,.85);c.beginPath();c.moveTo(p.x-14,p.y+30);c.quadraticCurveTo(p.x-6-l*.3,p.y+36+l*1.3,p.x-4,p.y+38+l*1.5);c.quadraticCurveTo(p.x+6,p.y+36+l,p.x+7,p.y+30);c.fill();c.fillStyle="#fff3cf";c.beginPath();c.moveTo(p.x-8,p.y+30);c.lineTo(p.x-4,p.y+32+l*.8);c.lineTo(p.x+2,p.y+30);c.fill()}
  c.fillStyle="rgba(0,0,0,.35)";c.beginPath();c.ellipse(p.x,GIU+4,30-(BASSO-p.y)*.03,4,0,0,TAU);c.fill();alone(c,p.x,p.y,60,C.n1,.2);
  const a=this.inv>0&&Math.sin(t*38)>.35?.35:1;this.casa.boto(p.x,p.y,LATO,{gioco:true,yaw:ko?p.a:.92,rot:ko?p.a*.7:clamp(p.vy/620,-1,1)*.16+.1,sq:1-p.spinta*.05,a,espr:ko?"ko":p.y<ALTO+4||p.vy>420?"wow":this.tratto!=="barre"?"grinta":"",mira:ko?0:.35,sguardo:[.5,clamp(p.vy/500,-1,1)*.7]});
  if(this.scudo)bolla(c,p.x,p.y,52,t)}
 barra(c,b){const l=b.l/2,ux=Math.cos(b.a),uy=Math.sin(b.a);c.save();c.translate(b.x,b.y);alone(c,0,0,l*1.1,CALDO,.3);
  for(let k=0;k<2;k++){c.beginPath();const n=Math.max(5,b.l/22|0);for(let i=0;i<=n;i++){const u=(i/n*2-1)*(l-10),j=i&&i<n?Math.sin(this.t*31+i*7.3+b.s+k*2.4)*7:0;c.lineTo(ux*u-uy*j,uy*u+ux*j)}if(!k){c.strokeStyle=rgba(CALDO,.3);c.lineWidth=13;c.stroke()}c.strokeStyle=k?"#ffe3b0":CALDO;c.lineWidth=k?1.6:3.2;c.stroke()}
  for(const s of[-1,1]){c.save();c.translate(ux*l*s,uy*l*s);c.rotate(b.a);alone(c,0,0,26,CALDO,.8);neon(c,NODO,"#ffb3a0",2,"#2a0d1c");c.fillStyle="#fff";c.beginPath();c.arc(0,0,3,0,TAU);c.fill();c.restore()}c.restore()}
 raggio(c,r){const W=this.VW,k=clamp(r.t/1.25,0,1),on=r.t>1.25&&r.t<1.95,e=clamp(r.t/.3,0,1)*clamp((2.3-r.t)/.25,0,1);
  if(on){const h=13+Math.sin(this.t*60)*2,g=c.createLinearGradient(0,r.y-h*1.6,0,r.y+h*1.6);g.addColorStop(0,rgba(CALDO,0));g.addColorStop(.3,CALDO);g.addColorStop(.5,"#fff");g.addColorStop(.7,CALDO);g.addColorStop(1,rgba(CALDO,0));c.fillStyle=g;c.fillRect(0,r.y-h*1.6,W,h*3.2)}
  else if(r.t<=1.25){c.fillStyle=rgba(CALDO,.06+k*.14);c.fillRect(0,r.y-13*k,W,26*k);c.strokeStyle=rgba(CALDO,.35+.5*k);c.lineWidth=1.6;c.setLineDash([14,10]);c.lineDashOffset=-this.t*140;c.beginPath();c.moveTo(0,r.y);c.lineTo(W,r.y);c.stroke();c.setLineDash([])}
  for(const s of[0,1]){c.save();c.translate(s?W:0,r.y);c.scale(s?-1:1,1);c.translate(-40+40*e,0);alone(c,24,0,20+k*24,CALDO,k);neon(c,CANN,"#ffb3a0",2,"#2a0d1c");c.restore()}}
 squalo(c,s){if(s.t<0)return;if(s.t<1.3){const k=clamp(s.t/1.3,0,1),fisso=s.t>.9,a=fisso?.6+.4*Math.sin(this.t*50):.7;if(fisso){c.fillStyle=rgba(C.fuoco,.16);c.fillRect(0,s.y-17,s.x,34)}c.save();c.translate(this.VW-40,s.y);const z=.9+k*.35;c.scale(z,z);alone(c,0,0,34,C.fuoco,a);neon(c,SEGNO,fisso?"#ffffff":C.fuoco,2.4,fisso?"#c22b2b":"#3a1208");c.fillStyle="#fff";c.fillRect(-1.700,-7,3.400,9);c.fillRect(-1.700,5,3.400,3.400);c.restore()}
  else{c.save();c.translate(s.x,s.y);c.scale(.85,.85);ariete(c,{corsa:true,ira:0,t:this.t},-1,0);c.restore()}}
}
const NODO=via("M-11-6L0-12L11-6V6L0 12L-11 6Z"),CANN=via("M-6-15H14L26-8V8L14 15H-6Z"),SEGNO=via("M0-20L19 13H-19Z");
