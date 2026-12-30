// Surface nets par blocs + projection sur la surface + poids d'os + occlusion
import {champ,dist,V,norm,clamp,exp,min,max,abs,floor,sqrt,hypot,hex,RUG,METAL} from './sdf.mjs';
const N=8;
export function sous(B,c,R){// primitives utiles autour d'un bloc
  let m=1e9;const D=[];for(const p of B.P){const e=hypot(c[0]-p.c[0],c[1]-p.c[1],c[2]-p.c[2])-p.R;const q=p.o.mh?p.f(c[0],c[1],c[2]):p.t===3?e:min(dist(p,c[0],c[1],c[2]),1e9);D.push(q);if(!p.o.dur&&q<m)m=q;if(p.o.dur&&q<m)m=min(m,q)}
  if(m>R+.07)return null;
  const P=B.P.filter((p,i)=>D[i]<max(m,0)+2*R+(p.k||0)+.06);const neg=B.neg.filter(p=>hypot(c[0]-p.c[0],c[1]-p.c[1],c[2]-p.c[2])-p.R<R+.05);return{P,neg}}
export function maille(B,boite,h,cadre){// boite [min,max], cadre(x,y,z)->bool sommet gardé
  const [a,b]=boite,nb=[0,1,2].map(i=>Math.ceil((b[i]-a[i])/(h*N))),pos=[],idx=[],cache=new Map();const lists=new Map();
  const S=N+1,F=new Float32Array((N+2)**3);const T=N+2;
  for(let bz=0;bz<nb[2];bz++)for(let by=0;by<nb[1];by++)for(let bx=0;bx<nb[0];bx++){
    const o=[a[0]+bx*N*h,a[1]+by*N*h,a[2]+bz*N*h],c=o.map(v=>v+(N+1)*h/2),R=(N+1)*h*.87;const L=sous(B,c,R);if(!L)continue;
    if(abs(champ(B,L,c[0],c[1],c[2]))>R*1.6+.05)continue;
    for(let k=0;k<T;k++)for(let j=0;j<T;j++)for(let i=0;i<T;i++)F[i+T*(j+T*k)]=champ(B,L,o[0]+i*h,o[1]+j*h,o[2]+k*h);
    const key=(i,j,k)=>(bx*N+i)+4096*((by*N+j)+4096*(bz*N+k));
    const som=(i,j,k)=>{const q=key(i,j,k);let v=cache.get(q);if(v!==undefined)return v;let n=0,X=0,Y=0,Z=0;
      const f=(x,y,z)=>F[i+x+T*(j+y+T*(k+z))];
      for(const[p,q2]of AR){const u=f(...p),w=f(...q2);if((u<0)!==(w<0)){const t=u/(u-w);X+=p[0]+(q2[0]-p[0])*t;Y+=p[1]+(q2[1]-p[1])*t;Z+=p[2]+(q2[2]-p[2])*t;n++}}
      if(!n)return -1;v=pos.length/3;pos.push(o[0]+(i+X/n)*h,o[1]+(j+Y/n)*h,o[2]+(k+Z/n)*h);cache.set(q,v);lists.set(v,L);return v};
    // les faces d'arêtes intérieures (1..N)
    for(let k=1;k<=N;k++)for(let j=1;j<=N;j++)for(let i=1;i<=N;i++){const f0=F[i+T*(j+T*k)];
      const face=(f1,A)=>{if((f0<0)===(f1<0))return;const v=A.map(q=>som(...q));if(v.some(q=>q<0))return;if(f0<0)idx.push(v[0],v[1],v[2],v[0],v[2],v[3]);else idx.push(v[0],v[2],v[1],v[0],v[3],v[2])};
      if(i<=N)face(F[i+1+T*(j+T*k)],[[i,j-1,k-1],[i,j,k-1],[i,j,k],[i,j-1,k]]);
      face(F[i+T*(j+1+T*k)],[[i-1,j,k-1],[i-1,j,k],[i,j,k],[i,j,k-1]]);
      face(F[i+T*(j+T*(k+1))],[[i-1,j-1,k],[i,j-1,k],[i,j,k],[i-1,j,k]]);}
  }
  // cadre
  const n=pos.length/3,ok=new Uint8Array(n);for(let i=0;i<n;i++)ok[i]=cadre?cadre(pos[3*i],pos[3*i+1],pos[3*i+2])?1:0:1;
  const I=[];for(let t=0;t<idx.length;t+=3)if(ok[idx[t]]&&ok[idx[t+1]]&&ok[idx[t+2]])I.push(idx[t],idx[t+1],idx[t+2]);
  return{pos,idx:I,lists,h}}
const AR=[];for(let a=0;a<8;a++)for(let q=0;q<3;q++)if(!(a>>q&1)){const p=[a&1,a>>1&1,a>>2&1],r=p.slice();r[q]=1;AR.push([p,r])}
export function habille(B,M){const n=M.pos.length/3,R={pos:new Float32Array(n*3),nor:new Float32Array(n*3),col:new Float32Array(n*3),ao:new Float32Array(n),rug:new Float32Array(n),met:new Float32Array(n),emi:new Float32Array(n),mat:new Uint8Array(n),rig:new Uint8Array(n),si:new Uint8Array(n*4),sw:new Float32Array(n*4)};
  const used=new Uint8Array(n);for(const i of M.idx)used[i]=1;const out={};
  for(let i=0;i<n;i++){if(!used[i])continue;let x=M.pos[3*i],y=M.pos[3*i+1],z=M.pos[3*i+2];const L=M.lists.get(i),e=M.h*.45,f=(a,b,c)=>champ(B,L,a,b,c);
    let g;for(let q=0;q<2;q++){const d=f(x,y,z);g=[f(x+e,y,z)-f(x-e,y,z),f(x,y+e,z)-f(x,y-e,z),f(x,y,z+e)-f(x,y,z-e)];const l=hypot(...g)||1,gl=max(.5,l/(2*e));const s=clamp(d/gl,-M.h*.6,M.h*.6)/l;x-=g[0]*s;y-=g[1]*s;z-=g[2]*s}
    {const ox=M.pos[3*i],oy=M.pos[3*i+1],oz=M.pos[3*i+2],dd=hypot(x-ox,y-oy,z-oz);if(!(dd<M.h*1.2)){x=ox;y=oy;z=oz}}const nn=norm(g);R.pos.set([x,y,z],3*i);R.nor.set(nn,3*i);
    // matière
    champ(B,L,x-nn[0]*.0008,y-nn[1]*.0008,z-nn[2]*.0008,out);let s=out.p?out.p.o:out.c||B.peau;let col=s.col,m=s.mat??0;
    if(typeof col==='function')col=col(x,y,z,nn);let em=s.emi||0,ru=s.rug,me=s.met;
    if(col.length>3){em=col[3]??em;ru=col[4]??ru;me=col[5]??me;m=col[6]??m}
    if(0)0;R.col.set([col[0],col[1],col[2]],3*i);R.mat[i]=m;R.rug[i]=ru??RUG[m];R.met[i]=me??METAL[m];R.emi[i]=em;
    // occlusion par échantillons du champ
    let oc=0,w=1;for(const t of[.012,.03,.06,.1]){const d=f(x+nn[0]*t,y+nn[1]*t,z+nn[2]*t);oc+=w*max(0,t-d)/t;w*=.75}R.ao[i]=clamp(1-oc*.42,.12,1);
    // poids
    const W=new Map();const mh=B.mh;if(out.p&&out.p.o.rig){const r=out.p.o.rig;const l=typeof r==='function'?r(x,y,z):[[out.p.os,1]];for(const[b,v]of l)W.set(b,(W.get(b)||0)+v)}
    else{for(const p of L.P){if(p.o.dur&&p!==out.p)continue;if(p.o.mh){const d=p.f(x,y,z),v=max(1e-4,exp(-max(d,-.03)/.014)*1.6);if(d<.15)for(const[b,w]of p.o.rig(x,y,z))W.set(b,(W.get(b)||0)+v*w);continue}const d=dist(p,x,y,z),v=exp(-max(d,-.03)/.014)*(p.o.pw??1);W.set(p.os,(W.get(p.os)||0)+v)}}
    // chaque cuisse garde son côté, l'entrejambe suit le bassin
    if(mh&&!out.p){const yc=B.J[13][1]-.06;if(y<yc+.02)for(const[a,b]of x>0?[[16,13],[17,14],[18,15]]:[[13,16],[14,17],[15,18]])if(W.has(a)){W.set(b,(W.get(b)||0)+W.get(a));W.delete(a)}
      const u=max(0,1-abs(x)/.10)*max(0,min(1,(y-yc+.13)/.13));if(u>0&&y<yc+.12){let t=0;for(const v of W.values())t+=v;for(const[k,v]of W)W.set(k,v*(1-u*.85));W.set(0,(W.get(0)||0)+t*u*.85)}}
    if(W.size>1&&abs(x)>.34)for(const k of[0,1,2,13,14,16,17])if(y<1.2)W.delete(k);if(!W.size)W.set(2,1);R.rig[i]=out.p&&!out.p.o.rig?1:0;
    let A=[...W].sort((a,b)=>b[1]-a[1]).slice(0,4);const t=A.reduce((s,a)=>s+a[1],0)||1;A.forEach(([b,v],q)=>{R.si[4*i+q]=b;R.sw[4*i+q]=v/t})}
  R.idx=M.idx;return R}
// adoucit les poids d'os le long de la surface
export function lisse(M,it=5){const n=M.n,B=33,I=M.idx,W=new Float32Array(n*B),dg=new Uint32Array(n+1),E=new Map();for(let i=0;i<n;i++)for(let k=0;k<4;k++)W[i*B+M.si[4*i+k]]+=M.sw[4*i+k];const bord=new Uint8Array(n);for(let t=0;t<I.length;t+=3)for(let k=0;k<3;k++){const a=I[t+k],b=I[t+(k+1)%3],q=a<b?a*2097152+b:b*2097152+a;E.set(q,(E.get(q)||0)+1)}const L=[];for(const[q,c]of E){const a=Math.floor(q/2097152),b=q%2097152;if(c<2){bord[a]=bord[b]=1}L.push(a,b)}E.clear();
  let S=W;for(let k=0;k<it;k++){const Z=new Float32Array(n*B),c=new Uint16Array(n);for(let e=0;e<L.length;e+=2){const a=L[e],b=L[e+1];c[a]++;c[b]++;for(let q=0;q<B;q++){Z[a*B+q]+=S[b*B+q];Z[b*B+q]+=S[a*B+q]}}for(let i=0;i<n;i++){const f=bord[i]||M.rig[i]||!c[i];for(let q=0;q<B;q++)Z[i*B+q]=f?S[i*B+q]:S[i*B+q]*.35+.65*Z[i*B+q]/c[i]}S=Z}
  for(let i=0;i<n;i++){const A=[];for(let q=0;q<B;q++)if(S[i*B+q]>.003)A.push([q,S[i*B+q]]);A.sort((a,b)=>b[1]-a[1]);A.length=min(4,A.length);const t=A.reduce((s,a)=>s+a[1],0)||1;for(let k=0;k<4;k++){M.si[4*i+k]=A[k]?A[k][0]:0;M.sw[4*i+k]=A[k]?A[k][1]/t:0}}}
export function fusionne(Ls){const I=[],K=['pos','nor','col','ao','rug','met','emi','mat','rig','si','sw'],o={};let b=0;for(const L of Ls){const n=L.ao.length;for(const i of L.idx)I.push(i+b);b+=n}
  for(const k of K){const t=Ls[0][k].constructor,l=Ls.reduce((s,L)=>s+L[k].length,0),r=new t(l);let p=0;for(const L of Ls){r.set(L[k],p);p+=L[k].length}o[k]=r}
  // compacte
  const n=o.ao.length,m=new Int32Array(n).fill(-1);let c=0;for(const i of I)if(m[i]<0)m[i]=c++;const r={};const inv=new Int32Array(c);for(let i=0;i<n;i++)if(m[i]>=0)inv[m[i]]=i;
  for(const k of K){const s=o[k].length/n,t=new o[k].constructor(c*s);for(let i=0;i<c;i++)for(let q=0;q<s;q++)t[i*s+q]=o[k][inv[i]*s+q];r[k]=t}r.idx=Uint32Array.from(I,i=>m[i]);r.n=c;return r}
