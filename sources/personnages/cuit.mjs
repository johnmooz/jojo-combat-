// Fabrique les fichiers des combattants : node cuit.mjs [ids...]
import fs from 'node:fs';import zlib from 'node:zlib';import {Worker,isMainThread,workerData,parentPort} from 'node:worker_threads';
import {MeshoptEncoder as ME} from 'meshoptimizer/encoder';import {MeshoptSimplifier as MS} from 'meshoptimizer/simplifier';
import {FORMES,sculpte} from './formes.mjs';import {maille,habille,fusionne} from './maille.mjs';import {OS} from './corps.mjs';import {repere} from './tetes.mjs';
const SORTIE=process.env.SORTIE||new URL('../../jeu/persos/',import.meta.url).pathname;fs.mkdirSync(SORTIE,{recursive:true});
async function un(id){await ME.ready;await MS.ready;const t0=Date.now(),B=sculpte(id),R=repere(B),J=B.J;
  const yc=J[OS.tet][1]+.004;// coupe au cou
  const pg=J[OS.maG];const main=(x,y,z)=>{const q=[Math.abs(x)-Math.abs(pg[0]),y-pg[1]];return Math.abs(x)<Math.abs(pg[0])-.09||y<pg[1]-.32?-1:(q[0]*.72-q[1]*.7)};
  const q=+process.env.Q||1;
  let bb=[[-1.05,-.02,-1.0],[1.05,2.15,.42]];
  const gran=[];
  gran.push(habille(B,maille(B,[[-1.1,-.02,-1.02],[1.1,yc+.4,.36]],.0080*q,(x,y,z)=>!(y>yc+.016&&Math.abs(x)<.36&&z>-.36)&&main(x,y,z)<.026)));
  gran.push(habille(B,maille(B,[[-.36,yc-.03,-.40],[.36,yc+.56,.42]],.0044*q,(x,y,z)=>y>yc-.010&&Math.abs(x)<.362&&z>-.364)));
  for(const s of[1,-1]){const c=[s*(Math.abs(pg[0])+.07),pg[1]-.07,0],e=.18;gran.push(habille(B,maille(B,[[c[0]-e,c[1]-e,-e],[c[0]+e,c[1]+e,e]],.0062*q,(x,y,z)=>main(x,y,z)>.008)))}
  const M=fusionne(gran);
  // simplification en gardant couleurs et normales
  const cible=Math.floor((+process.env.TRI||52000)*3);let idx=M.idx;const brut=idx.length/3;
  if(idx.length>cible){const at=new Float32Array(M.n*7);for(let i=0;i<M.n;i++){at.set([M.nor[3*i],M.nor[3*i+1],M.nor[3*i+2],M.col[3*i],M.col[3*i+1],M.col[3*i+2],M.emi[i]],7*i)}
    [idx]=MS.simplifyWithAttributes(idx,M.pos,3,at,7,[.3,.3,.3,.9,.9,.9,.9],null,cible,.02,['LockBorder'])}
  // remet en ordre
  const [map,n]=ME.reorderMesh(idx,true,true);
  if(process.env.DBG){for(let t=0;t<M.idx.length;t+=3){const a=[0,1,2].map(k=>[0,1,2].map(q=>M.pos[3*M.idx[t+k]+q]));const d=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1],a[0][2]-a[1][2]);if(d>.06){console.log(id,d.toFixed(2),JSON.stringify(a.map(p=>p.map(v=>+v.toFixed(2)))));break}}}
  const E=B.J[0][1]?(FORMES[id].s.h||1.8)/1.8:1;const mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];for(let i=0;i<M.n;i++)if(map[i]<n)for(let k=0;k<3;k++){const v=M.pos[3*i+k];mn[k]=Math.min(mn[k],v);mx[k]=Math.max(mx[k],v)}
  const ST=28,V=new Uint8Array(n*ST),D=new DataView(V.buffer),c8=v=>Math.max(0,Math.min(255,Math.round(v*255)));
  for(let i=0;i<M.n;i++){const j=map[i];if(j>=n)continue;const o=j*ST;for(let k=0;k<3;k++){D.setUint16(o+2*k,Math.round((M.pos[3*i+k]-mn[k])/(mx[k]-mn[k])*65535),true);D.setInt8(o+8+k,Math.round(M.nor[3*i+k]*127));V[o+12+k]=c8(M.col[3*i+k])}
    V[o+6]=M.mat[i];V[o+11]=c8(M.ao[i]);V[o+15]=c8(M.rug[i]);V[o+16]=c8(M.met[i]);V[o+17]=c8(M.emi[i]);let r=255;const w=[0,1,2,3].map(k=>Math.round(M.sw[4*i+k]*255));w[0]+=255-w.reduce((a,b)=>a+b);for(let k=0;k<4;k++){V[o+20+k]=M.si[4*i+k];V[o+24+k]=w[k]}}
  const vb=ME.encodeVertexBuffer(V,n,ST),ib=ME.encodeIndexBuffer(new Uint8Array(Uint32Array.from(idx).buffer),idx.length,4);
  const T=v=>+v.toFixed(4);const H={id,e:T(E),n,i:idx.length,mn:mn.map(T),mx:mx.map(T),J:J.map(p=>p.map(T)),yeux:B.yeux?B.yeux.map(p=>p.map(T)):null,ry:T(B.ry||0),h:T(R.h),v:vb.length,x:ib.length};
  let h=Buffer.from(JSON.stringify(H));h=Buffer.concat([h,Buffer.alloc((4-h.length%4)%4,32)]);const t=Buffer.alloc(4);t.writeUInt32LE(h.length);const z=zlib.gzipSync(Buffer.concat([t,h,vb,ib]),{level:9});fs.writeFileSync(SORTIE+id+'.bin',z);
  return`${id} ${brut|0}→${idx.length/3|0} tri, ${n} som, ${(z.length/1024)|0} Ko, ${((Date.now()-t0)/1000).toFixed(1)} s`}
if(isMainThread){let ids=process.argv.slice(2);if(!ids.length)ids=Object.keys(FORMES);let k=0;const go=()=>new Promise(r=>{const suite=async()=>{if(k>=ids.length)return r();const id=ids[k++];const w=new Worker(new URL(import.meta.url),{workerData:id});w.on('message',m=>console.log(m));w.on('error',e=>console.log(id,'ERREUR',e.stack.split('\n').slice(0,4).join(' | ')));w.on('exit',suite)};suite()});await Promise.all([go(),go()])}else un(workerData).then(m=>parentPort.postMessage(m));
