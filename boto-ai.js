// BOTO con l'intelligenza artificiale di Claude (API Anthropic).
// Due modi per la chiave:
//  - "proxy": la chiave sta in un Cloudflare Worker (vedi proxy/), l'app manda solo una password. Consigliato.
//  - "key": la chiave è salvata solo in questo browser (localStorage) e la chiamata parte dal telefono.
// Se l'IA è spenta o non risponde, chat.js usa le risposte locali di sempre.
// Altri moduli possono aggiungere strumenti: BotoAI.addTool({name, description, input_schema, run(input)}).
(function(){
 var API="https://api.anthropic.com/v1/messages",CFG_K="boto-ai",LOG_K="boto-ai-log",MAX_LOG=24,MAX_STEPS=6;
 var MODELS=[["claude-opus-5-5","Claude Opus 5.5 (il più bravo)"],["claude-sonnet-5-5","Claude Sonnet 5.5 (equilibrato)"],["claude-haiku-5-5","Claude Haiku 5.5 (il più economico)"]];
 var C={mode:"off",key:"",proxy:"",pass:"",model:MODELS[0][0]};
 try{Object.assign(C,JSON.parse(store(CFG_K)||"{}"))}catch(e){}
 function save(){store(CFG_K,JSON.stringify(C))}
 function on(){return C.mode==="key"?!!C.key:C.mode==="proxy"?!!C.proxy:false}

 // --- strumenti che Claude può usare dentro l'app ---
 var TOOLS={};
 function addTool(t){TOOLS[t.name]=t}
 function short(v,n){var s=JSON.stringify(v);return s.length>n?s.slice(0,n)+"…(troncato)":s}
 addTool({name:"apri_sezione",description:"Apre una sezione dell'app sul disco. Usalo quando l'utente chiede di aprire, andare o vedere un ambito.",
  input_schema:{type:"object",properties:{id:{type:"string",enum:segs.map(function(s){return s.id}),description:segs.map(function(s){return s.id+" = "+s.n}).join("; ")}},required:["id"],additionalProperties:false},
  run:function(a){var i=segs.findIndex(function(s){return s.id===a.id});if(i<0)return "Sezione inesistente.";window.Disc&&Disc.choose(i);setTimeout(function(){openSec(segs[i])},900);return "Aperta: "+segs[i].n}});
 addTool({name:"imposta_tono",description:"Cambia i cursori di serietà e/o umorismo di BOTO (0-100) quando l'utente lo chiede.",
  input_schema:{type:"object",properties:{serieta:{type:"integer",minimum:0,maximum:100},umorismo:{type:"integer",minimum:0,maximum:100}},additionalProperties:false},
  run:function(a){var B=window.BotoChat;if(!B)return "Non disponibile.";if(a.serieta!=null)B.setP("serio",a.serieta);if(a.umorismo!=null)B.setP("umor",a.umorismo);return "Serietà "+B.P.serio+"%, umorismo "+B.P.umor+"%."}});
 addTool({name:"leggi_dati",description:"Legge i dati salvati dall'utente nell'app: idee, allenamenti (sport), sessioni di canto, agenda (attività ed eventi). Usalo prima di rispondere a domande su questi dati.",
  input_schema:{type:"object",properties:{ambito:{type:"string",enum:["idee","sport","canto","agenda"]}},required:["ambito"],additionalProperties:false},
  run:function(a){if(a.ambito==="agenda"){var g={};try{g=JSON.parse(store("tars-gestione")||"{}")}catch(e){}return short({oggi:new Date().toISOString().slice(0,10),attivita:(g.tasks||[]).slice(0,60),eventi:(g.events||[]).slice(-60)},6000)}
   return short(lget(a.ambito==="idee"?"ideas":a.ambito).slice(0,60),6000)}});

 // --- prompt di sistema: personalità e cursori ---
 function system(){
  var P=(window.BotoChat&&BotoChat.P)||{serio:70,umor:60},now=new Date();
  var s=P.serio,u=P.umor;
  var serio=s>=80?"molto serio, asciutto e preciso":s>=55?"serio ma cordiale":s>=30?"rilassato e colloquiale":"scanzonato, pochissimo formale";
  var umor=u>=80?"battute frequenti, ironia generosa (ma mai a scapito della risposta)":u>=50?"qualche battuta o tocco ironico quando ci sta":u>=20?"umorismo raro e leggero":"niente battute";
  return ["Sei BOTO, la mascotte robot dell'app personale di Andrea (un medico): un piccolo robot 3D olografico con anelli fluttuanti che vive sopra un disco di sei ambiti.",
   "Parli sempre in italiano. Sei un assistente vero e competente: rispondi a qualsiasi domanda (studio, medicina, lavoro, vita quotidiana, idee), non solo sull'app.",
   "Tono attuale, deciso da due cursori dell'utente: serietà "+s+"% ("+serio+"); umorismo "+u+"% ("+umor+").",
   "Le risposte appaiono in un fumetto di chat sul telefono: di norma 1-4 frasi, testo semplice senza Markdown, senza titoli né elenchi puntati. Se l'utente chiede una spiegazione approfondita puoi allungare, restando chiaro.",
   "Per domande mediche sii preciso e completo, come con un collega; se non sei sicuro, dillo.",
   "Ambiti dell'app: "+segs.map(function(x){return x.n+" ("+x.id+")"}).join(", ")+". C'è anche un'agenda con attività ed eventi. Usa gli strumenti per aprire sezioni, cambiare il tono o leggere i dati salvati; non inventare dati che non hai letto.",
   "Adesso è "+now.toLocaleString("it-IT",{weekday:"long",day:"numeric",month:"long",year:"numeric",hour:"2-digit",minute:"2-digit"})+"."].join("\n")}

 // --- storico (solo testo, così si può accorciare senza problemi) ---
 function hist(){try{return JSON.parse(store(LOG_K)||"[]")}catch(e){return []}}
 function keep(h){h=h.slice(-MAX_LOG);while(h.length&&h[0].role!=="user")h.shift();store(LOG_K,JSON.stringify(h))}

 function call(messages){
  var tools=Object.keys(TOOLS).map(function(k){var t=TOOLS[k];return {name:t.name,description:t.description,input_schema:t.input_schema}});
  var body={model:C.model,max_tokens:2000,system:system(),messages:messages,tools:tools,output_config:{effort:"low"}};
  var h={"content-type":"application/json","anthropic-version":"2023-06-01"};
  // Se un filtro di sicurezza rifiuta, l'API riprova da sola su un modello adatto (non disponibile su Haiku).
  if(!/haiku/.test(C.model)){body.fallbacks="default";h["anthropic-beta"]="server-side-fallback-2026-07-01"}
  var url=API;
  if(C.mode==="proxy"){url=C.proxy;h["x-boto-pass"]=C.pass}
  else{h["x-api-key"]=C.key;h["anthropic-dangerous-direct-browser-access"]="true"}
  return fetch(url,{method:"POST",headers:h,body:JSON.stringify(body)}).then(function(r){
   return r.text().then(function(t){var j;try{j=JSON.parse(t)}catch(e){j=null}
    if(!r.ok){var m=(j&&j.error&&j.error.message)||t.slice(0,200);var e=new Error(m);e.status=r.status;throw e}
    return j})})}

 function texts(content){return content.filter(function(b){return b.type==="text"}).map(function(b){return b.text}).join("\n").trim()}

 function ask(userText){
  var h=hist(),turn=h.map(function(m){return {role:m.role,content:m.content}});
  turn.push({role:"user",content:userText});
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
  return loop().then(function(answer){h.push({role:"user",content:userText},{role:"assistant",content:answer});keep(h);return answer})}

 function why(e){var s=e.status;
  if(s===401)return C.mode==="proxy"?"Password del proxy o chiave del Worker non valida.":"Chiave API non valida.";
  if(s===403)return "Accesso negato (controlla chiave o permessi).";
  if(s===400&&/credit|balance/i.test(e.message))return "Credito API esaurito: ricarica su platform.claude.com.";
  if(s===429)return "Troppe richieste o limite di spesa raggiunto. Riprova tra poco.";
  if(s===529||s>=500)return "I server di Claude sono sovraccarichi. Riprova tra poco.";
  if(!s)return "Nessuna connessione con "+(C.mode==="proxy"?"il proxy":"l'API")+".";
  return "Errore "+s+": "+e.message}

 // --- pannello impostazioni dentro la chat ---
 function ui(){
  var box=$("aiset");if(!box)return;
  $("aimode").value=C.mode;$("aikey").value=C.key;$("aiproxy").value=C.proxy;$("aipass").value=C.pass;
  $("aimodel").innerHTML=MODELS.map(function(m){return '<option value="'+m[0]+'">'+m[1]+"</option>"}).join("");$("aimodel").value=C.model;
  function vis(){var m=$("aimode").value;$("aikeyrow").hidden=m!=="key";$("aiproxyrow").hidden=m!=="proxy";$("aimodelrow").hidden=m==="off";badge()}
  function badge(){$("aistate").textContent=on()?"IA attiva":"risposte locali";$("aistate").className="aistate"+(on()?" on":"")}
  function read(){C.mode=$("aimode").value;C.key=$("aikey").value.trim();C.proxy=$("aiproxy").value.trim();C.pass=$("aipass").value;C.model=$("aimodel").value;save();vis()}
  ["aimode","aikey","aiproxy","aipass","aimodel"].forEach(function(k){$(k).onchange=read});
  $("aitest").onclick=function(){read();var m=$("aimsg");if(!on()){m.textContent="Scegli un modo e inserisci i dati.";return}m.textContent="Provo…";
   call([{role:"user",content:"Rispondi solo: ok"}]).then(function(){m.textContent="Funziona. BOTO ora risponde con Claude."},function(e){m.textContent=why(e)})};
  $("aiclear").onclick=function(){store(LOG_K,"[]");$("aimsg").textContent="Memoria della conversazione cancellata."};
  vis()}
 ui();

 window.BotoAI={on:on,ask:ask,why:why,addTool:addTool};
 document.dispatchEvent(new Event("botoai:ready"));
})();
