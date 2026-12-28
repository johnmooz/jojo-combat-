// Traduit l'état du combat en pose. Tout est calculé : aucune animation enregistrée.
import {E,N,M,DS,DSU,coupDe} from './sim.js';
import {PERSOS} from './donnees.js';
import {NP} from './perso3d.js';
const {sin,cos,min,max,PI,abs,floor}=Math,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=x=>{x=cl(x);return x*x*(3-2*x)};
const I={px:0,py:1,pz:2,ya:3,le:4,ro:5,yc:6,lc:7,rc:8,hy:9,hp:10,hr:11,LH:12,RH:15,LF:18,RF:22,rb:26,el:27,er:28,ge:29,ai:30,sa:31};
const po=(b,o={})=>{const p=b?b.slice():new Float32Array(NP);for(const k in o){const v=o[k];if(Array.isArray(v))v.forEach((x,i)=>p[I[k]+i]=x);else p[I[k]]=v}return p};
const mel=(a,b,t)=>{const p=new Float32Array(NP);for(let i=0;i<NP;i++)p[i]=a[i]+(b[i]-a[i])*t;return p};
const B0=po(null,{py:-.07,ya:.92,le:.06,yc:-.05,lc:.10,hy:.95,hp:.03,LH:[.56,.02,-.16],RH:[.34,-.10,.16],LF:[.30,0,-.13,0],RF:[-.30,.03,.15,.35],el:.1,er:.15,ge:.12});
// ---------- gardes ----------
const G={
 karate:B0,kungfu:po(B0,{py:-.13,LH:[.74,.05,-.10],RH:[.30,-.26,.12],LF:[.34,.02,-.08,.4],RF:[-.30,0,.16,0]}),
 boxe:po(B0,{py:-.05,le:.10,LH:[.48,.10,-.10],RH:[.30,.10,.10],hp:.16,lc:.14}),
 lutte:po(B0,{py:-.16,ya:.62,le:.22,LH:[.56,-.10,-.34],RH:[.50,-.16,.40],LF:[.28,0,-.24,0],RF:[-.24,0,.28,.1],ge:.3,el:.4,er:.4}),
 muay:po(B0,{py:-.02,le:.0,LH:[.52,.20,-.18],RH:[.42,.18,.20],LF:[.20,.04,-.10,.5],RF:[-.22,0,.12,0],el:.35,er:.35}),
 danse:po(B0,{py:-.24,ya:.5,le:.20,lc:.15,LH:[.42,.05,-.35],RH:[.10,-.45,.42],LF:[.40,0,-.10,0],RF:[-.40,0,.18,.4],ge:.3}),
 ninja:po(B0,{py:-.26,ya:1.2,le:.34,LH:[.52,-.05,-.14],RH:[-.22,.10,.30],LF:[.42,0,-.10,0],RF:[-.38,0,.16,.4],hp:-.1,er:.7}),
 sabre:po(B0,{py:-.12,ya:1.05,LH:[.50,-.22,-.02],RH:[.40,-.30,.10],LF:[.36,0,-.12,0],RF:[-.34,0,.16,.2]}),
 brute:po(B0,{py:-.16,ya:.6,le:.30,lc:.12,LH:[.40,-.40,-.42],RH:[.24,-.46,.48],LF:[.24,0,-.26,0],RF:[-.24,0,.30,0],ge:.35,el:.45,er:.45,hp:-.10}),
 garde:po(B0,{py:-.04,le:.0,LH:[.46,-.02,-.02],RH:[.10,-.30,.34],LF:[.26,0,-.14,0],RF:[-.26,0,.16,.1]}),
 sumo:po(B0,{py:-.30,ya:.35,le:.30,LH:[.52,-.22,-.44],RH:[.46,-.26,.46],LF:[.24,0,-.42,0],RF:[-.16,0,.46,0],ge:.8,el:.4,er:.4,hp:-.08}),
 rue:po(B0,{py:-.06,ya:.7,LH:[.44,-.12,-.28],RH:[.30,-.04,.30],hr:.06}),
 fier:po(B0,{py:.0,ya:.62,le:-.04,lc:.02,LH:[.34,-.28,-.36],RH:[.16,-.30,.40],LF:[.20,0,-.16,0],RF:[-.20,0,.18,0],hp:-.04}),
 mystique:po(B0,{py:.10,ya:.7,le:-.03,LH:[.50,.02,-.34],RH:[.34,-.20,.40],LF:[.10,.12,-.08,.7],RF:[-.16,.18,.10,.9],el:.3,er:.3}),
 sprint:po(B0,{py:-.14,ya:1.1,le:.32,LH:[.52,-.02,-.12],RH:[-.20,-.30,.22],LF:[.34,0,-.08,.1],RF:[-.44,.04,.10,.7],hp:-.1}),
 robot:po(B0,{py:-.02,ya:.66,le:.02,LH:[.52,-.18,-.30],RH:[.40,-.24,.34],LF:[.22,0,-.20,0],RF:[-.22,0,.22,0],hp:0}),
 mamie:po(B0,{py:-.05,le:.24,lc:.14,LH:[.44,-.02,-.10],RH:[.36,-.06,.12],LF:[.16,0,-.10,0],RF:[-.16,0,.12,0],hp:-.2}),
 flottant:po(B0,{py:.06,ya:.7,LH:[.42,-.10,-.42],RH:[.24,-.20,.46],LF:[.18,.08,-.16,.4],RF:[-.22,.12,.18,.6],el:.4,er:.4}),
 bete:po(B0,{py:-.24,ya:.72,le:.44,lc:.16,LH:[.60,-.18,-.30],RH:[.40,-.24,.36],LF:[.30,0,-.20,.1],RF:[-.34,.03,.24,.35],ge:.3,hp:-.30,el:.4,er:.4}),
 felin:po(B0,{py:-.20,le:.24,LH:[.66,.08,-.16],RH:[.30,.10,.28],LF:[.36,.03,-.10,.4],RF:[-.34,0,.18,.1],hp:-.1,er:.5}),
 noble:po(B0,{py:.0,ya:.6,le:-.02,LH:[.44,-.14,-.24],RH:[-.04,-.52,.24],LF:[.18,0,-.10,0],RF:[-.16,0,.12,0],hp:-.05}),
 lourd:po(B0,{py:-.10,ya:.6,le:.22,LH:[.34,-.50,-.46],RH:[.16,-.56,.52],LF:[.22,0,-.26,0],RF:[-.22,0,.30,0],ge:.25,hp:-.05}),
 zombie:po(B0,{py:-.05,ya:.7,le:.10,LH:[.84,.0,-.14],RH:[.72,-.08,.18],LF:[.20,0,-.12,0],RF:[-.22,0,.14,.2],hr:.16}),
 mou:po(B0,{py:-.10,ya:.5,LH:[.36,-.40,-.44],RH:[.24,-.42,.48],LF:[.20,0,-.22,0],RF:[-.18,0,.24,0],hr:-.1}),
 pantin:po(B0,{py:-.03,ya:.6,LH:[.30,.12,-.70],RH:[.10,-.10,.76],LF:[.22,.05,-.10,.6],RF:[-.20,0,.12,0],hr:.22,el:.9,er:.4}),
 gorille:po(B0,{py:-.26,ya:.62,le:.52,LH:[.44,-.66,-.32],RH:[.26,-.70,.40],LF:[.24,0,-.28,0],RF:[-.26,0,.30,0],ge:.5,hp:-.40}),
 taureau:po(B0,{py:-.18,ya:.72,le:.42,LH:[.46,-.20,-.32],RH:[.32,-.26,.38],LF:[.30,0,-.22,0],RF:[-.34,0,.26,.1],ge:.3,hp:-.10}),
 aigle:po(B0,{py:-.06,ya:.8,LH:[.56,.16,-.40],RH:[.24,.16,.50],LF:[.24,.03,-.12,.3],RF:[-.26,0,.14,.1],el:.7,er:.7}),
 serpent:po(B0,{py:-.14,ya:.9,le:-.06,lc:.24,LH:[.62,.24,-.06],RH:[.42,.06,.14],LF:[.26,0,-.14,0],RF:[-.28,0,.16,.1],hp:-.1,er:.4}),
 dandine:po(B0,{py:.0,ya:.55,le:.06,LH:[.34,-.36,-.56],RH:[.20,-.38,.60],LF:[.10,0,-.18,0],RF:[-.10,0,.18,0]})};
export const garde=id=>G[PERSOS[id].p]||B0;
// ---------- coups normaux : [armé, impact] ----------
const BET=new Set(['bete','felin','serpent','aigle']),LOU=new Set(['brute','lourd','gorille','sumo','lutte','taureau','robot']);
const K={};const C=(k,a,h)=>K[k]=[a,h];
C(0,{ya:.85,LH:[.30,.05,-.12]},{ya:.70,yc:-.20,le:.12,LH:[1.0,.02,.0],RH:[.30,.04,.14],px:.05});
C(1,{ya:.75,RH:[.05,-.05,.26],le:.02},{ya:1.55,yc:.45,le:.16,px:.12,RH:[1.0,.0,-.02],LH:[.22,.02,-.16],RF:[-.34,.04,.10,.8]});
C(2,{ya:.55,yc:-.30,py:-.12,RH:[-.30,.10,.42],LH:[.5,.1,-.2],er:.8},{ya:1.75,yc:.55,le:.24,px:.22,py:-.10,RH:[1.0,.05,-.06],LH:[.05,-.12,-.30],LF:[.46,0,-.12,0],RF:[-.42,.06,.08,.9]});
C(3,{px:-.04,LF:[.30,.40,-.10,.4]},{ya:1.15,le:-.14,LF:[1.02,.52,-.02,-.2],RF:[-.12,0,.10,0],px:-.02,RH:[.30,.05,.20]});
C(4,{ya:.9,RF:[.10,.62,.18,.6],LF:[.08,0,-.08,0]},{ya:1.95,yc:-.35,le:-.34,px:.05,RF:[1.10,1.02,.0,.5],LF:[.02,0,-.08,0],LH:[.35,.05,-.2],RH:[-.35,-.25,.30]});
C(5,{ya:.6,RF:[-.30,.45,.40,.7],LF:[.10,0,-.10,0],py:-.12,le:.1},{ya:2.25,yc:-.55,le:-.62,px:.10,py:.0,RF:[1.10,1.50,.0,.7],LF:[.04,.03,-.06,.4],LH:[.2,.1,-.35],RH:[-.6,-.2,.35]});
const ACC={py:-.42,le:.26,lc:.14,LF:[.32,0,-.18,0],RF:[-.26,.05,.24,.6],ge:.45,hp:-.10};
C(6,{...ACC,LH:[.30,.0,-.12]},{...ACC,le:.30,LH:[1.0,-.02,.0]});C(7,{...ACC,RH:[-.05,-.05,.28]},{...ACC,ya:1.5,yc:.4,le:.38,RH:[1.0,.02,.0]});
C(8,{...ACC,py:-.46,ya:.7,RH:[.12,-.62,.30]},{py:.04,ya:1.6,yc:.4,le:-.14,RH:[.42,.92,.0],LH:[.18,-.30,-.22],LF:[.26,0,-.12,0],RF:[-.12,.05,.12,.8],hp:-.35});
C(9,{...ACC},{...ACC,py:-.46,le:-.10,LF:[1.10,.03,-.04,-.1],RF:[-.10,.02,.18,.3]});C(10,{...ACC,RF:[.05,.12,.22,.4]},{...ACC,ya:1.6,py:-.50,le:-.16,RF:[1.15,.05,.0,.3],LF:[-.02,0,-.20,.2]});
C(11,{...ACC,ya:.4,RF:[-.35,.10,.45,.4]},{...ACC,ya:2.2,py:-.54,le:.10,lc:.2,RF:[1.18,.03,-.05,.5],LF:[-.02,0,-.16,.2],LH:[.25,-.75,-.30],RH:[-.45,.0,.40]});
const AIR={py:.0,LF:[.18,.40,-.12,.7],RF:[-.16,.30,.14,.9]};
C(12,{...AIR},{...AIR,LH:[.92,-.28,.0],le:.25});C(13,{...AIR,RH:[-.1,.2,.3]},{...AIR,ya:1.5,yc:.4,le:.32,RH:[.92,-.34,.0]});C(14,{...AIR,LH:[.0,.75,-.12],RH:[-.1,.75,.12]},{...AIR,le:.60,lc:.3,LH:[.80,-.50,-.08],RH:[.80,-.50,.10],LF:[-.1,.45,-.12,.9],RF:[-.35,.40,.14,1]});
C(15,{...AIR},{...AIR,le:-.05,LF:[.85,.32,-.02,.2],RF:[-.10,.48,.12,.8]});C(16,{...AIR},{...AIR,ya:1.6,le:-.15,RF:[1.0,.34,.0,.2],LF:[.05,.50,-.10,.8]});C(17,{...AIR,RF:[-.1,.6,.3,.6]},{...AIR,ya:1.9,le:-.30,yc:-.3,RF:[1.12,.30,.0,.1],LF:[.02,.55,-.10,.8],LH:[.1,.3,-.4],RH:[-.6,.1,.4]});
const KB={0:[{LH:[.35,.45,-.25]},{ya:.6,le:.24,LH:[.95,-.05,.10],px:.06}],1:[{RH:[-.05,.55,.40],ya:.7},{ya:1.4,yc:.4,le:.30,RH:[.95,-.10,-.10],px:.14}],2:[{RH:[-.25,.80,.45],LH:[.1,.75,-.45],le:-.10,py:-.10},{ya:1.0,le:.52,lc:.2,px:.24,py:-.16,RH:[.95,-.35,.10],LH:[.95,-.30,-.16],LF:[.46,0,-.16,0]}]};
const KL={1:[{RH:[-.20,.20,.60],ya:.4},{ya:1.5,yc:.4,le:.24,px:.12,RH:[.98,-.02,-.15]}],2:[{LH:[-.05,.90,-.16],RH:[-.10,.90,.16],le:-.18,lc:-.1,py:.0},{le:.50,lc:.28,px:.18,py:-.18,LH:[.92,-.28,-.08],RH:[.92,-.28,.10],LF:[.42,0,-.20,0]}],5:[{RF:[.10,.75,.15,.2],LF:[.05,0,-.10,0],le:-.10},{ya:1.0,le:-.22,px:.08,RF:[1.08,1.02,.02,-.4],LF:[.02,0,-.14,0]}]};
const cache=new Map();
function coup(id,mv,q){const s=PERSOS[id].p,k=id+mv;if(!cache.has(k)){const t=(BET.has(s)&&KB[mv])||(LOU.has(s)&&KL[mv])||K[mv];cache.set(k,t.map(o=>po(mv>=12?G[s]:G[s],mv>=12?{py:0,...o}:s==='mystique'||s==='flottant'?{py:-.05,LF:[.26,0,-.13,0],RF:[-.28,.03,.15,.3],...o}:o)))}return cache.get(k)[q]}
// ---------- autres poses ----------
const acr=b=>po(b,{...ACC,LH:[b[12]*.9,b[13]-.02,b[14]],RH:[b[15]*.9,b[16],b[17]]});
const BLH=b=>po(b,{le:-.10,lc:.10,py:-.10,ya:1.0,LH:[.36,.22,-.05],RH:[.32,.10,.10],hp:.25,el:.0,er:0});
const BLB=b=>po(b,{...ACC,le:.12,LH:[.40,.05,-.06],RH:[.36,-.12,.10],hp:.2});
const TH=po(B0,{px:-.10,ya:.80,le:-.34,lc:-.20,hp:-.55,hr:.2,LH:[.25,-.35,-.50],RH:[-.05,-.40,.52],LF:[.32,.0,-.12,-.1],RF:[-.36,0,.16,.2]});
const TM=po(B0,{px:-.14,py:-.16,ya:.95,le:.60,lc:.30,hp:.35,LH:[.30,-.55,-.10],RH:[.22,-.58,.14],LF:[.30,0,-.14,0],RF:[-.36,0,.18,.3]});
const TB=po(B0,{py:-.22,ya:.8,le:.42,hp:.2,LH:[.40,-.60,-.20],RH:[.15,-.5,.35],LF:[.22,.10,-.12,.4],RF:[-.30,0,.16,.1]});
const VOL=po(null,{ya:.75,le:-.10,lc:-.25,hy:.8,hp:-.3,LH:[.55,.35,-.45],RH:[.50,.30,.48],LF:[.40,.25,-.16,.5],RF:[.28,.10,.20,.6]});
const DOS=po(null,{ya:.55,le:-.02,hy:.4,hp:-.1,LH:[-.10,-.10,-.90],RH:[-.18,-.30,.90],LF:[.10,.05,-.22,.5],RF:[.16,.42,.24,.3],el:.5,er:.5,ge:.3});
const TENU=po(null,{ya:.7,le:-.05,hy:.8,hp:-.35,LH:[.30,.40,-.45],RH:[.25,.35,.45],LF:[.12,.10,-.14,.8],RF:[-.10,.04,.16,.9]});
const WIN=[b=>po(b,{py:0,ya:.35,le:-.05,lc:-.08,hy:.2,hp:-.12,LH:[-.05,-.60,-.30],RH:[.12,.96,.18],LF:[.10,0,-.16,0],RF:[-.10,0,.18,0]}),b=>po(b,{py:0,ya:.25,le:-.03,hy:.15,hp:-.06,LH:[.30,-.20,.12],RH:[.32,-.14,-.12],LF:[.08,0,-.18,0],RF:[-.08,0,.18,0]}),b=>po(b,{py:-.04,ya:.2,le:-.10,lc:-.12,hy:.1,hp:-.3,LH:[-.02,.55,-.60],RH:[.02,.55,.60],LF:[.10,0,-.24,0],RF:[-.10,0,.24,0],el:.2,er:.2}),b=>po(b,{py:-.02,ya:.5,le:.38,lc:.15,hy:.5,hp:.3,LH:[.10,-.85,-.14],RH:[.08,-.85,.16],LF:[.06,0,-.10,0],RF:[-.06,0,.10,0]})];
const PERDU=po(B0,{py:-.46,ya:.6,le:.42,lc:.3,hp:.5,LH:[.45,-.70,-.10],RH:[.30,-.72,.20],LF:[.28,0,-.14,0],RF:[-.36,.05,.20,.9]});
// ---------- évaluation ----------
const tmp=new Float32Array(NP);
function respire(p,id,t){const s=PERSOS[id].p,v=s==='boxe'||s==='sprint'?7:s==='danse'?4.4:s==='lourd'||s==='sumo'?1.7:2.6,a=sin(t*v),c=cos(t*v);p[1]+=a*.011-(s==='boxe'?abs(c)*.018:0);p[7]+=a*.022;p[13]+=a*.018;p[16]+=c*.016;p[10]+=c*.012;
  if(s==='danse'){p[2]+=a*.06;p[0]+=c*.10;p[5]+=a*.07;p[14]+=a*.2;p[17]+=a*.2}if(s==='dandine'){p[5]+=sin(t*3)*.10;p[8]-=sin(t*3)*.05}if(s==='mystique'||s==='flottant'){p[1]+=sin(t*1.8)*.05;p[19]+=sin(t*1.8)*.05;p[23]+=sin(t*1.8)*.05}if(s==='mou'){p[1]+=sin(t*3.4)*.03;p[5]+=sin(t*2)*.05}if(s==='serpent'){p[7]+=sin(t*2.1)*.08;p[8]+=cos(t*1.7)*.08;p[11]+=sin(t*1.7)*.1}if(s==='pantin'){p[11]+=sin(t*2.3)*.12;p[13]+=sin(t*3)*.08}if(s==='zombie'){p[5]+=sin(t*1.6)*.05}
  return p}
const trap=(t,a,b,c)=>t<a?ss(t/a):t<b?1:1-ss((t-b)/(c-b));
export class Animateur{
  constructor(id){this.id=id;this.p=respire(garde(id).slice(),id,0);this.t=Math.random()*5;this.marche=0;this.st=-1;this.dx=0;this.vic=PERSOS[id].i%4;this.sol=true;this.k=.3}
  // j : combattant, a : fraction d'image ; renvoie la pose lissée
  maj(S,j,d,dt){this.t+=dt;const id=this.id=j.id,g=garde(id),st=PERSOS[id].p;let q=null,k=.24,sol=true;const w=S?S.j.indexOf(j):0;
    const cine=S&&S.cine>0&&S.cq===w;
    if(cine){const u=1-S.cine/62;const a=po(acr(g),{py:-.30,ya:.4,LH:[.10,-.40,-.42],RH:[.0,-.40,.46],hy:.4,hp:.1}),b=po(g,{py:.02,ya:.15,le:-.12,lc:-.1,hy:.1,hp:-.18,LH:[.02,-.05,-.62],RH:[-.05,-.05,.66],LF:[.12,0,-.26,0],RF:[-.12,0,.26,0],el:.35,er:.35});q=u<.35?mel(g,a,ss(u/.35)):mel(a,b,ss((u-.35)/.2));if(u>.5){q[1]+=sin(this.t*70)*.004;q[13]+=sin(this.t*60)*.01}k=.4}
    else switch(j.st){
      case E.GARDE:{q=respire(g.slice(),id,this.t);const v=j.vx*j.f;if(abs(j.vx)>.002&&S.ph===1){this.marche+=v*3.9*(1+0*dt)*(dt*60);const f=this.marche,L=.24;q[18]=.26+sin(f)*L;q[19]=max(0,cos(f))*.13*(1);q[22]=-.24-sin(f)*L;q[23]=max(0,-cos(f))*.13;q[21]=q[19]*2;q[25]=.2+q[23]*2;q[4]+=v>0?.06:-.08;q[0]+=0;q[5]+=sin(f)*.03;k=.4}
        if(S&&S.ph===0){const u=S.pt/100;const n=PERSOS[id].i%3;if(u<.8){const e=trap(u,.2,.5,.8);const o=n===0?po(g,{le:.55,lc:.2,ya:.8,hp:.35,LH:[.10,-.80,-.12],RH:[.05,-.8,.14],LF:[.08,0,-.10,0],RF:[-.06,0,.10,0],py:-.02}):n===1?po(g,{ya:.3,hy:.5,le:-.05,LH:[.25,.05,.22],RH:[.28,.02,-.18],LF:[.12,0,-.18,0],RF:[-.12,0,.18,0],py:0}):po(g,{ya:.3,le:-.14,lc:-.12,hp:-.3,LH:[-.05,.30,-.72],RH:[-.05,.30,.74],LF:[.14,0,-.24,0],RF:[-.14,0,.24,0]});q=mel(q,o,e);k=.2}}
        break}
      case E.ACCROUPI:q=respire(acr(g),id,this.t);k=.34;break;
      case E.PRESAUT:q=po(acr(g),{py:-.32});k=.5;break;
      case E.SAUT:{const v=j.vy;q=po(g,{py:.0,le:.10,LH:[.40,.15,-.35],RH:[.15,.10,.40],LF:v>.05?[.12,.05,-.12,.9]:[.24,.42,-.14,.5],RF:v>.05?[-.16,-.02,.14,1]:[-.12,.34,.16,.8]});if(j.vol&&!['t'].includes(PERSOS[id].g)&&['ninja','danse','kungfu','felin','sprint','muay'].includes(st)){const u=cl((.158-v)/.30);q[31]=-j.vol*ss(u)*2*PI;q=po(q,{py:.0,le:.5,LF:[.30,.50,-.12,.6],RF:[.10,.45,.14,.6],LH:[.45,-.35,-.1],RH:[.40,-.38,.12]});q[31]=-j.vol*ss(u)*2*PI}sol=false;k=.35;break}
      case E.AVANT:q=po(g,{py:-.18,le:.50,LH:[.30,-.2,-.2],RH:[-.15,-.3,.3],LF:[.50,.05,-.10,.2],RF:[-.50,.10,.14,.9]});k=.4;break;
      case E.ARRIERE:q=po(g,{py:-.06,le:-.22,LF:[.44,.08,-.10,-.1],RF:[-.30,.10,.14,.6]});k=.4;break;
      case E.BLOC:q=j.cg?BLB(g):BLH(g);q[0]-=.05*max(0,1-j.t/8);k=.55;break;
      case E.TOUCHE:{const b=j.tp===1?TH:j.tp===2?TB:TM;const u=j.et?j.t/j.et:1;q=mel(b,g,ss((u-.55)/.45));k=j.t<3?.75:.3;break}
      case E.CHUTE:{const u=cl(j.t/16);q=mel(TH,VOL,ss(u*1.6));q[26]=ss(u)*1.35;sol=false;k=.4;break}
      case E.KO:{q=j.y>0||j.t<14?mel(TH,VOL,ss(j.t/12)):DOS.slice();q[26]=ss(j.t/16)*1.53;sol=false;k=j.y>0?.35:.3;break}
      case E.SOL:q=DOS.slice();q[26]=1.53;sol=false;k=.4;break;
      case E.LEVE:{const u=j.t/22;q=mel(po(acr(g),{py:-.50}),g,ss((u-.45)/.5));q[26]=(1-ss(u*1.8))*1.5;sol=u>.5;k=.4;break}
      case E.TENU:q=TENU.slice();q[4]+=sin(this.t*22)*.08;if(j.y>.8)q[26]=-1.45;else if(j.y>.15)q[26]=1.0;sol=false;k=.45;break;
      case E.GAGNE:{const b=WIN[this.vic](g);q=b;const s=sin(this.t*4);if(this.vic===0)q[16]+=s*.05;if(this.vic===2){q[13]+=s*.05;q[16]-=s*.05;q[1]+=abs(s)*.02}k=.12;break}
      case E.PERD:q=PERDU.slice();q[7]+=sin(this.t*3)*.04;k=.14;break;
      case E.COUP:{const r=this.attaque(S,j,d,g);q=r[0];k=r[1];sol=r[2];break}
      default:q=respire(g.slice(),id,this.t)}
    // lissage (angles ramenés au plus proche)
    const p=this.p;for(const i of[3,9,26,31]){const e=p[i]-q[i];if(abs(e)>PI)p[i]-=2*PI*Math.round(e/(2*PI))}
    const f=1-Math.pow(1-k,dt*60);for(let i=0;i<NP;i++)p[i]+=(q[i]-p[i])*f;if(abs(q[31])>.01)p[31]=q[31];else if(abs(p[31])<.02)p[31]=0;
    this.sol=sol&&!(st==='mystique'||st==='flottant')||sol&&j.st!==E.GARDE;return p}
  attaque(S,j,d,g){const t=j.t,id=j.id,st=PERSOS[id].p;
    if(j.mv<18){const n=N[j.mv],a=coup(id,j.mv,0),h=coup(id,j.mv,1),retour=j.mv>=12?h:j.mv>=6?acr(g):g;let q;if(t<n[0]*.55)q=a;else if(t<n[0]+n[1]+2)q=h;else q=mel(h,retour,ss((t-n[0]-n[1]-2)/max(4,n[2]*.7)));return[q.slice(),t<n[0]*.55?.5:t<n[0]+n[1]+2?.62:.36,j.mv<12]}
    if(j.mv===M.PRISE){let q;if(!j.seq)q=po(g,{le:.24,px:.12,LH:[.92,-.02,-.16],RH:[.90,-.06,.18]});else if(t<18)q=po(g,{le:.0,py:-.10,LH:[.80,.05,-.14],RH:[.78,.02,.16]});else q=po(g,{ya:1.7,le:.40,py:-.14,LH:[.80,-.40,-.2],RH:[.95,-.20,.0]});return[q,.4,true]}
    const s=coupDe(j),su=j.mv===M.SU,D=su?DSU[s.k]:DS[s.k],a0=D[0],a1=a0+D[1],ta=t-a0,fin=a1+D[2],av=t<a0,ap=t>=a1;const ret=q=>ap?mel(q,g,ss((t-a1-4)/(D[2]-6))):q;
    const poing=(q,n)=>{const i=n%2;const y=[.05,-.12,.12,-.20][n%4];return po(q,i?{ya:1.5,yc:.4,le:.18,RH:[1.0,y,0],LH:[.25,-.05,-.18],px:.08}:{ya:.7,yc:-.2,le:.14,LH:[1.0,y,0],RH:[.25,-.05,.2],px:.06})};
    const charge=()=>po(g,{ya:.55,yc:-.35,py:-.22,le:.04,LH:[-.05,-.42,.34],RH:[-.22,-.42,.40],LF:[.38,0,-.14,0],RF:[-.36,0,.18,.2]}),lache=()=>po(g,{ya:.95,py:-.18,le:.24,px:.12,LH:[.96,-.02,-.07],RH:[.94,-.06,.09],LF:[.48,0,-.14,0],RF:[-.44,.03,.16,.5]});
    const kk=su?'S'+s.k:s.k;
    switch(kk){
      case'proj':if(s.arc||['ninja','sabre','mamie','dandine','gorille'].includes(st))return[av?po(g,{ya:.5,yc:-.3,RH:[-.45,.40,.36],LH:[.55,.1,-.2],le:-.08}):ret(po(g,{ya:1.6,yc:.4,le:.30,px:.14,RH:[.95,.05,.0],LH:[-.1,-.3,-.3],RF:[-.4,.06,.1,.9]})),av?.32:.6,true];return[av?charge():ret(lache()),av?.3:.62,true];
      case'onde':return[av?po(g,{LH:[-.02,.90,-.16],RH:[-.05,.90,.16],le:-.16,py:.0}):ret(po(g,{...ACC,py:-.44,le:.66,lc:.25,LH:[.72,-.66,-.1],RH:[.70,-.66,.12]})),av?.3:.6,true];
      case'ante':{if(av)return[po(acr(g),{py:-.46,ya:.5,RH:[.05,-.62,.34]}),.5,true];const u=cl(ta/20);const q=po(g,{py:0,le:-.10,lc:-.1,RH:[.22,.97,.02],LH:[.10,-.40,-.26],LF:[.10,.36,-.10,.7],RF:[-.12,.02,.10,1],hp:-.4});q[3]=1.6+ss(u)*2*PI;q[9]=q[3]-.4;return[ap&&j.y<=0?mel(q,g,ss((t-a1)/14)):j.vy<0?po(g,{py:0,LH:[.4,.1,-.4],RH:[.2,.1,.45],LF:[.2,.3,-.1,.6],RF:[-.1,.25,.1,.8]}):q,.7,false]}
      case'rush':{if(av)return[po(g,{ya:.8,py:-.26,le:-.05,px:-.12,LH:[.30,-.1,-.2],RH:[-.25,-.05,.4]}),.35,true];let q;if(st==='taureau'||st==='lourd'||st==='brute')q=po(g,{ya:1.05,py:-.20,le:.95,lc:.2,hp:.55,LH:[-.05,-.45,-.45],RH:[-.15,-.45,.5]});else if(['fier','sprint','robot','flottant','mystique','aigle','felin','bete'].includes(st))q=po(g,{ya:1.4,py:.02,le:1.15,hp:-.2,LH:[.10,.98,-.10],RH:[.10,.95,.12],LF:[-.62,.62,-.08,1.2],RF:[-.72,.50,.10,1.2]});else q=po(g,{ya:1.6,yc:.4,py:-.18,le:.40,RH:[1.0,-.04,0],LH:[-.1,-.1,-.3],LF:[.56,.02,-.1,.1],RF:[-.58,.06,.1,1]});if(!ap&&q[4]<.8){q[18]+=sin(ta*.9)*.1;q[22]-=sin(ta*.9)*.1}return[ap?ret(q):q,.5,q[4]<1]}
      case'tour':{if(av)return[po(g,{py:-.20,ya:.2,LH:[.3,.1,-.5],RH:[-.2,.1,.5]}),.4,true];if(ap)return[mel(po(g,{py:-.14}),g,ss((t-a1)/12)),.4,true];const th=ta*.62;const q=po(g,{py:-.02,le:.0,LH:[.0,.0,-.7],RH:[.0,.0,.7],el:.8,er:.8});q[3]=1.57+th;q[9]=q[3];q[22]=cos(-th)*1.08;q[24]=sin(-th)*-1.08*-1;q[24]=-sin(th)*1.08;q[23]=.86;q[25]=.4;q[18]=0;q[19]=.0;q[20]=0;q[21]=.5;q[12]=cos(th+1.3)*.8;q[14]=-sin(th+1.3)*.8;q[15]=cos(th-1.7)*.8;q[17]=-sin(th-1.7)*.8;this.p[3]=q[3];this.p[9]=q[9];return[q,.85,false]}
      case'flur':{if(av)return[charge(),.35,true];if(ap)return[ret(poing(g,1)),.3,true];const pi=BET.has(st)||LOU.has(st)?0:s.nom&&/orteil/i.test(s.nom)?1:0;if(pi){const n=floor(ta/3);return[po(g,{ya:1.8,le:-.35,LF:[0,0,-.08,0],RF:[n%2?1.08:.5,[.9,1.25,.6,1.05][n%4],0,.3]}),.8,true]}return[poing(g,floor(ta/3)),.8,true]}
      case'tele':if(t<14)return[po(g,{py:-.14,ya:.3,LH:[.22,.1,.12],RH:[.24,.05,-.12],hp:.2}),.4,true];return[t<a0?coup(id,2,0).slice():ret(coup(id,2,1).slice()),.6,true];
      case'saut':{if(av)return[po(acr(g),{py:-.44}),.5,true];if(ap)return[mel(po(acr(g),{py:-.42,le:.5}),g,ss((t-a1)/16)),.45,true];const q=j.vy>.0?po(g,{py:0,le:.35,LH:[.1,.85,-.2],RH:[.05,.85,.22],LF:[.25,.5,-.14,.5],RF:[.1,.45,.16,.6]}):LOU.has(st)?po(g,{py:0,le:.9,LH:[.75,-.4,-.35],RH:[.72,-.42,.38],LF:[-.5,.55,-.16,1.1],RF:[-.55,.5,.18,1.1]}):po(g,{py:0,le:-.25,ya:1.4,LF:[.45,.0,-.05,-.1],RF:[.0,.42,.12,.7],LH:[.1,.4,-.4],RH:[-.2,.4,.4]});return[q,.4,false]}
      case'chop':{if(!j.seq)return[t<a0?po(g,{ya:.6,LH:[.5,.1,-.6],RH:[.45,.05,.62],le:.1}):po(g,{px:.12,le:.30,LH:[.88,-.05,-.12],RH:[.86,-.10,.16]}),.45,true];const q=t-(a1-2);if(s.soin&&q<22)return[po(g,{px:.14,le:.35,hp:.4,LH:[.62,.05,-.22],RH:[.6,.0,.24]}),.35,true];if(q<17)return[po(g,{py:-.05,le:-.10,LH:[.30,.90,-.18],RH:[.28,.90,.20]}),.3,true];return[ret(po(g,{py:-.30,le:.70,lc:.2,LH:[.75,-.62,-.14],RH:[.72,-.64,.16],LF:[.4,0,-.2,0],RF:[-.34,0,.24,.2]})),.5,true]}
      case'pluie':case'Smeteore':return[av?po(g,{py:-.16,le:.2,LH:[.2,-.5,-.3],RH:[.1,-.5,.34]}):ret(po(g,{py:.0,ya:.5,le:-.16,hp:-.4,LH:[.05,.92,-.26],RH:[.0,.92,.28],LF:[.18,0,-.2,0],RF:[-.18,0,.22,0]})),av?.3:.4,true];
      case'piege':return[t<a1?po(g,{...ACC,py:-.48,le:.62,lc:.2,RH:[.62,-.70,.05],LH:[.1,-.3,-.3]}):ret(po(g,{...ACC})),.35,true];
      case'bouc':return[ap?ret(BLH(g)):po(g,{py:-.12,ya:.5,LH:[.42,.12,.16],RH:[.44,.06,-.14],hp:.05,LF:[.3,0,-.2,0],RF:[-.28,0,.22,0]}),.5,true];
      case'souffle':return[av?po(g,{le:-.24,lc:-.16,hp:-.35,LH:[.1,-.3,-.45],RH:[0,-.3,.5]}):ret(po(g,{le:.34,lc:.18,px:.08,hp:-.08+sin(t*.6)*.05,LH:[-.10,-.45,-.45],RH:[-.18,-.45,.5]})),.35,true];
      case'tourb':return[av?po(g,{py:-.2,LH:[.3,-.5,-.2],RH:[.2,-.5,.24]}):ret(po(g,{py:.02,ya:.6,le:-.08,LH:[.72,.55,-.20],RH:[.70,.50,.26]})),.35,true];
      case'Srayon':{const q=av?charge():ret(lache());if(!av&&!ap){q[0]+=sin(t*2.1)*.008;q[13]+=sin(t*2.7)*.012;q[16]+=cos(t*2.3)*.012}return[q,av?.3:.6,true]}
      case'Srafale':{if(j.seq===1){const n=floor(j.dm/5);if(j.dm>74)return[j.dm<81?po(acr(g),{py:-.46,RH:[.05,-.62,.34],ya:.5}):coup(id,8,1).slice(),.6,true];return[n%3===2?coup(id,3+n%2,1).slice():poing(g,n),.8,true]}if(j.seq===2)return[mel(coup(id,8,1),g,ss((t-a1-8)/18)),.35,true];return[av?po(g,{py:-.24,ya:.8,le:.2}):po(g,{ya:1.2,py:-.2,le:.62,LH:[.6,-.1,-.2],RH:[-.2,-.2,.4],LF:[.55,.04,-.1,.1],RF:[-.6,.08,.1,1]}),.45,true]}
      case'Secrase':{if(!j.seq)return[po(g,{px:.1,py:-.14,le:.34,LH:[.85,.0,-.3],RH:[.82,-.05,.34]}),.45,true];if(j.seq===1){const q=j.dm<44?po(g,{py:0,le:.0,LH:[.25,.9,-.2],RH:[.22,.9,.22],LF:[.16,.2,-.12,.9],RF:[-.10,.1,.14,1]}):po(g,{py:0,le:.6,LH:[.6,-.5,-.2],RH:[.58,-.52,.22],LF:[.2,.4,-.16,.5],RF:[-.2,.4,.2,.6]});return[q,.4,false]}return[ret(po(acr(g),{py:-.48,le:.6,LH:[.6,-.66,-.2],RH:[.58,-.66,.22]})),.4,true]}
      case'Snova':{if(av)return[po(g,{py:-.3,ya:.3,le:.5,lc:.3,hp:.4,LH:[.25,-.35,.10],RH:[.25,-.35,-.08],LF:[.14,0,-.16,.2],RF:[-.12,0,.18,.3]}),.35,true];return[ret(po(g,{py:.10,ya:.15,le:-.18,lc:-.2,hy:.1,hp:-.4,LH:[.02,.42,-.86],RH:[-.02,.42,.88],LF:[.12,.10,-.26,.9],RF:[-.12,.10,.28,.9]})),.6,ap]}
      case'Shorde':return[av?po(g,{ya:.4,RH:[-.3,.6,.4],LH:[.2,-.2,-.4],le:-.1}):ret(po(g,{ya:.9,le:.12,LH:[.98,.12,-.04],RH:[-.1,-.5,.3],hp:-.05})),av?.3:.5,true];
    }return[g.slice(),.3,true]}
}
