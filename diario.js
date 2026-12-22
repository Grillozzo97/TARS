// TARS: diario e appunti dettati a BOTO.
// Gli appunti stanno in localStorage ("diario"). Con l'accesso Google, diario e idee vengono copiati in un
// Documento Google leggibile, «BOTO – Diario e idee», nella cartella BOTO del Drive (GDrive in drive.js).
// Resta, per chi l'aveva già, la copia facoltativa in un Google Sheet tramite Apps Script (google/LEGGIMI.md).
// Usa $, store, seq, OK, home, segs, openSec dello script principale: va caricato dopo app.js.
var Diario=(function(){
 var K="diario",KQ="diario-q",KC="diario-cfg",N=[],Q=[],C={url:"",token:""},busy=false,F={cat:"",tag:"",q:"",per:"all",by:"day"};
 var CATS=[
  ["Lavoro","💼",/lavor|repart|turno|guardia|pazient|ospedal|collega|primario|ambulatori|riunion|ufficio|consegn|ricover|visita|cartell/],
  ["Salute","❤",/dormit|sonno|insonn|mal di|febbre|dieta|peso|stanc|esausto|farmac|dolore|mangiat|digiun|acqua/],
  ["Sport","⚡",/corsa|corso\b.*km|palestra|allenam|allenat|nuot|bici|camminat|\bkm\b|yoga|calcetto/],
  ["Relazioni","☺",/mamma|papa|madre|padre|fratell|sorell|famiglia|amic|fidanzat|ragazza|ragazzo|partner|nonn|cena con|pranzo con|uscit[oa] con/],
  ["Idee","✦",/\bidea|potrei|si potrebbe|sarebbe bello|progett|inventar|app che|startup/],
  ["Studio","✚",/studi|esame|libro|articol|lettur|lezione|corso di|congresso|linee guida|ripass/],
  ["Finanze","€",/spes[oi]|euro|€|pagat|soldi|bolletta|stipendio|affitto|compra|risparm/],
  ["Canto","♪",/cant|voce|vocal|band|prove\b|concerto/],
  ["Pensieri","∞",/mi sento|sono (felice|triste|contento|arrabbiat|giu)|penso che|credo che|ansia|paura|grato|gratitudine|riflett|ho capito che|vorrei/]];
 var OTHER="Vita quotidiana";
 function catNames(){return CATS.map(function(c){return c[0]}).concat(OTHER)}
 function icon(c){var x=CATS.find(function(k){return k[0]===c});return x?x[1]:"•"}
 function norm(s){return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")}
 function guess(t){var s=norm(t),best=OTHER,bn=0;CATS.forEach(function(c){var m=s.match(new RegExp(c[2].source,"g"));if(m&&m.length>bn){bn=m.length;best=c[0]}});return best}
 function tagsOf(t){var m=t.match(/#[\p{L}\p{N}_-]+/gu)||[];return m.map(function(x){return x.slice(1).toLowerCase()}).filter(function(x,i,a){return a.indexOf(x)===i})}
 function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
 function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
 function day(iso){var d=new Date(iso);return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)}
 function today(){return day(new Date().toISOString())}
 function dlabel(s){var t=today(),dd=Math.round((new Date(t)-new Date(s))/864e5);if(dd===0)return "Oggi";if(dd===1)return "Ieri";var d=new Date(s+"T12:00");return d.toLocaleDateString("it-IT",{weekday:"long",day:"numeric",month:"long",year:d.getFullYear()===new Date().getFullYear()?undefined:"numeric"})}
 function hm(iso){return new Date(iso).toLocaleTimeString("it-IT",{hour:"2-digit",minute:"2-digit"})}
 function load(){try{N=JSON.parse(store(K)||"[]")}catch(e){N=[]}try{Q=JSON.parse(store(KQ)||"[]")}catch(e){Q=[]}try{Object.assign(C,JSON.parse(store(KC)||"{}"))}catch(e){}}
 function save(){store(K,JSON.stringify(N));store(KQ,JSON.stringify(Q))}
 function linked(){return /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(C.url)&&C.token}
 function msg(t){var e=$("dmsg");if(e)e.textContent=t}

 // --- dati ---
 function add(text,src){
  text=text.trim();if(!text)return null;
  var n={id:uid(),at:new Date().toISOString(),cat:guess(text),tags:tagsOf(text),text:text,src:src||"app"};
  N.push(n);Q.push({op:"put",note:n});save();render();sync();later();return n}
 function update(id,ch){var n=N.find(function(x){return x.id===id});if(!n)return;Object.assign(n,ch);Q=Q.filter(function(o){return !(o.op==="put"&&o.note.id===id)});Q.push({op:"put",note:n});save();render();sync();later()}
 function del(id){N=N.filter(function(x){return x.id!==id});Q=Q.filter(function(o){return !(o.op==="put"&&o.note.id===id)});Q.push({op:"del",id:id});save();render();sync();later()}

 // --- Google Sheet ---
 // POST con corpo text/plain: è una richiesta "semplice", quindi niente preflight CORS verso Apps Script.
 function sync(){
  if(!linked()||busy||!navigator.onLine){status();return Promise.resolve()}
  busy=true;status("Sincronizzo…");
  var ops=Q.slice();
  var p=ops.length?fetch(C.url,{method:"POST",body:JSON.stringify({token:C.token,ops:ops})}).then(function(r){return r.json()}).then(function(r){if(!r.ok)throw new Error(r.error||"errore");Q=Q.slice(ops.length);save()}):Promise.resolve();
  return p.then(pull).then(function(){busy=false;store("diario-last",new Date().toISOString());status()}).catch(function(e){busy=false;status("Sincronizzazione non riuscita: "+e.message+". Riprovo più tardi.")})}
 function pull(){
  return fetch(C.url+"?token="+encodeURIComponent(C.token)).then(function(r){return r.json()}).then(function(r){
   if(!r.ok)throw new Error(r.error||"errore");
   var pend={};Q.forEach(function(o){pend[o.op==="put"?o.note.id:o.id]=1});
   var remote={};r.notes.forEach(function(n){remote[n.id]=n});
   // il foglio vince, tranne che per gli appunti con modifiche locali non ancora inviate
   var out=N.filter(function(n){return pend[n.id]||remote[n.id]}).map(function(n){return pend[n.id]?n:Object.assign(n,remote[n.id])});
   r.notes.forEach(function(n){if(!out.some(function(x){return x.id===n.id})&&!pend[n.id])out.push(n)});
   out.sort(function(a,b){return a.at<b.at?-1:1});N=out;save();render()})}
 function status(t){var e=$("dsync");if(!e)return;
  if(t){e.textContent=t;return}
  if(!linked()){e.textContent="";return}
  var l=store("diario-last");e.textContent=(Q.length?Q.length+" modifiche in attesa · ":"Sincronizzato con Google Sheet · ")+(l?"ultimo controllo "+new Date(l).toLocaleString("it-IT",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}):"mai")}

 // --- Documento Google «BOTO – Diario e idee» ---
 // Il documento si rigenera da capo a ogni modifica: è una copia da leggere, i dati veri restano in BOTO.
 var DK="diario-doc-locale",dTimer=null,dBusy=false;
 function docHtml(){
  var by={},h='<h1>BOTO – Diario e idee</h1><p><i>Aggiornato il '+new Date().toLocaleString("it-IT",{day:"numeric",month:"long",year:"numeric",hour:"2-digit",minute:"2-digit"})+". Questo documento lo riscrive BOTO: le modifiche fatte qui verrebbero sovrascritte, scrivi nell'app.</i></p>";
  N.forEach(function(n){var d=day(n.at),m=d.slice(0,7);(by[m]=by[m]||{})[d]=(by[m][d]||[]).concat(n)});
  h+="<h1>Diario</h1>";
  var ms=Object.keys(by).sort().reverse();
  if(!ms.length)h+="<p>Ancora nessun appunto.</p>";
  ms.forEach(function(m){h+="<h2>"+new Date(m+"-15T12:00").toLocaleDateString("it-IT",{month:"long",year:"numeric"}).replace(/^./,function(c){return c.toUpperCase()})+"</h2>";
   Object.keys(by[m]).sort().reverse().forEach(function(d){h+="<h3>"+dlabel(d).replace(/^./,function(c){return c.toUpperCase()})+(dlabel(d).length<6?" ("+new Date(d+"T12:00").toLocaleDateString("it-IT",{day:"numeric",month:"long"})+")":"")+"</h3><ul>"+
    by[m][d].map(function(n){return "<li><b>"+hm(n.at)+"</b> · <i>"+esc(n.cat)+"</i> · "+esc(n.text)+"</li>"}).join("")+"</ul>"})});
  var cc={};N.forEach(function(n){cc[n.cat]=(cc[n.cat]||0)+1});
  if(N.length)h+="<h2>Per categoria</h2><ul>"+catNames().filter(function(c){return cc[c]}).map(function(c){return "<li>"+esc(c)+": "+cc[c]+"</li>"}).join("")+"</ul>";
  var I=lget("ideas");
  h+="<h1>Idee</h1>"+(I.length?"<ul>"+I.map(function(x){return "<li>"+esc(x.t)+(x.tag?" <i>#"+esc(x.tag)+"</i>":"")+(x.d?" <small>("+esc(x.d)+")</small>":"")+"</li>"}).join("")+"</ul>":"<p>Ancora nessuna idea.</p>");
  return '<html><head><meta charset="utf-8"></head><body>'+h+"</body></html>"}
 function sig(){var s=JSON.stringify([N.map(function(n){return [n.id,n.cat,n.text]}),lget("ideas")]),h=0;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return String(h)}
 function docOn(){return !!window.GDrive&&!!window.Accesso&&Accesso.on()}
 // tap=true: chiamato da un tocco, può aprire la finestra di Google se il permesso manca o è scaduto
 function toDoc(tap){
  if(!docOn()||dBusy||!navigator.onLine)return Promise.resolve();
  if(!tap&&!GDrive.ready()){docStatus();return Promise.resolve()}
  load();var s=sig();if(!tap&&store(DK)===s){docStatus();return Promise.resolve()}
  dBusy=true;docStatus("Aggiorno il Documento nel Drive…");
  return GDrive.save("diario","BOTO – Diario e idee",docHtml(),{as:"doc"}).then(function(f){dBusy=false;if(f&&f.webViewLink)store("diario-doc-url",f.webViewLink);store(DK,s);store("diario-doc-t-locale",new Date().toISOString());docStatus()},
   function(e){dBusy=false;docStatus("Documento non aggiornato: "+e.message)})}
 function later(){if(!dTimer)dTimer=setTimeout(function(){dTimer=null;toDoc()},8000)}
 function docStatus(t){var e=$("ddoc");if(!e)return;var u=store("diario-doc-url"),a=$("ddopen");if(a){a.hidden=!u;if(u)a.href=u}
  if(t){e.textContent=t;return}
  if(!docOn()){e.textContent="Per avere diario e idee in un Documento Google nel tuo Drive, accedi con Google (Impostazioni → Account e dati).";$("ddgo").hidden=true;return}
  $("ddgo").hidden=false;
  if(!GDrive.ready()){e.textContent=u?"Tocca «Aggiorna il Documento» per riprendere gli aggiornamenti (Google chiede di nuovo il permesso ogni tanto).":"Tocca «Crea il Documento»: Google ti chiede il permesso di creare file nella cartella BOTO del tuo Drive.";$("ddgo").textContent=u?"Aggiorna il Documento":"Crea il Documento";return}
  $("ddgo").textContent="Aggiorna il Documento";var l=store("diario-doc-t-locale");
  e.textContent=store(DK)===sig()?"Documento aggiornato"+(l?" il "+new Date(l).toLocaleString("it-IT",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}):"")+".":"Modifiche in arrivo nel Documento…"}

 // --- vista organizzata ---
 function filtered(){
  var q=norm(F.q),lim=F.per==="all"?"":day(new Date(Date.now()-(+F.per-1)*864e5).toISOString());
  return N.filter(function(n){return (!F.cat||n.cat===F.cat)&&(!F.tag||n.tags.indexOf(F.tag)>=0)&&(!q||norm(n.text).indexOf(q)>=0)&&(!lim||day(n.at)>=lim)})}
 function chips(){
  var cc={},tc={};N.forEach(function(n){cc[n.cat]=(cc[n.cat]||0)+1;n.tags.forEach(function(t){tc[t]=(tc[t]||0)+1})});
  $("dcats").innerHTML='<button type="button" data-cat=""'+(F.cat?"":' aria-pressed="true"')+'>Tutte '+N.length+'</button>'+catNames().filter(function(c){return cc[c]}).map(function(c){return '<button type="button" data-cat="'+esc(c)+'"'+(F.cat===c?' aria-pressed="true"':"")+'>'+icon(c)+" "+esc(c)+" "+cc[c]+"</button>"}).join("");
  var tags=Object.keys(tc).sort(function(a,b){return tc[b]-tc[a]});
  $("dtags").innerHTML=tags.length?tags.map(function(t){return '<button type="button" data-tag="'+esc(t)+'"'+(F.tag===t?' aria-pressed="true"':"")+'>#'+esc(t)+" "+tc[t]+"</button>"}).join(""):'<span>Aggiungi #tag nel testo per raggrupparli qui.</span>'}
 function stats(){var w=day(new Date(Date.now()-6*864e5).toISOString()),t=today(),cc={};N.forEach(function(n){if(day(n.at)>=w)cc[n.cat]=(cc[n.cat]||0)+1});var top=Object.keys(cc).sort(function(a,b){return cc[b]-cc[a]})[0];
  $("dstats").innerHTML="<div><b>"+N.filter(function(n){return day(n.at)===t}).length+"</b>oggi</div><div><b>"+N.filter(function(n){return day(n.at)>=w}).length+"</b>ultimi 7 giorni</div><div><b>"+(top?icon(top):"–")+"</b>"+(top?esc(top):"tema della settimana")+"</div>"}
 function item(n){var sel='<select data-edit="cat" aria-label="Categoria">'+catNames().map(function(c){return "<option"+(c===n.cat?" selected":"")+">"+esc(c)+"</option>"}).join("")+"</select>";
  return '<li data-id="'+n.id+'"><span>'+esc(n.text).replace(/#([\p{L}\p{N}_-]+)/gu,'<i class="dtag">#$1</i>')+'<small>'+(F.by==="day"?hm(n.at):dlabel(day(n.at))+" "+hm(n.at))+(n.src==="boto"?" · detto a BOTO":"")+"</small></span>"+sel+'<button type="button" data-del aria-label="Elimina">✕</button></li>'}
 function render(){
  if(!$("diario")||$("diario").hidden)return;
  chips();stats();
  var l=filtered().slice().reverse(),g={},keys=[];
  l.forEach(function(n){var k=F.by==="day"?day(n.at):n.cat;if(!g[k]){g[k]=[];keys.push(k)}g[k].push(n)});
  if(F.by==="cat")keys.sort(function(a,b){return catNames().indexOf(a)-catNames().indexOf(b)});
  $("dlist").innerHTML=keys.length?keys.map(function(k){return '<h3>'+(F.by==="day"?dlabel(k):icon(k)+" "+esc(k))+" <small>"+g[k].length+"</small></h3><ul class=\"log\">"+g[k].map(item).join("")+"</ul>"}).join(""):'<p class="lmsg">Nessun appunto'+(N.length?" con questi filtri":"")+'. Scrivilo qui sopra o dillo a BOTO: «nota: oggi…».</p>';
  status()}

 // --- esportazioni (per Excel/Fogli e Word/Documenti) ---
 function dl(name,type,data){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([data],{type:type}));a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},2000)}
 function csv(){var c=function(v){return '"'+String(v).replace(/"/g,'""')+'"'};dl("diario-"+today()+".csv","text/csv","\ufeffgiorno;ora;categoria;tag;testo\n"+filtered().map(function(n){return [day(n.at),hm(n.at),n.cat,n.tags.join(", "),n.text].map(c).join(";")}).join("\n"));seq(OK)}
 function md(){var by={};filtered().forEach(function(n){(by[day(n.at)]=by[day(n.at)]||[]).push(n)});dl("diario-"+today()+".md","text/markdown","# Diario\n"+Object.keys(by).sort().reverse().map(function(d){return "\n## "+dlabel(d)+"\n"+by[d].map(function(n){return "- **"+hm(n.at)+"** · _"+n.cat+"_ · "+n.text}).join("\n")}).join("\n")+"\n");seq(OK)}

 // --- interfaccia ---
 function tab(t){document.querySelectorAll("#diario [data-dtab]").forEach(function(b){var on=b.dataset.dtab===t;b.setAttribute("aria-selected",on);$("dt-"+b.dataset.dtab).hidden=!on})}
 function open(){seq([[523,0,.1]]);var i=segs.findIndex(function(s){return s.id==="diario"});if(window.Disc)Disc.choose(i);openSec(segs[i])}
 function show(){load();tab("list");render();sync();docStatus();toDoc()}
 function init(){
  load();
  document.addEventListener("hub:view",function(e){if(e.detail==="diario")show()});
  document.querySelectorAll("#diario [data-dtab]").forEach(function(b){b.onclick=function(){tab(b.dataset.dtab)}});
  function addFromBox(){if(add($("dtxt").value,"app")){$("dtxt").value="";seq(OK);msg("Salvato.")}else msg("Scrivi qualcosa.")}
  $("dadd").onclick=addFromBox;$("dtxt").onkeydown=function(e){if(e.key==="Enter"&&(e.ctrlKey||e.metaKey))addFromBox()};
  $("dq").oninput=function(){F.q=this.value;render()};
  $("dper").onchange=function(){F.per=this.value;render()};
  $("dby").onchange=function(){F.by=this.value;render()};
  $("dcats").onclick=function(e){var b=e.target.closest("[data-cat]");if(b){F.cat=b.dataset.cat;render()}};
  $("dtags").onclick=function(e){var b=e.target.closest("[data-tag]");if(b){F.tag=F.tag===b.dataset.tag?"":b.dataset.tag;render()}};
  $("dlist").onclick=function(e){var li=e.target.closest("li[data-id]");if(li&&e.target.closest("[data-del]")&&confirm("Eliminare questo appunto?"))del(li.dataset.id)};
  $("dlist").onchange=function(e){var li=e.target.closest("li[data-id]");if(li&&e.target.dataset.edit==="cat")update(li.dataset.id,{cat:e.target.value})};
  $("dcsv").onclick=csv;$("dmd").onclick=md;
  $("durl").value=C.url;$("dtok").value=C.token;
  $("dlink").onclick=function(){C.url=$("durl").value.trim();C.token=$("dtok").value.trim();store(KC,JSON.stringify(C));
   if(!linked()){$("dlmsg").textContent="Controlla il link: deve iniziare con https://script.google.com/macros/s/ e finire con /exec, e serve la chiave.";return}
   $("dlmsg").textContent="Provo il collegamento…";
   // al primo collegamento manda anche gli appunti già presenti solo qui
   N.forEach(function(n){if(!Q.some(function(o){return o.op==="put"&&o.note.id===n.id}))Q.push({op:"put",note:n})});save();
   sync().then(function(){$("dlmsg").textContent=/non riuscita/.test($("dsync").textContent)?$("dsync").textContent:"Collegato. Gli appunti ora finiscono anche nel tuo foglio.";if(!/non riuscita/.test($("dsync").textContent))seq(OK)})};
  $("dunlink").onclick=function(){C={url:"",token:""};store(KC,"{}");$("durl").value="";$("dtok").value="";$("dlmsg").textContent="Scollegato. Gli appunti restano su questo dispositivo.";status()};
  $("dnow").onclick=function(){sync()};
  window.addEventListener("online",function(){sync()});
  if(linked()&&Q.length)setTimeout(sync,3000);
  aiTools();
  $("ddgo").onclick=function(){toDoc(true)};
  // anche le idee (app.js) e i dati arrivati da altri dispositivi: si controlla ogni tanto se il Documento è indietro
  document.addEventListener("boto:sync",later);document.addEventListener("boto:accesso",function(){setTimeout(toDoc,1500)});
  document.addEventListener("visibilitychange",function(){if(document.hidden)toDoc()});
  setInterval(function(){if(!document.hidden)toDoc()},6e4);setTimeout(toDoc,5000);
  // pulsanti nella chat: dettatura nel diario e, se il browser lo consente, microfono
  var f=$("cform"),sb=f.querySelector("button[type=submit]");
  var bd=document.createElement("button");bd.type="button";bd.id="ddict";bd.textContent="📝";bd.setAttribute("aria-label","Dettatura nel diario");bd.setAttribute("aria-pressed","false");
  bd.onclick=function(){var on=toggleDict();if(window.BotoSay)BotoSay(on?"Dettatura attiva: ogni messaggio finisce nel diario. Ripremi 📝 o scrivi «fine» per chiudere.":"Dettatura chiusa.")};
  f.insertBefore(bd,sb);
  var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(SR){var bm=document.createElement("button"),rec=null;bm.type="button";bm.id="dmic";bm.textContent="🎤";bm.setAttribute("aria-label","Parla a BOTO");bm.setAttribute("aria-pressed","false");
   bm.onclick=function(){if(rec){rec.stop();return}
    rec=new SR();rec.lang="it-IT";rec.interimResults=true;rec.continuous=false;var base=$("cin").value?$("cin").value+" ":"";
    rec.onresult=function(e){var t="";for(var i=0;i<e.results.length;i++)t+=e.results[i][0].transcript;$("cin").value=base+t};
    rec.onerror=function(e){if(window.BotoSay&&e.error!=="no-speech"&&e.error!=="aborted")BotoSay("Il microfono non risponde ("+e.error+"). Controlla i permessi del browser.")};
    rec.onend=function(){rec=null;bm.setAttribute("aria-pressed","false");if($("cin").value.trim())f.requestSubmit()};
    try{rec.start();bm.setAttribute("aria-pressed","true")}catch(e){rec=null}};
   f.insertBefore(bm,sb)}
 }

 // --- dalla chat di BOTO ---
 var dict=false;
 var PRE=/^(nota|appunto|appunta|annota|diario|scrivi( nel diario)?|segna|ricorda(ti)?( che)?|memo)\s*[:,-]?\s+/i;
 function reply(n){var r=["Annotato in "+n.cat+".","Scritto. Categoria: "+n.cat+".","Fatto, è nel diario sotto "+n.cat+"."];return r[Math.floor(Math.random()*r.length)]+(linked()||docOn()?"":" Per ora resta su questo dispositivo.")}
 function chat(raw){
  var t=norm(raw.trim());
  if(/^(fine|stop|chiudi|basta)( (diario|dettatura|appunti))?\.?$/.test(t)&&dict){dict=false;mode();return "Dettatura chiusa. Trovi tutto nella scheda Diario."}
  if(/^(modalita diario|dettatura|inizia (il )?diario|ti racconto|ti detto|prendi appunti)/.test(t)){dict=true;mode();return "Ti ascolto. Ogni messaggio finisce nel diario finché non scrivi «fine»."}
  if(/(apri|mostra|vedi|fammi vedere) (il )?(diario|appunti|note)/.test(t)){setTimeout(open,700);return "Apro il diario."}
  var m=t.match(/(cosa|che) (ho scritto|ho annotato|ho detto)( (oggi|ieri))?/);
  if(m){var d=m[4]==="ieri"?day(new Date(Date.now()-864e5).toISOString()):today(),l=N.filter(function(n){return day(n.at)===d});
   return l.length?(m[4]==="ieri"?"Ieri":"Oggi")+" hai annotato "+l.length+(l.length>1?" cose":" cosa")+": "+l.slice(-3).map(function(n){return "«"+n.text.slice(0,60)+(n.text.length>60?"…":"")+"»"}).join(", ")+".":"Nessun appunto "+(m[4]==="ieri"?"ieri":"oggi")+". Dimmi «nota:» e il fatto."}
  var p=raw.trim().match(PRE);
  if(dict||p){var n=add(p?raw.trim().slice(p[0].length):raw,"boto");return n?reply(n):"Cosa devo annotare?"}
  return null}
 function mode(){var b=$("ddict");if(b){b.setAttribute("aria-pressed",dict);b.title=dict?"Dettatura attiva":"Dettatura"}$("cin").placeholder=dict?"Raccontami: finisce nel diario…":"Scrivi qualcosa…"}
 function toggleDict(){dict=!dict;mode();return dict}

 // strumento per la chat con Claude (boto-ai.js, altra PR): se presente, Claude può salvare e leggere appunti
 function aiTools(){if(!window.BotoAI||!BotoAI.addTool||aiTools.done)return;aiTools.done=1;
  BotoAI.addTool({name:"salva_appunto",description:"Salva nel diario personale dell'utente un fatto, pensiero o idea che ha raccontato. Usalo quando chiede di prendere nota, annotare, ricordare, o racconta qualcosa della sua giornata da conservare. Testo in prima persona come l'ha detto lui; aggiungi #tag utili.",
   input_schema:{type:"object",properties:{testo:{type:"string"},categoria:{type:"string",enum:catNames()}},required:["testo"]},
   run:function(i){var n=add(i.testo,"boto");if(!n)return "Testo vuoto, nulla salvato.";if(i.categoria&&i.categoria!==n.cat)update(n.id,{cat:i.categoria});return "Salvato nel diario, categoria "+(i.categoria||n.cat)+"."+(linked()||docOn()?"":" Solo su questo dispositivo.")}});
  BotoAI.addTool({name:"leggi_appunti",description:"Legge gli appunti del diario dell'utente degli ultimi N giorni, eventualmente di una categoria.",
   input_schema:{type:"object",properties:{giorni:{type:"integer"},categoria:{type:"string"}}},
   run:function(i){var lim=day(new Date(Date.now()-((i.giorni||7)-1)*864e5).toISOString());var l=N.filter(function(n){return day(n.at)>=lim&&(!i.categoria||n.cat===i.categoria)});return l.length?l.map(function(n){return day(n.at)+" "+hm(n.at)+" ["+n.cat+"] "+n.text}).join("\n"):"Nessun appunto nel periodo."}})}
 document.addEventListener("botoai:ready",aiTools);
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
 return {chat:chat,add:add,open:open,toggleDict:toggleDict,isDict:function(){return dict}};
})();
