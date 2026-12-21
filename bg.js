// Sfondo animato su canvas: tre direzioni selezionabili (Spazio profondo, Griglia olografica, Aurora)
(function(){
 var cv=$("bgc"),cx=cv.getContext("2d"),W=0,H=0,DPR=1,stars=[],shoot=null,t0=performance.now(),last=0,mode="spazio",col=["#3ff0ff","#ff3fd8"];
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
 function griglia(t){
  var hz=H*.58,g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,"#02040c");g.addColorStop(.58,"#071430");g.addColorStop(1,"#02040c");cx.fillStyle=g;cx.fillRect(0,0,W,H);
  glow(W/2,hz,W*.7,col[0],.22);glow(W/2,hz-H*.15,W*.35,col[1],.12);
  stars.forEach(function(s,i){if(i%3||s.y>hz)return;cx.fillStyle="rgba(200,235,255,"+(.2+s.z*.5)+")";cx.fillRect(s.x,s.y,1,1)});
  cx.strokeStyle=hexA(col[0],.5);cx.lineWidth=1;cx.beginPath();
  for(var i=-24;i<=24;i++){cx.moveTo(W/2+i*18,hz);cx.lineTo(W/2+i*W*.16,H)}
  var off=(t*.00025)%1;for(var k=0;k<18;k++){var z=(k+off)/18,y=hz+(H-hz)*z*z;cx.moveTo(0,y);cx.lineTo(W,y)}cx.stroke();
  cx.strokeStyle=hexA(col[0],.9);cx.lineWidth=2;cx.beginPath();cx.moveTo(0,hz);cx.lineTo(W,hz);cx.stroke();
  cx.fillStyle="rgba(0,0,0,.18)";for(var y=0;y<H;y+=4)cx.fillRect(0,y,W,1)}
 function aurora(t){
  cx.fillStyle="#020611";cx.fillRect(0,0,W,H);
  stars.forEach(function(s,i){if(i%2)return;cx.fillStyle="rgba(220,240,255,"+(.15+s.z*.5)+")";cx.fillRect(s.x,s.y,1,1)});
  cx.globalCompositeOperation="lighter";
  [[col[0],.3,.00018,0],[col[1],.42,.00013,2],["#4d7bff",.55,.0001,4]].forEach(function(b){
   cx.beginPath();for(var x=0;x<=W;x+=12){var y=H*b[1]+Math.sin(x*.006+t*b[2]+b[3])*H*.06+Math.sin(x*.013-t*b[2]*1.7)*H*.03;x?cx.lineTo(x,y):cx.moveTo(x,y)}
   cx.lineTo(W,H*b[1]-H*.25);cx.lineTo(0,H*b[1]-H*.25);cx.closePath();
   var g=cx.createLinearGradient(0,H*b[1]-H*.25,0,H*b[1]+H*.05);g.addColorStop(0,hexA(b[0],0));g.addColorStop(.85,hexA(b[0],.22));g.addColorStop(1,hexA(b[0],0));cx.fillStyle=g;cx.fill()});
  cx.globalCompositeOperation="source-over"}
 var F={spazio:spazio,griglia:griglia,aurora:aurora};
 function draw(t){(F[mode]||spazio)(t-t0)}
 function loop(t){requestAnimationFrame(loop);if(still||document.hidden||t-last<33)return;last=t;draw(t)}
 document.addEventListener("hub:look",function(e){mode=e.detail.bg;col=NEON[e.detail.neon]||NEON.ciano;draw(performance.now())});
 window.addEventListener("resize",rs);
 mode=S.bg;col=NEON[S.neon]||NEON.ciano;rs();requestAnimationFrame(loop);
})();
