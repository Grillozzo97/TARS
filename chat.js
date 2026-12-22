// Chat e battute di BOTO. Risposte locali; se in boto-ai.js è attiva l'IA, risponde Claude.
// Le frasi stanno in battute.js. Serietà e umorismo (0-100) decidono quale carattere parla
// (formale, amichevole, ironico, buffone), quanto spesso BOTO interviene e come si muove.
(function(){
 var NAME="BOTO",P={serio:70,umor:60};
 try{Object.assign(P,JSON.parse(store("persona")||"{}"))}catch(e){}
 var M=function(){return window.Mascot},say=$("say"),log=$("clog"),typing=null,busy=0;
 var V=window.BotoVoce,F2={f:"serious",a:"happy",i:"serious",b:"happy"};
 function u01(){var w=V.pesi(P);return w.i+w.b} // quanto pesa l'umorismo, da 0 a 1
 function di(cat,v){return V.di(cat,P,v)}
 // argomenti delicati: niente battute, qualunque sia il cursore
 var GRAVE=/funeral|lutto|\bmort[oaie]\b|deced|incident|tumor|cancro|suicid|farmi (del )?male|piang|triste|depress|stanc|stress|ansia|giornataccia|non ce la|panico|litigat|licenzi|urgen|emergenz|umore|male\b/;
 function fascia(){var h=new Date().getHours();return h<6?"notte":h<12?"mattina":h<15?"pranzo":h<19?"pomeriggio":"sera"}
 function giorno(){var d=new Date(),g=d.getDate(),m=d.getMonth()+1,w=d.getDay();
  return m===12&&g>=8&&g<=24?"natale":m===12&&g===31||m===1&&g<=6?"capodanno":m===8&&g>=13&&g<=16?"ferragosto":w===1?"lunedi":w===5?"venerdi":w%6===0?"weekend":""}
 function sportivo(){var l=lget("sport").filter(function(x){return x.date>=ymd(new Date(Date.now()-6*864e5))}),n=l.length;return n?di("sport_si",{x:n+(n>1?" allenamenti":" allenamento")}):di("sport_no")}
 function ideatore(){var n=lget("ideas").length;return n?di("idee_si",{n:n}):di("idee_no")}
 function citazione(){return "Pensiero del momento: «"+Q[Math.floor(Math.random()*Q.length)][0]+"»"}
 function turni(){if(!window.Cal)return null;var d=Cal.today(),l=Cal.range(d,d).filter(Cal.isShift);
  if(l.length)return function(){return di("turno_oggi",{x:l.map(function(e){return e.t+" "+Cal.when(e,d)}).join(", ")})};
  return Cal.linked()?function(){return di("turno_no")}:null}
 function scadenze(){if(!window.G)return null;var d=ymd(new Date()),t=G.tasks().filter(function(x){return !x.done&&x.due}),o=t.filter(function(x){return x.due<d}).length,g=t.filter(function(x){return x.due===d});
  if(g.length)return function(){return di("oggi_scade",{x:g.slice(0,3).map(function(x){return x.t}).join(", ")+(g.length>3?" e altro":"")})};
  return o?function(){return di("scadute",{n:o})}:null}
 // Una frase adatta al momento: per lo più pensieri sparsi, a volte legata a ora, giorno o dati dell'app.
 // Le barzellette compaiono in proporzione all'umorismo: a zero non ne esce nessuna.
 var ultima="";
 function spunto(){var l=[["vario",6,function(){return di("vario")}],["ora",1.2,function(){return di(fascia())}],["sport",.8,sportivo],["idee",.7,ideatore],["frase",.7,citazione],["risata",5*u01(),function(){return di("barzelletta")}]],g=giorno(),x;
  if(g)l.push(["giorno",1,function(){return di(g)}]);
  try{if(x=turni())l.push(["turni",1,x])}catch(e){}try{if(x=scadenze())l.push(["scad",1.2,x])}catch(e){}
  l=l.filter(function(y){return y[1]>0&&(y[0]==="vario"||y[0]!==ultima)});
  var t=0,r;l.forEach(function(y){t+=y[1]});r=Math.random()*t;for(var i=0;i<l.length-1;i++){r-=l[i][1];if(r<=0)break}
  ultima=l[i][0];return l[i][2]()}
 // gesti e volto seguono il carattere della frase appena scelta
 function gesto(){var k=V.ultimo();if(!M())return;M().face(F2[k],k==="b"?2600:1600);if(k==="b"){M().hop();if(Math.random()<.4)M().twirl()}else if(k==="a")M().hop()}
 function show(t,me){
  if(me){add(t,"me");return}
  add(t,"bot");clearInterval(typing);var i=0;say.innerHTML="<b>"+NAME+"</b><span></span>";var sp=say.lastChild;
  if(M())M().talk(Math.min(6000,t.length*28));
  typing=setInterval(function(){i+=2;sp.textContent=t.slice(0,i);if(i>=t.length)clearInterval(typing)},28);
 }
 window.BotoSay=function(t){show(t)};
 // Comandi locali dei moduli: (window.BotoCmd=window.BotoCmd||[]).push(function(testo){return risposta o null})
 window.BotoLocal=function(t){if(window.Diario&&Diario.isDict())return null;var l=window.BotoCmd||[];for(var i=0;i<l.length;i++){var r=l[i](t);if(r)return coda(t,r)}return null};
 // dopo un comando riuscito, con umorismo alto, una piccola aggiunta; mai su errori, domande o temi delicati
 function coda(t,r){return typeof r==="string"&&r.length<140&&/segnat|aggiunt|salvat|: fatto|spostat|registrat/i.test(r)&&!/\?|\bnon\b|nessun|umore/i.test(r)&&!GRAVE.test(norm(t))&&Math.random()<u01()*.6?r+" "+di("coda"):r}
 function add(t,c){var li=document.createElement("li");li.className=c;li.textContent=t;log.appendChild(li);while(log.children.length>40)log.removeChild(log.firstChild);log.scrollTop=log.scrollHeight;
  var h=[];try{h=JSON.parse(store("chatlog")||"[]")}catch(e){}h.push([c,t]);store("chatlog",JSON.stringify(h.slice(-40)))}
 function norm(s){return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")}
 var SEC=[[/calendari|agenda|turni/,"cal"],[/clinic|domand|studi|obsidian|medic/,"panel"],[/attivita(?! fisic)|cose da fare|scadenz/,"agd"],[/diari/,"diario"],[/ide[ae]/,"idee"],[/sport|allen|palestra|corsa|fisic/,"sport"],[/musica|canzon|playlist|youtube|canto|cantare/,"musica"],[/finanz|soldi|spes|conti/,"fin"],[/filosof|frase|pensiero|citazion/,"phil"]];
 function reply(raw){
  var t=norm(raw),m,r,volto="",scherzo=true; // scherzo: si può aggiungere una battuta in coda
  if(r=BotoLocal(raw)){if(M())M().face("happy",1500);return r}
  // appunti e dettatura nel diario (diario.js)
  if(window.Diario&&(r=Diario.chat(raw))){if(M())M().face("happy",1500);return r}
  if(/suicidarmi|ammazzarmi|uccidermi|farla finita|farmi (del )?male|voglio morire/.test(t)){if(M())M().face("idle",1500);return "Mi preoccupa quello che scrivi, e non devi affrontarlo in solitudine. Se c'è un pericolo adesso chiama il 112. Per parlare con qualcuno c'è Telefono Amico Italia, 02 2327 2327. Se puoi, scrivi subito a una persona di cui ti fidi."}
  if(m=t.match(/(serieta|serio)\D{0,12}(\d{1,3})/)){setP("serio",+m[2]);r="Serietà: "+P.serio+"%. "+di("tono");scherzo=false}
  else if(m=t.match(/(umorismo|ironia|simpatia)\D{0,12}(\d{1,3})/)){setP("umor",+m[2]);r="Umorismo: "+P.umor+"%. "+di("tono");scherzo=false}
  else if(/^(ciao|ehi|hey|salve|buongiorno|buonasera|buon pomeriggio)/.test(t))r=greet()+". "+di("ciao");
  else if(/come (stai|va)/.test(t)){r=di("comestai");scherzo=false}
  else if(/chi sei|come ti chiami|cosa sei/.test(t)){r=di("chisei");scherzo=false}
  else if(/cosa (sai|puoi) fare|aiuto|help|comandi/.test(t))r="Posso aprire un ambito (es. «apri idee»), dirti l'ora e la data, riassumere allenamenti e idee, darti un pensiero filosofico o una battuta. Prendo appunti: «nota: oggi turno pesante #reparto», oppure «ti racconto» e ogni messaggio va nel diario finché non dici «fine». Gestisco turni e appuntamenti: «domani guardia 8-20», «che turni ho questa settimana», «aggiungimi una cena con Marco venerdì alle 20», «quante ore questo mese», «briefing». Segno abitudini e umore: «fatto lettura», «umore 4», «riepilogo». Puoi anche dirmi «serietà 80» o «umorismo 20».";
  else if(/che ore|ora e|che ora/.test(t))r="Sono le "+new Date().toLocaleTimeString("it-IT",{hour:"2-digit",minute:"2-digit"})+".";
  else if(/che giorno|data di oggi|oggi e/.test(t))r="Oggi è "+new Date().toLocaleDateString("it-IT",{weekday:"long",day:"numeric",month:"long",year:"numeric"})+".";
  else if(/battut|barzellett|ridere|scherz/.test(t)){r=(P.umor<15?"Con l'umorismo quasi a zero non è il mio forte, ma eccola. ":"")+di("barzelletta");scherzo=false}
  else if(/(apri|vai|portami|mostra)/.test(t)&&SEC.some(function(x){if(x[0].test(t)){m=x[1];return 1}})){var i=segs.findIndex(function(s){return s.id===m});window.Disc&&Disc.choose(i);setTimeout(function(){openSec(segs[i])},900);r=di("apro",{x:segs[i].n});scherzo=false}
  else if(/allenat|sport|palestra/.test(t))r=sportivo();
  else if(/ide[ae]/.test(t))r=ideatore();
  else if(/frase|pensiero|filosof|citazion/.test(t)){r=citazione();scherzo=false}
  else if(/stanc|stress|ansia|giornataccia|non ce la|trist|piang/.test(t)){r=di("stanco");volto="idle"}
  else if(/funeral|lutto|\be mort[oaie]\b|deced|tumor|cancro|depress/.test(t)){r=di("grave");volto="idle"}
  else if(/grazie/.test(t))r=di("grazie");
  else if(/sei (stupido|scemo|inutile)/.test(t)){r=di("insulto");volto="think";scherzo=false}
  else{r=di("nonso");volto="think";scherzo=false}
  if(scherzo&&!GRAVE.test(t)&&Math.random()<u01()*.45)r+=" "+di("barzelletta");
  if(M())M().face(volto||F2[V.ultimo()]||"happy",1800);
  return r}
 function setP(k,v){P[k]=Math.max(0,Math.min(100,v));$(k).value=P[k];sync()}
 window.BotoChat={P:P,setP:function(k,v){setP(k,v)}};
 function sync(){$("sv").textContent=P.serio;$("uv").textContent=P.umor;$("tono").textContent="Carattere: "+V.nome(P)+".";store("persona",JSON.stringify(P));if(M())M().mood(P.serio/100,P.umor/100)}
 ["serio","umor"].forEach(function(k){$(k).value=P[k];$(k).oninput=function(){P[k]=+this.value;sync()};$(k).onchange=function(){show(di("tono"));gesto()}});
 // Immagini allegate (es. screenshot dei turni): ridotte qui, inviate solo all'IA scelta, mai salvate
 var pics=[];
 function picDraw(){var b=$("cimgs");b.innerHTML="";b.hidden=!pics.length;pics.forEach(function(p,i){var x=document.createElement("button"),g=document.createElement("img");x.type="button";x.setAttribute("aria-label","Togli l'immagine "+(i+1));g.src="data:"+p.type+";base64,"+p.data;g.alt="";x.appendChild(g);x.onclick=function(){pics.splice(i,1);picDraw()};b.appendChild(x)})}
 function picAdd(files){[].slice.call(files).filter(function(f){return /^image\//.test(f.type)}).reduce(function(p,f){return p.then(function(){if(pics.length>=4)return;return createImageBitmap(f).then(function(m){
   var k=Math.min(1,2560/Math.max(m.width,m.height)),c=document.createElement("canvas");c.width=Math.round(m.width*k);c.height=Math.round(m.height*k);var g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.drawImage(m,0,0,c.width,c.height);
   pics.push({type:"image/jpeg",data:c.toDataURL("image/jpeg",.9).split(",")[1]});picDraw()})})},Promise.resolve()).catch(function(){show("Non riesco ad aprire questa immagine. Prova con uno screenshot o una foto JPG.")})}
 $("cpic").onclick=function(){$("cfile").value="";$("cfile").click()};$("cfile").onchange=function(){picAdd(this.files)};
 $("cin").addEventListener("paste",function(e){var f=e.clipboardData&&e.clipboardData.files;if(f&&f.length){e.preventDefault();picAdd(f)}});
 function think(on){var o=log.querySelector(".wait");if(o)o.remove();if(on){var li=document.createElement("li");li.className="bot wait";li.textContent=on;log.appendChild(li);log.scrollTop=log.scrollHeight}}
 $("cform").onsubmit=function(e){e.preventDefault();var v=$("cin").value.trim();if(!v&&!pics.length)return;
  if(pics.length){if(busy){show("Un attimo, sto ancora rispondendo.");return}
   if(!window.BotoAI||!BotoAI.on()){show("Per leggere le immagini mi serve Gemini: attivalo qui sotto, in «Intelligenza artificiale».");$("aiset").open=true;return}
   var im=pics;pics=[];picDraw();$("cin").value="";show("📷 "+(v||(im.length>1?im.length+" immagini":"Immagine")),1);
   busy=1;think("Leggo l'immagine…");if(M())M().face("think",8000);
   BotoAI.ask(v||"Questi sono i miei turni o impegni: leggili e preparali per il calendario.",im).then(function(r){think();show(r)},function(err){think();pics=im;picDraw();$("cin").value=v;show(BotoAI.why(err)+" L'immagine è ancora allegata: puoi riprovare.")}).then(function(){busy=0});return}
  $("cin").value="";show(v,1);
  var A=window.BotoAI,d=window.Diario&&Diario.chat;
  // Con l'IA attiva risponde Claude; i comandi locali del diario (dettatura, «nota: …») restano immediati.
  if(busy){show("Un attimo, sto ancora rispondendo.");return}
  if(!A||!A.on()){setTimeout(function(){show(reply(v))},350);return}
  var c=BotoLocal(v);if(c){show(c);return}
  if(d){var r=Diario.chat(v);if(r){show(r);return}}
  busy=1;clearInterval(typing);say.innerHTML="<b>"+NAME+"</b><span>sto pensando…</span>";think("Sto pensando…");if(M())M().face("think",4000);
  A.ask(v).then(function(r){think();show(r)},function(err){think();show(A.why(err)+" Rispondo in locale: "+reply(v))}).then(function(){busy=0})};
 try{JSON.parse(store("chatlog")||"[]").forEach(function(x){var li=document.createElement("li");li.className=x[0];li.textContent=x[1];log.appendChild(li)})}catch(e){}
 // reazioni al carosello
 // più umorismo = più commenti mentre si scorre
 document.addEventListener("hub:select",function(e){var s=e.detail.seg;if(M())M().turnTo(0);if(V.ha("s_"+s.id)&&Math.random()<.35+.55*u01()){show(di("s_"+s.id));if(M())M().face(F2[V.ultimo()],1500)}});
 document.addEventListener("hub:open",function(){if(M())M().twirl()});
 // toccare BOTO avvia il videogioco (gioco/avvio.js): la battuta si chiede toccando il fumetto
 var tocchi=[];
 function battuta(){var n=Date.now();tocchi=tocchi.filter(function(x){return n-x<15000});tocchi.push(n);seq([[600,0,.08],[900,.08,.14]]);
  if(tocchi.length>=6){tocchi=[];show(di("insisti"))}else show(spunto());gesto()}
 say.tabIndex=0;say.title="Tocca per una battuta";say.onclick=battuta;say.onkeydown=function(e){if(e.key==="Enter"){e.preventDefault();battuta()}};
 // frasi spontanee ogni tanto, solo sulla home: rare se è serio, frequenti se è un buffone
 setInterval(function(){if(!S.quips||window.BotoGioco&&BotoGioco.aperto||home.hidden||document.hidden||document.activeElement===$("cin"))return;if(Math.random()<.12+.6*u01()*(1-.35*P.serio/100)){show(spunto());gesto()}},45000);
 function start(){sync();var g=giorno(),nuovo=!log.children.length;
  show(greet()+". "+(nuovo?"Sono "+NAME+": scorri le schede o scrivimi qui sotto.":di(g&&Math.random()<.35?g:fascia())))}
 if(window.Mascot)start();else{document.addEventListener("mascot:ready",start,{once:true});setTimeout(function(){if(!say.textContent)start()},1500)}
})();
