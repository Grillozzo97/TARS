// TARS: attività con scadenze e backup JSON di localStorage. Turni e appuntamenti sono in calendario.js.
// Usa store, $, seq, OK, home, openSec dello script principale: va caricato dopo.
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
 function bsay(t){$("bkmsg").textContent=t}
 var PC=["#00b8d9","#ffd23f","#ff2e93"];
 function badge(){var t=today(),n=D.tasks.filter(function(x){return !x.done&&x.due&&x.due<=t}).length;$("abadge").textContent=n?n:"";$("abtn").hidden=!n;$("abtn").setAttribute("aria-label",n+(n>1?" cose da fare in scadenza":" cosa da fare in scadenza"))}
 function rTasks(){
  var f=$("tkf").value,t=today(),l=D.tasks.filter(function(x){return f==="all"||(f==="done")===!!x.done});
  l.sort(function(a,b){return (a.done-b.done)||((a.due||"9")<(b.due||"9")?-1:(a.due||"9")>(b.due||"9")?1:0)||(b.p-a.p)});
  $("tkl").innerHTML=l.length?l.map(function(x){var late=!x.done&&x.due&&x.due<t;
   return '<li class="'+(x.done?"done ":"")+(late?"late":"")+'" data-id="'+x.id+'"><input type="checkbox" '+(x.done?"checked":"")+' aria-label="Completata"><div class="tx"><span><i class="pr" style="background:'+PC[x.p]+'"></i>'+esc(x.t)+'</span><small>'+esc(x.c||"")+(x.due?" · "+(late?"scaduta ":"")+nice(x.due):"")+'</small></div><button type="button" data-del aria-label="Elimina">✕</button></li>'}).join(""):'<li style="color:var(--muted)">Nessuna attività qui.</li>';
 }
 function addT(){var t=$("tkt").value.trim();if(!t){say("Scrivi l'attività.");return}D.tasks.push({id:uid(),t:t,due:$("tkd").value,p:+$("tkp").value,c:$("tkc").value,done:false});save();$("tkt").value="";$("tkd").value="";rTasks();seq(OK);say("Attività aggiunta.")}
 $("tkadd").onclick=addT;$("tkt").onkeydown=function(e){if(e.key==="Enter")addT()};$("tkf").onchange=rTasks;
 function listClick(e,re){var li=e.target.closest("li");if(!li)return;
  var x=D.tasks.find(function(k){return k.id===li.dataset.id});if(!x)return;
  if(e.target.closest("[data-del]")){D.tasks=D.tasks.filter(function(k){return k!==x});save();re();return}
  if(e.target.type==="checkbox"){x.done=e.target.checked;if(x.done)seq(OK);save();re()}}
 $("tkl").onclick=function(e){listClick(e,rTasks)};
 $("bkex").onclick=function(){var o={app:"TARS",version:1,exported:new Date().toISOString(),data:{}};
  try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k!==GAuth.tokenKey&&k!=="boto-accesso")o.data[k]=localStorage.getItem(k)}}catch(e){bsay("Impossibile leggere i dati del browser.");return}
  var b=new Blob([JSON.stringify(o,null,1)],{type:"application/json"}),a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="tars-backup-"+today()+".json";document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},2000);bsay("Backup scaricato.");seq(OK)};
 $("bkim").onclick=function(){$("bkf").value="";$("bkf").click()};
 $("bkf").onchange=function(){var f=this.files[0];if(!f)return;var r=new FileReader();r.onload=function(){var o;try{o=JSON.parse(r.result)}catch(e){bsay("File non valido: non è un JSON.");return}
  if(!o||o.app!=="TARS"||typeof o.data!=="object"||!o.data){bsay("Questo file non è un backup di TARS.");return}
  var g,c;try{g=JSON.parse(o.data[K]||"{}")}catch(e){g={}}try{c=JSON.parse(o.data["tars-cal"]||"{}")}catch(e){c={}}
  if(!confirm("Importare il backup del "+(o.exported?new Date(o.exported).toLocaleString("it-IT"):"?")+"? ("+(g.tasks||[]).length+" attività, "+((g.events||[]).length+(c.ev||[]).length+(c.ops||[]).length)+" impegni). I dati attuali verranno sostituiti."))return;
  try{var keep={};Accesso.keep.forEach(function(k){keep[k]=localStorage.getItem(k)});localStorage.clear();Object.keys(keep).forEach(function(k){if(keep[k]!==null)localStorage.setItem(k,keep[k])});Object.keys(o.data).forEach(function(k){if(keep[k]==null&&typeof o.data[k]==="string")localStorage.setItem(k,o.data[k])})}catch(e){bsay("Importazione non riuscita: spazio esaurito o accesso negato.");return}
  bsay("Backup importato. Ricarico l'app…");setTimeout(function(){location.reload()},800)};r.readAsText(f)};
 load();badge();
 return {show:function(){load();badge();say("");rTasks()},tasks:function(){return D.tasks},due:function(d){return D.tasks.filter(function(x){return !x.done&&x.due===d})},
  toggle:function(id){var x=D.tasks.find(function(k){return k.id===id});if(x){x.done=!x.done;if(x.done)seq(OK);save()}}};
})();
document.addEventListener("hub:view",function(e){if(e.detail==="agd")G.show()});
// in alto compare solo quando qualcosa è in scadenza o scaduto
$("abtn").onclick=function(){seq([[523,0,.1]]);var i=segs.findIndex(function(s){return s.id==="agd"});if(window.Disc)Disc.choose(i);openSec(segs[i])};
