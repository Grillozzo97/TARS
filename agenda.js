// TARS: attività con scadenze, agenda giornaliera, backup JSON di localStorage.
// Usa store, $, seq, OK, home, greet, tarsHome dello script principale: va caricato dopo.
var G=(function(){
 var K="tars-gestione",D={tasks:[],events:[]};
 function load(){try{var o=JSON.parse(store(K)||"null");if(o){D.tasks=o.tasks||[];D.events=o.events||[]}}catch(e){}}
 function save(){store(K,JSON.stringify(D));badge()}
 function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
 function ymd(d){return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2)}
 function today(){return ymd(new Date())}
 function pd(s){var a=s.split("-");return new Date(+a[0],a[1]-1,+a[2])}
 function nice(s){var t=today(),dd=Math.round((pd(s)-pd(t))/864e5);if(dd===0)return "oggi";if(dd===1)return "domani";if(dd===-1)return "ieri";return pd(s).toLocaleDateString("it-IT",{weekday:"short",day:"numeric",month:"short"})}
 function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
 function say(t){$("agmsg").textContent=t}
 var PC=["#00b8d9","#ffd23f","#ff2e93"];
 function badge(){var t=today(),n=D.tasks.filter(function(x){return !x.done&&x.due&&x.due<=t}).length;$("abadge").textContent=n?n:"";$("abtn").setAttribute("aria-label","Agenda e attività"+(n?", "+n+" in scadenza":""))}
 function rTasks(){
  var f=$("tkf").value,t=today(),l=D.tasks.filter(function(x){return f==="all"||(f==="done")===!!x.done});
  l.sort(function(a,b){return (a.done-b.done)||((a.due||"9")<(b.due||"9")?-1:(a.due||"9")>(b.due||"9")?1:0)||(b.p-a.p)});
  $("tkl").innerHTML=l.length?l.map(function(x){var late=!x.done&&x.due&&x.due<t;
   return '<li class="'+(x.done?"done ":"")+(late?"late":"")+'" data-id="'+x.id+'"><input type="checkbox" '+(x.done?"checked":"")+' aria-label="Completata"><div class="tx"><span><i class="pr" style="background:'+PC[x.p]+'"></i>'+esc(x.t)+'</span><small>'+esc(x.c||"")+(x.due?" · "+(late?"scaduta ":"")+nice(x.due):"")+'</small></div><button type="button" data-del aria-label="Elimina">✕</button></li>'}).join(""):'<li style="color:var(--muted)">Nessuna attività qui.</li>';
 }
 function rDay(){
  var d=$("agday").value||today(),t=today();$("agday").value=d;
  $("agh").textContent=pd(d).toLocaleDateString("it-IT",{weekday:"long",day:"numeric",month:"long",year:"numeric"});
  var ev=D.events.filter(function(e){return e.date===d}).sort(function(a,b){return (a.time||"").localeCompare(b.time||"")});
  var tk=D.tasks.filter(function(x){return !x.done&&x.due===d});
  var h=ev.map(function(e){return '<li data-ev="'+e.id+'"><b style="min-width:3.2em">'+(e.time||"—")+'</b><div class="tx"><span>'+esc(e.t)+'</span></div><button type="button" data-del aria-label="Elimina">✕</button></li>'}).join("");
  h+=tk.map(function(x){return '<li data-id="'+x.id+'"><input type="checkbox" aria-label="Completata"><div class="tx"><span><i class="pr" style="background:'+PC[x.p]+'"></i>'+esc(x.t)+'</span><small>Attività in scadenza</small></div></li>'}).join("");
  if(d===t){var od=D.tasks.filter(function(x){return !x.done&&x.due&&x.due<t}).length;if(od)h+='<li style="color:#ff6b8a">'+od+(od>1?" attività scadute":" attività scaduta")+": guarda in Attività.</li>"}
  $("agl").innerHTML=h||'<li style="color:var(--muted)">Giornata libera.</li>';
 }
 function tab(n){document.querySelectorAll("#agd [data-tab]").forEach(function(b){var on=b.dataset.tab===n;b.setAttribute("aria-selected",on);$("tab-"+b.dataset.tab).hidden=!on});store("tars-tab",n);say("");if(n==="tk")rTasks();if(n==="ag")rDay()}
 document.querySelectorAll("#agd [data-tab]").forEach(function(b){b.onclick=function(){tab(b.dataset.tab)}});
 function addT(){var t=$("tkt").value.trim();if(!t){say("Scrivi l'attività.");return}D.tasks.push({id:uid(),t:t,due:$("tkd").value,p:+$("tkp").value,c:$("tkc").value,done:false});save();$("tkt").value="";$("tkd").value="";rTasks();seq(OK);say("Attività aggiunta.")}
 $("tkadd").onclick=addT;$("tkt").onkeydown=function(e){if(e.key==="Enter")addT()};$("tkf").onchange=rTasks;
 function listClick(e,re){var li=e.target.closest("li");if(!li)return;
  if(li.dataset.ev&&e.target.closest("[data-del]")){D.events=D.events.filter(function(x){return x.id!==li.dataset.ev});save();re();return}
  var x=D.tasks.find(function(k){return k.id===li.dataset.id});if(!x)return;
  if(e.target.closest("[data-del]")){D.tasks=D.tasks.filter(function(k){return k!==x});save();re();return}
  if(e.target.type==="checkbox"){x.done=e.target.checked;if(x.done)seq(OK);save();re()}}
 $("tkl").onclick=function(e){listClick(e,rTasks)};$("agl").onclick=function(e){listClick(e,rDay)};
 function shift(n){var d=pd($("agday").value||today());d.setDate(d.getDate()+n);$("agday").value=ymd(d);rDay()}
 $("agp").onclick=function(){shift(-1)};$("agn").onclick=function(){shift(1)};$("agt").onclick=function(){$("agday").value=today();rDay()};$("agday").onchange=rDay;
 function addE(){var t=$("agx").value.trim();if(!t){say("Scrivi l'impegno.");return}D.events.push({id:uid(),date:$("agday").value||today(),time:$("agtm").value,t:t});save();$("agx").value="";$("agtm").value="";rDay();seq(OK);say("Impegno aggiunto.")}
 $("agadd").onclick=addE;$("agx").onkeydown=function(e){if(e.key==="Enter")addE()};
 $("bkex").onclick=function(){var o={app:"TARS",version:1,exported:new Date().toISOString(),data:{}};
  try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);o.data[k]=localStorage.getItem(k)}}catch(e){say("Impossibile leggere i dati del browser.");return}
  var b=new Blob([JSON.stringify(o,null,1)],{type:"application/json"}),a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="tars-backup-"+today()+".json";document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},2000);say("Backup scaricato.");seq(OK)};
 $("bkim").onclick=function(){$("bkf").value="";$("bkf").click()};
 $("bkf").onchange=function(){var f=this.files[0];if(!f)return;var r=new FileReader();r.onload=function(){var o;try{o=JSON.parse(r.result)}catch(e){say("File non valido: non è un JSON.");return}
  if(!o||o.app!=="TARS"||typeof o.data!=="object"||!o.data){say("Questo file non è un backup di TARS.");return}
  var g;try{g=JSON.parse(o.data[K]||"{}")}catch(e){g={}}
  if(!confirm("Importare il backup del "+(o.exported?new Date(o.exported).toLocaleString("it-IT"):"?")+"? ("+(g.tasks||[]).length+" attività, "+(g.events||[]).length+" impegni). I dati attuali verranno sostituiti."))return;
  try{localStorage.clear();Object.keys(o.data).forEach(function(k){if(typeof o.data[k]==="string")localStorage.setItem(k,o.data[k])})}catch(e){say("Importazione non riuscita: spazio esaurito o accesso negato.");return}
  say("Backup importato. Ricarico l'app…");setTimeout(function(){location.reload()},800)};r.readAsText(f)};
 load();badge();
 return {show:function(){load();tab(store("tars-tab")||"tk")}};
})();
// Apertura e chiusura autonome: non dipende dall'elenco VIEWS dello script principale.
function agOpen(){seq([[523,0,.1]]);["look","music","panel","phil","fin","idee","sport","canto"].forEach(function(v){var e=$(v);if(e)e.hidden=true});home.hidden=true;$("agd").hidden=false;$("title").textContent="Agenda e attività";$("sub").textContent="Scadenze e impegni del giorno.";G.show()}
function agClose(){seq([[330,0,.1]]);$("agd").hidden=true;home.hidden=false;if(typeof tarsHome==="function")tarsHome();$("title").textContent=greet();$("sub").textContent="Tocca un segmento del disco."}
$("abtn").onclick=function(){if($("agd").hidden)agOpen();else agClose()};
document.querySelector("#agd .agback").onclick=agClose;
