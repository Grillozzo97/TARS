// TARS: abitudini e umore del giorno, con riepilogo settimanale di BOTO.
// Dati solo in localStorage "abitudini": {list:[{id,n,t,from}], log:{"2026-12-21":{h:{id:1},m:4,note:""}}}
// t = volte a settimana (7 = ogni giorno), m = umore da 1 a 5.
// Va caricato dopo app.js (usa $, store, seq, OK, ymd, lget, segs, VIEWS, INFO) e prima di carousel.js,
// perché aggiunge da solo la propria scheda al carosello.
segs.push({id:"abit",n:"Abitudini",c:"#4dffa8",ic:"✓",on:1,d:"Il tuo giorno, l'umore, la settimana",
 say:["Abitudini: poche, ma tutti i giorni.","Abitudini! La mia è orbitare sopra le schede. Costanza impeccabile."]});
VIEWS.push("abit");INFO.abit=["Abitudini e umore","Due tocchi al giorno, poi ci pensa BOTO."];

var Abitudini=(function(){
 var K="abitudini",D={list:[],log:{}},sel="",wk=0;
 var MOOD=[["😞","pessimo"],["🙁","basso"],["😐","così così"],["🙂","buono"],["😄","ottimo"]];
 var IDEE=["Acqua","Lettura","Movimento","Sonno 7 ore","Studio","Meditazione"],DN=["L","M","M","G","V","S","D"];
 function load(){D={list:[],log:{}};try{var o=JSON.parse(store(K)||"null");if(o){D.list=o.list||[];D.log=o.log||{}}}catch(e){}}
 function save(){store(K,JSON.stringify(D))}
 function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
 function norm(s){return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/\s+/g," ").trim()}
 function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6)}

 // --- date (stringhe AAAA-MM-GG, ora locale) ---
 function pd(s){var a=s.split("-");return new Date(+a[0],a[1]-1,+a[2],12)}
 function plus(s,n){var d=pd(s);d.setDate(d.getDate()+n);return ymd(d)}
 function today(){return ymd(new Date())}
 function monday(s){return plus(s,-(pd(s).getDay()+6)%7)}
 function week(m){return [0,1,2,3,4,5,6].map(function(i){return plus(m,i)})}
 function fmt(s,o){return pd(s).toLocaleDateString("it-IT",o)}
 function num(x){return x.toFixed(1).replace(".",",")}

 // --- lettura e scrittura ---
 function mood(d){return (D.log[d]&&D.log[d].m)||0}
 function done(h,d){return !!(D.log[d]&&D.log[d].h&&D.log[d].h[h.id])}
 function rec(d){return D.log[d]=D.log[d]||{h:{}}}
 function setDone(h,d,v){var r=rec(d);r.h=r.h||{};if(v)r.h[h.id]=1;else delete r.h[h.id];if(v&&d<h.from)h.from=d;save()}
 function setMood(d,m,note){var r=rec(d);if(m)r.m=m;else delete r.m;if(note!==undefined)r.note=note;save()}
 function byName(n){n=norm(n).replace(/^(l'|il |lo |la |i |gli |le |un |una |di )/,"");return D.list.find(function(h){return norm(h.n)===n})}
 function add(n,t){n=n.trim();if(!n||byName(n))return null;var h={id:uid(),n:n.charAt(0).toUpperCase()+n.slice(1),t:Math.max(1,Math.min(7,t||7)),from:today()};D.list.push(h);save();return h}

 // --- conteggi ---
 function inWeek(h,m){return week(m).filter(function(d){return done(h,d)}).length}
 // quante volte era attesa in quella settimana: meno, se l'abitudine è nata a settimana iniziata
 function due(h,m){var n=week(m).filter(function(d){return d>=h.from}).length;return Math.min(h.t,n)}
 // giorni di fila per le abitudini quotidiane, settimane di fila per le altre; il periodo in corso non interrompe la serie
 function streak(h){var n=0,d;
  if(h.t===7){d=today();if(!done(h,d))d=plus(d,-1);while(done(h,d)){n++;d=plus(d,-1)}return n?n+(n>1?" giorni":" giorno")+" di fila":""}
  d=monday(today());if(inWeek(h,d)<h.t)d=plus(d,-7);while(inWeek(h,d)>=h.t){n++;d=plus(d,-7)}return n?n+(n>1?" settimane":" settimana")+" di fila":""}
 function avg(a){return a.length?a.reduce(function(x,y){return x+y},0)/a.length:0}
 function moods(m){return week(m).map(mood).filter(Boolean)}
 function totals(m){var ok=0,tot=0,rows=[];D.list.forEach(function(h){var t=due(h,m);if(!t)return;var n=inWeek(h,m);ok+=Math.min(n,t);tot+=t;rows.push({h:h,n:n,t:t,p:Math.min(1,n/t)})});return {ok:ok,tot:tot,rows:rows}}
 // abitudine che negli ultimi 28 giorni si accompagna a un umore più alto (almeno 5 giorni con e 5 senza)
 function link(end){var best=null;D.list.forEach(function(h){var a=[],b=[];for(var i=0;i<28;i++){var d=plus(end,-i),m=mood(d);if(m&&d>=h.from)(done(h,d)?a:b).push(m)}
   if(a.length>=5&&b.length>=5){var x=avg(a)-avg(b);if(x>=.5&&(!best||x>best.x))best={h:h,x:x}}});return best}

 // --- riepilogo di BOTO: m = lunedì della settimana ---
 function recap(m){
  var cur=m===monday(today()),T=totals(m),P=totals(plus(m,-7)),mo=moods(m),pm=moods(plus(m,-7)),s=[];
  var sp=lget("sport").filter(function(x){return x.date>=m&&x.date<=plus(m,6)}).length;
  if(!T.ok&&!mo.length)return cur?"Questa settimana non c'è ancora nulla. Segna l'umore o spunta un'abitudine e ne riparliamo.":"";
  var name=cur?"Questa settimana, finora":"Settimana dal "+fmt(m,{day:"numeric",month:"long"})+" al "+fmt(plus(m,6),{day:"numeric",month:"long"});
  if(T.tot){var pc=Math.round(T.ok/T.tot*100),t=name+": "+T.ok+" abitudini su "+T.tot;
   if(!cur){t+=" ("+pc+"%";if(P.ok){var df=pc-Math.round(P.ok/P.tot*100);t+=df?", "+Math.abs(df)+" punti "+(df>0?"in più":"in meno")+" della precedente":", come la precedente"}t+=")"}
   s.push(t+".");
   var r=T.rows.slice().sort(function(a,b){return b.p-a.p}),hi=r[0],lo=r[r.length-1];
   if(hi.n)s.push("La più costante è "+hi.h.n+", "+hi.n+" su "+hi.t+".");
   if(!cur&&r.length>1&&lo.p<.6&&lo.p<hi.p)s.push("Da riprendere: "+lo.h.n+", "+lo.n+" su "+lo.t+".");
  }else s.push(name+":");
  if(mo.length){var a=avg(mo),x="Umore medio "+num(a)+" su 5";if(pm.length&&num(a)!==num(avg(pm)))x+=" (prima "+num(avg(pm))+")";
   var mx=Math.max.apply(0,mo),bd=week(m).filter(function(d){return mood(d)===mx});if(mo.length>2&&bd.length===1)x+=", giorno migliore "+fmt(bd[0],{weekday:"long"});s.push(x+".")}
  if(sp)s.push("Allenamenti registrati: "+sp+".");
  var l=link(cur?today():plus(m,6));
  if(l)s.push("Nelle ultime quattro settimane, nei giorni con «"+l.h.n+"» l'umore è stato più alto di "+num(l.x)+" punti: è un'associazione, non una prova di causa.");
  if(mo.length>2&&avg(mo)<=2)s.push("È stata una settimana pesante. Vai piano, e se dura parlane con qualcuno di cui ti fidi.");
  return s.join(" ")}
 function stato(){load();var d=today(),m=monday(d),left=D.list.filter(function(h){return !done(h,d)&&(h.t===7||inWeek(h,m)<h.t)}),mm=mood(d);
  if(!D.list.length)return (mm?"Umore di oggi: "+MOOD[mm-1][1]+". ":"")+"Non hai ancora abitudini: dimmi «nuova abitudine: lettura».";
  var n=D.list.filter(function(h){return done(h,d)}).length;
  return "Oggi "+(n?n+(n>1?" abitudini fatte":" abitudine fatta"):"nessuna abitudine fatta, per ora")+"."+(left.length?" Da fare: "+left.map(function(h){return h.n+(h.t<7?" ("+inWeek(h,m)+"/"+h.t+" in settimana)":"")}).join(", ")+".":" Non manca nulla.")+(mm?" Umore: "+MOOD[mm-1][1]+".":" Umore non ancora segnato.")}

 // --- interfaccia ---
 function draw(){
  if($("abit").hidden)return;
  var t=today(),r=D.log[sel]||{},m=monday(sel);
  $("abday").value=sel;$("abday").max=t;$("abn").disabled=sel>=t;
  $("abmood").innerHTML=MOOD.map(function(x,i){return '<button type="button" data-m="'+(i+1)+'" aria-pressed="'+(r.m===i+1)+'" aria-label="Umore '+x[1]+'"><span>'+x[0]+"</span><small>"+x[1]+"</small></button>"}).join("");
  if(document.activeElement!==$("abnote"))$("abnote").value=r.note||"";
  $("ablist").innerHTML=D.list.map(function(h){var s=streak(h),n=inWeek(h,m);
   return '<li data-id="'+h.id+'"><label><input type="checkbox"'+(done(h,sel)?" checked":"")+'><span>'+esc(h.n)+"<small>"+(h.t<7?n+" su "+h.t+" in settimana":"ogni giorno")+(s?" · "+s:"")+'</small></span></label><button type="button" data-del aria-label="Elimina '+esc(h.n)+'">✕</button></li>'}).join("");
  var idee=IDEE.filter(function(n){return !byName(n)});
  $("absug").hidden=D.list.length>2;$("absug").innerHTML="<span>Per cominciare:</span>"+idee.map(function(n){return '<button type="button" data-n="'+n+'">+ '+n+"</button>"}).join("");
  drawWeek();drawMonth()}
 function drawWeek(){
  var m=plus(monday(today()),-7*wk),days=week(m),t=today();
  $("abw0").setAttribute("aria-pressed",wk===0);$("abw1").setAttribute("aria-pressed",wk===1);
  $("abrecap").textContent=recap(m)||"Nessun dato per la settimana scorsa.";
  var h='<thead><tr><th scope="col"><span class="abvh">Abitudine</span></th>'+days.map(function(d,i){return '<th scope="col"'+(d===t?' class="now"':"")+' aria-label="'+fmt(d,{weekday:"long",day:"numeric"})+'">'+DN[i]+"</th>"}).join("")+"</tr></thead><tbody>";
  h+='<tr><th scope="row">Umore</th>'+days.map(function(d){var x=mood(d);return "<td>"+(x?'<span role="img" aria-label="'+MOOD[x-1][1]+'">'+MOOD[x-1][0]+"</span>":'<i class="no"></i>')+"</td>"}).join("")+"</tr>";
  h+=D.list.map(function(x){return '<tr><th scope="row">'+esc(x.n)+"</th>"+days.map(function(d){return "<td>"+(done(x,d)?'<i class="ok" role="img" aria-label="fatta">✓</i>':'<i class="no"></i>')+"</td>"}).join("")+"</tr>"}).join("");
  $("abgrid").innerHTML=h+"</tbody>"}
 // ultimi 28 giorni: un punto per giorno, linea spezzata dove manca il dato; toccando un punto si apre quel giorno
 function drawMonth(){
  var W=320,H=112,x0=26,t=today(),pts=[],path="",prev=false;
  for(var i=0;i<28;i++){var d=plus(t,i-27),v=mood(d);if(v)pts.push({d:d,v:v,x:x0+8+i*(W-x0-16)/27,y:12+(5-v)*19});if(v){var p=pts[pts.length-1];path+=(prev?"L":"M")+p.x.toFixed(1)+" "+p.y}prev=!!v}
  $("abmwrap").hidden=pts.length<2;if(pts.length<2)return;
  var s="";[5,3,1].forEach(function(v){var y=12+(5-v)*19;s+='<line class="gr" x1="'+x0+'" x2="'+W+'" y1="'+y+'" y2="'+y+'"/><text x="0" y="'+(y+5)+'" font-size="14">'+MOOD[v-1][0]+"</text>"});
  s+='<text class="ax" x="'+x0+'" y="'+(H-3)+'">'+fmt(plus(t,-27),{day:"numeric",month:"short"})+'</text><text class="ax" x="'+W+'" y="'+(H-3)+'" text-anchor="end">oggi</text><path class="ln" d="'+path+'"/>';
  s+=pts.map(function(p){var l=fmt(p.d,{weekday:"short",day:"numeric",month:"short"})+": "+MOOD[p.v-1][1];return '<g data-d="'+p.d+'" tabindex="0" role="button" aria-label="'+l+'"><title>'+l+'</title><circle class="hit" cx="'+p.x.toFixed(1)+'" cy="'+p.y+'" r="11"/><circle class="pt" cx="'+p.x.toFixed(1)+'" cy="'+p.y+'" r="4"/></g>'}).join("");
  $("abmonth").innerHTML=s;$("abmavg").textContent="media "+num(avg(pts.map(function(p){return p.v})))+" su 5, "+pts.length+" giorni segnati"}
 function msg(t){$("abmsg").textContent=t}
 function go(d){if(!d||d>today())d=today();sel=d;msg("");draw()}
 function addBox(){var n=$("abname").value.trim();if(!n){msg("Scrivi il nome dell'abitudine.");return}if(!add(n,+$("abfreq").value)){msg("Questa abitudine c'è già.");return}$("abname").value="";seq(OK);msg("Aggiunta.");draw()}
 function open(){if(window.Disc)Disc.choose(segs.findIndex(function(s){return s.id==="abit"}));["agd","diario"].forEach(function(v){$(v).hidden=true});openSec(segs.find(function(s){return s.id==="abit"}))}
 load();
 document.addEventListener("hub:view",function(e){if(e.detail==="abit"){load();go(today())}});
 $("abp").onclick=function(){go(plus(sel,-1))};$("abn").onclick=function(){go(plus(sel,1))};$("abt").onclick=function(){go(today())};$("abday").onchange=function(){go(this.value)};
 $("abmood").onclick=function(e){var b=e.target.closest("[data-m]");if(!b)return;var m=+b.dataset.m;setMood(sel,mood(sel)===m?0:m);seq([[PEN[m-1],0,.16]]);draw()};
 $("abnote").onchange=function(){setMood(sel,mood(sel),this.value.trim());msg("Nota salvata.")};
 $("ablist").onchange=function(e){var li=e.target.closest("li"),h=li&&D.list.find(function(x){return x.id===li.dataset.id});if(!h)return;setDone(h,sel,e.target.checked);if(e.target.checked)seq(OK);draw()};
 $("ablist").onclick=function(e){if(!e.target.closest("[data-del]"))return;var id=e.target.closest("li").dataset.id,h=D.list.find(function(x){return x.id===id});
  if(!confirm("Eliminare «"+h.n+"» e tutte le sue spunte?"))return;D.list=D.list.filter(function(x){return x!==h});Object.keys(D.log).forEach(function(d){if(D.log[d].h)delete D.log[d].h[id]});save();draw()};
 $("absug").onclick=function(e){var b=e.target.closest("[data-n]");if(b){add(b.dataset.n,7);seq(OK);draw()}};
 $("abadd").onclick=addBox;$("abname").onkeydown=function(e){if(e.key==="Enter")addBox()};
 $("abw0").onclick=function(){wk=0;drawWeek()};$("abw1").onclick=function(){wk=1;drawWeek()};
 function pick(e){var g=e.target.closest("[data-d]");if(g){go(g.dataset.d);$("abday").scrollIntoView({block:"center"})}}
 $("abmonth").onclick=pick;$("abmonth").onkeydown=function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();pick(e)}};

 // --- comandi in chat: solo frasi inequivocabili, il resto passa al diario o all'IA ---
 var WORDS=[/^(pessim|terribil|orribil)/,/^(bass|brutt|cattiv|giu|trist|mal)/,/^(cosi|normal|medi|neutr|ok)/,/^(buon|bene|bell|content)/,/^(ottim|alt|fantastic|felic|benissim|alla grande)/];
 function chat(raw){
  load();var t=norm(raw).replace(/[.!?]+$/,""),y=/(^| )ieri$/.test(t)||/^umore (di )?ieri/.test(t),d=y?plus(today(),-1):today(),m,h;
  var q=t.replace(/ (oggi|ieri)$/,"");
  if(/^(apri|mostra|vai a)( le| la sezione)? ?(mie )?(abitudini|umore)$/.test(q)){setTimeout(open,700);return "Apro le abitudini."}
  if(/^(riepilogo|resoconto)( della settimana| settimanale)?$|^com'?e andata la settimana( scorsa)?$|^riepilogo (della )?settimana scorsa$/.test(q)){
   var w=monday(today()),last=/scorsa/.test(q)||pd(today()).getDay()===1;return last?recap(plus(w,-7))||"Per la settimana scorsa non ho dati.":recap(w)}
  if(/^(le mie )?abitudini$|^(che|quali|cosa) (abitudini )?mi manca(no)?( da fare)?$|^come va(nno)? (con )?le abitudini$/.test(q))return stato();
  if(m=q.match(/^(?:il mio )?umore(?: (?:di )?(?:oggi|ieri))?\s*[:=]?\s*(?:e )?(.+)$/)){
   var x=m[1].match(/^([1-5])(?:\s*(?:su|\/)\s*5)?(?:$|[ ,:;-])/),v=x?+x[1]:0;if(!v)WORDS.forEach(function(r,i){if(!v&&r.test(m[1]))v=i+1});
   if(!v)return null;setMood(d,v);draw();return "Umore di "+(y?"ieri":"oggi")+" segnato: "+MOOD[v-1][1]+"."+(v<=2?" Mi dispiace. Se vuoi raccontarmelo, scrivi «ti racconto».":"")}
  if(m=q.match(/^(?:nuova|aggiungi|crea)(?: una| l'| la)? ?abitudine\s*:?\s*(.+)$/)){
   var f=m[1].match(/\s*,?\s*([1-7]) volte (?:a|alla|per) settimana$/),n=raw.trim().replace(/^.*?abitudine\s*:?\s*/i,"").replace(/[.!?]+$/,"");if(f)n=n.replace(/\s*,?\s*[1-7] volte (a|alla|per) settimana$/i,"");
   h=add(n,f?+f[1]:7);draw();return h?"Abitudine aggiunta: "+h.n+(h.t<7?", "+h.t+(h.t>1?" volte":" volta")+" a settimana":", ogni giorno")+". Quando l'hai fatta dimmi «fatto "+h.n.toLowerCase()+"».":"C'è già."}
  if(m=q.match(/^(non ho fatto|togli|(?:ho )?(?:fatto|fatta|completato|completata)|segna|spunta)(?: l'abitudine)? (.+)$/)){
   h=byName(m[2]);if(!h)return null;var no=/^(non|togli)/.test(m[1]);setDone(h,d,!no);draw();if(no)return "Tolta la spunta a "+h.n+".";
   var s=streak(h);return h.n+": fatto"+(y?" per ieri":"")+(s?", "+s:"")+"."}
  return null}
 (window.BotoCmd=window.BotoCmd||[]).push(chat);

 // --- strumenti per BOTO con l'IA ---
 function okDay(g){g=g||today();if(!/^\d{4}-\d\d-\d\d$/.test(g)||g>today())throw new Error("Giorno non valido");return g}
 function aiTools(){if(!window.BotoAI||!BotoAI.addTool||aiTools.done)return;aiTools.done=1;
  var G={type:"string",description:"AAAA-MM-GG, predefinito oggi"};
  BotoAI.addTool({name:"segna_umore",description:"Registra l'umore di un giorno da 1 (pessimo) a 5 (ottimo). Usalo solo se l'utente chiede di segnarlo o lo dichiara come umore del giorno.",
   input_schema:{type:"object",properties:{valore:{type:"integer",minimum:1,maximum:5},nota:{type:"string"},giorno:G},required:["valore"]},
   run:function(i){var v=Math.round(i.valore);if(!(v>=1&&v<=5))throw new Error("Valore da 1 a 5");load();setMood(okDay(i.giorno),v,i.nota);draw();return "Umore segnato: "+MOOD[v-1][1]}});
  BotoAI.addTool({name:"segna_abitudine",description:"Segna come fatta (o non fatta) un'abitudine dell'utente in un giorno, oppure la crea con crea=true solo se lo chiede.",
   input_schema:{type:"object",properties:{nome:{type:"string"},fatta:{type:"boolean"},giorno:G,crea:{type:"boolean"},volte_a_settimana:{type:"integer",minimum:1,maximum:7}},required:["nome"]},
   run:function(i){load();if(i.crea){var n=add(i.nome,i.volte_a_settimana);draw();return n?"Creata: "+n.n:"Esiste già."}
    var h=byName(i.nome);if(!h)return "Non esiste. Abitudini: "+(D.list.map(function(x){return x.n}).join(", ")||"nessuna");var d=okDay(i.giorno);setDone(h,d,i.fatta!==false);draw();return h.n+(i.fatta===false?" non fatta":" fatta")+" il "+d+". "+streak(h)}});
  BotoAI.addTool({name:"leggi_abitudini",description:"Legge abitudini e umore: situazione di oggi, riepilogo di questa settimana e della precedente, umore giorno per giorno (28 giorni).",
   input_schema:{type:"object",properties:{}},
   run:function(){var s=stato(),w=monday(today()),o=[];for(var i=27;i>=0;i--){var d=plus(today(),-i),r=D.log[d];if(r&&r.m)o.push(d+"="+r.m+(r.note?" ("+r.note.slice(0,80)+")":""))}
    return s+"\n"+recap(w)+"\nPrecedente: "+(recap(plus(w,-7))||"nessun dato")+"\nUmore: "+(o.join("; ")||"nessun dato")}})}
 document.addEventListener("botoai:ready",aiTools);

 // --- BOTO prende l'iniziativa: riepilogo una volta a settimana, domanda sull'umore una volta a sera ---
 function weekly(){load();var w=monday(today());if(store("abit-recap")===w)return "";store("abit-recap",w);return recap(plus(w,-7))}
 // gancio del briefing del mattino: riga del giorno, più il riepilogo se è la prima apertura della settimana
 (window.BriefingExtra=window.BriefingExtra||[]).push(function(){var r=weekly();return [r,D.list.length?stato():""].filter(Boolean).join(" ")||null});
 setTimeout(function(){
  if(home.hidden||document.hidden||!window.BotoSay||document.activeElement===$("cin")||$("cin").value||(window.Diario&&Diario.isDict()))return;
  var r=weekly();if(r){BotoSay(r);return}
  if(D.list.length&&new Date().getHours()>=18&&!mood(today())&&store("abit-ask")!==today()){store("abit-ask",today());BotoSay("Com'è andata oggi? Scrivimi «umore» e un numero da 1 a 5, al resto penso io.")}
 },8000);
 return {open:open,chat:chat,stato:stato,recap:function(n){load();return recap(plus(monday(today()),-7*(n||0)))}};
})();
