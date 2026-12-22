// TARS: finanze personali. Spese ed entrate dettate a BOTO («12 € benzina»), categorie, grafico, budget.
// Tutto sta in localStorage (fin-mov, fin-bud, fin-rules) e, con l'accesso Google, viaggia tra i dispositivi (accesso.js).
// I movimenti stanno anche in un Foglio Google che BOTO crea già pronto nel Drive dell'utente (foglio.js): si può scrivere da entrambe le parti.
// Importi in centesimi interi. Usa $, store, seq, OK, openSec, segs di app.js: va caricato dopo, e dopo foglio.js.
var Finanze=(function(){
 var OUT=[
  ["Trasporti","⛽",/benzin|gasolio|diesel|metano|carburant|rifornimento|parchegg|autostrad|pedaggi|telepass|treno|trenitalia|italo\b|\bbus\b|autobus|metro\b|taxi|uber|aereo|\bvolo\b|traghetto|gomme|meccanic|tagliando|revisione|bollo|assicurazione (auto|moto)|\bauto\b|macchina/],
  ["Spesa","🛒",/supermercat|conad|coop\b|esselunga|lidl|eurospin|carrefour|\bmd\b|aldi|despar|alimentar|frutt|verdur|panetter|\bpane\b|macell|pescher|detersiv|\blatte\b/],
  ["Ristoranti","🍽",/ristorant|pizz|\bbar\b|caff|colazion|pranzo|cena|aperitiv|birra|\bpub\b|gelat|sushi|panin|mensa|kebab|deliveroo|glovo|just ?eat|trattoria|cornett|spritz/],
  ["Casa","🏠",/affitt|mutuo|condomin|bollett|\bluce\b|\bgas\b|\bacqua\b|internet|\bfibra\b|\btari\b|\bimu\b|mobil[ei]|ikea|idraulic|elettricist|elettrodomest|lavatric|colf|pulizi/],
  ["Salute","✚",/farmac|medicin|dentist|visita|analisi|ticket|fisioterap|occhial|psicolog|integrator/],
  ["Abbonamenti","↻",/abbonament|netflix|spotify|youtube|prime\b|disney|icloud|telefon|ricarica|\bsim\b|iliad|vodafone|\btim\b/],
  ["Lavoro e studio","✎",/ordine dei|iscrizione all.ordine|enpam|congress|corso\b|\blibr[oi]|esame|stetoscop|camice|master|commercialista|cancelleri/],
  ["Sport","⚡",/palestra|piscina|calcetto|scarpe da corsa|sport|yoga|sci\b|skipass/],
  ["Svago","♫",/cinema|concert|teatro|museo|videogioc|\bgioc[ho]|vacanz|hotel|albergo|airbnb|viaggi|\bfest[ae]\b|mostra|discotec/],
  ["Shopping","🛍",/amazon|vestit|scarpe|magli|pantalon|giacca|zalando|zara|elettronic|cuffie|computer|cellulare/],
  ["Famiglia e regali","❤",/regal|compleann|mamma|papa\b|figli|nipot|fiori|donazion|beneficenz|matrimonio/]];
 var INC=[
  ["Stipendio","€",/stipendi|busta paga|tredicesim|quattordicesim|\bpaga\b/],
  ["Libera professione","✚",/fattur|onorari|\bguardi[ae]\b|visit[ae]|consulenz|sostituzion|gettone|ambulatori/],
  ["Rimborsi","↩",/rimbors|restitui|\breso\b|cashback/]];
 var OTHER="Altro",OTHERIN="Altre entrate";
 var L=[],BUD={tot:0,cat:{}},RULES={},FG=null,busy=null,again=false,rev=0,timer=null,err=null,mon="",tabNow="add",fcat="",editing="",P={k:"out",v:"",d:""};

 // --- utilità ---
 function norm(s){return String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/’/g,"'")}
 function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
 function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,8)}
 function iso(d){return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2)}
 function today(){return iso(new Date())}
 function back(n){var d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-n);return iso(d)}
 function month(s,n){var a=s.split("-");return iso(new Date(+a[0],a[1]-1+(n||0),1)).slice(0,7)}
 function mdate(m){var a=m.split("-");return new Date(+a[0],a[1]-1,1)}
 function mname(m){return mdate(m).toLocaleDateString("it-IT",{month:"long",year:"numeric"})}
 function dlabel(s){if(s===today())return "Oggi";if(s===back(1))return "Ieri";return new Date(s+"T12:00").toLocaleDateString("it-IT",{weekday:"short",day:"numeric",month:"long"})}
 function eur(c){var v=Math.abs(c),i=String(Math.floor(v/100)).replace(/\B(?=(\d{3})+$)/g,"."),d=v%100;return (c<0?"−":"")+i+(d?","+("0"+d).slice(-2):"")+" €"}
 function names(k){return (k==="in"?INC:OUT).map(function(c){return c[0]}).concat(k==="in"?OTHERIN:OTHER)}
 function icon(c){var x=OUT.concat(INC).find(function(k){return k[0]===c});return x?x[1]:"•"}
 function read(k,d){try{return JSON.parse(store(k))||d}catch(e){return d}}
 function load(){L=read("fin-mov",[]);RULES=read("fin-rules",{});FG=read("fin-foglio",null);var b=read("fin-bud",{});BUD={tot:b.tot||0,cat:b.cat||{}}}
 function save(){store("fin-mov",JSON.stringify(L))}
 function sum(l){return l.reduce(function(s,x){return s+x.amt},0)}
 function sel(o){return L.filter(function(x){return (!o.k||x.k===o.k)&&(!o.m||x.date.slice(0,7)===o.m)&&(!o.from||x.date>=o.from)&&(!o.to||x.date<=o.to)&&(!o.cat||x.cat===o.cat)})}

 // --- capire importi, date, categorie ---
 var U={zero:0,un:1,uno:1,una:1,due:2,tre:3,quattro:4,cinque:5,sei:6,sette:7,otto:8,nove:9,dieci:10,undici:11,dodici:12,tredici:13,quattordici:14,quindici:15,sedici:16,diciassette:17,diciotto:18,diciannove:19},T={venti:20,trenta:30,quaranta:40,cinquanta:50,sessanta:60,settanta:70,ottanta:80,novanta:90};
 // «centoventitre» → 123; null se non è un numero
 function word(w){
  if(w in U)return U[w];
  var m=w.match(/^(.*?)(mille|mila)(.*)$/),a,b;
  if(m){a=m[2]==="mille"?(m[1]?null:1):word(m[1]);b=m[3]?word(m[3]):0;return a==null||b==null||!a?null:a*1000+b}
  if(m=w.match(/^(.*?)cento(.*)$/)){a=m[1]?U[m[1]]:1;b=m[2]?word(m[2]):0;return !a||a>9||b==null||b>99?null:a*100+b}
  for(var k in T){if(w===k)return T[k];var r=w.indexOf(k)===0?w.slice(k.length):w.indexOf(k.slice(0,-1))===0?w.slice(k.length-1):"";if(r&&U[r]>0&&U[r]<10)return T[k]+U[r]}
  return null}
 // «1.250,50» «12.5» «12,50» → centesimi
 function cents(s){s=String(s).replace(/[\s€]/g,"");
  if(/^\d{1,3}([.]\d{3})+(,\d{1,2})?$/.test(s))s=s.replace(/\./g,"").replace(",",".");else s=s.replace(",",".");
  return /^\d+(\.\d{1,2})?$/.test(s)?Math.round(parseFloat(s)*100):null}
 var NUM="\\d{1,3}(?:\\.\\d{3})+(?:,\\d{1,2})?|\\d+(?:[.,]\\d{1,2})?";
 // Sostituisce i numeri scritti a parole davanti a «euro» e trova tutti gli importi con valuta
 function amounts(s){
  s=s.replace(/([a-zà-ù]+)(?=\s+(euro|centesimi)\b)/gi,function(w){var n=word(norm(w));return n==null?w:String(n)})
   .replace(/(\beuro\s+e\s+)([a-zà-ù]+)(?=\s|$)/gi,function(x,a,w){var n=word(norm(w));return n==null||n<5||n>99?x:a+n});
  var re=new RegExp("(?:€\\s*("+NUM+")|("+NUM+")\\s*(?:€|euro\\b|eur\\b)(?:\\s*(?:e\\s+)?(\\d{2})(?![\\d.,/:]|\\s*(?:€|euro|eur\\b|minut|or[ae]\\b|giorn|person|km|anni|settiman))(?:\\s*centesimi)?)?|(\\d{1,2})\\s*centesimi)","gi"),m,out=[];
  while(m=re.exec(s)){var c=m[4]?+m[4]:cents(m[1]||m[2])+(m[3]?+m[3]:0);if(c>0)out.push({c:c,i:m.index,e:m.index+m[0].length})}
  return {s:s,a:out}}
 var DAYS=["domenica","lunedi","martedi","mercoledi","giovedi","venerdi","sabato"],MONTHS=["gennaio","febbraio","marzo","aprile","maggio","giugno","luglio","agosto","settembre","ottobre","novembre","dicembre"];
 // Trova la data nella frase (sempre nel passato) e la toglie dal testo
 function dateOf(s){
  var d=null,t=new Date(),y=t.getFullYear();
  function cut(re,f){if(d)return;s=s.replace(re,function(){var r=f.apply(null,arguments);if(!r)return arguments[0];d=r;return " "})}
  function mk(dd,mm,yy){dd=+dd;var x=new Date(yy,mm,dd);if(x.getDate()!==dd)return null;return x}
  cut(/(l['’]\s*)?altro\s?ieri/i,function(){return back(2)});cut(/\bieri( sera| mattina| pomeriggio)?\b/i,function(){return back(1)});cut(/\b(oggi|stamattina|stasera)\b/i,function(){return today()});
  cut(/\b(?:il |del )?(\d{1,2})[\/](\d{1,2})(?:[\/](\d{2,4}))?\b/i,function(_,a,b,c){var x=mk(a,b-1,c?(c.length<3?2000+ +c:+c):y);if(x&&!c&&x>t)x=mk(a,b-1,y-1);return x&&iso(x)});
  cut(new RegExp("\\b(?:il |del |l['’])?(\\d{1,2}) ("+MONTHS.join("|")+")\\b","i"),function(_,a,b){var i=MONTHS.indexOf(b.toLowerCase()),x=mk(a,i,y);if(x&&x>t)x=mk(a,i,y-1);return x&&iso(x)});
  cut(/\b(?:il|del) (?:giorno )?(\d{1,2})(?=\s|$|[,.])/i,function(_,a){var x=mk(a,t.getMonth(),y);if(!x||x>t)x=mk(a,t.getMonth()-1,y);return x&&iso(x)});
  cut(/(^|\s)(domenica|luned[iì]|marted[iì]|mercoled[iì]|gioved[iì]|venerd[iì]|sabato)( scors[oa])?(?=\s|$|[,.])/i,function(_,a,b){var n=(t.getDay()-DAYS.indexOf(norm(b))+7)%7||7;return back(n)});
  return {s:s,d:d||today()}}
 var RIN=/\+|stipendi|incassat|ricevut|ricevo|entrat[ae]\b|guadagnat|rimbors|accredit|mi hanno (pagat|dat)|bonific\w+ da|vendut|tredicesim|quattordicesim|cashback/,ROUT=/ho (pagat|spes|dat|comprat|vers)|\bspes[oi]\b|\bspesa di|\bpagat[oa] (il|la|lo|l'|i|gli|le)\b|uscita/;
 function kind(t){t=norm(t);return RIN.test(t)&&!ROUT.test(t)?"in":"out"}
 function guess(desc,k){var t=norm(desc),r=RULES[k+":"+t];if(r&&names(k).indexOf(r)>=0)return r;
  // regole imparate: vale anche se la descrizione contiene le parole già corrette
  var best="",bl=2;for(var q in RULES){var w=q.slice(q.indexOf(":")+1);if(q.indexOf(k+":")===0&&w.length>bl&&(" "+t+" ").indexOf(" "+w+" ")>=0&&names(k).indexOf(RULES[q])>=0){best=RULES[q];bl=w.length}}
  if(best)return best;var c=(k==="in"?INC:OUT).find(function(x){return x[2].test(t)});return c?c[0]:k==="in"?OTHERIN:/\bspesa\b/.test(t)?"Spesa":OTHER}
 var LEAD=/^[\s,;:.+-]*(?:(?:e|poi|anche|per favore|boto|ehi|ok|segna(?:mi|re)?|registra(?:mi|re)?|aggiungi|metti|annota|inserisci|scrivi|ho|abbiamo|mi hanno|hanno|speso|spesi|pagato|pagati|dato|fatto|versato|comprato|comprati|incassato|ricevuto|guadagnato|accreditato|uscita|entrata|entrate|una spesa|spesa(?=\s+(?:di|da|per)\s*(?:$|\s))|un'entrata|di|da|per|in|al|alla|allo|ai|dal|dalla|dallo|del|della|dello|dei|delle|il|la|lo|i|gli|le|un|una|uno|a|con|su|che|come)(?=[\s,;:.]|$)|(?:l|all|dell|dall|un)['’])[\s,;:.]*/i;
 function tidy(s){s=s.replace(/\s+/g," ").trim();var p;do{p=s;s=s.replace(LEAD,"")}while(s!==p);
  s=s.replace(/[\s,;:.]+(e|di|da|per|in|a|il|la|con|ho|speso|spesi|pagato|poi)?[\s,;:.]*$/i,"").replace(/^\s*(e|di|da|per|in)$/i,"").trim();return s?s.charAt(0).toUpperCase()+s.slice(1):""}
 // Da una frase ricava uno o più movimenti: «12 € benzina e 3,50 caffè» no, «12 € benzina e 3,50 € caffè» sì
 function parse(raw){
  var p=amounts(raw),s=p.s,a=p.a,out=[];if(!a.length)return out;
  var all=dateOf(s).d,first=!tidy(dateOf(s.slice(0,a[0].i)).s),wholeIn=kind(s);
  a.forEach(function(x,i){
   var from=first?x.i:(i?a[i-1].e:0),to=first?(i+1<a.length?a[i+1].i:s.length):(i+1<a.length?x.e:s.length);
   var seg=s.slice(from,x.i)+" "+s.slice(x.e,to),dt=dateOf(seg),k=a.length>1?kind(seg):wholeIn,ds=tidy(dt.s.replace(/\+/g," "));
   var c=guess(ds,k);if(k==="in"&&c===OTHERIN)c=guess(seg,k);
   out.push({k:k,amt:x.c,date:dt.d!==today()||/\boggi\b/i.test(seg)?dt.d:all,desc:ds||(k==="in"?"Entrata":"Spesa varia"),cat:c})});
  return out}

 // --- movimenti ---
 // ogni modifica fatta qui parte verso il Foglio poco dopo
 function changed(){rev++;save();render();clearTimeout(timer);timer=setTimeout(function(){timer=null;sync()},1200)}
 function add(m,src){var x={id:uid(),date:m.date||today(),k:m.k==="in"?"in":"out",amt:Math.round(m.amt),cat:m.cat,desc:String(m.desc||"").slice(0,200),src:src||"app",at:new Date().toISOString()};
  if(names(x.k).indexOf(x.cat)<0)x.cat=guess(x.desc,x.k);L.push(x);mon=x.date.slice(0,7);changed();return x}
 function del(id){L=L.filter(function(x){return x.id!==id});changed()}
 function last(k){return L.filter(function(x){return !k||x.k===k}).sort(function(a,b){return a.at<b.at?1:-1})[0]}
 function learn(x){var w=norm(x.desc);if(w&&w!=="spesa varia"&&w!=="entrata"){RULES[x.k+":"+w]=x.cat;store("fin-rules",JSON.stringify(RULES))}}
 function saveBud(){store("fin-bud",JSON.stringify(BUD));changed()}
 // stato di un budget: frazione usata ed etichetta
 function level(used,b){var f=b?used/b:0;return {f:f,c:f>1?"over":f>=.8?"warn":"ok",t:f>1?"⚠ superato di "+eur(used-b):f>=.8?"⚠ restano "+eur(b-used):"restano "+eur(b-used)}}
 function budNote(cat,m){var r=[],b=BUD.cat[cat],u;
  if(b){u=sum(sel({k:"out",m:m,cat:cat}));if(u>=b*.8)r.push(u>b?"Budget "+cat+" superato di "+eur(u-b)+".":"Budget "+cat+": restano "+eur(b-u)+".")}
  if(BUD.tot){u=sum(sel({k:"out",m:m}));if(u>=BUD.tot*.8)r.push(u>BUD.tot?"Budget del mese superato di "+eur(u-BUD.tot)+".":"Del budget mensile restano "+eur(BUD.tot-u)+".")}
  return r.join(" ")}

 // --- Foglio Google: unione a tre vie tra app, Foglio e base (com'erano all'ultimo allineamento di questo dispositivo) ---
 var KB="fin-locale",TOT="Totale del mese";
 function sig(x){return [x.date,x.k,x.amt,x.cat,x.desc].join("|")}
 function dal(v){if(typeof v==="number"&&v>1)return FoglioSpese.isoDate(v);var m=String(v||"").trim().match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/);return m?m[3]+"-"+("0"+m[2]).slice(-2)+"-"+("0"+m[1]).slice(-2):""}
 function imp(v){return typeof v==="number"?Math.round(Math.abs(v)*100):cents(String(v||"").replace(/[-−]/g,""))||0}
 function plan(f,base){
  var c={agg:[],via:[],nuovi:[],bud:[],fine:1,tot:f.tot},R={},skip={},loc={},out=[],B=base.m||{},n=0;
  f.righe.forEach(function(w){
   var vuota=(w.data===""||w.data==null)&&(w.imp===""||w.imp==null)&&!w.desc;
   if(!vuota||w.id||w.tipo||w.cat)c.fine=w.r+1;
   if(vuota){if(w.id)c.via.push(w.r);return}
   var a=imp(w.imp),d=dal(w.data);
   // riga scritta a metà o illeggibile: non si tocca e non conta come cancellata
   if(!a||(!d&&(w.data||!w.desc))){if(w.id)skip[w.id]=1;return}
   n++;var k=/entrat/i.test(w.tipo)?"in":"out",ct=names(k).indexOf(w.cat)>=0?w.cat:guess(w.desc||w.cat,k),
    x={id:w.id||uid(),date:d||today(),k:k,amt:a,cat:ct,desc:w.desc,src:w.da==="BOTO"?"boto":w.da==="App"?"app":"foglio"};
   if(R[x.id]){if(sig(R[x.id].x)===sig(x)){c.via.push(w.r);return}x.id=uid()} // riga copiata: se è cambiata è un movimento nuovo
   R[x.id]={x:x,r:w.r,fix:!w.id||!d||w.cat!==ct||!w.tipo||typeof w.imp!=="number"||typeof w.data!=="number"}});
  // Foglio svuotato del tutto: meglio riscriverlo che cancellare i dati dell'app
  if(!n&&Object.keys(B).length>4)B={};
  L.forEach(function(x){loc[x.id]=1;var e=R[x.id],b=B[x.id];
   if(skip[x.id]){out.push(x);return}
   if(!e){if(b===undefined){c.nuovi.push(x);out.push(x)}return} // era nel Foglio e non c'è più: cancellato là
   var sl=sig(x),sr=sig(e.x);
   if(sl!==sr&&b!==undefined&&sr===b){c.agg.push({r:e.r,x:x});out.push(x);return} // cambiato qui
   e.x.at=x.at;if(sl===sr)e.x.src=x.src;out.push(e.x);if(e.fix)c.agg.push({r:e.r,x:e.x})});
  Object.keys(R).forEach(function(i){if(loc[i])return;var e=R[i];
   if(B[i]!==undefined&&B[i]===sig(e.x)){c.via.push(e.r);return} // cancellato qui
   e.x.at=e.x.date+"T12:00";out.push(e.x);if(e.fix)c.agg.push({r:e.r,x:e.x})});
  var bud={tot:BUD.tot,cat:Object.assign({},BUD.cat)},BB=base.bud||{},nb={};
  (f.budget||[]).forEach(function(w){var t=w.cat===TOT;if(!t&&names("out").indexOf(w.cat)<0)return;
   var sv=imp(w.v),lv=t?BUD.tot:BUD.cat[w.cat]||0,b=BB[w.cat],v=sv===lv?lv:b===undefined?sv||lv:lv===b?sv:lv;
   if(v!==sv)c.bud.push({r:w.r,v:v});nb[w.cat]=v;if(t)bud.tot=v;else if(v)bud.cat[w.cat]=v;else delete bud.cat[w.cat]});
  var m={};out.forEach(function(x){m[x.id]=skip[x.id]&&B[x.id]!==undefined?B[x.id]:sig(x)});
  return {c:c,L:out,bud:bud,base:{m:m,bud:nb}}}

 // by = l'utente ha toccato un pulsante: si può aprire la finestra di Google
 function sync(by){
  if(!navigator.onLine||(!by&&!GDrive.ready())){status();return Promise.resolve(false)}
  if(busy){again=true;return busy}
  err=null;var r0;
  busy=GAuth.get([GDrive.SCOPE]).then(function(){status(FG?"":"new");return FoglioSpese.trova(FG,names("out"),names("in"))}).then(function(f){
   if(!FG||FG.id!==f.id||FG.url!==f.url){FG=f;store("fin-foglio",JSON.stringify(f))}
   return FoglioSpese.leggi(f.id)}).then(function(f){
   var base=read(KB,{});if(base.sid!==FG.id)base={};
   r0=rev;var p=plan(f,base),a=JSON.stringify(L),b=JSON.stringify(p.L);
   if(a!==b){L=p.L;save()}
   if(JSON.stringify(p.bud)!==JSON.stringify(BUD)){BUD=p.bud;store("fin-bud",JSON.stringify(BUD))}
   if(!editing&&!$("finbud").contains(document.activeElement))render();
   return FoglioSpese.scrivi(FG.id,p.c).then(function(){p.base.sid=FG.id;store(KB,JSON.stringify(p.base));store("fin-last",new Date().toISOString())})});
  status();
  return busy=busy.then(function(){return true},function(e){err=e;return false}).then(function(ok){busy=null;var g=again||ok&&rev!==r0;again=false;status();if(g&&ok)sync();return ok})}
 function attesa(){var B=read(KB,{}).m||{},n=0,s={};L.forEach(function(x){s[x.id]=1;if(B[x.id]!==sig(x))n++});for(var i in B)if(!s[i])n++;return n}
 function status(nuovo){var e=$("finsync"),on=!!FG,a=$("finopen");if(!e)return;
  $("fincard").hidden=on&&!(err&&err.api);$("finnow").hidden=!on;a.hidden=!on;if(on)a.href=FG.url;
  $("finapi").hidden=!(err&&err.api);if(err&&err.api)$("finapilink").href=err.api;$("fincardtx").hidden=!!(err&&err.api);
  $("finmake").disabled=!!busy;$("finmake").textContent=busy?"Preparo il Foglio…":err&&err.api?"Fatto, riprova":"Crea il mio Foglio";
  if(busy){e.textContent=nuovo==="new"||!on?"Preparo il Foglio, qualche secondo…":"Allineo col Foglio…";return}
  if(err&&!err.api){e.textContent=err.message+(err.net?"":" I movimenti restano al sicuro nell'app.");return}
  if(!on){e.textContent="";return}
  var n=attesa(),l=store("fin-last");
  e.textContent=n&&!GDrive.ready()?n+(n>1?" modifiche":" modifica")+" da mandare al Foglio: tocca «Aggiorna».":n?"Invio al Foglio…":"Foglio aggiornato"+(l?" · "+new Date(l).toLocaleString("it-IT",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}):"")}

 // --- vista ---
 function msg(t){$("finmsg").textContent=t||""}
 function tab(t){tabNow=t;document.querySelectorAll("#fin [data-ftab]").forEach(function(b){var on=b.dataset.ftab===t;b.setAttribute("aria-selected",on);$("ft-"+b.dataset.ftab).hidden=!on});$("finmon").hidden=t==="add";render()}
 // --- inserimento a tocchi: importo, poi la categoria registra ---
 function pv(){return cents(P.v.replace(/,$/,""))||0}
 function rAdd(){
  document.querySelectorAll("#finseg button").forEach(function(b){b.setAttribute("aria-pressed",b.dataset.k===P.k)});
  $("finamt").value=P.v;$("finday").value=P.d||today();$("finday").max=today();
  [["fd0",0],["fd1",1]].forEach(function(x){$(x[0]).setAttribute("aria-pressed",(P.d||today())===back(x[1]))});
  $("finhint").textContent=pv()?"Tocca la categoria e segno "+eur(pv())+".":"Scrivi l'importo, poi tocca la categoria.";
  $("fingrid").innerHTML=names(P.k).map(function(c){return '<button type="button" data-cat="'+esc(c)+'"'+(pv()?"":' class="off"')+"><i>"+icon(c)+"</i>"+esc(c)+"</button>"}).join("");
  // spese che si ripetono: un tocco solo
  var g={},lim=back(60);L.forEach(function(x){if(x.k!=="out"||x.date<lim||!x.desc)return;var k=norm(x.desc)+x.amt;(g[k]=g[k]||{n:0}).n++;g[k].x=x});
  var top=Object.keys(g).filter(function(k){return g[k].n>1}).sort(function(a,b){return g[b].n-g[a].n}).slice(0,3);
  $("finrip").hidden=P.k!=="out"||!top.length;$("finrip").innerHTML="<span>Di nuovo:</span>"+top.map(function(k){var x=g[k].x;return '<button type="button" data-id="'+esc(x.id)+'">'+icon(x.cat)+" "+esc(x.desc)+" "+eur(x.amt)+"</button>"}).join("")}
 function key(k){if(k==="del")P.v=P.v.slice(0,-1);else type(P.v+k);rAdd()}
 function type(v){v=v.replace(/[^\d,.]/g,"").replace(".",",").replace(/^,/,"0,").replace(/^0+(?=\d)/,"");if(v===""||/^\d{1,6}(,\d{0,2})?$/.test(v))P.v=v}
 function added(l){seq(OK);msg(done(l));var b=document.createElement("button");b.type="button";b.textContent="Annulla";b.onclick=function(){l.forEach(function(x){del(x.id)});msg("Annullato.")};$("finmsg").appendChild(b)}
 function chart(){
  var ms=[],W=520,H=190,b=24,top=20,i;for(i=5;i>=0;i--)ms.push(month(mon,-i));
  // la finestra di sei mesi non va oltre il mese scelto
  var d=ms.map(function(m){return {m:m,o:sum(sel({k:"out",m:m})),i:sum(sel({k:"in",m:m}))}}),mx=Math.max.apply(null,d.map(function(x){return Math.max(x.o,x.i)}));
  if(!mx){$("finchart").innerHTML='<p class="lmsg">Il grafico si riempie appena registri qualcosa.</p>';return}
  var p=Math.pow(10,Math.floor(Math.log10(mx/200))),st=[1,2,2.5,5,10].map(function(k){return k*p*100}).find(function(k){return mx/k<=2.0001})||p*1000,n=Math.max(1,Math.ceil(mx/st-1e-9)),max=st*n,L0=46,cw=(W-L0)/6,ph=H-b-top;
  function y(v){return top+ph-v/max*ph}
  function bar(x,v,c){if(!v)return "";var yy=y(v),h=top+ph-yy,r=Math.min(4,h);return '<path class="'+c+'" d="M'+x+" "+(yy+h)+"V"+(yy+r)+"q0-"+r+" "+r+"-"+r+"h"+(18-2*r)+"q"+r+" 0 "+r+" "+r+"V"+(yy+h)+'z"/>'}
  var s="",g;for(g=0;g<=n;g++)s+='<line x1="'+L0+'" x2="'+W+'" y1="'+y(st*g)+'" y2="'+y(st*g)+'"/><text x="'+(L0-8)+'" y="'+(y(st*g)+4)+'" text-anchor="end">'+(st*g/100).toLocaleString("it-IT")+"</text>";
  d.forEach(function(x,j){var c=L0+cw*j+cw/2,l=mdate(x.m).toLocaleDateString("it-IT",{month:"short"});
   s+='<g data-m="'+x.m+'" tabindex="0" role="button" aria-label="'+mname(x.m)+": spese "+eur(x.o)+", entrate "+eur(x.i)+'"'+(x.m===mon?' class="on"':"")+'><rect class="hit" x="'+(c-cw/2)+'" y="0" width="'+cw+'" height="'+H+'" rx="8"/>'+bar(c-19,x.o,"so")+bar(c+1,x.i,"si")+'<text x="'+c+'" y="'+(H-6)+'" text-anchor="middle">'+l+"</text></g>"});
  $("finchart").innerHTML='<div class="fleg"><span><i class="so"></i>Spese</span><span><i class="si"></i>Entrate</span><small>valori in €</small></div><svg viewBox="0 0 '+W+" "+H+'" role="group" aria-label="Spese ed entrate degli ultimi sei mesi">'+s+'</svg><div class="ftip" id="fintip" hidden></div>'}
 function tip(g){var t=$("fintip");if(!t)return;if(!g){t.hidden=true;return}var m=g.dataset.m;t.hidden=false;t.innerHTML="<b>"+esc(mname(m))+"</b><br>Spese "+eur(sum(sel({k:"out",m:m})))+"<br>Entrate "+eur(sum(sel({k:"in",m:m})));
  var a=g.getBoundingClientRect(),b=$("finchart").getBoundingClientRect(),x=a.left+a.width/2-b.left;t.style.left=Math.max(70,Math.min(b.width-70,x))+"px"}
 function rSum(){
  var o=sel({k:"out",m:mon}),so=sum(o),si=sum(sel({k:"in",m:mon})),by={},h="";
  $("finstats").innerHTML="<div><b>"+eur(so)+"</b>spese</div><div><b>"+eur(si)+"</b>entrate</div><div><b>"+eur(si-so)+"</b>saldo</div>";
  chart();
  o.forEach(function(x){by[x.cat]=(by[x.cat]||0)+x.amt});
  if(BUD.tot){var v=level(so,BUD.tot);h+='<div class="fbar '+v.c+'"><span>Budget del mese</span><b>'+eur(so)+" di "+eur(BUD.tot)+'</b><i><u style="width:'+Math.min(100,v.f*100)+'%"></u></i><small>'+v.t+"</small></div>"}
  var k=Object.keys(by).sort(function(a,b){return by[b]-by[a]}),mx=k.length?by[k[0]]:1;
  h+=k.map(function(c){var b=BUD.cat[c],v=b?level(by[c],b):null;return '<button type="button" class="fbar '+(v?v.c:"")+'" data-cat="'+esc(c)+'"><span>'+icon(c)+" "+esc(c)+"</span><b>"+eur(by[c])+'</b><i><u style="width:'+Math.max(1,by[c]/mx*100)+'%"></u></i>'+(v?"<small>budget "+eur(b)+", "+v.t+"</small>":"")+"</button>"}).join("");
  $("fincats").innerHTML=h||'<p class="lmsg">Nessuna spesa in questo mese. Segnala dalla scheda «Segna» oppure dilla a BOTO: «12 € benzina».</p>'}
 function opts(k,c){return names(k).map(function(n){return "<option"+(n===c?" selected":"")+">"+esc(n)+"</option>"}).join("")}
 function rList(){
  var all=sel({m:mon}),cs={},g="",h="";all.forEach(function(x){cs[x.cat]=1});if(fcat&&!cs[fcat])fcat="";
  $("finfilt").innerHTML='<option value="">Tutte le categorie</option>'+Object.keys(cs).sort().map(function(c){return "<option"+(c===fcat?" selected":"")+">"+esc(c)+"</option>"}).join("");
  var l=all.filter(function(x){return !fcat||x.cat===fcat}).sort(function(a,b){return a.date<b.date?1:a.date>b.date?-1:a.at<b.at?1:-1});
  l.forEach(function(x){if(x.date!==g){h+=(g?"</ul>":"")+"<h3>"+esc(dlabel(x.date))+'</h3><ul class="log">';g=x.date}
   h+=x.id===editing?'<li data-id="'+esc(x.id)+'" class="fed"><div class="two"><div><label>Importo €<input data-e="amt" inputmode="decimal" value="'+eur(x.amt).replace(/[ €.]/g,"")+'"></label></div><div><label>Data<input data-e="date" type="date" value="'+x.date+'"></label></div></div><label>Descrizione<input data-e="desc" value="'+esc(x.desc)+'"></label><div class="two"><div><label>Tipo<select data-e="k"><option value="out">Spesa</option><option value="in"'+(x.k==="in"?" selected":"")+'>Entrata</option></select></label></div><div><label>Categoria<select data-e="cat">'+opts(x.k,x.cat)+'</select></label></div></div><div class="row"><button type="button" class="main" data-a="ok">Salva</button><button type="button" data-a="no">Annulla</button><button type="button" data-a="del">Elimina</button></div></li>'
    :'<li data-id="'+esc(x.id)+'"><span>'+icon(x.cat)+" "+esc(x.desc||x.cat)+"<small>"+esc(x.cat)+(x.src==="boto"?" · detto a BOTO":"")+"</small></span><b>"+(x.k==="in"?"+":"−")+eur(x.amt)+'</b><button type="button" data-a="edit" aria-label="Modifica '+esc(x.desc)+'">✎</button></li>'});
  $("finlist").innerHTML=h?h+"</ul>":'<p class="lmsg">Nessun movimento in questo mese.</p>'}
 function rBud(){function f(c){return c?eur(c).replace(/[ €.]/g,""):""}
  $("finbud").innerHTML='<label class="fb"><span>Totale del mese</span><input data-b="" inputmode="decimal" placeholder="nessuno" value="'+f(BUD.tot)+'"></label>'+names("out").map(function(c){return '<label class="fb"><span>'+icon(c)+" "+esc(c)+"<small>speso "+eur(sum(sel({k:"out",m:mon,cat:c})))+'</small></span><input data-b="'+esc(c)+'" inputmode="decimal" placeholder="nessuno" value="'+f(BUD.cat[c])+'"></label>'}).join("")}
 function render(){if(!$("fin")||$("fin").hidden)return;if(!mon)mon=today().slice(0,7);$("finm").textContent=mname(mon);$("finnext").disabled=mon>=today().slice(0,7);
  if(tabNow==="add")rAdd();  if(tabNow==="sum")rSum();if(tabNow==="list")rList();if(tabNow==="bud")rBud();status()}
 function csv(){var q=function(v){v=String(v);if(/^[=+\-@]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'};if(!L.length){msg("Non ci sono ancora movimenti.");return}
  var r=L.slice().sort(function(a,b){return a.date<b.date?-1:1}).map(function(x){return [q(x.date),q(x.k==="in"?"entrata":"spesa"),(x.amt/100).toFixed(2).replace(".",","),q(x.cat),q(x.desc)].join(";")});
  var a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\ufeffdata;tipo;importo;categoria;descrizione\r\n"+r.join("\r\n")],{type:"text/csv"}));a.download="finanze-"+today()+".csv";document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},2000);seq(OK)}
 function done(l){var s=l.map(function(x){return eur(x.amt)+" "+(x.k==="in"?"in entrata, ":"")+"in "+x.cat+(x.desc&&x.desc!==x.cat&&x.desc!=="Spesa varia"&&x.desc!=="Entrata"?" ("+x.desc.toLowerCase()+")":"")+(x.date!==today()?", "+dlabel(x.date).toLowerCase():"")}).join("; "),n=[];
  l.forEach(function(x){if(x.k==="out"){var b=budNote(x.cat,x.date.slice(0,7));if(b&&n.indexOf(b)<0)n=[b]}});return "Segnato: "+s+"."+(n.length?" "+n[0]:"")}
 function quick(){var v=$("fintxt").value.trim();if(!v)return;if(!amounts(v).a.length)v=v.replace(new RegExp("(^|\\s)("+NUM+")(?=\\s|$)"),"$1$2 €");
  var p=parse(v);if(!p.length){msg("Non trovo l'importo. Prova con «12 € benzina».");return}var l=p.map(function(x){return add(x,"app")});$("fintxt").value="";added(l)}
 function mic(){var SR=window.SpeechRecognition||window.webkitSpeechRecognition,b=$("finmic"),rec=null;if(!SR){b.hidden=true;return}
  b.onclick=function(){if(rec){rec.stop();return}rec=new SR();rec.lang="it-IT";rec.interimResults=true;
   rec.onresult=function(e){var t="";for(var i=0;i<e.results.length;i++)t+=e.results[i][0].transcript;$("fintxt").value=t};
   rec.onerror=function(e){if(e.error!=="no-speech"&&e.error!=="aborted")msg("Il microfono non risponde ("+e.error+"). Controlla i permessi del browser.")};
   rec.onend=function(){rec=null;b.setAttribute("aria-pressed","false");quick()};
   try{rec.start();b.setAttribute("aria-pressed","true");msg("Ti ascolto…")}catch(e){rec=null}}}

 // --- comandi di BOTO, senza IA e senza internet ---
 function period(t){var c=today().slice(0,7);
  if(/\bieri\b/.test(t))return {from:back(1),to:back(1),n:"ieri"};if(/\boggi\b/.test(t))return {from:today(),to:today(),n:"oggi"};
  if(/settimana (scorsa|passata)|scorsa settimana/.test(t)){var w=(new Date().getDay()+6)%7;return {from:back(w+7),to:back(w+1),n:"la settimana scorsa"}}
  if(/settimana/.test(t))return {from:back((new Date().getDay()+6)%7),to:today(),n:"questa settimana"};
  if(/mese (scorso|passato)|scorso mese/.test(t)){var p=month(c,-1);return {m:p,n:"a "+mname(p)}}
  if(/quest'?\s?anno|nell'anno/.test(t))return {from:c.slice(0,4)+"-01-01",to:today(),n:"quest'anno"};
  var i=MONTHS.findIndex(function(m){return new RegExp("\\b"+m+"\\b").test(t)});if(i>=0){var y=+c.slice(0,4),k=y+"-"+("0"+(i+1)).slice(-2);if(k>c)k=(y-1)+k.slice(4);return {m:k,n:"a "+mname(k)}}
  return {m:c,n:"questo mese"}}
 function catIn(t){var n=names("out").find(function(c){return c!==OTHER&&new RegExp("\\b"+norm(c)+"\\b").test(t)});if(n)return n;var x=OUT.find(function(c){return c[2].test(t)});return x?x[0]:""}
 function chat(raw){
  var t=norm(raw.trim()).replace(/^(ehi |ok )?boto[\s,:]+/,""),m,p,l,a;
  if(/^(nota|appunto|appunta|diario|memo|ricorda|idea)\b/.test(t))return null;
  if(/^(annulla|cancella|elimina|togli) (l'ultim[oa]|ultim[oa])( (spesa|movimento|entrata|uscita))$/.test(t)){var x=last(/spesa|uscita/.test(t)?"out":/entrata/.test(t)?"in":"");if(!x)return "Non c'è nessun movimento da annullare.";del(x.id);return "Tolto: "+eur(x.amt)+" "+(x.desc||x.cat).toLowerCase()+"."}
  if(/\bbudget\b/.test(t)&&t.split(/\s+/).length<10&&/^(il |mio )*(budget|qual|quant|com'e|imposta|metti|fissa|cambia|modifica|togli|elimina|cancella|rimuovi|porta|alza|abbassa)/.test(t)){
   a=amounts(raw).a[0];if(!a&&(m=t.match(new RegExp("\\bbudget\\b.*?("+NUM+")\\s*$"))))a={c:cents(m[1])};
   var bc=catIn(t.replace(/\bbudget( di)? spesa\b(?=.*mensil)/,"")),off=/^(togli|elimina|cancella|rimuovi)/.test(t);
   if((a&&a.c)||off){var v=off?0:a.c;if(bc){if(v)BUD.cat[bc]=v;else delete BUD.cat[bc]}else BUD.tot=v;saveBud();render();return v?"Budget "+(bc?"per "+bc:"mensile totale")+" impostato a "+eur(v)+".":"Budget "+(bc?"per "+bc:"mensile")+" tolto."}
   var c=today().slice(0,7),u=sum(sel({k:"out",m:c,cat:bc}));l=bc?BUD.cat[bc]:BUD.tot;
   if(l)return (bc||"Totale")+": hai speso "+eur(u)+" su "+eur(l)+", "+level(u,l).t.replace("⚠ ","")+".";
   return "Nessun budget "+(bc?"per "+bc:"mensile")+". Dimmi per esempio «budget "+(bc?bc.toLowerCase():"mensile")+" 300 euro»."}
  if(/quanto (ho|abbiamo) (gia )?(spes|pagat)|quant[oe] (sono le )?(mie )?spese|^(totale|riepilogo) (delle )?spese/.test(t)){
   p=period(t);var q=t.replace(/quant[oe]|spese?|speso|riepilogo/g," ")+(/(per|la|di) (la )?spesa\b/.test(t)?" spesa":"");var qc=catIn(q);l=sel({k:"out",m:p.m,from:p.from,to:p.to,cat:qc});
   // «in benzina»: se la parola compare nelle descrizioni conta solo quelle, non tutta la categoria
   var w=(q.match(/\b(?:in|per|di|al|alla|da|con) (?:il |la |lo |i |gli |le |l')?([a-z]{3,})/)||[])[1],lw=w&&w!==norm(qc)&&w!=="spesa"?sel({k:"out",m:p.m,from:p.from,to:p.to}).filter(function(x){return norm(x.desc).indexOf(w)>=0}):[];
   if(lw.length)return "Hai speso "+eur(sum(lw))+" per «"+w+"» "+p.n+" ("+lw.length+(lw.length>1?" movimenti":" movimento")+").";
   if(!l.length)return "Nessuna spesa "+(qc?"in "+qc+" ":"")+p.n+".";
   var by={};l.forEach(function(x){by[x.cat]=(by[x.cat]||0)+x.amt});var topc=Object.keys(by).sort(function(a,b){return by[b]-by[a]}).slice(0,3);
   return "Hai speso "+eur(sum(l))+" "+(qc?"in "+qc+" ":"")+p.n+(qc?" ("+l.length+(l.length>1?" movimenti":" movimento")+").":topc.length>1?". Le voci più alte: "+topc.map(function(k){return k+" "+eur(by[k])}).join(", ")+".":", tutto in "+topc[0]+".")}
  if(/quanto (ho|abbiamo) (guadagnat|incassat|ricevut)|quant[oe] (sono le )?(mie )?entrate/.test(t)){p=period(t);return "Entrate "+p.n+": "+eur(sum(sel({k:"in",m:p.m,from:p.from,to:p.to})))+"."}
  if(/^(qual e |dimmi |com'e )?(il )?(mio )?saldo\b/.test(t)){p=period(t);var e=sum(sel({k:"in",m:p.m,from:p.from,to:p.to})),o=sum(sel({k:"out",m:p.m,from:p.from,to:p.to}));return "Saldo "+p.n+": "+eur(e-o)+" (entrate "+eur(e)+", spese "+eur(o)+")."}
  // registrazione: solo frasi chiare, il resto passa all'IA
  a=amounts(raw).a;if(!a.length)return null;
  if(/\?|^(quant|quale|qual|come|cosa|che|perche|dove|quando|se|ricorda|apri)\b|\b(devo|dovrei|dovro|vorrei|potrei|costa|costano|costera|costerebbe|conviene|domani|dopodomani|appuntamento|turno|non ho|vale la pena)\b/.test(t))return null;
  var verb=/^(e |poi |oggi |ieri |stamattina |stasera )?(segna|registra|aggiungi|metti|inserisci|annota|ho (speso|pagato|incassato|ricevuto|guadagnato|comprato|dato|preso|fatto)|abbiamo (speso|pagato)|mi hanno|spes[oi]|pagat|incassat|ricevut|entrata|entrate|uscita|spesa|stipendio|rimborso|\+)|\bho (speso|pagato|incassato)\b/.test(t),body=t.replace(/^[\s,+]+/,"");
  var start=a[0].i<=3+(raw.length-raw.trimStart().length)+(norm(raw.trim()).length-t.length)||/^(un|uno|una|due|tre|quattro|cinque|sei|sette|otto|nove|\w+(dici|cento|mila|nta|venti|mille)\w*)\s+euro/.test(body);
  if(!verb&&!start&&!(t.split(/\s+/).length<=7))return null;
  p=parse(raw.replace(/^\s*(ehi |ok )?boto[\s,:]+/i,""));if(!p.length)return null;
  return done(p.map(function(x){return add(x,"boto")}))}

 // --- strumenti per l'IA ---
 function aiTools(){if(aiTools.done||!window.BotoAI||!BotoAI.addTool)return;aiTools.done=1;
  BotoAI.addTool({name:"registra_movimento",description:"Registra nelle finanze dell'utente una spesa o un'entrata già avvenuta. Usalo solo se l'utente dice di aver speso, pagato o ricevuto una cifra; una chiamata per ogni movimento. Mai per spese ipotetiche o future.",
   input_schema:{type:"object",properties:{tipo:{type:"string",enum:["spesa","entrata"]},importo:{type:"number",description:"In euro, positivo"},descrizione:{type:"string"},categoria:{type:"string",enum:names("out").concat(names("in"))},data:{type:"string",description:"AAAA-MM-GG, se diversa da oggi"}},required:["tipo","importo","descrizione"]},
   run:function(i){var c=Math.round(+i.importo*100);if(!(c>0))return "Importo non valido, nulla salvato.";var d=i.data||today();if(!/^\d{4}-\d\d-\d\d$/.test(d)||isNaN(new Date(d+"T12:00")))return "Data non valida, nulla salvato.";return done([add({k:i.tipo==="entrata"?"in":"out",amt:c,desc:i.descrizione,cat:i.categoria,date:d},"boto")])}});
  BotoAI.addTool({name:"leggi_finanze",description:"Legge spese, entrate, totali per categoria e budget dell'utente per un mese. Usalo prima di rispondere a domande sui suoi soldi.",
   input_schema:{type:"object",properties:{mese:{type:"string",description:"AAAA-MM, predefinito il mese corrente"}}},
   run:function(i){var m=/^\d{4}-\d\d$/.test(i.mese||"")?i.mese:today().slice(0,7),l=sel({m:m}),by={};l.forEach(function(x){if(x.k==="out")by[x.cat]=((by[x.cat]||0)*100+x.amt)/100});
    var b={};for(var k in BUD.cat)b[k]=BUD.cat[k]/100;
    return JSON.stringify({mese:m,valuta:"euro",spese:sum(sel({k:"out",m:m}))/100,entrate:sum(sel({k:"in",m:m}))/100,spese_per_categoria:by,budget_mensile:BUD.tot/100||null,budget_categorie:b,movimenti:l.slice(-60).map(function(x){return [x.date,x.k==="in"?"entrata":"spesa",x.amt/100,x.cat,x.desc]})})}});
  BotoAI.addTool({name:"imposta_budget",description:"Imposta il budget mensile di spesa in euro, totale oppure per una categoria. 0 lo toglie.",
   input_schema:{type:"object",properties:{importo:{type:"number"},categoria:{type:"string",enum:names("out")}},required:["importo"]},
   run:function(i){var c=Math.round(+i.importo*100);if(!(c>=0))return "Importo non valido.";if(i.categoria){if(names("out").indexOf(i.categoria)<0)return "Categoria sconosciuta.";if(c)BUD.cat[i.categoria]=c;else delete BUD.cat[i.categoria]}else BUD.tot=c;saveBud();render();return "Budget aggiornato."}})}

 // --- avvio ---
 load();mon=today().slice(0,7);
 document.querySelectorAll("#fin [data-ftab]").forEach(function(b){b.onclick=function(){tab(b.dataset.ftab)}});
 $("finform").onsubmit=function(e){e.preventDefault();quick()};mic();
 $("finprev").onclick=function(){mon=month(mon,-1);render()};$("finnext").onclick=function(){mon=month(mon,1);render()};
 var ch=$("finchart");
 ch.onclick=function(e){var g=e.target.closest("[data-m]");if(g){mon=g.dataset.m;render()}};
 ch.onkeydown=function(e){var g=e.target.closest("[data-m]");if(g&&(e.key==="Enter"||e.key===" ")){e.preventDefault();mon=g.dataset.m;render()}};
 ch.onpointerover=function(e){tip(e.target.closest("[data-m]"))};ch.addEventListener("focusin",function(e){tip(e.target.closest("[data-m]"))});ch.onpointerleave=function(){tip()};
 $("fincats").onclick=function(e){var b=e.target.closest("[data-cat]");if(b){fcat=b.dataset.cat;tab("list")}};
 $("finfilt").onchange=function(){fcat=this.value;render()};
 $("finlist").onchange=function(e){if(e.target.dataset.e==="k"){var s=e.target.closest("li").querySelector('[data-e="cat"]');s.innerHTML=opts(e.target.value,"")}};
 $("finlist").onclick=function(e){var b=e.target.closest("[data-a]");if(!b)return;var li=b.closest("li"),x=L.find(function(k){return k.id===li.dataset.id}),a=b.dataset.a;if(!x)return;
  function v(n){return li.querySelector('[data-e="'+n+'"]').value}
  if(a==="edit"){editing=x.id;render();return}if(a==="no"){editing="";render();return}
  if(a==="del"){if(confirm("Eliminare «"+(x.desc||x.cat)+"», "+eur(x.amt)+"?")){editing="";del(x.id);msg("Eliminato.")}return}
  var c=cents(v("amt"));if(!c||!v("date")){msg("Controlla importo e data.");return}
  var old=x.cat;x.amt=c;x.date=v("date");x.desc=v("desc").trim();x.k=v("k");x.cat=v("cat");if(x.cat!==old)learn(x);editing="";changed();seq(OK);msg("Modificato."+(x.cat!==old&&x.desc?" La prossima volta «"+x.desc+"» andrà in "+x.cat+".":""))};
 $("finbud").onchange=function(e){var i=e.target,c=i.dataset.b,v=i.value.trim()?cents(i.value.trim()):0;if(v==null){msg("Importo non valido.");return}if(c){if(v)BUD.cat[c]=v;else delete BUD.cat[c]}else BUD.tot=v;saveBud();msg("Budget salvato.")};
 $("fincsv").onclick=csv;
 $("finseg").onclick=function(e){var b=e.target.closest("[data-k]");if(b){P.k=b.dataset.k;rAdd()}};
 $("finpad").onclick=function(e){var b=e.target.closest("[data-n]");if(b)key(b.dataset.n)};
 $("finamt").oninput=function(){type(this.value);rAdd()};
 $("fd0").onclick=function(){P.d="";rAdd()};$("fd1").onclick=function(){P.d=back(1);rAdd()};$("finday").onchange=function(){P.d=this.value===today()?"":this.value;rAdd()};
 $("fingrid").onclick=function(e){var b=e.target.closest("[data-cat]"),v=pv();if(!b)return;if(!v){msg("Prima scrivi l'importo.");return}
  var n=$("finnote").value.trim(),x=add({k:P.k,amt:v,cat:b.dataset.cat,desc:n,date:P.d||today()},"app");if(n&&guess(n,x.k)!==x.cat)learn(x);
  P={k:"out",v:"",d:""};$("finnote").value="";rAdd();added([x])};
 $("finrip").onclick=function(e){var b=e.target.closest("[data-id]"),x=b&&L.find(function(k){return k.id===b.dataset.id});if(x)added([add({k:x.k,amt:x.amt,cat:x.cat,desc:x.desc,date:P.d||today()},"app")])};
 $("finmake").onclick=$("finnow").onclick=function(){sync(true)};
 // residui del vecchio collegamento con Apps Script
 ["fin-q","fin-cfg"].forEach(function(k){if(store(k)!=null)localStorage.removeItem(k)});
 window.addEventListener("online",function(){if(FG)sync()});
 document.addEventListener("boto:accesso",function(){sync()});
 document.addEventListener("hub:view",function(e){if(e.detail!=="fin")return;load();mon=today().slice(0,7);msg("");editing="";tab("add");sync()});
 document.addEventListener("hub:shortcut",function(e){if(!e.detail||e.detail.azione!=="spesa")return;e.preventDefault();openSec(segs.find(function(s){return s.id==="fin"}))});
 aiTools();document.addEventListener("botoai:ready",aiTools);
 (window.BotoCmd=window.BotoCmd||[]).push(chat);
 if(FG&&attesa())setTimeout(sync,3000);
 return {chat:chat,parse:parse,add:add,sync:sync,plan:plan,totale:function(m){m=m||today().slice(0,7);return {spese:sum(sel({k:"out",m:m})),entrate:sum(sel({k:"in",m:m})),budget:BUD.tot}}};
})();
