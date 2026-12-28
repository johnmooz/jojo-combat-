// Règles du combat. Déterministe (60 images/s, additions et multiplications seulement) pour le jeu en réseau.
import {PERSOS,GAB,TAILLE,BONUS} from './donnees.js';
export const T={H:1,B:2,G:4,D:8,pf:16,pm:32,PF:64,kf:128,km:256,KF:512,SP:1024,SU:2048,TH:4096};
const P3=[T.pf,T.pm,T.PF],K3=[T.kf,T.km,T.KF];
export const E={GARDE:0,SAUT:1,PRESAUT:2,AVANT:3,ARRIERE:4,COUP:5,TOUCHE:6,BLOC:7,CHUTE:8,SOL:9,LEVE:10,TENU:11,GAGNE:12,PERD:13,KO:14,ACCROUPI:15,OBJET:16,TOURNE:17};
export const LIM=6.4,ECART=5.0,PORTEE=1;
// [départ, actif, retour, dégâts, étourdi, garde, portée, hauteur, demi-hauteur, type 0 normal 1 bas 2 haut, effet 0 rien 1 lève 2 renverse, recul]
export const N=[
 [4,3,8,30,15,11,.80,1.36,.16,0,0,.05],[7,4,13,60,19,14,.96,1.30,.18,0,0,.07],[11,4,19,96,24,17,1.06,1.34,.22,0,0,.11],
 [6,3,11,40,16,12,.98,.62,.20,0,0,.05],[9,4,15,72,20,15,1.12,1.06,.22,0,0,.08],[13,5,21,108,25,18,1.22,1.46,.26,0,2,.12],
 [5,3,9,30,15,11,.80,.86,.16,0,0,.05],[8,4,14,60,18,13,.98,.90,.18,0,0,.07],[7,7,25,96,26,17,.70,1.62,.50,0,1,.06],
 [5,3,10,32,15,11,.98,.12,.16,1,0,.05],[8,4,15,62,18,13,1.12,.14,.16,1,0,.07],[10,5,25,92,24,17,1.30,.12,.18,1,2,.08],
 [5,14,4,44,16,12,.66,1.15,.24,2,0,.05],[6,11,4,66,19,14,.78,1.10,.26,2,0,.06],[8,8,4,92,23,17,.88,1.05,.30,2,0,.08],
 [5,14,4,46,16,12,.74,.72,.28,2,0,.05],[7,11,4,70,19,14,.92,.70,.28,2,0,.06],[9,8,4,98,23,17,1.02,.66,.32,2,0,.08]];
export const M={S0:20,SU:26,PRISE:27,PROV:28};
// durées des coups spéciaux [départ, actif, retour]
export const DS={proj:[13,2,25],onde:[16,2,26],ante:[5,16,32],rush:[12,20,20],tour:[8,34,18],flur:[8,42,18],tele:[16,8,22],saut:[7,40,18],chop:[7,4,30],pluie:[20,4,26],piege:[16,2,20],bouc:[3,40,14],souffle:[12,40,20],tourb:[12,30,22]};
export const DSU={rayon:[10,70,30],rafale:[8,30,30],meteore:[14,80,30],ecrase:[6,14,40],nova:[14,26,36],horde:[12,84,28]};
const ab=x=>x<0?-x:x,mn=(a,b)=>a<b?a:b,mx=(a,b)=>a>b?a:b,cl=(x,a,b)=>x<a?a:x>b?b:x;
function neuf(id,x,f){const p=PERSOS[id];return{id,x,y:0,vx:0,vy:0,f,st:0,t:0,mv:-1,fo:0,pv:GAB[p.g].pv,me:0,et:0,tc:0,nc:0,ca:0,inv:0,cv:0,ct:99,cg:0,hd:[5],ht:[0],pr:0,combo:0,cd:0,jug:0,gl:0,rd:0,ar:0,tp:0,ent:0,des:0,dm:0,seq:0,vol:0}}
export function etat(a,b,o={}){const S={i:0,ph:0,pt:0,temps:o.temps===0?-1:(o.temps||99)*60,gel:0,cine:0,cq:0,man:1,but:o.manches||2,j:[neuf(a,-1.35,1),neuf(b,1.35,-1)],pj:[],n:1,r:o.graine||12345,bonus:o.bonus?1+BONUS.findIndex(q=>q.id===o.bonus):0,ent:o.ent?1:0,gag:-1,sc:0};
  if(o.pv)S.j[1].pv=S.j[1].pv*o.pv;S.mp=[GAB[PERSOS[a].g].pv,S.j[1].pv];S.fm=o.fm||1;if(S.bonus){const B=BONUS[S.bonus-1];S.j[1].pv=S.mp[1]=B.pv;S.j[1].st=E.OBJET;S.j[1].x=2.4;S.j[0].x=-2.2-B.l*.12;S.temps=30*60;S.but=1}return S}
const cop=o=>({...o,hd:o.hd.slice(),ht:o.ht.slice()});
export const clone=S=>({...S,j:[cop(S.j[0]),cop(S.j[1])],pj:S.pj.map(p=>({...p})),mp:S.mp});
export function empreinte(S){let h=7;const f=v=>{h=(Math.imul(h,31)+Math.round(v*4096))|0};for(const j of S.j){f(j.x);f(j.y);f(j.pv);f(j.me);f(j.st);f(j.t);f(j.mv)}f(S.pj.length);f(S.temps);f(S.ph);return h}
const alea=S=>{S.r=(Math.imul(S.r,1103515245)+12345)&0x7fffffff;return S.r/0x7fffffff};
export const gab=j=>GAB[PERSOS[j.id].g];
export const ech=j=>TAILLE[PERSOS[j.id].id]/1.8;
const libre=j=>j.st===E.GARDE||j.st===E.ACCROUPI;
const acc=j=>j.st===E.ACCROUPI||(j.st===E.COUP&&j.mv>=6&&j.mv<12)||(j.st===E.BLOC&&j.cg);
export const hauteur=j=>(j.st===E.SOL||j.st===E.LEVE?.5:acc(j)?1.12:j.st===E.SAUT||j.y>0?1.45:1.72)*ech(j);
export function duree(j){if(j.mv<0)return 0;if(j.mv<18){const n=N[j.mv];return n[0]+n[1]+n[2]}if(j.mv===M.PRISE)return 26;const s=coupDe(j);const d=j.mv===M.SU?DSU[s.k]:DS[s.k];return d[0]+d[1]+d[2]}
export const coupDe=j=>j.mv===M.SU?PERSOS[j.id].su:PERSOS[j.id].sp[j.mv-M.S0];
let EV=null;const ev=(k,o)=>{EV.push({k,...o})};
// --- lecture des commandes ---
function lit(j,e,pe){const g=e&T.G?1:0,d=e&T.D?1:0;const av=(j.f>0?d:g)&&!(j.f>0?g:d),ar=(j.f>0?g:d)&&!(j.f>0?d:g),h=e&T.H,b=e&T.B&&!h;const n=5+(av?1:ar?-1:0)+(h?3:b?-3:0);
  if(j.hd[j.hd.length-1]!==n){j.hd.push(n);j.ht.push(0);if(j.hd.length>12){j.hd.shift();j.ht.shift()}}for(let i=0;i<j.ht.length;i++)j.ht[i]++;
  if(n===4||n===1){j.ct=0;j.cv++}else{j.ct++;if(j.ct>14)j.cv=0}
  j.nv=e&~pe;return n}
// âge (en images) depuis le début de l'entrée i ; vu si terminé il y a moins de max
function suite(j,motif,max){let i=j.hd.length-1,q=motif.length-1;for(;i>=0&&q>=0;i--){const fin=i+1<j.hd.length?j.ht[i+1]:0;if(fin>max)return false;const d=j.hd[i];if(motif[q]===6?(d===6||d===9||(d===3&&q===motif.length-1&&false)):motif[q]===4?(d===4||d===7):d===motif[q])q--}return q<0}
function commande(j,n,e){const nv=j.nv;let fo=-1,poing=0;for(let i=0;i<3;i++){if(nv&P3[i]){fo=i;poing=1}}if(fo<0)for(let i=0;i<3;i++)if(nv&K3[i])fo=i;
  const plein=j.me>=1000;
  if(plein&&(nv&T.SU||(fo>=0&&suite(j,[2,6,2,6],34))||((e&(T.PF|T.KF))===(T.PF|T.KF)&&nv&(T.PF|T.KF))))return[M.SU,2];
  if(nv&T.SP){const s=n===6||n===9?2:n===4||n===7?1:n===2||n===1||n===3?3:n===8?5:0;return[M.S0+(s===2?4:s===3?3:s===5?5:s),1]}
  if(fo<0)return null;const last=j.hd[j.hd.length-1];
  if(last===6&&j.cv>=45&&j.ct<=12){const c=j.cv;j.cv=0;return[M.S0+(poing?4:5),c>=180?3:fo]}
  if((last===6||last===9)&&suite(j,[2,6],20))return[M.S0+(poing?0:2),fo];
  if((last===4||last===7)&&suite(j,[2,4],20))return[M.S0+(poing?1:3),fo];
  return null}
function lance(S,j,mv,fo){j.st=E.COUP;j.t=0;j.mv=mv;j.fo=fo;j.nc=0;j.ca=0;j.dm=0;j.seq=0;j.pr=0;const w=S.j.indexOf(j);
  if(mv===M.SU){j.me=0;S.cine=62;S.cq=w;j.inv=90;ev('super',{w,x:j.x,y:j.y});return}
  if(mv>=M.S0&&mv<M.SU){const s=coupDe(j);j.me=mn(1000,j.me+18);if(s.k==='ante')j.inv=10;ev('special',{w,x:j.x,s:mv-M.S0,fo});}
  else if(mv<18)ev('coup',{w,mv,x:j.x})}
// --- dégâts ---
const scal=c=>c<2?1:mx(.32,1-.095*(c-1));
// a frappe d : renvoie 0 raté 1 touché 2 bloqué
function frappe(S,a,d,q){const w=S.j.indexOf(d);if(d.inv>0||d.st===E.KO||d.st===E.SOL||d.st===E.TENU&&!q.tenu||S.ph!==1&&!q.fin)return 0;
  if(d.st===E.OBJET){const dg=q.dg*gab(a).force;d.pv=mx(0,d.pv-dg);S.gel=mx(S.gel,q.gel??6);d.et=8;a.me=mn(1000,a.me+dg*.55);S.sc+=dg|0;ev('casse',{x:cl(q.x,d.x-BONUS[S.bonus-1].l/2,d.x+BONUS[S.bonus-1].l/2),y:q.y,dg,w});if(d.pv<=0){S.ph=2;S.pt=0;S.gag=0;ev('detruit',{x:d.x})}return 1}
  // parade
  if(d.st===E.COUP&&d.mv>=M.S0&&d.mv<M.SU&&coupDe(d).k==='bouc'&&d.t>=3&&d.t<43&&!q.prise){ev('parade',{x:d.x+d.f*.5,y:1.2,w});d.me=mn(1000,d.me+110);if(!q.pj&&ab(a.x-d.x)<1.9){a.st=E.CHUTE;a.t=0;a.vy=.10;a.vx=-a.f*.07;a.mv=-1;const dg=(90+d.fo*18)*gab(d).force;a.pv=mx(S.ent?1:0,a.pv-dg);S.gel=12;ev('touche',{x:a.x,y:1.2,w:S.j.indexOf(a),fo:2,dg,fx:coupDe(d).fx});d.combo=1;if(a.pv<=0)ko(S,a)}return 2}
  const e=d.ent,arr=d.f>0?e&T.G:e&T.D,bas=e&T.B,sol=d.y<=0;const peut=sol&&(libre(d)||d.st===E.BLOC)&&arr;const bl=peut&&!q.prise&&!(q.ty===1&&!bas)&&!(q.ty===2&&bas);
  const dir=q.dir??a.f;
  if(bl){d.st=E.BLOC;d.t=0;d.et=q.bl||13;d.cg=bas?1:0;d.vx=dir*(q.rc||.06)*1.1/gab(d).poids;d.f=-dir||d.f;const chip=q.sp?q.dg*.12:0;d.pv=mx(1,d.pv-chip);a.me=mn(1000,a.me+q.dg*.25);d.me=mn(1000,d.me+q.dg*.3);S.gel=mx(S.gel,q.gel??5);ev('bloc',{x:q.x,y:q.y,w,fo:q.fo||0});return 2}
  const vol=d.y>0||d.st===E.CHUTE;if(d.st===E.TOUCHE||d.st===E.CHUTE||d.st===E.TENU||(a.combo&&d.et>0))a.combo++;else{a.combo=1;d.jug=0}
  if(vol){d.jug++;}
  if(d.jug>7&&!q.sup)return 0;
  let dg=q.dg*gab(a).force*(q.sup?mx(.6,scal(a.combo)):scal(a.combo))*(w===0?S.fm:1);const contre=d.st===E.COUP&&d.t<8&&!q.sup;if(contre){dg*=1.15;ev('contre',{w})}
  d.pv=mx(S.ent?1:0,d.pv-dg);if(S.ent)d.rd=90;a.cd=a.combo>1?a.cd+dg:dg;a.me=mn(1000,a.me+dg*.72+(q.sup?0:6));d.me=mn(1000,d.me+dg*.42);S.gel=mx(S.gel,q.gel??(5+(q.fo||0)*2));if(w===1)S.sc+=(dg*10|0)+a.combo*20;
  ev('touche',{x:q.x,y:q.y,w,fo:q.fo||0,dg,fx:q.fx,combo:a.combo,sup:q.sup?1:0});
  d.mv=-1;d.f=-dir||d.f;d.cv=0;
  if(d.pv<=0){ko(S,d);d.vx=dir*.085;d.vy=.13;return 1}
  if(vol||q.ef===1||q.ef===2||q.ef===3){d.st=E.CHUTE;d.t=0;d.et=1;d.vy=q.vy??(q.ef===1?.165:q.ef===3?.10:vol?.085:.075);d.vx=dir*(q.vx??(q.ef===2?.05:.045))/gab(d).poids;d.y=mx(d.y,.02)}
  else{d.st=E.TOUCHE;d.t=0;d.et=(q.et||16)+(contre?4:0);d.tp=q.y>1.15*ech(d)?1:q.y<.45?2:0;d.vx=dir*(q.rc||.06)*1.15/gab(d).poids}
  return 1}
function ko(S,d){if(S.ph!==1)return;d.st=E.KO;d.t=0;d.mv=-1;d.y=mx(d.y,.02);S.ph=2;S.pt=0;S.gag=1-S.j.indexOf(d);S.gel=22;const a=S.j[S.gag];ev('ko',{w:1-S.gag,parfait:a.pv>=S.mp[S.gag]})}
const larg=d=>d.st===E.OBJET?.0:.26*ech(d);
// boîte de coup devant l'attaquant
function zone(S,a,d,av,lg,y,hy,o={}){// av : distance du bord avant, lg : largeur vers l'arrière
  const x1=a.x+a.f*av,x0=a.x+a.f*(av-lg),lo=mn(x0,x1),hi=mx(x0,x1);let w=larg(d);if(d.st===E.OBJET)w=BONUS[S.bonus-1].l/2;const c=o.arr?ab(a.x-d.x)<av+w:hi>d.x-w&&lo<d.x+w;const h=d.st===E.OBJET?2.4:hauteur(d);return c&&a.y+y+hy>d.y&&a.y+y-hy<d.y+h}
const pt=(a,d,y)=>({x:(a.x+a.f*.4+d.x)/2+ (d.x-a.x)*.22,y:a.y+y});
function tir(S,a,o){S.pj.push({n:S.n++,w:S.j.indexOf(a),x:a.x+a.f*.75,y:1.15*ech(a),vx:a.f*.1,vy:0,g:0,v:150,h:1,cd:0,dg:70,ty:0,ef:0,fx:'energie',fo:0,k:'proj',r:.24,sp:1,bl:15,et:20,t:0,sup:0,...o})}
// --- un combattant pendant un coup ---
function agit(S,j,d){const t=j.t,E1=ech(j);
  if(j.mv<18){const n=N[j.mv],air=j.mv>=12;if(!air){j.vx*=.8;if(j.mv===8&&t===n[0])ev('siffle',{w:S.j.indexOf(j),fo:2});}
    if(t>=n[0]&&t<n[0]+n[1]&&!j.nc){const av=n[6]*E1+.10;if(zone(S,j,d,av,av+.15,n[7]*(air?1:E1),n[8]*E1)){const p=pt(j,d,n[7]*E1);const r=frappe(S,j,d,{dg:n[3],et:n[4],bl:n[5],ty:n[9],ef:n[10]===2&&j.mv===5?0:n[10],rc:n[11],x:p.x,y:p.y,fo:j.mv%3,fx:null});if(r){j.nc=1;j.ca=r;if(j.y<=0&&(d.x>LIM-.4||d.x<-LIM+.4))j.vx=-j.f*n[11]*.9}}}
    if(air)return;if(t>=n[0]+n[1]+n[2]){j.st=j.mv>=6&&j.ent&T.B?E.ACCROUPI:E.GARDE;j.t=0;j.mv=-1}return}
  if(j.mv===M.PRISE){j.vx=0;if(t===4&&ab(j.x-d.x)<.95&&d.y<=0&&d.inv<=0&&S.ph===1&&(libre(d)||d.st===E.COUP||d.st===E.AVANT||d.st===E.ARRIERE||d.st===E.PRESAUT&&0)){d.st=E.TENU;d.t=0;d.mv=-1;j.seq=1;j.cd=j.ent&(j.f>0?T.G:T.D)?1:0;ev('attrape',{x:(j.x+d.x)/2,y:1.2})}
    if(j.seq===1){d.x=j.x+j.f*.55;d.y=0;d.f=-j.f;if(t===20){if(j.cd){j.f=-j.f;d.x=j.x+j.f*.55}d.st=E.TOUCHE;frappe(S,j,d,{dg:120,ef:3,vx:.075,vy:.115,prise:1,x:d.x,y:1.1,fo:2,tenu:1});j.seq=2}}
    if(t>=(j.seq?38:30)){j.st=E.GARDE;j.t=0;j.mv=-1}return}
  const s=coupDe(j),su=j.mv===M.SU,D=su?DSU[s.k]:DS[s.k],fo=j.fo,k3=fo===3?1.35:1,F=(1+.13*mn(fo,2))*k3,a0=D[0],a1=a0+D[1],fin=a1+D[2];const fxs=s.fx,w=S.j.indexOf(j);
  const tape=(dg,o={},av=1.1,y=1.2,hy=.5)=>{if(!zone(S,j,d,av*E1+.1,av*E1+.35,y*E1,hy*E1,o))return 0;const p=pt(j,d,y*E1);return frappe(S,j,d,{dg:dg*F,sp:1,fx:fxs,x:p.x,y:p.y,fo:2,et:24,bl:16,...o})};
  const actif=t>=a0&&t<a1,ta=t-a0;
  if(!su){switch(s.k){
    case'proj':j.vx=0;if(t===a0&&!S.pj.some(p=>p.w===w&&p.k==='proj'&&!p.sup))tir(S,j,s.arc?{vx:j.f*(.062+.018*fo),vy:.115,g:.0052,dg:78*F,ef:0,fx:fxs,arc:1,r:.26,fo}:{vx:j.f*(.082+.020*mn(fo,2)),dg:72*F,fx:fxs,h:fo===3?2:1,fo,r:fo===3?.34:.24,ef:fo===3?2:0});break;
    case'onde':j.vx=0;if(t===a0){tir(S,j,{k:'onde',y:.25,vx:j.f*(.075+.02*fo),dg:70*F,ty:1,fx:fxs,fo,r:.30,v:70,ef:2});ev('sol',{x:j.x+j.f*.7,fx:fxs})}break;
    case'ante':if(t===a0){j.vy=.150+.012*fo;j.vx=j.f*(.020+.008*fo);j.y=.01}if(actif&&j.nc<(fo>1?2:1)&&t>=j.dm){const r=tape(j.nc?50:88,{ef:1,vy:.15,vx:.03,gel:9},.85,1.45,.75);if(r){j.nc++;j.dm=t+7;j.ca=0}}if(t>a0&&j.y<=0){if(t<a1)j.t=a1;j.vx=0}else if(t>=a1-1&&j.y>0)j.t=a1-1;break;
    case'rush':if(t<a0)j.vx=0;else if(actif&&!j.nc){j.vx=j.f*(.125+.024*mn(fo,2)+(fo===3?.03:0));const r=tape(92,{ef:2,rc:.10,gel:10,vx:.075},.80,1.05,.55);if(r){j.nc=1;j.vx=r===2?-j.f*.05:j.f*.03;j.t=a1}}else j.vx*=.82;break;
    case'tour':if(actif){j.vx=j.f*(.052+.012*fo);j.y=mx(0,mn(.30,ta*.05,(a1-t)*.05));if(ta%9===3&&j.nc<2+fo){const r=tape(34,{ef:j.nc>=1+fo?2:0,rc:.045,gel:5,et:22},1.05,1.15,.5);if(r)j.nc++}if(ta%9===0)ev('siffle',{w,fo:1})}else{j.vx*=.7;j.y=0}break;
    case'flur':j.vx=actif&&ta%14<6?j.f*.018:0;if(actif&&ta%6===2){const der=ta>=D[1]-7;const r=tape(der?46:19,{ef:der?2:0,rc:der?.10:.022,gel:der?9:2,et:18,bl:12},1.12,1.2,.5);if(r)j.nc++;ev('siffle',{w,fo:0})}break;
    case'tele':j.vx=0;if(t===1)ev('tele',{x:j.x,y:.9,fx:fxs});if(t===12){j.x=cl(d.x+(fo===0?-1:1)*(d.x>=j.x?1:-1)*.85,-LIM,LIM);j.f=d.x>=j.x?1:-1;j.inv=4;ev('tele',{x:j.x,y:.9,fx:fxs})}if(t>=2&&t<14)j.inv=2;if(actif&&!j.nc){if(tape(88,{ef:0,rc:.09,et:26},.95,1.2,.45))j.nc=1}break;
    case'saut':if(t===a0){const dx=d.x-j.x;j.vy=.150;j.vx=cl(dx/44,-.10,.10);j.y=.01;j.inv=6}if(actif){if(t>a0+18)j.vy-=.0045;if(!j.nc&&t>a0+14){const r=tape(104,{ty:2,ef:2,gel:11},.6,.45,.6);if(r)j.nc=1}if(t>a0+4&&j.y<=0){j.t=a1;j.vx=0;ev('sol',{x:j.x,fx:fxs});}}else if(t>=a1&&j.y>0)j.t=a1-1;break;
    case'chop':j.vx=t<a0?j.f*(.03+.015*fo):0;if(actif&&!j.seq&&d.st!==E.OBJET){if(ab(j.x-d.x)<1.15*mx(E1,1)&&d.y<=.05&&d.inv<=0&&d.st!==E.SOL&&d.st!==E.TENU&&d.st!==E.PRESAUT&&d.st!==E.TOUCHE&&d.st!==E.CHUTE&&d.st!==E.BLOC&&S.ph===1){d.st=E.TENU;d.t=0;d.mv=-1;d.inv=0;j.seq=1;j.dm=t;j.t=a1-2;ev('attrape',{x:d.x,y:1.2})}}else if(actif&&!j.nc&&d.st===E.OBJET){if(tape(110))j.nc=1}
      if(j.seq===1){const q=t-(a1-2);d.x=j.x+j.f*(.55-.0*q);d.f=-j.f;d.y=q<16?q*.045*(s.soin?.1:1):mx(0,.72-(q-16)*.12)*(s.soin?.1:1);if(q===22){j.seq=2;d.st=E.TOUCHE;d.y=.02;frappe(S,j,d,{dg:165*F,ef:3,vy:.09,vx:.055,prise:1,tenu:1,sp:1,fx:fxs,x:d.x,y:.7,fo:2,gel:13});ev('sol',{x:d.x,fx:fxs});if(s.soin)j.pv=mn(S.mp[w],j.pv+70)}}break;
    case'pluie':j.vx=0;if(t===a0)for(let i=0;i<3+(fo>1?1:0);i++)tir(S,j,{k:'pluie',x:cl(d.x+(i-1)*.62*j.f,-LIM,LIM),y:4.6+i*.9,vx:0,vy:-.105-.0*i,dg:40*F,ef:0,fx:fxs,fo,v:120,ty:0,et:22,r:.26});break;
    case'piege':j.vx=0;if(t===a0){S.pj=S.pj.filter(p=>!(p.w===w&&p.k==='piege'));tir(S,j,{k:'piege',x:cl(j.x+j.f*(1.0+.8*mn(fo,2)),-LIM,LIM),y:.08,vx:0,v:420,dg:80*F,ef:1,ty:0,fx:fxs,fo,r:.36})}break;
    case'bouc':j.vx=0;if(t===3)ev('bouc',{w,fx:fxs});break;
    case'souffle':j.vx=0;if(actif&&ta%8===4){tape(26,{rc:.03,gel:2,et:20,bl:13,ef:ta>30?2:0},1.75+.15*fo,1.15,.42)}break;
    case'tourb':j.vx=0;if(t===a0)ev('colonne',{x:j.x+j.f*1.1,fx:fxs,w});if(actif&&ta%7===3&&zone(S,j,d,1.75,1.4,1.4,1.5)){frappe(S,j,d,{dg:26*F,sp:1,fx:fxs,x:d.x,y:d.y+1,ef:1,vy:.10,vx:.01,gel:3,bl:14,fo:1})}break;
  }}else{const X=o=>({sup:1,sp:1,gel:3,...o});
   switch(s.k){
    case'rayon':j.vx=0;j.inv=t<a1?3:0;if(actif&&ta%6===2){const der=ta>=D[1]-7;if(zone(S,j,d,13,12.6,1.15*E1,.5)){frappe(S,j,d,X({dg:der?70:26,ef:der?2:3,vy:der?.12:.045,vx:der?.09:.03,x:d.x-j.f*.2,y:d.y+1.1,fx:fxs,bl:16,rc:.05,fo:der?2:1}))}}break;
    case'rafale':if(!j.seq){j.vx=actif?j.f*.19:0;if(actif){const r=tape(40,X({et:30,rc:0,ef:0}),.9,1.1,.8);if(r===1&&d.st!==E.OBJET&&d.st!==E.KO){j.seq=1;j.cd=0;j.t=a0;j.dm=0;j.vx=0;d.st=E.TENU;d.t=0;d.y=0}else if(r)j.t=a1}}
      else if(j.seq===1){j.inv=3;j.dm++;const q=j.dm;j.t=a0;j.vx=0;d.st=E.TENU;d.x=cl(d.x,-LIM+.2,LIM-.2);const cx=d.x-j.f*.72;j.x+=(cx-j.x)*.3;if(q%5===0&&q<70){d.y=0;d.st=E.TOUCHE;frappe(S,j,d,X({dg:15,et:20,rc:0,x:d.x-j.f*.15,y:.7+((q*7)%9)*.11,fx:fxs,fo:1,tenu:1,gel:1}));if(d.st===E.KO){j.seq=2;j.t=a1}}if(q===82&&d.st!==E.KO){j.seq=2;d.st=E.TOUCHE;frappe(S,j,d,X({dg:130,ef:1,vy:.17,vx:.06,x:d.x,y:1.4,fx:fxs,fo:2,tenu:1,gel:18}));ev('sol',{x:d.x,fx:fxs});j.t=a1}}break;
    case'meteore':j.vx=0;j.inv=t<a1?3:0;if(actif&&ta%8===0){const i=ta/8;tir(S,j,{k:'pluie',x:cl(d.x+((i*5)%7-3)*.34,-LIM,LIM),y:5.4,vx:j.f*.012,vy:-.15,dg:42,ef:i>7?2:0,fx:fxs,fo:2,v:90,et:26,r:.42,sup:1})}break;
    case'ecrase':if(!j.seq){j.vx=t<a0?0:actif?j.f*.13:0;if(actif&&d.st===E.OBJET){if(tape(420,X({gel:20}),1,1.1,.8))j.t=a1}else if(actif&&ab(j.x-d.x)<1.25*mx(E1,1)&&d.y<=1.0&&d.inv<=0&&d.st!==E.SOL&&d.st!==E.KO&&S.ph===1){d.st=E.TENU;d.t=0;d.mv=-1;j.seq=1;j.dm=0;ev('attrape',{x:d.x,y:1.2})}}
      else if(j.seq===1){j.inv=3;j.t=a0;j.vx=0;const q=++j.dm;d.f=-j.f;d.x=j.x+j.f*.3;const h=q<34?q*.085:q<44?2.89:mx(0,2.89-(q-44)*.24);j.y=h;d.y=h+(q<44?1.1*E1:.0);if(q===57){j.y=0;d.y=.02;j.seq=2;d.st=E.TOUCHE;frappe(S,j,d,X({dg:400,ef:3,vy:.13,vx:.03,prise:1,tenu:1,x:d.x,y:.5,fx:fxs,fo:2,gel:22}));ev('seisme',{x:d.x,fx:fxs});j.t=a1}}break;
    case'nova':j.vx=0;j.inv=t<a1?3:0;if(t===a0)ev('nova',{x:j.x,fx:fxs,w});if(actif&&ta%5===1&&j.nc<5){const R=1.0+ta*.17;if(ab(d.x-j.x)-(d.st===E.OBJET?1:0)<R){const der=j.nc===4;frappe(S,j,d,X({dg:der?120:58,ef:der?1:3,vy:der?.17:.05,vx:.03,dir:d.x>=j.x?1:-1,x:d.x,y:d.y+1,fx:fxs,bl:15,fo:der?2:1}));j.nc++}}break;
    case'horde':j.vx=0;j.inv=t<a1?3:0;if(actif&&ta%7===0){const i=ta/7;tir(S,j,{k:'horde',x:j.x-j.f*(1.2+((i*3)%5)*.3),y:.45+((i*4)%6)*.27,vx:j.f*.19,dg:36,ef:i>10?2:0,fx:fxs,fo:1,v:80,et:24,r:.30,sup:1})}break;
   }}
  if(j.t>=fin){j.st=E.GARDE;j.t=0;j.mv=-1;j.y=0;j.vx=0}}
// --- projectiles ---
function projectiles(S){for(const p of S.pj){p.t++;p.v--;if(p.cd>0)p.cd--;p.vy-=p.g;p.x+=p.vx;p.y+=p.vy;const d=S.j[1-p.w],a=S.j[p.w];
    if(p.y<=.1&&(p.k==='pluie'||p.arc)){p.v=0;ev('impact',{x:p.x,y:.05,fx:p.fx,sup:p.sup});if(ab(d.x-p.x)<.65+(d.st===E.OBJET?.7:0)&&d.y<.9&&p.h>0)touche(S,p,a,d);continue}
    if(p.k==='piege'&&p.t<20)continue;
    const w=d.st===E.OBJET?BONUS[S.bonus-1].l/2:larg(d),h=d.st===E.OBJET?2.3:hauteur(d);if(p.cd<=0&&ab(p.x-d.x)<w+p.r&&p.y+p.r>d.y&&p.y-p.r<d.y+h)touche(S,p,a,d);
    if(p.x>LIM+1.6||p.x<-LIM-1.6)p.v=0}
  for(let i=0;i<S.pj.length;i++)for(let k=i+1;k<S.pj.length;k++){const p=S.pj[i],q=S.pj[k];if(p.w!==q.w&&p.v>0&&q.v>0&&p.k!=='piege'&&q.k!=='piege'&&ab(p.x-q.x)<p.r+q.r+.1&&ab(p.y-q.y)<p.r+q.r+.2){ev('impact',{x:(p.x+q.x)/2,y:p.y,fx:p.fx});if(!p.sup)p.v=0;if(!q.sup)q.v=0}}
  S.pj=S.pj.filter(p=>p.v>0)}
function touche(S,p,a,d){const r=frappe(S,a,d,{dg:p.dg,ty:p.ty,ef:p.ef,et:p.et,bl:p.bl,sp:1,pj:1,dir:p.vx?(p.vx>0?1:-1):(d.x>=a.x?1:-1),x:p.x+(p.vx>0?.1:-.1),y:mx(p.y,.3),fx:p.fx,fo:p.fo>1?2:1,rc:.07,sup:p.sup,gel:p.sup?2:7,vy:p.k==='piege'?.16:undefined});
  if(r===2&&d.st===E.COUP){p.w=1-p.w;p.vx=-p.vx*1.15;p.v=150;return}
  if(r){p.h--;p.cd=9;if(p.h<=0){p.v=0;ev('impact',{x:p.x,y:mx(p.y,.1),fx:p.fx,sup:p.sup})}}}
// --- une image ---
export function pas(S,e0,e1){EV=S.ev=[];const e=[e0,e1];S.i++;
  if(S.cine>0){S.cine--;for(let i=0;i<2;i++){lit(S.j[i],e[i],S.j[i].ent);S.j[i].ent=e[i]}return S}
  if(S.gel>0){S.gel--;for(let i=0;i<2;i++){const j=S.j[i];lit(j,e[i],j.ent);j.pr=j.nv&4080?j.nv:j.pr;j.ent=e[i]}return S}
  S.pt++;
  if(S.ph===0){if(S.pt===1)ev('manche',{n:S.man});if(S.pt===100){S.ph=1;S.pt=0;ev('combat',{})}}
  else if(S.ph===1){if(S.temps>0&&!S.ent){S.temps--;if(S.temps===0){S.ph=2;S.pt=0;if(S.bonus)S.gag=-1;else{const r=S.j.map((j,i)=>j.pv/S.mp[i]);S.gag=r[0]===r[1]?-1:r[0]>r[1]?0:1}ev('temps',{})}else if(S.temps<=600&&S.temps%60===0)ev('tic',{})}}
  else if(S.ph===2){if(S.pt===110){for(let i=0;i<2;i++){const j=S.j[i];if(j.st===E.OBJET)continue;if(i===S.gag){j.gl++;j.st=E.GAGNE;j.t=0;j.mv=-1;ev('victoire',{w:i,parfait:j.pv>=S.mp[i]?1:0})}else if(j.st!==E.KO){j.st=E.PERD;j.t=0;j.mv=-1}}}
    if(S.pt===270){const fin=S.bonus||S.j[0].gl>=S.but||S.j[1].gl>=S.but||S.man>=S.but*2+1;if(fin){S.ph=3;S.pt=0;ev('fin',{})}else manche(S)}}
  const fige=S.ph===0||S.ph===3||(S.ph===2&&S.pt>109);
  for(let i=0;i<2;i++){const j=S.j[i],d=S.j[1-i];if(j.st===E.OBJET){if(j.et>0)j.et--;continue}joue(S,j,d,fige?0:e[i],fige);}
  // poussée entre corps
  const[a,b]=S.j;const pose=x=>cl(x,-LIM,LIM);
  if(S.bonus){const l=BONUS[S.bonus-1].l/2+.22;if(ab(a.x-b.x)<l&&a.y<1.3&&b.pv>0)a.x=b.x+(a.x>=b.x?l:-l)}
  else if(ab(a.y-b.y)<1.15&&a.st!==E.TENU&&b.st!==E.TENU&&a.st!==E.SOL&&b.st!==E.SOL&&a.st!==E.KO&&b.st!==E.KO&&!(a.inv&&a.st===E.COUP)&&!(b.inv&&b.st===E.COUP)){const m=.31*(ech(a)+ech(b)),dx=b.x-a.x,q=ab(dx);if(q<m){const s=dx>=0?1:-1,k=(m-q)*.5;a.x-=s*k;b.x+=s*k;if(a.x<-LIM||a.x>LIM)b.x+=s*k*(1);if(b.x<-LIM||b.x>LIM)a.x-=s*k}}
  a.x=pose(a.x);if(!S.bonus)b.x=pose(b.x);
  const q=ab(a.x-b.x);if(!S.bonus&&q>ECART){const m=(a.x+b.x)/2,s=a.x<b.x?1:-1;const va=ab(a.vx)>ab(b.vx);if(va)a.x=b.x-s*ECART;else b.x=a.x+s*ECART}
  projectiles(S);return S}
function manche(S){const a=neuf(S.j[0].id,-1.35,1),b=neuf(S.j[1].id,1.35,-1);a.me=S.j[0].me;b.me=S.j[1].me;a.gl=S.j[0].gl;b.gl=S.j[1].gl;b.pv=S.mp[1];a.ent=S.j[0].ent;b.ent=S.j[1].ent;S.j=[a,b];S.pj=[];S.man++;S.ph=0;S.pt=0;S.temps=S.temps<0?-1:S.tm||99*60;S.gag=-1}
function joue(S,j,d,e,fige){const n=lit(j,e,j.ent);j.ent=e;j.t++;if(j.inv>0)j.inv--;const g=gab(j);let nv=j.nv;if(j.pr){nv|=j.pr;j.nv|=j.pr;j.pr=0}
  if(j.rd>0&&S.ent){j.rd--;if(!j.rd)j.pv=S.mp[S.j.indexOf(j)]}if(S.ent&&S.j.indexOf(j)===0&&j.me<1000)j.me=mn(1000,j.me+4);
  if(!(d.et>0||d.st===E.CHUTE||d.st===E.TENU))j.combo=d.st===E.TOUCHE?j.combo:0;
  const vise=()=>{if(d.st!==E.TENU)j.f=d.x>=j.x?1:-1};
  // annulation d'un coup normal en coup spécial
  if(j.st===E.COUP&&j.mv<12&&j.ca&&!fige){const c=commande(j,n,e);if(c&&(j.y<=0)){lance(S,j,c[0],c[1]);return}if(j.ca===1&&nv&4080&&j.mv<12&&j.t>N[j.mv][0]+2){for(let q=0;q<3;q++){if(nv&P3[q]&&q>j.mv%3||nv&K3[q]&&(q>j.mv%3||j.mv%6<3&&q>=j.mv%3)){const k=(nv&P3[q]?0:3)+q+(e&T.B?6:0);lance(S,j,k,q);return}}}}
  switch(j.st){
   case E.GARDE:case E.ACCROUPI:{vise();j.y=0;if(fige){j.vx=0;j.st=E.GARDE;return}
     if(d.st===E.OBJET)j.f=d.x>=j.x?1:-1;
     const c=commande(j,n,e);if(c){lance(S,j,c[0],c[1]);return}
     if((nv&T.TH||((e&(T.pf|T.kf))===(T.pf|T.kf)&&nv&(T.pf|T.kf)))&&d.st!==E.OBJET){lance(S,j,M.PRISE,0);return}
     for(let q=2;q>=0;q--){if(nv&P3[q]){lance(S,j,q+(e&T.B?6:0),q);return}if(nv&K3[q]){lance(S,j,3+q+(e&T.B?6:0),q);return}}
     if(e&T.H){j.st=E.PRESAUT;j.t=0;j.vol=n===9?1:n===7?-1:0;j.vx=0;return}
     if(e&T.B){if(j.st!==E.ACCROUPI){j.st=E.ACCROUPI;j.t=0}j.vx=0;return}
     if(j.st===E.ACCROUPI){j.st=E.GARDE;j.t=0}
     // double appui : ruée
     const L=j.hd.length;if(L>=3&&j.ht[L-1]===1&&j.hd[L-2]===5&&j.ht[L-2]<13&&(n===6||n===4)&&j.hd[L-3]===n){j.st=n===6?E.AVANT:E.ARRIERE;j.t=0;ev('ruee',{x:j.x,f:j.f*(n===6?-1:1)});return}
     j.vx=n===6?j.f*g.marche:n===4?-j.f*g.recul:0;j.x+=j.vx;return}
   case E.AVANT:{j.vx=j.f*g.avant*1.9*(j.t<10?1:.6);j.x+=j.vx;const c=commande(j,n,e);if(c){lance(S,j,c[0],c[1]);return}if(j.t>4)for(let q=2;q>=0;q--){if(nv&P3[q]){lance(S,j,q,q);j.vx=j.f*.07;return}if(nv&K3[q]){lance(S,j,3+q,q);j.vx=j.f*.07;return}}if(j.t>=16){j.st=E.GARDE;j.t=0}return}
   case E.ARRIERE:{j.vx=-j.f*g.avant*2*(j.t<9?1:.45);j.x+=j.vx;if(j.t<7)j.inv=1;if(j.t>=18){j.st=E.GARDE;j.t=0}return}
   case E.PRESAUT:if(j.t>=4){j.st=E.SAUT;j.t=0;j.vy=g.saut;j.vx=j.vol*j.f*.062;j.y=.01;j.nc=0;ev('saute',{x:j.x})}return;
   case E.SAUT:air(S,j);if(j.y<=0){atterrit(S,j);return}if(j.t>3)for(let q=2;q>=0;q--){if(nv&P3[q]){lance(S,j,12+q,q);return}if(nv&K3[q]){lance(S,j,15+q,q);return}}return;
   case E.COUP:{const vol=j.mv>=12&&j.mv<18;if(vol){air(S,j);agit(S,j,d);if(j.y<=0)atterrit(S,j);return}
     const k=j.mv>=M.S0&&j.mv<M.PRISE?coupDe(j).k:'';agit(S,j,d);if(j.st!==E.COUP)return;if(k==='ante'||k==='saut'){if(j.y>0||j.vy>0){j.y+=j.vy;j.vy-=k==='ante'?.0088:.0070;if(j.y<=0){j.y=0;j.vy=0}}}j.x+=j.vx;return}
   case E.TOUCHE:j.x+=j.vx;j.vx*=.86;if(j.t>=j.et){j.st=E.GARDE;j.t=0;j.et=0;d.combo=0}return;
   case E.BLOC:j.x+=j.vx;j.vx*=.86;if(j.t>=j.et){j.st=e&T.B?E.ACCROUPI:E.GARDE;j.t=0;j.et=0}return;
   case E.CHUTE:j.y+=j.vy;j.vy-=.0075;j.x+=j.vx;if(j.y<=0&&j.vy<0){j.y=0;ev('tombe',{x:j.x,v:j.vy});if(!j.seq&&j.vy<-.13){j.seq=1;j.vy=.055;j.vx*=.5}else{j.st=E.SOL;j.t=0;j.vx*=.4;j.et=0;j.seq=0;d.combo=0}}return;
   case E.SOL:j.x+=j.vx;j.vx*=.85;j.inv=2;if(j.t>=(e&(T.H|T.pf|T.pm|T.PF)?20:34)){j.st=E.LEVE;j.t=0}return;
   case E.LEVE:j.inv=j.t<20?2:1;if(j.t>=22){j.st=E.GARDE;j.t=0;j.inv=4;vise()}return;
   case E.TENU:j.vx=0;if(j.t>150&&d.st!==E.COUP){j.st=E.CHUTE;j.t=0;j.vy=0}return;
   case E.KO:if(j.y>0||j.vy>0){j.y+=j.vy;j.vy-=.0062;j.x+=j.vx;if(j.y<=0){j.y=0;ev('tombe',{x:j.x,v:-.2});if(j.vy<-.09){j.vy=.05;j.y=.01}else j.vy=0}}else j.vx=0;return;
   default:j.vx=0;if(j.y>0){j.y=mx(0,j.y-.1)}}}
function air(S,j){j.y+=j.vy;j.vy-=.0076;j.x+=j.vx}
function atterrit(S,j){j.y=0;j.vy=0;j.vx=0;j.st=j.ent&T.B?E.ACCROUPI:E.GARDE;j.t=0;j.mv=-1;ev('pose',{x:j.x})}
// --- ordinateur ---
export const NIV=[{nom:'Facile',re:34,bl:.16,ag:.26,sp:.10,an:.12,fm:.62,pv:.85},{nom:'Moyen',re:20,bl:.48,ag:.48,sp:.24,an:.42,fm:.86,pv:1},{nom:'Difficile',re:9,bl:.82,ag:.72,sp:.42,an:.78,fm:1.08,pv:1.1}];
export class Ordi{constructor(niv,graine=1){this.n=NIV[niv];this.r=graine;this.plan=[];this.att=0;this.garde=0}
  al(){this.r=(Math.imul(this.r,1664525)+1013904223)>>>0;return this.r/4294967296}
  joue(S,i){const j=S.j[i],d=S.j[1-i],n=this.n;if(S.ph!==1)return 0;const av=j.f>0?T.D:T.G,ar=j.f>0?T.G:T.D,dx=ab(j.x-d.x),E1=ech(j);
    const danger=(d.st===E.COUP&&dx<2.1&&(d.mv<18?d.t<N[d.mv][0]+N[d.mv][1]:d.t<40))||S.pj.some(p=>p.w!==i&&p.k!=='piege'&&ab(p.x-j.x)<1.6);
    if(danger&&this.vu!==d.t-1&&!this.garde){if(this.al()<n.bl)this.garde=18;else this.garde=-10}this.vu=danger?d.t:-9;
    if(this.garde>0){this.garde--;const bas=d.mv>=9&&d.mv<=11||S.pj.some(p=>p.w!==i&&p.ty===1&&ab(p.x-j.x)<2)||(d.mv<12&&this.al()<.0);if(!danger)this.garde-=2;this.plan=[];return ar|(bas?T.B:0)}if(this.garde<0)this.garde++;
    if(this.plan.length){const p=this.plan[0];if(--p[1]<=0)this.plan.shift();return p[0]}
    // enchaînement après un coup réussi
    if(j.st===E.COUP&&j.ca===1&&j.mv<12&&!this.fait){this.fait=1;if(this.al()<n.sp*1.6){if(j.me>=1000&&this.al()<.7)return T.SU;const c=[0,T.B,av,ar][this.al()*4|0];this.plan=[[c,1],[c|T.SP,2]];return 0}if(this.al()<n.ag){this.plan=[[[T.PF,T.KF,T.km,T.pm][this.al()*4|0],2]];return 0}}
    if(!(libre(j)))return 0;this.fait=0;
    if(this.att>0){this.att--;return this.mar||0}
    const a=this.al();this.att=n.re*(.3+this.al()*.9)|0;this.mar=0;
    if(d.y>.5&&dx<1.9&&a<n.an){this.plan=a<n.an*.5?[[T.B,1],[T.B|T.SP,2]]:[[T.B,1],[T.B|T.PF,2]];return 0}
    if(d.st===E.SOL||d.st===E.LEVE){this.mar=dx>1.5?av:0;return this.mar}
    if(j.me>=1000&&a<n.sp*.9&&(dx<2||['rayon','horde','meteore'].includes(PERSOS[j.id].su.k)))return T.SU;
    if(dx>2.7){const b=this.al();if(b<n.sp*.7)return T.SP;if(b<n.sp*.8)return T.H|T.SP;if(b<n.sp*.9)return ar|T.SP;if(b<n.sp*.9+.10){this.plan=[[ar,1],[av|T.SP,2]];return av|T.SP}if(b<.62){this.mar=av;return av}if(b<.80){this.plan=[[av|T.H,5]];return av|T.H}this.mar=this.al()<.4?ar:0;return this.mar}
    if(dx>1.25*E1+.2){const b=this.al();if(b<n.ag*.55){this.mar=av;this.att=8;return av}if(b<n.ag*.8)return[T.km,T.KF,T.B|T.KF,T.B|T.km][this.al()*4|0];if(b<n.ag*.8+n.sp*.5)return av|T.SP;if(b<.9){this.plan=[[av|T.H,5],[0,14],[[T.KF,T.PF,T.km][this.al()*3|0],2]];return av|T.H}this.mar=ar;return ar}
    if(a<n.ag){const b=this.al();if(b<.10&&n!==NIV[0]||b<.04)return T.TH;const L=[T.pf,T.pm,T.kf,T.km,T.PF,T.KF,T.B|T.kf,T.B|T.km,T.B|T.KF,T.B|T.PF];const c=L[this.al()*L.length|0];this.att=2;if(n.ag>.4&&this.al()<n.ag)this.plan=[[0,5],[[T.pm,T.km,T.PF][this.al()*3|0],2]];return c}
    this.mar=this.al()<.5?ar:0;return this.mar}}
// --- score ---
export function points(S,niv){const j=S.j[0];const m=[1,1.5,2.2][niv];const vie=Math.round(j.pv/S.mp[0]*5000),tps=S.temps>0?Math.round(S.temps/60)*50:0;return{vie:Math.round(vie*m),tps:Math.round(tps*m),coups:Math.round(S.sc*m),parfait:j.pv>=S.mp[0]?Math.round(5000*m):0}}
