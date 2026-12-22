// Porta d'ingresso del videogioco: il clic su BOTO fa uscire la home verso
// sinistra e carica il motore solo in quel momento. All'uscita fa l'inverso.
(function(){
 var hit=$("bothit"),root=document.documentElement,mod=null,box=null,riprendi=false,base=document.currentScript.src;
 var G=window.BotoGioco={aperto:false,coperto:false};
 function carica(){return mod||(mod=import(new URL("motore.js",base).href).catch(function(e){mod=null;throw e}))}
 hit.addEventListener("pointerenter",function(){carica().catch(function(){})});
 // ogni blocco (e ogni scheda) parte con un piccolo ritardo rispetto al precedente
 function pezzi(){return [].slice.call(document.querySelectorAll(".top,#title,#sub,#home>:not(.stage):not(.carw),#car .card,#cdots,#musica.mini,#acpill"))}
 function ritardi(){var W=innerWidth;pezzi().forEach(function(e){var r=e.getBoundingClientRect();e.style.setProperty("--rit",Math.round(Math.max(0,Math.min(1,(r.left+r.width/2)/W))*260+Math.max(0,Math.min(1,r.top/innerHeight))*160)+"ms")})}
 function chiudiHome(){
  if(document.activeElement)document.activeElement.blur();
  // la musica della home si ferma e riprende all'uscita
  riprendi=M.on;if(M.on)mstop();if(!aud.paused)aud.pause();if($("musica").classList.contains("mini"))$("mux").click();
  ritardi();root.classList.add("gioco-via","gioco-boto")}
 hit.onclick=function(){
  if(G.aperto)return;G.aperto=true;seq([[523,0,.08],[784,.07,.1],[1047,.14,.16]]);if(window.Mascot)Mascot.face("wow",900);
  carica().then(function(m){
   chiudiHome();
   box=document.createElement("div");box.id="gioco";box.setAttribute("role","application");box.setAttribute("aria-label","Videogioco di BOTO");document.body.appendChild(box);
   var main=document.querySelector("main");
   G.motore=m.avvia(box,{colori:cols(),stage:$("stage"),
    coperto:function(){G.coperto=true;main.inert=true;root.classList.add("gioco-su")},
    // il motore chiama "torna" quando BOTO comincia a rientrare e "fine" quando è al suo posto
    torna:function(){G.coperto=false;root.classList.remove("gioco-su");void main.offsetWidth;root.classList.remove("gioco-via")},
    fine:function(){main.inert=false;root.classList.remove("gioco-boto");box.remove();box=null;G.aperto=false;G.motore=null;hit.focus({preventScroll:true});if(window.Mascot)Mascot.face("happy",1200);if(riprendi)mstart()}})
  }).catch(function(e){console.error(e);G.aperto=false;G.coperto=false;root.classList.remove("gioco-via","gioco-su","gioco-boto");document.querySelector("main").inert=false;if(box){box.remove();box=null}
   if(window.BotoSay)BotoSay("Il videogioco non si è caricato. Riprova quando c'è rete: dopo la prima volta funziona anche senza.")})};
})();
