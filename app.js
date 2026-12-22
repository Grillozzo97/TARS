var segs=[{id:"panel",n:"Domande cliniche",c:"#a66bff",ic:"✚",on:1},{id:"cal",n:"Calendario",c:"#4d8dff",ic:"▦",on:1,d:"Turni, cene e compleanni",say:["Calendario: turni e impegni, tutti in ordine.","Il calendario. Io non ho weekend, ma tengo d'occhio i tuoi."]},{id:"agd",n:"Cose da fare",c:"#ff5f6b",ic:"☰",on:1,d:"Attività, scadenze e priorità",say:["Cose da fare: una alla volta, partendo da quella che scade prima.","Cose da fare. Spuntarne una dà più soddisfazione di un aggiornamento firmware."]},{id:"diario",n:"Diario",c:"#c6f24e",ic:"✎",on:1,d:"Fatti, pensieri e appunti",say:["Diario: scrivi qui, oppure dettalo a me.","Il diario. Leggo tutto e non racconto niente a nessuno."]},{id:"idee",n:"Idee",c:"#ff3fa4",ic:"✦",on:1},{id:"sport",n:"Attività fisica",c:"#ff8a3d",ic:"⚡",on:1},{id:"musica",n:"Musica",c:"#2fe0ff",ic:"♫",on:1},{id:"fin",n:"Finanze",c:"#ffd23f",ic:"€",on:1},{id:"phil",n:"Filosofia di vita",c:"#7d8bff",ic:"∞",on:1}];
var muted=false,AC=null,PEN=[392,440,523,587,659,784],OK=[[523,0,.1],[659,.1,.1],[784,.2,.2]];
try{muted=localStorage.getItem("muted")==="1"}catch(e){}
function seq(a){if(muted)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();a.forEach(function(n){var o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+n[1];o.type="triangle";o.frequency.value=n[0];g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.12,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+n[2]);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+n[2]+.02)})}catch(e){}}
function greet(){var o=new Date().getHours();return (o<12?"Buongiorno":o<18?"Buon pomeriggio":"Buonasera")+(nome()?", "+nome():"")}
// Nome preso dall'account Google (accesso.js); senza accesso il saluto resta generico
function nome(){try{return JSON.parse(localStorage.getItem("boto-accesso")||"{}").n||""}catch(e){return ""}}
var mb=document.getElementById("mute");
mb.checked=!muted;
mb.onchange=function(){muted=!mb.checked;try{localStorage.setItem("muted",muted?"1":"0")}catch(e){}seq(OK)};
var home=document.getElementById("home"),panel=document.getElementById("panel"),msg=document.getElementById("msg");
function store(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
function $(i){return document.getElementById(i)}
var VIEWS=["agd","diario","imp","panel","cal","phil","fin","idee","sport","musica"],INFO={agd:["Cose da fare","Le tue attività, in ordine di scadenza."],diario:["Diario","Fatti, pensieri e idee, in ordine."],imp:["Impostazioni","Aspetto, suoni, account e backup."],cal:["Calendario","Il tuo Google Calendar, con BOTO."],idee:["Idee","Annotala prima che scappi."],sport:["Attività fisica","Registra il tuo allenamento."],musica:["Musica","Le tue canzoni e playlist di YouTube."],panel:["Domande cliniche","Scrivi una domanda o una parola chiave."],phil:["Filosofia di vita","Un pensiero per oggi."],fin:["Finanze","Spese, entrate e budget."]};
// Apre una sezione (prima si chiamava open() e copriva window.open)
function openSec(s){
 if(!s.on){$("sub").textContent=s.n+" arriverà presto.";return}
 home.hidden=true;VIEWS.forEach(function(v){$(v).hidden=v!==s.id});
 $("title").textContent=INFO[s.id][0];$("sub").textContent=INFO[s.id][1];
 if(s.id==="phil")showQ();
 if(s.id==="idee")setTimeout(function(){$("itxt").focus()},50);
 document.dispatchEvent(new CustomEvent("hub:view",{detail:s.id}));
}
function goHome(){VIEWS.forEach(function(v){$(v).hidden=true});home.hidden=false;$("title").textContent=greet();$("sub").textContent="Scegli un ambito.";document.dispatchEvent(new CustomEvent("hub:view",{detail:"home"}))}
document.querySelectorAll(".back").forEach(function(b){b.onclick=function(){seq([[330,0,.1]]);goHome()}});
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
function mui(){$("mplay").textContent=M.on?"⏸ Ferma musica":"▶ Avvia musica";$("mbv").textContent=M.bpm;mtop()}
// Fuori dalla sezione Musica resta in alto un pulsante per fermare il generatore o il proprio brano
function mtop(){$("mstopb").hidden=!M.on&&aud.paused}
aud.onplay=aud.onpause=mtop;$("mstopb").onclick=function(){if(M.on)mstop();aud.pause()};
function mstart(){var c=ac();M.out=c.createGain();M.out.gain.value=M.vol;M.out.connect(c.destination);var d=c.createDelay(1),fb=c.createGain();d.delayTime.value=60/M.bpm*.75;fb.gain.value=.35;d.connect(fb);fb.connect(d);d.connect(M.out);M.dl=d;M.ai=c.createGain();M.ai.connect(M.out);M.ai.connect(d);M.step=0;M.next=c.currentTime+.1;M.timer=setInterval(tick,25);M.on=true;aud.pause();if(window.Musica)Musica.pause();mui()}
function mstop(){clearInterval(M.timer);if(M.out)M.out.gain.setTargetAtTime(0,AC.currentTime,.05);M.on=false;mui()}
$("mplay").onclick=function(){M.on?mstop():mstart()};
$("mvol").value=M.vol*100;$("mvol").oninput=function(){M.vol=this.value/100;aud.volume=M.vol;if(M.out&&M.on)M.out.gain.value=M.vol;msave()};
$("mbpm").value=M.bpm;$("mbpm").oninput=function(){M.bpm=+this.value;if(M.dl)M.dl.delayTime.value=60/M.bpm*.75;mui();msave()};
$("mkey").innerHTML=KEYS.map(function(k){return '<option value="'+k[1]+'">'+k[0]+'</option>'}).join("");$("mkey").value=M.key;$("mkey").onchange=function(){M.key=+this.value;msave()};
$("mmood").value=M.mood;$("mmood").onchange=function(){M.mood=this.value;msave()};
document.querySelectorAll("[data-l]").forEach(function(c){c.checked=!!M.l[c.dataset.l];c.onchange=function(){M.l[c.dataset.l]=c.checked?1:0;msave()}});
$("mfile").onchange=function(){var f=this.files[0];if(!f)return;if(M.on)mstop();aud.src=URL.createObjectURL(f);aud.volume=M.vol;aud.play().catch(function(){})};
mui();
// --- Aspetto: sfondo, colori neon ---
var NEON={"viola-ciano":["#3ff0ff","#a45bff"],"viola-giallo":["#ffd23f","#a45bff"],"ciano-magenta":["#3ff0ff","#ff3fd8"],"ambra-rosso":["#ffb43f","#ff3f6e"],"verde-blu":["#4dffa8","#3f8cff"]};
var S={bg:"spazio",neon:"viola-ciano",c1:"",c2:"",tilt:62,quips:true},D0=JSON.parse(JSON.stringify(S));
try{Object.assign(S,JSON.parse(localStorage.getItem("look3")||"{}"))}catch(e){}
function cols(){var n=(NEON[S.neon]||NEON["viola-ciano"]).slice();if(S.c1)n[0]=S.c1;if(S.c2)n[1]=S.c2;return n}
function apply(){var n=cols(),rs=document.documentElement.style;
 rs.setProperty("--neon",n[0]);rs.setProperty("--neon2",n[1]);
 document.querySelectorAll("[data-k]").forEach(function(e){e._rd()});
 try{localStorage.setItem("look3",JSON.stringify(S))}catch(e){}
 document.dispatchEvent(new CustomEvent("hub:look",{detail:S}))}
$("pals").innerHTML=Object.keys(NEON).map(function(k){var p=NEON[k];return '<button type="button" data-pal="'+k+'" style="border-color:'+p[0]+';box-shadow:0 0 10px '+p[1]+';background:linear-gradient(90deg,'+p[0]+'33,'+p[1]+'55)">'+k.split("-").map(function(w){return '<span style="color:'+(w===k.split("-")[0]?p[1]:p[0])+'">'+w+'</span>'}).join(" + ")+'</button>'}).join("");
$("pals").onclick=function(e){var p;if(p=e.target.closest("[data-pal]")){S.neon=p.dataset.pal;S.c1=S.c2="";apply()}};
document.querySelectorAll("[data-k]").forEach(function(el){var k=el.dataset.k;el._rd=function(){if(el.type==="checkbox")el.checked=!!S[k];else if(k==="c1"||k==="c2")el.value=cols()[k==="c1"?0:1];else el.value=S[k]};el.onchange=el.oninput=function(){S[k]=el.type==="checkbox"?el.checked:el.type==="range"?+el.value:el.value;apply()}});
$("lreset").onclick=function(){Object.assign(S,JSON.parse(JSON.stringify(D0)));apply()};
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
// Sessioni (attività fisica). Il vecchio registro "canto" resta in localStorage.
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
if("serviceWorker" in navigator){window.addEventListener("load",function(){navigator.serviceWorker.register("sw.js").catch(function(){})})}

