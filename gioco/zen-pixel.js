// Pixel art del giardino zen: ogni sprite è dipinto dal codice, un pixel alla
// volta, su una piccola tela. Oltre al colore ogni pixel ha una normale (per
// farsi illuminare da sole e lanterne) e un valore "acceso" (finestre, occhi).
const TAU=Math.PI*2;
export const lim=(v,a,b)=>v<a?a:v>b?b:v,mischia=(a,b,k)=>a+(b-a)*k;
const memo=new Map();
export function rgb(h){let v=memo.get(h);if(!v){const n=parseInt(h.slice(1),16);memo.set(h,v=[n>>16,n>>8&255,n&255])}return v}
export function caso(s){return ()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
export function grana(x,y,s=0){let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s,1274126177);h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296}
export function nube(x,y,s=0){const X=Math.floor(x),Y=Math.floor(y),f=x-X,g=y-Y,u=f*f*(3-2*f),v=g*g*(3-2*g);return mischia(mischia(grana(X,Y,s),grana(X+1,Y,s),u),mischia(grana(X,Y+1,s),grana(X+1,Y+1,s),u),v)}

// rampe di colore dal buio alla luce, con la tinta che vira (ombre fredde, luci calde)
export const R={
 pino:["#0f2430","#16383a","#1f5143","#33704a","#569150","#8bb55c"],
 acero:["#3c0f24","#661727","#97242a","#c63f2c","#e8683a","#ffa055"],
 ciliegio:["#6d3a5c","#a0567c","#cf7d9d","#eda6bb","#fbcfd6","#fff1ee"],
 bambu:["#17382f","#265a37","#40803d","#6ba648","#a2c95c","#d6e889"],
 siepe:["#112c30","#1a4539","#2a6440","#478447","#74a651","#aecb69"],
 felce:["#123128","#1d5034","#327339","#549842","#86bb4e","#bfdd77"],
 legno:["#22161a","#3a2420","#573627","#7a5134","#a07248","#c79c68"],
 corteccia:["#1d1720","#32262b","#4b3936","#695145","#8a6d57","#ad9070"],
 roccia:["#23273a","#393f52","#555c6b","#777d86","#9da19f","#c9c8ba"],
 calda:["#2d2530","#483b42","#695955","#8c7a6c","#b09d86","#d6c6a6"],
 pietra:["#2b2f3f","#454b59","#666c74","#8b9090","#b0b2a8","#d8d6c4"],
 rosso:["#420f1e","#6f1722","#a32626","#cf3e2c","#ec6a40","#ffa36a"],
 nero:["#08080e","#101018","#1b1b27","#2a2a39","#40404f","#62626f"],
 carta:["#8a4a20","#c97a2e","#f0a83e","#ffd06a","#ffe9a6","#fff8dc"],
 rame:["#40201c","#6d3423","#a0532c","#cd7d3e","#eeac62","#ffe0a0"],
 canna:["#4a3a1c","#75602a","#a08a3c","#c6b155","#e2d27c","#f6edb0"],
 acciaio:["#141b2b","#232d42","#3b4860","#5f6f89","#93a2b8","#ccd6e2"],
 verde:["#14312a","#205036","#33743f","#569a47","#8abb55","#c3dd7c"],tenero:["#27452c","#3f6d38","#649647","#93bc59","#c2d978","#eaf0a6"],ruggine:["#3f1a1c","#6d2c20","#a14a26","#cd7430","#eaa148","#ffd07a"],
 muschio:["#1d3a24","#2f5a2b","#4c7d33","#76a240","#a5c556","#d0e283"]};

export class Tela{
 constructor(w,h){this.w=w;this.h=h;this.c=new Uint8ClampedArray(w*h*4);this.e=new Uint8Array(w*h)}
 p(x,y,col,luce=0){x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=this.w||y>=this.h||!col)return;const i=y*this.w+x,v=typeof col==="string"?rgb(col):col;this.c[i*4]=v[0];this.c[i*4+1]=v[1];this.c[i*4+2]=v[2];this.c[i*4+3]=255;this.e[i]=luce}
 pieno(x,y){return x>=0&&y>=0&&x<this.w&&y<this.h&&this.c[(y*this.w+x)*4+3]>0}
 via(x,y){if(this.pieno(x,y)){this.c[(y*this.w+x)*4+3]=0;this.e[y*this.w+x]=0}}
 r(x,y,w,h,col,l){for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.p(x+i,y+j,typeof col==="function"?col(i,j):col,l)}
 linea(x0,y0,x1,y1,col,l){const n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))));for(let i=0;i<=n;i++)this.p(mischia(x0,x1,i/n),mischia(y0,y1,i/n),col,l)}
 // poligono pieno; col può essere una funzione (x,y)
 poli(ps,col,l){let a=1e9,b=-1e9;for(const q of ps){a=Math.min(a,q[1]);b=Math.max(b,q[1])}
  for(let y=Math.floor(a);y<=b;y++){const X=[];for(let i=0;i<ps.length;i++){const [x0,y0]=ps[i],[x1,y1]=ps[(i+1)%ps.length];if(y0<=y+.5&&y1>y+.5||y1<=y+.5&&y0>y+.5)X.push(x0+(y+.5-y0)/(y1-y0)*(x1-x0))}X.sort((m,n)=>m-n);
   for(let i=0;i+1<X.length;i+=2)for(let x=Math.ceil(X[i]-.5);x<=X[i+1]-.5;x++)this.p(x,y,typeof col==="function"?col(x,y):col,l)}}
 ell(cx,cy,a,b,col,l){for(let y=Math.floor(cy-b);y<=cy+b;y++)for(let x=Math.floor(cx-a);x<=cx+a;x++){const u=(x-cx)/a,v=(y-cy)/b;if(u*u+v*v<=1)this.p(x,y,typeof col==="function"?col(x,y,u,v):col,l)}}
 // contorno "selettivo": il bordo si scurisce col colore del pixel stesso
 bordo(k=.5){const w=this.w,h=this.h,s=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(this.pieno(x,y)&&!this.e[y*w+x]&&(!this.pieno(x+1,y)||!this.pieno(x,y+1)||(!this.pieno(x-1,y)&&grana(x,y,9)>.35)))s.push((y*w+x)*4);
  for(const i of s){this.c[i]=this.c[i]*k+4;this.c[i+1]=this.c[i+1]*k+4;this.c[i+2]=this.c[i+2]*k+14}return this}
 incolla(t,x,y,spec){for(let j=0;j<t.h;j++)for(let i=0;i<t.w;i++){const q=(j*t.w+i)*4;if(t.c[q+3])this.p(x+(spec?t.w-1-i:i),y+j,[t.c[q],t.c[q+1],t.c[q+2]],t.e[j*t.w+i])}}
 // normali "gonfie" ricavate dalla sagoma e dalla luminosità: x, y, risalto, acceso
 normali(){const {w,h,c}=this,a=new Float32Array(w*h),b=new Float32Array(w*h);for(let i=0;i<w*h;i++)a[i]=c[i*4+3]?.65+(c[i*4]+c[i*4+1]+c[i*4+2])/765*.7:0;
  for(let k=0;k<3;k++){for(let y=0;y<h;y++)for(let x=0;x<w;x++){let s=0,n=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const X=x+i,Y=y+j;n++;if(X>=0&&Y>=0&&X<w&&Y<h)s+=a[Y*w+X]}b[y*w+x]=s/n}a.set(b)}
  const o=new Uint8Array(w*h*4),A=(x,y)=>x<0||y<0||x>=w||y>=h?0:a[y*w+x];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;o[i*4]=lim(128+(A(x-1,y)-A(x+1,y))*300,0,255);o[i*4+1]=lim(128+(A(x,y+1)-A(x,y-1))*300,0,255);o[i*4+2]=255;o[i*4+3]=this.e[i]}return o}
 canvas(){const k=document.createElement("canvas");k.width=this.w;k.height=this.h;k.getContext("2d").putImageData(new ImageData(this.c,this.w,this.h),0,0);return k}
}
const tono=(r,v)=>r[lim(Math.floor(v),0,r.length-1)];

// ------------------------------------------------------------ vegetazione
// ciuffo di foglie: un'ellisse dal bordo frastagliato, luce dall'alto a sinistra
function ciuffo(t,x,y,a,b,ramp,seme,o={}){const base=o.base||0,forza=o.forza||2.4;
 for(let j=Math.floor(y-b-2);j<=y+b+2;j++)for(let i=Math.floor(x-a-2);i<=x+a+2;i++){const u=(i-x)/a,v=(j-y)/b,d=u*u+v*v,m=grana(i>>1,j>>1,seme)*.42+grana(i,j,seme)*.16;if(d>1.12-m)continue;
  const l=-u*.5-v*.95;let q=2.4+base+l*forza+(grana(i,j,seme+3)-.5)*1.1+(nube(i*.35,j*.45,seme+5)-.5)*2.2;if(v>.55)q-=.8;t.p(i,j,tono(ramp,q))}}
// foglioline chiare sparse sulle zone in luce
function foglie(t,n,x,y,a,b,ramp,rn,forma=0){for(let k=0;k<n;k++){const g=rn()*TAU,d=Math.sqrt(rn()),i=Math.round(x+Math.cos(g)*a*d),j=Math.round(y+Math.sin(g)*b*d-b*.12);if(!t.pieno(i,j))continue;const h=(j-y)/b,c=tono(ramp,h<-.25?5:h<.2?4:3);
  t.p(i,j,c);if(forma===1){t.p(i-1,j,c);t.p(i+1,j,c);t.p(i,j-1,c);t.p(i,j+1,tono(ramp,h<0?3:2))}else if(forma===2){t.p(i,j-1,c);t.p(i-1,j,tono(ramp,3))}else{t.p(i+1,j,c);t.p(i,j+1,tono(ramp,2))}}}
function ramo(t,ps,w0,w1,ramp,seme=1){const N=[];for(let i=0;i<ps.length-1;i++){const [x0,y0]=ps[i],[x1,y1]=ps[i+1],n=Math.ceil(Math.hypot(x1-x0,y1-y0));for(let k=0;k<n;k++)N.push([mischia(x0,x1,k/n),mischia(y0,y1,k/n)])}N.push(ps[ps.length-1]);
 N.forEach(([x,y],i)=>{const w=mischia(w0,w1,i/N.length),a=Math.floor(x-w/2),b=Math.ceil(x+w/2);for(let q=a;q<b;q++){const u=(q-a)/Math.max(1,b-a);t.p(q,y,tono(ramp,4.2-u*3.6+(grana(q,Math.round(y)>>1,seme)-.5)*1.8))}})}
const S3=[.5,.76,1];
function pino(st){const s=S3[st],t=new Tela(Math.round(92*s)+6,Math.round(98*s)+4),X=t.w/2,Y=t.h-1,q=(x,y)=>[X+x*s,Y-y*s];
 ramo(t,[q(4,0),q(8,14),q(-2,32),q(-8,48),q(4,66),q(0,82)],8*s+1,2.4,R.corteccia,3);ramo(t,[q(4,22),q(22,34),q(31,38)],4*s+1,2,R.corteccia,4);ramo(t,[q(-6,42),q(-24,50),q(-31,54)],3.6*s+1,1.6,R.corteccia,5);ramo(t,[q(0,58),q(18,64)],3*s+1,1.4,R.corteccia,6);
 ramo(t,[q(4,3),q(-6,0)],4*s,1,R.corteccia);ramo(t,[q(6,3),q(14,0)],4*s,1,R.corteccia);
 // palchi di aghi potati a nuvola
 [[30,40,15,6.5],[-31,56,14,6.5],[19,68,14,6.5],[-13,72,12,6],[1,86,15,7.5]].forEach(([x,y,a,b],k)=>{const [i,j]=q(x,y),A=a*(s*.75+.25),B=b*(s*.7+.3);ciuffo(t,i-A*.45,j+B*.35,A*.62,B*.8,R.pino,11+k);ciuffo(t,i+A*.45,j+B*.35,A*.62,B*.8,R.pino,21+k);ciuffo(t,i,j-B*.15,A*.86,B,R.pino,31+k,{base:.5});
  for(let m=-A;m<A;m+=1){const g=grana(m*7|0,k,2);if(g<.55)continue;const yy=j-B*Math.sqrt(Math.max(0,1-(m/A)**2))*.8;t.linea(i+m,yy,i+m,yy-1-g*2,tono(R.pino,3+g*2.5))}foglie(t,A*1.1|0,i,j,A,B,R.pino,caso(k*9+st),0)});
 return t.bordo(.5)}
function chioma(st,ramp,o){const s=S3[st],t=new Tela(Math.round(o.w*s)+8,Math.round(o.h*s)+6),X=t.w/2,Y=t.h-1,q=(x,y)=>[X+x*s,Y-y*s],rn=caso(o.seme+st);
 const rami=()=>{ramo(t,[q(1,0),q(-2,14),q(3,28),q(0,42)],7*s+1,3*s+1,R.corteccia,2);ramo(t,[q(1,22),q(-14,40),q(-23,50)],3.6*s+1,1,R.corteccia,3);ramo(t,[q(2,28),q(16,44),q(24,54)],3.4*s+1,1,R.corteccia,4);ramo(t,[q(0,40),q(-4,56),q(2,72)],3*s+1,1,R.corteccia,5);ramo(t,[q(1,2),q(-6,0)],3*s,1,R.corteccia);ramo(t,[q(2,2),q(9,0)],3*s,1,R.corteccia)};
 rami();o.masse.forEach(([x,y,a,b,base],k)=>{const [i,j]=q(x,y),A=a*(s*.85+.15),B=b*(s*.85+.15);ciuffo(t,i,j,A,B,ramp,o.seme+k*7,{base:base||0,forza:2.1});foglie(t,A*B*.13|0,i,j,A,B,ramp,rn,o.forma)});
 // qualche ramo resta visibile fra le masse
 for(let k=0;k<3;k++){const a=q(-4+k*6,40+k*4),b=q(-13+k*12,58+k*3);t.linea(a[0],a[1],b[0],b[1],R.corteccia[1])}
 return t.bordo(.55)}
// alberi spogli: rami che si dividono, con la neve sopra
function spoglio(st,seme){const s=S3[st],t=new Tela(Math.round(84*s)+8,Math.round(86*s)+6),rn=caso(seme);const f=(x,y,a,l,w,n)=>{const X=x+Math.cos(a)*l,Y=y-Math.sin(a)*l;ramo(t,[[x,y],[(x+X)/2+(rn()-.5)*l*.25,(y+Y)/2],[X,Y]],w,Math.max(1,w*.62),R.corteccia,n);if(n<=0)return;const k=n>3?2:2+(rn()>.6);for(let i=0;i<k;i++)f(X,Y,a+(i-(k-1)/2)*(.75+rn()*.3)+(rn()-.5)*.25+(1.57-a)*.12,l*(.74+rn()*.14),w*.62,n-1)};
 f(t.w/2,t.h-1,1.62,21*s,6.5*s+1,5);return t.bordo(.6)}
// neve posata: imbianca i pixel che hanno il cielo sopra
function innevata(t,sp=2){for(let x=0;x<t.w;x++){let aria=9;for(let y=0;y<t.h;y++){const i=y*t.w+x;if(!t.c[i*4+3]){aria++;continue}if(aria>3&&!t.e[i]&&grana(x,y,17)>.12){const n=1+Math.round(nube(x*.3,y*.2,6)*sp);for(let k=0;k<n;k++)if(t.pieno(x,y+k)&&!t.e[(y+k)*t.w+x])t.p(x,y+k,k===n-1&&n>1?"#b4c4e0":k?"#dfe8f6":"#f8fbff")}aria=0}}return t}
const acero=(st,g)=>g===3?spoglio(st,14):chioma(st,[R.tenero,R.verde,R.acero][g],{w:88,h:92,seme:40,forma:1,masse:[[-24,48,17,10,-1],[25,50,17,10,-1],[0,58,24,13,-1],[-28,62,14,9,0],[27,66,15,9,0],[-9,70,17,10,0],[13,76,15,9,.4],[-2,83,13,7,.8],[-17,56,12,6,.7],[14,59,13,6,.7]]});
const ciliegio=(st,g)=>g===3?spoglio(st,33):chioma(st,[R.ciliegio,R.verde,R.ruggine][g],{w:102,h:98,seme:60,forma:2,masse:[[-30,52,17,12,-1],[30,52,17,12,-1],[0,60,26,15,-1],[-34,66,14,11,0],[34,68,14,11,0],[-16,74,19,13,0],[17,78,18,13,.2],[0,87,16,9,.7],[-22,60,12,7,.8],[20,62,13,7,.8],[-1,70,12,7,.9]]});
function bambu(st){const s=S3[st],n=[4,6,8][st],t=new Tela(46,Math.round(96*s)+6),rn=caso(8+st);
 for(let k=0;k<n;k++){const x=7+k*(32/(n-1||1))+(rn()-.5)*3,h=(t.h-8)*(.7+rn()*.28),dx=(rn()-.5)*6,w=k%2?2:3,cup=k%3?0:-1;for(let i=0;i<h;i++){const u=i/h,X=x+dx*u*u,Y=t.h-1-i-(k%2)*2,nodo=i%11<1;for(let m=0;m<w;m++)t.p(X+m,Y,tono(R.bambu,nodo?1.2:4.4+cup-m*1.35));if(i%11===1)t.p(X,Y,R.bambu[5])}
  for(let f=0;f<7+st*2;f++){const u=.34+rn()*.66,X=x+dx*u*u+1,Y=t.h-1-h*u,v=rn()<.5?-1:1,L=5+rn()*5;for(let i=0;i<L;i++){const g=i*(.45+rn()*.05);t.p(X+v*i,Y+g,tono(R.bambu,3.8-i*.22+(v<0?.8:0)));if(i>1&&i<L-2)t.p(X+v*i,Y+g+1,R.bambu[2])}}}
 return t.bordo(.6)}
function cespo(st,fiori,A=["#ffd0ea","#ff8cc4","#e0569c","#b93a83","#a02e72"]){const a=[9,13,17][st],b=[7,10,13][st],t=new Tela(a*2+6,b*2+3),x=t.w/2,y=t.h-b-1,rn=caso(st+(fiori?5:0));ciuffo(t,x,y,a,b,R.siepe,70+st,{forza:2.7});for(let i=-a*.8;i<a*.8;i++)t.p(x+i,t.h-1,R.siepe[0]);foglie(t,a*2,x,y,a,b,R.siepe,rn);
 if(fiori)for(let k=0;k<a*2.6;k++){const g=rn()*TAU,d=Math.sqrt(rn())*.88,i=Math.round(x+Math.cos(g)*a*d),j=Math.round(y+Math.sin(g)*b*d);const l=(j-y)/b<-.1;t.p(i,j,l?A[0]:A[2]);t.p(i+1,j,l?A[1]:A[3]);t.p(i,j+1,A[4])}
 return t.bordo(.5)}
function felce(st){const n=[7,10,13][st],L=[9,14,19][st],t=new Tela(L*2+4,L+6),x=t.w/2;for(let k=0;k<n;k++){const u=k/(n-1)*2-1,g=Math.sin(k*2.7)*.2,h=L*(1-Math.abs(u)*.35);for(let i=0;i<=h;i++){const p=i/h,X=x+u*L*p*(1-.12*p),Y=t.h-2-(h+g*3)*Math.sin(p*2.3)*.95*(1-Math.abs(u)*.25);t.p(X,Y,tono(R.felce,2+p*2));if(i%2){const e=(1-p)*3+1;for(let m=1;m<e;m++){t.p(X+m,Y+m*.6,tono(R.felce,4.5-m*.5-Math.abs(u)));t.p(X-m,Y+m*.6,tono(R.felce,3.4-m*.5))}}}}return t.bordo(.55)}
function iris(st,g){const t=new Tela(26,[15,22,29][st]),rn=caso(st+2),n=[8,12,15][st];for(let k=0;k<n;k++){const x=5+rn()*16,h=(t.h-7)*(.55+rn()*.4),d=(rn()-.5)*7;for(let i=0;i<h;i++){const u=i/h;t.p(x+d*u*u,t.h-1-i,tono(R.felce,1.4+u*3+(k%2)*.8))}}
 for(let k=0;k<(g<2?[0,3,5][st]:0);k++){const x=6+k*3.6+rn()*2,y=4+rn()*7;t.linea(x,y,x+(12-x)*.1,t.h-3,R.felce[3]);t.p(x,y-2,"#c9a8ff");t.p(x-1,y-1,"#9a6bff");t.p(x+1,y-1,"#7a4be0");t.p(x,y-1,"#b48cff");t.p(x-2,y,"#8a5cf0");t.p(x+2,y,"#6236c0");t.p(x,y,"#ffe27a");t.p(x-1,y+1,"#6a3fd0");t.p(x+1,y+1,"#5430a8")}return t.bordo(.6)}
function ninfea(st,g){const t=new Tela(34,16),L=[[17,10,8,4],[7,8,6,3],[26,7,6,3],[13,4,5,2.4]].slice(0,st+2);L.reverse().forEach(([x,y,a,b],k)=>{t.ell(x,y+1,a,b,"#123a35");t.ell(x,y,a,b,(i,j,u,v)=>u>0&&Math.abs(v)<u*.3?null:tono(R.felce,3.6-v*1.4-u*.6+(grana(i,j,k)-.5)))});
 if(st&&g<2){const f=(x,y)=>{t.ell(x,y,3.4,2,"#e88ab8");t.ell(x,y-1,2.4,2,"#ffc4dc");t.p(x,y-1,"#fff3c0");t.p(x-1,y-2,"#fff");t.p(x,y-3,"#fff0f5")};f(18,8);if(st>1)f(7,6)}return t}
function bonsai(st){const t=new Tela(38,[26,31,36][st]),Y=t.h-1,s=S3[st];t.poli([[8,Y-6],[30,Y-6],[28,Y],[10,Y]],(x,y)=>tono(["#1c2748","#2b3c6b","#40598f","#6a86b8"],3.4-(x-8)/8));t.r(7,Y-8,24,2,(i,j)=>j?"#2b3c6b":"#8aa5cf");t.r(9,Y-9,20,1,R.muschio[3]);t.r(11,Y,3,1,"#141c36");t.r(24,Y,3,1,"#141c36");
 const q=(x,y)=>[19+x*s,Y-9-y*s];ramo(t,[q(-2,0),q(3,5),q(-4,11),q(2,18)],4,2,R.corteccia,2);ramo(t,[q(0,8),q(9,11)],2.4,1,R.corteccia);[[9,13,8,3.6],[-8,15,8,3.8],[2,21,9,4.6]].forEach(([x,y,a,b],k)=>{const [i,j]=q(x,y);ciuffo(t,i,j,a*(s*.6+.4),b*(s*.6+.4),R.pino,80+k,{base:.5});foglie(t,7,i,j,a,b,R.pino,caso(k))});return t.bordo(.55)}

// ------------------------------------------------------------ sassi
// Pietra a sfaccettature: ogni faccia (cella di Voronoi) ha il suo orientamento.
function sasso(w,h,ramp,seme,o={}){const t=new Tela(w+4,h+3),rn=caso(seme),F=[];for(let k=0;k<(o.facce||9);k++)F.push([rn(),rn(),(rn()-.5)*1.5,(rn()-.5)*1.2]);
 const prof=o.prof||(u=>Math.pow(Math.max(0,1-Math.abs(u)**2.6),.55));
 for(let x=0;x<w;x++){const u=x/(w-1)*2-1,al=h*(prof(u)+(nube(x*.3,seme,1)-.5)*.13);for(let i=0;i<al;i++){const y=h+1-i,v=i/h;let a=9,b=9,f=null;for(const q of F){const d=Math.hypot((q[0]*2-1-u)*(w/h)*.8,q[1]-v);if(d<a){b=a;a=d;f=q}else if(d<b)b=d}
   let z=1.1+v*2.4-u*1.1+f[2]*1.1+f[3]*.7+(grana(x,y,seme)-.5)*.9;if(b-a<.035)z-=1.2;if(i>al-2.2)z+=1.1;if(i<2)z-=1;
   const m=o.muschio&&v>.35&&nube(x*.22,y*.3,seme+4)+v*.35-Math.max(0,u)*.25>.86;t.p(x+2,y,m?tono(R.muschio,1.6+v*2.4-u+(grana(x,y,3)-.5)*1.6):tono(ramp,z))}}
 return t.bordo(.5)}
const trio=()=>{const t=new Tela(56,46);t.incolla(sasso(18,40,R.roccia,5,{prof:u=>Math.pow(Math.max(0,1-Math.abs(u)**2),.42)*(1-u*.12),muschio:1}),18,2);t.incolla(sasso(17,22,R.calda,8,{}),2,21);t.incolla(sasso(20,15,R.roccia,12,{muschio:1}),32,28);return t};
const pila=()=>{const t=new Tela(26,34);[[22,9,24],[17,7,17.5],[13,7,11.500],[9,5,6.500],[5,4,2.5]].forEach(([w,h,y],k)=>t.incolla(sasso(w,h,k%2?R.calda:R.roccia,20+k,{facce:3,prof:u=>Math.sqrt(Math.max(0,1-u*u))}),Math.round(11-w/2+[0,1,-1,1,0][k]),Math.round(y)-2));return t};

// ------------------------------------------------------------ decorazioni
const pie=(r,seme=0)=>(x,y)=>tono(r,3.1+(grana(x>>1,y>>1,seme)-.5)*1.5);
// blocco di pietra o legno con luce da sinistra e bordo superiore chiaro
function blocco(t,x,y,w,h,r,o={}){t.r(x,y,w,h,(i,j)=>tono(r,(j===0?4.6:3.4)-i/w*2.2-(j===h-1?1:0)+(grana(x+i,y+j,o.s||1)-.5)*(o.g===undefined?1:o.g)))}
function tetto(t,cx,y,a,b,h,r,o=2){for(let j=0;j<h;j++){const u=j/(h-1),w=mischia(a,b,Math.pow(u,1.5));for(let i=-w;i<=w;i++)t.p(cx+i,y+j,tono(r,4.3-(i+w)/(2*w)*2.4-(j===h-1?1.4:0)+(j===0?.7:0)+(grana(cx+i|0,y+j,2)-.5)))}for(let k=0;k<o;k++){t.p(cx-b-k,y+h-2-k,r[4]);t.p(cx-b-k,y+h-1-k,r[2]);t.p(cx+b+k,y+h-2-k,r[2]);t.p(cx+b+k,y+h-1-k,r[1])}}
function lanterna(){const t=new Tela(28,46);t.r(4,43,20,3,(i,j)=>tono(R.pietra,3.4-i/8-j*.7));t.r(7,40,14,3,(i,j)=>tono(R.pietra,4-i/6-j*.6));blocco(t,11,24,6,16,R.pietra);t.r(10,31,8,2,(i)=>tono(R.pietra,4-i/4));t.r(7,21,14,3,(i,j)=>tono(R.pietra,4.4-i/6-j));
 blocco(t,8,13,12,8,R.pietra);t.r(11,14,6,6,(i,j)=>R.carta[lim(5-Math.abs(i-2.5)-Math.abs(j-2.5)*.5|0,2,5)],255);t.r(13.5,14,1,6,R.pietra[1]);
 tetto(t,14,7,4,11,6,R.pietra);t.r(12,4,5,3,(i,j)=>tono(R.pietra,4-i*.5-j*.4));t.p(14,2,R.pietra[4]);t.p(14,3,R.pietra[3]);t.p(13,3,R.pietra[4]);for(let k=0;k<16;k++)t.p(3+grana(k,1)*21|0,8+grana(k,2)*3|0,grana(k,3)>.4?null:R.muschio[3]);return t.bordo(.5)}
function neve(){const t=new Tela(38,32);[[7,0],[27,0],[17,2]].forEach(([x,d])=>{for(let i=0;i<11+d;i++)t.r(x+(x<15?-(i>5?(i-5)*.5:0):x>20?(i>5?(i-5)*.5:0):0),20+i,4,1,(m)=>tono(R.pietra,3.8-m*.8))});t.r(6,18,26,3,(i,j)=>tono(R.pietra,4.4-i/10-j));blocco(t,12,11,14,7,R.pietra);t.r(14,12,4,5,(i,j)=>R.carta[4-(j>3)],255);t.r(20,12,4,5,(i,j)=>R.carta[4-(j>3)],255);tetto(t,19,3,5,17,8,R.pietra,1);t.r(17,1,5,2,(i,j)=>tono(R.pietra,4.4-i*.5-j));return t.bordo(.5)}
function andon(){const t=new Tela(16,26);t.r(2,3,12,20,(i,j)=>R.carta[lim(5-Math.abs(i-5.5)*.42-Math.abs(j-11)*.13|0,2,5)],230);[[1,2],[13,2]].forEach(([x])=>t.r(x,1,2,25,(i)=>R.legno[i?1:2]));[[2],[9],[16],[22]].forEach(([y])=>t.r(1,y,14,1,R.legno[1]));t.r(0,1,16,2,(i,j)=>R.legno[j?1:3]);t.r(7,3,1,20,R.legno[2]);t.linea(9,11,11,14,"#7a3818",120);t.linea(10,10,10,15,"#7a3818",120);return t}
function pagoda(){const t=new Tela(38,72);t.r(7,68,24,4,(i,j)=>tono(R.pietra,3.8-i/9-j*.6));for(let k=0;k<4;k++){const y=54-k*13,w=8-k;blocco(t,19-w,y+6,w*2,9,R.pietra,{s:k});t.r(17,y+8,4,5,R.pietra[0]);tetto(t,19,y,w-1,16-k*2.4|0,7,R.pietra)}t.r(18,2,2,13,(i,j)=>tono(R.pietra,j%3?3.4-i:1.4));t.p(18,1,R.pietra[4]);for(let k=0;k<34;k++){const x=4+grana(k,5)*30|0,y=14+grana(k,6)*44|0;if(t.pieno(x,y)&&!t.pieno(x,y-1))t.p(x,y,R.muschio[2+(k%3)])}return t.bordo(.5)}
function torii(){const t=new Tela(76,66),L=(x)=>{for(let y=13;y<66;y++){const d=(y-13)*.045*(x<38?-1:1);t.r(x+d,y,6,1,(i)=>y>60?tono(R.nero,3.4-i*.5):tono(R.rosso,4.3-i*.7+(grana(i,y>>2)-.5)*.6))}};L(17);L(53);t.r(11,24,54,5,(i,j)=>tono(R.rosso,3.9-j*.7-i/60));t.r(35,14,6,10,(i,j)=>tono(R.rosso,3.4-i*.4));t.r(36,15,4,8,(i,j)=>j%7===0?"#caa24a":"#1d1420");t.r(37,17,2,4,"#e6c56a");
 for(let x=0;x<76;x++){const u=Math.abs(x-37.500)/38,c=Math.round(u*u*4);t.r(x,9-c,1,5,(i,j)=>tono(R.rosso,4.4-j*.8-x/70));t.r(x,5-c,1,4,(i,j)=>tono(R.nero,4.6-j*.9))}return t.bordo(.55)}
function ponte(){const t=new Tela(92,40),arc=x=>{const u=(x-45.500)/45.5;return Math.round(15*(1-u*u))};
 // spalletta lontana, assi, spalletta vicina
 for(let x=3;x<89;x++){const a=arc(x);t.r(x,22-a,1,2,R.rosso[1]);if(x%14===3)t.r(x,18-a,2,10,(i)=>R.rosso[2-i])}
 for(let x=1;x<91;x++){const a=arc(x);t.r(x,28-a,1,8,(i,j)=>x%4===0?R.legno[1]:tono(R.legno,4.8-j*.28+(grana(x>>2,1)-.5)));t.r(x,35-a,1,4,(i,j)=>tono(R.rosso,3.2-j*.9))}
 for(let x=1;x<91;x++){const a=arc(x);t.r(x,22-a,1,3,(i,j)=>tono(R.rosso,4.8-j*1.1));t.r(x,29-a,1,1,R.rosso[3])}
 for(let k=0;k<7;k++){const x=2+k*14,a=arc(x+1);t.r(x,19-a,4,20,(i)=>tono(R.rosso,4.6-i*.9));t.r(x,17-a,4,2,(i,j)=>tono(R.canna,4.4-i*.6-j))}return t.bordo(.5)}
function ponticello(){const t=new Tela(66,16);for(let x=1;x<65;x++){const c=Math.round(Math.sin((x-1)/63*Math.PI)*3);t.r(x,5-c,1,6,(i,j)=>tono(R.pietra,4.4-j*.16+(grana(x>>1,j>>1,4)-.5)*1.7-(x===33?2:0)));t.r(x,11-c,1,4,(i,j)=>tono(R.pietra,2.2-j*.5+(grana(x,j)-.5)))}return t.bordo(.55)}
// fontana di bambù: tre pose del tubo (sale, piena, batte)
function shishi(f){const t=new Tela(46,36);t.incolla(sasso(17,8,R.roccia,31,{facce:4}),0,26);t.r(27,24,14,1,R.canna[1]);t.incolla(sasso(22,10,R.roccia,33,{muschio:1}),21,24);t.r(24,26,15,3,(i,j)=>j?"#2d6f86":"#7cc6cf");
 blocco(t,21,13,3,20,R.canna);blocco(t,30,2,4,24,R.canna);const T=(x0,y0,x1,y1,w)=>{const L=Math.hypot(x1-x0,y1-y0);for(let i=0;i<=L;i+=.5){const u=i/L;for(let m=0;m<w;m++)t.p(mischia(x0,x1,u),mischia(y0,y1,u)+m,Math.round(i)%9===0?R.canna[1]:tono(R.canna,4.6-m*1.1))}};
 T(32,5,20,9,3);T(...[[7,24,32,13],[9,18,33,18],[13,11,31,25]][f],4);t.r(20,17,4,2,R.legno[1]);return t.bordo(.55)}
function vasca(){const t=new Tela(40,27);t.incolla(sasso(26,18,R.roccia,41,{prof:u=>Math.pow(Math.max(0,1-u**6),.5),muschio:1}),4,7);t.ell(18,11,10,3.6,R.pietra[1]);t.ell(18,11.500,8.5,2.6,(x,y,u,v)=>v<-.2?"#2a5a72":u<-.1?"#8fd6dc":"#4f9fb2");for(let i=0;i<19;i++)t.r(14+i,7-i*.12,1,2,(a,j)=>tono(R.canna,4.4-j*2));t.ell(13,8,2.6,1.8,R.canna[3]);blocco(t,33,1,3,24,R.canna);for(let i=0;i<13;i++)t.r(22+i,3+i*.05,1,2,(a,j)=>R.canna[4-j*2]);t.p(22,6,"#c8f4f8");t.p(22,8,"#c8f4f8");return t.bordo(.55)}
function panca(){const t=new Tela(50,20);t.r(1,3,48,7,(i,j)=>j===6?R.legno[1]:tono(R.legno,4.9-(j%3)*.7+(grana(i>>3,j)-.5)*.8));t.r(1,10,48,2,R.legno[1]);[4,41].forEach(x=>blocco(t,x,12,4,8,R.legno));t.r(15,2,20,7,(i,j)=>tono(R.rosso,4-(j>5)*2-(grana(i,j)-.5)*.6));t.r(15,9,20,3,R.rosso[1]);return t.bordo(.55)}
function ombrello(){const t=new Tela(66,72);blocco(t,31,14,3,56,R.legno);t.r(25,67,15,4,(i,j)=>tono(R.legno,3.4-i/6-j*.4));for(let x=-32;x<=32;x++){const u=x/32,y0=17-Math.round(14*Math.sqrt(1-u*u*.98)),y1=22-Math.round(Math.abs(Math.sin((x+32)/64*Math.PI*6))*2);for(let y=y0;y<=y1;y++)t.p(33+x,y,tono(R.rosso,4.700-(x+32)/64*2.6-(y-y0)*.05-(Math.abs((x+32)%11)<1?1.2:0)))}for(let x=-31;x<=31;x++)t.p(33+x,19-Math.round(14*Math.sqrt(1-(x/32)**2)*.36),"#f4e3c4");t.r(31,1,4,3,R.legno[1]);for(let k=-28;k<=28;k+=8)t.r(33+k,22,1,3,"#f4d58a");return t.bordo(.55)}
function recinto(){const t=new Tela(50,28);[0,23,46].forEach(x=>blocco(t,x,2,4,26,R.legno));for(let k=0;k<13;k++)if(k!==0&&k!==6&&k!==12)t.r(1+k*3.9,4+(k%2),3,23,(i,j)=>j%10===(k*3)%10?R.canna[1]:tono(R.canna,4.4-i*1.3));[8,20].forEach(y=>{t.r(0,y,50,3,(i,j)=>i%13===0?R.canna[1]:tono(R.canna,4.8-j*1.4));for(let k=0;k<7;k++)t.r(2+k*7.8,y,1,3,R.nero[2])});return t.bordo(.55)}
function campana(){const t=new Tela(26,48);blocco(t,3,2,3,46,R.legno);t.r(1,5,22,3,(i,j)=>tono(R.legno,4.2-j-i/20));t.linea(6,13,12,8,R.legno[2]);t.r(17,8,1,7,"#e8dcc0");for(let y=0;y<9;y++){const w=[2,3,4,4,5,5,5,5,6][y];t.r(17-w,15+y,w*2+1,1,(i)=>y===6?R.rame[1]:tono(R.rame,4.6-i/(w*2)*3))}t.r(17,24,1,6,"#e8dcc0");t.r(15,30,5,11,(i,j)=>j===3||j===6?"#b8483a":"#f4ead2");return t.bordo(.55)}
function bandiere(){const t=new Tela(40,80);blocco(t,4,3,2,77,R.legno,{g:.4});t.ell(4.5,2,2,2,R.canna[4]);[["#20304e","#3d5a8c","#e9eef5"],["#8c1f24","#d8493a","#ffe9d2"],["#1b5c50","#38a083","#e2fbec"]].forEach((q,k)=>{const y=10+k*17,L=30-k*4;for(let i=0;i<L;i++){const o=Math.round(Math.sin(i*.22+k)*2),h=i>L-6?5+(i-L+6):9-(i<3?2:0);for(let j=0;j<h;j++){const sq=(i>>1)%3===0&&(j+(i>>2)%2)%3<2;t.p(7+i,y+o+j+(9-h>>1),j===h-1?q[0]:i>4&&sq&&j>1?q[2]:q[1])}}t.r(10,y+Math.round(Math.sin(.6+k)*2)+3,2,2,"#fff");t.p(11,y+Math.round(Math.sin(.6+k)*2)+4,"#111")});return t.bordo(.7)}
// pietra da passo, vista dall'alto
function passo(q){const t=new Tela(26,22);for(let y=0;y<22;y++)for(let x=0;x<26;x++){const u=(x-12.500)/12,v=(y-10.500)/10,d=u*u+v*v+(nube(x*.28,y*.28,q+3)-.5)*.5;if(d<.92)t.p(x,y,tono(R.calda,3.300+(nube(x*.5,y*.5,q+8)-.5)*2+(grana(x,y,q)-.5)*.8+(d>.68?(v+u<0?.9:-1.3):0)))}return t}
// carpa vista dall'alto, muso a destra
function koi(k){const t=new Tela(20,10),M=[["#fff4e6","#ff7a2e"],["#ff9a3c","#ffd08a"],["#f4f0ea","#c92a2a"],["#ffd860","#fff3b8"],["#e8eef4","#26304a"]][k%5];for(let x=2;x<18;x++){const u=(x-2)/15,w=Math.sin(Math.pow(u,.62)*Math.PI)*2.700+.4;for(let y=-w;y<=w;y++)t.p(x,5+y,nube(x*.4,y*.5+5,k*3+2)>.52?M[1]:M[0])}t.linea(0,2,3,5,M[1]);t.linea(0,8,3,5,M[1]);t.linea(1,3,3,5,M[0]);t.linea(12,2,10,1,M[0]);t.linea(12,8,10,9,M[0]);t.p(15,4,"#1a1420");t.p(15,6,"#1a1420");return t}

// ------------------------------------------------------------ catalogo
// r: raggio d'ingombro (unità). su: "terra", "acqua" o "tutto". luce: colore e
// raggio della lanterna. v: quanto oscilla col vento. ore: tempo di crescita.
export const COSE={
 pino:{n:"Pino",g:"piante",f:pino,albero:1,r:.35,v:.35,ore:48},acero:{n:"Acero rosso",g:"piante",f:acero,albero:1,r:.3,v:1,ore:36,petali:{2:["#e8683a","#c63f2c"]}},ciliegio:{n:"Ciliegio",g:"piante",f:ciliegio,albero:1,r:.3,v:1,ore:36,petali:{0:["#fbcfd6","#eda6bb"],2:["#eaa148","#cd7430"]}},
 bambu:{n:"Bambù",g:"piante",f:bambu,r:.5,v:1.2,ore:12},azalea:{n:"Azalea",g:"piante",f:(s,g)=>cespo(s,g<2),r:.4,v:.3,ore:18},camelia:{n:"Camelia",g:"piante",f:(s,g)=>cespo(s,g===3||g===0,["#ffb3a8","#f0524f","#cf2a35","#97182a","#6e1024"]),r:.4,v:.3,ore:18},bosso:{n:"Bosso",g:"piante",f:s=>cespo(s,0),r:.4,v:.2,ore:18},felce:{n:"Felce",g:"piante",f:felce,r:.15,v:.8,ore:8},
 iris:{n:"Iris",g:"piante",f:iris,r:.15,v:.9,ore:10},ninfea:{n:"Ninfea",g:"piante",f:ninfea,r:.2,v:0,albero:0,ore:12,su:"acqua",asciutta:1},bonsai:{n:"Bonsai",g:"piante",f:bonsai,r:.3,v:.15,ore:24},
 tondo:{n:"Sasso tondo",g:"sassi",f:()=>sasso(24,15,R.roccia,1,{muschio:1}),r:.42},piatto:{n:"Pietra piatta",g:"sassi",f:()=>sasso(40,12,R.calda,2,{prof:u=>Math.pow(Math.max(0,1-u**6),.5),facce:7}),r:.6},largo:{n:"Roccia larga",g:"sassi",f:()=>sasso(50,28,R.roccia,3,{muschio:1,facce:14}),r:.8},
 alto:{n:"Roccia alta",g:"sassi",f:()=>sasso(26,46,R.roccia,4,{facce:14,muschio:1,prof:u=>Math.pow(Math.max(0,1-Math.abs(u+.1)**2.2),.42)*(1-u*.16)}),r:.45},trio:{n:"Tre pietre",g:"sassi",f:trio,r:.8},pila:{n:"Sassi in equilibrio",g:"sassi",f:pila,r:.35},passo:{n:"Pietra da passo",g:"sassi",f:passo,r:0,piano:1,su:"tutto"},ciottolo:{n:"Ciottolo",g:"sassi",f:()=>sasso(11,7,R.calda,6,{facce:4}),r:.15},
 lanterna:{n:"Lanterna di pietra",g:"decori",f:lanterna,r:.35,luce:["#ffb45a",3.4]},neve:{n:"Lanterna bassa",g:"decori",f:neve,r:.5,luce:["#ffb45a",3.2],su:"tutto"},andon:{n:"Lume di carta",g:"decori",f:andon,r:.25,luce:["#ffc46a",2.700]},pagoda:{n:"Pagoda",g:"decori",f:pagoda,r:.55},torii:{n:"Torii",g:"decori",f:torii,r:0,su:"tutto"},
 ponte:{n:"Ponte rosso",g:"decori",f:ponte,r:0,su:"tutto",ponte:1},ponticello:{n:"Ponte di pietra",g:"decori",f:ponticello,r:0,su:"tutto",ponte:1},shishi:{n:"Fontana di bambù",g:"decori",f:shishi,r:.5,pose:3},vasca:{n:"Vasca di pietra",g:"decori",f:vasca,r:.5},
 panca:{n:"Panca",g:"decori",f:panca,r:.6},ombrello:{n:"Ombrello rosso",g:"decori",f:ombrello,r:.25},recinto:{n:"Recinto",g:"decori",f:recinto,r:.4},campana:{n:"Campanella",g:"decori",f:campana,r:.2,v:.25},bandiere:{n:"Carpe al vento",g:"decori",f:bandiere,r:.2,v:.6},
 koi:{n:"Carpa koi",g:"decori",f:koi,r:0,su:"acqua",pesce:1,piano:1,asciutta:1}};

const fatti=new Map();
// quadro 0-2: stadio di crescita, posa o variante
export function sprite(k,q=0,g=0){const c=k+"."+q+"."+g;let s=fatti.get(c);if(!s){const o=COSE[k];s=o.f(q,g);if(g===3&&!o.asciutta&&!o.piano)innevata(s,o.g==="decori"?1.4:2);s.n=s.normali();fatti.set(c,s)}return s}

// ------------------------------------------------------------ BOTO in kimono
// vista: 0 fronte, 1 retro, 2 lato (verso destra). att: "porta", "versa", "rastrella"
export function boto(vista,att,n1,n2,batte){
 const k="boto"+[vista,att,n1,n2,batte];let s=fatti.get(k);if(s)return s;
 const W=64,X=32,t=new Tela(W,58),K=R.nero,A=R.acciaio,Y=9,lato=vista===2,retro=vista===1;
 const mezz=(y0,y1,a,b,f,l)=>{for(let y=y0;y<=y1;y++){const w=mischia(a,b,(y-y0)/Math.max(1,y1-y0));for(let x=Math.round(-w);x<Math.round(w);x++)t.p(X+x,Y+y,f((x+w)/(2*w),y-y0,x),l)}};
 const manica=(x0,x1,dy,front)=>{ // manica larga che scende dalla spalla alla mano
  t.poli([[X+x0,Y+18],[X+x0+(x1>x0?3:-3),Y+17],[X+x1,Y+25+dy],[X+x1-(x1>x0?1:-1),Y+34+dy],[X+x1-(x1>x0?6:-6),Y+35+dy],[X+x0,Y+27]],(x,y)=>tono(K,(front?3.4:2.4)-(x-X)/14+((x*3+y)%7===0?-1:0)));t.linea(X+x1,Y+26+dy,X+x1-(x1>x0?1:-1),Y+34+dy,"#cfc6b2")};
 const mano=(x,y)=>{t.r(X+x-2,Y+y-2,4,5,(i,j)=>tono(A,4.6-i*.8-j*.3));t.r(X+x-2,Y+y+3,4,1,n1,200)};
 const annaff=(x,y,versa,d)=>{ // innaffiatoio di rame col becco lungo; d: verso del becco
  const T=versa?.55:0,co=Math.cos(T),si=Math.sin(T)*d,p=(u,v,c)=>t.p(X+x+(u*d)*co-v*si,Y+y+(u*d)*si+v*co,c);
  for(let v=0;v<9;v+=.5)for(let u=-5;u<5;u+=.5)p(u,v,v<1?R.rame[1]:Math.floor(v)===3?R.rame[2]:tono(R.rame,4.6-(u*d+5)/10*3.2));
  for(let i=0;i<=11;i+=.4){p(4.5+i,6-i*.75,R.rame[4]);p(4.5+i,7-i*.75,R.rame[2])}for(let v=-2;v<3;v+=.5)p(15.500,-2.600+v,R.rame[v<0?5:3]);
  for(let g=0;g<=Math.PI;g+=.12)p(-Math.cos(g)*4.5,-Math.sin(g)*5,R.rame[3]);for(let g=-1.5;g<1.6;g+=.14)p(-5-Math.cos(g)*3,4+Math.sin(g)*3,R.rame[2])};
 const rastr=(x,d)=>{t.linea(X+x,Y+8,X+x+d*5,Y+45,R.canna[4]);t.linea(X+x+1,Y+8,X+x+1+d*5,Y+45,R.canna[2]);t.r(X+x+d*5-7,Y+44,15,2,(i,j)=>R.legno[4-j*2]);for(let i=0;i<5;i++)t.r(X+x+d*5-7+i*3.500,Y+46,1,3,R.legno[2])};
 if(att==="medita"){ // seduto a gambe incrociate, occhi chiusi, mani in grembo
  t.ell(X,Y+47,17,1.6,n1,150);t.poli([[X-9,Y+17],[X+9,Y+17],[X+10,Y+34],[X+18,Y+42],[X+15,Y+46],[X-15,Y+46],[X-18,Y+42],[X-10,Y+34]],(x,y)=>tono(K,3.500-(x-X+16)/32*2.7+(y>Y+37&&Math.abs((x-X)*.5)%4<1?-1:0)+(grana(x>>1,y>>2,5)-.5)*.7));
  for(const d of[-1,1])t.poli([[X+d*9,Y+18],[X+d*14,Y+27],[X+d*13,Y+36],[X+d*3,Y+39],[X+d*4,Y+33],[X+d*8,Y+30]],(x)=>tono(K,3.6-(x-X+14)/28*2.2));t.linea(X-3,Y+34,X-4,Y+39,"#cfc6b2");t.linea(X+2,Y+34,X+3,Y+39,"#cfc6b2");t.r(X-3,Y+35,6,4,(i,j)=>tono(A,4.4-j*.6-i*.2));t.r(X-3,Y+39,6,1,n1,200);t.linea(X-15,Y+46,X+15,Y+46,"#8d8676")}
 else{
 // disco luminoso alla base
 t.ell(X,Y+46,7,1.6,n1,255);
 if(lato){if(att==="rastrella")manica(3,10,0,false)}else if(retro){}
 // corpo: kimono nero che segue l'obelisco, chiuso sul davanti
 const b=lato?.78:1;
 mezz(17,44,11*b,7.5*b,(u,j,x)=>{const piega=!lato&&!retro&&x===Math.round(4-j*.22);return tono(K,3.700-u*3+(j<3?.5:0)-(piega?-1.2:0)+(grana(x>>1,j>>2,5)-.5)*.7)});
 mezz(43,44,7.8*b,7.6*b,()=>"#8d8676");
 // obi antracite con cordoncino
 mezz(28,33,9.8*b,9.3*b,(u,j)=>j===2||j===3?tono(["#5a4a2c","#8a713f","#c0a05c","#e8cf8e"],3.6-u*3):tono(["#1e2030","#2e3146","#454a64","#676d8a"],3.4-u*2.6));
 if(retro){t.r(X-5,Y+26,10,8,(i,j)=>tono(["#1e2030","#2e3146","#454a64","#676d8a"],3.600-i*.25-(j===0||j===7?-1:0)-(j===4?1.4:0)));t.r(X-1,Y+25,2,14,"#c0a05c")}
 }
 if(!lato&&!retro){for(let i=0;i<11;i++){const y=17+i;t.r(X-8+i*.75,Y+y,2,1,"#efe6d2");t.r(X-10+i*.75,Y+y,2,1,K[4]);if(i<9){t.r(X+6-i*.75,Y+y,2,1,i>7?K[4]:"#d6ccb6");t.r(X+8-i*.75,Y+y,2,1,K[4])}}
  for(let i=0;i<8;i++)for(let x=-6+i*.75;x<6-i*.75;x++)t.p(X+x+1,Y+17+i,i?A[1]:A[0])}
 if(lato)for(let i=0;i<10;i++)t.r(X+7-i*.35,Y+17+i,2,1,"#e2d8c2");
 // stemma sulla schiena e sul petto
 if(retro){t.ell(X,Y+21,2.4,2.2,"#d8cfbb");t.p(X,Y+21,K[1]);t.p(X-1,Y+20,K[1])}
 // testa: obelisco d'acciaio, visore, cappello, cristallo
 const h=lato?.9:1;t.r(X-Math.round(9*h),Y+16,Math.round(18*h),1,n1,255);
 mezz(3,15,10.5*h,9.5*h,(u)=>tono(A,3.3-u*3));mezz(0,2,6.5*h,10*h,(u,j)=>tono(A,5.2-u*2.4-j*.5));
 if(!retro){const x0=lato?-2:-9,x1=lato?10:9;for(let y=5;y<14;y++)for(let x=x0;x<x1;x++)if(!((y===5||y===13)&&(x===x0||x===x1-1)))t.p(X+x,Y+y,y===5?"#122034":"#050b16");
  const occhi=lato?[[2,2],[7,2]]:[[-6,3],[3,3]];occhi.forEach(([x,w])=>{if(batte)t.r(X+x,Y+9,w,1,n1,255);else{t.r(X+x,Y+7,w,4,n1,255);t.p(X+x,Y+7,"#ffffff",255)}});if(!lato){t.r(X-2,Y+12,4,1,n1,200)}}
 else{t.r(X-6,Y+6,12,1,A[0]);t.r(X-6,Y+9,12,1,A[0]);t.r(X-2,Y+12,4,1,n1,220)}
 for(let j=-3;j<=3;j++)for(let i=-3+Math.abs(j);i<=3-Math.abs(j);i++)t.p(X+i,Y-5+j,i+j<-1?"#ffffff":n2,i+j<-1?255:235);
 // braccia e attrezzo
 if(att==="medita"){}
 else if(lato){if(att==="rastrella"){rastr(15,1);manica(-1,13,-3,true);mano(15,25)}else{const v=att==="versa";manica(-2,11,v?-5:-1,true);annaff(16,v?20:29,v,1);mano(14,v?22:26)}}
 else{const s=retro?-1:1;manica(-8,-15,0,true);mano(-15,34);if(att==="rastrella"){rastr(16*s,s);manica(8,15,-3,true);manica(8*s,14*s,-3,true);mano(16*s,25)}else{const v=att==="versa";manica(8,15,v?-4:0,true);if(retro){annaff(-17,31,false,-1);mano(-15,32);mano(15,34)}else{annaff(18,v?25:31,v,1);mano(16,v?25:30)}}}
 t.bordo(.6);t.n=t.normali();fatti.set(k,t);return t}
export function dimentica(){for(const k of fatti.keys())if(k.startsWith("boto"))fatti.delete(k)}

// ------------------------------------------------------------ visitatori e fiori
// gatto: 0-3 cammina, 4 seduto, 5 si lecca, 6 dorme
function gatto_(f){const t=new Tela(30,20),P=["#3a2418","#8a4a22","#c9742e","#ee9f4c","#ffd08e"],c=(x,y)=>tono(P,3.300-(y-8)*.12+((x+(y>>2))%5===0?-1:0)+(grana(x,y)-.5)*.5),B="#fff2de";
 const testa=(x,y)=>{t.ell(x,y,4,3.3,c);t.poli([[x-4,y-2],[x-3,y-6],[x-.5,y-3]],P[2]);t.poli([[x+1,y-3],[x+3.5,y-6],[x+4.5,y-1]],P[2]);t.p(x+1,y-.5,"#1d2a18");t.p(x+3,y-.5,"#1d2a18");t.p(x+2,y+1,"#e88a8a");t.p(x+1,y+2,B);t.p(x+3,y+2,B)};
 if(f<4){t.ell(13,10,8,3.4,c);[[7,0],[10,1],[17,1],[20,0]].forEach(([x,k])=>{const d=Math.round(Math.sin(f*Math.PI/2+k*Math.PI)*2);t.linea(x,12,x+d,18,P[k?1:3]);t.linea(x+1,12,x+1+d,18,P[k?1:2]);t.p(x+d,18,B)});for(let i=0;i<9;i++)t.r(5-i*.35+Math.sin(i*.6+f)*.8,9-i,2,1,P[i>6?1:2]);testa(22,7)}
 else if(f<6){t.ell(12,13,5.500,5.500,c);t.ell(15,14,2.500,4.500,B);t.linea(14,14,14,18,P[3]);t.linea(17,14,17,18,P[3]);t.p(14,18,B);t.p(17,18,B);for(let i=0;i<9;i++)t.r(8-Math.sin(i*.35)*5,18-i*.5,2,1,P[2]);testa(15,f===5?8:6)}
 else{t.ell(14,14,9,4.500,c);t.ell(20,14,4,3,c);t.p(21,14,P[0]);t.p(22,14,P[0]);t.poli([[18,12],[19,9],[21,11]],P[2]);for(let i=0;i<13;i++)t.p(6+i,17+Math.sin(i*.25),P[1])}
 return t.bordo(.55)}
// gru: 0 ferma, 1 becca, 2-4 vola
function gru_(f){const t=new Tela(46,42),B=["#8d9bb5","#b9c6da","#e3eaf4","#ffffff"],N="#1c2130",c=(x,y)=>tono(B,3.4-(y-18)*.16+(grana(x,y)-.5)*.6);
 if(f<2){t.linea(21,27,21,40,"#3a3f4c");t.linea(25,27,25,40,"#3a3f4c");t.r(21,40,4,1,"#3a3f4c");t.r(25,40,4,1,"#3a3f4c");t.ell(22,22,8.500,5,c);t.poli([[9,20],[18,20],[15,28],[7,28]],N);const C=f?[[29,20],[34,23],[36,30],[37,35]]:[[28,19],[31,13],[29,8],[31,4]];for(let i=0;i<3;i++){t.linea(...C[i],...C[i+1],i>0?N:B[3]);t.linea(C[i][0]+1,C[i][1],C[i+1][0]+1,C[i+1][1],i>0?N:B[2])}const [x,y]=C[3];t.ell(x,y,2.200,1.8,B[3]);t.r(x-1,y-2,3,1,"#e0343a");f?t.linea(x+1,y+1,x+3,y+6,"#c9b06a"):t.linea(x+2,y,x+8,y+1,"#c9b06a")}
 else{const a=[-14,-2,9][f-2];t.linea(10,23,0,25,"#3a3f4c");t.ell(20,21,9,3.4,c);t.linea(28,20,40,18,N);t.linea(28,21,40,19,B[2]);t.ell(41,18,2,1.6,B[3]);t.p(41,16.500,"#e0343a");t.linea(43,18,45,19,"#c9b06a");t.poli([[16,20],[25,20],[20,20+a],[9,20+a*1.15]],(x,y)=>Math.abs(y-20)>Math.abs(a)*.62?N:c(x,y))}
 return t.bordo(.7)}
const serie=(nome,f)=>q=>{const k=nome+q;let s=fatti.get(k);if(!s){s=f(q);s.n=s.normali();fatti.set(k,s)}return s};
export const gatto=serie("gatto",gatto_),gru=serie("gru",gru_);
// fiorellino delle abitudini: il colore distingue l'abitudine
const TINTE=[["#ff9ec7","#d6528f"],["#ffd35c","#d98a1f"],["#a9b8ff","#6470d8"],["#ff8f6b","#c9432f"],["#d7a6ff","#8f52cf"],["#f7f4ea","#b9b3cf"],["#7fe0d0","#2f9a94"]];
export function fiore(t,x,y,h,q,seme){const [a,b]=TINTE[q%TINTE.length],d=(seme%3)-1;t.linea(x,y,x+d,y-h,R.verde[3]);t.p(x+1,y-2,R.verde[4]);t.p(x-1,y-3,R.verde[4]);const X=x+d,Y=y-h,C="#fff3b0";t.p(x+2,y-3,R.verde[5]);t.p(x-2,y-4,R.verde[3]);
 const F=[[" ab ","abba","acca"," ab "," bb "],[" a a "," aaa ","aaaab"," abb ","  b  "],["  a  "," aaa ","aacab"," abb ","  b  "]][q%3];F.forEach((r,j)=>[...r].forEach((k,i)=>k!==" "&&t.p(X-2+i,Y-3+j,k==="a"?a:k==="b"?b:C)))}
// muro di cinta: intonaco chiaro, montanti di legno e tetto di tegole
export function muro(L,neve){const t=new Tela(L,58);t.r(0,17,L,37,(x,y)=>{const m=x%104;if(m<5)return tono(R.legno,3.6-m*.5);if(y>33)return tono(R.pietra,2.6+(grana(x>>3,y>>1)-.5)*2);const n=nube(x*.05,y*.09,2)*1.5+(grana(x,y)-.5)*.5-y*.02-(y<4?1.6:0);return tono(["#7d6f62","#a5957e","#c5b69a","#ddd1b5","#ece4cc"],2.5+n)});t.r(0,52,L,6,(x,y)=>tono(R.pietra,2.2-y*.3+(grana(x>>2,y,3)-.5)*1.5));
 t.r(0,3,L,14,(x,y)=>{const m=x%9;if(y>11)return tono(R.legno,1.6-(y-11)*.4);return tono(R.nero,(m<4?4.4-m*.6:1.8)-(y===10?-1:0)+(y%5===4?-1:0)+(grana(x,y)-.5)*.6)});t.r(0,0,L,3,(x,y)=>tono(R.nero,4.6-y*1.2));for(let x=2;x<L;x+=9)t.r(x-1,13,3,3,(i,j)=>tono(R.nero,4.4-i-j*.5));if(neve)t.r(0,0,L,9,(x,y)=>y<5+nube(x*.12,1)*4?(y>4+nube(x*.12,1)*3?"#b9c8e2":grana(x,y)>.9?"#ffffff":"#eef4fc"):null);t.n=t.normali();return t}
// siepe e boschetto oltre il muro
export function bosco(L,q,g){const t=new Tela(L,120),rn=caso(q+3),V=g===3?["#1c2c3a","#29414b","#3c5a5e","#5b7a78","#8fa8a8","#d5e2ec"]:g===2?R.ruggine:R.verde;if(q)for(let x=4;x<L;x+=7+rn()*9){const h=70+rn()*46;for(let y=0;y<h;y++){const n=y%13===0;t.r(x+Math.sin(y*.02+x)*2,119-y,3,1,(i)=>tono(R.bambu,n?1:3.4-i*1.1))}for(let k=0;k<14;k++){const y=119-h*(.45+rn()*.55),v=rn()<.5?-1:1;for(let i=0;i<9;i++)t.p(x+v*i,y+i*.5,tono(R.bambu,3.4-i*.2))}}
 for(let x=0;x<L;x+=13+rn()*12){const h=q?16+rn()*12:26+rn()*34;ciuffo(t,x,119-h*.45,15+rn()*8,h*.62,rn()<.3?R.pino:V,Math.round(x)+q);foglie(t,20,x,119-h*.5,15,h*.55,V,rn)}if(g===3)innevata(t,3);t.n=t.normali();return t}
export function stecche(L,neve){const t=new Tela(L,28);t.r(0,2,L,26,(x,y)=>{const m=x%5;return m===4?null:(y+(x/5|0)*4)%12===0?R.canna[1]:tono(R.canna,4-m*.9)});[7,20].forEach(y=>t.r(0,y,L,3,(x,j)=>x%17===0?R.canna[1]:tono(R.canna,4.7-j*1.5)));if(neve)innevata(t,1);t.bordo(.6);t.n=t.normali();return t}
