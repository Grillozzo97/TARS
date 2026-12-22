// Impostazioni: un solo pulsante in alto per aspetto, suoni, account e backup.
// I controlli dell'aspetto e dei suoni sono in app.js, il backup in agenda.js, l'accesso in accesso.js, Google Calendar in calendario.js.
window.Impostazioni=(function(){
 function tab(t){document.querySelectorAll("#imp [data-itab]").forEach(function(b){var on=b.dataset.itab===t;b.setAttribute("aria-selected",on);$("tab-"+b.dataset.itab).hidden=!on});$("bkmsg").textContent="";if(t==="bk")Cal.show()}
 function open(t){openSec({id:"imp",on:1});tab(t||"as")}
 document.querySelectorAll("#imp [data-itab]").forEach(function(b){b.onclick=function(){tab(b.dataset.itab)}});
 $("ibtn").onclick=function(){if($("imp").hidden){seq([[523,0,.1]]);open()}else{seq([[330,0,.1]]);goHome()}};
 // «apri impostazioni», «cambia colori», «fai un backup»
 (window.BotoCmd=window.BotoCmd||[]).push(function(t){
  var m=t.trim().match(/^(?:boto[ ,]+)?(?:apri|mostra(?:mi)?|vai (?:a|alle|ai)|cambia|fai|portami (?:a|alle|ai))\s+(?:le |i |il |lo |l'|un )?(impostazioni|aspetto|colori|sfondo|suoni|backup|account)[.!?]*$/i);if(!m)return null;
  var b=/backup|account/i.test(m[1]);setTimeout(function(){open(b?"bk":"as")},700);return "Apro le impostazioni."});
 return {open:open}
})();
