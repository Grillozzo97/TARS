// TARS: scorciatoie dell'icona Android (manifest "shortcuts") e condivisione verso l'app ("share_target").
// Le prime aprono "./?azione=…", la seconda "./?c_titolo=…&c_testo=…&c_url=…" (il browser sostituisce la query, quindi niente "azione"). Un modulo può prendersi un'azione così:
//  document.addEventListener("hub:shortcut",function(e){if(e.detail.azione==="spesa"){e.preventDefault();…}})
// Altrimenti vale il comportamento predefinito qui sotto.
(function(){
 var p=new URLSearchParams(location.search),az=p.get("azione")||(["c_titolo","c_testo","c_url"].some(function(k){return p.has(k)})?"condividi":"");if(!az)return;
 history.replaceState(null,"",location.pathname); // ricaricando la pagina l'azione non si ripete
 function sec(id){var i=segs.findIndex(function(s){return s.id===id});if(window.Disc)Disc.choose(i);openSec(segs[i])}
 var DO={
  detta:function(){
   $("chat").open=true;$("chat").scrollIntoView({block:"center"});
   if(window.Diario&&!Diario.isDict())Diario.toggleDict();
   var mic=$("dmic");if(mic)mic.click();else $("cin").focus();
   if(window.BotoSay)BotoSay((mic?"Ti ascolto: parla pure.":"Scrivi pure.")+" Finisce tutto nel diario, finché non dici «fine».")},
  spesa:function(){sec("fin")},
  turni:function(){store("tars-tab","ag");agOpen()},
  umore:function(){sec("abit")},
  condividi:function(){
   var u=p.get("c_url")||"",t=[p.get("c_titolo"),p.get("c_testo"),u].filter(function(x,i,a){return x&&a.indexOf(x)===i&&!a.some(function(y,j){return j!==i&&y&&y!==x&&y.indexOf(x)>=0})}).join("\n");
   var yt=t.match(/https?:\/\/(?:\w+\.)?(?:youtube\.com|youtu\.be)\/\S+/);
   if(yt){sec("musica");$("muadd").value=yt[0];$("mumsg").textContent="Link ricevuto: premi «Aggiungi» per salvarlo nella libreria.";return}
   Diario.open();$("dtxt").value=t;$("dmsg").textContent="Testo ricevuto: controllalo e premi «Salva»."}};
 document.addEventListener("DOMContentLoaded",function(){
  var ev=new CustomEvent("hub:shortcut",{cancelable:true,detail:{azione:az,params:p}});
  if(document.dispatchEvent(ev)&&Object.prototype.hasOwnProperty.call(DO,az))DO[az]()});
})();
