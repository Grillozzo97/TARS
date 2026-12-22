// Musica ed effetti del gioco, tutti generati con Web Audio: nessun file.
// Prima metà del livello: synthwave in la minore. Seconda metà: outrun in mi
// minore, più veloce, con basso galoppante e assolo. Boss: lo stesso mondo sonoro diventa
// jazz-synthwave (terzine swing, basso camminante, accordi di nona, ottoni
// sintetici) e a ogni fase si aggiungono strati e velocità.
let A=null,uscita,mus,eff,eco,riv,rumore,onda;
const vol={musica:.7,effetti:.8,muto:false};
const hz=n=>440*Math.pow(2,(n-69)/12);

export function sblocca(){
 if(!A){A=new (window.AudioContext||window.webkitAudioContext)();
  uscita=A.createGain();const c=A.createDynamicsCompressor();c.threshold.value=-14;c.ratio.value=5;uscita.connect(c);c.connect(A.destination);
  mus=A.createGain();mus.connect(uscita);eff=A.createGain();eff.connect(uscita);
  rumore=A.createBuffer(1,A.sampleRate,A.sampleRate);const d=rumore.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  // eco a ottavi puntati e riverbero corto, tipici del genere
  eco=A.createDelay(1);const fb=A.createGain(),f=A.createBiquadFilter(),e=A.createGain();f.type="lowpass";f.frequency.value=2600;fb.gain.value=.36;e.gain.value=.4;eco.connect(f);f.connect(fb);fb.connect(eco);f.connect(e);e.connect(mus);
  riv=A.createConvolver();const n=A.sampleRate*1.4|0,b=A.createBuffer(2,n,A.sampleRate);for(let k=0;k<2;k++){const x=b.getChannelData(k);for(let i=0;i<n;i++)x[i]=(Math.random()*2-1)*Math.pow(1-i/n,3)}riv.buffer=b;const rg=A.createGain();rg.gain.value=.22;riv.connect(rg);rg.connect(mus);
  onda=A.createWaveShaper();const w=new Float32Array(257);for(let i=0;i<257;i++)w[i]=Math.tanh((i-128)/128*2.2);onda.curve=w;onda.connect(mus);
  volumi()}
 if(A.state!=="running")A.resume().catch(()=>{});sorveglia();return A}
// Su alcuni PC il contesto resta fermo (scheda appena aperta, uscita audio
// cambiata): se dopo il tocco il suo orologio non avanza, si ricrea da capo.
let guardia=0,rifatti=0,voluto=true;
function sorveglia(){clearTimeout(guardia);if(!A||rifatti>2)return;const t=A.currentTime;guardia=setTimeout(()=>{
 if(!A||!voluto||document.hidden)return;if(A.state==="running"&&A.currentTime>t){rifatti=0;return}
 rifatti++;const b=brano,f=fase;ferma();const v=A;A=null;v.close().catch(()=>{});sblocca();if(b)musica(b,f)},700)}
export const attivo=()=>!!A&&A.state==="running"&&!vol.muto;
export function volumi(v){if(v)Object.assign(vol,v);if(!A)return vol;const t=A.currentTime;uscita.gain.setTargetAtTime(vol.muto?0:1.35,t,.02);mus.gain.setTargetAtTime(vol.musica*.75,t,.03);eff.gain.setTargetAtTime(vol.effetti*.9,t,.02);return vol}
export function sospendi(si){voluto=!si;if(!A)return;if(si)A.suspend();else{A.resume().catch(()=>{});sorveglia()}}

// --- voci ---
function env(g,t,v,a,d){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)}
// o: tipo, taglio (filtro iniziale), a cosa scende, risonanza, det (secondo oscillatore stonato), dest
function voce(t,f,d,v,o={}){
 const g=A.createGain(),l=A.createBiquadFilter(),at=o.a||.006;l.type=o.filtro||"lowpass";l.Q.value=o.q||1;l.frequency.setValueAtTime(o.taglio||4000,t);if(o.fine)l.frequency.exponentialRampToValueAtTime(o.fine,t+d*.8);
 env(g,t,v,at,d);const oo=[0].concat(o.det?[o.det]:[]);
 oo.forEach(k=>{const s=A.createOscillator();s.type=o.tipo||"sawtooth";s.frequency.setValueAtTime(f*(o.da||1),t);if(o.da)s.frequency.exponentialRampToValueAtTime(f,t+(o.sci||.05));if(o.giu)s.frequency.exponentialRampToValueAtTime(Math.max(20,f*o.giu),t+d);s.detune.value=k;
  if(o.vib){const q=A.createOscillator(),h=A.createGain();q.frequency.value=5.6;h.gain.setValueAtTime(0,t);h.gain.linearRampToValueAtTime(o.vib,t+Math.min(.35,d*.6));q.connect(h);h.connect(s.detune);q.start(t);q.stop(t+d+at)}
  s.connect(l);s.start(t);s.stop(t+d+at+.03)});
 l.connect(g);(o.dest||[mus]).forEach(x=>g.connect(x))}
function soffio(t,d,v,f,tipo="highpass",dest=mus,fine,q=1){const s=A.createBufferSource(),l=A.createBiquadFilter(),g=A.createGain();s.buffer=rumore;s.loop=true;l.type=tipo;l.Q.value=q;l.frequency.setValueAtTime(f,t);if(fine)l.frequency.exponentialRampToValueAtTime(fine,t+d);env(g,t,v,.003,d);s.connect(l);l.connect(g);g.connect(dest);s.start(t,Math.random()*.5);s.stop(t+d+.05)}
const cassa=(t,v=.75)=>{const o=A.createOscillator(),g=A.createGain();o.frequency.setValueAtTime(155,t);o.frequency.exponentialRampToValueAtTime(43,t+.1);env(g,t,v,.002,.26);o.connect(g);g.connect(mus);o.start(t);o.stop(t+.32)};
const rullante=(t,v=.34)=>{soffio(t,.2,v,1500);soffio(t,.28,v*.5,900,"bandpass",riv);voce(t,185,.12,v*.7,{tipo:"triangle",giu:.6})};
const tom=(t,n,v=.35)=>voce(t,hz(n),.28,v,{tipo:"sine",da:1.7,sci:.06,dest:[mus,riv]});

// --- partiture ---
// Melodie: "nota.durata" in ottavi, "-" = pausa; ogni battuta vale 8.
const NOMI={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
function leggi(s){const out=[];let p=0;s.trim().split(/\s+/).forEach(w=>{const [n,d]=w.split("."),l=+(d||1);if(n!=="-"){const m=n.match(/^([A-G])([#b]?)(\d)$/);out[p]=[NOMI[m[1]]+(m[2]==="#"?1:m[2]==="b"?-1:0)+12*(+m[3]+1),l]}p+=l});return {n:out,l:p}}
const LIV={bpm:112,sw:.5,
 acc:[[45,[57,60,64,67]],[41,[53,57,60,64]],[48,[55,60,64,67]],[43,[55,59,62,66]], [45,[57,60,64,67]],[41,[53,57,60,64]],[38,[53,57,62,64]],[40,[56,59,62,64]]],
 mel:leggi(`E5.3 A5 G5.2 E5 D5   C5.3 D5 E5.2 C5 A4   G4.2 C5 E5 D5.3 E5   B4.4 - D5 B4 A4
  C5 - E5 A5.3 G5 E5   F5.3 E5 C5.2 A4.2   D5.2 F5 A5 G5.2 F5 E5   E5.3 D5 B4.2 G#4.2
  A5.2 - A5 B5 C6.3   A5.3 F5 A5.2 C6.2   G5.2 E5 G5 C6.2 B5 G5   F#5.4 D5 F#5 A5.2
  E5 A5 - C6 B5 A5 - E5   F5.2 A5.2 G5 F5 E5 C5   D5 E5 F5 A5 D6.2 C6 A5   B5.3 G#5 E5.4`)};
const OUT={bpm:132,sw:.5,
 acc:[[40,[55,59,64,66]],[36,[55,60,64,67]],[43,[55,59,62,67]],[38,[54,57,62,66]],[40,[55,59,64,66]],[36,[55,60,64,67]],[45,[57,60,64,67]],[47,[54,59,63,66]]],
 mel:leggi(`B5.3 G5 E5.2 F#5 G5   E5.3 G5 C6.2 B5 G5   D5.2 G5 B5 D6.3 B5   A5.4 F#5 G5 A5.2
  B5.2 E6.3 D6 B5 G5   C6.3 B5 G5.2 E5.2   A5 B5 C6 E6 D6.2 C6 A5   B5.4 D#5 F#5 A5 B5
  E6.3 D6 B5.4   C6 D6 E6 C6 G5.4   D6.3 B5 G5.2 B5 D6   F#6.3 E6 D6.2 A5.2
  G5 B5 E6 B5 G5 B5 E6 F#6   G6.3 E6 C6.2 G5.2   E6.2 C6 A5 E6.2 C6 A5   F#6.2 D#6.2 B5.4`)};
const BOS={bpm:138,sw:.64,
 acc:[[36,[51,55,58,62]],[36,[51,55,58,62]],[41,[51,56,58,63]],[41,[51,56,58,63]],[44,[48,54,58,63]],[43,[47,53,56,59]],[36,[51,55,57,62]],[43,[47,53,56,61]]],
 mel:leggi(`C5 Eb5 - F#5.2 F5 - C5   - Eb5 D5 C5 Bb4.2 G4.2   F5 Ab5 - B5.2 Bb5 - F5   - Ab5 G5 F5 Eb5.2 C5.2
  Gb5.3 Eb5 C5 - Eb5 Gb5   F5.2 D5 B4 Ab4.2 B4 D5   C5.2 - G5 F#5 F5 Eb5 C5   D5.2 F5 Ab5 G5.3 -
  C6.2 - G5 Bb5.2 A5 G5   F#5 G5 - Eb5.2 C5 - G4   C5 F5 Ab5 C6 B5.2 Bb5 Ab5   F5.4 - Ab5 G5 F5
  Eb5 Gb5 Bb5 C6.3 Bb5 Gb5   B5.2 G5 F5 D5.2 Ab5.2   G5 F#5 F5 Eb5 D5 Eb5 C5.2   B4 D5 F5 Ab5 C6.2 B5.2`)};
// Giardino zen: scala giapponese "in" su re, lenta, con molti silenzi
const ZEN={bpm:56,sw:.5,bassi:[38,38,43,38,45,43,38,38],
 mel:leggi(`- A4.3 Bb4 A4.3   G4.2 Eb4.2 D4.4   - - D5.3 Eb5 D5.2   A4.6 -.2
  - G4.2 A4 Bb4.4   A4.2 G4 Eb4 D4.4   - - - D4 Eb4.2 G4.2   A4.6 -.2
  D5.4 Eb5.2 D5.2   Bb4.2 A4.6   - G4 A4.2 G4 Eb4.3   D4.6 -.2
  - - A4.2 D5.4   Eb5 D5 Bb4.2 A4.4   G4.2 A4 G4 Eb4.4   D4.7 -`)};
let amb={acqua:0,notte:false,stagione:1};
export function ambiente(o){amb=o}
const TEMI={boss:BOS,outrun:OUT,giardino:ZEN};
let brano=null,fase=0,passo=0,pross=0,timer=0,piano=1;
export function musica(nome,f=1){
 fase=f;if(!A){brano=nome;return}
 if(brano===nome&&timer)return;
 ferma();brano=nome;passo=0;pross=A.currentTime+.08;const P=TEMI[nome]||LIV;eco.delayTime.value=60/P.bpm*.75;
 if(nome)timer=setInterval(batti,30)}
export function fase_(f){fase=f}
export function ferma(){clearInterval(timer);timer=0;brano=null}
export function attenua(k){piano=k}
function batti(){
 if(A.state!=="running")return;
 const P=TEMI[brano]||LIV,bpm=P.bpm+(brano==="boss"?(fase-1)*8:0),q=60/bpm;
 if(pross<A.currentTime-.3)pross=A.currentTime+.05; // dopo una sospensione non recupera le note perse
 while(pross<A.currentTime+.16){const dispari=passo%2;(brano==="boss"?suonaBoss:brano==="outrun"?suonaOut:brano==="giardino"?suonaZen:suonaLiv)(P,passo,pross,q);pross+=q*(dispari?1-P.sw:P.sw);passo++}}
function suonaLiv(P,s,t,q){
 const b=s>>3,o=s%8,[r,ac]=P.acc[b%8],tit=brano==="titolo",v=piano,giro=b%32,mel=!tit&&giro>=8;
 // basso pulsante a ottavi con salto d'ottava
 voce(t,hz(r-12+(o%4===3?12:0)),q*.42,.34*v,{det:9,taglio:900,fine:180,q:5,dest:[onda]});
 // arpeggio in sedicesimi
 for(let k=0;k<2;k++){const n=ac[(s*2+k)%4]+12*((s+k)%3===0?1:0);voce(t+k*q*.25,hz(n+12),.13,.045*v,{tipo:"square",taglio:tit?1500:2600,fine:700,dest:[mus,eco]})}
 if(o===0)ac.forEach(n=>voce(t,hz(n),q*3.7,.042*v,{det:13,taglio:900,fine:1700,a:.35,dest:[mus,riv]}));
 if(tit)return;
 if(o%2===0)cassa(t,.68*v);if(o===2||o===6)rullante(t,.36*v);soffio(t,o%2?.06:.03,(o%2?.12:.06)*v,8000);
 if(b%8===7&&o>=5)[0,1].forEach(k=>tom(t+k*q*.25,52-(o-5)*4-k*2,.34*v));
 if(b%8===0&&o===0&&b)soffio(t,1.1,.16*v,5000);
 if(mel){const n=P.mel.n[s%P.mel.l];if(n){const f=hz(n[0]),d=n[1]*q*.5*.95;voce(t,f,d+.08,.12*v,{det:11,taglio:3400,fine:1500,a:.015,vib:n[1]>1?16:0,dest:[mus,eco,riv]});if(giro>=24)voce(t,f/2,d,.06*v,{tipo:"square",taglio:1800,dest:[mus,eco]})}}}
function suonaOut(P,s,t,q){
 const b=s>>3,o=s%8,[r,ac]=P.acc[b%8],v=piano,giro=b%32;
 // basso galoppante: un ottavo e due sedicesimi, con l'ottava sull'ultimo
 (o%2?[0,1]:[0]).forEach(k=>voce(t+k*q*.25,hz(r-12+(o%4===3&&k?12:0)),q*(o%2?.2:.4),.36*v,{det:10,taglio:1500,fine:240,q:6,dest:[onda]}));
 if(o%2===0)cassa(t,.72*v);
 // rullante con riverbero troncato
 if(o===2||o===6){rullante(t,.4*v);soffio(t+.02,.17,.2*v,600,"bandpass",mus,500,.6)}
 [0,1].forEach(k=>soffio(t+k*q*.25,.03,(o%2&&!k?.13:.05)*v,8500));
 if(o===0||o===3||o===6)ac.forEach(n=>voce(t,hz(n+12),o===6?.3:.2,.05*v,{det:14,taglio:3200,fine:900,dest:[mus,riv]}));
 for(let k=0;k<2;k++)voce(t+k*q*.25,hz(ac[[0,2,1,3][(s*2+k)%4]]+24),.09,.028*v,{tipo:"square",taglio:3000,fine:900,dest:[mus,eco]});
 if(b%8===7&&o>=4)[0,1].forEach(k=>tom(t+k*q*.25,55-(o-4)*4-k*2,.4*v));
 if(b%8===0&&o===0)soffio(t,1.3,.18*v,5000);
 const n=P.mel.n[s%P.mel.l];if(n&&giro>=4){const f=hz(n[0]),d=n[1]*q*.5*.96;
  voce(t,f,d+.06,.13*v,{det:9,taglio:4200,fine:1900,a:.012,vib:n[1]>1?20:0,da:n[1]>2?.944:0,sci:.06,dest:[mus,eco,riv]});if(giro>=16)voce(t,f/2,d,.06*v,{det:-8,taglio:2200,dest:[mus,riv]})}}
function suonaBoss(P,s,t,q){
 const tr=fase===3?2:0,b=s>>3,o=s%8,[r,ac]=P.acc[b%8],[r2]=P.acc[(b+1)%8],v=piano;
 // basso camminante sintetico: fondamentale, terza, quinta, cromatismo verso l'accordo dopo
 if(o%2===0){const w=[r,r+3+(b%2),r+7,r2+(r2>r?-1:1)][o/2];voce(t,hz(w+tr-(w>43?12:0)),q*.8,.42*v,{det:7,taglio:1000,fine:230,q:4,dest:[onda]})}
 // piatto swing, charleston in levare, cassa in quattro
 if(o%2===0||o===3||o===7)soffio(t,.13,(o%4===2?.13:.085)*v,7200);if(o===2||o===6)soffio(t,.035,.16*v,9500);
 if(o%2===0)cassa(t,.6*v);if(o===2||o===6)rullante(t,.34*v);if(fase>1&&(o===3||o===5))rullante(t,.1*v);
 if(fase>1&&b%2&&o>4)tom(t,50-(o-5)*5,.36*v);
 // accordi sincopati di piano elettrico
 if(b%2?o===1||o===4:o===0||o===3)ac.forEach(n=>voce(t,hz(n+12+tr),.24,.062*v,{tipo:"square",taglio:2100,fine:600,dest:[mus,riv]}));
 const n=P.mel.n[s%P.mel.l],giro=(b>>4)%2;
 if(n&&b>=4){const f=hz(n[0]+tr),d=n[1]*q*.5*.92;
  if(giro===0||fase===3)voce(t,f,d+.05,.15*v,{det:8,filtro:"lowpass",taglio:900,fine:3600,q:3,a:.02,vib:n[1]>1?26:0,da:n[1]>2?.94:0,sci:.07,dest:[mus,riv]});
  if(giro===1||fase>1)voce(t,f/2,d,.08*v,{tipo:"square",taglio:1500,a:.02,vib:12,dest:[mus,eco]})}
 if(fase>1)for(let k=0;k<2;k++)voce(t+k*q*.25,hz(ac[(s*2+k)%4]+12+tr),.1,.036*v,{tipo:"square",taglio:2400,fine:900,dest:[mus,eco]});
 // forma perfetta: coro e campane
 if(fase===3){if(o===0)ac.forEach(n=>{voce(t,hz(n+12+tr),q*3.8,.05*v,{det:16,taglio:1300,fine:2400,a:.4,dest:[mus,riv]})});if(o%4===0)voce(t,hz(ac[(b+o)%4]+24+tr),1.1,.07*v,{tipo:"sine",dest:[mus,eco,riv]})}}

// koto pizzicato, flauto di bambù ogni tanto, e i rumori del giardino: acqua
// in proporzione ai laghetti, uccelli di giorno, grilli nelle notti calde
const SCALA=[50,51,55,57,58,62,63,67,69,70,74];
function koto(t,n,v){voce(t,hz(n),1.5,v,{tipo:"triangle",taglio:3800,fine:500,a:.003,da:1.012,sci:.05,dest:[mus,riv]});voce(t,hz(n)*2,.5,v*.3,{tipo:"sawtooth",taglio:3000,fine:600,a:.002,dest:[mus,eco]})}
function suonaZen(P,s,t,q){
 const b=s>>3,o=s%8,r=P.bassi[b%8],giro=(b>>4)%3,v=piano,c=Math.random;
 if(o===0){koto(t,r,.17*v);koto(t+.05,r+12,.07*v)}
 if(o===4&&c()<.6)koto(t,r+7,.09*v);
 // in un giro su tre suona solo il koto, a caso sulla scala
 const n=P.mel.n[s%P.mel.l];
 if(giro===2){if(c()<.34)koto(t,SCALA[2+c()*9|0]+(c()<.2?12:0),.11*v)}
 else if(n){const f=hz(n[0]),d=n[1]*q*.5;if(giro===0){koto(t,n[0],.15*v);if(n[1]>2&&c()<.5)koto(t+q*.25,n[0]+12,.05*v)}
  else{voce(t,f,d*1.02,.1*v,{tipo:"triangle",taglio:1700,fine:1100,a:.09,vib:n[1]>1?24:6,da:.965,sci:.12,dest:[mus,riv,eco]});soffio(t,d*.8,.02*v,f*2.1,"bandpass",riv,f*2,5)}}
 if(b%8===0&&o===0)voce(t,hz(62),4.5,.045*v,{tipo:"sine",a:.01,dest:[mus,riv,eco]});
 // acqua
 const a=amb.acqua;if(a>0){if(o%4===0)soffio(t,q*2.6,.02+.045*a,620,"bandpass",eff,900,.5);for(let k=0;k<3;k++)if(c()<.22+a*.4)voce(t+c()*q*.5,500+c()*900,.06,.012+.022*a,{tipo:"sine",giu:1.7,dest:[eff]})}
 if(o%4===0)soffio(t,q*2.4,.012,340,"bandpass",eff,300+c()*300,.6);
 if(!amb.notte&&amb.stagione<3&&c()<.05){const f=2300+c()*1500,k=2+c()*4|0;for(let i=0;i<k;i++)voce(t+i*.13,f*(1+(i%2)*.12),.07,.018,{tipo:"sine",giu:.8+c()*.5,dest:[eff,riv]})}
 if(amb.notte&&amb.stagione!==3&&c()<.55)for(let i=0;i<4;i++)voce(t+i*.045,4300,.025,.007,{tipo:"sine",dest:[eff]})}

// --- effetti ---
const E=(f,d,v,o)=>voce(A.currentTime+(o&&o.dopo||0),f,d,v,Object.assign({tipo:"square",dest:[eff]},o));
let ultSparo=0;
const FX={
 sparo(){const t=A.currentTime;if(t-ultSparo<.07)return;ultSparo=t;E(1250,.07,.05,{giu:.3,taglio:5000})},
 scatto(){soffio(A.currentTime,.24,.3,700,"bandpass",eff,4200,2);E(240,.2,.12,{tipo:"triangle",giu:3})},
 segno(){E(170,.06,.03,{tipo:"triangle",giu:.6})},
 colpito(){soffio(A.currentTime,.3,.4,2400,"lowpass",eff,200);E(520,.42,.28,{tipo:"sawtooth",giu:.16,taglio:2400})},
 scoppio(){soffio(A.currentTime,.36,.42,1900,"lowpass",eff,120);E(170,.3,.35,{tipo:"triangle",giu:.22})},
 boato(){soffio(A.currentTime,1.1,.6,1300,"lowpass",eff,60);E(110,.9,.5,{tipo:"triangle",giu:.25});E(74,1,.3,{tipo:"sawtooth",giu:.4,taglio:600})},
 rosa(){[880,1319,1760].forEach((f,i)=>E(f,.16,.13,{dopo:i*.05,tipo:"triangle"}))},
 cura(){[523,659,784,1047].forEach((f,i)=>E(f,.16,.13,{dopo:i*.07}))},
 pronto(){[659,988].forEach((f,i)=>E(f,.12,.09,{dopo:i*.07}))},
 raggio(){E(90,1.5,.32,{tipo:"sawtooth",taglio:2600,det:20,da:5,sci:.25});soffio(A.currentTime,1.5,.22,1800,"bandpass",eff,600,1.4)},
 carica(){E(140,.55,.12,{tipo:"sawtooth",giu:4.5,taglio:1500})},
 lampo(){E(620,.18,.1,{giu:.5})},
 frusta(){soffio(A.currentTime,.2,.42,500,"bandpass",eff,3000,1.4);E(130,.16,.26,{tipo:"triangle",giu:.4,dopo:.05})},
 sputo(){E(300,.14,.11,{tipo:"triangle",giu:.4});soffio(A.currentTime,.09,.1,900,"bandpass",eff,300,2)},
 plop(){E(260,.12,.12,{tipo:"sine",giu:2.6})},
 ruggito(){const t=A.currentTime;[58,87,61].forEach((f,i)=>voce(t,f,1.4,.26,{tipo:"sawtooth",det:30,taglio:300,fine:1100,q:6,a:.12,giu:.6,vib:90,dest:[eff]}));soffio(t,1.3,.32,500,"bandpass",eff,1300,1.2)},
 divino(){[262,330,392,523,659,784,1047].forEach((f,i)=>E(f,1.8-i*.12,.09,{tipo:"triangle",dopo:i*.09}))},
 cristallo(k=0){const f=784*Math.pow(2,[0,2,4,7,9][k%5]/12+(k/5|0));E(f,.09,.07,{tipo:"triangle"});E(f*2,.12,.03,{tipo:"sine",dopo:.03})},
 salto(){E(230,.2,.14,{tipo:"triangle",giu:2.6})},
 scivola(){soffio(A.currentTime,.4,.2,2600,"bandpass",eff,700,1.6)},
 fruscio(){soffio(A.currentTime,.13,.16,900,"bandpass",eff,2600,1.5)},
 raschio(){soffio(A.currentTime,.16,.09,1500+Math.random()*900,"bandpass",eff,1100,.9)},
 posa(){E(190,.09,.2,{tipo:"triangle",giu:.6});soffio(A.currentTime,.07,.12,900,"lowpass",eff,300)},
 goccia(){E(620+Math.random()*300,.1,.1,{tipo:"sine",giu:2.2});soffio(A.currentTime,.16,.07,1400,"bandpass",eff,700,1)},
 annaffia(){for(let i=0;i<16;i++){soffio(A.currentTime+i*.12,.12,.045,2600+Math.random()*1600,"bandpass",eff,2000,1);E(900+Math.random()*900,.04,.018,{tipo:"sine",giu:1.6,dopo:i*.12+Math.random()*.1})}},
 tok(){E(430,.09,.2,{tipo:"triangle",giu:.75});E(1150,.05,.06,{tipo:"sine"});soffio(A.currentTime,.03,.1,2200,"bandpass",eff,900,2)},
 campana(){[523,1412,2210].forEach((f,i)=>E(f,2.6-i*.8,.08/(i+1),{tipo:"sine",dest:[eff,riv]}))},
 accendi(){soffio(A.currentTime,.25,.08,900,"bandpass",eff,2600,1);E(880,.4,.05,{tipo:"sine",dopo:.08,dest:[eff,riv]})},
 miao(){E(560,.42,.12,{tipo:"sawtooth",da:.78,sci:.16,giu:.72,taglio:1500,q:4,a:.05})},
 ali(){for(let i=0;i<5;i++)soffio(A.currentTime+i*.17,.13,.08,500,"bandpass",eff,260,1)},
 scattofoto(){soffio(A.currentTime,.04,.2,3500,"highpass",eff);soffio(A.currentTime+.09,.05,.16,2600,"highpass",eff)},
 clic(){E(660,.06,.1,{giu:1.4})},
 vittoria(){[[523,0],[523,.14],[523,.28],[659,.42],[587,.63],[659,.77],[784,.95]].forEach(([f,d],i)=>[1,1.26,1.5].forEach(k=>E(f*k,i===6?1.1:.17,.08,{tipo:"sawtooth",taglio:2600,det:10,dopo:d})))},
 sconfitta(){[392,370,349,330].forEach((f,i)=>E(f,i===3?1.1:.3,.17,{tipo:"sawtooth",taglio:900,q:4,vib:i===3?70:0,dopo:i*.34}))}};
export function suona(n,k){if(A&&A.state==="running"&&!vol.muto)FX[n](k)}
