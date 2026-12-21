// Disco olografico 3D: il piano è inclinato in CSS (rotateX), ruota con --rot
// e porta in primo piano (in basso, verso chi guarda) l'ambito selezionato.
(function(){
 var NS="http://www.w3.org/2000/svg",disc=$("disc"),svg=$("discsvg"),N=segs.length,STEP=360/N,R=232,r=118;
 var cur=0,rot=0,labels=[],paths=[];
 function mk(t,at,p){var e=document.createElementNS(NS,t);for(var k in at)e.setAttribute(k,at[k]);(p||svg).appendChild(e);return e}
 // angolo 0 = verso chi guarda (basso), cresce in senso orario sullo schermo, come rotateZ
 function pt(rr,a){a=a*Math.PI/180;return [(-rr*Math.sin(a)).toFixed(2),(rr*Math.cos(a)).toFixed(2)]}
 svg.innerHTML='<defs><radialGradient id="core"><stop offset="0" stop-color="var(--neon)" stop-opacity=".55"/><stop offset=".6" stop-color="var(--neon)" stop-opacity=".08"/><stop offset="1" stop-color="var(--neon)" stop-opacity="0"/></radialGradient>'+
  segs.map(function(s,i){return '<radialGradient id="sg'+i+'" r=".5"><stop offset=".45" stop-color="'+s.c+'" stop-opacity="0"/><stop offset="1" stop-color="'+s.c+'" stop-opacity=".55"/></radialGradient>'}).join("")+'</defs>';
 // anelli e tacche decorative
 mk("circle",{r:246,fill:"none",stroke:"var(--neon)","stroke-width":1.2,opacity:.55});
 mk("circle",{"class":"spin",r:240,fill:"none",stroke:"var(--neon)","stroke-width":3,"stroke-dasharray":"2 14",opacity:.8});
 for(var t=0;t<72;t++){var p0=pt(R+2,t*5),p1=pt(R+(t%6?6:11),t*5);mk("line",{x1:p0[0],y1:p0[1],x2:p1[0],y2:p1[1],stroke:"var(--neon)","stroke-width":1,opacity:.5})}
 mk("circle",{r:r-8,fill:"url(#core)"});
 mk("circle",{"class":"spin rev",r:r-14,fill:"none",stroke:"var(--neon2)","stroke-width":1.5,"stroke-dasharray":"30 8 4 8",opacity:.7});
 mk("circle",{r:56,fill:"none",stroke:"var(--neon)","stroke-width":1,opacity:.5});
 segs.forEach(function(s,i){
  var a0=i*STEP-STEP/2+1.2,a1=(i+1)*STEP-STEP/2-1.2,A=pt(R,a0),B=pt(R,a1),C=pt(r,a1),D=pt(r,a0);
  var g=mk("g",{"class":"sg","data-i":i});
  var d="M"+A+"A"+R+","+R+" 0 0 1 "+B+"L"+C+"A"+r+","+r+" 0 0 0 "+D+"Z";
  mk("path",{d:d,fill:"url(#sg"+i+")"},g);
  mk("path",{"class":"edge",d:d,fill:"none",stroke:s.c,"stroke-width":2.4,"stroke-linejoin":"round",style:"--c:"+s.c},g);
  var E=pt(R-12,a0+2),F=pt(R-12,a1-2);mk("path",{d:"M"+E+"A"+(R-12)+","+(R-12)+" 0 0 1 "+F,fill:"none",stroke:s.c,"stroke-width":1,opacity:.6},g);
  g.addEventListener("click",function(){choose(i,true)});paths.push(g);
  // etichetta "in piedi" sopra il disco: segue la rotazione e guarda sempre lo schermo
  var b=document.createElement("button");b.type="button";b.className="lbl";b.style.setProperty("--a",(i*STEP)+"deg");b.style.setProperty("--c",s.c);
  b.innerHTML='<i>'+s.ic+'</i><span>'+s.n+'</span>';b.setAttribute("aria-label",s.n);b.onclick=function(){choose(i,true)};
  disc.appendChild(b);labels.push(b);
 });
 function setRot(){disc.style.setProperty("--rot",rot+"deg")}
 function mark(){labels.forEach(function(l,i){l.classList.toggle("on",i===cur);l.setAttribute("aria-pressed",i===cur)});paths.forEach(function(p,i){p.classList.toggle("on",i===cur)});$("go").textContent="Apri "+segs[cur].n}
 // ruota per la via più breve fino a mettere l'ambito i davanti
 function choose(i,fromTap){
  if(i===cur&&fromTap){openIt();return}
  var target=-i*STEP,d=((target-rot)%360+540)%360-180;rot+=d;cur=i;setRot();mark();
  seq([[PEN[i],0,.16]]);try{navigator.vibrate&&navigator.vibrate(10)}catch(e){}
  document.dispatchEvent(new CustomEvent("hub:select",{detail:{i:i,seg:segs[i]}}));
 }
 function openIt(){var s=segs[cur];seq(OK);document.dispatchEvent(new CustomEvent("hub:open",{detail:s}));setTimeout(function(){openSec(s)},260)}
 $("go").onclick=openIt;
 $("prev").onclick=function(){choose((cur-1+N)%N)};$("next").onclick=function(){choose((cur+1)%N)};
 document.addEventListener("keydown",function(e){if(home.hidden||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
  if(e.key==="ArrowLeft"){e.preventDefault();$("prev").click()}else if(e.key==="ArrowRight"){e.preventDefault();$("next").click()}});
 // trascinamento orizzontale: fa girare il disco e si aggancia al settore più vicino
 var st=$("stage"),drag=null;
 st.addEventListener("pointerdown",function(e){drag={x:e.clientX,r:rot,moved:false}});
 window.addEventListener("pointermove",function(e){if(!drag)return;var dx=e.clientX-drag.x;if(Math.abs(dx)>8){drag.moved=true;disc.classList.add("drag")}if(drag.moved){rot=drag.r+dx*.45;setRot()}});
 window.addEventListener("pointerup",function(){if(!drag)return;var m=drag.moved;drag=null;disc.classList.remove("drag");if(m){var i=((Math.round(-rot/STEP)%N)+N)%N;cur=-1;choose(i)}});
 st.addEventListener("click",function(e){if(disc.classList.contains("drag"))e.stopPropagation()},true);
 st.addEventListener("wheel",function(e){if(Math.abs(e.deltaY)<4)return;e.preventDefault();if(st._w)return;st._w=1;setTimeout(function(){st._w=0},280);(e.deltaY>0?$("next"):$("prev")).click()},{passive:false});
 function size(){disc.style.setProperty("--dw",disc.offsetWidth)}window.addEventListener("resize",size);size();
 window.Disc={choose:choose,get cur(){return cur}};
 setRot();mark();
})();
