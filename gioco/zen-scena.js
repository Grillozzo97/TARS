// La scena del giardino zen: sprite in pixel art dentro uno spazio 3D, con sole
// e luna alla loro ora, lanterne, riflessi nell'acqua, profondità di campo.
import * as T from "../lib/three.module.min.js";
import {COSE,sprite,boto,gatto,gru,muro,bosco,stecche,fiore,Tela,R,rgb,grana,nube,lim,mischia,caso} from "./zen-pixel.js";
import {PP,LX,LZ,W,H,GX,GZ,CEL} from "./zen-terra.js";
const FOV=26,PI=Math.PI;

const COMUNE=`
uniform float uT,uVento,uNotte;uniform vec3 uSole,cSole,cAmb,cCielo,uBoto,cBoto;uniform vec2 uStira;uniform sampler2D tLuci,tOmbre;
varying vec2 vUv;varying vec3 vW;
// ingrandimento a pixel netti ma senza scalettature che tremano
vec4 netto(sampler2D t,vec2 uv,vec2 d){vec2 p=uv*d,s=floor(p+.5);return texture2D(t,(s+clamp((p-s)/max(fwidth(p),vec2(1e-4)),-.5,.5))/d);}
float ha(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float nu(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ha(i),ha(i+vec2(1,0)),f.x),mix(ha(i+vec2(0,1)),ha(i+vec2(1,1)),f.x),f.y);}
vec3 lanterne(vec3 w){return texture2D(tLuci,vec2(w.x/${LX}.,1.-w.z/${LZ}.)).rgb*1.4*exp(-max(w.y,0.)*.3)+cBoto*exp(-dot(w-uBoto,w-uBoto)*.55);}
vec3 luce(vec3 n,vec3 w,float ombra){return cAmb*(.8+.2*n.y)+cSole*max(dot(n,uSole),0.)*ombra+lanterne(w);}
`;
// Uno sprite "dritto" guarda sempre lo schermo, senza pendere ai bordi, ma la sua
// profondità è quella di un cartoncino verticale: così davanti e dietro tornano.
const VERT=`uniform float uT,uVento,v,seme;uniform vec2 uStira;varying vec2 vUv;varying vec3 vW;
void main(){vUv=uv;vec4 p=modelMatrix*vec4(position,1.);
#ifdef DRITTO
 float h=uv.y;p.x+=(sin(uT*1.1+seme)*.6+sin(uT*2.3+seme*2.)*.4)*v*uVento*h*h*.055;vW=p.xyz;
 vec4 b=modelMatrix*vec4(0.,0.,0.,1.);b.y=0.;vec4 a=viewMatrix*b;a.xy+=vec2(p.x-b.x,p.y);a=projectionMatrix*a;
 vec4 q=projectionMatrix*viewMatrix*vec4(p.x,p.y*uStira.x,p.z,1.);gl_Position=vec4(a.xy,q.z/q.w*a.w,a.w);
#else
 vW=p.xyz;p.y*=uStira.x;gl_Position=projectionMatrix*viewMatrix*p;
#endif
}`;
const SPRITE=COMUNE+`uniform sampler2D tC,tN;uniform vec2 dim;uniform float spento,velo,specchio,segna;uniform vec3 tinta;
void main(){vec2 uv=vUv;
#ifdef RIFLESSO
 uv.x+=floor(sin(vW.y*9.+uT*1.7+vW.x)*1.6)/dim.x*.8;if(uv.x<0.||uv.x>1.)discard;
#endif
 vec4 c=netto(tC,uv,dim);if(c.a<.5)discard;c.rgb/=c.a;vec4 q=texture2D(tN,uv);if(spento>.5&&q.a>.3)c.rgb=mix(c.rgb,vec3(.62,.58,.52)*(.35+c.g),.65);vec2 nn=(q.xy-.5)*2.;nn.x*=specchio;
 float acc=c.a>.9?q.a*(1.-spento):0.;
 #ifdef PIANO
 vec3 n=normalize(vec3(nn.x,1.,-nn.y));vec3 l=luce(n,vW,1.);
 #else
 // chi sta in piedi riceve anche la luce che rimbalza dal davanti
 vec3 n=normalize(vec3(nn.x*1.3,nn.y*1.1+.35,.75));vec3 l=cAmb*(.92+.2*n.y)+cSole*max(dot(n,normalize(vec3(uSole.xy,.75))),0.)*1.12+lanterne(vW);
 #endif
 // luce radente sul bordo rivolto al sole
 float orlo=pow(clamp(dot(nn,normalize(uSole.xy+vec2(0,.2))),0.,1.),2.)*.55;
 vec3 r=c.rgb*(l+cSole*orlo);
 #ifndef RIFLESSO
 r*=mix(.72,1.,smoothstep(0.,.35,vW.y+.05));
 #endif
 r=mix(r,c.rgb*(1.05+uNotte*.75),acc)*tinta;r=mix(r,vec3(.35,1.,1.),segna*(.22+.12*sin(uT*5.)));
 #ifdef RIFLESSO
 r=mix(r,cCielo,.18);
 #endif
 gl_FragColor=vec4(r,velo);
}`;
const SUOLO=COMUNE+`uniform sampler2D tC,tN,tF;uniform vec3 macchie[4];uniform float inv;uniform vec4 cerchio;
void main(){vec2 d=vec2(${W}.,${H}.);vec4 c=netto(tC,vUv,d),q=netto(tN,vUv,d);vec2 g=vec2(vW.x,vW.z);
 // le ombre delle chiome tremolano appena, a scatti di un pixel
 vec2 so=floor(vec2(nu(g*.7+uT*.35),nu(g*.7+9.-uT*.3))*3.-1.)/d*uVento;vec4 om=netto(tOmbre,vUv+so,d);float ombra=1.-om.r*.8;
 for(int i=0;i<4;i++){vec2 e=(g-macchie[i].xy)*vec2(1.,1.7);ombra*=1.-.55*step(length(e),macchie[i].z);}
 vec3 col;float a=1.;
 if(q.b>.5){vec2 p=floor(g*24.)/24.;vec4 f=texture2D(tF,vUv);vec2 v=(f.rg-.5)*2.;if(length(v)<.09)v=vec2(0.);float prof=f.b,k=length(v);
  float t0=fract(uT*.42),t1=fract(uT*.42+.5);
  float n0=nu(p*vec2(3.2,5.)-v*t0*3.4+t0*.2),n1=nu(p*vec2(3.2,5.)+17.-v*t1*3.4);float n=mix(n0,n1,abs(t0*2.-1.));
  float o=nu(p*vec2(1.3,2.6)+vec2(uT*.12,-uT*.09));n=mix(n*.45+o*.55,n,k);
  vec3 fondo=c.rgb*luce(vec3(0.,1.,0.),vW,ombra);vec3 basso=mix(vec3(.16,.44,.46),vec3(.05,.2,.32),smoothstep(.35,.95,prof));
  col=mix(fondo*.8,basso*(cAmb+cSole*.55+lanterne(vW)*.55),.45+.45*smoothstep(.3,.8,prof));col=mix(col,cCielo,.2+.2*smoothstep(.4,.9,prof));
  float cr=smoothstep(.66,.7,n);col+=cr*(cCielo*.32+cSole*.16+lanterne(vW)*.35)*(k>.1?1.:.7);
  // scintillio di sole, luna e lanterne
  float s=step(.985,ha(floor(g*vec2(24.,24.))+floor(uT*2.5)))*step(.5,o);col+=s*(cSole*.9+lanterne(vW))*ombra;
  float r=length((g-uBoto.xz)*vec2(1.,1.35));col+=cCielo*.35*step(.86,sin(r*13.-uT*6.))*smoothstep(1.5,.2,r);
  a=mix(.9,.56,smoothstep(.35,.7,prof));a=max(a,cr*.9);
 }else{vec2 m=(q.rg-.5)*2.3;vec3 n=normalize(vec3(m.x*1.3,1.,m.y*1.3));vec3 b=c.rgb*(1.-om.g*.34);col=b*luce(n,vW,ombra);col+=inv*step(.996,ha(floor(vUv*d)))*cSole*ombra*.7*step(.6,nu(g*3.+uT*.6));}
 if(cerchio.w>0.){float r=length(g-cerchio.xy);float l=smoothstep(.05,.02,abs(r-cerchio.z))*step(.35,fract(atan(g.y-cerchio.y,g.x-cerchio.x)*3.18+uT*.3));col=mix(col,cerchio.w>1.5?vec3(1.,.4,.35):vec3(.3,1.,1.),l*.85);}
 gl_FragColor=vec4(col,a);}`;
const QUADRO="varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}";
const FILTRO=`varying vec2 vUv;uniform sampler2D t;uniform vec2 passo;uniform float soglia;
void main(){vec3 s=vec3(0.);float p[5];p[0]=.227;p[1]=.1946;p[2]=.1216;p[3]=.054;p[4]=.0162;for(int i=-4;i<=4;i++){vec3 c=texture2D(t,vUv+passo*float(i)).rgb;if(soglia>0.)c*=smoothstep(soglia,soglia+.35,max(c.r,max(c.g,c.b)));s+=c*p[i<0?-i:i];}gl_FragColor=vec4(s,1.);}`;
const FINALE=`varying vec2 vUv;uniform sampler2D t,tS,tB;uniform float dof,uNotte,uT,bagliore,raggi;uniform vec3 cRaggi;
void main(){vec3 a=texture2D(t,vUv).rgb,s=texture2D(tS,vUv).rgb;float y=vUv.y-.46;float k=smoothstep(.24,.56,abs(y))*dof;vec3 c=mix(a,s,k);c+=texture2D(tB,vUv).rgb*bagliore;
 float r=vUv.x*1.5+vUv.y*.9;float f=sin(r*9.+uT*.05)*.5+sin(r*23.-uT*.08)*.3+.3;c+=cRaggi*max(f,0.)*raggi*smoothstep(.1,1.,vUv.y);
 float v=dot(vUv-.5,vUv-.5);c*=1.-v*(.75+uNotte*.35);c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.12);c=c*(1.03+.1*c)/(1.+.16*c*c);gl_FragColor=vec4(c,1.);}`;

const V=(a)=>new T.Vector3(a[0],a[1],a[2]),col=h=>{const c=rgb(h);return [c[0]/255,c[1]/255,c[2]/255]};
// stati della luce secondo l'altezza del sole in gradi: ambiente, sole, cielo
const CIELI=[[-14,[.2,.25,.47],[.24,.32,.56],[.07,.1,.24]],[-7,[.27,.29,.52],[.22,.26,.5],[.17,.17,.38]],[-1,[.44,.39,.56],[.5,.28,.34],[.62,.4,.5]],[6,[.5,.46,.55],[.92,.52,.28],[.95,.66,.5]],[18,[.5,.52,.58],[.7,.6,.44],[.68,.82,.92]],[40,[.53,.56,.59],[.64,.61,.52],[.56,.8,.95]]];
// altezza del sole per l'Italia centrale
export function sole(d){const g=(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(d.getFullYear(),0,0))/864e5,de=-.4093*Math.cos(2*PI*(g+10)/365),h=d.getUTCHours()+d.getUTCMinutes()/60+12.5/15,H_=(h-12)*PI/12,f=.733;return {alt:Math.asin(Math.sin(f)*Math.sin(de)+Math.cos(f)*Math.cos(de)*Math.cos(H_))*180/PI,ora:H_/PI*12}}

export class Scena{
 constructor(cv,terra,{n1,n2,stagione,fermo}){
  this.terra=terra;this.g=stagione;this.fermo=fermo;this.n1=n1;this.n2=n2;this.cv=cv;
  const r=this.R=new T.WebGLRenderer({canvas:cv,antialias:false,alpha:false,powerPreference:"high-performance"});r.setPixelRatio(1);r.outputColorSpace=T.LinearSRGBColorSpace;r.autoClear=false;
  this.s=new T.Scene();this.cam=new T.PerspectiveCamera(FOV,1,1,120);this.vista={x:LX/2,z:LZ/2,d:30};this.mira={...this.vista};
  const tela=(w,h)=>{const k=document.createElement("canvas");k.width=w;k.height=h;const t=new T.CanvasTexture(k);t.colorSpace=T.NoColorSpace;t.generateMipmaps=false;t.minFilter=t.magFilter=T.LinearFilter;return [k.getContext("2d"),t]};
  [this.cL,this.tL]=tela(LX*6,LZ*6);[this.cO,this.tO]=tela(W,H);this.tO.flipY=false;this.dati=[];
  this.U={uT:{value:0},uVento:{value:fermo?.2:1},uNotte:{value:0},uSole:{value:new T.Vector3(0,1,0)},cSole:{value:new T.Vector3()},cAmb:{value:new T.Vector3()},cCielo:{value:new T.Vector3()},uBoto:{value:new T.Vector3(0,-9,0)},cBoto:{value:new T.Vector3()},uStira:{value:new T.Vector2(1.3,1)},tLuci:{value:this.tL},tOmbre:{value:this.tO}};
  this.quad=new T.PlaneGeometry(1,1);this.quad.translate(0,.5,0);this.piatto=new T.PlaneGeometry(1,1);this.piatto.rotateX(-PI/2);
  this.tx=new Map();this.voci=new Map();this.prep=[];this.suolo();this.contorno();this.grani();this.post();
  this.bot=this.figura(1);this.gat=this.figura(1);this.gru=this.figura(1);this.gat.visible=this.gru.visible=false;this.spettro=null;this.mouse=new T.Vector2();this.rc=new T.Raycaster()}
 dato(a,w,h,lin=true){const t=new T.DataTexture(a,w,h,T.RGBAFormat);t.colorSpace=T.NoColorSpace;t.minFilter=t.magFilter=lin?T.LinearFilter:T.NearestFilter;t.flipY=false;t.needsUpdate=true;this.dati.push(t);return t}
 // immagini di uno sprite: una volta sola per tipo. Le righe vanno capovolte
 coppia(t){let q=this.tx.get(t);if(q)return q;const w=t.w,h=t.h,c=new Uint8Array(w*h*4),n=new Uint8Array(w*h*4);for(let y=0;y<h;y++){c.set(t.c.subarray(y*w*4,(y+1)*w*4),(h-1-y)*w*4);n.set(t.n.subarray(y*w*4,(y+1)*w*4),(h-1-y)*w*4)}for(let i=0;i<w*h;i++)if(!c[i*4+3])c[i*4]=c[i*4+1]=c[i*4+2]=0;q=[this.dato(c,w,h),this.dato(n,w,h,false)];this.tx.set(t,q);return q}
 mat(def={},piu={}){return new T.ShaderMaterial({vertexShader:VERT,fragmentShader:SPRITE,defines:def,side:T.DoubleSide,uniforms:{...this.U,tC:{value:null},tN:{value:null},dim:{value:new T.Vector2(1,1)},spento:{value:0},velo:{value:1},specchio:{value:1},segna:{value:0},tinta:{value:new T.Vector3(1,1,1)},v:{value:0},seme:{value:Math.random()*9}},...piu})}
 vesti(m,t){const u=m.material.uniforms;if(m.t===t)return;m.t=t;[u.tC.value,u.tN.value]=this.coppia(t);u.dim.value.set(t.w,t.h)}
 // un personaggio: sprite dritto più il suo riflesso
 figura(){const m=new T.Mesh(this.quad,this.mat({DRITTO:""}));const r=m.rif=new T.Mesh(this.quad,this.mat({DRITTO:"",RIFLESSO:""}));m.frustumCulled=r.frustumCulled=false;this.s.add(m,r);return m}
 posa(m,t,x,y,z,sp,visibile=true){this.vesti(m,t);this.vesti(m.rif,t);const w=t.w/PP,h=t.h/PP;m.scale.set(sp?-w:w,h,1);m.position.set(x,y,z);m.material.uniforms.specchio.value=m.rif.material.uniforms.specchio.value=sp?-1:1;m.rif.scale.set(sp?-w:w,-h,1);m.rif.position.set(x,-y,z);m.visible=visibile;m.rif.visible=visibile&&this.terra.quanta>0}

 suolo(){const t=this.terra;t.cuoci();t.sporco=null;this.tC=this.dato(t.colore,W,H);this.tN=this.dato(t.rilievo,W,H);this.tF=this.dato(t.flusso,GX,GZ);
  const m=this.mS=new T.ShaderMaterial({vertexShader:VERT,fragmentShader:SUOLO,transparent:true,uniforms:{...this.U,v:{value:0},seme:{value:0},tC:{value:this.tC},tN:{value:this.tN},tF:{value:this.tF},macchie:{value:[0,1,2,3].map(()=>new T.Vector3(0,0,0))},inv:{value:this.g===3?1:0},cerchio:{value:new T.Vector4()}}});
  const g=new T.PlaneGeometry(LX,LZ);g.rotateX(-PI/2);g.translate(LX/2,0,LZ/2);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setY(i,1-uv.getY(i)); // riga 0 dell'immagine = fondo del giardino
  const s=new T.Mesh(g,m);s.renderOrder=1;this.s.add(s)}
 aggiornaSuolo(){const t=this.terra;if(t.sporco){t.cuoci(t.sporco);t.sporco=null;this.tC.needsUpdate=this.tN.needsUpdate=true}}
 aggiornaAcqua(){this.tF.needsUpdate=true}
 fisso(t,x,y,z,o={}){const m=new T.Mesh(this.quad,this.mat(o.ry?{}:{DRITTO:""}));m.frustumCulled=false;this.vesti(m,t);m.scale.set(t.w/PP,t.h/PP,1);m.position.set(x,y,z);if(o.ry){m.rotation.y=o.ry}const u=m.material.uniforms;u.v.value=o.v||0;if(o.tinta)u.tinta.value.set(...o.tinta);this.s.add(m);return m}
 contorno(){const inv=this.g===3,L=(LX+14)*PP;
  this.fisso(muro(L,inv),LX/2,0,-.35);[[0,-2.2,.82],[1,-4.4,.62],[0,-6.6,.5]].forEach(([q,z,k],i)=>{const m=this.fisso(bosco(L+i*96,q,this.g),LX/2+i,0,z,{v:.6,tinta:[k,k,k*1.08]});m.scale.y*=1+i*.35});
  const st=stecche(LZ*PP+48,inv);this.fisso(st,-.3,0,LZ/2-.3,{ry:PI/2});this.fisso(st,LX+.3,0,LZ/2-.3,{ry:PI/2});
  // prato attorno e veranda di legno sul davanti
  const w=192,h=192,p=new Tela(w,h),r=R.muschio;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const n=(nube(x/w*18%18,y/h*18%18,4)+nube(x*.3,y*.3,5))*1.8+(grana(x,y)-.5);p.p(x,y,inv&&nube(x*.06,y*.06,6)+n*.12>.62?(grana(x,y,2)>.85?"#cfdaeb":"#e9eff8"):r[lim(n+.3,0,4)|0])}p.n=p.normali();
  const piano=(t,x0,z0,x1,z1,y,rip)=>{const g=new T.PlaneGeometry(1,1);g.rotateX(-PI/2);const m=new T.Mesh(g,this.mat({PIANO:""}));this.vesti(m,t);const u=m.material.uniforms;if(rip)[u.tC.value,u.tN.value].forEach(q=>{q.wrapS=q.wrapT=T.RepeatWrapping;q.needsUpdate=true});const uv=g.attributes.uv;for(let i=0;i<4;i++)uv.setXY(i,uv.getX(i)*(x1-x0)*PP/t.w,uv.getY(i)*(z1-z0)*PP/t.h);m.scale.set(x1-x0,1,z1-z0);m.position.set((x0+x1)/2,y,(z0+z1)/2);this.s.add(m);return m};
  piano(p,-14,-12,LX+14,0,-.01,1);piano(p,-14,0,0,LZ,-.01,1);piano(p,LX,0,LX+14,LZ,-.01,1);piano(p,-14,LZ,LX+14,LZ+14,-.01,1);
  const l=new Tela(192,96);for(let y=0;y<96;y++)for(let x=0;x<192;x++){const a=y/12|0,j=y%12,k=(x+a*71)%192,f=nube(x*.05+a*7,y*.9,3);l.p(x,y,R.legno[lim((j===0?4.6:j===11?.6:3.1)+(f-.5)*2-(k<1?2:0)+(grana(x,y)-.5)*.5,0,5)|0])}l.n=l.normali();piano(l,-1.2,LZ+.55,LX+1.2,LZ+4.55,.35,1);
  const b=new Tela(192,8);b.r(0,0,192,8,(x,y)=>R.legno[lim(3-y*.5+(grana(x>>3,y)-.5),0,4)|0]);b.n=b.normali()}

 // ------------------------------------------------------------ oggetti
 stadio(o){const c=COSE[o.k];if(!c.ore)return 0;const g=this.crescita(o)/c.ore;return g>=1?2:g>=.35?1:0}
 crescita(o){return (o.g||0)+(o.a?lim((Date.now()-o.a)/36e5,0,12):0)}
 imm(o){const c=COSE[o.k];return sprite(o.k,c.ore?this.stadio(o):c.pesce||c.piano?Math.abs([...o.id].reduce((a,q)=>a*31+q.charCodeAt(0)|0,7))%5:0,this.g)}
 sincronizza(O){const vivi=new Set();for(const o of O){vivi.add(o.id);let m=this.voci.get(o.id);const c=COSE[o.k];if(!m){if(c.piano){m=new T.Mesh(this.piatto,this.mat({PIANO:""},{transparent:!!c.pesce}));m.renderOrder=2;if(c.pesce)m.material.uniforms.velo.value=.86;this.s.add(m)}else m=this.figura();m.material.uniforms.v.value=c.v||0;if(m.rif){m.rif.material.uniforms.v.value=c.v||0;m.rif.material.uniforms.seme.value=m.material.uniforms.seme.value}this.voci.set(o.id,m)}
   m.o=o;const t=this.imm(o);if(c.piano){this.vesti(m,t);m.scale.set(t.w/PP*(o.m?-1:1),1,t.h/PP);if(!c.pesce)m.position.set(o.x,.012,o.z)}else{this.posa(m,t,o.x,0,o.z,o.m);m.rif.visible=this.vicinoAcqua(o)}}
  for(const [id,m] of this.voci)if(!vivi.has(id)){this.togli(m);this.voci.delete(id)}this.O=O;
  const t=this.terra,sa=O.filter(o=>COSE[o.k].g==="sassi"&&!COSE[o.k].piano).map(o=>{const s=this.imm(o),a=(s.w-4)/2;return [Math.round(o.x*PP),Math.round(o.z*PP-a*.3),a,Math.max(3,a*.42)]});
  // i solchi attorno ai sassi si rifanno solo dove un sasso è comparso o sparito
  const ch=q=>q.join(),A=new Set(t.sassi.map(ch)),B=new Set(sa.map(ch));for(const q of t.sassi.filter(q=>!B.has(ch(q))).concat(sa.filter(q=>!A.has(ch(q)))))t.tocca(q[0]-q[2]-24|0,q[1]-q[3]-24|0,q[0]+q[2]+24|0,q[1]+q[3]+24|0);t.sassi=sa;
  this.ombreVecchie=true;this.luciVecchie=true}
 togli(m){this.s.remove(m);m.material.dispose();if(m.rif){this.s.remove(m.rif);m.rif.material.dispose()}}
 vicinoAcqua(o){if(!this.terra.quanta)return false;const w=(this.voci.get(o.id)?.t?.w||24)/PP/2;for(let z=-.2;z<5;z+=.4)for(const x of[-w,0,w])if(this.terra.bagnato(o.x+x,o.z+z))return true;return false}
 // ombre di tutti gli oggetti su un solo foglio: rosso = ombra, verde = terra bagnata
 sagoma(t){if(t.nera)return t.nera;const k=t.canvas(),c=k.getContext("2d");c.globalCompositeOperation="source-in";c.fillStyle="#f00";c.fillRect(0,0,t.w,t.h);return t.nera=k}
 ombre(){const c=this.cO,s=this.U.uSole.value,k=1/Math.max(.42,s.y);let sx=-s.x*k,sz=Math.max(.28,s.z<0?-s.z*k:.28);const l=Math.hypot(sx,sz);if(l>1.5){sx*=1.5/l;sz*=1.5/l}c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation="source-over";c.fillStyle="#000";c.fillRect(0,0,W,H);c.imageSmoothingEnabled=false;
  for(const o of this.O||[]){const q=COSE[o.k];if(q.piano||o.k==="ninfea")continue;const t=this.imm(o),n=this.sagoma(t),X=o.x*PP,Z=o.z*PP;c.setTransform(o.m?-1:1,0,-sx,-sz,X+(o.m?t.w/2:-t.w/2)+t.h*sx,Z+t.h*sz-1);c.drawImage(n,0,0);
   // base scura, dove l'oggetto poggia
   if(!q.ponte&&o.k!=="torii"){c.setTransform(1,0,0,.4,X,Z-1);c.fillStyle="#f00";c.beginPath();c.arc(0,0,Math.min(t.w/2,(q.albero?.4:q.r||.2)*PP+3),0,7);c.fill()}}
  c.globalCompositeOperation="lighter";for(const o of this.O||[]){const h=o.a?(Date.now()-o.a)/36e5:99;if(h<12&&!COSE[o.k].su){c.setTransform(1,0,0,.62,o.x*PP,o.z*PP);c.fillStyle=`rgb(0,${Math.round(255*(1-h/14))},0)`;c.beginPath();for(let a=0;a<6.3;a+=.35){const r=PP*(.62+grana(a*9|0,o.id.length)*.22);c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.fill()}}
  this.tO.needsUpdate=true}
 luci(){const c=this.cL,n=this.notte;c.globalCompositeOperation="source-over";c.fillStyle="#000";c.fillRect(0,0,LX*6,LZ*6);c.globalCompositeOperation="lighter";
  for(const o of this.O||[]){const q=COSE[o.k];if(!q.luce)continue;const on=n>.12&&o.acc;const m=this.voci.get(o.id);if(m)m.material.uniforms.spento.value=m.rif.material.uniforms.spento.value=on?0:1;if(!on)continue;const r=q.luce[1]*6,x=o.x*6,z=o.z*6+1.5,g=c.createRadialGradient(x,z,0,x,z,r),[a,b,d]=rgb(q.luce[0]),f=k=>`rgba(${a},${b},${d},${k*Math.min(1,n*1.6)})`;g.addColorStop(0,f(.8));g.addColorStop(.3,f(.36));g.addColorStop(.65,f(.09));g.addColorStop(1,f(0));c.fillStyle=g;c.fillRect(x-r,z-r,r*2,r*2)}this.tL.needsUpdate=true}
 // aiuola delle abitudini: tre file di fiori ai piedi del muro
 fiori(L){(this.aiuola||[]).forEach(m=>this.togli(m));this.aiuola=[];this.fioriti=[];if(!L.length)return;const F=[0,1,2].map(()=>new Tela(LX*PP,26));const presi=new Set();
  for(const f of L){let s=f.seme>>>0,i=0;do{s=Math.imul(s,1664525)+1013904223>>>0;i=s%(3*88)}while(presi.has(i)&&presi.size<264);presi.add(i);const q=i%3,x=6+(i/3|0)*7+(s>>>9)%3;fiore(F[q],x,25,9+(s>>>12)%8,f.tinta,s>>>5);this.fioriti.push({x:x/PP,z:.3+q*.3,n:f.n,d:f.d})}
  F.forEach((t,q)=>{t.bordo(.75);t.n=t.normali();this.aiuola.push(this.fisso(t,LX/2,0,.3+q*.3,{v:.25}))})}
 // fantasma dell'oggetto da posare e cerchio a terra
 anteprima(k,x,z,m,ok){if(!k){if(this.spettro)this.spettro.visible=false;return}const c=COSE[k];let s=this.spettro;if(!s||s.piano!==!!c.piano){if(s){this.s.remove(s);s.material.dispose()}s=this.spettro=new T.Mesh(c.piano?this.piatto:this.quad,this.mat(c.piano?{PIANO:""}:{DRITTO:""},{transparent:true,depthWrite:false}));s.piano=!!c.piano;s.renderOrder=3;s.frustumCulled=false;this.s.add(s)}
  const t=sprite(k,c.ore?1:0,this.g);this.vesti(s,t);s.visible=true;const u=s.material.uniforms;u.velo.value=.72;u.spento.value=1;u.tinta.value.set(...(ok?[1,1,1]:[1.3,.45,.45]));if(c.piano)s.scale.set(t.w/PP*(m?-1:1),1,t.h/PP);else s.scale.set(t.w/PP*(m?-1:1),t.h/PP,1);s.position.set(x,c.piano?.03:0,z)}
 cerchio(x,z,r,q=1){this.mS.uniforms.cerchio.value.set(x,z,r||1,r?q:0)}
 segna(id){for(const [i,m] of this.voci)m.material.uniforms.segna.value=i===id?1:0}

 // ------------------------------------------------------------ particelle
 grani(){const N=this.N=420,g=new T.BufferGeometry();this.pp=new Float32Array(N*3);this.pc=new Float32Array(N*4);this.ps=new Float32Array(N);g.setAttribute("position",new T.BufferAttribute(this.pp,3));g.setAttribute("colore",new T.BufferAttribute(this.pc,4));g.setAttribute("lato",new T.BufferAttribute(this.ps,1));
  this.gr=[];const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{alt:{value:1},uStira:this.U.uStira},vertexShader:"attribute vec4 colore;attribute float lato;uniform float alt;uniform vec2 uStira;varying vec4 vC;void main(){vC=colore;vec4 p=vec4(position,1.);p.y*=uStira.x;p=viewMatrix*p;gl_Position=projectionMatrix*p;gl_PointSize=max(1.,lato*alt/-p.z);}",fragmentShader:"varying vec4 vC;void main(){gl_FragColor=vC;}"});
  this.pt=new T.Points(g,m);this.pt.frustumCulled=false;this.pt.renderOrder=4;this.s.add(this.pt)}
 grano(o){if(this.gr.length<this.N)this.gr.push({t:0,vx:0,vy:0,vz:0,g:0,l:1.5,...o})}
 muoviGrani(dt,luce){const G=this.gr;let j=0;for(const p of G){p.t+=dt;if(p.t>p.l)continue;p.vy-=p.g*dt;if(p.lib){p.vx+=(Math.random()-.5)*dt*3;p.vy+=(Math.random()-.5)*dt*2.4;p.vz+=(Math.random()-.5)*dt*3;p.vx*=1-dt;p.vy*=1-dt;p.vz*=1-dt;if(p.y<.3)p.vy+=dt}if(p.fo){p.vx=Math.sin(p.t*2+p.s)*.35+.25;p.vz=Math.cos(p.t*1.4+p.s)*.18}p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y<.02&&!p.lib){p.y=.02;p.vy=p.vx=p.vz=0;p.fo=0;if(p.goccia)continue}G[j++]=p}G.length=j;
  this.pc.fill(0);G.forEach((p,i)=>{this.pp.set([p.x,p.y,p.z],i*3);let a=Math.min(1,(p.l-p.t)*2,p.t*6);if(p.lib)a*=Math.max(0,Math.sin(p.t*2.2+p.s))**2;const k=p.lum?1.25:luce;this.pc.set([p.c[0]*k,p.c[1]*k,p.c[2]*k,a],i*4);this.ps[i]=(p.d||1)/PP});const g=this.pt.geometry;g.setDrawRange(0,G.length);for(const k in g.attributes)g.attributes[k].needsUpdate=true}

 // ------------------------------------------------------------ camera e puntatore
 misura(w,h,dens){this.w=w;this.h=h;const k=Math.min(dens,Math.sqrt(2.6e6/(w*h))),a=Math.max(2,Math.round(w*k)),b=Math.max(2,Math.round(h*k));this.R.setSize(a,b,false);this.pw=a;this.ph=b;this.cam.aspect=w/h;this.rt.setSize(a,b);const m=n=>[Math.max(1,a/n|0),Math.max(1,b/n|0)];this.s1.setSize(...m(3));this.s2.setSize(...m(3));this.b1.setSize(...m(6));this.b2.setSize(...m(6));this.pt.material.uniforms.alt.value=b/2/Math.tan(FOV/2*PI/180);this.limiti()}
 // tutto il giardino deve poter stare nello schermo
 limiti(){const t=Math.tan(FOV/2*PI/180),as=this.w/this.h;this.dMax=lim(Math.max(LX*.56/(t*as),LZ*.62/t*.8),30,as<1?74:46);this.dMin=14;for(const v of[this.vista,this.mira])v.d=lim(v.d,this.dMin,this.dMax)}
 pendenza(d){const k=lim((d-this.dMin)/(Math.min(this.dMax,44)-this.dMin),0,1);return (27+22*Math.sqrt(k))*PI/180}
 sposta(dx,dz){const v=this.mira;v.x=lim(v.x+dx,0,LX);v.z=lim(v.z+dz,-1,LZ+.5)}
 inquadra(dt){const v=this.vista,m=this.mira,k=1-Math.exp(-dt*9),t=Math.tan(FOV/2*PI/180),mx=Math.min(LX/2,m.d*t*this.cam.aspect*.86);m.x=lim(m.x,mx,LX-mx);v.x+=(m.x-v.x)*k;v.z+=(m.z-v.z)*k;v.d+=(m.d-v.d)*k;const p=this.pendenza(v.d);this.p=p;this.cam.position.set(v.x,Math.sin(p)*v.d+.8,v.z+Math.cos(p)*v.d);this.cam.lookAt(v.x,.8,v.z);this.cam.updateProjectionMatrix();this.cam.updateMatrixWorld();this.U.uStira.value.x=1/Math.cos(p)}
 raggio(x,y){this.mouse.set(x/this.w*2-1,1-y/this.h*2);this.rc.setFromCamera(this.mouse,this.cam);return this.rc.ray}
 terreno(x,y){const r=this.raggio(x,y),k=-r.origin.y/r.direction.y;return k>0?[r.origin.x+r.direction.x*k,r.origin.z+r.direction.z*k]:null}
 // oggetto sotto il dito: si guarda il pixel dello sprite, con un po' di tolleranza
 colpisci(x,y,tol=0){const r=this.raggio(x,y);let best=null,bz=-99;const prova=(t,X,Y,Z,sp,piano)=>{if(piano){const k=-r.origin.y/r.direction.y,px=r.origin.x+r.direction.x*k,pz=r.origin.z+r.direction.z*k;return Math.hypot(px-X,pz-Z)<.42+tol*.01}
   const [bx,by,k]=this.base(X,Z),u=(x-bx)/k*PP*(sp?-1:1)+t.w/2,v=t.h-((by-y)/k-Y)*PP;for(const [a,b] of tol?[[0,0],[tol,0],[-tol,0],[0,tol],[0,-tol]]:[[0,0]])if(t.pieno(Math.floor(u+a),Math.floor(v+b)))return true;return false};
  if(prova(this.bot.t,this.bot.position.x,this.bot.position.y,this.bot.position.z,this.bot.scale.x<0)){best="boto";bz=this.bot.position.z}
  for(const [,m] of this.voci){const c=COSE[m.o.k],z=c.piano?-50+m.position.z:m.position.z;if(z>bz&&prova(m.t,m.position.x,0,m.position.z,m.o.m,c.piano)){best=m.o;bz=z}}return best}
 // punto a terra sullo schermo e pixel per unità a quella distanza
 base(x,z){const v=new T.Vector3(x,0,z).applyMatrix4(this.cam.matrixWorldInverse),k=this.h/2/Math.tan(FOV/2*PI/180)/-v.z;return [this.w/2+v.x*k,this.h/2-v.y*k,k]}
 schermo(x,y,z){const [a,b,k]=this.base(x,z);return [a,b-y*k]}

 // ------------------------------------------------------------ ora del giorno
 ora(d){const s=sole(d),e=s.alt;let i=1;while(i<CIELI.length-1&&CIELI[i][0]<e)i++;const A=CIELI[i-1],B=CIELI[i],k=lim((e-A[0])/(B[0]-A[0]),0,1),m=n=>A[n].map((q,j)=>mischia(q,B[n][j],k));const U=this.U;U.cAmb.value.set(...m(1));U.cSole.value.set(...m(2));U.cCielo.value.set(...m(3));
  this.alt=e;const n=this.notte=lim((3-e)/9,0,1);U.uNotte.value=n;
  // di giorno la luce segue il sole, di notte la luna: sempre un po' alle spalle, per ombre lunghe verso chi guarda
  const di=e>-4,x=di?lim(s.ora/5,-1,1):-.55,y=di?mischia(.35,1.1,lim(e/45,0,1)):.85;U.uSole.value.set(x*.9,y,-.35).normalize();const c=col(this.n1);U.cBoto.value.set(...c).multiplyScalar(.12+n*.17);
  this.fin.uniforms.bagliore.value=.35+n*.75;this.fin.uniforms.raggi.value=lim(1-Math.abs(e-9)/14,0,1)*.075;this.fin.uniforms.cRaggi.value.copy(U.cSole.value);this.ombreVecchie=this.luciVecchie=true}

 // ------------------------------------------------------------ immagine finale
 post(){const o={depthBuffer:false,type:T.UnsignedByteType,magFilter:T.LinearFilter,minFilter:T.LinearFilter};this.rt=new T.WebGLRenderTarget(4,4,{...o,depthBuffer:true});[this.s1,this.s2,this.b1,this.b2]=[0,0,0,0].map(()=>new T.WebGLRenderTarget(4,4,o));
  this.oc=new T.OrthographicCamera(-1,1,1,-1,0,1);this.q=new T.Mesh(new T.PlaneGeometry(2,2));this.q.frustumCulled=false;this.qs=new T.Scene();this.qs.add(this.q);const op={vertexShader:QUADRO,depthTest:false,depthWrite:false};
  this.fil=new T.ShaderMaterial({...op,fragmentShader:FILTRO,uniforms:{t:{value:null},passo:{value:new T.Vector2()},soglia:{value:0}}});
  this.fin=new T.ShaderMaterial({...op,fragmentShader:FINALE,uniforms:{t:{value:this.rt.texture},tS:{value:this.s1.texture},tB:{value:this.b1.texture},dof:{value:1},uNotte:this.U.uNotte,uT:this.U.uT,bagliore:{value:.5},raggi:{value:0},cRaggi:{value:new T.Vector3()}}})}
 filtra(da,a,x,y,s){const u=this.fil.uniforms;u.t.value=da.texture;u.passo.value.set(x/a.width,y/a.height);u.soglia.value=s;this.q.material=this.fil;this.R.setRenderTarget(a);this.R.render(this.qs,this.oc)}
 disegna(dt){this.U.uT.value+=dt;this.inquadra(dt);this.aggiornaSuolo();if(this.luciVecchie){this.luciVecchie=false;this.luci()}if(this.ombreVecchie){this.ombreVecchie=false;this.ombre()}
  const R_=this.R,c=this.U.cCielo.value;this.muoviGrani(dt,lim(this.U.cAmb.value.y+this.U.cSole.value.y*.6,.3,1.1));R_.setRenderTarget(this.rt);R_.setClearColor(new T.Color(c.x*.6,c.y*.6,c.z*.65),1);R_.clear();R_.render(this.s,this.cam);
  this.filtra(this.rt,this.s2,1.15,0,0);this.filtra(this.s2,this.s1,0,1.15,0);this.filtra(this.s1,this.b2,1.6,0,.72);this.filtra(this.b2,this.b1,0,1.6,0);this.q.material=this.fin;R_.setRenderTarget(null);R_.render(this.qs,this.oc)}
 foto(){this.disegna(0);return new Promise(r=>this.cv.toBlob(r,"image/png"))}
 chiudi(){this.dati.forEach(t=>t.dispose());[this.tL,this.tO,this.rt,this.s1,this.s2,this.b1,this.b2,this.quad,this.piatto].forEach(t=>t.dispose());this.s.traverse(m=>{if(m.material)m.material.dispose();if(m.geometry)m.geometry.dispose()});this.R.dispose();this.R.forceContextLoss()}
}
