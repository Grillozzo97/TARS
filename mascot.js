// BOTO: mascotte 3D originale (three.js, incluso in lib/). Un obelisco esagonale
// a tre segmenti articolati che fluttua sopra il disco, con visore espressivo,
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
const ringM=new THREE.MeshBasicMaterial({color:neon,transparent:true,opacity:.85});
const ringM2=new THREE.MeshBasicMaterial({color:neon2,transparent:true,opacity:.75});
const rings=[[.98,.016,1.05,.35,0,ringM],[1.12,.012,.75,-.5,1.2,ringM2],[.86,.01,1.45,.2,2.4,ringM]].map(([R,th,y,tx,ph,m])=>{
 const piv=new THREE.Group();piv.position.y=y;piv.rotation.x=Math.PI/2+tx;piv.rotation.y=ph*.2;
 const r=new THREE.Mesh(new THREE.TorusGeometry(R,th,8,96),m);piv.add(r);
 const dot=new THREE.Mesh(new THREE.SphereGeometry(.035,12,8),new THREE.MeshBasicMaterial({color:m.color}));dot.position.x=R;r.add(dot);
 bot.add(piv);return {piv,r,ph,y,tx}});
// mani fluttuanti (piastre esagonali)
const hands=[-1,1].map(s=>{const h=edges(new THREE.Mesh(new THREE.CylinderGeometry(.17,.17,.07,6),metalL));h.rotation.z=Math.PI/2;h.position.set(s*.92,1.0,0);bot.add(h);return h});
// alone sotto i piedi (proiezione olografica)
const halo=new THREE.Mesh(new THREE.RingGeometry(.25,.6,48),new THREE.MeshBasicMaterial({color:neon,transparent:true,opacity:.35,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false}));
halo.rotation.x=-Math.PI/2;halo.position.y=-.55;scene.add(halo);
const beam=new THREE.Mesh(new THREE.CylinderGeometry(.62,.25,1.0,24,1,true),new THREE.MeshBasicMaterial({color:neon,transparent:true,opacity:.07,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false}));
beam.position.y=-.05;scene.add(beam);

// --- faccia ---
let expr="idle",exprUntil=0,talkUntil=0,blinkAt=performance.now()+2500,look=[0,0];
function rr(x,y,w,h,r){fx.beginPath();fx.roundRect(x,y,w,h,r);fx.fill()}
function face(t){
 fx.clearRect(0,0,FW,FH);fx.fillStyle="#04101c";rr(36,6,FW-72,FH-12,40);
 fx.save();fx.translate(128,0);
 const c="#"+neon.getHexString();fx.fillStyle=c;fx.strokeStyle=c;fx.shadowColor=c;fx.shadowBlur=14;fx.lineWidth=9;fx.lineCap="round";
 const blink=t>blinkAt&&t<blinkAt+130;if(t>blinkAt+130)blinkAt=t+2500+Math.random()*3500;
 const ex=look[0]*10,ey=look[1]*6,e=t<exprUntil?expr:"idle";
 [[78,-1],[178,1]].forEach(([x,s])=>{x+=ex;const y=52+ey;
  if(blink){rr(x-26,y-3,52,7,3);return}
  if(e==="happy"){fx.beginPath();fx.arc(x,y+12,22,Math.PI*1.15,Math.PI*1.85);fx.stroke();return}
  if(e==="think"){rr(x-26,y-4+(s>0?-8:4),52,9,4);return}
  if(e==="wow"){fx.beginPath();fx.arc(x,y,20,0,7);fx.fill();return}
  if(e==="serious"){rr(x-26,y-6,52,12,4);return}
  rr(x-18,y-20,36,40,14)});
 // bocca: onda quando parla
 const talking=t<talkUntil;fx.lineWidth=5;fx.beginPath();
 for(let i=0;i<=40;i++){const x=88+i*2,a=talking?Math.sin(i*.6+t*.03)*Math.sin(i/40*Math.PI)*(6+4*Math.sin(t*.017)):(e==="happy"?Math.sin(i/40*Math.PI)*6:0);i?fx.lineTo(x,102+a):fx.moveTo(x,102+a)}
 fx.stroke();fx.restore();
 fx.globalCompositeOperation="source-atop";fx.fillStyle="rgba(0,0,0,.25)";for(let y=0;y<FH;y+=4)fx.fillRect(0,y,FW,1);fx.globalCompositeOperation="source-over";
 ftex.needsUpdate=true}

// --- stato e animazione ---
let targetYaw=0,yaw=0,hop=0,spin=0,serio=.7,umor=.6;const homeEl=document.getElementById("home");
function size(){const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
new ResizeObserver(size).observe(cv);size();
const still=matchMedia("(prefers-reduced-motion: reduce)").matches;
function frame(t){
 requestAnimationFrame(frame);if(homeEl.hidden||document.hidden)return;
 const s=still?.25:1,bob=Math.sin(t*.0016)*.08*s;
 yaw+=(targetYaw-yaw)*.08;bot.rotation.y=yaw+Math.sin(t*.0005)*.18*s+spin;spin*=.93;
 hop*=.9;bot.position.y=bob+hop;
 // segmenti articolati: piccole torsioni sfasate
 segsM.forEach((m,i)=>{m.rotation.y=Math.PI/6+Math.sin(t*.0011+i*1.3)*.12*s*(t<talkUntil?2:1)});
 hands.forEach((h,i)=>{const sd=i?1:-1;h.position.y=1.0+Math.sin(t*.002+i*2)*.1*s+(t<exprUntil&&expr==="happy"?.25:0);h.position.x=sd*(.92+Math.sin(t*.0013+i)*.05);h.rotation.x=t*.001*sd});
 rings.forEach((o,i)=>{o.r.rotation.z=t*(.0007+i*.0003)*(i%2?-1:1);o.piv.position.y=o.y+Math.sin(t*.0012+o.ph)*.06*s;o.piv.rotation.x=Math.PI/2+o.tx+Math.sin(t*.0008+o.ph)*.12*s});
 gem.rotation.y=t*.002;gem.position.y=2.28+Math.sin(t*.003)*.04;
 halo.material.opacity=.25+Math.sin(t*.004)*.08;halo.scale.setScalar(1-bob*.8);
 face(t);R.render(scene,cam)}
requestAnimationFrame(frame);

function tint(){const st=css();neon.set(st.getPropertyValue("--neon").trim()||"#3ff0ff");neon2.set(st.getPropertyValue("--neon2").trim()||"#ff3fd8");
 glowM.color.copy(neon);edgeM.color.copy(neon);ringM.color.copy(neon);ringM2.color.copy(neon2);rings.forEach(o=>o.r.children[0].material.color.copy(o.r.material.color));rimA.color.copy(neon);rimB.color.copy(neon2);halo.material.color.copy(neon);beam.material.color.copy(neon);mood(serio,umor)}
// umore: il cristallo va dal colore neon (serio) all'ambra (scherzoso)
function mood(se,um){serio=se;umor=um;const c=new THREE.Color(neon).lerp(new THREE.Color("#ffb43f"),Math.max(0,Math.min(1,um-se*.5+.3)));gem.material.color.copy(c);gem.material.emissive.copy(c)}

window.Mascot={
 face(e,ms){expr=e;exprUntil=performance.now()+(ms||1500)},
 talk(ms){talkUntil=performance.now()+ms},
 hop(){hop=.35},
 twirl(){spin+=Math.PI*2},
 turnTo(deg){targetYaw=Math.sin(deg*Math.PI/180)*.6},
 look(x,y){look=[x,y]},
 mood
};
document.addEventListener("hub:look",tint);
document.addEventListener("pointermove",e=>{const b=cv.getBoundingClientRect(),dx=e.clientX-(b.left+b.width/2),dy=e.clientY-(b.top+b.height*.35);look=[Math.max(-1,Math.min(1,dx/250)),Math.max(-1,Math.min(1,dy/250))]});
document.dispatchEvent(new CustomEvent("mascot:ready"));
}
