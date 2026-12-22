// Disegno del gioco di BOTO: tratto al neon, tentacoli, particelle, sfondo e
// personaggi. Tutto vettoriale su canvas 2D; gli aloni sfocati sono sprite
// preparati una volta sola, perché shadowBlur è troppo lento sui telefoni.
export const TAU=Math.PI*2,PI=Math.PI,
 clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k,rnd=(a,b)=>a+Math.random()*(b-a),
 liscio=p=>p*p*(3-2*p),fuori=p=>1-(1-p)**3,dentro=p=>p*p*p;

// colori: i primi due seguono la combinazione scelta nell'app
export const C={n1:"#3ff0ff",n2:"#a45bff",viola:"#b884ff",fuoco:"#ff7d4a",mare:"#3dffb4",sole:"#ffd23f",rosa:"#ff6fd8",acido:"#b4ff2b",abisso:"#38dccb",rosso:"#ff4560",oro:"#ffe29a",buio:"#060a18"};
export const Q={alone:true,meta:false}; // qualità: si abbassa da sola se il telefono fatica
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
// corpi celesti: colorati ma sempre tenui e sfumati, così non si confondono con nemici e colpi
function pianeta(r,a,b,d,fasce,anello){return c=>{const g=c.createLinearGradient(-r,-r,r,r);g.addColorStop(0,a);g.addColorStop(.55,b);g.addColorStop(1,d);
 const h=c.createRadialGradient(0,0,r*.9,0,0,r*1.45);h.addColorStop(0,rgba(a,.4));h.addColorStop(1,rgba(a,0));c.fillStyle=h;c.fillRect(-r*1.5,-r*1.5,r*3,r*3);
 c.save();c.beginPath();c.arc(0,0,r,0,TAU);c.clip();c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);
 fasce.forEach(([y,w,col],i)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(-r,y);c.bezierCurveTo(-r*.3,y+(i%2?6:-5),r*.3,y+(i%2?-5:7),r,y+2);c.stroke()});
 const o=c.createRadialGradient(-r*.4,-r*.4,r*.4,0,0,r*1.15);o.addColorStop(0,"rgba(0,0,10,0)");o.addColorStop(1,"rgba(0,0,12,.75)");c.fillStyle=o;c.fillRect(-r,-r,r*2,r*2);c.restore();
 if(anello){c.save();c.rotate(-.35);anello.forEach(([a,b,w,col])=>{c.lineWidth=w;c.strokeStyle=col;c.beginPath();c.ellipse(0,0,a,b,0,-.45,PI+.45);c.stroke()});c.restore()}}}
function galassia(a,b,nucleo,giri){return c=>{c.rotate(-.45);c.scale(1,.46);const h=c.createRadialGradient(0,0,0,0,0,62);h.addColorStop(0,rgba(a,.5));h.addColorStop(.5,rgba(b,.2));h.addColorStop(1,rgba(b,0));c.fillStyle=h;c.beginPath();c.arc(0,0,62,0,TAU);c.fill();
 for(let k=0;k<2;k++)for(let i=0;i<190;i++){const u=i/190,g=k*PI+u*giri,r=6+u*54,j=(1-u)*4+4;c.fillStyle=rgba(mix(a,b,u),.95-u*.6);const s=rnd(.7,2.4);c.fillRect(Math.cos(g)*r+rnd(-j,j),Math.sin(g)*r+rnd(-j,j)*1.6,s,s*1.8)}
 const g=c.createRadialGradient(0,0,0,0,0,22);g.addColorStop(0,rgba(nucleo,.95));g.addColorStop(1,rgba(a,0));c.fillStyle=g;c.beginPath();c.arc(0,0,22,0,TAU);c.fill()}}
const CORPI=[
 pianeta(28,"#8f6bff","#4a2bb8","#150a3a",[[-12,5,"rgba(120,220,255,.35)"],[2,7,"rgba(255,140,230,.3)"],[14,4,"rgba(120,220,255,.3)"]],[[54,13,3,"rgba(120,235,255,.7)"],[46,10,1.5,"rgba(255,170,235,.7)"]]),
 galassia("#ff7ad1","#6f7bff","#fff0d8",7.5),
 pianeta(29,"#ffa04d","#d8472f","#3a0c22",[[-19,5,"rgba(255,225,150,.5)"],[-8,4,"rgba(140,30,40,.5)"],[4,7,"rgba(255,215,140,.42)"],[17,5,"rgba(150,40,60,.5)"]]),
 galassia("#5ff0ff","#3f6bff","#ffffff",9),
 c=>{const g=c.createRadialGradient(0,0,16,0,0,48);g.addColorStop(0,"rgba(255,170,80,.75)");g.addColorStop(.45,"rgba(255,70,130,.35)");g.addColorStop(1,"rgba(150,60,255,0)");c.fillStyle=g;c.fillRect(-50,-50,100,100);c.fillStyle="#000";c.beginPath();c.arc(0,0,16,0,TAU);c.fill();c.save();c.rotate(-.25);[[50,9,5,"rgba(255,90,140,.45)"],[46,7,2.5,"rgba(255,200,110,.85)"],[38,5,1.2,"rgba(255,245,210,.9)"]].forEach(([a,b,w,k])=>{c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.ellipse(0,0,a,b,0,-.35,PI+.35);c.stroke()});c.restore()},
 pianeta(27,"#4fe3c1","#1c7fb8","#08183a",[[-14,6,"rgba(230,255,250,.4)"],[-2,4,"rgba(60,200,120,.55)"],[9,8,"rgba(60,200,120,.4)"],[20,4,"rgba(230,255,250,.35)"]]),
 galassia("#ffd35f","#ff5f7a","#fffbe6",6),
 pianeta(22,"#ff8fc7","#a83a9a","#260a3a",[[-9,4,"rgba(255,225,245,.45)"],[3,6,"rgba(120,60,200,.5)"],[13,3,"rgba(255,225,245,.35)"]],[[44,8,1.6,"rgba(255,215,140,.75)"]])];
const METEORE=[[14,10,13,9,12,11,14,9],[12,14,9,13,10,14,11,13],[10,13,14,10,13,9,12,14]].map(R=>c=>{const p=new Path2D();R.forEach((r,i)=>p.lineTo(Math.cos(i/8*TAU)*r,Math.sin(i/8*TAU)*r));p.closePath();const g=c.createLinearGradient(-12,-12,12,12);g.addColorStop(0,"#b98a72");g.addColorStop(1,"#2a1a22");c.fillStyle=g;c.fill(p);c.fillStyle="rgba(20,8,16,.5)";[[-4,-3,3],[4,4,2.5],[5,-5,1.6]].forEach(([x,y,r])=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fill()})});
export class Sfondo{
 constructor(){this.x=0;this.corpi=[];this.pross=2;this.scie=[];this.prossS=5;this.tinta=0;this.strati=null;this.ult=Math.random()*8|0}
 prepara(){
  const W=1200,H=540,TINTE=["#ffffff","#cfe9ff","#ffd9a8","#ffb3dc","#a9fff0"],strato=(n,a,b)=>{const s=document.createElement("canvas");s.width=W;s.height=H;const c=s.getContext("2d");for(let i=0;i<n;i++){const r=rnd(a,b);c.fillStyle=rgba(TINTE[Math.random()*5|0],rnd(.3,.95));c.fillRect(rnd(0,W-3),rnd(0,H),r,r)}
   return s};
  this.strati=[strato(220,.6,1.2),strato(90,1,1.9),strato(26,1.6,2.8)];
  const g=document.createElement("canvas");g.width=300;g.height=135;const c=g.getContext("2d");c.fillStyle="#03050d";c.fillRect(0,0,300,135);c.globalCompositeOperation="lighter";
  // nebulose: grandi macchie più piccole nuvole sovrapposte
  const M=[[40,30,70,C.n1,.2],[130,110,80,C.n2,.28],[220,40,75,"#3a5bff",.26],[275,115,60,C.n1,.13],[95,38,42,"#ff4fa8",.2],[180,95,44,"#ff7a3d",.13],[255,62,40,"#ff4fc4",.15],[20,112,46,"#2fd48f",.13]];
  for(let i=0;i<26;i++)M.push([rnd(0,300),rnd(0,135),rnd(9,24),["#ff5fb8","#7a6bff","#38d6ff","#ff9a5a"][i%4],rnd(.04,.1)]);
  M.forEach(([x,y,r,col,a])=>[-300,0,300].forEach(o=>{const d=c.createRadialGradient(x+o,y,0,x+o,y,r);d.addColorStop(0,rgba(col,a));d.addColorStop(1,rgba(col,0));c.fillStyle=d;c.fillRect(0,0,300,135)}));
  this.neb=g}
 passo(dt,v){this.x+=v*dt;this.pross-=dt*(.5+v/120);this.prossS-=dt;
  if(this.pross<0){this.pross=rnd(13,21);this.ult=(this.ult+1+(Math.random()*3|0))%CORPI.length;this.corpi.push({i:this.ult,x:1.1,y:rnd(.1,.85),s:rnd(.5,.95),v:rnd(.2,.3)})}
  // comete (rare, coda lunga e colorata) e piccoli gruppi di meteoriti
  if(this.prossS<0){this.prossS=rnd(5,10);if(Math.random()<.5)this.scie.push({k:"c",x:rnd(.4,1.1),y:-.08,vx:-rnd(.13,.2),vy:rnd(.09,.17),s:rnd(.7,1.2),t:0,col:["#5ff0ff","#ff8fd8","#ffc46a","#8effb5"][Math.random()*4|0]});
   else{const y=rnd(-.1,.6),n=2+Math.random()*3|0;for(let i=0;i<n;i++)this.scie.push({k:"m",x:1.06+i*.05+rnd(0,.04),y:y+rnd(-.12,.12),vx:-rnd(.16,.24),vy:rnd(.03,.07),s:rnd(.5,1),t:rnd(0,6),f:Math.random()*3|0})}}
  for(const s of this.scie){s.t+=dt;s.x+=s.vx*dt;s.y+=s.vy*dt}this.scie=this.scie.filter(s=>s.x>-.4&&s.y<1.3);
  for(const b of this.corpi)b.x-=b.v*v*dt/900;this.corpi=this.corpi.filter(b=>b.x>-.15)}
 disegnaScie(c,W,H,k){for(const s of this.scie){const x=s.x*W,y=s.y*H;c.save();c.translate(x,y);
   if(s.k==="c"){const a=Math.atan2(-s.vy*H,-s.vx*W),l=170*s.s*k;c.rotate(a);const g=c.createLinearGradient(0,0,l,0);g.addColorStop(0,rgba(s.col,.6));g.addColorStop(.35,rgba(s.col,.22));g.addColorStop(1,rgba(s.col,0));c.fillStyle=g;const q=5*s.s*k;c.beginPath();c.moveTo(0,-q*.6);c.quadraticCurveTo(l*.4,-q*1.6,l,-q*2.6);c.lineTo(l*.8,0);c.lineTo(l*.94,q*2);c.quadraticCurveTo(l*.4,q*1.2,0,q*.6);c.fill();c.fillStyle="rgba(255,255,255,.8)";c.beginPath();c.arc(0,0,q*.5,0,TAU);c.fill();alone(c,0,0,q*3.2,s.col,.6)}
   else{const m=foglio("met"+s.f,40,40,METEORE[s.f]),z=s.s*k*.8;c.globalAlpha=.6;c.save();c.rotate(Math.atan2(-s.vy*H,-s.vx*W));const g=c.createLinearGradient(0,0,46*z,0);g.addColorStop(0,"rgba(255,150,80,.4)");g.addColorStop(1,"rgba(255,90,60,0)");c.fillStyle=g;c.beginPath();c.moveTo(0,-9*z);c.lineTo(46*z,0);c.lineTo(0,9*z);c.fill();c.restore();c.rotate(s.t*.7);c.drawImage(m,-20*z,-20*z,40*z,40*z)}
   c.restore()}}
 // W,H in pixel del canvas logico; tinta 0 normale, 1 abisso, 2 divino
 disegna(c,W,H,veloce=0){if(!this.strati)this.prepara();
  const k=H/540;c.fillStyle="#03050d";c.fillRect(0,0,W,H);
  const fila=(s,v,w)=>{let x=-((this.x*v*k)%w);if(x>0)x-=w;for(;x<W;x+=w)c.drawImage(s,x,0,w+.5,H)};
  c.globalAlpha=.95;fila(this.neb,.12,1200*k);
  const T=this.tinta;
  if(T>0){const a=T<=1?T:2-T,b=Math.max(0,T-1);if(a>0){alone(c,W*.85,H*.5,H*1.1,"#0c6b52",a*.6);alone(c,W*.3,H*1.05,H*.8,"#3b1470",a*.6)}if(b>0){alone(c,W*.8,H*.5,H*1.2,"#a8741c",b*.55);alone(c,W*.2,H*.2,H*.8,"#5b2a86",b*.5)}}
  fila(this.strati[0],.16,1200*k);
  for(const b of this.corpi){const s=foglio("corpo"+b.i,130,110,CORPI[b.i]),z=b.s*k;c.globalAlpha=.68;c.drawImage(s,b.x*W-65*z,b.y*H-55*z,130*z,110*z)}
  c.globalAlpha=1;this.disegnaScie(c,W,H,k);fila(this.strati[1],.42,1200*k);fila(this.strati[2],1,1200*k);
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
 nera:c=>{const g=c.createRadialGradient(-3,-4,1,0,0,13);g.addColorStop(0,"#3a1a66");g.addColorStop(.7,"#050009");g.addColorStop(1,"#000");const a=c.createRadialGradient(0,0,10,0,0,26);a.addColorStop(0,"rgba(190,110,255,.75)");a.addColorStop(1,"rgba(150,70,255,0)");c.fillStyle=a;c.fillRect(-27,-27,54,54);c.fillStyle=g;c.beginPath();c.arc(0,0,12.5,0,TAU);c.fill();c.strokeStyle="#e9d4ff";c.lineWidth=2;c.stroke();c.strokeStyle="rgba(185,110,255,.9)";c.lineWidth=1.3;c.stroke(via("M1 0Q4-3 0-5Q-6-6-7 0Q-7 7 1 8Q9 7 9-1"));c.fillStyle="#fff";c.beginPath();c.ellipse(-5,-6,2.6,1.6,-.7,0,TAU);c.fill()},
 acida:c=>{const a=c.createRadialGradient(0,0,8,0,0,26);a.addColorStop(0,"rgba(180,255,43,.7)");a.addColorStop(1,"rgba(120,255,20,0)");c.fillStyle=a;c.fillRect(-27,-27,54,54);const g=c.createRadialGradient(-3,-4,1,0,0,13);g.addColorStop(0,"#f2ffc4");g.addColorStop(.5,"#9be81c");g.addColorStop(1,"#1f4a08");c.fillStyle=g;const p=via("M-12 1C-13-8-6-13 1-12C9-12 13-6 12 1C12 6 9 7 8 11C6 14 4 9 0 12C-4 15-5 10-8 9C-11 8-12 5-12 1Z");c.fill(p);c.strokeStyle="#e9ffa0";c.lineWidth=1.8;c.stroke(p);c.strokeStyle="rgba(30,70,5,.8)";c.lineWidth=1.3;c.beginPath();c.arc(4,4,3.4,0,TAU);c.moveTo(-3.500,7);c.arc(-5,7,1.5,0,TAU);c.moveTo(7.200,-4);c.arc(6,-4,1.200,0,TAU);c.stroke()},
 rosa:c=>{const a=c.createRadialGradient(0,0,8,0,0,27);a.addColorStop(0,"rgba(255,111,216,.8)");a.addColorStop(1,"rgba(255,80,200,0)");c.fillStyle=a;c.fillRect(-28,-28,56,56);c.fillStyle="#5a1048";c.beginPath();c.arc(0,0,12.5,0,TAU);c.fill();c.strokeStyle="#ffc2ee";c.lineWidth=2;c.stroke();const p=new Path2D();for(let i=0;i<10;i++){const g=-PI/2+i/10*TAU,r=i%2?3.4:8;p.lineTo(Math.cos(g)*r,Math.sin(g)*r)}p.closePath();c.fillStyle="#ff9be6";c.fill(p);c.strokeStyle="#fff";c.lineWidth=1.1;c.stroke(p)},
 plasma:c=>{const a=c.createRadialGradient(0,0,4,0,0,24);a.addColorStop(0,"rgba(255,125,74,.85)");a.addColorStop(1,"rgba(255,90,60,0)");c.fillStyle=a;c.fillRect(-26,-26,52,52);c.fillStyle="#fff1dc";c.beginPath();c.arc(0,0,7.5,0,TAU);c.fill();c.strokeStyle="#ff7d4a";c.lineWidth=2.4;c.stroke()}};
export function colpo(c,b,t){const s=foglio("k"+b.k,56,56,COLPI[b.k]),z=b.r/(b.k==="plasma"?8.5:12.5),v=Math.hypot(b.vx,b.vy),st=clamp(v/1600,0,.22)+Math.sin(t*14+b.s)*.05,n=Math.min(1,b.t*7+.3);
 c.save();c.translate(b.x,b.y);const a=Math.atan2(b.vy,b.vx);c.rotate(a);c.scale(z*(1+st)*n,z*(1-st)*n);c.rotate(b.k==="rosa"?t*3:-a);c.drawImage(s,-28,-28,56,56);c.restore()}
export function sparo(c,s){const f=foglio("sparo",56,20,c=>{const g=c.createLinearGradient(-26,0,22,0);g.addColorStop(0,rgba(C.n1,0));g.addColorStop(1,rgba(C.n1,.8));c.fillStyle=g;c.fill(via("M-26 0Q8-9 18-6Q26 0 18 6Q8 9-26 0Z"));c.fillStyle="#fff";c.fill(via("M-6 0Q10-4 17-3Q22 0 17 3Q10 4-6 0Z"));c.strokeStyle=C.n1;c.lineWidth=1.2;c.stroke(via("M-6 0Q10-6 18-4.500Q24 0 18 4.500Q10 6-6 0Z"))});
 const n=Math.min(1,.4+s.t*10);c.save();c.translate(s.x,s.y);c.rotate(Math.atan2(s.vy,s.vx));c.scale(n*1.05,1.2);c.drawImage(f,-28,-10,56,20);c.restore()}

// ---------------------------------------------------------------- nemici
// pilota alieno: una sagoma scura con due occhi vuoti che si accendono, nient'altro
function pilota(c,e,lx,ly,s=1){
 c.save();c.scale(s,s);
 neon(c,via("M0-25C11-25 14-15 11-7C9-1 5 3 4 8H-4C-5 3-9-1-11-7C-14-15-11-25 0-25Z"),"#5fae9c",1.2,"#0a1f22");
 const ira=e.ira||0,chiuso=(e.t%4.3)<.12?.12:1;
 for(const d of[-1,1]){c.save();c.translate(d*5,-11+ly*.8);c.rotate(d*-.5);c.fillStyle="#010405";c.beginPath();c.ellipse(0,0,3.6,6*chiuso,0,0,TAU);c.fill();c.fillStyle=rgba(ira>.2?C.rosso:"#d9fff3",.85+ira*.15);c.beginPath();c.ellipse(lx*.9,ly*1.4,.9+ira*.5,(1.5+ira*1.6)*chiuso,0,0,TAU);c.fill();c.restore()}
 if(ira>.2)alone(c,0,-11,15,C.rosso,ira*.55);c.restore()}
const SC=via("M-46 2C-38-8-22-13 0-13C22-13 38-8 46 2C38 10 20 15 0 15C-20 15-38 10-46 2Z"),SB=via("M-46 2C-26 8 26 8 46 2"),SD=via("M-21-11C-22-34-10-43 0-43C10-43 22-34 21-11C10-7-10-7-21-11Z"),SF=via("M-16 14C-12 21 12 21 16 14");
export function disco(c,e,lx,ly){
 const col=C.viola;alone(c,0,20,34,col,.35+e.ira*.4);
 c.save();c.translate(0,-11);pilota(c,e,lx,ly,.8);c.restore();
 c.save();c.fillStyle="rgba(160,220,255,.1)";c.fill(SD);c.strokeStyle="rgba(190,235,255,.85)";c.lineWidth=1.5;c.stroke(SD);c.lineWidth=2;c.strokeStyle="rgba(255,255,255,.7)";c.stroke(via("M-15-19C-15-29-10-35-6-37"));c.restore();
 neon(c,SF,col,1.8,"#1b1036");
 const g=c.createLinearGradient(0,-13,0,15);g.addColorStop(0,"#4a3480");g.addColorStop(.5,"#1a1238");g.addColorStop(1,"#0b0820");neon(c,SC,col,2,g);c.strokeStyle=rgba(col,.7);c.lineWidth=1.2;c.stroke(SB);
 for(let i=0;i<5;i++){const x=-30+i*15,on=(Math.floor(e.t*8)+i)%5===0||e.ira>.6;c.fillStyle=on?C.sole:"#5a4a1c";c.beginPath();c.ellipse(x,7.5-Math.abs(i-2)*1.6,3,2.2,0,0,TAU);c.fill();if(on)alone(c,x,7,9,C.sole,.7)}
 if(e.ira>0){alone(c,-20,18,12+e.ira*20,C.fuoco,e.ira);c.fillStyle="#fff1dc";c.beginPath();c.arc(-20,18,e.ira*6,0,TAU);c.fill()}}
// squalo razzo: fusoliera da squalo con livrea fissa, pinne, branchie e motore; nessuna mimica
const AC=via("M-66-3C-46-17-18-21 8-19C28-17 44-11 54-6V8C42 13 24 17 6 17C-12 18-30 16-42 11L-50 7C-56 4-62 1-66-3Z"),PDORS=via("M-6-19C2-32 14-42 27-45C22-34 23-26 29-16Z"),PPETT=via("M-8 13C-2 26 8 36 24 40C19 30 18 22 20 14Z"),CODA=via("M48-6C56-18 64-32 78-40C73-24 72-14 74 1C73 14 75 24 80 36C66 30 56 18 48 8Z"),
 PANCIA=via("M-50 7C-30 6-6 9 14 8C30 7 44 5 54 4V8C42 13 24 17 6 17C-12 18-30 16-42 11Z"),FAUCI=via("M-53 6C-46 2-38 1-29 3C-34 8-40 11-44 11Z"),DENTI=via("M-50 4.500L-48 8L-45.500 3L-43 7.500L-40.500 2.300L-38 6.500L-35.500 2L-33 5L-31 3");
export function ariete(c,e){
 const col="#7fb4d8",f=e.ira||0;
 if(e.corsa){alone(c,72,0,48,C.fuoco,.95);c.fillStyle=rgba(C.fuoco,.8);c.fill(via(`M60-9Q${104+rnd(0,34)} 0 60 11Z`));c.fillStyle="#fff";c.fill(via(`M60-4Q${80+rnd(0,18)} 1 60 6Z`))}else alone(c,64,1,14+f*24,C.fuoco,.55+f*.45);
 neon(c,CODA,col,1.8,"#132a40");neon(c,PDORS,col,1.8,"#17324b");
 const g=c.createLinearGradient(0,-20,0,17);g.addColorStop(0,"#4a7896");g.addColorStop(.5,"#1c3a55");g.addColorStop(1,"#0a1626");neon(c,AC,col,2,g);
 c.fillStyle="rgba(214,232,240,.5)";c.fill(PANCIA);
 // pannelli, rivetti e branchie
 c.strokeStyle=rgba("#cfe8f8",.5);c.lineWidth=1.1;c.stroke(via("M20-18C24-6 24 6 20 16M38-14C41-4 41 6 38 12M-20-19C-8-14 6-13 20-13"));c.strokeStyle="#07121f";c.lineWidth=2;c.stroke(via("M-14-7Q-10 0-14 7M-7-7Q-3 0-7 7M0-7Q4 0 0 7"));
 c.fillStyle=rgba("#cfe8f8",.6);[24,29,34].forEach(x=>{c.fillRect(x,-9,1.4,1.4);c.fillRect(x,6,1.4,1.4)});
 // ugello
 neon(c,via("M52-8H61L64-11V13L61 10H52Z"),"#ff9a63",1.5,"#2a1214");
 // fauci socchiuse e occhio nero, fissi come una pittura di guerra
 c.fillStyle="#14040a";c.fill(FAUCI);c.strokeStyle="#e8f2f6";c.lineWidth=1.3;c.stroke(DENTI);
 c.fillStyle="#010307";c.beginPath();c.ellipse(-33,-6,3.600,2.900,0,0,TAU);c.fill();c.strokeStyle=f>.1?C.rosso:"#9cc6e0";c.lineWidth=1.1;c.stroke();if(f>.1)alone(c,-33,-6,6+f*12,C.rosso,f);
 neon(c,PPETT,col,1.8,"#17324b")}
const MC=via("M-30 6C-34-26-16-42 0-42C16-42 34-26 30 6C26 12 20 4 15 9C10 14 5 6 0 10C-5 14-10 6-15 9C-20 12-26 12-30 6Z");
const mb=[];
export function medusa(c,e,lx,ly){
 const col=C.mare,b=e.batt;alone(c,0,-14,54,col,.28);
 for(let i=0;i<5;i++){const x=-20+i*10;tentacolo(c,curva(mb,x,6,PI/2+(i-2)*-.1+.35*b+.25,48+(i%2)*14+b*16,8,5,1,.55,4.5,e.t*5+i*1.1),{col:i%2?col:mix(col,C.n1,.5),f:"#0a3a34",w:1.4})}
 c.save();c.scale(1+b*.16,1-b*.16);
 const g=c.createRadialGradient(-8,-24,3,0,-12,40);g.addColorStop(0,"rgba(120,255,215,.75)");g.addColorStop(.6,"rgba(14,82,74,.85)");g.addColorStop(1,"rgba(6,34,40,.92)");neon(c,MC,col,2,g);
 c.strokeStyle=rgba("#d8fff2",.7);c.lineWidth=2;c.stroke(via("M-20-18C-18-28-11-34-5-36"));c.fillStyle=rgba(C.acido,.6);[[14,-30,3.5],[20,-20,2.5],[6,-35,2]].forEach(([x,y,r])=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fill()});
 // dentro la campana: un nucleo e una fila di piccoli occhi che non battono mai le palpebre
 c.strokeStyle=rgba("#a8ffe6",.35);c.lineWidth=1.2;c.stroke(via("M-14-28C-10-20-12-10-18-2M0-32C2-20 0-10 0 2M14-28C10-20 12-10 18-2"));
 [[-15,-9,2.6],[-5,-13,3.6],[7,-12,3.2],[16,-7,2.2]].forEach(([x,y,r],i)=>{c.fillStyle="#010807";c.beginPath();c.ellipse(x,y,r*1.5,r*1.9,0,0,TAU);c.fill();const k=e.ira>.2?C.rosso:"#eafff6";c.fillStyle=rgba(k,.9);c.beginPath();c.ellipse(x+lx*r*.5,y+ly*r*.6,r*.42,r*.85,0,0,TAU);c.fill();if(e.ira>.2)alone(c,x,y,r*4,C.rosso,e.ira*.7)});c.restore()}
// polpo ciclope: sta aggrappato al bordo (su=1 dall'alto, -1 dal basso)
const PC=via("M-40-30C-50 6-34 34-14 38C-8 30 8 30 14 38C34 34 50 6 40-30Z");
export function polpo(c,e,lx,ly,su){
 const col=C.sole;alone(c,0,6,64,col,.22);
 for(let i=0;i<6;i++){const s=i<3?-1:1,j=i%3;tentacolo(c,curva(mb,s*(16+j*11),-20+j*8,PI/2-s*(.65+j*.34),52+j*10,9,9,2,.5,4,e.t*3+i*1.4,s*(1.5)),{col,f:"#3a2408",w:1.6,ven:s})}
 const g=c.createRadialGradient(-10,-6,4,0,4,54);g.addColorStop(0,"#b06a14");g.addColorStop(.55,"#4a2608");g.addColorStop(1,"#160a06");neon(c,PC,col,2,g);
 c.fillStyle=rgba("#fff0a8",.45);[[-28,-8,4],[-30,6,2.500],[28,-12,4.500],[31,4,2.500]].forEach(([x,y,r])=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fill()});
 // un solo occhio enorme, velato e venato, con la pupilla a fessura orizzontale
 const ap=.62+e.ira*.38;c.fillStyle="#120404";c.beginPath();c.ellipse(0,5,22,19*ap+2,0,0,TAU);c.fill();
 const og=c.createRadialGradient(0,5,2,0,5,20);og.addColorStop(0,"#f6d98a");og.addColorStop(.6,"#b8741c");og.addColorStop(1,"#4a1a0c");const op=ell(0,5,19.500,16.500*ap);c.fillStyle=og;c.fill(op);c.save();c.clip(op);
 c.strokeStyle="rgba(130,20,20,.65)";c.lineWidth=1;c.stroke(via("M-20 0L-12 3L-9 1M-19 12L-12 9M20 1L13 4L10 2M19 13L12 10M-4 21L-3 15"));
 c.fillStyle="#060103";c.beginPath();c.ellipse(lx*5,5+ly*su*4,8.500-e.ira*2,2.600+e.ira*2.400,0,0,TAU);c.fill();c.restore();c.strokeStyle=col;c.lineWidth=1.8;c.stroke(op);
 c.strokeStyle=rgba(col,.5);c.lineWidth=1.3;c.stroke(via("M-27-6C-16-18 16-18 27-6M-26 18C-14 29 14 29 26 18M-20 26C-10 33 10 33 20 26"))}
// nave madre
const NC=via("M-130 6C-108-18-64-32 0-32C64-32 108-18 130 6C108 28 60 42 0 42C-60 42-108 28-130 6Z"),NS=via("M-84-24C-70-46-40-56 0-56C40-56 70-46 84-24C50-34-50-34-84-24Z"),ND=via("M-34-52C-36-90-16-104 0-104C16-104 36-90 34-52C18-46-18-46-34-52Z");
export function madre(c,e,lx,ly){
 const col=mix(C.viola,"#ff5a7a",e.ira);
 if(e.raggio>0){const l=e.raggio,g=c.createLinearGradient(0,40,0,420);g.addColorStop(0,rgba(C.acido,.75*l));g.addColorStop(1,rgba(C.acido,.12*l));const w=e.largo;c.fillStyle=g;c.beginPath();c.moveTo(-26,38);c.lineTo(26,38);c.lineTo(w,440);c.lineTo(-w,440);c.fill();c.strokeStyle=rgba("#efffc0",l);c.lineWidth=2;c.beginPath();c.moveTo(-26,38);c.lineTo(-w,440);c.moveTo(26,38);c.lineTo(w,440);c.stroke();c.lineWidth=1.5;for(let i=0;i<7;i++){const u=((e.t*1.4+i/7)%1),y=lerp(40,440,u),q=lerp(26,w,u);c.strokeStyle=rgba(C.acido,(1-u)*.8*l);c.beginPath();c.ellipse(0,y,q,q*.16,0,0,TAU);c.stroke()}}
 alone(c,0,44,90,e.carica>0?C.acido:col,.35+(e.carica||0)*.6);
 c.save();c.translate(0,-62);pilota(c,e,lx,ly,1.5);
 c.restore();
 c.fillStyle="rgba(170,225,255,.1)";c.fill(ND);c.strokeStyle="rgba(200,238,255,.85)";c.lineWidth=1.8;c.stroke(ND);c.strokeStyle="rgba(255,255,255,.75)";c.lineWidth=2.5;c.stroke(via("M-24-66C-25-82-17-93-10-97"));
 neon(c,NS,col,2,"#2c1c56");
 const g=c.createLinearGradient(0,-32,0,42);g.addColorStop(0,"#56409a");g.addColorStop(.5,"#1c1440");g.addColorStop(1,"#0a0720");neon(c,NC,col,2.2,g);
 c.strokeStyle=rgba(col,.6);c.lineWidth=1.3;c.stroke(via("M-130 6C-70 24 70 24 130 6M-70-27C-60-10-60 20-56 37M70-27C60-10 60 20 56 37"));
 for(let i=0;i<9;i++){const x=-100+i*25,y=14-Math.abs(i-4)*3.2,on=(Math.floor(e.t*10)+i)%3===0;c.fillStyle=on?C.sole:"#5a4a1c";c.beginPath();c.ellipse(x,y,4.500,3.200,0,0,TAU);c.fill();if(on)alone(c,x,y,14,C.sole,.7)}
 // oblò bui: ogni tanto qualcosa guarda fuori
 [-38,0,38].forEach((x,i)=>{neon(c,ell(x,-10,10,8),"#cfe8ff",1.3,"#04080f");const k=Math.sin(e.t*.9+i*2.1);if(k>-.2){c.fillStyle=rgba(e.ira>.3?C.rosso:"#d9fff3",Math.min(.9,k+.2));for(const d of[-3,3]){c.beginPath();c.ellipse(x+d+lx*1.5,-10+ly,1.100,2,d*-.12,0,TAU);c.fill()}}});
 neon(c,ell(0,40,28,7),C.acido,1.8,"#14300a")}
export function batteria(c,t){c.save();c.rotate(Math.sin(t*3)*.18);const s=1+Math.sin(t*6)*.05;c.scale(s,1/s);alone(c,0,0,38,"#7dff9a",.6);neon(c,via("M-10-15H-4V-20H4V-15H10Q14-15 14-11V14Q14 18 10 18H-10Q-14 18-14 14V-11Q-14-15-10-15Z"),"#7dff9a",2,"#0c3520");c.fillStyle="#d8ffe2";c.fill(via("M0 4.500L-6.500-2C-9.500-5-5.500-9.500-2-7.500L0-5.500L2-7.500C5.500-9.500 9.500-5 6.500-2Z"));c.strokeStyle="#7dff9a";c.lineWidth=1.500;c.stroke(via("M-6 10H6M-6 14H6"));c.restore()}
