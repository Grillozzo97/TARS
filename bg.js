// Sfondo animato su canvas: tre direzioni selezionabili (Spazio profondo, Griglia olografica, Aurora)
(function(){
 var cv=$("bgc"),cx=cv.getContext("2d"),W=0,H=0,DPR=1,stars=[],shoot=null,t0=performance.now(),last=0,mode="spazio",col=["#3ff0ff","#a45bff"],pts=[];
 var still=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
 function rs(){DPR=Math.min(window.devicePixelRatio||1,1.5);W=innerWidth;H=innerHeight;cv.width=W*DPR;cv.height=H*DPR;cx.setTransform(DPR,0,0,DPR,0,0);
  stars=[];for(var i=0;i<Math.round(W*H/2600);i++)stars.push({x:Math.random()*W,y:Math.random()*H,z:Math.random(),p:Math.random()*6.28});draw(performance.now())}
 function hexA(h,a){var n=parseInt(h.slice(1),16);return "rgba("+(n>>16)+","+(n>>8&255)+","+(n&255)+","+a+")"}
 function glow(x,y,r,c,a){var g=cx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,hexA(c,a));g.addColorStop(1,hexA(c,0));cx.fillStyle=g;cx.fillRect(x-r,y-r,r*2,r*2)}
 function spazio(t){
  cx.fillStyle="#03050d";cx.fillRect(0,0,W,H);
  glow(W*.2+Math.sin(t*.00005)*40,H*.25,Math.max(W,H)*.55,col[0],.16);
  glow(W*.85,H*.7+Math.cos(t*.00004)*40,Math.max(W,H)*.6,col[1],.13);
  glow(W*.5,H*1.05,W*.7,"#3a5bff",.12);
  stars.forEach(function(s){var sp=.004+s.z*.018,x=(s.x-t*sp)%W;if(x<0)x+=W;var a=.35+.65*s.z*(.6+.4*Math.sin(t*.002+s.p));cx.fillStyle="rgba(220,240,255,"+a.toFixed(2)+")";var r=.5+s.z*1.3;cx.fillRect(x,s.y,r,r)});
  if(!shoot&&Math.random()<.003)shoot={x:Math.random()*W,y:Math.random()*H*.5,l:0};
  if(shoot){shoot.l+=12;var g=cx.createLinearGradient(shoot.x+shoot.l,shoot.y+shoot.l*.35,shoot.x+shoot.l-120,shoot.y+shoot.l*.35-42);g.addColorStop(0,"rgba(255,255,255,.9)");g.addColorStop(1,"rgba(255,255,255,0)");cx.strokeStyle=g;cx.lineWidth=1.5;cx.beginPath();cx.moveTo(shoot.x+shoot.l,shoot.y+shoot.l*.35);cx.lineTo(shoot.x+shoot.l-120,shoot.y+shoot.l*.35-42);cx.stroke();if(shoot.l>W*.6)shoot=null}}
 // rete di particelle: punti che si muovono piano e si collegano quando sono vicini
 function particelle(t){
  cx.fillStyle="#03050d";cx.fillRect(0,0,W,H);
  glow(W*.15,H*.2,Math.max(W,H)*.5,col[1],.14);glow(W*.9,H*.85,Math.max(W,H)*.5,col[0],.1);
  var n=Math.min(90,Math.round(W*H/14000)),D=Math.min(150,W*.28);
  while(pts.length<n)pts.push({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.25,vy:(Math.random()-.5)*.25,c:Math.random()<.5?0:1});pts.length=n;
  pts.forEach(function(p){p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>W)p.vx*=-1;if(p.y<0||p.y>H)p.vy*=-1});
  cx.lineWidth=1;
  for(var i=0;i<n;i++)for(var j=i+1;j<n;j++){var a=pts[i],b=pts[j],d=Math.hypot(a.x-b.x,a.y-b.y);if(d<D){cx.strokeStyle=hexA(col[a.c],(1-d/D)*.35);cx.beginPath();cx.moveTo(a.x,a.y);cx.lineTo(b.x,b.y);cx.stroke()}}
  pts.forEach(function(p){cx.fillStyle=hexA(col[p.c],.9);cx.beginPath();cx.arc(p.x,p.y,1.6,0,7);cx.fill()})}
 function aurora(t){
  cx.fillStyle="#020611";cx.fillRect(0,0,W,H);
  stars.forEach(function(s,i){if(i%2)return;cx.fillStyle="rgba(220,240,255,"+(.15+s.z*.5)+")";cx.fillRect(s.x,s.y,1,1)});
  cx.globalCompositeOperation="lighter";
  [[col[0],.35,.00018,0],[col[1],.5,.00013,2],[col[0],.68,.0001,4]].forEach(function(b){
   cx.beginPath();for(var x=0;x<=W;x+=12){var y=H*b[1]+Math.sin(x*.006+t*b[2]+b[3])*H*.06+Math.sin(x*.013-t*b[2]*1.7)*H*.03;x?cx.lineTo(x,y):cx.moveTo(x,y)}
   cx.lineTo(W,H*b[1]-H*.3);cx.lineTo(0,H*b[1]-H*.3);cx.closePath();
   var g=cx.createLinearGradient(0,H*b[1]-H*.25,0,H*b[1]+H*.05);g.addColorStop(0,hexA(b[0],0));g.addColorStop(.75,hexA(b[0],.2));g.addColorStop(.95,hexA(b[0],.05));g.addColorStop(1,hexA(b[0],0));cx.fillStyle=g;cx.fill()});
  cx.globalCompositeOperation="source-over"}
 var F={spazio:spazio,particelle:particelle,aurora:aurora};
 function draw(t){(F[mode]||spazio)(t-t0)}
 function loop(t){requestAnimationFrame(loop);if(still||document.hidden||window.BotoGioco&&BotoGioco.coperto||t-last<33)return;last=t;draw(t)}
 document.addEventListener("hub:look",function(e){mode=e.detail.bg;col=cols();draw(performance.now())});
 window.addEventListener("resize",rs);
 mode=S.bg;col=cols();rs();requestAnimationFrame(loop);
})();
