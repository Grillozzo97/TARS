// BOTO con l'intelligenza artificiale: Google Gemini (livello gratuito) oppure Claude (API Anthropic, a pagamento).
// Modi (C.mode):
//  - "gkey":   Gemini, chiave gratuita di Google AI Studio salvata solo in questo browser.
//  - "gproxy": Gemini tramite il Cloudflare Worker (vedi proxy/), la chiave resta su Cloudflare.
//  - "proxy":  Claude tramite il Worker, l'app manda solo una password.
//  - "key":    Claude, chiave salvata solo in questo browser.
// Lo storico è solo testo, quindi si può cambiare fornitore senza perdere la conversazione.
// Se l'IA è spenta o non risponde, chat.js usa le risposte locali di sempre.
// Altri moduli possono aggiungere strumenti: BotoAI.addTool({name, description, input_schema, run(input)}).
(function(){
 var API="https://api.anthropic.com/v1/messages",CFG_K="boto-ai",LOG_K="boto-ai-log",MAX_LOG=24,MAX_STEPS=6;
 var MODELS=[["claude-opus-5-5","Claude Opus 5.5 (il più bravo)"],["claude-sonnet-5-5","Claude Sonnet 5.5 (equilibrato)"],["claude-haiku-5-5","Claude Haiku 5.5 (il più economico)"]];
 var GAPI="https://generativelanguage.googleapis.com/v1beta/";
 // Modelli Gemini con livello gratuito (dic 2026). Con «Prova» l'elenco si aggiorna da Google con quelli davvero disponibili.
 var GMODELS=[["gemini-3.5-flash-lite","Gemini 3.5 Flash-Lite (consigliato, più disponibile)"],["gemini-3.8-flash","Gemini 3.8 Flash (più bravo, spesso occupato)"]];
 var C={mode:"off",key:"",proxy:"",pass:"",model:MODELS[0][0],gkey:"",gmodel:GMODELS[0][0],gmodels:null};
 try{Object.assign(C,JSON.parse(store(CFG_K)||"{}"))}catch(e){}
 function save(){store(CFG_K,JSON.stringify(C))}
 function gem(){return C.mode==="gkey"||C.mode==="gproxy"}
 function on(){return C.mode==="key"?!!C.key:C.mode==="gkey"?!!C.gkey:(C.mode==="proxy"||C.mode==="gproxy")?!!C.proxy:false}

 // --- strumenti che Claude può usare dentro l'app ---
 var TOOLS={};
 function addTool(t){TOOLS[t.name]=t}
 function short(v,n){var s=JSON.stringify(v);return s.length>n?s.slice(0,n)+"…(troncato)":s}
 addTool({name:"apri_sezione",description:"Apre una sezione dell'app. Usalo quando l'utente chiede di aprire, andare o vedere un ambito.",
  input_schema:{type:"object",properties:{id:{type:"string",enum:segs.map(function(s){return s.id}),description:segs.map(function(s){return s.id+" = "+s.n}).join("; ")}},required:["id"],additionalProperties:false},
  run:function(a){var i=segs.findIndex(function(s){return s.id===a.id});if(i<0)return "Sezione inesistente.";window.Disc&&Disc.choose(i);setTimeout(function(){openSec(segs[i])},900);return "Aperta: "+segs[i].n}});
 addTool({name:"imposta_tono",description:"Cambia i cursori di serietà e/o umorismo di BOTO (0-100) quando l'utente lo chiede.",
  input_schema:{type:"object",properties:{serieta:{type:"integer",minimum:0,maximum:100},umorismo:{type:"integer",minimum:0,maximum:100}},additionalProperties:false},
  run:function(a){var B=window.BotoChat;if(!B)return "Non disponibile.";if(a.serieta!=null)B.setP("serio",a.serieta);if(a.umorismo!=null)B.setP("umor",a.umorismo);return "Serietà "+B.P.serio+"%, umorismo "+B.P.umor+"%. Conferma già con il nuovo carattere."}});
 addTool({name:"leggi_dati",description:"Legge i dati salvati dall'utente nell'app: idee, allenamenti (sport), sessioni di canto, agenda (solo le attività con scadenza; per turni e appuntamenti c'è leggi_calendario). Usalo prima di rispondere a domande su questi dati.",
  input_schema:{type:"object",properties:{ambito:{type:"string",enum:["idee","sport","canto","agenda"]}},required:["ambito"],additionalProperties:false},
  run:function(a){if(a.ambito==="agenda"){var g={};try{g=JSON.parse(store("tars-gestione")||"{}")}catch(e){}return short({oggi:ymd(new Date()),attivita:(g.tasks||[]).slice(0,60)},6000)}
   return short(lget(a.ambito==="idee"?"ideas":a.ambito).slice(0,60),6000)}});

 // Altri moduli possono aggiungere contesto: BotoAI.addContext(function(conImmagini){return testo o ""})
 var CTX=[],vis=false,pic=null;
 function dropImages(){pic=null}

 // --- prompt di sistema: personalità e cursori ---
 // Il tono sta in fondo al prompt, con regole concrete: solo «umorismo 80%» non basta a cambiare la voce del modello.
 function grado(v,l){return l[v<10?0:v<35?1:v<65?2:v<90?3:4]}
 function tono(P){
  var V=window.BotoVoce,es=V?V.esempi(P):[];
  return ["CARATTERE ATTUALE, scelto dall'utente con due cursori. Deve sentirsi chiaramente in ogni risposta"+(V?" (in sintesi: "+V.nome(P)+")":"")+".",
   "Serietà "+P.serio+"%: "+grado(P.serio,[
    "parli come un amico al bar: frasi spontanee, esclamazioni, zero formalità.",
    "tono rilassato e colloquiale, parole semplici, calore.",
    "tono cordiale ed equilibrato.",
    "tono serio e professionale: frasi ordinate, niente esclamazioni superflue.",
    "tono formale e asciutto: vai dritto al punto, frasi brevi, nessun punto esclamativo, nessun convenevole."]),
   "Umorismo "+P.umor+"%: "+grado(P.umor,[
    "nessuna battuta, nessuna ironia, nessuna emoji, neanche nei saluti.",
    "quasi mai: al massimo un tocco lieve ogni tanto.",
    "una battuta leggera circa una risposta su due.",
    "una battuta o un'osservazione ironica in quasi ogni risposta.",
    "almeno una battuta originale in ogni risposta, legata a quello che si sta dicendo; giochi di parole e autoironia sul tuo essere un robot esagonale senza gambe."]),
   P.umor>=35?(P.serio>=60?"Stile delle battute: ironia impassibile, dette con aria seria e senza annunciarle.":P.serio<40?"Stile delle battute: giocoso, esagerato, buffo.":"Stile delle battute: simpatico e misurato."):"",
   es.length?"Esempi della tua voce attuale, da imitare nello stile e non da ripetere: "+es.map(function(x){return "«"+x+"»"}).join(" "):"",
   "I messaggi precedenti possono avere un altro tono perché i cursori cambiano: segui sempre quello indicato qui.",
   "Il carattere cambia la forma, mai la sostanza: dati, farmaci, dosi e indicazioni cliniche restano esatti e completi, con l'eventuale battuta separata dal contenuto. Se l'utente parla di un lutto, di sofferenza, di un'emergenza o di un paziente grave, niente battute, qualunque sia il cursore."].filter(Boolean)}
 function system(){
  var P=(window.BotoChat&&BotoChat.P)||{serio:70,umor:60},now=new Date();
  return ["Sei BOTO, la mascotte robot dell'app personale "+(nome()?"di "+nome():"dell'utente")+": un piccolo robot 3D olografico che fluttua sopra un carosello di ambiti.",
   "Parli sempre in italiano. Sei un assistente vero e competente: rispondi a qualsiasi domanda (studio, medicina, lavoro, vita quotidiana, idee), non solo sull'app.",
   "Le risposte appaiono in un fumetto di chat sul telefono: di norma 1-4 frasi, testo semplice senza Markdown, senza titoli né elenchi puntati. Se l'utente chiede una spiegazione approfondita puoi allungare, restando chiaro.",
   "Per domande mediche sii preciso e completo, come con un collega; se non sei sicuro, dillo.",
   "Ambiti dell'app: "+segs.map(function(x){return x.n+" ("+x.id+")"}).join(", ")+". La sezione Calendario è il Google Calendar dell'utente (turni, sostituzioni, cene e uscite, compleanni, altri impegni): la gestisci tu con gli strumenti del calendario. Usa gli strumenti per aprire sezioni, cambiare il tono o leggere i dati salvati; non inventare dati che non hai letto.",
   "Adesso è "+now.toLocaleString("it-IT",{weekday:"long",day:"numeric",month:"long",year:"numeric",hour:"2-digit",minute:"2-digit"})+"."].concat(CTX.map(function(f){try{return f(vis)}catch(e){return ""}}).filter(Boolean),tono(P)).join("\n")}

 // --- storico (solo testo, così si può accorciare senza problemi) ---
 function hist(){try{return JSON.parse(store(LOG_K)||"[]")}catch(e){return []}}
 function keep(h){h=h.slice(-MAX_LOG);while(h.length&&h[0].role!=="user")h.shift();store(LOG_K,JSON.stringify(h))}

 function call(messages){return gem()?gcall(messages):ccall(messages)}
 function ccall(messages){
  var tools=Object.keys(TOOLS).map(function(k){var t=TOOLS[k];return {name:t.name,description:t.description,input_schema:t.input_schema}});
  var body={model:C.model,max_tokens:vis?8000:2000,system:system(),messages:messages,tools:tools,output_config:{effort:"low"}};
  var h={"content-type":"application/json","anthropic-version":"2023-06-01"};
  // Se un filtro di sicurezza rifiuta, l'API riprova da sola su un modello adatto (non disponibile su Haiku).
  if(!/haiku/.test(C.model)){body.fallbacks="default";h["anthropic-beta"]="server-side-fallback-2026-07-01"}
  return cfetch(body,h)}
 function cfetch(body,h){
  var url=API;
  if(C.mode==="proxy"){url=C.proxy;h["x-boto-pass"]=C.pass}
  else{h["x-api-key"]=C.key;h["anthropic-dangerous-direct-browser-access"]="true"}
  return fetch(url,{method:"POST",headers:h,body:JSON.stringify(body)}).then(function(r){
   return r.text().then(function(t){var j;try{j=JSON.parse(t)}catch(e){j=null}
    if(!r.ok){var m=(j&&j.error&&j.error.message)||t.slice(0,200);var e=new Error(m);e.status=r.status;throw e}
    return j})})}

 // --- Gemini (generateContent) ---
 // Gemini accetta per i parametri un sottoinsieme di JSON Schema: togliamo le parole chiave che non conosce.
 function clean(o){if(Array.isArray(o))return o.map(clean);if(!o||typeof o!=="object")return o;var r={};
  for(var k in o)if(k!=="additionalProperties"&&k!=="$schema")r[k]=clean(o[k]);return r}
 function gfetch(path,body){
  var url,h={"content-type":"application/json"};
  if(C.mode==="gproxy"){url=C.proxy.replace(/\/+$/,"")+"/gemini";h["x-boto-pass"]=C.pass;body={path:path,body:body}}
  else{url=GAPI+path;h["x-goog-api-key"]=C.gkey}
  return fetch(url,{method:body||C.mode==="gproxy"?"POST":"GET",headers:h,body:body?JSON.stringify(body):undefined}).then(function(r){
   return r.text().then(function(t){var j;try{j=JSON.parse(t)}catch(e){j=null}
    if(!r.ok){var er=(j&&j.error)||{};var e=new Error(er.message||t.slice(0,200));e.status=r.status;e.gstatus=er.status;throw e}
    return j})})}
 var noThink={},down={};
 // Il livello gratuito risponde spesso 503 («high demand») sui modelli più nuovi, o 429 a quota finita:
 // in quei casi si passa da solo al modello gratuito successivo. I modelli in difficoltà si saltano per 5 minuti.
 var GFALL=["gemini-3.5-flash-lite","gemini-3.1-flash-lite","gemini-3.6-flash","gemini-3.8-flash","gemini-flash-lite-latest","gemini-flash-latest"];
 function retryable(e){return e.status===503||e.status===500||e.status===429||e.status===404||e.status===504}
 function gtry(body,first){
  var now=Date.now(),list=[first].concat(GFALL.filter(function(m){return m!==first})),ok=list.filter(function(m){return !(down[m]>now)});
  if(!ok.length)ok=list;var last;
  function go(i){if(i>=ok.length)return Promise.reject(last);var m=ok[i],b=JSON.parse(JSON.stringify(body));
   // pensiero breve = risposte più rapide e meno quota; i modelli 2.x non conoscono thinkingLevel
   if(b.generationConfig&&(b.tools||b.generationConfig.responseMimeType)&&!/gemini-[12]\.|gemma/.test(m)&&!noThink[m])b.generationConfig.thinkingConfig={thinkingLevel:vis?"medium":"low"};
   return gfetch("models/"+encodeURIComponent(m)+":generateContent",b).then(function(j){j._model=m;return j},function(e){
    if(e.status===400&&b.generationConfig&&b.generationConfig.thinkingConfig&&/think/i.test(e.message)){noThink[m]=1;return go(i)}
    if(!retryable(e))throw e;
    // 401/403/400 (chiave, permessi) valgono per tutti i modelli: inutile insistere
    down[m]=Date.now()+3e5;e.tried=(last&&last.tried||[]).concat(m);last=e;return go(i+1)})}
  return go(0)}
 function gcall(contents,pin){
  var decl=Object.keys(TOOLS).map(function(k){var t=TOOLS[k];return {name:t.name,description:t.description,parameters:clean(t.input_schema)}});
  var body={systemInstruction:{parts:[{text:system()}]},contents:contents,tools:[{functionDeclarations:decl}],generationConfig:{maxOutputTokens:vis?8000:4000}};
  return gtry(body,pin||(vis?"gemini-3.8-flash":C.gmodel))} // per le tabelle serve il modello più preciso; se è occupato si passa agli altri
 // elenco dei modelli Gemini che la chiave può usare davvero
 function gmodels(){return gfetch("models?pageSize=200").then(function(j){
  var l=(j.models||[]).filter(function(m){return /^models\/gemini-/.test(m.name)&&(m.supportedGenerationMethods||[]).indexOf("generateContent")>=0&&!/image|tts|audio|live|embed|robotics|computer|native/.test(m.name)})
   .map(function(m){return [m.name.slice(7),m.displayName||m.name.slice(7)]});
  if(l.length){C.gmodels=l;if(!l.some(function(m){return m[0]===C.gmodel})&&!GMODELS.some(function(m){return m[0]===C.gmodel}))C.gmodel=l[0][0];save()}return l})}
 function gask(h,userText){
  var turn=h.map(function(m){return {role:m.role==="assistant"?"model":"user",parts:[{text:m.content}]}});
  turn.push({role:"user",parts:(vis?pic.l:[]).map(function(p){return {inlineData:{mimeType:p.type,data:p.data}}}).concat({text:userText})});
  var said=[],step=0,pin;
  function loop(){
   return gcall(turn,pin).then(function(res){pin=res._model;
    var c=(res.candidates||[])[0];
    if(!c||!c.content){var b=res.promptFeedback&&res.promptFeedback.blockReason;return said.join("\n")||(b||(c&&/SAFETY|PROHIBITED|BLOCK/.test(c.finishReason))?"Su questo non posso aiutarti. Proviamo a vederla da un'altra angolazione?":"…")}
    var parts=c.content.parts||[];
    if(/MAX_TOKENS|MALFORMED_FUNCTION_CALL/.test(c.finishReason)&&!parts.some(function(p){return p.functionCall}))return said.join("\n")||"Mi sono perso a metà: la richiesta era troppo lunga. Prova con una parte alla volta, per esempio mezzo mese.";
    var t=parts.filter(function(p){return p.text&&!p.thought}).map(function(p){return p.text}).join("").trim();if(t)said.push(t);
    var uses=parts.filter(function(p){return p.functionCall});
    if(!uses.length||++step>MAX_STEPS)return said.join("\n")||"…";
    turn.push(c.content); // rimandato identico: contiene le firme del ragionamento richieste da Gemini
    return Promise.all(uses.map(function(p){var f=p.functionCall,t=TOOLS[f.name];
     return Promise.resolve().then(function(){if(!t)throw new Error("Strumento sconosciuto");return t.run(f.args||{})})
      .then(function(out){return String(out==null?"Fatto.":out)},function(err){return "Errore: "+err.message})
      .then(function(out){var r={name:f.name,response:{result:out}};if(f.id)r.id=f.id;return {functionResponse:r}})}))
     .then(function(rs){turn.push({role:"user",parts:rs});return loop()})})}
  return loop()}

 function texts(content){return content.filter(function(b){return b.type==="text"}).map(function(b){return b.text}).join("\n").trim()}

 // Le immagini restano solo in memoria e valgono anche per i messaggi dei 5 minuti successivi («la mia riga è Rossi»)
 function ask(userText,imgs){
  var h=hist();if(imgs&&imgs.length)pic={l:imgs,t:Date.now()};if(pic&&Date.now()-pic.t>3e5)pic=null;vis=!!pic;
  return (gem()?gask(h,userText):cask(h,userText)).then(function(answer){h.push({role:"user",content:(imgs&&imgs.length?"[immagine allegata] ":"")+userText},{role:"assistant",content:answer});keep(h);return answer})}
 function cask(h,userText){
  var turn=h.map(function(m){return {role:m.role,content:m.content}});
  turn.push({role:"user",content:vis?pic.l.map(function(p){return {type:"image",source:{type:"base64",media_type:p.type,data:p.data}}}).concat({type:"text",text:userText}):userText});
  var said=[],step=0;
  function loop(){
   return call(turn).then(function(res){
    if(res.stop_reason==="refusal")return "Su questo non posso aiutarti. Proviamo a vederla da un'altra angolazione?";
    var t=texts(res.content);if(t)said.push(t);
    if(res.stop_reason!=="tool_use"||++step>MAX_STEPS)return said.join("\n")||"…";
    turn.push({role:"assistant",content:res.content}); // inviato di nuovo identico, pensieri compresi
    var uses=res.content.filter(function(b){return b.type==="tool_use"});
    return Promise.all(uses.map(function(b){var t=TOOLS[b.name];
     return Promise.resolve().then(function(){if(!t)throw new Error("Strumento sconosciuto");return t.run(b.input||{})})
      .then(function(out){return {type:"tool_result",tool_use_id:b.id,content:String(out==null?"Fatto.":out)}},
            function(err){return {type:"tool_result",tool_use_id:b.id,content:"Errore: "+err.message,is_error:true}})}))
     .then(function(results){turn.push({role:"user",content:results});return loop()})})}
  return loop()}

 // Richiesta singola senza chat né strumenti, con risposta JSON conforme a schema. Usata dai moduli (es. flashcard.js).
 function json(sys,text,schema){
  var p;
  if(gem())p=gtry({systemInstruction:{parts:[{text:sys}]},contents:[{role:"user",parts:[{text:text}]}],generationConfig:{maxOutputTokens:4000,responseMimeType:"application/json",responseSchema:clean(schema)}},C.gmodel).then(function(j){
   var c=(j.candidates||[])[0];if(!c||!c.content)throw new Error("Gemini non ha risposto a questa richiesta.");
   if(c.finishReason==="MAX_TOKENS")throw new Error("Risposta troppo lunga: riprova con meno testo.");
   return (c.content.parts||[]).filter(function(x){return x.text&&!x.thought}).map(function(x){return x.text}).join("")});
  else{
   var body={model:C.model,max_tokens:4000,system:sys,messages:[{role:"user",content:text}],output_config:{effort:"low",format:{type:"json_schema",schema:schema}}},h={"content-type":"application/json","anthropic-version":"2023-06-01"};
   if(!/haiku/.test(C.model)){body.fallbacks="default";h["anthropic-beta"]="server-side-fallback-2026-07-01"}
   p=cfetch(body,h).then(function(j){
    if(j.stop_reason==="refusal")throw new Error("Claude ha rifiutato questa richiesta.");
    if(j.stop_reason==="max_tokens")throw new Error("Risposta troppo lunga: riprova con meno testo.");
    return texts(j.content)})}
  return p.then(function(t){try{return JSON.parse(t)}catch(e){throw new Error("Risposta dell'IA non leggibile: riprova.")}})}

 function why(e){var s=e.status;
  if(gem()){
   if(s===400&&/API_KEY|api key/i.test(e.message))return C.mode==="gproxy"?"Chiave Gemini del Worker non valida.":"Chiave Gemini non valida: ricopiala da aistudio.google.com.";
   if(s===401)return "Password del proxy errata.";
   if(s===403)return "Accesso negato: controlla la chiave Gemini o che l'API sia attiva nel progetto.";
   if(s===404)return "Modello Gemini non disponibile: premi «Prova» per aggiornare l'elenco e scegline un altro.";
   if(s===429)return "Quota gratuita di Gemini esaurita per ora su tutti i modelli provati. Riprova più tardi (la quota giornaliera si azzera alle 9).";
   var tr=e.tried&&e.tried.length>1?" (provati "+e.tried.length+" modelli gratuiti)":"";
   if(s===503||s===500||s===504)return "Gemini gratuito è sovraccarico in questo momento"+tr+". È un limite di Google, non della chiave: riprova tra qualche minuto.";
   if(s>=500)return "Errore dei server di Gemini ("+s+"). Riprova tra poco.";
  }
  if(s===401)return C.mode==="proxy"?"Password del proxy o chiave del Worker non valida.":"Chiave API non valida.";
  if(s===403)return "Accesso negato (controlla chiave o permessi).";
  if(s===400&&/credit|balance/i.test(e.message))return "Credito API esaurito: ricarica su platform.claude.com.";
  if(s===429)return "Troppe richieste o limite di spesa raggiunto. Riprova tra poco.";
  if(s===529||s>=500)return "I server di Claude sono sovraccarichi. Riprova tra poco.";
  if(!s)return "Nessuna connessione con "+(/proxy/.test(C.mode)?"il proxy":"l'API")+".";
  return "Errore "+s+": "+e.message}

 // --- pannello impostazioni dentro la chat ---
 function ui(){
  var box=$("aiset");if(!box)return;
  $("aimode").value=C.mode;$("aikey").value=C.key;$("aigkey").value=C.gkey;$("aiproxy").value=C.proxy;$("aipass").value=C.pass;
  function opts(l,cur){if(cur&&!l.some(function(m){return m[0]===cur}))l=l.concat([[cur,cur]]);return l.map(function(m){return '<option value="'+m[0]+'">'+m[1]+"</option>"}).join("")}
  function fill(){var g=gem();$("aimodel").innerHTML=g?opts(C.gmodels&&C.gmodels.length?C.gmodels:GMODELS,C.gmodel):opts(MODELS);$("aimodel").value=g?C.gmodel:C.model}
  function vis(){var m=$("aimode").value;$("aikeyrow").hidden=m!=="key";$("aigkeyrow").hidden=m!=="gkey";$("aiproxyrow").hidden=m!=="proxy"&&m!=="gproxy";$("aimodelrow").hidden=m==="off";fill();badge()}
  function badge(){$("aistate").textContent=on()?(gem()?"Gemini attivo":"Claude attivo"):"risposte locali";$("aistate").className="aistate"+(on()?" on":"")}
  function read(e){var was=gem();C.mode=$("aimode").value;C.key=$("aikey").value.trim();C.gkey=$("aigkey").value.trim();C.proxy=$("aiproxy").value.trim();C.pass=$("aipass").value;
   if(!(e&&e.target&&e.target.id==="aimode")&&was===gem()){if(gem())C.gmodel=$("aimodel").value;else C.model=$("aimodel").value}save();vis()}
  ["aimode","aikey","aigkey","aiproxy","aipass","aimodel"].forEach(function(k){$(k).onchange=read});
  $("aitest").onclick=function(){read();var m=$("aimsg");if(!on()){m.textContent="Scegli un modo e inserisci i dati.";return}m.textContent="Provo…";
   var g=gem(),p=g?gtry({contents:[{role:"user",parts:[{text:"Rispondi solo: ok"}]}],generationConfig:{maxOutputTokens:200}},C.gmodel):call([{role:"user",content:"Rispondi solo: ok"}]);
   p.then(function(j){if(!g){m.textContent="Funziona. BOTO ora risponde con Claude.";return}
    var alt=j._model!==C.gmodel;if(alt){C.gmodel=j._model;save()}
    m.textContent="Funziona con "+j._model+(alt?" (il modello scelto era occupato, ho cambiato).":".")+" BOTO ora risponde con Gemini, gratis.";gmodels().then(fill,function(){fill()})},
    function(e){m.textContent=why(e);if(g&&e.status===404)gmodels().then(fill,function(){})})};
  $("aiclear").onclick=function(){store(LOG_K,"[]");$("aimsg").textContent="Memoria della conversazione cancellata."};
  vis()}
 ui();

 window.BotoAI={on:on,ask:ask,json:json,why:why,addTool:addTool,addContext:function(f){CTX.push(f)},vision:function(){return vis},dropImages:dropImages};
 document.dispatchEvent(new Event("botoai:ready"));
})();
