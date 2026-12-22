// Foglio Google delle spese: BOTO lo crea già pronto nel Drive dell'utente e lo tiene allineato con la sezione Finanze.
// Serve la «Google Sheets API» accesa nel progetto Google dell'app; il permesso è drive.file (vedi drive.js).
// Schede: Riepilogo (mese a scelta, categorie, grafici), Movimenti (una riga per spesa o entrata), Andamento, Budget, Calcoli (nascosta).
// Nelle formule si usa ";" tra gli argomenti: vale sia per i fogli italiani sia per quelli inglesi. Niente matrici {…} né decimali.
window.FoglioSpese=(function(){
 var API="https://sheets.googleapis.com/v4/spreadsheets",TAG="finanze",ID={rie:100,mov:101,and:102,bud:103,cal:104};
 var HEAD=["Data","Tipo","Importo","Categoria","Descrizione","Segnato da","id"];
 var SO="#d95926",SI="#3987e5",INK="#1b2838",SOFT="#eef3f8",LINE="#d5dee8";

 function rgb(h){var n=parseInt(h.slice(1),16);return {red:(n>>16)/255,green:(n>>8&255)/255,blue:(n&255)/255}}
 function col(h){return {rgbColor:rgb(h)}}
 function serial(iso){return Math.round(Date.parse(iso+"T00:00Z")/864e5)+25569}
 function isoDate(n){return new Date(Math.round((Math.floor(n)-25569)*864e5)).toISOString().slice(0,10)}
 function rng(s,r1,r2,c1,c2){var o={sheetId:s,startRowIndex:r1,startColumnIndex:c1,endColumnIndex:c2};if(r2!=null)o.endRowIndex=r2;return o}
 function val(v){return v===null||v===""?{}:{userEnteredValue:typeof v==="number"?{numberValue:v}:v[0]==="="?{formulaValue:v}:{stringValue:String(v)}}}
 function put(s,r,c,rows){return {updateCells:{start:{sheetId:s,rowIndex:r,columnIndex:c},fields:"userEnteredValue",rows:rows.map(function(x){return {values:x.map(val)}})}}}
 function fmt(r,f){var k=[];Object.keys(f).forEach(function(x){k.push("userEnteredFormat."+x)});return {repeatCell:{range:r,cell:{userEnteredFormat:f},fields:k.join(",")}}}
 var EUR={type:"CURRENCY",pattern:'#,##0.00 "€"'},PCT={type:"PERCENT",pattern:"0%"};
 function head(r){return fmt(r,{backgroundColorStyle:col(INK),textFormat:{foregroundColorStyle:col("#ffffff"),bold:true}})}
 function title(r){return fmt(r,{textFormat:{bold:true,fontSize:13,foregroundColorStyle:col(INK)}})}
 function width(s,a,b,px){return {updateDimensionProperties:{range:{sheetId:s,dimension:"COLUMNS",startIndex:a,endIndex:b},properties:{pixelSize:px},fields:"pixelSize"}}}
 function lista(r,v){return {setDataValidation:{range:r,rule:{condition:{type:"ONE_OF_LIST",values:v.map(function(x){return {userEnteredValue:x}})},showCustomUi:true,strict:false}}}}
 function borders(r){var b={style:"SOLID",colorStyle:col(LINE)};return {updateBorders:{range:r,innerHorizontal:b,bottom:b}}}
 // somma dei movimenti: tipo, categoria facoltativa, da (compreso) e a (escluso)
 function somma(tipo,cat,da,a){return 'SUMIFS(Movimenti!$C:$C;Movimenti!$B:$B;"'+tipo+'"'+(cat?";Movimenti!$D:$D;"+cat:"")+';Movimenti!$A:$A;">="&'+da+';Movimenti!$A:$A;"<"&'+a+")"}

 // Contenuto iniziale: {titolo scheda: [[riga,colonna,righe]…]}. Separato dal resto per poter verificare le formule.
 function contenuto(OUT,INC){
  var n=OUT.length,r0=9,rT=r0+n,m0="Calcoli!$B$1",m1="Calcoli!$B$2",mp="Calcoli!$B$3",i,L="BCDEFGHIJKLM".split("");
  var rie=[["Le mie finanze"],["Mese","=TODAY()-DAY(TODAY())+1","◀ tocca qui per scegliere il mese"],[""],
   ["Spese","Entrate","Saldo","Spesa media al giorno","Previsione a fine mese","Resta del budget"],
   ["="+somma("Spesa","",m0,m1),"="+somma("Entrata","",m0,m1),"=B5-A5","=A5/Calcoli!$B$4","=D5*DAY(EOMONTH("+m0+";0))",'=IF(N(Budget!B2)=0;"nessun budget";Budget!B2-A5)'],[""],
   ["Come ho speso"],["Categoria","Speso","% del mese","Mese prima","Differenza","Budget","Resta"]];
  OUT.forEach(function(c,i){var r=r0+i,u=i===n-1;
   // l'ultima voce («Altro») raccoglie anche le categorie scritte a mano
   rie.push([c,u?"=A5-SUM(B"+r0+":B"+(r-1)+")":"="+somma("Spesa","$A"+r,m0,m1),"=IF($A$5=0;0;B"+r+"/$A$5)",
    u?"=D"+rT+"-SUM(D"+r0+":D"+(r-1)+")":"="+somma("Spesa","$A"+r,mp,m0),"=B"+r+"-D"+r,'=IF(N(Budget!B'+(3+i)+')=0;"";Budget!B'+(3+i)+")",'=IF(F'+r+'="";"";F'+r+"-B"+r+")"])});
  rie.push(["Totale","=A5","=IF(A5=0;0;1)","="+somma("Spesa","",mp,m0),"=B"+rT+"-D"+rT,'=IF(N(Budget!B2)=0;"";Budget!B2)','=IF(F'+rT+'="";"";F'+rT+"-B"+rT+")"],[""],["Da dove arrivano i soldi"],["Categoria","Entrate"]);
  var e0=rT+4;INC.forEach(function(c,i){var r=e0+i;rie.push([c,i===INC.length-1?"=B5-SUM(B"+e0+":B"+(r-1)+")":"="+somma("Entrata","$A"+r,m0,m1)])});
  var and=[["Andamento degli ultimi 12 mesi"],[""],["Categoria"].concat(L.map(function(x,i){return i===11?"=TODAY()-DAY(TODAY())+1":"=EDATE($M$3;"+(i-11)+")"}),"Media dei mesi con spese")],aT=4+n;
  OUT.forEach(function(c,i){var r=4+i;and.push([c].concat(L.map(function(x){return i===n-1?"="+x+aT+"-SUM("+x+"4:"+x+(r-1)+")":"="+somma("Spesa","$A"+r,x+"$3","EDATE("+x+"$3;1)")}),"=IFERROR(AVERAGEIF(B"+r+":M"+r+';">0");0)'))});
  and.push(["Totale spese"].concat(L.map(function(x){return "="+somma("Spesa","",x+"$3","EDATE("+x+"$3;1)")}),"=IFERROR(AVERAGEIF(B"+aT+":M"+aT+';">0");0)'),
   ["Entrate"].concat(L.map(function(x){return "="+somma("Entrata","",x+"$3","EDATE("+x+"$3;1)")}),"=IFERROR(AVERAGEIF(B"+(aT+1)+":M"+(aT+1)+';">0");0)'),
   ["Saldo"].concat(L.map(function(x){return "="+x+(aT+1)+"-"+x+aT}),""));
  var cal=[["Inizio mese","=Riepilogo!B2-DAY(Riepilogo!B2)+1"],["Mese dopo","=EDATE(B1;1)"],["Mese prima","=EDATE(B1;-1)"],["Giorni trascorsi","=IF(AND(TODAY()>=B1;TODAY()<B2);DAY(TODAY());DAY(EOMONTH(B1;0)))"],["Giorno","Mese scelto","Mese prima"]];
  for(i=1;i<=31;i++){var r=5+i;cal.push([i,"=IF(OR(A"+r+">DAY(EOMONTH($B$1;0));$B$1+A"+r+"-1>TODAY());NA();"+somma("Spesa","","$B$1","($B$1+A"+r+")")+")","=IF(A"+r+">DAY(EOMONTH($B$3;0));NA();"+somma("Spesa","","$B$3","($B$3+A"+r+")")+")"])}
  return {Riepilogo:rie,Movimenti:[HEAD],Andamento:and,Budget:[["Categoria","Budget mensile"],["Totale del mese",""]].concat(OUT.map(function(c){return [c,""]})),Calcoli:cal}}

 function richieste(OUT,INC,rows){
  var D=contenuto(OUT,INC),n=OUT.length,rT=9+n,aT=4+n,R=ID.rie,Mo=ID.mov,q=[],W=rgb;
  q.push(put(R,0,0,D.Riepilogo),put(Mo,0,0,D.Movimenti),put(ID.and,0,0,D.Andamento),put(ID.bud,0,0,D.Budget),put(ID.cal,0,0,D.Calcoli));
  // Riepilogo
  q.push(fmt(rng(R,0,1,0,7),{textFormat:{bold:true,fontSize:18,foregroundColorStyle:col(INK)}}),
   fmt(rng(R,1,2,0,1),{textFormat:{bold:true},verticalAlignment:"MIDDLE"}),
   fmt(rng(R,1,2,1,2),{numberFormat:{type:"DATE",pattern:"mmmm yyyy"},backgroundColorStyle:col("#fff3c4"),textFormat:{bold:true,fontSize:12},horizontalAlignment:"CENTER"}),
   fmt(rng(R,1,2,2,3),{textFormat:{italic:true,foregroundColorStyle:col("#6b7a8c")}}),
   {setDataValidation:{range:rng(R,1,2,1,2),rule:{condition:{type:"ONE_OF_RANGE",values:[{userEnteredValue:"=Andamento!$B$3:$M$3"}]},showCustomUi:true,strict:false}}},
   fmt(rng(R,3,4,0,6),{backgroundColorStyle:col(SOFT),textFormat:{foregroundColorStyle:col("#4a5a6c"),fontSize:9},horizontalAlignment:"CENTER",wrapStrategy:"WRAP"}),
   fmt(rng(R,4,5,0,6),{backgroundColorStyle:col(SOFT),numberFormat:EUR,textFormat:{bold:true,fontSize:13},horizontalAlignment:"CENTER"}),
   title(rng(R,6,7,0,7)),head(rng(R,7,8,0,7)),fmt(rng(R,8,rT,1,7),{numberFormat:EUR}),fmt(rng(R,8,rT,2,3),{numberFormat:PCT}),borders(rng(R,8,rT,0,7)),
   fmt(rng(R,rT-1,rT,0,7),{backgroundColorStyle:col(SOFT),textFormat:{bold:true}}),
   title(rng(R,rT+1,rT+2,0,2)),head(rng(R,rT+2,rT+3,0,2)),fmt(rng(R,rT+3,rT+3+INC.length,1,2),{numberFormat:EUR}),borders(rng(R,rT+3,rT+3+INC.length,0,2)),
   width(R,0,1,170),width(R,1,7,125),width(R,7,8,30));
  // negativi in rosso: saldo e budget superati
  [rng(R,4,5,2,3),rng(R,4,5,5,6),rng(R,8,rT,6,7),rng(ID.and,aT+1,aT+2,1,13)].forEach(function(r){q.push({addConditionalFormatRule:{index:0,rule:{ranges:[r],booleanRule:{condition:{type:"NUMBER_LESS",values:[{userEnteredValue:"0"}]},format:{textFormat:{foregroundColorStyle:col("#c0281f"),bold:true}}}}}})});
  // Movimenti
  q.push(head(rng(Mo,0,1,0,7)),fmt(rng(Mo,1,null,0,1),{numberFormat:{type:"DATE",pattern:"dd/mm/yyyy"},horizontalAlignment:"CENTER"}),fmt(rng(Mo,1,null,2,3),{numberFormat:EUR}),
   lista(rng(Mo,1,null,1,2),["Spesa","Entrata"]),lista(rng(Mo,1,null,3,4),OUT.concat(INC)),
   {addBanding:{bandedRange:{range:rng(Mo,1,null,0,7),rowProperties:{firstBandColorStyle:col("#ffffff"),secondBandColorStyle:col("#f6f9fc")}}}},
   {addConditionalFormatRule:{index:0,rule:{ranges:[rng(Mo,1,null,1,3)],booleanRule:{condition:{type:"CUSTOM_FORMULA",values:[{userEnteredValue:'=$B2="Entrata"'}]},format:{textFormat:{foregroundColorStyle:col("#1f6fc4"),bold:true}}}}}},
   {setBasicFilter:{filter:{range:rng(Mo,0,null,0,7)}}},width(Mo,0,1,110),width(Mo,1,3,105),width(Mo,3,4,165),width(Mo,4,5,280),width(Mo,5,6,100),
   {updateDimensionProperties:{range:{sheetId:Mo,dimension:"COLUMNS",startIndex:6,endIndex:7},properties:{hiddenByUser:true},fields:"hiddenByUser"}});
  // Andamento, Budget, Calcoli
  q.push(title(rng(ID.and,0,1,0,14)),head(rng(ID.and,2,3,0,14)),fmt(rng(ID.and,2,3,1,13),{numberFormat:{type:"DATE",pattern:"mmm yy"},horizontalAlignment:"RIGHT"}),fmt(rng(ID.and,3,aT+2,1,14),{numberFormat:EUR}),
   borders(rng(ID.and,3,aT+2,0,14)),fmt(rng(ID.and,aT-1,aT+2,0,14),{backgroundColorStyle:col(SOFT),textFormat:{bold:true}}),width(ID.and,0,1,165),width(ID.and,1,13,95),width(ID.and,13,14,180),
   head(rng(ID.bud,0,1,0,2)),fmt(rng(ID.bud,1,n+2,1,2),{numberFormat:EUR,backgroundColorStyle:col("#fff3c4")}),fmt(rng(ID.bud,1,2,0,2),{textFormat:{bold:true}}),borders(rng(ID.bud,1,n+2,0,2)),width(ID.bud,0,1,180),width(ID.bud,1,2,140),
   fmt(rng(ID.cal,0,3,1,2),{numberFormat:{type:"DATE",pattern:"dd/mm/yyyy"}}));
  // avviso (non blocco) se si toccano titoli e formule
  [[rng(Mo,0,1,0,7),"Titoli letti da BOTO"],[rng(Mo,1,null,6,7),"Codice usato da BOTO"],[rng(R,3,rT+3+INC.length,0,7),"Formule del riepilogo"],[rng(ID.and,0,aT+2,0,14),"Formule dell'andamento"],[rng(ID.bud,0,n+2,0,1),"Categorie lette da BOTO"]].forEach(function(x){q.push({addProtectedRange:{protectedRange:{range:x[0],description:x[1],warningOnly:true}}})});
  // grafici, a destra del riepilogo
  function src(r){return {sourceRange:{sources:[r]}}}
  function at(row,h){return {overlayPosition:{anchorCell:{sheetId:R,rowIndex:row,columnIndex:8},widthPixels:620,heightPixels:h}}}
  function serie(r,c,ax){return {series:src(r),targetAxis:ax,colorStyle:col(c)}}
  function chart(t,b,row,h){var spec={title:t,hiddenDimensionStrategy:"SHOW_ALL",titleTextFormat:{bold:true,fontSize:13}};for(var k in b)spec[k]=b[k];q.push({addChart:{chart:{spec:spec,position:at(row,h)}}})}
  chart("Dove vanno i soldi nel mese",{basicChart:{chartType:"BAR",legendPosition:"NO_LEGEND",headerCount:1,domains:[{domain:src(rng(R,7,rT-1,0,1))}],series:[Object.assign(serie(rng(R,7,rT-1,1,2),SO,"BOTTOM_AXIS"),{dataLabel:{type:"DATA",placement:"OUTSIDE_END"}})]}},0,380);
  var tr=serie(rng(ID.cal,4,36,2,3),"#9aa7b5","LEFT_AXIS");tr.lineStyle={width:2,type:"MEDIUM_DASHED"};var ln=serie(rng(ID.cal,4,36,1,2),SO,"LEFT_AXIS");ln.lineStyle={width:3,type:"SOLID"};
  chart("Spese accumulate giorno per giorno",{basicChart:{chartType:"LINE",legendPosition:"TOP_LEGEND",headerCount:1,domains:[{domain:src(rng(ID.cal,4,36,0,1))}],series:[ln,tr],axis:[{position:"BOTTOM_AXIS",title:"Giorno del mese"}]}},19,320);
  chart("Spese ed entrate, ultimi 12 mesi",{basicChart:{chartType:"COLUMN",legendPosition:"TOP_LEGEND",headerCount:1,domains:[{domain:src(rng(ID.and,2,3,0,13))}],series:[serie(rng(ID.and,aT-1,aT,0,13),SO,"LEFT_AXIS"),serie(rng(ID.and,aT,aT+1,0,13),SI,"LEFT_AXIS")]}},36,320);
  return q}

 function nuovo(OUT,INC){
  function sh(id,t,i,r,c,fr,fc,x){return {properties:Object.assign({sheetId:id,title:t,index:i,gridProperties:{rowCount:r,columnCount:c,frozenRowCount:fr,frozenColumnCount:fc}},x||{})}}
  return {properties:{title:"BOTO – Le mie finanze",locale:"it_IT",timeZone:"Europe/Rome"},sheets:[
   sh(ID.rie,"Riepilogo",0,80,20,0,0,{gridProperties:{rowCount:80,columnCount:20,hideGridlines:true},tabColorStyle:col(SO)}),sh(ID.mov,"Movimenti",1,2000,7,1,0,{tabColorStyle:col(SI)}),
   sh(ID.and,"Andamento",2,40,14,3,1),sh(ID.bud,"Budget",3,30,2,1,0),sh(ID.cal,"Calcoli",4,40,3,0,0,{hidden:true})]}}

 // Crea il Foglio completo. Se qualcosa va storto non lascia file a metà nel Drive.
 function crea(OUT,INC){var f;
  return GDrive.call(API+"?fields=spreadsheetId,spreadsheetUrl",{json:nuovo(OUT,INC)}).then(function(r){f={id:r.spreadsheetId,url:r.spreadsheetUrl};
   return GDrive.call(API+"/"+f.id+":batchUpdate?fields=spreadsheetId",{json:{requests:richieste(OUT,INC)}})
    .then(function(){return GDrive.call("drive/v3/files/"+f.id+"?fields=id",{method:"PATCH",json:{appProperties:{boto:TAG}}})})
    .catch(function(e){return GDrive.call("drive/v3/files/"+f.id,{method:"DELETE"}).catch(function(){}).then(function(){throw e})})
  }).then(function(){return GDrive.folder().then(function(d){return GDrive.call("drive/v3/files/"+f.id+"?"+GDrive.q({addParents:d,fields:"id"}),{method:"PATCH",json:{}})}).catch(function(){})}).then(function(){return f})}

 // Il Foglio di questo account: quello già noto se esiste ancora, altrimenti uno creato da un altro dispositivo, altrimenti nuovo
 function trova(noto,OUT,INC){
  var p=noto&&noto.id?GDrive.call("drive/v3/files/"+noto.id+"?fields=id,trashed,webViewLink").then(function(f){return f.trashed?null:{id:f.id,url:f.webViewLink}},function(e){if(e.status===404)return null;throw e}):Promise.resolve(null);
  return p.then(function(f){return f||GDrive.find(TAG).then(function(g){return g?{id:g.id,url:g.webViewLink}:crea(OUT,INC)})})}

 // Legge movimenti e budget così come sono nel Foglio (importi in centesimi). r = indice di riga, da 0.
 function leggi(id){
  function g(s,c){return {gridRange:{sheetId:s,startRowIndex:0,startColumnIndex:0,endColumnIndex:c}}}
  return Promise.all([GDrive.call(API+"/"+id+"/values:batchGetByDataFilter",{json:{dataFilters:[g(ID.mov,7),g(ID.bud,2)],valueRenderOption:"UNFORMATTED_VALUE",dateTimeRenderOption:"SERIAL_NUMBER"}}),
   GDrive.call(API+"/"+id+"?fields=sheets(properties(sheetId,gridProperties(rowCount)))")]).then(function(a){
   var v={},tab={};(a[0].valueRanges||[]).forEach(function(x){v[x.dataFilters[0].gridRange.sheetId||0]=x.valueRange.values||[]});
   a[1].sheets.forEach(function(s){tab[s.properties.sheetId]=s.properties.gridProperties});
   var m=v[ID.mov];if(!tab[ID.mov]||!m||HEAD.some(function(h,i){return String(m[0]&&m[0][i]||"").trim()!==h}))throw new Error("Nella scheda «Movimenti» i titoli delle colonne sono cambiati: rimettili come prima ("+HEAD.join(", ")+")");
   return {righe:m.slice(1).map(function(r,i){return {r:i+1,id:String(r[6]==null?"":r[6]),data:r[0],tipo:String(r[1]||""),imp:r[2],cat:String(r[3]||"").trim(),desc:String(r[4]==null?"":r[4]).trim(),da:String(r[5]||"")}}),
    budget:tab[ID.bud]&&v[ID.bud]?v[ID.bud].slice(1).map(function(r,i){return {r:i+1,cat:String(r[0]||"").trim(),v:r[1]}}):null,tot:tab[ID.mov].rowCount}})}

 function cella(x){return [serial(x.date),x.k==="in"?"Entrata":"Spesa",x.amt/100,x.cat,x.desc||"",x.src==="boto"?"BOTO":x.src==="foglio"?"Foglio":"App",x.id]}
 // testo sempre come testo: una descrizione che inizia con "=" non diventa una formula
 function riga(x){return {values:cella(x).map(function(v){return {userEnteredValue:typeof v==="number"?{numberValue:v}:{stringValue:v}}})}}
 // c = {agg:[{r,x}], via:[r], nuovi:[x], bud:[{r,v}], fine:prima riga libera, tot:righe del foglio}. Tutto in un colpo solo.
 function scrivi(id,c){var q=[],M=ID.mov;
  c.agg.forEach(function(a){q.push({updateCells:{start:{sheetId:M,rowIndex:a.r,columnIndex:0},fields:"userEnteredValue",rows:[riga(a.x)]}})});
  if(c.nuovi.length){var manca=c.fine+c.nuovi.length-c.tot;if(manca>0)q.push({appendDimension:{sheetId:M,dimension:"ROWS",length:manca+500}});
   q.push({updateCells:{start:{sheetId:M,rowIndex:c.fine,columnIndex:0},fields:"userEnteredValue",rows:c.nuovi.map(riga)}})}
  c.via.slice().sort(function(a,b){return b-a}).forEach(function(r){q.push({deleteDimension:{range:{sheetId:M,dimension:"ROWS",startIndex:r,endIndex:r+1}}})});
  // i più recenti in alto
  if(c.agg.length||c.nuovi.length)q.push({sortRange:{range:{sheetId:M,startRowIndex:1,startColumnIndex:0},sortSpecs:[{dimensionIndex:0,sortOrder:"DESCENDING"}]}});
  c.bud.forEach(function(b){q.push({updateCells:{start:{sheetId:ID.bud,rowIndex:b.r,columnIndex:1},fields:"userEnteredValue",rows:[{values:[b.v?{userEnteredValue:{numberValue:b.v/100}}:{}]}]}})});
  return q.length?GDrive.call(API+"/"+id+":batchUpdate?fields=spreadsheetId",{json:{requests:q}}):Promise.resolve()}
 return {trova:trova,leggi:leggi,scrivi:scrivi,isoDate:isoDate,contenuto:contenuto,richieste:richieste,nuovo:nuovo,ID:ID}
})();
