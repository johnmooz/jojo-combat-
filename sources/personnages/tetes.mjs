// Têtes : humaine (visage complet), animaux, monstres
import {V,add,sub,mul,norm,lerp,clamp,mix,ss,mixc,hex,bruit,fbm,cellule,abs,min,max,sin,cos,sqrt,PI,atan2,hypot,exp,dist,floor} from './sdf.mjs';
import {OS,uni,peau} from './corps.mjs';
// repère tête : unités m, y relatif à 1.57 ; e = facteur
export function repere(B){const S=B.S,h=(S.tete??1)*1.05*(S.fem?.96:1),y0=B.J[OS.tet][1];const p=(x,y,z)=>[x*h,y0+(y-1.57)*h,z*h];const r=(...a)=>a.map(v=>v*h);return{p,r,h,o:OS.tet,inv:(x,y,z)=>[x/h,(y-y0)/h+1.57,z/h]}}
export function humain(B,o={}){const S=B.S,{p,r,h,inv}=repere(B),t=OS.tet,f=S.fem?1:0,ja=o.machoire??(f?.85:1);const E=(c,q,k=.02,x={})=>B.ell(x.os??t,p(...c),r(...q),{k:k*h,...x}),C=(a,b,q,s=q,k=.012,x={})=>B.cap(x.os??t,p(...a),p(...b),q*h,s*h,{k:k*h,...x});
  E([0,1.722,-.014],[.0725,.082,.090]);E([0,1.662,.020],[.0595*mix(1,ja,.4),.066,.062],.03);E([0,1.612,.058],[.021*ja,.016,.019],.022);
  const mh=B.mh;if(mh){B.P=B.P.filter(q=>q.o.mh||q.os!==t||q.o.dur);B.yeux=mh.yeux;B.ry=mh.ry;const[bx,by,bz]=mh.bouche;B.ell(t,[0,by,bz-.0135*h],[bx*1.02,.0065*h,.0085*h],{k:.003*h});for(const s of[1,-1])B.ell(t,[s*.0065*h,by+.0225*h,bz-.004*h],[.0055*h,.006*h,.008*h],{k:.002*h})}
  if(!mh)for(const s of[1,-1]){E([s*.041*ja,1.630,.012],[.018*ja,.024,.032],.022);E([s*.036,1.672,.052],[.021,.017,.021],.026);
    C([s*.012,1.7065,.0835-.002*f],[s*.047,1.704,.066],(f?.0065:.0098)*(o.arcade??1),.008,.012);
    // paupières autour du globe
    const ey=[s*.0315,1.6885,.0675];E(ey,[.0172,.0165,.0165],.006);
    B.neg.push(oeil(p,r,h,s,o.fente??1,o.bride?.18:.05,o.fache??.14));
    C([s*.0095,1.664,.094],[s*.011,1.6635,.090],.0078,.0075,.006);
    E([s*.077,1.677,-.006],[.0075,.030,.017],.006,{rot:[0,s*.35,s*-.1]});B.creux(p(s*.083,1.681,.002),r(.006,.018,.009),.004*h);
    B.creux(p(s*.0085,1.6585,.0985),r(.0036,.003,.005),.003*h)}
  const lv=f?1.12:.9;if(!mh){C([0,1.703,.0845],[0,1.671,.1035],(f?.0062:.0078)*(o.nez??1),(f?.0092:.0115)*(o.nez??1),.010);
  E([0,1.640,.072],[.026,.020,.017],.014);
  C([-.020,1.6375,.0790],[0,1.6425,.0885],.0036*lv,.0052*lv,.004);C([.020,1.6375,.0790],[0,1.6425,.0885],.0036*lv,.0052*lv,.004);C([-.016,1.6325,.0800],[.016,1.6325,.0800],.0050*lv,.0050*lv,.004,{});E([0,1.6315,.0830],[.014,.0062*lv,.0062],.004);
  B.creuxCap(p(-.023,1.6375,.0815),p(0,1.6380,.0935),.0011*h,.002*h);B.creuxCap(p(.023,1.6375,.0815),p(0,1.6380,.0935),.0011*h,.002*h)}
  // couleurs du visage
  const base=B.peau.col,lev=hex(o.levres||(f?'#a8433f':'#8f5145')),sc=hex(o.sourcil||'#2a1a12'),mk=o.maquillage?hex(o.maquillage):null,barbe=o.ras?hex(o.ras):null,bp=mixc([.8,.25,.2],hex(S.peau||'#c98d66'),.62);
  B.peau.col=(x,y,z,n)=>{let c=base(x,y,z);const q=inv(x,y,z);if(q[1]<1.55||q[1]>1.85||q[2]<0)return c;const X=abs(q[0]);
    if(mh)return visage(c,x,y,z,X,q,n);c=mixc(c,bp,.55*exp(-((X-.040)**2+(q[1]-1.668)**2)/.00035)+.4*exp(-(X**2+(q[1]-1.670)**2)/.0002));
    if(barbe)c=mixc(c,barbe,.42*ss(1.665,1.645,q[1])*ss(1.60,1.612,q[1]+q[2]*.0)*(1-exp(-(X*X)/.0006-((q[1]-1.638)**2)/.00006)));
    const l=1-hypot(X/.023,(q[1]-1.6375)/(.0098*lv));if(l>0&&q[2]>.07)c=mixc(c,lev,ss(0,.35,l)*(f?.9:.6));
    if(q[2]>.05){const by=1.7135+.10*(o.fache??.14)*(X-.02)*1.2-max(0,X-.036)*.28,bd=abs(q[1]-by)/((f?.0032:.0048)*(1.15-X*9));if(X>.011&&X<.052&&bd<1&&o.sourcil!==null)c=mixc(c,sc,.92*ss(1,.45,bd))}
    if(mk){const e=hypot((X-.0325)/.022,(q[1]-1.692)/.012);if(e<1.3)c=mixc(c,mk,ss(1.3,.7,e)*.75)}
    const el=hypot((X-.0315)/.018,(q[1]-1.6885)/.010);if(el<1)c=mixc(c,mul(c,.35),ss(1,.7,el)*.7);
    if(o.peint){const g=o.peint(q[0],q[1],q[2],c);if(g)c=g}
    return c};
  const ph=(x,y,z)=>bruit(x*900,y*900,z*900),E0=mh?mh.yeux[0]:null,HY=[q=>0];
  function visage(c,x,y,z,X,q,n){const ex=(abs(x)-E0[0])/h,ey=(y-E0[1])/h,L=mh.levre(x,y,z);// repère : œil
    const pore=ph(x,y,z),tac=bruit(x*160,y*160,z*160);c=mul(c,1+pore*.05+tac*.035);
    const g=(a,b,s)=>exp(-((ex-a)**2+(ey-b)**2)/s);const sang=[c[0]*1.02,c[1]*.70,c[2]*.66];
    c=mixc(c,sang,clamp(.42*g(.012,-.030,.00022)+.42*exp(-(X*X+((q[1]-1.655)**2))/.00012)*(q[2]>.09?1:0)+.55*(1-ss(0,.016,hypot(ex,(ey+.004)*1.3)))+(X>.070&&abs(q[1]-1.677)<.034?.32:0),0,.6));
    if(S.taches){const k=cellule(x*210,y*210,z*210);if(k[0]<.22&&k[2]>.45)c=mixc(c,mul(c,.6),.5*exp(-((ey+.03)**2)/.0006))}
    if(barbe){const bz=ss(-.040,-.052,ey)*ss(1.585,1.60,q[1]+(q[2]-.06)*.35)*(X>.052?ss(.080,.060,X):1)*(1-ss(.35,.6,L));const pil=bruit(x*1300,y*1000,z*1300)>.05?1:.45;c=mixc(c,barbe,clamp(bz*pil*.40,0,.6))}
    if(L>.18&&q[2]>.06){const k=ss(.18,.42,L)*(f?.92:.5);const rid=bruit(x*900,y*90,z*60);c=mixc(c,mul(lev,.92+rid*.10),k)}
    // ligne de la bouche, cils, sourcils
    if(o.sourcil!==null){const t=(ex+.021)/.044,by=.0185+(f?.0060:.0035)*sin(clamp(t,0,1)*2.6)-(f?0:.0015)-(o.fache??.14)*.006*(1-t);const ep=(f?.0030:.0044)*(o.arcade??1)*(1-.55*clamp(t,0,1));const d=abs(ey-by)/ep;if(t>-.05&&t<1.05&&d<1.25){const po=bruit(x*700-y*420,y*230+x*300,z*200);c=mixc(c,sc,clamp(ss(1.25,.55,d)*ss(-.05,.06,t)*ss(1.05,.85,t)*(1.0+po*.75),0,.95))}}
    const re=hypot(abs(x)-E0[0],y-E0[1],z-E0[2])/mh.ry;if(re<1.22){const k=ss(1.17,1.05,re);c=mixc(c,ey>-.001?hex('#150d0a'):mul(c,.55),k*(ey>-.001?.92:.55))}
    if(mk){const e=hypot(ex/.021,(ey-.006)/.013);if(e<1.25)c=mixc(c,mk,ss(1.25,.55,e)*.78)}
    c=mixc(c,mul(c,.55),.55*exp(-((ey-.0135)**2)/.0000022)*(abs(ex)<.017?1:0));
    if(o.peint){const w=o.peint(q[0],q[1],q[2],c);if(w)c=w}
    return c}
  if(!mh)B.yeux=[p(.0315,1.6885,.0675),p(-.0315,1.6885,.0675)];if(!mh)B.ry=.0150*h}
function oeil(p,r,h,s,f,b,fa){const c=p(s*.0315,1.6885,.083);const R=r(.0142,.0066*f,.018);const a=s*(b+fa*-.5);const ca=cos(a),sa=sin(a);return{t:1,c,r:R,k:.0025*h,R:.02*h,m:[ca,sa,0,-sa,ca,0,0,0,1],rm:R[1]}}
// ---------- cheveux ----------
export function cheveux(B,st,coul,o={}){if(!st||st==='chauve')return;const S=B.S,{p,r,h,inv}=repere(B),c0=hex(coul),c1=mixc(c0,[1,.9,.75],.22),t=OS.tet;
  const col=(x,y,z)=>{const q=inv(x,y,z),a=atan2(q[0],q[2]+.02);const n=bruit(a*26+q[1]*8,q[1]*14,q[2]*20);return mixc(mixc(c0,mul(c0,.5),clamp(.4-n,0,1)),c1,clamp(n*1.1-.15,0,.8))};
  const dep=(f=1)=>(x,y,z)=>{const q=inv(x,y,z),a=atan2(q[0],q[2]+.02);return(sin(a*46+q[1]*30+bruit(q[0]*30,q[1]*18,q[2]*30)*5)*.0011+bruit(a*18,q[1]*12,q[2]*12)*.0024)*f*h};
  const D={dur:1,mat:9,col,dep:dep(o.vol??1),k2:.0,...o.x},E=(c,q,x={})=>B.ell(x.os??t,p(...c),r(...q),{...D,k2:.012*h,...x}),C=(a,b,q,s,x={})=>B.cap(x.os??t,p(...a),p(...b),q*h,s*h,{...D,k2:.010*h,...x});
  const calotte=(e=.010,front=1.745,nuq=1.63,x={})=>{B.lib(t,p(0,1.72,-.015),.15*h,(X,Y,Z)=>{const q=inv(X,Y,Z);const a=hypot(q[0]/(.0735+e),(q[1]-1.722)/(.083+e),(q[2]+.015)/(.0915+e)),d=B.mh?B.mh.dist(X,Y,Z)/h-e*.92:(a-1)*.075;const lim=q[2]>.02?front-(q[2]<.055?(.055-q[2])*1.4*(front-1.69)/.055*1:0):mix(front,nuq,ss(.03,-.03,q[2]));const or=(.013-hypot((q[2]+.004)*.8,(q[1]-1.677)*.55));return max(d,lim-q[1]+(abs(q[0])<.02&&o.pointe?-.012:0),or)*h},{...D,...x})};
  switch(st){
    case'ras':calotte(.0025,1.752,1.635,{dep:null});break;
    case'court':calotte(.012,1.752,1.64);for(let i=0;i<9;i++){const x=-.05+i*.0125;C([x,1.79,.04],[x*1.1+.008,1.772+(i%2)*.006,.083-abs(x)*.35],.015,.005)}break;
    case'brosse':calotte(.010,1.755,1.64);for(let i=0;i<34;i++){const a=i*2.399,u=sqrt((i+.5)/34),x=cos(a)*u*.062,z=-.012+sin(a)*u*.078,y=1.722+.085*sqrt(max(0,1-u*u*.8));C([x,y-.006,z],[x*1.32+.0,y+.036*(1.15-u*.6),z*1.2+.008],.015,.002)}break;
    case'pics':calotte(.012,1.755,1.64);for(let i=0;i<22;i++){const a=i*2.399,u=sqrt((i+.5)/22),x=cos(a)*u*.066,z=-.018+sin(a)*u*.085,y=1.722+.085*sqrt(max(0,1-u*u*.85));C([x,y-.01,z],[x*1.9,y+.062*(1.1-u*.7),z*1.5-.03],.021,.002)}break;
    case'crete':calotte(.0022,1.755,1.64,{dep:null,col:(...a)=>mul(col(...a),.6)});for(let i=0;i<12;i++){const a=-.55+i*.21,c=[0,1.722+cos(a)*.085,-.015-sin(a)*.095],q=[0,1.722+cos(a)*(o.l??.17),-.02-sin(a)*(o.l??.17)*1.05];C(c,q,.013,.004)}break;
    case'chignon':calotte(.009,1.752,1.63);E([0,1.80,-.055],[.034,.032,.032]);C([0,1.79,-.045],[0,1.80,-.055],.02,.02,{mat:1,col:uni(o.lien||'#c22a2a'),dep:null});break;
    case'queue':calotte(.010,1.752,1.63);E([0,1.775,-.105],[.024,.024,.024],{mat:1,col:uni(o.lien||'#c22a2a'),dep:null});cordon([[0,1.775,-.11],[0,1.76,-.165],[0,1.66,-.20],[0,1.53,-.195],[0,1.43,-.175]],[.026,.034,.034,.026,.004]);break;
    case'tresse':calotte(.010,1.752,1.63);for(let i=0;i<9;i++)E([i%2?.007:-.007,1.70-i*.036,-.112-.02*sin(i*.4)],[.021-i*.0011,.026,.020-i*.001],{os:i<3?OS.tet:i<6?OS.c1:OS.c2});break;
    case'tresses2':calotte(.010,1.752,1.63);for(const s of[1,-1])for(let i=0;i<8;i++)E([s*(.078+.004*(i%2)),1.655-i*.034,-.005+.012*i*.5],[.018,.024,.018],{os:i<4?OS.tet:OS.c2,rig:i<4?undefined:()=>[[OS.tho,1]]});break;
    case'long':calotte(.014,1.752,1.60);for(let i=0;i<11;i++){const a=PI*.62+i*(PI*.76)/10,x=sin(a)*.075,z=-.015+cos(a)*.088;C([x,1.72,z],[x*1.22,1.56-.01*(i%2),z*1.18-.012],.026,.022);C([x*1.22,1.56,z*1.18-.012],[x*1.25,1.43-.02*(i%3),z*1.1-.03],.022,.004,{os:OS.c2})}break;
    case'carre':calotte(.016,1.748,1.60);for(let i=0;i<13;i++){const a=PI*.42+i*(PI*1.16)/12,x=sin(a)*.078,z=-.012+cos(a)*.088;C([x,1.715,z],[x*1.10,1.605,z*1.02],.024,.015)}for(let i=0;i<9;i++){const x=-.052+i*.013;C([x,1.79,.045],[x*1.05,1.733,.083-abs(x)*.4],.014,.007)}break;
    case'afro':B.lib(t,p(0,1.755,-.02),.17*h,(X,Y,Z)=>{const q=inv(X,Y,Z);const a=hypot(q[0]/.125,(q[1]-1.768)/.115,(q[2]+.030)/.125);return max((a-1)*.115,(q[2]>.03?1.755-q[1]-(q[2]-.03)*.1:1.66-q[1]),q[2]-.074)*h*.9},{...D,dep:(x,y,z)=>{const[a]=cellule(x*85,y*85,z*85);return(.5-a)*.010*h}});break;
    case'dreads':calotte(.013,1.752,1.63);for(let i=0;i<16;i++){const a=PI*.38+i*(PI*1.24)/15,x=sin(a)*.074,z=-.012+cos(a)*.088;C([x,1.735,z],[x*1.34,1.62-.01*(i%2),z*1.28],.0125,.0115,{k2:.002});C([x*1.34,1.62,z*1.28],[x*1.42,1.47-.03*(i%3),z*1.3-.01],.0115,.008,{k2:.002,os:OS.c2})}break;
    case'couronne':calotte(.010,1.745,1.655,{col:(x,y,z)=>{const q=inv(x,y,z);return q[1]>1.768?hex(S.peau||'#c98d66'):col(x,y,z)}});break;
    case'flamme':for(let i=0;i<26;i++){const a=i*2.399,u=sqrt((i+.5)/26),x=cos(a)*u*.066,z=-.022+sin(a)*u*.08,y=1.725+.085*sqrt(max(0,1-u*u*.8));C([x,y-.012,z],[x*1.3,y+.05+.075*(1-u),z*1.3-.075-.03*(i%3)],.027,.003,{mat:8,emi:.9,col:(X,Y,Z)=>{const q=inv(X,Y,Z);return mixc(hex(o.f1||'#ff5a10'),hex(o.f2||'#ffd34a'),clamp((q[1]-1.74)*7,0,1))}})}break;
    case'glace':for(let i=0;i<24;i++){const a=i*2.399,u=sqrt((i+.5)/24),x=cos(a)*u*.066,z=-.022+sin(a)*u*.08,y=1.725+.085*sqrt(max(0,1-u*u*.8));B.boi(t,p(x*1.35,y+.028,z*1.3-.02),r(.009,.045+.02*(i%3)*.5,.009),.002*h,{dur:1,mat:7,rug:.08,col:(X,Y)=>mixc(hex('#7fd0ff'),hex('#eefaff'),clamp((inv(X,Y,0)[1]-1.77)*8,0,1)),rot:[-.5-z*7,0,x*-9]})}break;
  }
  function cordon(P,R){for(let i=0;i<P.length-1;i++)C(P[i],P[i+1],R[i],R[i+1],{os:[OS.tet,OS.c1,OS.c1,OS.c2][i],rig:(x,y,z)=>{const q=inv(x,y,z),u=clamp((1.72-q[1])/.14,0,1.99);return u<1?[[OS.tet,1-u],[OS.c1,u]]:[[OS.c1,2-u],[OS.c2,u-1]]}})}
}
export function barbe(B,st,coul){const{p,r,h,inv}=repere(B),c0=hex(coul);const col=(x,y,z)=>{const q=inv(x,y,z),n=bruit(q[0]*140,q[1]*30,q[2]*90);return mixc(c0,n>0?mixc(c0,[1,.92,.8],.3):mul(c0,.55),abs(n)*.9)},dep=(x,y,z)=>{const q=inv(x,y,z);return(sin(q[0]*420+bruit(q[0]*40,q[1]*30,0)*6)*.0012+bruit(q[0]*70,q[1]*20,q[2]*70)*.002)*h},D={dur:1,mat:9,col,dep,k2:.008*h};
  const E=(c,q,x={})=>B.ell(OS.tet,p(...c),r(...q),{...D,...x}),C=(a,b,q,s)=>B.cap(OS.tet,p(...a),p(...b),q*h,s*h,D);
  if(st==='mous'||st==='pleine'||st==='longue')for(const s of[1,-1]){C([s*.003,1.6515,.0925],[s*.030,1.6435,.078],.0060,.0035);if(st==='mous')C([s*.030,1.6435,.078],[s*.040,1.655,.070],.0035,.0012)}
  if(st==='pleine'||st==='longue'){for(const s of[1,-1]){C([s*.064,1.672,.015],[s*.048,1.625,.035],.010,.016);C([s*.048,1.625,.035],[s*.012,1.606,.066],.017,.019)}E([0,1.603,.064],[.026,.018,.020]);if(st==='longue')for(let i=-3;i<4;i++)C([i*.011,1.606,.062],[i*.009,1.50+abs(i)*.013,.080],.016,.004)}
  if(st==='bouc'){E([0,1.605,.074],[.014,.017,.012]);C([0,1.605,.074],[0,1.575,.082],.011,.002)}}
// ---------- masques et casques ----------
export function cagoule(B,col,o={}){const{inv}=repere(B),c=typeof col==='function'?col:uni(col);B.couches.push({ep:o.ep??.003,col:c,mat:o.mat??1,rug:o.rug,met:o.met,f:(z,x,y,zz)=>{const q=inv(x,y,zz);if(q[1]<(o.bas??1.52)||z.bras)return -1;const X=abs(q[0]);let d=q[1]-(o.bas??1.52);if(q[2]>.02){if(o.bouche)d=min(d,max(q[1]-1.655-X*(o.angle??0),(X-.045)*1.5));if(o.yeux)d=min(d,(hypot((X-.0315)/.023,(q[1]-1.689-(X-.03)*.25)/.0125)-1)*.012);if(o.bandeau)d=min(d,(abs(q[1]-1.690)-.019)*1);if(o.levres)d=min(d,(hypot(X/.027,(q[1]-1.637)/.014)-1)*.014)}if(o.loup)d=min(q[2]-.0,.024-abs(q[1]-1.692-X*.12),(hypot((X-.0315)/.0185,(q[1]-1.689-(X-.03)*.25)/.0095)-1)*.012);return d}})}
export {uni};
