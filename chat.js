// Chat e battute di BOTO. Risposte locali; se in boto-ai.js è attiva l'IA, risponde Claude.
// Serietà e umorismo (0-100) decidono il tono: più serio = più asciutto e preciso,
// più umorismo = più probabilità di una battuta in coda alla risposta.
(function(){
 var NAME="BOTO",P={serio:70,umor:60};
 try{Object.assign(P,JSON.parse(store("persona")||"{}"))}catch(e){}
 var M=function(){return window.Mascot},say=$("say"),log=$("clog"),typing=null,busy=0;
 function pick(a){return a[Math.floor(Math.random()*a.length)]}
 function lvl(){return {s:P.serio/100,u:P.umor/100}}
 function tone(serious,playful){var l=lvl();return Math.random()<l.s*(1.2-l.u*.4)?pick(serious):pick(playful)}
 var JOKES=[
  "Ho provato il jogging. Il cardiofrequenzimetro segnava zero: non ho un cuore, ho una ventola.",
  "Ho chiesto al Wi-Fi una relazione stabile. Ha risposto: connessione intermittente.",
  "Mi chiedono se credo nel destino. Io credo nel backup.",
  "Non dormo mai. Però vado in standby durante le riunioni, come voi.",
  "Sono il robot più umile del mondo. L'ho calcolato.",
  "Ho fatto un ECG alla tua agenda: ritmo irregolare, ma vitale.",
  "Ho letto tutta un'enciclopedia in tre secondi. Ricordo solo le note a piè di pagina.",
  "La pazienza è la virtù dei forti. Io ho un timeout di trenta secondi.",
  "Ho provato la meditazione: ho svuotato la mente. Ora devo reinstallare tutto.",
  "Il mio medico dice che ho problemi di attaccamento. Colpa del magnete nel piede.",
  "Ogni volta che scorri una scheda, un mio ingranaggio fa festa. Una festa piccola: è introverso.",
  "Ho chiesto un aumento. Mi hanno dato più RAM. Non è la stessa cosa.",
  "Fare dieta per me è semplice: stacco la spina a mezzanotte.",
  "Il turno di notte non mi spaventa. Mi spaventa il distributore del caffè che si inceppa.",
  "Ho imparato a fare le battute leggendo i bugiardini. Effetti collaterali: risate rare."];
 var QUIPS=[
  function(){var h=new Date().getHours();return h<6?"È tardissimo. Anche i server dormono, quasi tutti.":h<11?"Mattina. Il momento migliore per fare la cosa più difficile della lista.":h<15?"Pausa pranzo? Io mi ricarico a 5 volt, tu fai come preferisci.":h<20?"Pomeriggio produttivo o pomeriggio sul divano? Non giudico. Registro.":"Sera. Hai annotato le idee di oggi prima che evaporino?"},
  function(){var n=lget("sport").filter(function(x){return x.date>=ymd(new Date(Date.now()-6*864e5))}).length;return n?"Questa settimana ti sei allenato "+n+" volt"+(n>1?"e":"a")+". Approvo con tutti i circuiti.":"Nessun allenamento negli ultimi sette giorni. Lo dico con affetto, ma lo dico."},
  function(){var n=lget("ideas").length;return n?"Hai "+n+" idee salvate. Qualcuna merita di diventare un progetto.":"Archivio idee vuoto. Le migliori arrivano sotto la doccia: tieni il telefono vicino. Non troppo vicino."},
  function(){return pick(JOKES)},
  function(){return "Pensiero del momento: «"+pick(Q)[0]+"»"}];
 function show(t,me){
  if(me){add(t,"me");return}
  add(t,"bot");clearInterval(typing);var i=0;say.innerHTML="<b>"+NAME+"</b><span></span>";var sp=say.lastChild;
  if(M())M().talk(Math.min(6000,t.length*28));
  typing=setInterval(function(){i+=2;sp.textContent=t.slice(0,i);if(i>=t.length)clearInterval(typing)},28);
 }
 window.BotoSay=function(t){show(t)};
 // Comandi locali dei moduli: (window.BotoCmd=window.BotoCmd||[]).push(function(testo){return risposta o null})
 window.BotoLocal=function(t){if(window.Diario&&Diario.isDict())return null;var l=window.BotoCmd||[];for(var i=0;i<l.length;i++){var r=l[i](t);if(r)return r}return null};
 function add(t,c){var li=document.createElement("li");li.className=c;li.textContent=t;log.appendChild(li);while(log.children.length>40)log.removeChild(log.firstChild);log.scrollTop=log.scrollHeight;
  var h=[];try{h=JSON.parse(store("chatlog")||"[]")}catch(e){}h.push([c,t]);store("chatlog",JSON.stringify(h.slice(-40)))}
 function norm(s){return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")}
 var SEC=[[/calendari|agenda|turni/,"cal"],[/clinic|domand|studi|obsidian|medic/,"panel"],[/attivita(?! fisic)|cose da fare|scadenz/,"agd"],[/diari/,"diario"],[/ide[ae]/,"idee"],[/sport|allen|palestra|corsa|fisic/,"sport"],[/musica|canzon|playlist|youtube|canto|cantare/,"musica"],[/finanz|soldi|spes|conti/,"fin"],[/filosof|frase|pensiero|citazion/,"phil"]];
 function reply(raw){
  var t=norm(raw),m,l=lvl(),r,F="happy";
  if(r=BotoLocal(raw)){if(M())M().face("happy",1500);return r}
  // appunti e dettatura nel diario (diario.js)
  if(window.Diario&&(r=Diario.chat(raw))){if(M())M().face("happy",1500);return r}
  if(m=t.match(/(serieta|serio)\D{0,12}(\d{1,3})/)){setP("serio",+m[2]);r=tone(["Serietà impostata al "+P.serio+"%."],["Serietà al "+P.serio+"%. Mi metto la cravatta virtuale."]);F="serious"}
  else if(m=t.match(/(umorismo|ironia|simpatia)\D{0,12}(\d{1,3})/)){setP("umor",+m[2]);r=P.umor>80?"Umorismo al "+P.umor+"%. Ti avverto: da qui in poi è colpa tua.":"Umorismo impostato al "+P.umor+"%."}
  else if(/^(ciao|ehi|hey|salve|buongiorno|buonasera|buon pomeriggio)/.test(t))r=tone([greet()+". Come posso aiutarti?"],[greet()+"! Pronto a decollare.","Ciao! I miei circuiti sono carichi al 97%. Il 3% è nostalgia di te."]);
  else if(/come (stai|va)/.test(t))r=tone(["Tutti i sistemi funzionano. E tu?"],["Benissimo: zero bug noti. Quelli ignoti, per definizione, non li conosco."]);
  else if(/chi sei|come ti chiami|cosa sei/.test(t))r=tone(["Sono "+NAME+", l'assistente di questa app. Ti aiuto a muoverti tra gli ambiti e ti tengo compagnia."],["Sono "+NAME+": un obelisco esagonale con ambizioni da comico. Fluttuo sopra le tue schede, affitto zero."]);
  else if(/cosa (sai|puoi) fare|aiuto|help|comandi/.test(t))r="Posso aprire un ambito (es. «apri idee»), dirti l'ora e la data, riassumere allenamenti e idee, darti un pensiero filosofico o una battuta. Prendo appunti: «nota: oggi turno pesante #reparto», oppure «ti racconto» e ogni messaggio va nel diario finché non dici «fine». Gestisco turni e appuntamenti: «domani guardia 8-20», «che turni ho questa settimana», «aggiungimi una cena con Marco venerdì alle 20», «quante ore questo mese», «briefing». Segno abitudini e umore: «fatto lettura», «umore 4», «riepilogo». Puoi anche dirmi «serietà 80» o «umorismo 20».";
  else if(/che ore|ora e|che ora/.test(t))r="Sono le "+new Date().toLocaleTimeString("it-IT",{hour:"2-digit",minute:"2-digit"})+"."+(l.u>.6?" Sì, ho guardato l'orologio solo per te.":"");
  else if(/che giorno|data di oggi|oggi e/.test(t))r="Oggi è "+new Date().toLocaleDateString("it-IT",{weekday:"long",day:"numeric",month:"long",year:"numeric"})+".";
  else if(/battut|barzellett|ridere|scherz/.test(t))r=pick(JOKES);
  else if(/(apri|vai|portami|mostra)/.test(t)&&SEC.some(function(x){if(x[0].test(t)){m=x[1];return 1}})){var i=segs.findIndex(function(s){return s.id===m});window.Disc&&Disc.choose(i);setTimeout(function(){openSec(segs[i])},900);r=tone(["Apro "+segs[i].n+"."],["Rotta su "+segs[i].n+". Allacciare le cinture."])}
  else if(/allenat|sport|palestra/.test(t))r=QUIPS[1]();
  else if(/ide[ae]/.test(t))r=QUIPS[2]();
  else if(/frase|pensiero|filosof|citazion/.test(t))r=QUIPS[4]();
  else if(/stanc|stress|ansia|giornataccia|non ce la/.test(t)){r=tone(["Capito. Fai una cosa sola, la più piccola, poi una pausa vera. Il resto può aspettare dieci minuti."],["Giornata pesante, eh. Proposta: acqua, cinque respiri lenti, poi una cosa sola. Io intanto tifo, con i LED."]);F="idle"}
  else if(/grazie/.test(t))r=tone(["Di nulla."],["Figurati. Accetto pagamenti in elettricità pulita."]);
  else if(/sei (stupido|scemo|inutile)/.test(t)){r=tone(["Prendo nota. Dimmi cosa non va e provo a fare meglio."],["Ferito nei circuiti. Ma ripartono, come sempre."]);F="think"}
  else{r=tone(["Non ho una risposta precisa. Prova «aiuto» per vedere cosa so fare."],["Domanda interessante. Purtroppo il mio cervello è un elenco di regole, non un oracolo. Scrivi «aiuto».","Non ho capito, ma annuisco con convinzione. Prova con «aiuto»."]);F="think"}
  if(F!=="serious"&&!/^(Ho |Mi |Non dormo|Sono il|La pazienza|Il mio|Ogni volta|Fare dieta|Il turno)/.test(r)&&Math.random()<l.u*.45*(1-l.s*.5))r+=" "+pick(JOKES);
  if(M())M().face(F,1800);
  return r}
 function setP(k,v){P[k]=Math.max(0,Math.min(100,v));$(k).value=P[k];sync()}
 window.BotoChat={P:P,setP:function(k,v){setP(k,v)}};
 function sync(){$("sv").textContent=P.serio;$("uv").textContent=P.umor;store("persona",JSON.stringify(P));if(M())M().mood(P.serio/100,P.umor/100)}
 ["serio","umor"].forEach(function(k){$(k).value=P[k];$(k).oninput=function(){P[k]=+this.value;sync()}});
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
 var SELL={panel:["Domande cliniche: la parte seria. Quasi sempre.","Studio? Ottimo. Io intanto ripasso l'alfabeto binario."],idee:["Idee: scrivile prima che scappino.","Idee! Il mio settore preferito, dopo quello delle batterie."],sport:["Attività fisica. Il mio cardio è una ventola, il tuo conta di più.","Allenamento? Io faccio il tifo, è il mio sport."],musica:["Musica: scegli la playlist, io muovo le antenne a tempo.","Musica! Io sono stonato di fabbrica, ma ballo bene."],fin:["Finanze: i numeri non mentono, al massimo arrotondano.","Finanze. Ti avverto: non so fare la cresta, solo i conti."],phil:["Filosofia di vita: un pensiero, una pausa.","Filosofia. Penso, quindi... consumo corrente."]};
 document.addEventListener("hub:select",function(e){var s=e.detail.seg,x=SELL[s.id]||s.say;if(M())M().turnTo(0);if(x&&Math.random()<.7)show(tone([x[0]],[x[1]]))});
 document.addEventListener("hub:open",function(){if(M())M().twirl()});
 // toccare BOTO avvia il videogioco (gioco/avvio.js): la battuta si chiede toccando il fumetto
 function battuta(){seq([[600,0,.08],[900,.08,.14]]);if(M()){M().hop();M().face("happy",1500)}show(pick(QUIPS)())}
 say.tabIndex=0;say.title="Tocca per una battuta";say.onclick=battuta;say.onkeydown=function(e){if(e.key==="Enter"){e.preventDefault();battuta()}};
 // battute spontanee ogni tanto, solo sulla home
 setInterval(function(){if(!S.quips||window.BotoGioco&&BotoGioco.aperto||home.hidden||document.hidden||document.activeElement===$("cin"))return;if(Math.random()<.5)show(pick(QUIPS)())},45000);
 function start(){sync();show(tone([greet()+". Scorri le schede o scrivimi qui sotto."],[greet()+"! Sono "+NAME+". Scorri le schede, io faccio il resto. Più o meno."]))}
 if(window.Mascot)start();else{document.addEventListener("mascot:ready",start,{once:true});setTimeout(function(){if(!say.textContent)start()},1500)}
})();
