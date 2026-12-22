// File leggibili nel Google Drive dell'utente (Foglio delle spese, diario…), con il solo permesso "drive.file":
// BOTO vede e modifica soltanto i file che ha creato lui, non il resto del Drive.
// Va caricato dopo google.js. Ogni modulo segna il proprio file con un'etichetta (appProperties.boto) e lo ritrova da ogni dispositivo.
window.GDrive=(function(){
 var SCOPE="https://www.googleapis.com/auth/drive.file",dir=null;
 // url completo, oppure percorso di www.googleapis.com; o = {method, json} o {method, headers, body}. Restituisce il JSON.
 function call(u,o){o=o||{};if(!/^https:/.test(u))u="https://www.googleapis.com/"+u;
  return GAuth.get([SCOPE]).then(function(tk){
   var h=Object.assign({Authorization:"Bearer "+tk},o.json?{"Content-Type":"application/json"}:{},o.headers||{});
   return fetch(u,{method:o.method||(o.json?"POST":"GET"),headers:h,body:o.json?JSON.stringify(o.json):o.body,cache:"no-store"}).catch(function(){throw Object.assign(new Error("Nessuna connessione: riprovo più tardi."),{net:1})})
  }).then(function(r){return r.text().then(function(t){var j=null;try{j=t?JSON.parse(t):{}}catch(e){}
   if(r.ok)return j===null?t:j;
   var m=j&&j.error&&j.error.message||"HTTP "+r.status,e=Object.assign(new Error(m),{status:r.status});
   if(r.status===401){GAuth.forget();e.tap=1;e.message="Accesso a Google scaduto: tocca «Aggiorna»."}
   // servizio Google spento nel progetto: e.api è la pagina dove si accende con un tocco
   else if(r.status===403&&/has not been used|is disabled/i.test(m)){var s=u.match(/^https:\/\/(\w+)\.googleapis/)[1],n={www:"drive",sheets:"sheets",docs:"docs"}[s]||s;
    e.api="https://console.cloud.google.com/apis/library/"+n+".googleapis.com?project="+GAuth.cid().split("-")[0];e.message="Va acceso un servizio di Google, una volta sola."}
   throw e})})}
 function q(o){return new URLSearchParams(o)}
 // primo file con quell'etichetta, non nel cestino; null se non c'è
 function find(tag){return call("drive/v3/files?"+q({q:"appProperties has { key='boto' and value='"+tag+"' } and trashed=false",orderBy:"createdTime",fields:"files(id,name,webViewLink,appProperties)"})).then(function(r){return r.files[0]||null})}
 // cartella «BOTO» nel Drive, creata alla prima richiesta
 function folder(){return dir=dir||find("cartella").then(function(f){return f||call("drive/v3/files?fields=id",{json:{name:"BOTO",mimeType:"application/vnd.google-apps.folder",appProperties:{boto:"cartella"}}})}).then(function(f){return f.id}).catch(function(e){dir=null;throw e})}
 // Crea o aggiorna il file con quell'etichetta: contenuto HTML → Documento Google (as:"doc"), CSV → Foglio (as:"sheet", mime:"text/csv").
 // Ogni salvataggio sostituisce tutto il contenuto. Restituisce {id, webViewLink}.
 var AS={doc:"application/vnd.google-apps.document",sheet:"application/vnd.google-apps.spreadsheet"};
 function save(tag,name,data,o){o=o||{};var mime=(o.mime||"text/html")+"; charset=UTF-8",F="&fields=id,webViewLink";
  function create(){return folder().then(function(p){var s="boto"+Math.random().toString(36).slice(2);
   return call("upload/drive/v3/files?uploadType=multipart"+F,{method:"POST",headers:{"Content-Type":"multipart/related; boundary="+s},
    body:"--"+s+"\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n"+JSON.stringify({name:name,parents:[p],mimeType:AS[o.as],appProperties:{boto:tag}})+"\r\n--"+s+"\r\nContent-Type: "+mime+"\r\n\r\n"+data+"\r\n--"+s+"--"})})}
  function put(id){return call("upload/drive/v3/files/"+id+"?uploadType=media"+F,{method:"PATCH",headers:{"Content-Type":mime},body:data})}
  // find() salta i file nel cestino: se l'utente lo cestina, se ne crea uno nuovo
  return find(tag).then(function(f){return f?put(f.id):create()})}
 return {SCOPE:SCOPE,save:save,ready:function(){return GAuth.valid([SCOPE])},call:call,find:find,folder:folder,q:q}
})();
