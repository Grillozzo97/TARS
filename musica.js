// Sezione Musica: player YouTube ufficiale (IFrame API) con libreria personale.
// Libreria in localStorage "musica": {lib:[{k,id,n,ids?,acc?}],cid}
//  k="v" video singolo, k="p" playlist pubblica/non in elenco (per ID), k="a" playlist importata dall'account (lista di ID video).
// L'account si collega con Google Identity Services (token OAuth solo in memoria, scope youtube.readonly).
(function(){
 var $=function(i){return document.getElementById(i)},sec=$("musica"),K="musica",S,P=null,ready=false,pend=null,tok=null,tokExp=0,shuf=false,loop=false;
 try{S=JSON.parse(localStorage.getItem(K)||"null")}catch(e){}
 S=S||{lib:[],cid:""};S.lib=S.lib||[];
 function save(){try{localStorage.setItem(K,JSON.stringify(S))}catch(e){msg("Spazio locale pieno: libreria non salvata.")}}
 function msg(t){$("mumsg").textContent=t||""}
 function amsg(t){$("muamsg").textContent=t||""}

 // --- Link e ID ---
 function parse(s){s=(s||"").trim();if(!s)return null;var u,v,l;
  try{u=new URL(/^https?:/i.test(s)?s:"https://"+s)}catch(e){u=null}
  if(u&&/(^|\.)youtu(\.be|be\.com|be-nocookie\.com)$/i.test(u.hostname)){
   l=u.searchParams.get("list");v=u.searchParams.get("v");
   if(!v){var m=u.pathname.match(/^\/(?:embed\/|shorts\/|live\/|v\/)?([\w-]{11})(?:[\/?]|$)/);if(m&&(/youtu\.be$/i.test(u.hostname)||/^\/(embed|shorts|live|v)\//.test(u.pathname)))v=m[1]}
   if(l&&!/^(RD|WL$)/.test(l))return {k:"p",id:l};
   if(v)return {k:"v",id:v};
   return null}
  if(/^[\w-]{11}$/.test(s))return {k:"v",id:s};
  if(/^(PL|OL|UU|FL|LL|OLAK)[\w-]{10,}$/.test(s))return {k:"p",id:s};
  return null}

 // --- Player ---
 function loadApi(){if(window.YT&&YT.Player){mk();return}
  if(document.getElementById("ytapi"))return;
  var prev=window.onYouTubeIframeAPIReady;window.onYouTubeIframeAPIReady=function(){if(prev)try{prev()}catch(e){}mk()};
  var s=document.createElement("script");s.id="ytapi";s.src="https://www.youtube.com/iframe_api";
  s.onerror=function(){msg("YouTube non raggiungibile: serve la connessione.")};document.head.appendChild(s)}
 function mk(){if(P)return;$("ytph").hidden=true;
  P=new YT.Player("ytp",{width:"100%",height:"100%",playerVars:{playsinline:1,rel:0,modestbranding:1,origin:location.origin},
   events:{onReady:function(){ready=true;if(pend){var f=pend;pend=null;f()}},onStateChange:state,onError:err}})}
 function run(f){if(ready)f();else{pend=f;loadApi()}}
 function state(e){var on=e.data===1;$("muplay").textContent=on?"⏸ Pausa":"▶ Play";
  if(on||e.data===5||e.data===3){var d=P.getVideoData&&P.getVideoData();if(d&&d.title){$("munow").textContent=d.title+(d.author?" · "+d.author:"");name(d)}}
  if(!on&&sec.hidden&&e.data===0)sec.classList.remove("mini")}
 function name(d){var ch=false;S.lib.forEach(function(x){if(x.k==="v"&&x.id===d.video_id&&x.auto){x.n=d.title;delete x.auto;ch=true}});if(ch){save();draw()}}
 function err(e){var c=e.data,t={2:"link non valido",5:"errore del player HTML5",100:"video rimosso o privato",101:"il proprietario non consente la riproduzione fuori da YouTube",150:"il proprietario non consente la riproduzione fuori da YouTube",153:"manca il referrer della pagina: apri l'app dal suo indirizzo web, non da file locale"}[c]||("codice "+c);
  msg("Brano saltato: "+t+".");if(c===100||c===101||c===150)setTimeout(function(){try{P.nextVideo()}catch(x){}},800)}
 function play(it,idx){if(!it)return;lastIt=it;loadApi();
  run(function(){
   if(it.k==="v"){var vs=S.lib.filter(function(x){return x.k==="v"}).map(function(x){return x.id}),i=vs.indexOf(it.id);P.loadPlaylist(vs,Math.max(0,i))}
   else if(it.k==="p")P.loadPlaylist({list:it.id,listType:"playlist",index:idx||0});
   else{if(!it.ids||!it.ids.length){msg("Playlist vuota. Riprova «Collega e importa».");return}P.loadPlaylist(it.ids.slice(0,200),idx||0)}
   setTimeout(function(){try{P.setShuffle(shuf);P.setLoop(loop)}catch(x){}},600);
   $("munow").textContent=it.n;msg("")})}
 function playIds(ids,n){loadApi();run(function(){P.loadPlaylist(ids,0);$("munow").textContent=n||"";msg("")})}

 // --- Libreria ---
 function draw(){var ul=$("mulib");ul.innerHTML="";
  if(!S.lib.length){ul.innerHTML="<li>Ancora niente. Incolla un link di YouTube qui sopra o collega l'account.</li>";return}
  S.lib.forEach(function(x,i){var l=document.createElement("li"),sp=document.createElement("span"),sm=document.createElement("small"),b=document.createElement("button"),pl=document.createElement("button");
   pl.type="button";pl.textContent="▶";pl.setAttribute("aria-label","Riproduci "+x.n);pl.onclick=function(){play(x)};
   sp.textContent=x.n;sm.textContent=x.k==="v"?"Brano":x.k==="p"?"Playlist":"Playlist del tuo account · "+(x.ids?x.ids.length:0)+" brani";sp.appendChild(sm);
   sp.onclick=function(){play(x)};sp.style.cursor="pointer";
   b.type="button";b.textContent="✕";b.setAttribute("aria-label","Togli "+x.n);b.onclick=function(){S.lib.splice(i,1);save();draw()};
   l.appendChild(pl);l.appendChild(sp);l.appendChild(b);ul.appendChild(l)})}
 $("musave").onclick=function(){var r=parse($("muadd").value),n=$("muname").value.trim();
  if(!r){msg("Non riconosco il link. Incolla l'indirizzo di un video o di una playlist di YouTube.");return}
  if(S.lib.some(function(x){return x.k===r.k&&x.id===r.id})){msg("È già nella libreria.");return}
  r.n=n||(r.k==="v"?"Brano "+r.id:"Playlist "+r.id);if(!n&&r.k==="v")r.auto=1;
  S.lib.unshift(r);save();draw();$("muadd").value="";$("muname").value="";msg("Aggiunto. Lo avvio.");play(r)};
 $("muadd").onkeydown=function(e){if(e.key==="Enter")$("musave").onclick()};

 // --- Comandi ---
 $("muplay").onclick=function(){if(!P){var f=S.lib[0];if(f)play(f);else msg("Aggiungi prima una canzone.");return}
  run(function(){P.getPlayerState()===1?P.pauseVideo():P.playVideo()})};
 $("muprev").onclick=function(){P&&run(function(){P.previousVideo()})};
 $("munext").onclick=function(){P&&run(function(){P.nextVideo()})};
 $("mushuf").onclick=function(){shuf=!shuf;this.setAttribute("aria-pressed",shuf);this.classList.toggle("on",shuf);P&&run(function(){P.setShuffle(shuf)})};
 // Continua nell'app YouTube Music: lì Premium dà riproduzione in background e download (nel player incorporato no).
 var lastIt=null;
 $("muapp").onclick=function(){var v="",l="",t=0;
  try{if(P&&ready){var d=P.getVideoData();v=d&&d.video_id||"";l=P.getPlaylistId&&P.getPlaylistId()||"";t=Math.floor(P.getCurrentTime()||0);P.pauseVideo()}}catch(e){}
  if(!v&&!l&&lastIt){if(lastIt.k==="v")v=lastIt.id;else if(lastIt.k==="p"||lastIt.k==="a")l=lastIt.id;}
  if(lastIt&&lastIt.k==="a"&&!l)l=lastIt.id;
  if(!v&&!l){msg("Scegli prima un brano o una playlist.");return}
  var u=v?"https://music.youtube.com/watch?v="+v+(l?"&list="+l:"")+(t>5?"&t="+t:""):"https://music.youtube.com/playlist?list="+l;
  window.open(u,"_blank","noopener")};
 $("muloop").onclick=function(){loop=!loop;this.setAttribute("aria-pressed",loop);this.classList.toggle("on",loop);P&&run(function(){P.setLoop(loop)})};

 // --- Mini player: se esci dalla sezione mentre suona, il player resta visibile in un riquadro ---
 new MutationObserver(function(){
  if(sec.hidden){if(P&&ready&&[1,3].indexOf(P.getPlayerState())>=0)sec.classList.add("mini")}
  else sec.classList.remove("mini")}).observe(sec,{attributes:true,attributeFilter:["hidden"]});
 $("mumax").onclick=function(){var s=segs.filter(function(x){return x.id==="musica"})[0];if(s){var i=segs.indexOf(s);window.Disc&&Disc.choose&&Disc.choose(i);openSec(s)}};
 $("mux").onclick=function(){try{P.pauseVideo()}catch(e){}sec.classList.remove("mini")};
 document.addEventListener("hub:view",function(e){if(e.detail==="musica")loadApi()});

 // --- Account YouTube (facoltativo) ---
 $("mucid").value=S.cid||"";$("mucid").onchange=function(){S.cid=this.value.trim();save()};
 function gis(cb){if(window.google&&google.accounts&&google.accounts.oauth2)return cb();
  var s=document.createElement("script");s.src="https://accounts.google.com/gsi/client";s.onload=cb;s.onerror=function(){amsg("Non riesco a raggiungere Google.")};document.head.appendChild(s)}
 function token(cb,quiet){if(tok&&Date.now()<tokExp)return cb();
  var cid=$("mucid").value.trim();if(!/\.apps\.googleusercontent\.com$/.test(cid)){amsg("Incolla prima l'ID client OAuth (finisce con .apps.googleusercontent.com).");return}
  S.cid=cid;save();
  gis(function(){var tc=google.accounts.oauth2.initTokenClient({client_id:cid,scope:"https://www.googleapis.com/auth/youtube.readonly",
   callback:function(r){if(r.error){amsg("Accesso non riuscito: "+r.error);return}tok=r.access_token;tokExp=Date.now()+(r.expires_in-60)*1000;cb()},
   error_callback:function(e){amsg(e&&e.type==="popup_closed"?"Finestra di accesso chiusa.":"Accesso non riuscito"+(e&&e.type?": "+e.type:"")+".")}});
   tc.requestAccessToken({prompt:quiet?"":undefined})})}
 function api(path,q){var u="https://www.googleapis.com/youtube/v3/"+path+"?"+new URLSearchParams(q);
  return fetch(u,{headers:{Authorization:"Bearer "+tok}}).then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.error&&j.error.message||("HTTP "+r.status));return j})})}
 function all(path,q,max){var out=[];function pg(t){var qq=Object.assign({},q,{maxResults:50});if(t)qq.pageToken=t;
  return api(path,qq).then(function(j){out=out.concat(j.items||[]);return j.nextPageToken&&out.length<max?pg(j.nextPageToken):out})}return pg()}
 function ids(pid){return all("playlistItems",{part:"contentDetails",playlistId:pid},200).then(function(it){return it.map(function(x){return x.contentDetails.videoId}).filter(Boolean).slice(0,200)}).catch(function(){return []})}
 $("mulink").onclick=function(){amsg("Collegamento…");token(function(){amsg("Leggo le tue playlist…");
  Promise.all([all("playlists",{part:"snippet,contentDetails",mine:true},200),api("channels",{part:"contentDetails",mine:true})]).then(function(r){
   var pls=r[0].map(function(p){return {id:p.id,n:p.snippet.title}}),ch=r[1].items&&r[1].items[0],lk=ch&&ch.contentDetails.relatedPlaylists.likes;
   if(lk)pls.unshift({id:lk,n:"Video che mi piacciono"});
   if(!pls.length){amsg("Nessuna playlist trovata su questo account (o il canale YouTube non è stato creato).");return}
   return Promise.all(pls.map(function(p){return ids(p.id).then(function(v){return {k:"a",id:p.id,n:p.n,ids:v,acc:1}})})).then(function(a){
    S.lib=S.lib.filter(function(x){return !x.acc}).concat(a.filter(function(x){return x.ids.length}));save();draw();
    amsg("Importate "+a.length+" playlist. Gli elenchi dei brani restano salvati qui: per aggiornarli ripremi il pulsante.")})
  }).catch(function(e){amsg("Errore YouTube: "+e.message)})})};
 $("muunlink").onclick=function(){if(tok&&window.google&&google.accounts)try{google.accounts.oauth2.revoke(tok,function(){})}catch(e){}
  tok=null;S.lib=S.lib.filter(function(x){return !x.acc});save();draw();amsg("Account scollegato e playlist importate rimosse.")};
 $("musearch").onclick=function(){var q=$("muadd").value.trim();
  if(!q||parse(q)){msg("Scrivi nel campo qui sopra cosa cercare (titolo, artista).");return}
  if(!$("mucid").value.trim()){window.open("https://www.youtube.com/results?search_query="+encodeURIComponent(q),"_blank","noopener");msg("Per cercare da qui collega l'account (sotto). Intanto ho aperto la ricerca su YouTube: copia il link del brano e incollalo qui.");return}
  token(function(){api("search",{part:"snippet",type:"video",videoEmbeddable:"true",maxResults:10,q:q}).then(function(j){
   var ul=$("mures");ul.innerHTML="";ul.hidden=false;
   (j.items||[]).forEach(function(x){var id=x.id.videoId,t=document.createElement("div");t.innerHTML=x.snippet.title;var title=t.textContent,l=document.createElement("li"),sp=document.createElement("span"),sm=document.createElement("small"),a=document.createElement("button");
    sp.textContent=title;sm.textContent=x.snippet.channelTitle;sp.appendChild(sm);sp.style.cursor="pointer";sp.onclick=function(){playIds([id],title)};
    a.type="button";a.textContent="+";a.setAttribute("aria-label","Aggiungi alla libreria");a.onclick=function(){if(!S.lib.some(function(y){return y.k==="v"&&y.id===id})){S.lib.unshift({k:"v",id:id,n:title});save();draw()}a.textContent="✓"};
    l.appendChild(sp);l.appendChild(a);ul.appendChild(l)});
   if(!ul.children.length)ul.innerHTML="<li>Nessun risultato.</li>"}).catch(function(e){msg("Ricerca non riuscita: "+e.message)})})};
 draw();
 window.Musica={play:function(q){var x=S.lib.filter(function(y){return y.n.toLowerCase().indexOf((q||"").toLowerCase())>=0})[0];if(x)play(x);return x?x.n:null},pause:function(){P&&run(function(){P.pauseVideo()})},lib:function(){return S.lib.map(function(x){return x.n})}};
})();
