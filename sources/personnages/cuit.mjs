// Fabrique les fichiers des combattants : node cuit.mjs [ids...]
import fs from 'node:fs';import zlib from 'node:zlib';import {Worker,isMainThread,workerData,parentPort} from 'node:worker_threads';
import {MeshoptEncoder as ME} from 'meshoptimizer/encoder';import {MeshoptSimplifier as MS} from 'meshoptimizer/simplifier';
import {FORMES,sculpte} from './formes.mjs';import sharp from 'sharp';import {champ} from './sdf.mjs';import {sous,maille,habille,fusionne,lisse} from './maille.mjs';import {OS} from './corps.mjs';import {repere} from './tetes.mjs';
const SORTIE=process.env.SORTIE||'/home/claude/jojo-combat-/jeu/persos/';fs.mkdirSync(SORTIE,{recursive:true});
// Atlas de projections : corps devant/dos (900x1400), côtés (248x700), tête x4 (512x648) ; alpha = profondeur
const VUES=[[0,0,900,1400,'z',1,620],[900,0,900,1400,'z',-1,620],[1800,0,248,700,'x',1,310],[1800,700,248,700,'x',-1,310],[0,1400,512,648,'z',1,1422],[512,1400,512,648,'z',-1,1422],[1024,1400,512,648,'x',1,1422],[1536,1400,512,648,'x',-1,1422]];
async function atlas(B,M,idx,f){const N=2048,O=Buffer.alloc(N*N*4),cache=new Map(),yt=B.J[OS.tet][1]+.115;const S=.05;
  for(const[ox,oy,w,h,ax,sg,ec]of VUES){const te=oy===1400,hz=ax==='z',D=new Float32Array(w*h).fill(-1e9),Nn=new Float32Array(w*h*3);
    // a : axe horizontal vu, p : profondeur vers l'observateur
    const cu=hz?0:(te?-.01:-.05),cy=te?yt:1.129;const pu=(x,z)=>(hz?x*sg:-z*sg)-cu*(hz?1:-sg);
    for(let t=0;t<idx.length;t+=3){const T=[0,1,2].map(k=>{const i=idx[t+k],x=M.pos[3*i],y=M.pos[3*i+1],z=M.pos[3*i+2];return[pu(x,z)*ec+w/2,(cy-y)*ec+h/2,(hz?z:x)*sg,i]});const[a,b,c]=T;const ar=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);if(ar>=0)continue;
      const x0=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0]))),x1=Math.min(w-1,Math.ceil(Math.max(a[0],b[0],c[0]))),y0=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1]))),y1=Math.min(h-1,Math.ceil(Math.max(a[1],b[1],c[1])));
      for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const X=x+.5,Y=y+.5;const u=((X-a[0])*(c[1]-a[1])-(Y-a[1])*(c[0]-a[0]))/ar,v=((b[0]-a[0])*(Y-a[1])-(b[1]-a[1])*(X-a[0]))/ar;if(u<-.001||v<-.001||u+v>1.001)continue;const d=a[2]+(b[2]-a[2])*u+(c[2]-a[2])*v,o=x+w*y;if(d>D[o]){D[o]=d;for(let k=0;k<3;k++)Nn[3*o+k]=M.nor[3*a[3]+k]*(1-u-v)+M.nor[3*b[3]+k]*u+M.nor[3*c[3]+k]*v}}}
    const P=new Uint8Array(w*h),out={};for(let y=0;y<h;y++)for(let x=0;x<w;x++){const o=x+w*y;if(D[o]<-1e8)continue;const U=(x+.5-w/2)/ec+cu*(hz?1:-sg),Y=cy-(y+.5-h/2)/ec,dp=D[o]*sg,X=hz?U*sg:dp,Z=hz?dp:-U*sg;const nx=Nn[3*o],ny=Nn[3*o+1],nz=Nn[3*o+2],nl=Math.hypot(nx,ny,nz)||1,n=[nx/nl,ny/nl,nz/nl];
      const ci=Math.floor(X/S),cj=Math.floor(Y/S),ck=Math.floor(Z/S),q=ci+100+400*(cj+100+400*(ck+100));let L=cache.get(q);if(L===undefined){L=sous(B,[(ci+.5)*S,(cj+.5)*S,(ck+.5)*S],S*.9)||0;cache.set(q,L)}if(!L)continue;
      champ(B,L,X-n[0]*.0010,Y-n[1]*.0010,Z-n[2]*.0010,out);const s=out.p?out.p.o:out.c||B.peau;let col=s.col;if(typeof col==='function')col=col(X,Y,Z,n);const i=4*((ox+x)+N*(oy+y));for(let k=0;k<3;k++)O[i+k]=Math.max(0,Math.min(255,Math.round(col[k]*255)));O[i+3]=1+Math.round(Math.max(0,Math.min(1,hz?(dp+1)/1.5:(dp+.75)/1.5))*254);P[o]=1}
    for(let r=0;r<5;r++){const Q=P.slice();for(let y=0;y<h;y++)for(let x=0;x<w;x++){const o=x+w*y;if(Q[o])continue;let n=0,c=[0,0,0,0];for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b;if(X<0||Y<0||X>=w||Y>=h||!Q[X+w*Y])continue;const i=4*((ox+X)+N*(oy+Y));for(let k=0;k<4;k++)c[k]+=O[i+k];n++}if(n){const i=4*((ox+x)+N*(oy+y));for(let k=0;k<4;k++)O[i+k]=Math.round(c[k]/n);P[o]=1}}}}
  await sharp(O,{raw:{width:N,height:N,channels:4}}).webp({quality:80,alphaQuality:60,effort:4,exact:true}).toFile(f);return fs.statSync(f).size}
async function un(id){await ME.ready;await MS.ready;const t0=Date.now(),B=sculpte(id),R=repere(B),J=B.J;
  const yc=J[OS.tet][1]+.004;// coupe au cou
  const pg=J[OS.maG];const main=(x,y,z)=>{const q=[Math.abs(x)-Math.abs(pg[0]),y-pg[1]];return Math.abs(x)<Math.abs(pg[0])-.09||y<pg[1]-.32?-1:(q[0]*.72-q[1]*.7)};
  const q=+process.env.Q||1;
  let bb=[[-1.05,-.02,-1.0],[1.05,2.15,.42]];
  const gran=[];
  gran.push(habille(B,maille(B,[[-1.1,-.02,-1.02],[1.1,yc+.4,.36]],.0066*q,(x,y,z)=>!(y>yc+.016&&Math.abs(x)<.36&&z>-.36)&&main(x,y,z)<.026)));
  gran.push(habille(B,maille(B,[[-.36,yc-.03,-.40],[.36,yc+.56,.42]],.0044*q,(x,y,z)=>y>yc-.010&&Math.abs(x)<.362&&z>-.364)));
  for(const s of[1,-1]){const c=[s*(Math.abs(pg[0])+.07),pg[1]-.07,0],e=.18;gran.push(habille(B,maille(B,[[c[0]-e,c[1]-e,-e],[c[0]+e,c[1]+e,e]],.0062*q,(x,y,z)=>main(x,y,z)>.008)))}
  const M=fusionne(gran);lisse(M);
  // simplification en gardant couleurs et normales
  const cible=Math.floor((+process.env.TRI||60000)*3);let idx=M.idx;const brut=idx.length/3;
  if(idx.length>cible){const at=new Float32Array(M.n*7);for(let i=0;i<M.n;i++){at.set([M.nor[3*i],M.nor[3*i+1],M.nor[3*i+2],M.col[3*i],M.col[3*i+1],M.col[3*i+2],M.emi[i]],7*i)}
    [idx]=MS.simplifyWithAttributes(idx,M.pos,3,at,7,[.3,.3,.3,.9,.9,.9,.9],null,cible,.02,['LockBorder'])}
  const idx0=idx.slice();
  // remet en ordre
  const [map,n]=ME.reorderMesh(idx,true,true);
  if(process.env.DBG){for(let t=0;t<M.idx.length;t+=3){const a=[0,1,2].map(k=>[0,1,2].map(q=>M.pos[3*M.idx[t+k]+q]));const d=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1],a[0][2]-a[1][2]);if(d>.06){console.log(id,d.toFixed(2),JSON.stringify(a.map(p=>p.map(v=>+v.toFixed(2)))));break}}}
  const E=B.J[0][1]?(FORMES[id].s.h||1.8)/1.8:1;const mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];for(let i=0;i<M.n;i++)if(map[i]<n)for(let k=0;k<3;k++){const v=M.pos[3*i+k];mn[k]=Math.min(mn[k],v);mx[k]=Math.max(mx[k],v)}
  const ST=28,V=new Uint8Array(n*ST),D=new DataView(V.buffer),c8=v=>Math.max(0,Math.min(255,Math.round(v*255)));
  for(let i=0;i<M.n;i++){const j=map[i];if(j>=n)continue;const o=j*ST;for(let k=0;k<3;k++){D.setUint16(o+2*k,Math.round((M.pos[3*i+k]-mn[k])/(mx[k]-mn[k])*65535),true);D.setInt8(o+8+k,Math.round(M.nor[3*i+k]*127));V[o+12+k]=c8(M.col[3*i+k])}
    V[o+6]=M.mat[i];V[o+11]=c8(M.ao[i]);V[o+15]=c8(M.rug[i]);V[o+16]=c8(M.met[i]);V[o+17]=c8(M.emi[i]);let r=255;const w=[0,1,2,3].map(k=>Math.round(M.sw[4*i+k]*255));w[0]+=255-w.reduce((a,b)=>a+b);for(let k=0;k<4;k++){V[o+20+k]=M.si[4*i+k];V[o+24+k]=w[k]}}
  const ta=process.env.ATLAS==='0'?0:await atlas(B,M,idx0,SORTIE+id+'.webp');
  const vb=ME.encodeVertexBuffer(V,n,ST),ib=ME.encodeIndexBuffer(new Uint8Array(Uint32Array.from(idx).buffer),idx.length,4);
  const T=v=>+v.toFixed(4);const H={id,e:T(E),n,i:idx.length,mn:mn.map(T),mx:mx.map(T),J:J.map(p=>p.map(T)),yeux:B.yeux?B.yeux.map(p=>p.map(T)):null,ry:T(B.ry||0),h:T(R.h),v:vb.length,x:ib.length};
  let h=Buffer.from(JSON.stringify(H));h=Buffer.concat([h,Buffer.alloc((4-h.length%4)%4,32)]);const t=Buffer.alloc(4);t.writeUInt32LE(h.length);const z=zlib.gzipSync(Buffer.concat([t,h,vb,ib]),{level:9});fs.writeFileSync(SORTIE+id+'.bin',z);
  return`${id} ${brut|0}→${idx.length/3|0} tri, ${n} som, ${(z.length/1024)|0} Ko + ${ta>>10} Ko, ${((Date.now()-t0)/1000).toFixed(1)} s`}
if(isMainThread){let ids=process.argv.slice(2);if(!ids.length)ids=Object.keys(FORMES);let k=0;const go=()=>new Promise(r=>{const suite=async()=>{if(k>=ids.length)return r();const id=ids[k++];const w=new Worker(new URL(import.meta.url),{workerData:id});w.on('message',m=>console.log(m));w.on('error',e=>console.log(id,'ERREUR',e.stack.split('\n').slice(0,4).join(' | ')));w.on('exit',suite)};suite()});await Promise.all([go(),go()])}else un(workerData).then(m=>parentPort.postMessage(m));
