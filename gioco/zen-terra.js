// Il terreno del giardino zen: ghiaia con i solchi del rastrello, muschio e
// acqua. Tiene i dati (che si salvano) e li trasforma in due immagini: colore e
// rilievo. 1 unità = 24 pixel del terreno.
import {R,rgb,grana,nube,lim,mischia} from "./zen-pixel.js";
export const PP=24,LX=26,LZ=16,W=LX*PP,H=LZ*PP,CEL=4,GX=LX*CEL,GZ=LZ*CEL,PC=PP/CEL;
const TAU=Math.PI*2,NC=GX*GZ;
export const DIR=[...Array(8)].map((_,i)=>[Math.cos(i*Math.PI/4),Math.sin(i*Math.PI/4)]);
// punte: larghezza in pixel e distanza fra i solchi
export const RASTRELLI={f:{l:9,s:4},m:{l:21,s:5},l:{l:41,s:5},o:{l:21,s:5,onda:1},c:{s:5},x:{l:30,s:0}};
const b36=n=>Math.max(0,Math.min(1295,Math.round(n))).toString(36).padStart(2,"0");
const RAMPA=r=>r.map(rgb),MU=RAMPA(R.muschio),SH=RAMPA(R.calda),SR=RAMPA(R.roccia);
const GH={0:["#8d8272","#aea28d","#c9bda5","#dcd1ba","#ece3cf"],3:["#8b93a6","#aab2c0","#c6ccd6","#dde1e7","#f2f4f7"]};

export class Terra{
 constructor(stagione){this.g=stagione;this.gh=RAMPA(GH[stagione]||GH[0]);this.cel=new Uint8Array(NC);this.tratti=[];this.alt=new Uint8Array(W*H).fill(128);this.chi=new Uint16Array(W*H);
  this.dis=new Float32Array(W*H);this.arco=new Float32Array(W*H);this.sassi=[];this.colore=new Uint8Array(W*H*4);this.rilievo=new Uint8Array(W*H*4);this.flusso=new Uint8Array(NC*4);this.acqua=new Float32Array(NC);this.verde=new Float32Array(NC);this.sporco=null;this.celle()}
 // ------------------------------------------------------------ dati salvati
 scrivi(){let s="",i=0;while(i<NC){let j=i;while(j<NC&&this.cel[j]===this.cel[i])j++;s+=String.fromCharCode(97+this.cel[i])+(j-i>1?(j-i).toString(36).toUpperCase():"");i=j}return s}
 leggi(s){this.cel.fill(0);let i=0;for(const m of String(s||"").matchAll(/([a-k])([0-9A-Z]*)/g)){const n=m[2]?parseInt(m[2],36):1;this.cel.fill(m[1].charCodeAt(0)-97,i,Math.min(NC,i+n));i+=n}this.celle()}
 leggiTratti(a){this.tratti=[];this.alt.fill(128);this.chi.fill(0);for(const s of a||[]){if(typeof s!=="string"||!RASTRELLI[s[0]]||s.length<9)continue;const p=[];for(let i=1;i+3<s.length;i+=4)p.push([parseInt(s.slice(i,i+2),36),parseInt(s.slice(i+2,i+4),36)]);if(p.some(q=>isNaN(q[0]+q[1])))continue;this.inizia(s[0]);if(s[0]==="c")this.cerchio(p[0],p[1][0]);else{p.forEach(q=>this.punto(q,true));this.chiudi()}this.fine()}this.sporco=null}
 // toglie dalla memoria i tratti ormai coperti da altri
 pota(){const n=new Uint32Array(this.tratti.length+1);for(let i=0;i<W*H;i++)n[this.chi[i]]++;const m=new Uint16Array(this.tratti.length+1),v=[];let nx=false;this.tratti.forEach((t,i)=>{const lisc=t[0]==="x";if(n[i+1]>14&&!(lisc&&!nx)){if(!lisc)nx=true;v.push(t);m[i+1]=v.length}});
  if(v.length===this.tratti.length)return;for(let i=0;i<W*H;i++)if(this.chi[i]){const k=m[this.chi[i]];if(!k)this.alt[i]=this.chi[i]&&this.tratti[this.chi[i]-1][0]==="x"?128:this.alt[i];this.chi[i]=k}this.tratti=v}

 // ------------------------------------------------------------ rastrello
 inizia(tipo){this.t={tipo,...RASTRELLI[tipo],n:this.tratti.length+1,p:[],L:0,ult:null};this.tratti.push("");this.vecchio=null}
 tocca(x0,y0,x1,y1){const a=this.sporco;this.sporco=a?[Math.min(a[0],x0),Math.min(a[1],y0),Math.max(a[2],x1),Math.max(a[3],y1)]:[x0,y0,x1,y1]}
 // un pezzetto dritto: il profilo dipende dalla distanza dalla linea. Se il
 // tratto ripassa su se stesso vince il passaggio più recente.
 pezzo(a,b,primo){const t=this.t,m=t.l/2,x0=Math.max(0,Math.floor(Math.min(a[0],b[0])-m)),x1=Math.min(W-1,Math.ceil(Math.max(a[0],b[0])+m)),y0=Math.max(0,Math.floor(Math.min(a[1],b[1])-m)),y1=Math.min(H-1,Math.ceil(Math.max(a[1],b[1])+m)),dx=b[0]-a[0],dy=b[1]-a[1],l2=dx*dx+dy*dy;if(!l2)return;const l=Math.sqrt(l2),L=t.L,off=t.off||0;
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){let u=((x-a[0])*dx+(y-a[1])*dy)/l2;if(u>1.02||u<0&&primo)continue;u=lim(u,0,1);const d=Math.hypot(x-a[0]-dx*u,y-a[1]-dy*u);if(d>m)continue;const i=y*W+x,q=L+u*l;
   if(this.chi[i]===t.n&&!(d<this.dis[i]||q-this.arco[i]>t.l*1.4))continue;this.chi[i]=t.n;this.dis[i]=d;this.arco[i]=q;this.alt[i]=t.s?128-Math.cos(d/t.s*TAU)*118*(d>m-1.5?.4:1):128}
  t.L+=l;this.tocca(x0,y0,x1,y1)}
 linea(a,b){const t=this.t;if(!t.onda){this.pezzo(a,b,!t.ini);t.ini=1;return}
  // onde: si avanza lungo il percorso spostandosi di lato
  const l=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/l,ny=(b[0]-a[0])/l;for(let i=2;i<=l+.01;i+=2){t.via=(t.via||0)+2;const u=Math.min(1,i/l),s=Math.sin(t.via*.105)*9,q=[mischia(a[0],b[0],u)+nx*s,mischia(a[1],b[1],u)+ny*s];if(t.uo){this.pezzo(t.uo,q,!t.ini);t.ini=1}t.uo=q}}
 // punti in pixel del terreno; la linea passa per i punti medi, così curva dolcemente
 punto(q,ora){const p=this.t.p,u=p[p.length-1];q=[Math.round(lim(q[0],0,W-1)),Math.round(lim(q[1],0,H-1))];if(u&&Math.hypot(q[0]-u[0],q[1]-u[1])<(ora?.5:8))return false;p.push(q);const n=p.length;if(n<2)return true;const m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
  if(n===2){this.linea(p[0],m(p[0],p[1]));return true}const a=m(p[n-3],p[n-2]),c=p[n-2],b=m(p[n-2],p[n-1]),k=Math.max(2,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/4));let v=a;for(let i=1;i<=k;i++){const s=i/k,r=1-s,w=[r*r*a[0]+2*r*s*c[0]+s*s*b[0],r*r*a[1]+2*r*s*c[1]+s*s*b[1]];this.linea(v,w);v=w}return true}
 chiudi(){const p=this.t.p,n=p.length;if(n>1)this.linea([(p[n-2][0]+p[n-1][0])/2,(p[n-2][1]+p[n-1][1])/2],p[n-1])}
 // anteprima di cerchi e linee dritte: si ricomincia ogni volta dallo stato di prima
 riparti(){const t=this.t;if(!this.vecchio)this.vecchio={a:this.alt.slice(),c:this.chi.slice()};else{this.alt.set(this.vecchio.a);this.chi.set(this.vecchio.c);if(t.area)this.tocca(...t.area)}Object.assign(t,{p:[],L:0,ini:0,uo:null,via:0});t.area=null}
 cerchio(c,r){const t=this.t,s=t.s;r=Math.max(1,Math.round(r/s))*s+2;t.p=[[Math.round(c[0]),Math.round(c[1])],[Math.round(r),0]];const x0=Math.max(0,c[0]-r|0),x1=Math.min(W-1,Math.ceil(c[0]+r)),y0=Math.max(0,c[1]-r|0),y1=Math.min(H-1,Math.ceil(c[1]+r));
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const d=Math.hypot(x-t.p[0][0],y-t.p[0][1]);if(d>r)continue;const i=y*W+x;this.chi[i]=t.n;this.alt[i]=128-Math.cos(d/s*TAU)*118*(d>r-1.5?.4:1)}t.area=[x0,y0,x1,y1];this.tocca(x0,y0,x1,y1)}
 dritta(a,b){this.punto(a,true);this.punto(b,true);this.chiudi();const m=this.t.l/2+10;this.t.area=[Math.max(0,Math.min(a[0],b[0])-m|0),Math.max(0,Math.min(a[1],b[1])-m|0),Math.min(W-1,Math.max(a[0],b[0])+m|0),Math.min(H-1,Math.max(a[1],b[1])+m|0)]}
 fine(){const t=this.t;if(t.p.length<2){this.tratti.pop();this.t=null;return false}this.tratti[t.n-1]=t.tipo+t.p.map(q=>b36(q[0])+b36(q[1])).join("");this.t=null;this.vecchio=null;return true}

 // ------------------------------------------------------------ acqua e muschio
 pennella(x,z,r,v){const X=x*CEL,Z=z*CEL,q=r*CEL;let c=false;for(let j=Math.max(0,Math.floor(Z-q));j<=Math.min(GZ-1,Z+q);j++)for(let i=Math.max(0,Math.floor(X-q));i<=Math.min(GX-1,X+q);i++)if(Math.hypot(i+.5-X,j+.5-Z)<=q){const k=j*GX+i;if(this.cel[k]!==v){this.cel[k]=v;c=true}}
  if(c){this.celle();const m=PC*3;this.tocca(Math.max(0,(X-q)*PC-m|0),Math.max(0,(Z-q)*PC-m|0),Math.min(W-1,(X+q)*PC+m|0),Math.min(H-1,(Z+q)*PC+m|0))}return c}
 bagnato(x,z){const i=x*CEL|0,j=z*CEL|0;return i>=0&&j>=0&&i<GX&&j<GZ&&this.cel[j*GX+i]>1}
 // campi sfumati: servono per rive morbide, profondità e corrente
 celle(){const {cel,acqua,verde,flusso}=this,fx=new Float32Array(NC),fz=new Float32Array(NC);let n=0;for(let i=0;i<NC;i++){const v=cel[i];if(v>1)n++;acqua[i]=v>1?1:0;verde[i]=v===1?1:0;if(v>2){fx[i]=DIR[v-3][0];fz[i]=DIR[v-3][1]}}this.quanta=n;
  const b=(a,k)=>{const o=new Float32Array(NC);for(;k--;){for(let y=0;y<GZ;y++)for(let x=0;x<GX;x++){let s=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)s+=a[lim(y+j,0,GZ-1)*GX+lim(x+i,0,GX-1)]*(i||j?i&&j?1:2:4);o[y*GX+x]=s/16}a.set(o)}};b(acqua,1);b(verde,1);b(fx,3);b(fz,3);const p=acqua.slice();b(p,4);
  for(let i=0;i<NC;i++){flusso[i*4]=lim(128+fx[i]*150,0,255);flusso[i*4+1]=lim(128+fz[i]*150,0,255);flusso[i*4+2]=p[i]*255;flusso[i*4+3]=255}}
 campo(a,x,y){const X=lim(x/PC-.5,0,GX-1.001),Y=lim(y/PC-.5,0,GZ-1.001),i=X|0,j=Y|0,u=X-i,v=Y-j,k=j*GX+i;return (a[k]*(1-u)+a[k+1]*u)*(1-v)+(a[k+GX]*(1-u)+a[k+GX+1]*u)*v}

 // ------------------------------------------------------------ immagini
 // sassi: [x,z,mezza larghezza,profondità] in pixel. Attorno a ognuno la ghiaia
 // rastrellata gira in cerchio da sola.
 altezza(x,y){const i=y*W+x;if(!this.chi[i]||this.tratti[this.chi[i]-1]&&this.tratti[this.chi[i]-1][0]==="x")return this.alt[i];let m=22;for(const s of this.sassi){const dy=y-s[1];if(dy>s[3]+22||dy<-s[3]-22)continue;const e=Math.max(0,s[2]-s[3]),dx=Math.max(0,Math.abs(x-s[0])-e),d=Math.hypot(dx,dy)-s[3];if(d<m)m=d}return m<22?128-Math.cos((m-1)/5*TAU)*118*(m>20.5?.4:1):this.alt[i]}
 cuoci(area=[0,0,W-1,H-1]){const [x0,y0,x1,y1]=[Math.max(0,area[0]-2),Math.max(0,area[1]-2),Math.min(W-1,area[2]+2),Math.min(H-1,area[3]+2)],C=this.colore,N=this.rilievo,inv=this.g===3,w=x1-x0+3,hh=new Float32Array(w*(y1-y0+3));
  for(let y=y0-1;y<=y1+1;y++)for(let x=x0-1;x<=x1+1;x++)hh[(y-y0+1)*w+x-x0+1]=x<0||y<0||x>=W||y>=H?128:this.altezza(x,y);
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=(y*W+x)*4,g=grana(x,y),a=this.campo(this.acqua,x,y)+(nube(x*.16,y*.16,3)-.5)*.22,v=this.campo(this.verde,x,y)+(nube(x*.22,y*.22,4)-.5)*.42;let c,nx=0,ny=0,k=0,l=1;
   if(a>.5){const p=this.campo(this.acqua,x,y);c=SH[lim(1.4+nube(x*.12,y*.12,7)*2.2+(g-.5),0,4)|0];k=255;l=.9-p*.25}
   else if(a>.2){ // riva di ciottoli
    let d=9,e=9,q=0,ox=0,oy=0;const X=x/5.5,Y=y/4.6,I=Math.floor(X),J=Math.floor(Y);for(let j=-1;j<2;j++)for(let m=-1;m<2;m++){const px=I+m+.2+grana(I+m,J+j,5)*.6,py=J+j+.2+grana(I+m,J+j,6)*.6,s=Math.hypot(X-px,Y-py);if(s<d){e=d;d=s;q=grana(I+m,J+j,8);ox=X-px;oy=Y-py}else if(s<e)e=s}
    const z=(e-d<.16?.6:3.1+q*1.3-(ox+oy)*2.2);c=(q>.55?SH:SR)[lim(z,0,5)|0];nx=ox*1.1;ny=oy*1.1}
   else{const j=(y-y0+1)*w+x-x0+1,h=hh[j];
    if(v>.5){const n=nube(x*.09,y*.11,11)*2.4+nube(x*.3,y*.34,12)*1.6+(g-.5)*1.3-(v<.6?1.5:0);c=MU[lim(n+.3,0,5)|0];nx=(nube(x*.2,y*.2,13)-.5)*.9;ny=(nube(x*.2,y*.2,14)-.5)*.9;if(inv&&nube(x*.055,y*.07,21)*.8+nube(x*.25,y*.25,22)*.3>.5){c=g>.8?[205,217,236]:[238,243,250];nx*=.5;ny*=.5}}
    else{nx=(hh[j-1]-hh[j+1])/150;ny=(hh[j-w]-hh[j+w])/150;c=this.gh[lim(2.5+(h-128)/118*1.25+(g-.5)*1.5+(nube(x*.05,y*.05,15)-.5)*.9+(g>.985?-1.4:0),0,4)|0];if(v>.36)l=.78}}
   C[i]=c[0]*l;C[i+1]=c[1]*l;C[i+2]=c[2]*l;C[i+3]=255;N[i]=lim(128+nx*110,0,255);N[i+1]=lim(128+ny*110,0,255);N[i+2]=k;N[i+3]=255}}
}
