// Combattants : chargement, matière, squelette et résolution des poses
import * as THREE from 'three';
import {MeshoptDecoder as MD} from '../lib/meshopt_decoder.mjs';
const {sin,cos,sqrt,abs,min,max,PI,atan2}=Math;
const OS={bas:0,ven:1,tho:2,cou:3,tet:4,clG:5,brG:6,avG:7,maG:8,clD:9,brD:10,avD:11,maD:12,cuG:13,tiG:14,piG:15,cuD:16,tiD:17,piD:18,mac:19,q1:20,k1:25,aiG:29,aiD:30,c1:31,c2:32};
// ---------- détails de surface (tableau de textures) ----------
let det=null;
export function details(){if(det)return det;const N=256,L=10,D=new Uint8Array(N*N*L*4);
  const h=(x,y)=>{x&=255;y&=255;let n=(x*374761393+y*668265263)|0;n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967295};
  const br=(x,y,f)=>{x=x*f/N;y=y*f/N;const X=Math.floor(x),Y=Math.floor(y);let a=x-X,b=y-Y;a=a*a*(3-2*a);b=b*b*(3-2*b);const q=(i,j)=>h(((X+i)%f+f)%f+f*7,((Y+j)%f+f)%f+f*3);return(q(0,0)*(1-a)+q(1,0)*a)*(1-b)+(q(0,1)*(1-a)+q(1,1)*a)*b};
  const cel=(x,y,f,a=1)=>{x=x*f/N;y=y*f/N;const X=Math.floor(x),Y=Math.floor(y);let p=9,s=9,id=0;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const u=((X+i)%f+f)%f,v=((Y+j)%f+f)%f,d=Math.hypot(X+i+.5+(h(u+31,v+f)-.5)*a-x,Y+j+.5+(h(u+f,v+77)-.5)*a-y);if(d<p){s=p;p=d;id=h(u,v)}else if(d<s)s=d}return[p,s,id]};
  const H=[(x,y)=>{const c=cel(x,y,40);return .6*min(1,(c[1]-c[0])*2.2)+.35*br(x,y,16)+.15*br(x,y,96)},
    (x,y)=>{const f=2*PI*20/N,a=sin(x*f),b=sin(y*f),k=(Math.floor(x*20/N*2)+Math.floor(y*20/N*2))&1;return .45+.4*(k?abs(a):abs(b))+.2*br(x,y,8)+.1*br(x,y,128)},
    (x,y)=>{const c=cel(x,y,26);return .75*min(1,(c[1]-c[0])*3)+.25*br(x,y,10)+.12*br(x,y,64)},
    (x,y)=>.55+.25*(br(x,y*1,4)-.5)+.22*(br(x*1,y,128)-.5)+(h(Math.floor(y/2),9)>.93?-.25*br(x,y,8):0),
    (x,y)=>{const w=br(x,y,6)*26;return .5*br(x+w,y*.25*4>0?y/1:y,12)+.75*abs(sin((x+w+br(x,y,20)*9)*2*PI*24/N))*br(x,y,16)+.1},
    (x,y)=>{const c=cel(x,y,14,.5);return min(1,(c[1]-c[0])*2.4)*(.75+.25*c[2])+.08*br(x,y,64)},
    (x,y)=>{const c=cel(x,y,9);return .35*min(1,(c[1]-c[0])*4)+.4*br(x,y,14)+.25*br(x,y,48)+.18*br(x,y,120)},
    (x,y)=>.5+.12*br(x,y,8),()=>.5,
    (x,y)=>{const w=br(x,y,5)*14;return .25+.6*abs(sin((x+w)*2*PI*30/N))+.25*br(x+w,y,40)}];
  const F=[1.3,1.5,1.9,.8,2.4,2.6,3.2,.3,0,2.2],hh=new Float32Array(N*N);
  for(let l=0;l<L;l++){let m=0;for(let y=0;y<N;y++)for(let x=0;x<N;x++)m+=hh[x+N*y]=H[l](x,y);m/=N*N;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const o=(x+N*(y+N*l))*4,a=hh[(x+1)%N+N*y]-hh[(x+N-1)%N+N*y],b=hh[x+N*((y+1)%N)]-hh[x+N*((y+N-1)%N)];D[o]=128+max(-127,min(127,-a*F[l]*127));D[o+1]=128+max(-127,min(127,-b*F[l]*127));D[o+2]=max(0,min(255,128+(hh[x+N*y]-m)*255));D[o+3]=255}}
  det=new THREE.DataArrayTexture(D,N,N,L);det.wrapS=det.wrapT=THREE.RepeatWrapping;det.minFilter=THREE.LinearMipmapLinearFilter;det.magFilter=THREE.LinearFilter;det.generateMipmaps=true;det.anisotropy=4;det.needsUpdate=true;return det}
export const RIM={c:new THREE.Color('#9fc4ff'),f:{value:1}};
function matiere(det1){const U={uDet:{value:details()},uRim:{value:RIM.c},uAt:{value:null},uAtF:{value:0},uTy:{value:1.685},uRimF:RIM.f,uFlash:{value:new THREE.Color(0,0,0)},uTeinte:{value:new THREE.Vector4(1,1,1,0)},uHue:{value:0},uEmi:{value:1},uAlpha:{value:1},uDf:{value:det1?1:0}};
  const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:1,envMapIntensity:1});m.userData.U=U;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aM;attribute vec2 aE;varying vec3 vB,vBn;varying vec4 vM;varying float vE;flat varying float vL;').replace('#include <begin_vertex>','#include <begin_vertex>\nvB=position;vBn=normal;vM=aM;vE=aE.x;vL=floor(aM.x*255.+.5);');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
precision highp sampler2DArray;uniform sampler2DArray uDet;uniform vec3 uRim,uFlash;uniform vec4 uTeinte;uniform float uRimF,uHue,uEmi,uAlpha,uDf,uAtF,uTy;uniform sampler2D uAt;varying vec3 vB,vBn;varying vec4 vM;varying float vE;flat varying float vL;
float ech(float l){return l<.5?11.:l<1.5?26.:l<2.5?9.:l<3.5?6.:l<4.5?9.:l<5.5?9.:l<6.5?4.:l<7.5?5.:12.;}
vec3 teinte(vec3 c,float a){vec3 k=vec3(.57735);float co=cos(a);return c*co+cross(k,c)*sin(a)+k*dot(k,c)*(1.-co);}
float gDc;vec3 gDn;
vec4 vue(vec2 o,vec2 t,float e,vec2 q){vec2 p=o+t*.5+q*vec2(e,-e);p=clamp(p,o+1.,o+t-1.)/2048.;return texture2D(uAt,vec2(p.x,1.-p.y));}
vec3 fin(vec3 c){vec3 a=abs(vBn),b=vB;bool t=abs(b.x)<.177&&abs(b.y-uTy)<.225&&abs(b.z+.01)<.177;float sz=vBn.z<0.?-1.:1.,sx=vBn.x<0.?-1.:1.;vec4 z,x;
if(t){z=vue(vec2(sz>0.?0.:512.,1400.),vec2(512.,648.),1422.,vec2(b.x*sz,b.y-uTy));x=vue(vec2(sx>0.?1024.:1536.,1400.),vec2(512.,648.),1422.,vec2((-b.z-.01)*sx,b.y-uTy));}
else{z=vue(vec2(sz>0.?0.:900.,0.),vec2(900.,1400.),620.,vec2(b.x*sz,b.y-1.129));x=vue(vec2(1800.,sx>0.?0.:700.),vec2(248.,700.),310.,vec2((-b.z-.05)*sx,b.y-1.129));}
float wz=smoothstep(.16,.5,a.z)*smoothstep(.050,.022,abs(z.a*1.5-1.-b.z)),wx=smoothstep(.16,.5,a.x)*smoothstep(.050,.022,abs(x.a*1.5-.75-b.x))*(t?1.:.55);wz*=a.z*a.z;wx*=a.x*a.x;float w=wz+wx;return w<.01?c:mix(c,(z.rgb*wz+x.rgb*wx)/w,min(1.,w*3.));}`)
    .replace('#include <color_fragment>',`vec3 cB=clamp(vColor.rgb,0.,1.);if(uAtF>.5)cB=fin(cB);cB=pow(cB,vec3(2.2));if(uHue!=0.&&vL>.5)cB=max(teinte(cB,uHue),0.);
gDc=.5;gDn=vec3(0.);if(uDf>.5&&vL!=8.){float e=ech(vL);vec3 w=pow(abs(vBn)+1e-4,vec3(4.));w/=(w.x+w.y+w.z);vec4 a=texture(uDet,vec3(vB.zy*e,vL)),b=texture(uDet,vec3(vB.xz*e,vL)),c=texture(uDet,vec3(vB.xy*e,vL));gDc=a.b*w.x+b.b*w.y+c.b*w.z;gDn=vec3(0.,a.g-.502,a.r-.502)*w.x+vec3(b.r-.502,0.,b.g-.502)*w.y+vec3(c.r-.502,c.g-.502,0.)*w.z;}
cB*=mix(1.,.55+gDc*.9,vL<.5?.35:.75);diffuseColor.rgb=mix(cB,uTeinte.rgb*(dot(cB,vec3(.4))+.12),uTeinte.a);diffuseColor.a*=uAlpha;`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(vM.z+(.5-gDc)*.28,.05,1.);').replace('#include <metalnessmap_fragment>','float metalnessFactor=clamp(vM.w,0.,1.);')
    .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);vec3 bx=dFdx(vB),by=dFdy(vB);float qx=dot(gDn,bx)*max(1e-4,1./max(dot(bx,bx),1e-9)),qy=dot(gDn,by)*max(1e-4,1./max(dot(by,by),1e-9));vec3 g=dx*(dot(gDn,bx)/max(length(bx)*length(dx),1e-7))+dy*(dot(gDn,by)/max(length(by)*length(dy),1e-7));g=clamp(g,-1.5,1.5);vec3 nn=normal+g*(vL<.5?.55:1.);normal=dot(nn,nn)>1e-6?normalize(nn):normal;}`)
    .replace('#include <aomap_fragment>',`float oc=clamp(vM.y,0.,1.);reflectedLight.indirectDiffuse*=oc;reflectedLight.indirectSpecular*=oc*oc;reflectedLight.directSpecular*=smoothstep(.15,.6,oc);reflectedLight.directDiffuse*=mix(.6,1.,oc);
{float nv=clamp(dot(normal,normalize(vViewPosition)),0.,1.);float fr=pow(1.-nv,3.);vec3 up=normalize((viewMatrix*vec4(0.,.55,-1.,0.)).xyz);float bk=clamp(dot(normal,up)*.8+.35,0.,1.);totalEmissiveRadiance+=uRim*fr*bk*oc*uRimF*(.35+diffuseColor.rgb);if(vL<.5)totalEmissiveRadiance+=diffuseColor.rgb*vec3(.22,.05,.03)*pow(1.-nv,1.6)*oc;}
{float nv=clamp(dot(normal,normalize(vViewPosition)),0.,1.),f3=pow(1.-nv,3.);if(vL>.5&&vL<1.5)reflectedLight.indirectDiffuse*=1.+1.4*f3;
#if NUM_DIR_LIGHTS>0
vec3 Ld=directionalLights[0].direction,Lc=directionalLights[0].color;float nl=dot(normal,Ld);
if(vL<.5){float w=smoothstep(-.42,.18,nl)*(1.-smoothstep(.0,.55,nl));reflectedLight.directDiffuse+=diffuseColor.rgb*Lc*vec3(.115,.030,.012)*w*oc;}
if(vL>8.5){vec3 T=(viewMatrix*vec4(0.,1.,0.,0.)).xyz;T=normalize(T-normal*dot(T,normal)+1e-4)+normal*(gDc-.5)*.5;vec3 Hh=normalize(Ld+normalize(vViewPosition));float th=dot(normalize(T),Hh);float sp=pow(max(0.,1.-th*th),70.);reflectedLight.directSpecular+=Lc*(cB*1.6+.05)*sp*.55*clamp(nl+.35,0.,1.)*oc;}
#endif
}
totalEmissiveRadiance+=cB*clamp(vE,0.,1.)*uEmi*2.6;totalEmissiveRadiance+=uFlash;`)};
  m.customProgramCacheKey=()=>'perso2';return m}
// ---------- yeux ----------
const texYeux=new Map();
function yeuxTex(ir,bl,sp){const k=ir+bl+sp;if(texYeux.has(k))return texYeux.get(k);const c=document.createElement('canvas');c.width=256;c.height=256;const g=c.getContext('2d');g.fillStyle=bl;g.fillRect(0,0,256,256);for(let i=0;i<26;i++){g.strokeStyle='rgba(170,40,30,.16)';g.lineWidth=1;g.beginPath();const x=(i*41)%256;g.moveTo(x,256);g.quadraticCurveTo(x+8,150,x+((i*17)%20)-10,78);g.stroke()}
  const r1=sp?62:52;const G=g.createLinearGradient(0,16,0,r1);G.addColorStop(0,'#fff');G.addColorStop(0,ir);G.addColorStop(.75,ir);G.addColorStop(1,'#08080a');g.fillStyle=G;g.fillRect(0,0,256,r1);g.globalAlpha=.35;for(let i=0;i<90;i++){g.fillStyle=i%2?'#fff':'#000';g.fillRect(i*2.9,20,1.2,r1-26)}g.globalAlpha=1;g.fillStyle='#050506';if(sp){for(let x=0;x<256;x++){const a=x/256*2*PI;const r=min(r1-6,7/max(.12,abs(cos(a))));g.fillRect(x,0,1,r)}}else g.fillRect(0,0,256,21);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;texYeux.set(k,t);return t}
// ---------- fichiers ----------
const cache=new Map();
const chargeAt=id=>fetch('persos/'+id+'.webp').then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>createImageBitmap(b,{premultiplyAlpha:'none',imageOrientation:'flipY',colorSpaceConversion:'none',...(charge.max<2048?{resizeWidth:charge.max,resizeHeight:charge.max,resizeQuality:'high'}:{})})).then(i=>{const t=new THREE.Texture(i);t.flipY=false;t.premultiplyAlpha=false;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=4;t.needsUpdate=true;return t}).catch(()=>null);
export function charge(id){if(!cache.has(id))cache.set(id,(async()=>{const at=charge.max?chargeAt(id):null;await MD.ready;const r=await fetch('persos/'+id+'.bin');if(!r.ok)throw Error('perso '+id);let b=await r.arrayBuffer();const u=new Uint8Array(b);if(u[0]===0x1f&&u[1]===0x8b)b=await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const l=new DataView(b).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,l)));const V=new Uint8Array(H.n*28),I=new Uint8Array(H.i*4);MD.decodeVertexBuffer(V,H.n,28,new Uint8Array(b,4+l,H.v));MD.decodeIndexBuffer(I,H.i,4,new Uint8Array(b,4+l+H.v,H.x));
  const g=new THREE.BufferGeometry(),n=H.n,D=new DataView(V.buffer),P=new Float32Array(n*3),N=new Int8Array(n*4),C=new Uint8Array(n*4),M=new Uint8Array(n*4),E=new Uint8Array(n*4),S=new Uint8Array(n*4),W=new Uint8Array(n*4);
  for(let i=0;i<n;i++){const o=i*28;for(let k=0;k<3;k++){P[3*i+k]=H.mn[k]+D.getUint16(o+2*k,true)/65535*(H.mx[k]-H.mn[k]);N[4*i+k]=D.getInt8(o+8+k);C[4*i+k]=V[o+12+k]}C[4*i+3]=255;M[4*i]=V[o+6];M[4*i+1]=V[o+11];M[4*i+2]=V[o+15];M[4*i+3]=V[o+16];E[4*i]=V[o+17];for(let k=0;k<4;k++){S[4*i+k]=V[o+20+k];W[4*i+k]=V[o+24+k]}}
  g.setAttribute('position',new THREE.BufferAttribute(P,3));const na=new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(N,4),3,0,true);g.setAttribute('normal',na);g.setAttribute('color',new THREE.BufferAttribute(C,4,true));g.setAttribute('aM',new THREE.BufferAttribute(M,4,true));g.setAttribute('aE',new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(E,4),2,0,true));g.setAttribute('skinIndex',new THREE.BufferAttribute(S,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(W,4,true));
  g.setIndex(new THREE.BufferAttribute(new Uint32Array(I.buffer),1));return{H,g,at:await at}})().catch(e=>{cache.delete(id);throw e}));return cache.get(id)}
export function oublie(garde){for(const[k,p]of cache)if(!garde.includes(k)){cache.delete(k);p.then(o=>{o.g.dispose();o.at&&o.at.dispose()}).catch(()=>{})}}
// ---------- pose ----------
// 0-2 bassin x,y,z | 3 lacet 4 penche 5 roulis | 6-8 torse relatif | 9-11 tête | 12-14 main G | 15-17 main D | 18-20 pied G 21 pointe | 22-24 pied D 25 pointe | 26 bascule | 27 coude G 28 coude D | 29 genoux ouverts | 30 ailes | 31 salto
export const NP=32;
const v3=()=>new THREE.Vector3(),q4=()=>new THREE.Quaternion(),X=new THREE.Vector3(1,0,0),Y=new THREE.Vector3(0,1,0),Z=new THREE.Vector3(0,0,1);
const qa=q4(),qb=q4(),m1=new THREE.Matrix4(),t1=v3(),t2=v3(),t3=v3(),t4=v3(),t5=v3();
function corpsQ(o,yaw,lean,roll){o.setFromAxisAngle(Z,-lean);qa.setFromAxisAngle(X,roll);o.multiply(qa);qa.setFromAxisAngle(Y,yaw);return o.multiply(qa)}
function base(d,e,o){// quaternion du repère (d, e⊥, d×e)
  const a=t4.copy(e).addScaledVector(d,-e.dot(d));if(a.lengthSq()<1e-8)a.set(d.y,-d.x,0).addScaledVector(d,0);a.normalize();const c=t5.crossVectors(d,a);m1.makeBasis(d,a,c);return o.setFromRotationMatrix(m1)}
export class Combattant3D{
  constructor(don,opt={}){const{H,g}=don;this.H=H;this.J=H.J.map(p=>new THREE.Vector3(...p));this.E=H.e;this.grp=new THREE.Group();this.rig=new THREE.Group();this.grp.add(this.rig);
    this.os=H.J.map((p,i)=>{const b=new THREE.Bone();b.position.set(...p);this.rig.add(b);return b});const inv=this.J.map(p=>new THREE.Matrix4().makeTranslation(-p.x,-p.y,-p.z));
    this.mat=matiere(opt.detail!==false);this.U=this.mat.userData.U;if(don.at){this.U.uAt.value=don.at;this.U.uAtF.value=1}this.U.uTy.value=H.J[4][1]+.115;this.mesh=new THREE.SkinnedMesh(g,this.mat);this.mesh.frustumCulled=false;this.mesh.castShadow=true;this.mesh.receiveShadow=true;this.rig.add(this.mesh);this.sq=new THREE.Skeleton(this.os,inv);this.mesh.bind(this.sq,new THREE.Matrix4());
    if(H.yeux){const oe=opt.oeil||['#5a3a1c','#efeae4'];const G=new THREE.SphereGeometry(H.ry,24,18);G.rotateX(PI/2);const M=new THREE.MeshStandardMaterial({map:yeuxTex(oe[0],oe[1],oe[2]),roughness:.06,metalness:0,envMapIntensity:1.4});if(oe[3]){M.emissive=new THREE.Color(oe[0]);M.emissiveMap=M.map;M.emissiveIntensity=oe[3]}this.yeux=H.yeux.map(p=>{const m=new THREE.Mesh(G,M);m.position.set(p[0]-H.J[4][0],p[1]-H.J[4][1],p[2]-H.J[4][2]);this.os[4].add(m);return m})}
    const J=this.J;this.lb=[J[7].distanceTo(J[6]),J[8].distanceTo(J[7])];this.lj=[J[14].distanceTo(J[13]),J[15].distanceTo(J[14])];this.bras=this.lb[0]+this.lb[1];this.jambe=J[13].y-J[15].y;this.dq=J.map(()=>q4());
    // repères de repos des membres
    const B=(a,b,e)=>{const d=v3().subVectors(J[b],J[a]).normalize();return base(d,e,q4()).invert().clone()};const ar=new THREE.Vector3(0,0,-1),av=new THREE.Vector3(0,0,1);
    this.r0={6:B(6,7,ar),7:B(7,8,ar),10:B(10,11,ar),11:B(11,12,ar),13:B(13,14,av),14:B(14,15,av),16:B(16,17,av),17:B(17,18,av)};
    this.p=new Float32Array(NP);this.face=1;this.t=0;
    const ch=(ids,par,g,raid,am)=>({ids,par,g,raid,am,p:ids.map(i=>J[i].clone()),v:ids.map(()=>v3())});
    this.ch=[ch([20,21,22,23,24],0,.0,.16,.86),ch([25,26,27,28],2,.55,.05,.90),ch([31,32],4,.3,.12,.85)];this.dernX=null;this.dernY=0;this.main=[v3(),v3()];this.pied=[v3(),v3()];this.vent=0}
  setQ(i,q){this.os[i].quaternion.copy(q)}
  pose(p,dt,sol=true){const J=this.J,o=this.os,la=this.bras,lj=this.jambe;this.p.set(p);this.t+=dt;
    const Qp=corpsQ(this.dq[0],p[3],p[4],p[5]),Qc=corpsQ(this.dq[2],p[3]+p[6],p[4]+p[7],p[5]+p[8]),Qv=this.dq[1].copy(Qp).slerp(Qc,.5);
    const bas=o[0].position.set(p[0]*lj,J[0].y+p[1]*lj,p[2]*lj);
    const ch=J[15].y,pt=[t1.set(p[18]*lj,p[19]*lj+ch,p[20]*lj).clone(),t1.set(p[22]*lj,p[23]*lj+ch,p[24]*lj).clone()];
    const hanche=(i,d)=>d.subVectors(J[i],J[0]).applyQuaternion(Qp).add(bas);
    if(sol)for(let s=0;s<2;s++){if(p[19+4*s]>.03)continue;const h=hanche(s?16:13,t2),dx=h.x-pt[s].x,dz=h.z-pt[s].z,L=(this.lj[0]+this.lj[1])*.992,m=L*L-dx*dx-dz*dz;const ym=pt[s].y+(m>0?sqrt(m):0);if(h.y>ym)bas.y-=h.y-ym}
    o[1].position.subVectors(J[1],J[0]).applyQuaternion(Qp).add(bas);o[2].position.subVectors(J[2],J[1]).applyQuaternion(Qv).add(o[1].position);
    this.setQ(0,Qp);this.setQ(1,Qv);this.setQ(2,Qc);
    const Qh=corpsQ(this.dq[4],p[9],p[10],p[11]);o[3].position.subVectors(J[3],J[2]).applyQuaternion(Qc).add(o[2].position);const Qn=this.dq[3].copy(Qc).slerp(Qh,.5);this.setQ(3,Qn);o[4].position.subVectors(J[4],J[3]).applyQuaternion(Qn).add(o[3].position);this.setQ(4,Qh);
    o[19].position.subVectors(J[19],J[4]).applyQuaternion(Qh).add(o[4].position);this.setQ(19,Qh);
    // bras
    const ce=t1.set((J[6].x+J[10].x)/2,J[6].y,J[6].z).sub(J[2]).applyQuaternion(Qc).add(o[2].position).clone();
    for(let s=0;s<2;s++){const c=s?9:5,b=s?10:6,a=b+1,m=b+2,sg=s?-1:1;const ci=new THREE.Vector3(p[12+3*s],p[13+3*s],p[14+3*s]).multiplyScalar(la).add(ce);
      o[c].position.subVectors(J[c],J[2]).applyQuaternion(Qc).add(o[2].position);const ep=t2.subVectors(J[b],J[2]).applyQuaternion(Qc).add(o[2].position).clone();
      // la clavicule suit la main
      const v=t3.subVectors(ci,ep),l=v.length();const av2=v.clone().normalize().multiplyScalar(la*.09*min(1,max(0,l/la-.35)*1.5));av2.y+=max(0,v.y/la)*la*.05;const d0=t4.subVectors(ep,o[c].position).clone(),d1=d0.clone().add(av2).normalize();d0.normalize();qb.setFromUnitVectors(d0,d1).multiply(Qc);this.setQ(c,qb);ep.subVectors(J[b],J[c]).applyQuaternion(qb).add(o[c].position);
      o[b].position.copy(ep);const pol=new THREE.Vector3(-.55,-1+2*p[27+s],.0);const cote=t2.set(sg,0,-.25).applyQuaternion(Qc);pol.addScaledVector(cote,.75);this.ik(ep,ci,pol,this.lb,b,a,m);this.main[s].copy(o[m].position)}
    // jambes
    for(let s=0;s<2;s++){const c=s?16:13,sg=s?-1:1;const h=hanche(c,v3());o[c].position.copy(h);const av2=t2.set(0,0,1).applyQuaternion(Qp);const pol=new THREE.Vector3(.55+av2.x*.6,av2.y*.6,av2.z*.6);const cote=t3.set(sg,0,0).applyQuaternion(Qp);pol.addScaledVector(cote,.28+p[29]);this.ik(h,pt[s],pol,this.lj,c,c+1,c+2,1);
      const a=atan2(pol.x,pol.z);const q=q4().setFromAxisAngle(Y,a);qa.setFromAxisAngle(X,p[21+4*s]);q.multiply(qa);
      const hz=p[19+4*s];if(hz>.12){qb.copy(o[c+1].quaternion);qa.setFromAxisAngle(X,p[21+4*s]);qb.multiply(qa);q.slerp(qb,min(1,(hz-.12)*6))}this.setQ(c+2,q);this.pied[s].copy(o[c+2].position)}
    // bascule du corps entier
    const rb=p[26],sa=p[31],A=rb+sa,by=J[0].y,c0=by*1.02;this.rig.rotation.z=A;this.rig.position.set(sin(rb)*by*.6+(sa?sin(sa)*c0:0),sin(rb)**2*.13+max(0,-cos(rb))*0+(sa?(1-cos(sa))*c0:0),0);
    this.chaines(min(dt,.04),Qp,Qc,Qh);
    // ailes
    const bat=sin(this.t*(this.H.id==='frelonne'?60:3))*(this.H.id==='frelonne'?.35:.13)+p[30]*.5;for(let s=0;s<2;s++){const i=29+s;o[i].position.subVectors(J[i],J[2]).applyQuaternion(Qc).add(o[2].position);qb.setFromAxisAngle(Y,(s?-1:1)*(.35+bat));this.setQ(i,qa.copy(Qc).multiply(qb))}
    const E=this.E;this.grp.scale.set(E*this.face,E,E)}
  ik(a,c,pol,L,i,j,k){const d=t1.subVectors(c,a);let l=d.length();const M=(L[0]+L[1])*.998;if(l>M){d.multiplyScalar(M/l);l=M}const mi=abs(L[0]-L[1])+.02;if(l<mi){if(l<1e-4)d.set(0,-1,0),l=1;d.multiplyScalar(mi/l);l=mi}const u=d.clone().divideScalar(l);const x=(L[0]*L[0]-L[1]*L[1]+l*l)/(2*l),h=sqrt(max(0,L[0]*L[0]-x*x));const e=pol.clone().addScaledVector(u,-pol.dot(u));if(e.lengthSq()<1e-6)e.set(0,0,1);e.normalize();
    const g=this.os[j].position.copy(a).addScaledVector(u,x).addScaledVector(e,h);const f=this.os[k].position.copy(a).add(d);const d1=v3().subVectors(g,a).normalize(),d2=v3().subVectors(f,g).normalize();
    base(d1,e,qb).multiply(this.r0[i]);this.setQ(i,qb);base(d2,e,qb).multiply(this.r0[j]);this.setQ(j,qb);this.setQ(k,qb);this.dq[k].copy(qb)}
  chaines(dt,Qp,Qc,Qh){const g=this.grp.position;let sx=0,sy=0;if(this.dernX!==null){sx=(g.x-this.dernX)*this.face/this.E;sy=(g.y-this.dernY)/this.E;if(abs(sx)>1.2)sx=0}this.dernX=g.x;this.dernY=g.y;
    for(const c of this.ch){const Q=c.par===0?Qp:c.par===2?Qc:Qh,o=this.os,J=this.J,P=o[c.par].position;
      for(let n=0;n<c.ids.length;n++){const i=c.ids[n],repos=t1.subVectors(J[i],J[c.par]).applyQuaternion(Q).add(P);const p=c.p[n],v=c.v[n];if(n===0){p.copy(repos);}else{
          p.x-=sx*.9;p.y-=sy*.9;if(c.par===0)repos.x+=0,repos.z+=sin(this.t*2.1+n*.7)*.035*n;else if(c.par===2){repos.x+=(-.02*n+sin(this.t*3.2+n*1.1)*.018*n)-this.vent*.03*n;repos.y+=0}
          const k=c.raid*(60*dt);v.x+=(repos.x-p.x)*k;v.y+=(repos.y-p.y)*k-c.g*dt*.2;v.z+=(repos.z-p.z)*k;const am=Math.pow(c.am,60*dt);v.multiplyScalar(am);p.addScaledVector(v,60*dt*.35);if(p.distanceToSquared(repos)>1.2)p.copy(repos),v.set(0,0,0);
          const L=J[i].distanceTo(J[c.ids[n-1]]),a=c.p[n-1];t2.subVectors(p,a);const l=t2.length()||1;p.copy(a).addScaledVector(t2,L/l);if(this.rig.rotation.z===0&&p.y<.05)p.y=.05}
        o[i].position.copy(p)}
      for(let n=0;n<c.ids.length;n++){const i=c.ids[n],e=n===c.ids.length-1;const a=e?c.ids[n-1]:i,b=e?i:c.ids[n+1];if(a===undefined)continue;const d0=t1.subVectors(J[b],J[a]).applyQuaternion(Q).normalize(),d1=t2.subVectors(this.os[b].position,this.os[a].position).normalize();qb.setFromUnitVectors(d0,d1).multiply(Q);this.setQ(i,qb)}}}
  // position monde d'une main / d'un pied
  bout(i,o){return o.copy(this.os[i].position).applyMatrix4(this.rig.matrixWorld)}
  libere(){this.mat.dispose();this.sq.dispose();if(this.yeux)this.yeux.forEach(m=>{m.geometry.dispose();m.material.dispose()});this.grp.removeFromParent()}
}

charge.max=2048;
