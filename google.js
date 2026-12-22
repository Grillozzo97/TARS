// Accesso unico a Google per tutta l'app: un solo ID client, inserito una volta, e un solo token.
// Ogni modulo chiede i permessi che gli servono: GAuth.get(["https://www.googleapis.com/auth/…"]).then(function(token){…}).
// - Il token dura un'ora, resta in questo browser e non entra nel backup (GAuth.tokenKey).
// - La finestra di Google si apre solo in risposta a un tocco, altrimenti il browser la blocca (errore con e.tap=1).
// - L'ID client non è un segreto: identifica l'app, i dati si vedono solo entrando con il proprio account.
window.GAuth=(function(){
 var DEF="196555394358-ktg3am5ubg64711llu033mf9q5fipmn3.apps.googleusercontent.com"; // ID client predefinito: se compilato, un dispositivo nuovo non deve incollarlo
 var K="tars-google",TK="tars-google-token",C={cid:"",mail:"",sc:[],later:0},tok=null,busy=null,want=[],gisP=null;
 try{Object.assign(C,JSON.parse(store(K)||"{}"))}catch(e){}
 try{tok=JSON.parse(store(TK)||"null")}catch(e){}
 if(!C.cid)try{C.cid=JSON.parse(store("musica")||"{}").cid||""}catch(e){} // chi l'aveva già messo in Musica
 if(!C.cid)C.cid=DEF;
 // Con l'ID predefinito i campi per inserirlo non servono: si nascondono e restano vuoti
 function own(){return C.cid===DEF?"":C.cid}
 if(DEF&&!own())["accid","calcid","mucid"].forEach(function(i){var e=$(i);e.hidden=true;document.querySelector('label[for="'+i+'"]').hidden=true});
 function save(){store(K,JSON.stringify(C))}
 function fail(t,tap){var e=new Error(t);if(tap)e.tap=1;return e}
 function ok(id){return /^[\w-]+\.apps\.googleusercontent\.com$/.test(id)}
 function has(s){return !!tok&&s.every(function(x){return tok.sc.indexOf(x)>=0})}
 function valid(s){return !!tok&&tok.exp>Date.now()&&has(s||[])}
 function gis(){if(window.google&&google.accounts&&google.accounts.oauth2)return Promise.resolve();
  return gisP=gisP||new Promise(function(y,n){var s=document.createElement("script");s.src="https://accounts.google.com/gsi/client";s.onload=y;s.onerror=function(){gisP=null;s.remove();n(fail("Non riesco a raggiungere Google."))};document.head.appendChild(s)})}
 // need = permessi indispensabili; extra = chiesti insieme, ma l'utente può negarli
 function get(need,extra){
  if(valid(need)&&!(extra||[]).some(function(x){return tok.sc.indexOf(x)<0}))return Promise.resolve(tok.t);
  if(busy){var all=need.every(function(x){return want.indexOf(x)>=0});return all?busy.then(function(){return get(need)}):busy.catch(function(){}).then(function(){return get(need,extra)})}
  if(!ok(C.cid))return Promise.reject(fail("Manca l'ID client di Google: inseriscilo in Impostazioni → Account e dati."));
  if(navigator.userActivation&&!navigator.userActivation.isActive)return Promise.reject(fail("Tocca «Sincronizza» per rinnovare l'accesso a Google.",1));
  want=need.concat(extra||[],C.sc).filter(function(x,i,a){return a.indexOf(x)===i});
  var back;
  busy=gis().then(function(){return new Promise(function(y,n){
   // Se la finestra di Google resta aperta su un errore, Google non avvisa: al ritorno su BOTO si può riprovare subito
   back=function(){if(!document.hidden)setTimeout(function(){n(Object.assign(fail("Accesso a Google non completato: riprova.",1),{stop:1}))},4000)};
   setTimeout(function(){if(back){window.addEventListener("focus",back);document.addEventListener("visibilitychange",back)}},500);
   setTimeout(function(){n(fail("Google non ha risposto: riprova.",1))},12e4);
   google.accounts.oauth2.initTokenClient({client_id:C.cid,scope:want.join(" "),prompt:"",login_hint:C.mail||undefined,
    callback:function(r){if(r.error)return n(fail("Accesso a Google non riuscito: "+r.error));
     var sc=(r.scope||"").split(" ");tok={t:r.access_token,exp:Date.now()+(r.expires_in-60)*1000,sc:sc};store(TK,JSON.stringify(tok));
     C.sc=want.filter(function(x){return sc.indexOf(x)>=0});save();
     if(!has(need))return n(fail("Mancano dei permessi: riprova e lascia spuntate tutte le caselle.",1));y(tok.t)},
    error_callback:function(e){n(Object.assign(fail(e.type==="popup_failed_to_open"?"Il browser ha bloccato la finestra di Google: riprova con un tocco.":e.type==="popup_closed"?"Finestra di Google chiusa prima della fine.":"Accesso a Google non riuscito.",1),{stop:e.type==="popup_closed"}))}}).requestAccessToken()})});
  var d=function(){busy=null;window.removeEventListener("focus",back);document.removeEventListener("visibilitychange",back);back=null};busy.then(d,d);return busy}
 function forget(){tok=null;try{localStorage.removeItem(TK)}catch(e){}}
 if(ok(C.cid)&&C.sc.length)gis().catch(function(){}); // pronto in anticipo: il tocco non deve aspettare lo script
 return {get:get,warm:function(){gis().catch(function(){})},valid:valid,forget:forget,tokenKey:TK,okId:ok,busy:function(){return !!busy},
  own:own,cid:function(v){if(v!=null)v=v||DEF;if(v!=null&&v!==C.cid){C.cid=v;C.sc=[];C.mail="";forget();save()}return C.cid},
  mail:function(v){if(v!=null){C.mail=v;save()}return C.mail},
  later:function(v){if(v!=null){C.later=v;save()}return C.later},
  revoke:function(){if(tok&&window.google&&google.accounts)try{google.accounts.oauth2.revoke(tok.t,function(){})}catch(e){}forget();C.sc=[];C.mail="";save()}}
})();
