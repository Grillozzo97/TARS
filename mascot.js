// BOTO: mascotte 3D originale (three.js, incluso in lib/). Un obelisco esagonale
// a tre segmenti articolati che fluttua sopra le schede, con visore espressivo,
// due "mani" fluttuanti e un cristallo-antenna che cambia colore con l'umore.
import * as THREE from "./lib/three.module.min.js";

const cv=document.getElementById("bot");
let R;
try{R=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true})}catch(e){cv.style.display="none"}
if(R){
R.setPixelRatio(Math.min(devicePixelRatio||1,2));
R.outputColorSpace=THREE.SRGBColorSpace;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,.1,50);
cam.position.set(0,1.1,7.2);cam.lookAt(0,.75,0);

const css=()=>getComputedStyle(document.documentElement);
let neon=new THREE.Color(css().getPropertyValue("--neon").trim()||"#3ff0ff"),neon2=new THREE.Color(css().getPropertyValue("--neon2").trim()||"#ff3fd8");

scene.add(new THREE.HemisphereLight(0xbfe8ff,0x10051f,1.1));
const key=new THREE.DirectionalLight(0xffffff,2.2);key.position.set(2.5,4,5);scene.add(key);
const rimA=new THREE.PointLight(neon,30,12);rimA.position.set(-2.4,1.5,-1.5);scene.add(rimA);
const rimB=new THREE.PointLight(neon2,26,12);rimB.position.set(2.4,.4,-1.2);scene.add(rimB);

const metal=new THREE.MeshStandardMaterial({color:0x2a3346,metalness:.75,roughness:.32});
const metalL=new THREE.MeshStandardMaterial({color:0x8a97ad,metalness:.85,roughness:.25});
const glowM=new THREE.MeshBasicMaterial({color:neon});
const edgeM=new THREE.LineBasicMaterial({color:neon,transparent:true,opacity:.85});
function edges(mesh){const l=new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry,20),edgeM);mesh.add(l);return mesh}

const bot=new THREE.Group();scene.add(bot);
const body=new THREE.Group();bot.add(body);
// tre segmenti esagonali che si restringono verso il basso (forma a trottola/obelisco)
const segDefs=[{rt:.42,rb:.26,h:.55,y:.28},{rt:.52,rb:.42,h:.5,y:.86},{rt:.58,rb:.52,h:.72,y:1.5}];
const segsM=segDefs.map((d,i)=>{const m=edges(new THREE.Mesh(new THREE.CylinderGeometry(d.rt,d.rb,d.h,6,1),i===2?metal:metal));m.position.y=d.y;m.rotation.y=Math.PI/6;body.add(m);return m});
// anelli luminosi tra i segmenti
[.57,1.13].forEach((y,i)=>{const r=new THREE.Mesh(new THREE.TorusGeometry(i?.5:.41,.025,8,6),glowM);r.rotation.x=Math.PI/2;r.rotation.z=Math.PI/6;r.position.y=y;body.add(r)});
// punta inferiore e cappello
// fondo chiuso con un disco luminoso (niente punta)
const base=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.02,6),glowM);base.position.y=0;base.rotation.y=Math.PI/6;body.add(base);
const cap=edges(new THREE.Mesh(new THREE.CylinderGeometry(.36,.58,.16,6),metalL));cap.position.y=1.94;cap.rotation.y=Math.PI/6;body.add(cap);
// visore con faccia disegnata su texture: una fascia sagomata sulle tre facce
// frontali del segmento superiore, figlia del segmento stesso, cosi' segue
// rotazioni e torsioni della testa senza sporgere dal profilo esagonale
const FW=512,FH=128,fc=document.createElement("canvas");fc.width=FW;fc.height=FH;const fx=fc.getContext("2d"),ftex=new THREE.CanvasTexture(fc);ftex.colorSpace=THREE.SRGBColorSpace;ftex.anisotropy=4;
const head=segsM[2],hd=segDefs[2],vy0=-.18,vy1=.24,rAt=y=>(hd.rb+(hd.rt-hd.rb)*(y+hd.h/2)/hd.h)*1.012;
// 3 spicchi da 60 gradi allineati agli spigoli: nel sistema locale del segmento la faccia frontale va da -60 a 0 gradi
const visor=new THREE.Mesh(new THREE.CylinderGeometry(rAt(vy1),rAt(vy0),vy1-vy0,3,1,true,-Math.PI*2/3,Math.PI),
 new THREE.MeshBasicMaterial({map:ftex,transparent:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
visor.position.y=(vy0+vy1)/2;head.add(visor);
// antenna: cristallo che ruota
const gem=new THREE.Mesh(new THREE.OctahedronGeometry(.13),new THREE.MeshStandardMaterial({color:neon2,emissive:neon2,emissiveIntensity:1.4,metalness:.2,roughness:.2}));gem.position.y=2.28;body.add(gem);
// anelli che fluttuano intorno al corpo, inclinati e in rotazione
// mani fluttuanti (piastre esagonali)
const hands=[-1,1].map(s=>{const h=edges(new THREE.Mesh(new THREE.CylinderGeometry(.17,.17,.07,6),metalL));h.rotation.z=Math.PI/2;h.position.set(s*.92,1.0,0);bot.add(h);return h});
// alone sotto i piedi (proiezione olografica)
const halo=new THREE.Mesh(new THREE.RingGeometry(.25,.6,48),new THREE.MeshBasicMaterial({color:neon,transparent:true,opacity:.35,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false}));
halo.rotation.x=-Math.PI/2;halo.position.y=-.55;scene.add(halo);
const beam=new THREE.Mesh(new THREE.CylinderGeometry(.62,.25,1.0,24,1,true),new THREE.MeshBasicMaterial({color:neon,transparent:true,opacity:.07,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false}));
beam.position.y=-.05;scene.add(beam);

// --- faccia ---
// volto a riposo: sguardo severo se è molto serio e senza umorismo, sorridente se è l'opposto
function riposo(){return inGioco?"idle":serio>.8&&umor<.35?"serious":umor>.8&&serio<.35?"happy":"idle"}
let expr="idle",exprUntil=0,talkUntil=0,blinkAt=performance.now()+2500,look=[0,0];
function rr(x,y,w,h,r){fx.beginPath();fx.roundRect(x,y,w,h,r);fx.fill()}
let faceK="";
function face(t){
 // ridisegnare la faccia costa (sfocature e texture): si fa solo quando cambia qualcosa
 const dorme=t>blinkAt&&t<blinkAt+130,K=t<talkUntil?"":[t<exprUntil?expr:riposo(),dorme,Math.round(look[0]*12),Math.round(look[1]*12),neon.getHex()].join();
 if(K&&K===faceK&&t<=blinkAt+130)return;faceK=K;
 fx.clearRect(0,0,FW,FH);fx.fillStyle="#04101c";rr(36,6,FW-72,FH-12,40);
 fx.save();fx.translate(128,0);
 const c="#"+neon.getHexString();fx.fillStyle=c;fx.strokeStyle=c;fx.shadowColor=c;fx.shadowBlur=14;fx.lineWidth=9;fx.lineCap="round";
 const blink=t>blinkAt&&t<blinkAt+130;if(t>blinkAt+130)blinkAt=t+2500+Math.random()*3500;
 const ex=look[0]*10,ey=look[1]*6,e=t<exprUntil?expr:riposo();
 [[78,-1],[178,1]].forEach(([x,s])=>{x+=ex;const y=52+ey;
  if(blink){rr(x-26,y-3,52,7,3);return}
  if(e==="happy"){fx.beginPath();fx.arc(x,y+12,22,Math.PI*1.15,Math.PI*1.85);fx.stroke();return}
  if(e==="think"){rr(x-26,y-4+(s>0?-8:4),52,9,4);return}
  if(e==="wow"){fx.beginPath();fx.arc(x,y,20,0,7);fx.fill();return}
  if(e==="serious"){rr(x-26,y-6,52,12,4);return}
  // espressioni usate nel videogioco: grinta, colpo subito, fuori combattimento
  if(e==="grinta"){fx.beginPath();fx.moveTo(x-21,y-(s<0?20:4));fx.lineTo(x+21,y-(s<0?4:20));fx.lineTo(x+19,y+15);fx.quadraticCurveTo(x,y+23,x-19,y+15);fx.closePath();fx.fill();return}
  if(e==="ahi"){fx.beginPath();fx.moveTo(x+s*16,y-17);fx.lineTo(x-s*14,y);fx.lineTo(x+s*16,y+17);fx.stroke();return}
  if(e==="ko"){fx.beginPath();fx.moveTo(x-16,y-16);fx.lineTo(x+16,y+16);fx.moveTo(x+16,y-16);fx.lineTo(x-16,y+16);fx.stroke();return}
  rr(x-18,y-20,36,40,14)});
 // bocca: onda quando parla
 const talking=t<talkUntil;fx.lineWidth=5;fx.beginPath();
 for(let i=0;i<=40;i++){const x=88+i*2,a=talking?Math.sin(i*.6+t*.03)*Math.sin(i/40*Math.PI)*(6+4*Math.sin(t*.017)):(e==="happy"?Math.sin(i/40*Math.PI)*6:0);i?fx.lineTo(x,102+a):fx.moveTo(x,102+a)}
 fx.stroke();fx.restore();
 fx.globalCompositeOperation="source-atop";fx.fillStyle="rgba(0,0,0,.25)";for(let y=0;y<FH;y+=4)fx.fillRect(0,y,FW,1);fx.globalCompositeOperation="source-over";
 ftex.needsUpdate=true}

// --- scia olografica pixellata ---
// Mentre BOTO vola, ogni due fotogrammi si "fotografa" il canvas 3D a bassa
// risoluzione, lo si tinge col colore neon e lo si ridisegna a blocchi sul
// canvas #trail, con bande orizzontali sfasate (glitch) che svaniscono; in più
// pixel quadrati si staccano dal corpo e si spengono tremolando.
const tc=document.getElementById("trail"),tx=tc&&tc.getContext("2d"),PX=5;
let ghosts=[],bits=[],tW=0,tH=0,gN=0,trailOn=false;
function tsize(){if(!tc)return;tW=tc.width=Math.max(1,Math.round(tc.clientWidth));tH=tc.height=Math.max(1,Math.round(tc.clientHeight))}
function snap(t){
 const w=Math.ceil(tW/PX),h=Math.ceil(tH/PX),g=document.createElement("canvas");g.width=w;g.height=h;const c=g.getContext("2d");
 c.drawImage(cv,0,0,w,h);c.globalCompositeOperation="source-atop";c.fillStyle="#"+(gN++%2?neon2:neon).getHexString();c.globalAlpha=.7;c.fillRect(0,0,w,h);
 ghosts.push({g,t,seed:Math.random()*1e3});if(ghosts.length>9)ghosts.shift()}
const _v=new THREE.Vector3();
function emit(t,n){
 _v.set(bot.position.x,bot.position.y+1.1,0).project(cam);const cx=(_v.x+1)/2*tW,cy=(1-_v.y)/2*tH,hw=tW/cam.aspect*.11;
 for(let i=0;i<n;i++){const r=Math.random();bits.push({x:cx+(Math.random()-.5)*hw*2,y:cy+(Math.random()-.5)*hw*3.2,vx:(Math.random()-.5)*.04-glDir*.05,vy:(Math.random()-.3)*.03,t,life:500+Math.random()*600,c:r<.45?"#"+neon.getHexString():r<.85?"#"+neon2.getHexString():"#ffffff",s:PX*(Math.random()<.25?2:1)})}
 if(bits.length>260)bits.splice(0,bits.length-260)}
function drawTrail(t){
 if(!tx)return;if(!ghosts.length&&!bits.length){if(trailOn){tx.clearRect(0,0,tW,tH);trailOn=false}return}
 trailOn=true;tx.clearRect(0,0,tW,tH);tx.imageSmoothingEnabled=false;
 ghosts=ghosts.filter(o=>t-o.t<650);
 ghosts.forEach(o=>{const a=1-(t-o.t)/650,w=o.g.width,h=o.g.height,band=3;
  for(let y=0;y<h;y+=band){const j=Math.sin(o.seed+y*1.7+t*.02)>.75?Math.round((Math.random()-.5)*4):0;
   tx.globalAlpha=a*a*(.32+.18*((y/band)%2));tx.drawImage(o.g,0,y,w,band,j*PX,y*PX,w*PX,band*PX)}});
 bits=bits.filter(b=>t-b.t<b.life);
 bits.forEach(b=>{const k=(t-b.t)/b.life,dt=t-b.t;if(Math.random()<.18)return;
  tx.globalAlpha=(1-k)*.9;tx.fillStyle=b.c;tx.fillRect(Math.round((b.x+b.vx*dt)/PX)*PX,Math.round((b.y+b.vy*dt)/PX)*PX,b.s,b.s)});
 tx.globalAlpha=1}

// --- stato e animazione ---
let targetYaw=0,yaw=0,hop=0,spin=0,serio=.7,umor=.6,gl=null,glDir=0,fn=0,lt=0,px=0,py=0,vx=0,vy=0,bank=0;const homeEl=document.getElementById("home");
let inGioco=false;
// vivacità dei movimenti (1 con i cursori predefiniti): quasi fermo se è serio, ondeggia di più se è scherzoso
let viv=1;const vivacita=()=>Math.max(.25,Math.min(1.85,1+(umor-.6)*.9-(serio-.7)*.7));
function size(){if(inGioco)return;const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();tsize()}
new ResizeObserver(size).observe(cv);size();
const still=matchMedia("(prefers-reduced-motion: reduce)").matches;
// volo: arco verso il lato della scheda scelta e ritorno al centro, inclinandosi in curva
function glide(dir){gl={t0:performance.now(),dir:dir||1,dur:still?700:1500};glDir=gl.dir}
function frame(t){requestAnimationFrame(frame);if(!inGioco&&!homeEl.hidden&&!document.hidden)passo(t)}
function passo(t){
 const s=(still?.25:1)*viv,bob=Math.sin(t*.0016)*.08*s;
 const dt=Math.min(.05,lt?(t-lt)/1000:.016);lt=t;viv+=(vivacita()-viv)*(1-Math.exp(-dt*3));
 // il percorso del volo è solo un bersaglio: BOTO lo insegue con una molla
 // smorzata, così ogni partenza, curva e arrivo risulta morbido anche se si
 // cambia scheda a metà volo
 let gx=0,gy=0,fly=false;
 if(gl){const p=Math.min(1,(t-gl.t0)/gl.dur),q=p*p*(3-2*p),e=Math.sin(Math.PI*q),half=Math.tan(15*Math.PI/180)*7.2*cam.aspect,A=Math.max(.4,Math.min(1.15,half-1.25))*(still?.4:1);
  gx=gl.dir*A*e;gy=.3*e;fly=p<.92;if(p>=1)gl=null}
 const K=still?120:38,C=2*Math.sqrt(K);vx+=((gx-px)*K-vx*C)*dt;vy+=((gy-py)*K-vy*C)*dt;px+=vx*dt;py+=vy*dt;
 const sm=k=>1-Math.exp(-dt*k);
 bank+=(Math.max(-.45,Math.min(.45,-vx*.22))-bank)*sm(8);
 yaw+=(targetYaw-yaw)*sm(5);bot.rotation.y=yaw+Math.sin(t*.0005)*.18*s+spin+vx*.12;spin*=Math.exp(-dt*4);
 bot.rotation.z=bank;
 hop*=Math.exp(-dt*6);bot.position.x=px;bot.position.y=bob+hop+py;halo.position.x=beam.position.x=px;beam.material.opacity=.07*(1-Math.min(1,py*2.5));
 fly=fly||Math.abs(vx)>.25;
 // segmenti articolati: piccole torsioni sfasate
 segsM.forEach((m,i)=>{m.rotation.y=Math.PI/6+Math.sin(t*.0011+i*1.3)*.12*s*(t<talkUntil?2:1)});
 hands.forEach((h,i)=>{const sd=i?1:-1;h.position.y=1.0+Math.sin(t*.002+i*2)*.1*s+(t<exprUntil&&expr==="happy"?.25:0);h.position.x=sd*(.92+Math.sin(t*.0013+i)*.05);h.rotation.x=t*.001*sd});
 gem.rotation.y=t*.002;gem.position.y=2.28+Math.sin(t*.003)*.04;
 halo.material.opacity=.25+Math.sin(t*.004)*.08;halo.scale.setScalar(1-bob*.8);
 face(t);R.render(scene,cam);
 if(fly&&!still){fn++;if(fn%2===0)snap(t);emit(t,4)}
 drawTrail(t)}
requestAnimationFrame(frame);

function tint(){const st=css();neon.set(st.getPropertyValue("--neon").trim()||"#3ff0ff");neon2.set(st.getPropertyValue("--neon2").trim()||"#ff3fd8");
 glowM.color.copy(neon);edgeM.color.copy(neon);rimA.color.copy(neon);rimB.color.copy(neon2);halo.material.color.copy(neon);beam.material.color.copy(neon);mood(serio,umor)}
// umore: il cristallo va dal colore neon (serio) all'ambra (scherzoso)
function mood(se,um){serio=se;umor=um;const c=new THREE.Color(neon).lerp(new THREE.Color("#ffb43f"),Math.max(0,Math.min(1,um-se*.5+.3)));gem.material.color.copy(c);gem.material.emissive.copy(c)}

// --- videogioco (gioco/) ---
// Durante il gioco lo stesso BOTO viene disegnato in un riquadro quadrato, con
// la stessa inquadratura verticale della home, e il gioco lo copia nel suo
// canvas: così il passaggio dalla home al gioco non ha stacchi.
let latoG=0,partenza=0;
function gioca(on){inGioco=on;latoG=0;
 if(on){partenza=yaw;ghosts=[];bits=[];drawTrail(0);gl=null;px=py=vx=vy=0;bank=0;spin=0}
 else{halo.visible=beam.visible=true;hands.forEach(h=>{h.position.z=0});look=[0,0];bot.scale.set(1,1,1);lt=0;yaw=targetYaw;size();passo(performance.now())}} // subito un fotogramma: niente sfarfallio
// o: lato (pixel), yaw, espr, alone (0..1), mira (0..1 mano che spara), colpo (rinculo),
// casa (0..1: quanto la posa coincide con quella di riposo della home, per gli scambi senza stacchi)
function posa(o){
 const t=performance.now(),l=Math.max(64,Math.round(o.lato/32)*32);
 if(l!==latoG){latoG=l;const r=R.getPixelRatio();R.setSize(l/r,l/r,false);cam.aspect=1;cam.updateProjectionMatrix()}
 const q=o.casa||0,s=(still?.25:1)*viv,mix=(a,b)=>a+(b-a)*q,bob=Math.sin(t*.0016)*.08*s;
 bot.position.set(0,bob*q,0);bot.rotation.set(0,o.yaw+((o.arrivo?targetYaw:partenza)+Math.sin(t*.0005)*.18*s)*q,0);
 halo.position.x=beam.position.x=0;halo.visible=beam.visible=o.alone>.01;halo.material.opacity=mix(.3,.25+Math.sin(t*.004)*.08)*o.alone;beam.material.opacity=.07*o.alone;halo.scale.setScalar(1-bob*.8*q);
 segsM.forEach((m,i)=>{m.rotation.y=Math.PI/6+mix(Math.sin(t*.003+i*1.3)*.1,Math.sin(t*.0011+i*1.3)*.12*s)});
 hands.forEach((h,i)=>{const sd=i?1:-1,m=o.mira,y=1+mix(Math.sin(t*.004+i*2)*.08,Math.sin(t*.002+i*2)*.1*s);
  h.position.set(sd*(.92+Math.sin(t*.0013+i)*.05*q-(i?.1:.55)*m),y-(i?.1:.05)*m,(i?-.35:1.15-o.colpo*.3)*m);h.rotation.x=t*.001*sd*(1-m)});
 gem.rotation.y=t*mix(.004,.002);gem.position.y=2.28+Math.sin(t*mix(.005,.003))*.04;
 if(o.espr){expr=o.espr;exprUntil=t+60}
 look=o.sguardo||[0,0];face(t);R.render(scene,cam);return cv}

window.Mascot={
 gioca,posa,
 face(e,ms){expr=e;exprUntil=performance.now()+(ms||1500)},
 talk(ms){talkUntil=performance.now()+ms},
 hop(){hop=.35},
 twirl(){spin+=Math.PI*2},
 turnTo(deg){targetYaw=Math.sin(deg*Math.PI/180)*.6},
 look(x,y){look=[x,y]},
 glide,
 mood
};
document.addEventListener("hub:look",tint);
document.addEventListener("hub:select",e=>glide(e.detail&&e.detail.dir));
document.addEventListener("pointermove",e=>{const b=cv.getBoundingClientRect(),dx=e.clientX-(b.left+b.width/2),dy=e.clientY-(b.top+b.height*.35);look=[Math.max(-1,Math.min(1,dx/250)),Math.max(-1,Math.min(1,dy/250))]});
document.dispatchEvent(new CustomEvent("mascot:ready"));
}
