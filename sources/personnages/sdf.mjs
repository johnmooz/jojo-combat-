// Champ de distance d'un personnage : primitives liées à des os + couches de vêtements
export const {abs,min,max,sqrt,sin,cos,exp,floor,PI,hypot,pow,atan2}=Math;
export const clamp=(x,a,b)=>x<a?a:x>b?b:x, mix=(a,b,t)=>a+(b-a)*t, ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
export const V=(x,y,z)=>[x,y,z],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>hypot(a[0],a[1],a[2]),norm=a=>{const l=len(a)||1;return mul(a,1/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],lerp=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
const h3=(x,y,z)=>{let n=(x*374761393+y*668265263+z*1440662683)|0;n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967295};
export function bruit(x,y,z){const X=floor(x),Y=floor(y),Z=floor(z);let a=x-X,b=y-Y,c=z-Z;a=a*a*(3-2*a);b=b*b*(3-2*b);c=c*c*(3-2*c);const f=(i,j,k)=>h3(X+i,Y+j,Z+k);return mix(mix(mix(f(0,0,0),f(1,0,0),a),mix(f(0,1,0),f(1,1,0),a),b),mix(mix(f(0,0,1),f(1,0,1),a),mix(f(0,1,1),f(1,1,1),a),b),c)*2-1}
export const fbm=(x,y,z,o=3)=>{let s=0,a=.5;for(let i=0;i<o;i++){s+=a*bruit(x,y,z);x*=2.03;y*=2.03;z*=2.03;a*=.5}return s};
export function cellule(x,y,z){const X=floor(x),Y=floor(y),Z=floor(z);let f1=9,f2=9,id=0;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(let k=-1;k<2;k++){const a=X+i,b=Y+j,c=Z+k,q=h3(a,b,c),dx=a+q-x,dy=b+h3(b,c,a+7)-y,dz=c+h3(c,a,b+13)-z,d=dx*dx+dy*dy+dz*dz;if(d<f1){f2=f1;f1=d;id=q}else if(d<f2)f2=d}return[sqrt(f1),sqrt(f2),id]}
export const hex=c=>typeof c==='string'?[parseInt(c.slice(1,3),16)/255,parseInt(c.slice(3,5),16)/255,parseInt(c.slice(5,7),16)/255]:c;
export const mixc=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
// matières : 0 peau 1 tissu 2 cuir 3 métal 4 fourrure 5 écailles 6 roche 7 lisse/brillant 8 lumineux 9 cheveux
export const RUG=[.55,.86,.5,.3,.82,.42,.9,.22,.5,.55],METAL=[0,0,0,1,0,0,0,0,0,0];

export class Corps{
  constructor(){this.P=[];this.neg=[];this.couches=[];this.k0=.03}
  // capsule conique
  cap(os,a,b,ra,rb=ra,o={}){const p={t:0,os,a,b,ra,rb,ab:sub(b,a),l2:0,k:o.k??this.k0,o,c:lerp(a,b,.5),R:0};p.l2=dot(p.ab,p.ab)||1e-9;p.R=sqrt(p.l2)/2+max(ra,rb);this.P.push(p);return p}
  // ellipsoïde, axes orientables par rot [rx,ry,rz]
  ell(os,c,r,o={}){const p={t:1,os,c,r,k:o.k??this.k0,o,R:max(...r),m:o.rot?mat(o.rot):null,rm:min(...r)};this.P.push(p);return p}
  boi(os,c,h,r,o={}){const p={t:2,os,c,h,r,k:o.k??this.k0,o,R:hypot(...h)+r,m:o.rot?mat(o.rot):null};this.P.push(p);return p}
  // fonction libre (f(p)->distance) avec sphère englobante
  lib(os,c,R,f,o={}){const p={t:3,os,c,R,f,k:o.k??this.k0,o};this.P.push(p);return p}
  creux(c,r,k=.008,rot){this.neg.push({t:1,c,r,k,R:max(...r),m:rot?mat(rot):null,rm:min(...r)})}
  creuxCap(a,b,r,k=.004){const p={t:0,a,b,ra:r,rb:r,ab:sub(b,a),k,c:lerp(a,b,.5),R:0};p.l2=dot(p.ab,p.ab)||1e-9;p.R=sqrt(p.l2)/2+r;this.neg.push(p)}
}
export function mat([x,y,z]){const a=cos(x),b=sin(x),c=cos(y),d=sin(y),e=cos(z),f=sin(z);return[c*e,c*f,-d,b*d*e-a*f,b*d*f+a*e,b*c,a*d*e+b*f,a*d*f-b*e,a*c]}// monde->local
const ap=(m,x,y,z)=>[m[0]*x+m[1]*y+m[2]*z,m[3]*x+m[4]*y+m[5]*z,m[6]*x+m[7]*y+m[8]*z];
export function dist(p,x,y,z){let X=x-p.c[0],Y=y-p.c[1],Z=z-p.c[2];
  if(p.t===0){const u=x-p.a[0],v=y-p.a[1],w=z-p.a[2];let h=(u*p.ab[0]+v*p.ab[1]+w*p.ab[2])/p.l2;h=h<0?0:h>1?1:h;const i=u-p.ab[0]*h,j=v-p.ab[1]*h,k=w-p.ab[2]*h;return sqrt(i*i+j*j+k*k)-(p.ra+(p.rb-p.ra)*h)}
  if(p.m)[X,Y,Z]=ap(p.m,X,Y,Z);
  if(p.t===1){const a=X/p.r[0],b=Y/p.r[1],c=Z/p.r[2],k0=sqrt(a*a+b*b+c*c),d=a/p.r[0],e=b/p.r[1],f=c/p.r[2],k1=sqrt(d*d+e*e+f*f);return k1<1e-6?-p.rm:k0*(k0-1)/k1}
  if(p.t===2){const a=abs(X)-p.h[0],b=abs(Y)-p.h[1],c=abs(Z)-p.h[2],o=sqrt(max(a,0)**2+max(b,0)**2+max(c,0)**2);return o+min(max(a,b,c),0)-p.r}
  return p.f(x,y,z)}
const sminp=(a,b,k)=>{if(k<=0)return min(a,b);const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25};
const smaxp=(a,b,k)=>-sminp(-a,-b,k);
// évalue le champ. L = {P,neg} sous-ensemble utile ; out reçoit matière/couleur si demandé
export function champ(B,L,x,y,z,out){let d=1e3;
  for(const p of L.P)if(!p.o.dur){d=sminp(d,dist(p,x,y,z),p.k)}
  for(const p of L.neg)if(!p.dur)d=smaxp(d,-dist(p,x,y,z),p.k);
  let src=null,da=null;
  if(B.couches.length&&d<.06){const z0=B.zone(x,y,z);for(const c of B.couches){const q=c.f(z0,x,y,z);if(q>0){const e=c.ep*min(1,q/.004)+(c.pli?c.pli(z0,x,y,z)*min(1,q/.02):0);if(e>0||c.creuse){if(c.ample&&B.mh){const w=min(1,q/.03);d-=.007*w}else if(c.ample){if(da===null){da=1e3;for(const p of L.P)if(!p.o.dur&&!p.o.fin)da=sminp(da,dist(p,x,y,z),p.k*1.9)}const w=min(1,q/.03);d=min(d,d+(da-d)*w)}d-=e;src=c}}}}
  if(B.mh&&y<B.J[13][1]-.075&&abs(x)<.03){/* entrejambe */const e=.005-abs(x);if(d<e)d=e}
  if(B.relief&&!src&&d<.05)d-=B.relief(x,y,z);
  let hard=null;
  for(const p of L.P)if(p.o.dur){let e=dist(p,x,y,z);if(p.o.dep&&e<.04)e-=p.o.dep(x,y,z);if(p.o.k2){const n=sminp(d,e,p.o.k2);if(e<d)hard=p;d=n}else if(e<d){d=e;hard=p}}
  if(out){out.p=hard;out.c=hard?null:src}
  return d}
