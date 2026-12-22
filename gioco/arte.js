// Disegno del gioco di BOTO: tratto al neon, tentacoli, particelle, sfondo e
// personaggi. Tutto vettoriale su canvas 2D; gli aloni sfocati sono sprite
// preparati una volta sola, perché shadowBlur è troppo lento sui telefoni.
export const TAU=Math.PI*2,PI=Math.PI,
 clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k,rnd=(a,b)=>a+Math.random()*(b-a),
 liscio=p=>p*p*(3-2*p),fuori=p=>1-(1-p)**3,dentro=p=>p*p*p;

// colori: i primi due seguono la combinazione scelta nell'app
export const C={n1:"#3ff0ff",n2:"#a45bff",viola:"#b884ff",fuoco:"#ff7d4a",mare:"#3dffb4",sole:"#ffd23f",rosa:"#ff6fd8",acido:"#b4ff2b",abisso:"#2fe0a8",rosso:"#ff4560",oro:"#ffe29a",buio:"#060a18"};
export const Q={alone:true}; // qualità: si abbassa da sola se il telefono fatica
const memo=new Map();
export function rgba(h,a){const q=Math.round(clamp(a,0,1)*40),k=h+q;let v=memo.get(k);if(!v){const n=parseInt(h.slice(1),16);v=`rgba(${n>>16},${n>>8&255},${n&255},${q/40})`;memo.set(k,v)}return v}
export function mix(a,b,k){const x=parseInt(a.slice(1),16),y=parseInt(b.slice(1),16),f=s=>Math.round(lerp(x>>s&255,y>>s&255,k));return "#"+((1<<24)|(f(16)<<16)|(f(8)<<8)|f(0)).toString(16).slice(1)}

// un tratto al neon: riempimento scuro, due aloni larghi e la linea sottile
export function neon(c,p,col,w=2,fill){
 if(fill){c.fillStyle=fill;c.fill(p)}
 if(Q.alone){c.strokeStyle=rgba(col,.1);c.lineWidth=w*6;c.stroke(p);c.strokeStyle=rgba(col,.24);c.lineWidth=w*2.8;c.stroke(p)}
 c.strokeStyle=col;c.lineWidth=w;c.stroke(p)}
export const via=s=>new Path2D(s);
function ell(x,y,a,b,r=0,s=0,e=TAU){const p=new Path2D();p.ellipse(x,y,a,b,r,s,e);return p}

const aloni=new Map();
export function alone(c,x,y,r,col,a=1){
 let g=aloni.get(col);
 if(!g){g=document.createElement("canvas");g.width=g.height=64;const k=g.getContext("2d"),d=k.createRadialGradient(32,32,0,32,32,32);d.addColorStop(0,rgba(col,.9));d.addColorStop(.35,rgba(col,.35));d.addColorStop(1,rgba(col,0));k.fillStyle=d;k.fillRect(0,0,64,64);aloni.set(col,g)}
 const ga=c.globalAlpha,go=c.globalCompositeOperation;c.globalAlpha=ga*clamp(a,0,1);c.globalCompositeOperation="lighter";c.drawImage(g,x-r,y-r,r*2,r*2);c.globalAlpha=ga;c.globalCompositeOperation=go}

const fogli=new Map();
function foglio(k,w,h,f){let s=fogli.get(k);if(!s){s=document.createElement("canvas");s.width=w*2;s.height=h*2;const c=s.getContext("2d");c.scale(2,2);c.translate(w/2,h/2);c.lineCap=c.lineJoin="round";f(c);s.w=w;s.h=h;fogli.set(k,s)}return s}
export function svuota(){fogli.clear()}

// ---------------------------------------------------------------- tentacoli
// Una curva organica: l'angolo cambia lungo il tentacolo con un'onda e un
// arricciamento finale. Restituisce [x,y,raggio,...]
export function curva(b,x,y,ang,len,n,r0,r1,amp,freq,fase,ric=0){
 b.length=0;const s=len/n;
 for(let i=0;i<=n;i++){const u=i/n;b.push(x,y,lerp(r0,r1,Math.pow(u,.8)));
  const a=ang+ric*u*u+amp*Math.sin(fase-u*freq)*(.25+u*.75);x+=Math.cos(a)*s;y+=Math.sin(a)*s}
 return b}
const SX=[],SY=[],DX=[],DY=[];
// st: {col, f (riempimento), w, ven (0 niente, 1 o -1 lato delle ventose), luce (0..1), lc (colore luce)}
export function tentacolo(c,p,st){
 const n=p.length/3;
 for(let i=0;i<n;i++){const a=Math.max(0,i-1)*3,b=Math.min(n-1,i+1)*3;let dx=p[b]-p[a],dy=p[b+1]-p[a+1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;const j=i*3,r=p[j+2];
  SX[i]=p[j]+dy*r;SY[i]=p[j+1]-dx*r;DX[i]=p[j]-dy*r;DY[i]=p[j+1]+dx*r}
 const P=new Path2D();P.moveTo(SX[0],SY[0]);
 for(let i=1;i<n-1;i++)P.quadraticCurveTo(SX[i],SY[i],(SX[i]+SX[i+1])/2,(SY[i]+SY[i+1])/2);
 const e=(n-1)*3,q=e-3,ex=p[e]+(p[e]-p[q])*.35,ey=p[e+1]+(p[e+1]-p[q+1])*.35;
 P.quadraticCurveTo(SX[n-1],SY[n-1],ex,ey);P.quadraticCurveTo(DX[n-1],DY[n-1],(DX[n-1]+DX[n-2])/2,(DY[n-1]+DY[n-2])/2);
 for(let i=n-2;i>0;i--)P.quadraticCurveTo(DX[i],DY[i],(DX[i]+DX[i-1])/2,(DY[i]+DY[i-1])/2);
 P.lineTo(DX[0],DY[0]);
 neon(c,P,st.col,st.w||2,st.f);
 if(st.ven){const X=st.ven>0?DX:SX,Y=st.ven>0?DY:SY,ZX=st.ven>0?SX:DX,ZY=st.ven>0?SY:DY;
  // riflesso sul dorso
  c.strokeStyle=rgba(st.col,.35);c.lineWidth=1.2;c.beginPath();
  for(let i=1;i<n-2;i++){const x=lerp(p[i*3],ZX[i],.55),y=lerp(p[i*3+1],ZY[i],.55);i===1?c.moveTo(x,y):c.lineTo(x,y)}c.stroke();
  // ventose: due archi sul lato interno, più piccole verso la punta
  const lu=st.luce||0;c.lineWidth=1.4;
  for(let i=1;i<n-1;i++){const j=i*3,r=p[j+2];if(r<4)break;const x=lerp(p[j],X[i],.52),y=lerp(p[j+1],Y[i],.52),R=r*.36,an=Math.atan2(p[j+4]-p[j+1],p[j+3]-p[j]);
   if(lu>0)alone(c,x,y,R*(2+lu*2),st.lc||st.col,lu);
   c.beginPath();c.ellipse(x,y,R*1.15,R*.8,an,0,TAU);c.fillStyle=lu>0?rgba(st.lc||st.col,.25+lu*.7):rgba("#000000",.45);c.fill();c.strokeStyle=rgba(st.lc&&lu>0?st.lc:st.col,.85);c.stroke();
   if(R>4){c.beginPath();c.ellipse(x,y,R*.45,R*.3,an,0,TAU);c.strokeStyle=rgba(st.col,.5);c.stroke()}}}
}

// ---------------------------------------------------------------- particelle
export class Effetti{
 constructor(){this.l=[]}
 add(o){if(this.l.length>230)this.l.shift();o.t=0;this.l.push(o)}
 scintille(x,y,n,col,v=260,a=0,ap=TAU){for(let i=0;i<n;i++){const g=a+rnd(-ap/2,ap/2),s=v*rnd(.35,1);this.add({k:"s",x,y,vx:Math.cos(g)*s,vy:Math.sin(g)*s,d:rnd(.2,.5),col})}}
 nuvole(x,y,n,col,v=90,r=16){for(let i=0;i<n;i++){const g=rnd(0,TAU),s=v*rnd(.3,1);this.add({k:"n",x:x+Math.cos(g)*r*.5,y:y+Math.sin(g)*r*.5,vx:Math.cos(g)*s,vy:Math.sin(g)*s,d:rnd(.45,.85),r:r*rnd(.6,1.2),a:rnd(0,TAU),col})}}
 anello(x,y,r,col,d=.4,w=4){this.add({k:"a",x,y,r,d,col,w})}
 stella(x,y,r,col,d=.22){this.add({k:"x",x,y,r,d,col,a:rnd(0,1)})}
 pixel(x,y,n,vx,cols){for(let i=0;i<n;i++)this.add({k:"p",x:x+rnd(-14,14),y:y+rnd(-30,30),vx:vx*rnd(.5,1),vy:rnd(-20,20),d:rnd(.25,.6),r:Math.random()<.3?6:3.5,col:cols[Math.random()<.6?0:1]})}
 scritta(x,y,s,col){this.add({k:"t",x,y,s,col,d:.8,vx:0,vy:-46})}
 // esplosione da cartone animato: lampo a stella, onda d'urto, nuvolette e schegge
 scoppio(x,y,r,col){this.stella(x,y,r*1.5,"#ffffff",.16);this.stella(x,y,r*2.1,col,.26);this.anello(x,y,r*2.4,col,.45);this.nuvole(x,y,5+(r/9|0),col,r*3.4,r*.55);this.scintille(x,y,8+(r/5|0),col,r*9)}
 passo(dt){const l=this.l;let j=0;for(let i=0;i<l.length;i++){const p=l[i];p.t+=dt;if(p.t>=p.d)continue;
   if(p.vx!==undefined){p.x+=p.vx*dt;p.y+=p.vy*dt;const f=Math.exp(-dt*(p.k==="n"?3.2:p.k==="s"?2.5:1));p.vx*=f;p.vy*=f}l[j++]=p}l.length=j}
 disegna(c){for(const p of this.l){const k=p.t/p.d,z=1-k;
  if(p.k==="s"){c.strokeStyle=rgba(p.col,z);c.lineWidth=2.2*z+.5;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-p.vx*.045,p.y-p.vy*.045);c.stroke()}
  else if(p.k==="p"){if(Math.random()<.15)continue;c.fillStyle=rgba(p.col,z*.9);c.fillRect(Math.round(p.x/3)*3,Math.round(p.y/3)*3,p.r,p.r)}
  else if(p.k==="a"){const e=fuori(k);c.strokeStyle=rgba(p.col,z);c.lineWidth=p.w*z+.4;c.beginPath();c.arc(p.x,p.y,p.r*e,0,TAU);c.stroke()}
  else if(p.k==="x"){const r=p.r*(k<.3?k/.3:1-(k-.3)/.7*.5),P=new Path2D();for(let i=0;i<16;i++){const a=p.a+i/16*TAU,q=i%2?r*.42:r*(i%4?.8:1);P.lineTo(p.x+Math.cos(a)*q,p.y+Math.sin(a)*q)}P.closePath();c.fillStyle=rgba(p.col,z*.55);c.fill(P);c.strokeStyle=rgba(p.col,z);c.lineWidth=2;c.stroke(P)}
  else if(p.k==="n"){const r=p.r*(k<.25?.5+k*2:1)*(k>.5?1-(k-.5)*1.6:1);if(r<1)continue;const P=new Path2D();for(let i=0;i<5;i++){const a=p.a+k+i/5*TAU,x=p.x+Math.cos(a)*r*.55,y=p.y+Math.sin(a)*r*.55;P.moveTo(x+Math.cos(a-1.25)*r*.55,y+Math.sin(a-1.25)*r*.55);P.arc(x,y,r*.55,a-1.25,a+1.25)}
   c.fillStyle=rgba("#0b1228",z*.7);c.beginPath();c.arc(p.x,p.y,r*.85,0,TAU);c.fill();c.strokeStyle=rgba(p.col,.25+z*.75);c.lineWidth=1.8;c.stroke(P)}
  else if(p.k==="t"){c.globalAlpha=z<.4?z/.4:1;c.font="700 17px Orbitron,system-ui,sans-serif";c.textAlign="center";c.fillStyle=p.col;const s=1+Math.max(0,.18-p.t)*4;c.save();c.translate(p.x,p.y);c.scale(s,s);c.fillText(p.s,0,0);c.restore();c.globalAlpha=1}}}
}

// ---------------------------------------------------------------- sfondo
const CORPI=[
 c=>{const g=c.createLinearGradient(-30,-30,30,30);g.addColorStop(0,"#6b4bd8");g.addColorStop(1,"#0d0a2a");c.fillStyle=g;c.beginPath();c.arc(0,0,30,0,TAU);c.fill();c.strokeStyle="#a88bff";c.lineWidth=1.4;c.stroke();c.save();c.rotate(-.35);[[56,13,1.6],[47,10,1]].forEach(([a,b,w])=>{c.lineWidth=w;c.strokeStyle="rgba(150,235,255,.85)";c.beginPath();c.ellipse(0,0,a,b,0,-.45,PI+.45);c.stroke()});c.restore()},
 c=>{const g=c.createLinearGradient(-30,-30,30,30);g.addColorStop(0,"#c96a4a");g.addColorStop(1,"#1c0a1c");c.save();c.beginPath();c.arc(0,0,30,0,TAU);c.clip();c.fillStyle=g;c.fillRect(-32,-32,64,64);c.strokeStyle="rgba(255,205,150,.45)";c.lineWidth=2;[-18,-9,3,12,20].forEach((y,i)=>{c.beginPath();c.moveTo(-32,y);c.bezierCurveTo(-10,y+(i%2?5:-4),10,y+(i%2?-4:6),32,y+2);c.stroke()});c.beginPath();c.ellipse(9,6,7,4,.1,0,TAU);c.stroke();c.restore();c.strokeStyle="#ffb48a";c.lineWidth=1.3;c.beginPath();c.arc(0,0,30,0,TAU);c.stroke()},
 c=>{c.rotate(-.45);c.scale(1,.45);for(let b=0;b<2;b++)for(let i=0;i<150;i++){const u=i/150,a=b*PI+u*7.5,r=6+u*56,j=(1-u)*3+3;c.fillStyle=`rgba(${190+60*(1-u)|0},${170+50*(1-u)|0},255,${.9-u*.7})`;const s=rnd(.6,2.1);c.fillRect(Math.cos(a)*r+rnd(-j,j),Math.sin(a)*r+rnd(-j,j)*1.6,s,s*1.8)}const g=c.createRadialGradient(0,0,0,0,0,24);g.addColorStop(0,"rgba(255,245,220,.95)");g.addColorStop(1,"rgba(160,120,255,0)");c.fillStyle=g;c.beginPath();c.arc(0,0,24,0,TAU);c.fill()},
 c=>{const g=c.createRadialGradient(0,0,16,0,0,44);g.addColorStop(0,"rgba(255,190,110,.55)");g.addColorStop(1,"rgba(255,120,80,0)");c.fillStyle=g;c.fillRect(-46,-46,92,92);c.fillStyle="#000";c.beginPath();c.arc(0,0,17,0,TAU);c.fill();c.strokeStyle="#ffd9a0";c.lineWidth=1.8;c.stroke();c.save();c.rotate(-.25);c.strokeStyle="rgba(255,205,140,.95)";c.beginPath();c.ellipse(0,0,46,8,0,-.35,PI+.35);c.stroke();c.lineWidth=1;c.beginPath();c.ellipse(0,0,38,5,0,-.3,PI+.3);c.stroke();c.restore()},
 c=>{const g=c.createLinearGradient(-24,-24,24,24);g.addColorStop(0,"#7fa0b8");g.addColorStop(1,"#0a1222");c.fillStyle=g;c.beginPath();c.arc(0,0,24,0,TAU);c.fill();c.strokeStyle="#b9dcf0";c.lineWidth=1.3;c.stroke();c.strokeStyle="rgba(10,20,40,.6)";[[-8,-6,6],[7,3,4],[-4,11,3.5],[9,-11,3]].forEach(([x,y,r])=>{c.beginPath();c.arc(x,y,r,0,TAU);c.stroke()})}];
export class Sfondo{
 constructor(){this.x=0;this.corpi=[];this.pross=3;this.tinta=0;this.strati=null}
 prepara(){
  const W=1200,H=540,strato=(n,a,b)=>{const s=document.createElement("canvas");s.width=W;s.height=H;const c=s.getContext("2d");for(let i=0;i<n;i++){const r=rnd(a,b);c.fillStyle=`rgba(${200+rnd(0,55)|0},235,255,${rnd(.3,.95)})`;c.fillRect(rnd(0,W-3),rnd(0,H),r,r)}
   return s};
  this.strati=[strato(200,.6,1.2),strato(80,1,1.9),strato(24,1.6,2.8)];
  const g=document.createElement("canvas");g.width=300;g.height=135;const c=g.getContext("2d");c.fillStyle="#03050d";c.fillRect(0,0,300,135);c.globalCompositeOperation="lighter";
  [[40,30,70,C.n1,.2],[130,110,80,C.n2,.24],[220,40,75,"#3a5bff",.22],[275,115,60,C.n1,.13]].forEach(([x,y,r,col,a])=>[-300,0,300].forEach(o=>{const d=c.createRadialGradient(x+o,y,0,x+o,y,r);d.addColorStop(0,rgba(col,a));d.addColorStop(1,rgba(col,0));c.fillStyle=d;c.fillRect(0,0,300,135)}));
  this.neb=g}
 passo(dt,v){this.x+=v*dt;this.pross-=dt*(.5+v/120);
  if(this.pross<0){this.pross=rnd(24,38);this.corpi.push({i:this.ult=((this.ult??(Math.random()*5|0))+1+(Math.random()*3|0))%5,x:1.1,y:rnd(.1,.85),s:rnd(.42,.85),v:rnd(.2,.3)})}
  for(const b of this.corpi)b.x-=b.v*v*dt/900;this.corpi=this.corpi.filter(b=>b.x>-.15)}
 // W,H in pixel del canvas logico; tinta 0 normale, 1 abisso, 2 divino
 disegna(c,W,H,veloce=0){if(!this.strati)this.prepara();
  const k=H/540;c.fillStyle="#03050d";c.fillRect(0,0,W,H);
  const fila=(s,v,w)=>{let x=-((this.x*v*k)%w);if(x>0)x-=w;for(;x<W;x+=w)c.drawImage(s,x,0,w+.5,H)};
  fila(this.neb,.12,1200*k);
  const T=this.tinta;
  if(T>0){const a=T<=1?T:2-T,b=Math.max(0,T-1);if(a>0){alone(c,W*.85,H*.5,H*1.1,"#0c6b52",a*.6);alone(c,W*.3,H*1.05,H*.8,"#3b1470",a*.6)}if(b>0){alone(c,W*.8,H*.5,H*1.2,"#a8741c",b*.55);alone(c,W*.2,H*.2,H*.8,"#5b2a86",b*.5)}}
  fila(this.strati[0],.16,1200*k);
  for(const b of this.corpi){const s=foglio("corpo"+b.i,130,110,CORPI[b.i]),z=b.s*k;c.globalAlpha=.5;c.drawImage(s,b.x*W-65*z,b.y*H-55*z,130*z,110*z)}
  c.globalAlpha=1;fila(this.strati[1],.42,1200*k);fila(this.strati[2],1,1200*k);
  if(veloce>.02){c.strokeStyle=rgba(C.n1,veloce*.6);c.lineWidth=1.2;c.beginPath();for(let i=0;i<34;i++){const y=(i*97.3%540)*k,l=(80+i*31%160)*k*veloce*1.6,x=W-((this.x*(1.6+i%5*.35)*k+i*313)%(W+400*k))+200*k;c.moveTo(x,y);c.lineTo(x+l,y)}c.stroke()}}
}

// ---------------------------------------------------------------- BOTO in 2D (vite e riserva senza WebGL)
export function testa(c,x,y,s,st){ // st: "ok" | "ko"
 const col=st==="ko"?"#46566e":C.n1;c.save();c.translate(x,y);c.scale(s,s);
 neon(c,via("M-11-14L-6-18H6L11-14L15-10L12.500 12L7 15H-7L-12.500 12L-15-10Z"),col,1.5,"#0c1426");
 c.fillStyle="#02060e";c.fill(via("M-12.500-7Q0-3 12.500-7L11.500 5Q0 9-11.500 5Z"));c.strokeStyle=c.fillStyle=col;c.lineWidth=1.8;
 if(st==="ko"){c.stroke(via("M-7-3L-3 1M-3-3L-7 1M3-3L7 1M7-3L3 1"))}else{c.beginPath();c.roundRect(-7,-3.500,4,5.500,1.500);c.roundRect(3,-3.500,4,5.500,1.500);c.fill()}
 c.fillStyle=st==="ko"?col:C.sole;c.fill(via("M0-28L3.500-23.500L0-19.500L-3.500-23.500Z"));c.restore()}
export function boto2D(c,t){ // disegnato alto 88, centrato
 c.save();c.scale(1.5,1.5);testa(c,3,-7,1.15);neon(c,via("M-9 11L-7 25H10L13 11Z"),C.n1,1.4,"#0c1426");neon(c,via("M-7 28L-2 40H6L10 28Z"),C.n1,1.4,"#0c1426");
 neon(c,ell(26,6+Math.sin(t*3),3.5,6),C.n1,1.3,"#8a97ad");neon(c,ell(-20,8-Math.sin(t*3),3,6),C.n1,1.3,"#8a97ad");c.restore()}

// ---------------------------------------------------------------- colpi
const COLPI={
 nera:c=>{const g=c.createRadialGradient(-3,-4,1,0,0,13);g.addColorStop(0,"#3a1a66");g.addColorStop(.7,"#050009");g.addColorStop(1,"#000");const a=c.createRadialGradient(0,0,10,0,0,26);a.addColorStop(0,"rgba(190,110,255,.75)");a.addColorStop(1,"rgba(150,70,255,0)");c.fillStyle=a;c.fillRect(-27,-27,54,54);c.fillStyle=g;c.beginPath();c.arc(0,0,12.5,0,TAU);c.fill();c.strokeStyle="#e9d4ff";c.lineWidth=2;c.stroke();c.strokeStyle="rgba(185,110,255,.9)";c.lineWidth=1.3;c.stroke(via("M-6 3Q0 8 6 2M-5-3Q2 1 7-4"));c.fillStyle="#fff";c.beginPath();c.ellipse(-5,-6,2.6,1.6,-.7,0,TAU);c.fill()},
 acida:c=>{const a=c.createRadialGradient(0,0,8,0,0,26);a.addColorStop(0,"rgba(180,255,43,.7)");a.addColorStop(1,"rgba(120,255,20,0)");c.fillStyle=a;c.fillRect(-27,-27,54,54);const g=c.createRadialGradient(-3,-4,1,0,0,13);g.addColorStop(0,"#f2ffc4");g.addColorStop(.5,"#9be81c");g.addColorStop(1,"#1f4a08");c.fillStyle=g;const p=via("M-12 1C-13-8-6-13 1-12C9-12 13-6 12 1C12 6 9 7 8 11C6 14 4 9 0 12C-4 15-5 10-8 9C-11 8-12 5-12 1Z");c.fill(p);c.strokeStyle="#e9ffa0";c.lineWidth=1.8;c.stroke(p);c.strokeStyle="rgba(30,70,5,.8)";c.lineWidth=1.3;c.beginPath();c.arc(3,3,2.8,0,TAU);c.moveTo(-2,-2);c.arc(-4,-2,1.8,0,TAU);c.stroke()},
 rosa:c=>{const a=c.createRadialGradient(0,0,8,0,0,27);a.addColorStop(0,"rgba(255,111,216,.8)");a.addColorStop(1,"rgba(255,80,200,0)");c.fillStyle=a;c.fillRect(-28,-28,56,56);c.fillStyle="#5a1048";c.beginPath();c.arc(0,0,12.5,0,TAU);c.fill();c.strokeStyle="#ffc2ee";c.lineWidth=2;c.stroke();const p=new Path2D();for(let i=0;i<10;i++){const g=-PI/2+i/10*TAU,r=i%2?3.4:8;p.lineTo(Math.cos(g)*r,Math.sin(g)*r)}p.closePath();c.fillStyle="#ff9be6";c.fill(p);c.strokeStyle="#fff";c.lineWidth=1.1;c.stroke(p)},
 plasma:c=>{const a=c.createRadialGradient(0,0,4,0,0,24);a.addColorStop(0,"rgba(255,125,74,.85)");a.addColorStop(1,"rgba(255,90,60,0)");c.fillStyle=a;c.fillRect(-26,-26,52,52);c.fillStyle="#fff1dc";c.beginPath();c.arc(0,0,7.5,0,TAU);c.fill();c.strokeStyle="#ff7d4a";c.lineWidth=2.4;c.stroke()}};
export function colpo(c,b,t){const s=foglio("k"+b.k,56,56,COLPI[b.k]),z=b.r/(b.k==="plasma"?8.5:12.5),v=Math.hypot(b.vx,b.vy),st=clamp(v/1600,0,.22)+Math.sin(t*14+b.s)*.05,n=Math.min(1,b.t*7+.3);
 c.save();c.translate(b.x,b.y);const a=Math.atan2(b.vy,b.vx);c.rotate(a);c.scale(z*(1+st)*n,z*(1-st)*n);c.rotate(b.k==="rosa"?t*3:-a);c.drawImage(s,-28,-28,56,56);c.restore()}
export function sparo(c,s){const f=foglio("sparo",56,20,c=>{const g=c.createLinearGradient(-26,0,22,0);g.addColorStop(0,rgba(C.n1,0));g.addColorStop(1,rgba(C.n1,.8));c.fillStyle=g;c.fill(via("M-26 0Q8-9 18-6Q26 0 18 6Q8 9-26 0Z"));c.fillStyle="#fff";c.fill(via("M-6 0Q10-4 17-3Q22 0 17 3Q10 4-6 0Z"));c.strokeStyle=C.n1;c.lineWidth=1.2;c.stroke(via("M-6 0Q10-6 18-4.500Q24 0 18 4.500Q10 6-6 0Z"))});
 const n=Math.min(1,.4+s.t*10);c.save();c.translate(s.x,s.y);c.rotate(Math.atan2(s.vy,s.vx));c.scale(n*1.05,1.2);c.drawImage(f,-28,-10,56,20);c.restore()}

// ---------------------------------------------------------------- nemici
// Occhio da cartone: segue BOTO, si stringe quando il nemico si arrabbia
export function occhio(c,x,y,rx,ry,lx,ly,ira,col,o={}){
 c.save();c.translate(x,y);const p=ell(0,0,rx,ry);c.save();c.clip(p);c.fillStyle=o.b||"#f3fbff";c.fill(p);
 const k=o.p||.5;c.fillStyle=o.i||"#071022";c.beginPath();if(o.fess){c.fillStyle=o.iride;c.arc(lx*rx*.35,ly*ry*.35,ry*.78,0,TAU);c.fill();c.fillStyle="#050509";c.beginPath();c.ellipse(lx*rx*.4,ly*ry*.4,rx*.13,ry*.66,0,0,TAU)}else c.ellipse(lx*rx*.42,ly*ry*.4,rx*k,ry*k,0,0,TAU);c.fill();
 c.fillStyle="#fff";c.beginPath();c.arc(lx*rx*.42-rx*.16,ly*ry*.4-ry*.22,rx*.15,0,TAU);c.fill();
 if(ira>0){c.fillStyle=o.pal||"#0c1430";c.beginPath();const s=o.lato||1,h=-ry*1.1+ry*ira*1.05;c.moveTo(-rx*1.2,-ry*1.5);c.lineTo(rx*1.2,-ry*1.5);c.lineTo(rx*1.2,h+s*ry*.35*ira);c.lineTo(-rx*1.2,h-s*ry*.35*ira);c.fill();c.strokeStyle=col;c.lineWidth=2;c.beginPath();c.moveTo(-rx*1.2,h-s*ry*.35*ira);c.lineTo(rx*1.2,h+s*ry*.35*ira);c.stroke()}
 c.restore();c.strokeStyle=col;c.lineWidth=1.6;c.stroke(p);c.restore()}

// pilota alieno sotto la cupola
function pilota(c,e,lx,ly,s=1){
 c.save();c.scale(s,s);const wob=Math.sin(e.t*7)*1.5;c.strokeStyle=C.mare;c.lineWidth=1.4;c.beginPath();c.moveTo(-5,-17);c.quadraticCurveTo(-8,-24,-10+wob,-27);c.moveTo(5,-17);c.quadraticCurveTo(8,-24,10+wob,-27);c.stroke();c.fillStyle=C.mare;c.beginPath();c.arc(-10+wob,-28,2,0,TAU);c.arc(10+wob,-28,2,0,TAU);c.fill();
 neon(c,via("M0-20C12-20 15-11 12-4C10 2 5 7 0 7C-5 7-10 2-12-4C-15-11-12-20 0-20Z"),C.mare,1.4,"#0e4a3c");
 c.fillStyle="#04140f";[[-6,-1],[6,1]].forEach(([x,d])=>{c.save();c.translate(x,-7);c.rotate(d*-.45);c.beginPath();c.ellipse(0,0,4,5.6*(e.ira>.5?.6:1),0,0,TAU);c.fill();c.restore();c.fillStyle="#fff";c.beginPath();c.arc(x+lx*1.6-1,-8+ly*2,1.4,0,TAU);c.fill();c.fillStyle="#04140f"});
 c.strokeStyle="#04140f";c.lineWidth=1.5;c.beginPath();if(e.lampo>0)c.ellipse(0,2,2.4,3,0,0,TAU);else if(e.ira>.4){c.moveTo(-4,2);c.lineTo(-2,0);c.lineTo(0,2);c.lineTo(2,0);c.lineTo(4,2)}else c.arc(0,-1,4,.4,PI-.4);c.stroke();c.restore()}
const SC=via("M-46 2C-38-8-22-13 0-13C22-13 38-8 46 2C38 10 20 15 0 15C-20 15-38 10-46 2Z"),SB=via("M-46 2C-26 8 26 8 46 2"),SD=via("M-21-11C-22-34-10-43 0-43C10-43 22-34 21-11C10-7-10-7-21-11Z"),SF=via("M-16 14C-12 21 12 21 16 14");
export function disco(c,e,lx,ly){
 const col=C.viola;alone(c,0,20,34,col,.35+e.ira*.4);
 c.save();c.translate(0,-11);pilota(c,e,lx,ly,.8);c.restore();
 c.save();c.fillStyle="rgba(160,220,255,.1)";c.fill(SD);c.strokeStyle="rgba(190,235,255,.85)";c.lineWidth=1.5;c.stroke(SD);c.lineWidth=2;c.strokeStyle="rgba(255,255,255,.7)";c.stroke(via("M-15-19C-15-29-10-35-6-37"));c.restore();
 neon(c,SF,col,1.8,"#1b1036");
 const g=c.createLinearGradient(0,-13,0,15);g.addColorStop(0,"#4a3480");g.addColorStop(.5,"#1a1238");g.addColorStop(1,"#0b0820");neon(c,SC,col,2,g);c.strokeStyle=rgba(col,.7);c.lineWidth=1.2;c.stroke(SB);
 for(let i=0;i<5;i++){const x=-30+i*15,on=(Math.floor(e.t*8)+i)%5===0||e.ira>.6;c.fillStyle=on?C.sole:"#5a4a1c";c.beginPath();c.ellipse(x,7.5-Math.abs(i-2)*1.6,3,2.2,0,0,TAU);c.fill();if(on)alone(c,x,7,9,C.sole,.7)}
 if(e.ira>0){alone(c,-20,18,12+e.ira*20,C.fuoco,e.ira);c.fillStyle="#fff1dc";c.beginPath();c.arc(-20,18,e.ira*6,0,TAU);c.fill()}}
const AC=via("M-58 4L-34-7C-20-16 0-19 18-17C36-15 48-6 52 2C44 12 26 18 4 18C-16 18-32 14-40 9Z"),AD=via("M4-17C6-31 16-37 26-35C36-33 41-23 40-11"),AF=via("M30-15L52-34L46-8Z"),AF2=via("M20 16L44 30L42 10Z"),DENTI=via("M-40 8L-34 2L-30 10L-24 3L-19 12L-12 4L-7 14L0 6L4 15C-14 16-30 14-40 8Z");
export function ariete(c,e,lx,ly){
 const col=C.fuoco;if(e.corsa){alone(c,60,0,46,C.sole,.9);c.fillStyle=rgba(C.sole,.8);c.fill(via(`M50-8Q${90+rnd(0,30)} 0 50 10Z`));c.fillStyle="#fff";c.fill(via(`M50-4Q${70+rnd(0,16)} 0 50 5Z`))}else alone(c,54,2,16+e.ira*16,col,.7);
 neon(c,AF,col,1.8,"#3a1220");neon(c,AF2,col,1.8,"#3a1220");
 c.fillStyle="rgba(255,190,140,.14)";c.fill(AD);c.strokeStyle="#ffd0b0";c.lineWidth=1.5;c.stroke(AD);
 const g=c.createLinearGradient(0,-19,0,18);g.addColorStop(0,"#8a3420");g.addColorStop(.55,"#30101c");g.addColorStop(1,"#12060f");neon(c,AC,col,2,g);
 c.strokeStyle=rgba(col,.55);c.lineWidth=1.2;c.stroke(via("M-20-10C-6-4 22-4 48-2M10-17C12-8 12 6 8 17"));
 c.fillStyle="#fff4e6";c.fill(DENTI);c.strokeStyle="#5a1420";c.lineWidth=1.2;c.stroke(DENTI);
 occhio(c,-20,-4,8,7,lx,ly,.45+e.ira*.3,"#ffb48a",{pal:"#5a2018",lato:1})}
const MC=via("M-30 6C-34-26-16-42 0-42C16-42 34-26 30 6C26 12 20 4 15 9C10 14 5 6 0 10C-5 14-10 6-15 9C-20 12-26 12-30 6Z");
const mb=[];
export function medusa(c,e,lx,ly){
 const col=C.mare,b=e.batt;alone(c,0,-14,54,col,.28);
 for(let i=0;i<5;i++){const x=-20+i*10;tentacolo(c,curva(mb,x,6,PI/2+(i-2)*-.1+.35*b+.25,48+(i%2)*14+b*16,8,5,1,.55,4.5,e.t*5+i*1.1),{col:i%2?col:mix(col,C.n1,.5),f:"#0a3a34",w:1.4})}
 c.save();c.scale(1+b*.16,1-b*.16);
 const g=c.createRadialGradient(-8,-24,3,0,-12,40);g.addColorStop(0,"rgba(120,255,215,.75)");g.addColorStop(.6,"rgba(14,82,74,.85)");g.addColorStop(1,"rgba(6,34,40,.92)");neon(c,MC,col,2,g);
 c.strokeStyle=rgba("#d8fff2",.7);c.lineWidth=2;c.stroke(via("M-20-18C-18-28-11-34-5-36"));c.fillStyle=rgba(C.acido,.6);[[14,-30,3.5],[20,-20,2.5],[6,-35,2]].forEach(([x,y,r])=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fill()});
 occhio(c,-10,-12,7.500,9.500,lx,ly,e.ira*.5,col,{pal:"#0c4a42",lato:1});occhio(c,9,-12,6.500,8.500,lx,ly,e.ira*.5,col,{pal:"#0c4a42",lato:-1});
 c.strokeStyle="#03201b";c.fillStyle="#03201b";c.lineWidth=2;c.beginPath();if(e.lampo>0||e.ira>.5){c.ellipse(-1,2,4.500,3+e.ira*2,0,0,TAU);c.fill()}else{c.arc(-1,-1,5,.3,PI-.3);c.stroke()}
 c.fillStyle=rgba(C.rosa,.5);c.beginPath();c.ellipse(-18,-3,3.500,2,0,0,TAU);c.ellipse(17,-3,3.500,2,0,0,TAU);c.fill();c.restore()}
// polpo ciclope: sta aggrappato al bordo (su=1 dall'alto, -1 dal basso)
const PC=via("M-40-30C-50 6-34 34-14 38C-8 30 8 30 14 38C34 34 50 6 40-30Z");
export function polpo(c,e,lx,ly,su){
 const col=C.sole;alone(c,0,6,64,col,.22);
 for(let i=0;i<6;i++){const s=i<3?-1:1,j=i%3;tentacolo(c,curva(mb,s*(16+j*11),-20+j*8,PI/2-s*(.65+j*.34),52+j*10,9,9,2,.5,4,e.t*3+i*1.4,s*(1.5)),{col,f:"#3a2408",w:1.6,ven:s})}
 const g=c.createRadialGradient(-10,-6,4,0,4,54);g.addColorStop(0,"#b06a14");g.addColorStop(.55,"#4a2608");g.addColorStop(1,"#160a06");neon(c,PC,col,2,g);
 c.fillStyle=rgba("#fff0a8",.45);[[-28,-8,4],[-30,6,2.500],[28,-12,4.500],[31,4,2.500]].forEach(([x,y,r])=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fill()});
 occhio(c,0,4,17,17,lx,ly*su,e.ira*.55,col,{b:"#fff3d0",p:.42,i:"#4a0a18",pal:"#5a3008",lato:.4});
 c.strokeStyle=C.sole;c.lineWidth=2;c.beginPath();c.moveTo(-15,26);c.quadraticCurveTo(0,e.ira>.3?34:29,15,26);c.stroke();
 if(e.ira>.3){c.fillStyle="#fff8e0";c.fill(via("M-8 29L-5 35L-2 30Z"));c.fill(via("M8 29L5 35L2 30Z"))}}
// nave madre
const NC=via("M-130 6C-108-18-64-32 0-32C64-32 108-18 130 6C108 28 60 42 0 42C-60 42-108 28-130 6Z"),NS=via("M-84-24C-70-46-40-56 0-56C40-56 70-46 84-24C50-34-50-34-84-24Z"),ND=via("M-34-52C-36-90-16-104 0-104C16-104 36-90 34-52C18-46-18-46-34-52Z");
export function madre(c,e,lx,ly){
 const col=mix(C.viola,"#ff5a7a",e.ira);
 if(e.raggio>0){const l=e.raggio,g=c.createLinearGradient(0,40,0,420);g.addColorStop(0,rgba(C.acido,.75*l));g.addColorStop(1,rgba(C.acido,.12*l));const w=e.largo;c.fillStyle=g;c.beginPath();c.moveTo(-26,38);c.lineTo(26,38);c.lineTo(w,440);c.lineTo(-w,440);c.fill();c.strokeStyle=rgba("#efffc0",l);c.lineWidth=2;c.beginPath();c.moveTo(-26,38);c.lineTo(-w,440);c.moveTo(26,38);c.lineTo(w,440);c.stroke();c.lineWidth=1.5;for(let i=0;i<7;i++){const u=((e.t*1.4+i/7)%1),y=lerp(40,440,u),q=lerp(26,w,u);c.strokeStyle=rgba(C.acido,(1-u)*.8*l);c.beginPath();c.ellipse(0,y,q,q*.16,0,0,TAU);c.stroke()}}
 alone(c,0,44,90,e.carica>0?C.acido:col,.35+(e.carica||0)*.6);
 c.save();c.translate(0,-62);pilota(c,e,lx,ly,1.5);
 // berretto da capitano
 neon(c,via("M-19-24C-22-38-8-42 0-42C8-42 22-38 19-24C8-28-8-28-19-24Z"),"#ffb0c4",1.4,"#38122c");c.fillStyle=C.sole;c.beginPath();c.arc(0,-33,3.500,0,TAU);c.fill();c.restore();
 c.fillStyle="rgba(170,225,255,.1)";c.fill(ND);c.strokeStyle="rgba(200,238,255,.85)";c.lineWidth=1.8;c.stroke(ND);c.strokeStyle="rgba(255,255,255,.75)";c.lineWidth=2.5;c.stroke(via("M-24-66C-25-82-17-93-10-97"));
 neon(c,NS,col,2,"#2c1c56");
 const g=c.createLinearGradient(0,-32,0,42);g.addColorStop(0,"#56409a");g.addColorStop(.5,"#1c1440");g.addColorStop(1,"#0a0720");neon(c,NC,col,2.2,g);
 c.strokeStyle=rgba(col,.6);c.lineWidth=1.3;c.stroke(via("M-130 6C-70 24 70 24 130 6M-70-27C-60-10-60 20-56 37M70-27C60-10 60 20 56 37"));
 for(let i=0;i<9;i++){const x=-100+i*25,y=14-Math.abs(i-4)*3.2,on=(Math.floor(e.t*10)+i)%3===0;c.fillStyle=on?C.sole:"#5a4a1c";c.beginPath();c.ellipse(x,y,4.500,3.200,0,0,TAU);c.fill();if(on)alone(c,x,y,14,C.sole,.7)}
 [-38,0,38].forEach((x,i)=>{neon(c,ell(x,-10,10,8),"#cfe8ff",1.3,"#0a1e2c");c.fillStyle=C.mare;c.beginPath();c.ellipse(x+Math.sin(e.t*2+i)*3,-7,5,5.500,0,PI,TAU);c.fill();c.fillStyle="#04140f";c.beginPath();c.arc(x-2+Math.sin(e.t*2+i)*3,-9,1.200,0,TAU);c.arc(x+2+Math.sin(e.t*2+i)*3,-9,1.200,0,TAU);c.fill()});
 neon(c,ell(0,40,28,7),C.acido,1.8,"#14300a")}
export function batteria(c,t){c.save();c.rotate(Math.sin(t*3)*.18);const s=1+Math.sin(t*6)*.05;c.scale(s,1/s);alone(c,0,0,38,"#7dff9a",.6);neon(c,via("M-10-15H-4V-20H4V-15H10Q14-15 14-11V14Q14 18 10 18H-10Q-14 18-14 14V-11Q-14-15-10-15Z"),"#7dff9a",2,"#0c3520");c.fillStyle="#d8ffe2";c.fill(via("M0 4.500L-6.500-2C-9.500-5-5.500-9.500-2-7.500L0-5.500L2-7.500C5.500-9.500 9.500-5 6.500-2Z"));c.strokeStyle="#7dff9a";c.lineWidth=1.500;c.stroke(via("M-5 11Q0 14.500 5 11"));c.restore()}
