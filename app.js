var segs=[{id:"panel",n:"Domande cliniche",c:"#8b3dff",on:1},{id:"idee",n:"Idee",c:"#ff2e93",on:1},{id:"sport",n:"Attività fisica",c:"#ff7a1a",on:1},{id:"canto",n:"Canto",c:"#00b8d9",on:1},{id:"fin",n:"Finanze",c:"#e6b800",on:1},{id:"phil",n:"Filosofia di vita",c:"#5b3df5",on:1}];
var svg=document.getElementById("disc"),NS="http://www.w3.org/2000/svg";
function pt(r,a){a=a*Math.PI/180;return [r*Math.cos(a),r*Math.sin(a)]}
function mk(t,at,p){var e=document.createElementNS(NS,t);for(var k in at)e.setAttribute(k,at[k]);(p||svg).appendChild(e);return e}
segs.forEach(function(s,i){
 var a0=-90+i*60+1.5,a1=-90+(i+1)*60-1.5,R=205,r=95;
 var p0=pt(R,a0),p1=pt(R,a1),p2=pt(r,a1),p3=pt(r,a0);
 var g=mk("g",{"class":"seg",tabindex:0,role:"button","aria-label":s.n});
 mk("path",{d:"M"+p0+"A"+R+","+R+" 0 0 1 "+p1+"L"+p2+"A"+r+","+r+" 0 0 0 "+p3+"Z",fill:s.c,opacity:s.on?1:.55},g);
 var m=pt(150,-90+i*60+30);
 var t=mk("text",{x:m[0],y:m[1]+5,"text-anchor":"middle"},g);t.textContent=s.n;
 g.style.animationDelay=(i*70)+"ms";g.style.filter="drop-shadow(0 0 6px "+s.c+")";g.onclick=function(){tap(i,s)};
 g.onkeydown=function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();tap(i,s)}};
});
svg.insertAdjacentHTML("afterbegin",'<defs><linearGradient id="hg" x1="0" y1="0" x2="1" y2="1"><stop id="hs0" offset="0" stop-color="#c79bff"/><stop id="hs1" offset=".55" stop-color="#7b3fe4"/><stop id="hs2" offset="1" stop-color="#4a1d96"/></linearGradient><filter id="gl" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>');
var face=mk("g",{"class":"face"});
mk("circle",{r:86,fill:"#1a0b36",stroke:"#ff2e93","stroke-width":2.5,filter:"url(#gl)"},face);
mk("line",{"class":"ledl",x1:0,y1:-50,x2:0,y2:-65,stroke:"#ffd23f","stroke-width":3.5},face);
mk("circle",{"class":"ant led",cx:0,cy:-69,r:6,fill:"#ffd23f",filter:"url(#gl)"},face);
mk("rect",{"class":"led",x:-62,y:-14,width:10,height:26,rx:4,fill:"#ffd23f"},face);
mk("rect",{"class":"led",x:52,y:-14,width:10,height:26,rx:4,fill:"#ffd23f"},face);
mk("rect",{"class":"hext",x:-48,y:-44,width:108,height:88,rx:26,fill:"#2a0f55"},face);
mk("rect",{x:-54,y:-50,width:108,height:88,rx:26,fill:"url(#hg)",stroke:"#e6caff","stroke-width":1.5,"stroke-opacity":.5},face);
mk("ellipse",{cx:-26,cy:-41,rx:20,ry:5,fill:"#fff",opacity:.22},face);
mk("rect",{x:-42,y:-35,width:84,height:34,rx:12,fill:"#12062a"},face);
var eyes=mk("g",{"class":"eyesg"},face);
[-21,21].forEach(function(cx){var w=mk("g",{"class":"ew"},eyes),e=mk("g",{"class":"eye",filter:"url(#gl)"},w);[0,1,2].forEach(function(k){mk("rect",{"class":"led",x:cx-13,y:-30+k*8,width:26,height:5,rx:2,fill:"#ffd23f"},e)})});
var mouth=mk("path",{"class":"ledl",d:"M-16 19Q0 29 16 19",fill:"none",stroke:"#ffd23f","stroke-width":3.5,"stroke-linecap":"round",filter:"url(#gl)"},face);
mk("circle",{"class":"ring",r:213,fill:"none",stroke:"var(--line)","stroke-width":2,"stroke-dasharray":"4 10"});
var muted=false,AC=null,PEN=[392,440,523,587,659,784],OK=[[523,0,.1],[659,.1,.1],[784,.2,.2]];
try{muted=localStorage.getItem("muted")==="1"}catch(e){}
function seq(a){if(muted)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();a.forEach(function(n){var o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+n[1];o.type="triangle";o.frequency.value=n[0];g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.12,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+n[2]);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+n[2]+.02)})}catch(e){}}
function smile(){eyes.classList.add("curious");setTimeout(function(){eyes.classList.remove("curious")},900);mouth.setAttribute("d","M-20 17Q0 35 20 17");setTimeout(function(){mouth.setAttribute("d","M-16 19Q0 29 16 19")},900)}
function tap(i,s){var g=svg.querySelectorAll(".seg")[i];g.classList.remove("hit");void g.getBoundingClientRect();g.classList.add("hit");seq([[PEN[i],0,.18]]);smile();try{navigator.vibrate&&navigator.vibrate(15)}catch(e){}var dl=S.who==="tars"?walkTo(i):230;setTimeout(function(){open(s)},dl)}
function look(ev){var b=svg.getBoundingClientRect(),dx=ev.clientX-(b.left+b.width/2),dy=ev.clientY-(b.top+b.height/2),d=Math.hypot(dx,dy)||1,m=Math.min(2.5,d/90);eyes.style.transform="translate("+dx/d*m+"px,"+dy/d*m+"px)"}
document.addEventListener("pointermove",look);document.addEventListener("pointerdown",look);
var PH=["Ciao! Sono pronto.","Beep boop. Che si fa?","Tocca un segmento, io ti aspetto.","Oggi studiamo o ci alleniamo?"];
face.onclick=function(){face.classList.remove("bounce");void face.getBoundingClientRect();face.classList.add("bounce");seq([[600,0,.08],[900,.08,.14]]);smile();if(!home.hidden)document.getElementById("sub").textContent=PH[Math.floor(Math.random()*PH.length)]};
function greet(){var o=new Date().getHours();return (o<12?"Buongiorno":o<18?"Buon pomeriggio":"Buonasera")+", Andrea"}
var mb=document.getElementById("mute");
function mset(){mb.textContent=muted?"\uD83D\uDD07":"\uD83D\uDD0A";mb.setAttribute("aria-label",muted?"Attiva i suoni":"Disattiva i suoni")}
mb.onclick=function(){muted=!muted;try{localStorage.setItem("muted",muted?"1":"0")}catch(e){}mset();seq(OK)};mset();
var home=document.getElementById("home"),panel=document.getElementById("panel"),msg=document.getElementById("msg");
function store(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
function $(i){return document.getElementById(i)}
var VIEWS=["panel","phil","fin","idee","sport","canto"],INFO={idee:["Idee","Annotala prima che scappi."],sport:["Attività fisica","Registra il tuo allenamento."],canto:["Canto","Registra la tua sessione di canto."],panel:["Domande cliniche","Scrivi una domanda o una parola chiave."],phil:["Filosofia di vita","Un pensiero per oggi."],fin:["Finanze","Il tuo foglio dei conti."]};
function open(s){
 if(!s.on){$("sub").textContent=s.n+" arriverà presto.";return}
 home.hidden=true;VIEWS.forEach(function(v){$(v).hidden=v!==s.id});
 $("title").textContent=INFO[s.id][0];$("sub").textContent=INFO[s.id][1];
 if(s.id==="phil")showQ();
 if(s.id==="idee")setTimeout(function(){$("itxt").focus()},50);
}
document.querySelectorAll(".back").forEach(function(b){b.onclick=function(){seq([[330,0,.1]]);VIEWS.forEach(function(v){$(v).hidden=true});home.hidden=false;tarsHome();$("title").textContent=greet();$("sub").textContent="Tocca un segmento del disco."}});
var Q=[["Conosci te stesso.","Iscrizione del tempio di Delfi"],["So di non sapere.","Socrate"],["Una vita senza ricerca non vale la pena di essere vissuta.","Socrate"],["Non sono le cose a turbarci, ma il giudizio che ne diamo.","Epitteto"],["Non pretendere che le cose accadano come vuoi: vuoi che accadano come accadono.","Epitteto"],["Non è che abbiamo poco tempo: ne perdiamo molto.","Seneca"],["Mentre rimandiamo, la vita scorre via.","Seneca"],["L’ostacolo sulla via diventa la via.","Marco Aurelio"],["Smetti di discutere su come dovrebbe essere un uomo buono: siilo.","Marco Aurelio"],["Nessuno si bagna due volte nello stesso fiume.","Eraclito"],["Chi ha un perché abbastanza forte sopporta quasi ogni come.","Nietzsche"],["Diventa ciò che sei.","Nietzsche"],["La vita si comprende all’indietro, ma si vive in avanti.","Kierkegaard"],["Un viaggio di mille miglia comincia con un passo.","Lao Tzu"],["A chi poco non basta, nulla è sufficiente.","Epicuro"],["Il mio mestiere e la mia arte è vivere.","Montaigne"],["Ogni infelicità nasce dal non saper restare soli in una stanza.","Pascal"]],qi=-1;
function showQ(){var n;do{n=Math.floor(Math.random()*Q.length)}while(n===qi);qi=n;var t=$("qt");t.textContent="«"+Q[n][0]+"»";$("qa").textContent=Q[n][1];t.classList.remove("fade");void t.offsetWidth;t.classList.add("fade")}
$("qnext").onclick=function(){showQ();seq([[440,0,.08],[660,.08,.12]])};
$("furl").value=store("furl")||"";$("furl").oninput=function(){store("furl",this.value.trim())};
$("fopen").onclick=function(){var u=$("furl").value.trim();if(!/^https:\/\/docs\.google\.com\//.test(u)){$("fmsg").textContent="Incolla il link del foglio Google, che inizia con https://docs.google.com/";return}window.open(u,"_blank","noopener");seq(OK)};
var KEYS=[["Do",0],["Re",2],["Mi",4],["Fa",5],["Sol",7],["La",9],["Si",11]],M={on:false,vol:.5,bpm:100,key:9,mood:"minor",l:{bass:1,arp:1,pad:1,drum:1},step:0,next:0},aud=$("maud");
try{var sv=JSON.parse(localStorage.getItem("music")||"null");if(sv){M.vol=sv.vol;M.bpm=sv.bpm;M.key=sv.key;M.mood=sv.mood;M.l=sv.l}}catch(e){}
function msave(){try{localStorage.setItem("music",JSON.stringify({vol:M.vol,bpm:M.bpm,key:M.key,mood:M.mood,l:M.l}))}catch(e){}}
function ac(){AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==="suspended")AC.resume();return AC}
function mhz(n){return 440*Math.pow(2,(n-69)/12)}
function nt(t,f,d,ty,v,cut,dest,a){var o=AC.createOscillator(),g=AC.createGain(),fl=AC.createBiquadFilter();a=a||.01;o.type=ty;o.frequency.value=f;fl.type="lowpass";fl.frequency.value=cut;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(fl);fl.connect(g);g.connect(dest);o.start(t);o.stop(t+d+.05)}
function ns(t,v,d,hp){if(!M.nb){M.nb=AC.createBuffer(1,AC.sampleRate*.3,AC.sampleRate);var x=M.nb.getChannelData(0);for(var i=0;i<x.length;i++)x[i]=Math.random()*2-1}var s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=M.nb;f.type="highpass";f.frequency.value=hp;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f);f.connect(g);g.connect(M.out);s.start(t);s.stop(t+d+.02)}
function kick(t){var o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(40,t+.12);g.gain.setValueAtTime(.6,t);g.gain.exponentialRampToValueAtTime(.0001,t+.28);o.connect(g);g.connect(M.out);o.start(t);o.stop(t+.3)}
function sched(s,t){var b=Math.floor(s/16)%4,st=s%16,m=M.mood==="minor",R=m?[0,-4,3,-2]:[0,7,9,5],Q2=m?[3,4,4,4]:[4,4,3,4],base=36+M.key+R[b],ch=[0,Q2[b],7],sp=60/M.bpm/4;
 if(M.l.bass&&st%2==0)nt(t,mhz(base),sp*1.8,"sawtooth",.3,500,M.out);
 if(M.l.arp)nt(t,mhz(base+24+ch[[0,1,2,1][st%4]]+(st%8>=4?12:0)),sp*1.5,"square",.06,2600,M.ai);
 if(M.l.pad&&st==0)ch.forEach(function(x){nt(t,mhz(base+12+x),sp*15,"sawtooth",.04,1100,M.out,.6);nt(t,mhz(base+12+x)*1.006,sp*15,"sawtooth",.04,1100,M.out,.6)});
 if(M.l.drum){if(st%4==0)kick(t);if(st==4||st==12){ns(t,.3,.18,1500);nt(t,190,.1,"triangle",.2,900,M.out)}if(st%2==0)ns(t,st%4==2?.12:.06,.05,7000)}}
function tick(){var sp=60/M.bpm/4;while(M.next<AC.currentTime+.15){sched(M.step,M.next);M.next+=sp;M.step++}}
function mui(){$("mplay").textContent=M.on?"⏸ Ferma musica":"▶ Avvia musica";$("mbv").textContent=M.bpm}
function mstart(){var c=ac();M.out=c.createGain();M.out.gain.value=M.vol;M.out.connect(c.destination);var d=c.createDelay(1),fb=c.createGain();d.delayTime.value=60/M.bpm*.75;fb.gain.value=.35;d.connect(fb);fb.connect(d);d.connect(M.out);M.dl=d;M.ai=c.createGain();M.ai.connect(M.out);M.ai.connect(d);M.step=0;M.next=c.currentTime+.1;M.timer=setInterval(tick,25);M.on=true;aud.pause();mui()}
function mstop(){clearInterval(M.timer);if(M.out)M.out.gain.setTargetAtTime(0,AC.currentTime,.05);M.on=false;mui()}
$("mplay").onclick=function(){M.on?mstop():mstart()};
$("mvol").value=M.vol*100;$("mvol").oninput=function(){M.vol=this.value/100;aud.volume=M.vol;if(M.out&&M.on)M.out.gain.value=M.vol;msave()};
$("mbpm").value=M.bpm;$("mbpm").oninput=function(){M.bpm=+this.value;if(M.dl)M.dl.delayTime.value=60/M.bpm*.75;mui();msave()};
$("mkey").innerHTML=KEYS.map(function(k){return '<option value="'+k[1]+'">'+k[0]+'</option>'}).join("");$("mkey").value=M.key;$("mkey").onchange=function(){M.key=+this.value;msave()};
$("mmood").value=M.mood;$("mmood").onchange=function(){M.mood=this.value;msave()};
document.querySelectorAll("[data-l]").forEach(function(c){c.checked=!!M.l[c.dataset.l];c.onchange=function(){M.l[c.dataset.l]=c.checked?1:0;msave()}});
$("mfile").onchange=function(){var f=this.files[0];if(!f)return;if(M.on)mstop();aud.src=URL.createObjectURL(f);aud.volume=M.vol;aud.play().catch(function(){})};
$("mbtn").onclick=function(){$("music").hidden=!$("music").hidden};$("mclose").onclick=function(){$("music").hidden=true};
mui();
var PAL={viola:{sky1:"#140a2e",sky2:"#5b1f8f",c1:"#8b3dff",c2:"#ff2e93",c3:"#ffd23f",g:"#c77dff"},lilla:{sky1:"#1e1538",sky2:"#7d63b8",c1:"#c9a6ff",c2:"#8f7bff",c3:"#ffb3e6",g:"#e0c8ff"},fucsia:{sky1:"#2a0a22",sky2:"#a0206e",c1:"#ff2e93",c2:"#ff6ad5",c3:"#ffd23f",g:"#ff5fb0"},giallo:{sky1:"#2b1a06",sky2:"#b4560f",c1:"#ffd23f",c2:"#ff9a1a",c3:"#ff2e93",g:"#ffd23f"},azzurro:{sky1:"#06182b",sky2:"#0b5f8a",c1:"#00c8ff",c2:"#5b6bff",c3:"#00ffd0",g:"#4de3ff"},anime:{sky1:"#1b1145",sky2:"#ff8fb8",c1:"#ff6ec7",c2:"#7df9ff",c3:"#fff3a8",g:"#ff6ec7"}};
var HEAD={viola:["#c79bff","#7b3fe4","#4a1d96","#2a0f55"],ciano:["#9ff3ff","#1fb8d6","#0b5d7a","#06364a"],rosa:["#ffb3da","#ff2e93","#9c1058","#5a0a33"],oro:["#fff0a8","#e6b800","#8a6a00","#4d3a00"]};
var LED={giallo:"#ffd23f",ciano:"#35e0ff",rosa:"#ff5fb0",verde:"#5dff8a",bianco:"#f4f4ff"};
var S={style:"synth",pal:"viola",c1:"",c2:"",grid:false,sun:false,sunc:"#ffd23f",sunanim:"pulsa",palms:false,road:false,lamps:"all",mnt:false,sea:false,who:"robot",head:"viola",led:"giallo"},D0=JSON.parse(JSON.stringify(S));
try{Object.assign(S,JSON.parse(localStorage.getItem("look2")||"{}"))}catch(e){}
function cols(){var p=PAL[S.style==="anime"?"anime":S.pal]||PAL.viola,o=Object.assign({},p);if(S.c1){o.c1=S.c1;o.g=S.c1}if(S.c2)o.c2=S.c2;return o}
var padC=mk("circle",{r:86,fill:"#1a0b36",stroke:"#ff2e93","stroke-width":2.5,filter:"url(#gl)"});
var tg=mk("g",{"class":"tars"}),tb=mk("g",{"class":"tb"},tg),tpos=[0,0];
for(var ti=0;ti<4;ti++){var tx=-30+ti*15,tc=mk("g",{"class":"tc"},tb);
 mk("rect",{x:tx,y:-45,width:15,height:90,fill:"#a9afbc"},tc);
 mk("rect",{x:tx,y:-45,width:3,height:90,fill:"#e1e5ec"},tc);
 mk("rect",{x:tx+12,y:-45,width:3,height:90,fill:"#6a7180"},tc);
 [-45,42].forEach(function(yy){mk("rect",{x:tx,y:yy,width:15,height:3,fill:"#4f5663"},tc)});
 [-18,21].forEach(function(yy){mk("rect",{x:tx,y:yy,width:15,height:3,fill:"#7d8493"},tc)});
 [-39,33].forEach(function(yy){mk("rect",{x:tx+6,y:yy,width:3,height:3,fill:"#4f5663"},tc)});
 if(ti==1){mk("rect",{x:tx+3,y:-36,width:9,height:24,fill:"#10200f"},tc);[[6,-30,6],[6,-24,3],[6,-18,6]].forEach(function(b){mk("rect",{x:tx+b[0],y:b[1],width:b[2],height:3,fill:"#ffb000"},tc)})}
 if(ti==3)mk("rect",{x:tx+6,y:-36,width:3,height:3,fill:"#5dff8a"},tc)}
tg.onclick=function(){seq([[220,0,.1],[180,.1,.14]]);if(!home.hidden)$("sub").textContent="Onestà al 90%. Umorismo al 75%."};
function walkTo(i){var a=(-90+i*60+30)*Math.PI/180,x=124*Math.cos(a),y=124*Math.sin(a);tpos=[x,y];tg.style.transition="transform .95s ease-in-out";tg.classList.add("walk");tg.style.transform="translate("+x+"px,"+y+"px)";setTimeout(function(){tg.classList.remove("walk")},950);return 1000}
function tarsHome(){if(S.who!=="tars")return;tg.style.transition="none";tg.style.transform="translate("+tpos[0]+"px,"+tpos[1]+"px)";void tg.getBoundingClientRect();tg.style.transition="transform .95s ease-in-out";tg.classList.add("walk");tg.style.transform="translate(0px,0px)";setTimeout(function(){tg.classList.remove("walk")},950)}
function palm(x,y,s){var F=[[-80,22],[-68,-6],[-46,-28],[-22,-40],[22,-40],[46,-28],[68,-6],[80,22]].map(function(p){var mx=p[0]/2,my=-96+p[1]/2;return '<path d="M0 -96Q'+mx+' '+(my-30)+' '+p[0]+' '+(-96+p[1])+'Q'+mx+' '+(my-10)+' 0 -96Z"/>'}).join("");return '<g transform="translate('+x+' '+y+') scale('+s+')" fill="#0d0620"><g class="sway"><path d="M-5 0Q8 -48 -6 -96L2 -96Q14 -48 5 0Z"/>'+F+'</g></g>'}
function drawScene(P){
 var A=S.style==="anime",DK="#0d0620",k,i,o='<defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+S.sunc+'"/><stop offset="1" stop-color="'+P.c2+'"/></linearGradient><clipPath id="sc"><circle cx="540" cy="410" r="110"/></clipPath><radialGradient id="hg2"><stop offset="0" stop-color="'+S.sunc+'" stop-opacity=".4"/><stop offset="1" stop-color="'+S.sunc+'" stop-opacity="0"/></radialGradient><radialGradient id="lg"><stop offset="0" stop-color="'+P.c3+'" stop-opacity=".85"/><stop offset="1" stop-color="'+P.c3+'" stop-opacity="0"/></radialGradient></defs>';
 if(S.sun){o+='<circle cx="540" cy="410" r="190" fill="url(#hg2)"/><g class="sun-'+S.sunanim+'"><circle cx="540" cy="410" r="110" fill="url(#sg)"'+(A?' stroke="#fff" stroke-width="4"':"")+'/>';
  if(!A){o+='<g clip-path="url(#sc)">';[[382,3],[398,5],[414,7],[430,9],[446,11],[462,13]].forEach(function(b){o+='<rect x="420" y="'+b[0]+'" width="240" height="'+b[1]+'" fill="'+P.sky2+'"/>'});o+='</g>'}o+='</g>'}
 if(A){for(k=0;k<46;k++)o+='<circle cx="'+((k*173)%800)+'" cy="'+((k*97)%300+10)+'" r="'+(k%5==0?1.8:1)+'" fill="#fff" opacity="'+(.4+(k%4)*.15)+'"/>';
  for(k=0;k<3;k++)o+='<g class="cl" style="animation-duration:'+(80+k*30)+'s;animation-delay:-'+(k*25)+'s"><ellipse cx="'+(100+k*270)+'" cy="'+(170+k*55)+'" rx="95" ry="20" fill="#ffb3d9"/><ellipse cx="'+(100+k*270)+'" cy="'+(180+k*55)+'" rx="95" ry="9" fill="#c77dff" opacity=".7"/><ellipse cx="'+(135+k*270)+'" cy="'+(155+k*55)+'" rx="48" ry="20" fill="#ffd3ec"/></g>';
  [[34,30,45,65,"#3f2a86",0],[46,40,30,80,"#1e1247",1]].forEach(function(L){for(i=0;i<800;i+=L[0]){var bh=L[2]+((i*(L[5]?53:37))%L[3]),by=470-bh;o+='<rect x="'+i+'" y="'+by+'" width="'+L[1]+'" height="'+bh+'" fill="'+L[4]+'"/>';if(L[5])for(var wy=by+8;wy<462;wy+=12)for(var wx=i+6;wx<i+L[1]-6;wx+=14)if(((wx*7+wy*3)%5)<2)o+='<rect x="'+wx+'" y="'+wy+'" width="4" height="6" fill="'+(wx%3?"#ffe27a":"#7df9ff")+'"/>'}})}
 
if(S.mnt)o+='<path d="M-40 470 L90 400 L150 440 L240 350 L320 450 L400 385 L480 455 L580 345 L660 440 L730 395 L840 470Z" fill="'+(A?"#6b5fa8":"#1a0b36")+'" stroke="'+P.g+'" stroke-width="2"/>';
 o+='<rect x="-200" y="470" width="1200" height="240" fill="'+(S.sea?"#0a1a44":"#12062a")+'"/>';
 if(S.sea){for(k=0;k<8;k++)o+='<line class="wv" x1="-200" x2="1000" y1="'+(486+k*26)+'" y2="'+(486+k*26)+'" stroke="'+P.c1+'" stroke-width="2" opacity=".55"/>'}
 else if(S.grid){for(i=-10;i<=10;i++)o+='<line x1="400" y1="470" x2="'+(400+i*90)+'" y2="700" stroke="'+P.g+'" stroke-width="1.5" opacity=".55"/>';for(k=1;k<=9;k++){var yy=470+230*Math.pow(k/9,2);o+='<line x1="-300" x2="1100" y1="'+yy+'" y2="'+yy+'" stroke="'+P.g+'" stroke-width="1.5" opacity=".5"/>'}}
 if(S.road){o+='<polygon points="400,470 215,700 585,700" fill="#0b0418" stroke="'+P.g+'" stroke-width="2"/><line class="dash" x1="400" y1="470" x2="400" y2="700" stroke="'+P.c3+'" stroke-width="3" stroke-dasharray="10 16"/>';
  [505,540,590,670].forEach(function(y,j){var s=(y-470)/230,hw=185*s;[-1,1].forEach(function(sd,q){var x=400+sd*(hw+16*s+6),lit=S.lamps==="all"||(S.lamps==="alt"&&(j+q)%2==0),t=y-150*s,bx=x-sd*22*s;
   o+='<line x1="'+x+'" y1="'+y+'" x2="'+x+'" y2="'+t+'" stroke="'+DK+'" stroke-width="'+(2+4*s)+'"/><line x1="'+x+'" y1="'+t+'" x2="'+bx+'" y2="'+(t-6*s)+'" stroke="'+DK+'" stroke-width="'+(2+3*s)+'"/>'+(lit?'<circle cx="'+bx+'" cy="'+(t-3*s)+'" r="'+(36*s)+'" fill="url(#lg)"/>':"")+'<circle cx="'+bx+'" cy="'+(t-3*s)+'" r="'+(5*s+1)+'" fill="'+(lit?P.c3:"#3a3350")+'"/>'})})}
 if(S.palms)[[430,512,1.5],[640,515,1.3],[110,548,1.7],[735,552,1.5]].forEach(function(p){o+=palm(p[0],p[1],p[2])});
 return o}
function apply(){var P=cols(),b=$("bgc"),st=b.style,rs=document.documentElement.style;
 ["sky1","sky2","c1","c2","c3"].forEach(function(k){st.setProperty("--"+k,P[k])});
 b.classList.toggle("anime",S.style==="anime");
 $("scene").innerHTML=drawScene(P);
 var hd=HEAD[S.head]||HEAD.viola;[0,1,2].forEach(function(j){$("hs"+j).setAttribute("stop-color",hd[j])});rs.setProperty("--hx",hd[3]);rs.setProperty("--led",LED[S.led]||LED.giallo);
 face.style.display=S.who==="robot"?"":"none";padC.style.display=tg.style.display=S.who==="tars"?"":"none";
 document.querySelectorAll("[data-k]").forEach(function(e){e._rd()});
 try{localStorage.setItem("look2",JSON.stringify(S))}catch(e){}}
$("els").innerHTML=[["grid","Griglia"],["sun","Sole"],["palms","Palme"],["road","Strada"],["mnt","Montagne"],["sea","Mare"]].map(function(e){return '<label class="chk"><input type="checkbox" data-k="'+e[0]+'"> '+e[1]+'</label>'}).join("");
$("pals").innerHTML=["viola","lilla","fucsia","giallo","azzurro"].map(function(n){var p=PAL[n];return '<button type="button" data-pal="'+n+'" style="background:linear-gradient(90deg,'+p.c1+','+p.c2+');color:#fff;text-shadow:0 0 3px #000">'+n[0].toUpperCase()+n.slice(1)+'</button>'}).join("");
$("pals").onclick=function(e){var p=e.target.dataset.pal;if(p){S.pal=p;S.c1=S.c2="";S.style="synth";apply()}};
document.querySelectorAll("[data-k]").forEach(function(el){var k=el.dataset.k;el._rd=function(){if(el.type==="checkbox")el.checked=!!S[k];else if(k==="c1"||k==="c2")el.value=S[k]||cols()[k];else el.value=S[k]};el.onchange=el.oninput=function(){S[k]=el.type==="checkbox"?el.checked:el.value;apply()}});
$("lreset").onclick=function(){Object.assign(S,JSON.parse(JSON.stringify(D0)));apply()};
$("lbtn").onclick=function(){$("look").hidden=!$("look").hidden};$("lclose").onclick=function(){$("look").hidden=true};
apply();
var vault=document.getElementById("vault");vault.value=store("vault")||"";
vault.oninput=function(){store("vault",vault.value)};
function recent(add){
 var l=[];try{l=JSON.parse(store("recent")||"[]")}catch(e){}
 if(add){l.unshift(add);l=l.slice(0,5);store("recent",JSON.stringify(l))}
 document.getElementById("recent").innerHTML=l.length?l.map(function(x){return "<li>"+x.replace(/</g,"&lt;")+"</li>"}).join(""):"<li>Ancora nessun invio.</li>";
}
recent();
document.getElementById("title").textContent=greet();
function entry(){
 var mat=document.getElementById("mat").value.trim(),arg=document.getElementById("arg").value.trim(),txt=document.getElementById("txt").value.trim();
 if(!mat||!arg||!txt){msg.textContent="Compila materia, argomento e appunti.";return null}
 var d=new Date().toLocaleDateString("it-IT");
 return {mat:mat,arg:arg,md:"\n## "+arg+"\n*"+d+"*\n\n"+txt+"\n"};
}
document.getElementById("send").onclick=function(){
 var e=entry();if(!e)return;
 var u="obsidian://new?"+(vault.value.trim()?"vault="+encodeURIComponent(vault.value.trim())+"&":"")+"file="+encodeURIComponent("Studio/"+e.mat)+"&append=true&content="+encodeURIComponent(e.md);
 var a=document.createElement("a");a.href=u;a.target="_top";document.body.appendChild(a);a.click();a.remove();
 recent(e.mat+": "+e.arg);seq(OK);
 msg.textContent="Inviato a Obsidian. Se non si apre, controlla che sia installato e che il nome del vault sia giusto.";
};
function find(){
 var q=document.getElementById("q").value.trim(),s=document.getElementById("smsg");
 if(!q){s.textContent="Scrivi cosa cercare.";return}
 var u="obsidian://search?"+(vault.value.trim()?"vault="+encodeURIComponent(vault.value.trim())+"&":"")+"query="+encodeURIComponent(q);
 var a=document.createElement("a");a.href=u;a.target="_top";document.body.appendChild(a);a.click();a.remove();
 recent("Ricerca: "+q);seq(OK);
 s.textContent="Ricerca inviata a Obsidian. Se non si apre, controlla il nome del vault nelle impostazioni.";
}
document.getElementById("find").onclick=find;
document.getElementById("q").onkeydown=function(e){if(e.key==="Enter")find()};
document.getElementById("copy").onclick=function(){
 var e=entry();if(!e)return;
 try{navigator.clipboard.writeText(e.md).then(function(){msg.textContent="Testo copiato."},function(){msg.textContent="Copia non riuscita. Seleziona il testo a mano."})}catch(x){msg.textContent="Copia non riuscita. Seleziona il testo a mano."}
};
// --- Registri locali (idee, sport, canto) ---
function lget(k){try{return JSON.parse(store(k)||"[]")}catch(e){return []}}
function lput(k,l){store(k,JSON.stringify(l))}
function ymd(d){return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)}
function itd(s){var p=s.split("-");return p[2]+"/"+p[1]+"/"+p[0]}
function obs(file,md){var v=vault.value.trim(),u="obsidian://new?"+(v?"vault="+encodeURIComponent(v)+"&":"")+"file="+encodeURIComponent(file)+"&append=true&content="+encodeURIComponent(md);var a=document.createElement("a");a.href=u;a.target="_top";document.body.appendChild(a);a.click();a.remove()}
function li(ul,main,sub,onDel){var l=document.createElement("li"),sp=document.createElement("span"),sm=document.createElement("small"),b=document.createElement("button");sp.textContent=main;sm.textContent=sub;sp.appendChild(sm);b.type="button";b.textContent="✕";b.setAttribute("aria-label","Elimina");b.onclick=onDel;l.appendChild(sp);l.appendChild(b);ul.appendChild(l)}
// Idee
$("ifile").value=store("ifile")||"";$("ifile").oninput=function(){store("ifile",this.value.trim())};
function ideas(){var ul=$("ilist"),l=lget("ideas");ul.innerHTML="";if(!l.length){ul.innerHTML="<li>Ancora nessuna idea.</li>";return}
 l.forEach(function(x,i){li(ul,x.t,(x.tag?"#"+x.tag+" · ":"")+x.d+(x.o?" · in Obsidian":""),function(){var a=lget("ideas");a.splice(i,1);lput("ideas",a);ideas()})})}
function idea(toObs){var t=$("itxt").value.trim(),tag=$("itag").value.trim().replace(/^#/,"").replace(/\s+/g,"-");
 if(!t){$("imsg").textContent="Scrivi prima l’idea.";return}
 var n=new Date(),d=n.toLocaleDateString("it-IT")+" "+n.toLocaleTimeString("it-IT",{hour:"2-digit",minute:"2-digit"});
 if(toObs)obs($("ifile").value.trim()||"Idee/Inbox","\n- [ ] "+t.replace(/\s*\n\s*/g," ")+(tag?" #"+tag:"")+" ("+d+")");
 var l=lget("ideas");l.unshift({t:t,tag:tag,d:d,o:toObs?1:0});lput("ideas",l.slice(0,100));
 $("itxt").value="";ideas();seq(OK);
 $("imsg").textContent=toObs?"Idea inviata a Obsidian e salvata qui.":"Idea salvata qui.";}
$("isend").onclick=function(){idea(1)};$("isave").onclick=function(){idea(0)};
ideas();
// Sessioni (attività fisica e canto)
function logger(o){var K=o.key,P=o.p,msg=$(o.msg);$(P+"date").value=ymd(new Date());
 function draw(){var l=lget(K),ul=$(P+"list"),w=new Date(),n=0,m=0,days={},st=0;
  w.setHours(0,0,0,0);w.setDate(w.getDate()-(w.getDay()+6)%7);w=ymd(w);
  l.forEach(function(x){if(x.date>=w){n++;m+=x.min}days[x.date]=1});
  for(var d=new Date(),k=0;k<366;k++){if(days[ymd(d)])st++;else if(k>0)break;d.setDate(d.getDate()-1)}
  $(P+"stats").innerHTML="<div><b>"+n+"</b>sessioni<br>questa settimana</div><div><b>"+m+"</b>minuti<br>questa settimana</div><div><b>"+st+"</b>giorni<br>di fila</div>";
  ul.innerHTML="";if(!l.length){ul.innerHTML="<li>Ancora nessuna sessione.</li>";return}
  l.slice(0,30).forEach(function(x,i){li(ul,x.type+" · "+x.min+" min"+(x.song?" · "+x.song:""),itd(x.date)+" · "+x.lv+(x.note?" · "+x.note:""),function(){var a=lget(K);a.splice(i,1);lput(K,a);draw()})})}
 $(P+"save").onclick=function(){var date=$(P+"date").value,min=parseInt($(P+"min").value,10),type=$(P+"type").value.trim();
  if(!date||!(min>0)||!type){msg.textContent="Indica data, minuti e "+o.what+".";return}
  var e={date:date,min:min,type:type,lv:$(P+"int").value,note:$(P+"note").value.trim()};if(o.song)e.song=$(P+"song").value.trim();
  var l=lget(K);l.push(e);l.sort(function(a,b){return a.date<b.date?1:a.date>b.date?-1:0});lput(K,l);
  $(P+"min").value="";$(P+"note").value="";if(o.song)$(P+"song").value="";draw();seq(OK);msg.textContent="Sessione registrata."};
 $(P+"csv").onclick=function(){var l=lget(K),q=function(v){return '"'+String(v==null?"":v).replace(/"/g,'""')+'"'};
  if(!l.length){msg.textContent="Non ci sono ancora sessioni da esportare.";return}
  var rows=[o.head].concat(l.map(function(x){return o.song?[x.date,x.type,x.min,x.lv,x.song,x.note]:[x.date,x.type,x.min,x.lv,x.note]}));
  var b=new Blob(["\ufeff"+rows.map(function(r){return r.map(q).join(";")}).join("\r\n")],{type:"text/csv"}),a=document.createElement("a");
  a.href=URL.createObjectURL(b);a.download=K+".csv";document.body.appendChild(a);a.click();a.remove()};
 draw()}
logger({key:"sport",p:"s",msg:"smsg2",what:"attività",head:["Data","Attività","Minuti","Intensità","Note"]});
logger({key:"canto",p:"c",msg:"cmsg",what:"cosa hai fatto",song:1,head:["Data","Cosa","Minuti","Voce","Brano","Note"]});
if("serviceWorker" in navigator){window.addEventListener("load",function(){navigator.serviceWorker.register("sw.js").catch(function(){})})}
