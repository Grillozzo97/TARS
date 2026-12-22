// Ingresso e dati sincronizzati.
// - Chi apre BOTO vede la schermata d'ingresso: «Accedi con Google» oppure «Entra senza accesso» (BOTO vuoto, dati solo in questo browser).
// - Con l'accesso, i dati dell'app (tutto localStorage, tranne ciò che riguarda il singolo dispositivo) stanno in un file nella
//   cartella nascosta dell'app nel Google Drive dell'utente (appDataFolder): ogni dispositivo li ritrova.
// - La schermata non è una protezione: il codice è pubblico. A essere protetti sono i dati, che stanno nell'account Google.
// Sincronizzazione a tre vie: base (ultimo stato comune, in IndexedDB), dati locali, dati su Drive. Così due dispositivi
// possono modificare cose diverse, e una cancellazione resta una cancellazione.
// Va caricato dopo google.js e prima degli script con "defer". Espone window.Accesso; emette "boto:sync" su document.
window.Accesso=(function(){
 var A="https://www.googleapis.com/auth/",DRIVE=A+"drive.appdata",YT=A+"youtube.readonly",
  CAL=["calendar.events","calendar.calendarlist.readonly","calendar.app.created"].map(function(s){return A+s});
 var KM="boto-accesso",KS="boto-sync",FILE="boto-dati.json",root=document.documentElement;
 // Chiavi che restano sul dispositivo: accesso, code d'invio, stato della vista. Anche i fumetti (chatlog): i saluti
 // li cambiano a ogni apertura e due dispositivi si farebbero ricaricare a vicenda. La memoria dell'IA invece viaggia.
 // Le chiavi che finiscono in "-locale" restano sempre sul dispositivo.
 var LOCAL=/^(boto-accesso|chatlog|boto-aggiorna|tars-google.*|tars-tab|tars-briefing|diario-q|diario-last|fin-q|fin-last|muted|gioco-muto|abit-ask|abit-recap|.*-locale)$/;
 // Chiavi API e collegamenti segreti: si sincronizzano solo se l'utente lo sceglie
 var SECRET={"diario-cfg":1,"fin-cfg":1},SECF={"boto-ai":["key","gkey","pass"]};
 // Del calendario viaggiano solo le preferenze: gli eventi stanno su Google Calendar
 var ONLY={"tars-cal":["pre","remT","remA"]},NEVER={"boto-ai":["gmodels"]};
 var me=read(KM),lock=false,busy=null,wait=null,timer=null,last=0,err=null,seen=null,asked=false;

 function read(k){try{return JSON.parse(localStorage.getItem(k)||"null")}catch(e){return null}}
 function obj(x){return !!x&&typeof x==="object"&&!Array.isArray(x)}
 function parse(s){try{return JSON.parse(s)}catch(e){return undefined}}
 function canon(x){if(Array.isArray(x))return "["+x.map(canon).join(",")+"]";
  if(obj(x))return "{"+Object.keys(x).sort().filter(function(k){return x[k]!==undefined}).map(function(k){return JSON.stringify(k)+":"+canon(x[k])}).join(",")+"}";
  return x===undefined?"":JSON.stringify(x)}
 function eq(a,b){return canon(a)===canon(b)}

 // --- unione a tre vie ---
 function vuoto(x){return x===undefined||x===null||x===""}
 function merge(b,l,r){
  if(eq(l,r)||eq(r,b))return l;
  if(eq(l,b))return r;
  if(obj(l)&&obj(r)){var o={},B=obj(b)?b:{};Object.keys(l).concat(Object.keys(r)).forEach(function(k){if(k in o)return;var v=merge(B[k],l[k],r[k]);if(v!==undefined)o[k]=v});return o}
  if(Array.isArray(l)&&Array.isArray(r))return list(Array.isArray(b)?b:[],l,r);
  if(b===undefined)return vuoto(r)?l:r; // primo incontro: vale ciò che è già su Drive
  return l===undefined?r:l; // modificato da una parte e cancellato dall'altra: si tiene
 }
 function index(a){var n={},m=new Map();a.forEach(function(x){var k=obj(x)&&x.id!=null?"#"+x.id:canon(x);n[k]=(n[k]||0)+1;m.set(k+"|"+n[k],x)});return m}
 function list(b,l,r){var B=index(b),L=index(l),R=index(r),keys=Array.from(L.keys()),prev=null,out=[];
  // gli elementi nuovi di Drive entrano dopo quello che li precede là
  R.forEach(function(v,k){if(!L.has(k)){var i=prev===null?-1:keys.indexOf(prev);keys.splice(i+1,0,k)}prev=k});
  keys.forEach(function(k){var v=merge(B.get(k),L.get(k),R.get(k));if(v!==undefined)out.push(v)});return out}
 // Dati = {chiave: testo di localStorage}
 function mergeAll(b,l,r){var first=!b,o={};b=b||{};
  Object.keys(l).concat(Object.keys(r)).forEach(function(k){if(k in o)return;var x=l[k],y=r[k],z=b[k];
   if(x===y){o[k]=x;return}
   if(first&&ONLY[k]&&y!==undefined){o[k]=y;return}
   var X=parse(x),Y=parse(y),Z=parse(z),v;
   if(x!==undefined&&y!==undefined&&typeof X==="object"&&X&&typeof Y==="object"&&Y){v=merge(Z,X,Y);o[k]=eq(v,X)?x:eq(v,Y)?y:JSON.stringify(v)}
   else{v=merge(z,x,y);if(v!==undefined)o[k]=v}});
  return o}

 // --- cosa viaggia e cosa no ---
 function secrets(d){return !!(parse(d[KS])||{}).chiavi}
 function hidden(k,keys){return (NEVER[k]||[]).concat(keys?[]:SECF[k]||[])}
 function project(d,keys){var o={};Object.keys(d).forEach(function(k){
   if(LOCAL.test(k)||(SECRET[k]&&!keys)||typeof d[k]!=="string")return;
   var h=hidden(k,keys),v;if(!ONLY[k]&&!h.length){o[k]=d[k];return}
   v=parse(d[k]);if(!obj(v))return;var p={};Object.keys(v).forEach(function(f){if(ONLY[k]?ONLY[k].indexOf(f)>=0:h.indexOf(f)<0)p[f]=v[f]});o[k]=JSON.stringify(p)});return o}
 function inject(k,s,cur,keys){var h=hidden(k,keys),c=parse(cur);if((!ONLY[k]&&!h.length)||!obj(c))return s;
  var v=parse(s);if(!obj(v))return s;
  Object.keys(c).forEach(function(f){if(ONLY[k]?ONLY[k].indexOf(f)<0:h.indexOf(f)>=0)v[f]=c[f]});return JSON.stringify(v)}
 function snap(){var o={};for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);o[k]=localStorage.getItem(k)}return o}
 // Risultato dell'unione; la scelta sulle chiavi segrete va decisa prima, perché cambia cosa si confronta
 function join(base,loc,rem){var c=mergeAll(base&&pick(base),pick(loc),pick(rem)),keys=secrets(c);
  return {keys:keys,loc:project(loc,keys),out:mergeAll(base&&project(base,keys),project(loc,keys),project(rem,keys))}}
 function pick(d){var o={};if(d[KS]!==undefined)o[KS]=d[KS];return o}
 function same(a,b){var x=Object.keys(a),y=Object.keys(b);return x.length===y.length&&x.every(function(k){return a[k]===b[k]})}

 // --- base in IndexedDB (localStorage ha poco spazio) ---
 function db(mode,f){return new Promise(function(y,n){var q=indexedDB.open("boto-sync",1);q.onupgradeneeded=function(){q.result.createObjectStore("s")};q.onerror=function(){n(q.error)};
  q.onsuccess=function(){var t=q.result.transaction("s",mode),r=f(t.objectStore("s"));t.oncomplete=function(){q.result.close();y(r&&r.result)};t.onerror=t.onabort=function(){q.result.close();n(t.error)}}})}
 // La base vale solo per questo accesso: se manca, l'unione non cancella nulla
 function getBase(){return db("readonly",function(s){return s.get("base")}).then(function(b){return b&&me&&b.sess===me.sess?b.data:null},function(){return null})}
 function setBase(d){return db("readwrite",function(s){s.put({sess:me.sess,data:d},"base")}).catch(function(){})}
 function delBase(){return db("readwrite",function(s){s.clear()}).catch(function(){})}

 // --- Google Drive ---
 function fail(t,x){return Object.assign(new Error(t),x||{})}
 function call(u,o){o=o||{};return GAuth.get([DRIVE]).then(function(tk){
   return fetch("https://www.googleapis.com/"+u,{method:o.method||"GET",headers:Object.assign({Authorization:"Bearer "+tk},o.headers||{}),body:o.body,cache:"no-store"}).catch(function(){throw fail("Nessuna connessione: riprovo più tardi.",{net:1})})}).then(function(r){
   return r.text().then(function(t){if(r.ok)return t;var j=parse(t),m=j&&j.error&&j.error.message||"HTTP "+r.status;
    if(r.status===401){GAuth.forget();throw fail("Accesso scaduto: tocca «Sincronizza».",{tap:1})}
    if(r.status===403&&/has not been used|disabled/i.test(m))m="Nel progetto Google va attivata la «Google Drive API» (vedi la guida).";
    throw fail(m,{status:r.status})})})}
 function files(){return call("drive/v3/files?"+new URLSearchParams({spaces:"appDataFolder",q:"name='"+FILE+"' and trashed=false",orderBy:"createdTime",fields:"files(id,md5Checksum)"})).then(function(t){return parse(t).files||[]})}
 function load(f){return call("drive/v3/files/"+f.id+"?alt=media").then(function(t){var o=parse(t);
  if(!o||o.app!=="TARS"||!obj(o.data))throw fail("Il file dei dati su Drive non è leggibile: non lo tocco.");
  if(o.version>1)throw fail("I dati su Drive sono di una versione più nuova di BOTO: ricarica la pagina.");return o.data})}
 function send(id,d){var b=JSON.stringify({app:"TARS",version:1,saved:new Date().toISOString(),data:d});
  if(id)return call("upload/drive/v3/files/"+id+"?uploadType=media",{method:"PATCH",headers:{"Content-Type":"application/json"},body:b});
  var s="boto"+Math.random().toString(36).slice(2);
  return call("upload/drive/v3/files?uploadType=multipart&fields=id",{method:"POST",headers:{"Content-Type":"multipart/related; boundary="+s},
   body:"--"+s+"\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n"+JSON.stringify({name:FILE,parents:["appDataFolder"]})+"\r\n--"+s+"\r\nContent-Type: application/json\r\n\r\n"+b+"\r\n--"+s+"--"})}
 function who(){return call("drive/v3/about?fields=user(displayName,emailAddress,permissionId)").then(function(t){return parse(t).user})}

 // Una sincronizzazione completa. Restituisce true se ci sono dati nuovi da applicare qui.
 function cycle(tries){var base,rem={},fs;
  return Promise.all([getBase(),files()]).then(function(r){base=r[0];fs=r[1];return Promise.all(fs.map(load))}).then(function(l){
   // più file = due dispositivi al primo accesso nello stesso momento: si uniscono e resta il primo
   l.forEach(function(d,i){rem=i?mergeAll(null,rem,d):d});
   var j=join(base,snap(),rem);
   var up=!fs.length||fs.length>1||!same(j.out,rem);
   return (up?files().then(function(now){
     // qualcun altro ha scritto nel frattempo: si riparte dalla sua versione
     if(now.length!==fs.length||now.some(function(f,i){return f.id!==fs[i].id||f.md5Checksum!==fs[i].md5Checksum})){if(tries>3)throw fail("Drive è occupato: riprovo più tardi.",{net:1});return "again"}
     return send(fs.length?fs[0].id:null,j.out).then(function(){return Promise.all(fs.slice(1).map(function(f){return call("drive/v3/files/"+f.id,{method:"DELETE"})}))})}):Promise.resolve()).then(function(x){
     if(x==="again")return cycle((tries||0)+1);
     last=Date.now();
     if(same(j.out,j.loc)){wait=null;return setBase(j.out).then(function(){return false})}
     wait={base:base,rem:j.out};return true})})}

 function sync(){if(!me||me.m!=="g"||lock)return Promise.resolve(false);if(busy)return busy;
  err=null;clearTimeout(timer);timer=null;
  busy=GAuth.get([DRIVE]).then(function(tk){ui();
   // il controllo dell'account si fa una volta per ogni nuovo accesso
   return tk===seen?null:who().then(function(u){if(u.permissionId!==me.id){GAuth.forget();throw fail("Questo dispositivo è collegato a "+me.mail+": accedi con quell'account, oppure esci da Impostazioni → Account e dati.",{tap:1})}seen=tk})
  }).then(function(){return cycle(0)});
  var d=function(){busy=null;ui();document.dispatchEvent(new Event("boto:sync"))};
  busy.then(d,function(e){err=e;d()});return busy}

 // --- applicare i dati arrivati: i moduli li leggono all'avvio, quindi si ricarica la pagina ---
 function quiet(){var e=document.activeElement,c=$("cin");
  return !home.hidden&&!(window.BotoGioco&&BotoGioco.aperto)&&!(e&&e.matches("input,textarea,select"))&&!(c&&c.value)&&!M.on&&aud.paused&&!$("musica").classList.contains("mini")&&!(window.Diario&&Diario.isDict&&Diario.isDict())}
 function loops(){var l=(parse(sessionStorage.getItem("boto-giri"))||[]).filter(function(t){return Date.now()-t<6e4});return l}
 function apply(){if(!wait||lock)return;
  var cur=snap(),j=join(wait.base,cur,wait.rem),old={};
  try{Object.keys(j.out).forEach(function(k){if(j.out[k]===j.loc[k])return;old[k]=cur[k];localStorage.setItem(k,inject(k,j.out[k],cur[k],j.keys))});
   Object.keys(j.loc).forEach(function(k){if(!(k in j.out)){old[k]=cur[k];localStorage.removeItem(k)}})}
  catch(e){Object.keys(old).forEach(function(k){try{if(old[k]===undefined)localStorage.removeItem(k);else localStorage.setItem(k,old[k])}catch(x){}});
   err=fail("Spazio del browser esaurito: i dati nuovi restano su Drive.");wait=null;ui();return}
  // da qui i moduli hanno in memoria dati vecchi: non devono più scrivere
  localStorage.setItem("boto-aggiorna",String(Date.now()));lock=true;
  sessionStorage.setItem("boto-giri",JSON.stringify(loops().concat(Date.now())));
  setBase(wait.rem).then(function(){location.reload()})}
 // al massimo 3 ricaricamenti automatici al minuto; se lo chiede l'utente (by) non c'è limite
 function go(by){return sync().then(function(n){if(!n)return;if(quiet()&&(by===true||loops().length<3))apply();else ui()},function(){})}

 var P=Storage.prototype,set=P.setItem,del=P.removeItem;
 P.setItem=function(k,v){if(this===localStorage){if(lock)return;set.call(this,k,v);if(!LOCAL.test(k))dirty()}else set.call(this,k,v)};
 P.removeItem=function(k){if(this===localStorage){if(lock)return;del.call(this,k);if(!LOCAL.test(k))dirty()}else del.call(this,k)};
 function dirty(){if(!me||me.m!=="g"||timer)return;timer=setTimeout(function(){timer=null;if(GAuth.valid([DRIVE]))go();else ui()},4000)}
 // un'altra scheda ha applicato dati nuovi o è uscita: questa ha in memoria quelli vecchi
 window.addEventListener("storage",function(e){if(e.key==="boto-aggiorna"&&e.newValue){lock=true;location.reload()}});
 document.addEventListener("visibilitychange",function(){if(!GAuth.valid([DRIVE]))return;
  if(document.hidden){if(timer)go()}else if(Date.now()-last>3e4)go()});
 window.addEventListener("online",function(){if(GAuth.valid([DRIVE]))go()});
 // L'accesso di Google dura un'ora: il primo tocco nella home lo rinnova (la finestra si chiude da sola)
 document.addEventListener("click",function(e){if(asked||!me||me.m!=="g"||lock||busy||!navigator.onLine||GAuth.valid([DRIVE])||GAuth.busy())return;
  if(!e.target.closest("#home")||e.target.closest("#chat,#gcard,a,input,select,textarea"))return;asked=true;go()},true);

 // --- interfaccia ---
 function ora(){return new Date(last).toLocaleTimeString("it-IT",{hour:"2-digit",minute:"2-digit"})}
 function ui(){var g=!!me&&me.m==="g",p=$("acpill"),t="";
  $("acin").hidden=g;$("acsi").hidden=!g;$("achome").hidden=g;if(!g){p.hidden=true;return}
  $("acwho").textContent=me.mail;$("ackeys").checked=secrets(snap());
  if(wait&&!busy)t="Ci sono dati nuovi da un altro dispositivo. Tocca per ricaricare e aggiornare.";
  else if(!GAuth.valid([DRIVE])&&!busy)t="Tocca per sincronizzare i dati";
  else if(err&&!err.net)t=err.message;
  p.textContent="↻ "+t;p.hidden=!t||root.classList.contains("chiuso");
  $("acst").textContent=busy?"Sincronizzo…":err?err.message:wait?"Dati nuovi da applicare.":last?"Dati aggiornati alle "+ora()+".":"Da sincronizzare."}
 $("acpill").onclick=function(){if(wait)apply();else go(true)};
 $("acnow").onclick=function(){if(wait)apply();else go(true)};
 $("ackeys").onchange=function(){store(KS,JSON.stringify({chiavi:this.checked}));go()};
 // chi è entrato senza accesso trova il login in cima alla home e in Impostazioni → Account e dati
 $("acopen").onclick=$("achome").onclick=function(){say("");gate(true)};
 function gate(on){root.classList.toggle("chiuso",on);$("accesso").hidden=!on;$("accid").value=GAuth.own();$("accfg").hidden=GAuth.okId(GAuth.cid())&&!GAuth.own();$("accfg").open=on&&!GAuth.okId(GAuth.cid());ui();if(on){GAuth.warm();$("acgo").focus()}}
 function say(t){$("acmsg").textContent=t}

 $("acgo").onclick=function(){var b=this,id=$("accid").value.trim()||GAuth.cid(),prev=me;
  if(!GAuth.okId(id)){$("accfg").open=true;say("Manca l'ID client di Google (finisce con .apps.googleusercontent.com).");return}
  GAuth.cid(id);b.disabled=true;say("Apro Google…");
  GAuth.get([DRIVE],CAL.concat(YT,GDrive.SCOPE)).then(who).then(function(u){
   me={m:"g",id:u.permissionId,mail:u.emailAddress,n:(u.displayName||"").trim().split(/\s+/)[0],sess:Date.now().toString(36)+Math.random().toString(36).slice(2)};
   GAuth.mail(me.mail);say("Recupero i tuoi dati…");return sync()}).then(function(n){
   localStorage.setItem(KM,JSON.stringify(me));
   var c=window.Cal&&Cal.link&&!Cal.linked()&&GAuth.valid(CAL);if(c)say("Collego il calendario…");
   return (c?Cal.link().catch(function(e){return e}):Promise.resolve()).then(function(e){
    if(n){apply();if(lock)return}
    gate(false);document.dispatchEvent(new Event("boto:accesso"));
    if(typeof greet==="function"&&!home.hidden)$("title").textContent=greet();
    if(window.BotoSay)BotoSay(e instanceof Error?"Dati sincronizzati. Il calendario invece non si è collegato: "+e.message:"Accesso fatto. I tuoi dati ora ti seguono su ogni dispositivo.")})
  }).catch(function(e){me=prev;say(e.message+(e.stop?" Se Google ha scritto «Accesso bloccato» o «403 access_denied», questo account non è tra gli utenti di test: va aggiunto nel progetto Google, oppure va pubblicata l'app.":""))}).then(function(){b.disabled=false})};
 $("acguest").onclick=function(){me={m:"o"};localStorage.setItem(KM,JSON.stringify(me));gate(false)};

 $("acout").onclick=function(){
  (GAuth.valid([DRIVE])?sync():Promise.reject(fail("serve un nuovo accesso"))).then(function(){return ""},function(e){return "Attenzione: non sono riuscito a sincronizzare ("+e.message+"). Le ultime modifiche andranno perse.\n\n"}).then(function(w){
   var c=read("tars-cal"),n=c&&c.ops?c.ops.length:0,q=(read("diario-q")||[]).length+(read("fin-q")||[]).length;
   if(n)w+="Ci sono "+n+" modifiche al calendario non ancora inviate a Google.\n\n";
   if(q)w+="Ci sono "+q+" righe non ancora copiate nel tuo Foglio.\n\n";
   if(!confirm(w+"Uscire e svuotare BOTO su questo dispositivo? I dati sincronizzati restano nel tuo Google Drive."))return;
   var id=GAuth.cid();GAuth.forget();
   localStorage.clear();localStorage.setItem("tars-google",JSON.stringify({cid:id}));localStorage.setItem("boto-aggiorna",String(Date.now()));lock=true;
   sessionStorage.removeItem("boto-giri");delBase().then(function(){location.reload()})})};

 gate(!me);
 if(me&&me.m==="g"&&GAuth.valid([DRIVE]))window.addEventListener("load",function(){go()});
 return {sync:sync,on:function(){return !!me&&me.m==="g"},merge:mergeAll,keep:[KM,"tars-google"]}
})();
