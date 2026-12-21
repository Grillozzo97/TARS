// Briefing di BOTO: alla prima apertura del giorno riassume turni, appuntamenti, attività e allenamenti, con una frase.
// Altri moduli possono aggiungere righe: (window.BriefingExtra=window.BriefingExtra||[]).push(function(){return testo o null}).
window.Briefing=(function(){
 var K="tars-briefing",box=$("brief");
 function lines(){var d=Cal.today(),l=[],ev=Cal.range(d,d),tu=ev.filter(Cal.isShift),ap=ev.filter(function(e){return !Cal.isShift(e)});
  function f(e){return e.t+" "+Cal.when(e,d)}
  l.push(["🩺",tu.length?tu.map(f).join(", "):"Nessun turno oggi"]);
  if(!tu.length){var n=Cal.range(Cal.plus(d,1),Cal.plus(d,14)).filter(Cal.isShift)[0];if(n)l[0][1]+=": prossimo "+n.t+", "+Cal.at(n.s).toLocaleDateString("it-IT",{weekday:"long",day:"numeric"})+" "+Cal.when(n)}
  l.push(["📅",ap.length?ap.map(f).join(", "):"Nessun appuntamento"]);
  var t=G.tasks().filter(function(x){return !x.done&&x.due}),td=t.filter(function(x){return x.due===d}),od=t.filter(function(x){return x.due<d}).length;
  l.push(["✅",(td.length?"In scadenza oggi: "+td.map(function(x){return x.t}).join(", "):"Nessuna attività in scadenza oggi")+(od?" ("+od+(od>1?" scadute":" scaduta")+")":"")]);
  var mon=Cal.plus(d,-((new Date().getDay()+6)%7)),sp=lget("sport").filter(function(x){return x.date>=mon&&x.date<=d}),mi=sp.reduce(function(a,x){return a+x.min},0);
  l.push(["⚡",sp.length?"Allenamenti questa settimana: "+sp.length+" ("+mi+" min)":"Ancora nessun allenamento questa settimana"]);
  var ex=(window.BriefingExtra||[]).slice();if(window.Abitudini&&Abitudini.stato)ex.push(function(){return Abitudini.stato()});
  ex.forEach(function(g){var s;try{s=g()}catch(e){}if(typeof s==="string"&&s&&!l.some(function(x){return x[1]===s}))l.push(["•",s])});
  return l}
 function quote(){var n=new Date();return Q[Math.floor((n-new Date(n.getFullYear(),0,1))/864e5)%Q.length]} // la stessa per tutto il giorno
 function head(){return new Date().getHours()<13?"Briefing del mattino":"Il punto della giornata"}
 function draw(){if(box.hidden)return;var q=quote();$("brh").textContent=head();var u=$("brl");u.innerHTML="";
  lines().forEach(function(x){var l=document.createElement("li");x.forEach(function(s){var p=document.createElement("span");p.textContent=s;l.appendChild(p)});u.appendChild(l)});
  $("brq").textContent="«"+q[0]+"» "+q[1];$("brs").hidden=!Cal.stale()}
 function text(){var l=lines();return greet()+". "+l.slice(0,3).map(function(x){return x[1]}).join(". ")+"."}
 function show(){box.hidden=false;draw();store(K,Cal.today())}
 $("brx").onclick=function(){box.hidden=true};
 $("bra").onclick=function(){agOpen();G.tab("ag")};
 $("brs").onclick=function(){var b=this;b.disabled=true;Cal.sync().then(function(){if(window.BotoSay)BotoSay("Calendario aggiornato.")},function(e){if(window.BotoSay)BotoSay(e.message)}).then(function(){b.disabled=false;draw()})};
 document.addEventListener("cal:change",draw);
 (window.BotoCmd=window.BotoCmd||[]).push(function(t){if(!/^(boto[ ,]+)?(fammi |dammi |dimmi )?(il |un )?(briefing|punto della giornata|riepilogo (di oggi|della giornata))( del mattino| di oggi)?[.!?]*$/i.test(t.trim()))return null;show();return text()});
 // dopo il saluto iniziale di BOTO, così il briefing resta nel fumetto
 window.addEventListener("load",function(){if(store(K)===Cal.today())return;setTimeout(function(){if(home.hidden||store(K)===Cal.today())return;show();if(window.BotoSay)BotoSay(text())},2200)});
 return {show:show,text:text}
})();
