// Construction anatomique : os, muscles, mains, pieds, vêtements
import {corpsMH} from './mh.mjs';
import {Corps,V,add,sub,mul,norm,lerp,dot,cross,len,clamp,mix,ss,mixc,hex,bruit,fbm,cellule,abs,min,max,sin,cos,sqrt,PI,atan2,floor,hypot,exp} from './sdf.mjs';
export const OS={bas:0,ven:1,tho:2,cou:3,tet:4,clG:5,brG:6,avG:7,maG:8,clD:9,brD:10,avD:11,maD:12,cuG:13,tiG:14,piG:15,cuD:16,tiD:17,piD:18,mac:19,q1:20,q2:21,q3:22,q4:23,q5:24,k1:25,k2:26,k3:27,k4:28,aiG:29,aiD:30,c1:31,c2:32};
const M=(v,s)=>[v[0]*s,v[1],v[2]];
export function corps(S){
  const B=new Corps(),m=S.mus??.6,g=S.gr??0,f=S.fem?1:0,lg=S.jambe??1,la=S.bras??1,e=(S.ep??1)*(f?.80:1),tq=S.tronc??1,hd=(S.tete??1)*1.05,av=S.avb??1,mo=S.mol??1,pd=S.pied??1,mn=(S.main??1)*(f?.88:1);
  const yh=.94*lg,dy=yh-.94,T=y=>1+dy+(y-1)*tq;// hauteurs du tronc
  const ex=.172*e+.012*m, hx=.092+(f?.008:0)+g*.03;
  const J=[];const j=(n,v)=>{J[OS[n]]=v;return v};
  j('bas',[0,T(1),0]);j('ven',[0,T(1.1),0]);j('tho',[0,T(1.27),-.01]);j('cou',[0,T(1.485),-.012]);const tete=j('tet',[0,T(1.485)+.085,0]);
  const y0=tete[1]-1.57;// décalage de la tête
  B.yT=y0;B.hd=hd;B.J=J;B.S=S;
  const dir=norm([.72,-.70,.0]);const bras=.285*la,avb=.255*la;
  for(const[s,c]of[[1,'G'],[-1,'D']]){const ep=j('br'+c,[s*ex,T(1.435),-.012]);j('cl'+c,[s*.03,T(1.45),-.01]);const co=j('av'+c,add(ep,M(mul(dir,bras),s)));const po=j('ma'+c,add(co,M(mul(dir,avb),s)));
    const ha=j('cu'+c,[s*hx,yh,0]);const ge=j('ti'+c,[s*(hx+.028+(S.mh!==0?.040:0)),yh*.525,.012]);const ch=j('pi'+c,[s*(hx+.045+(S.mh!==0?.085:0)),.085,-.012])}
  j('mac',[0,1.655+y0,.0]);
  // queue, cape, ailes, cheveux : positions par défaut
  for(let i=0;i<5;i++)j('q'+(i+1),[0,T(.99)-i*.07,-.10-i*.12]);for(let i=0;i<4;i++)j('k'+(i+1),[0,T(1.42)-i*.27,-.13-i*.03]);
  j('aiG',[.06,T(1.38),-.1]);j('aiD',[-.06,T(1.38),-.1]);j('c1',[0,1.70+y0,-.08]);j('c2',[0,1.55+y0,-.12]);
  const o=OS;
  const mh=S.mh!==0?corpsMH(S,J,OS,S.visage||[],!!S.humain):null;B.mh=mh;if(mh)B.lib(OS.tho,[0,1,0],1.4,mh.dist,{k:.018,mh:1,rig:mh.poids});
  // --- tronc
  const w=1+.10*m+.1*g;
  if(!mh){B.ell(o.bas,[0,T(1),-.004],[(f?.152:.138)+.05*g,.115,.108+.05*g]);
  B.ell(o.ven,[0,T(1.125),0],[(f?.108:.128)+.09*g+.008*m,.15*tq,.092+.06*g]);
  B.ell(o.tho,[0,T(1.31),-.008],[(f?.133:.15)*w,.165*tq,(.105+.012*m)*(1+.18*g)]);
  if(g>.05)B.ell(o.ven,[0,T(1.09),.045+.03*g],[.13+.13*g,.15+.07*g,.085+.15*g],{k:.06});
  B.ell(o.tho,[0,T(1.40),-.035],[.125*e*w,.085,.075+.015*m])}
  for(const[s,c]of[[1,'G'],[-1,'D']]){
    if(!mh){if(!f){B.ell(o.tho,[s*(.070+.012*m)*e,T(1.368),.066+.010*m+.03*g],[.077+.018*m,.054+.010*m,.024+.017*m+.02*g],{k:.024,rot:[0,s*.28,s*-.12],fin:1});
      if(m>.35&&g<.5){for(let i=0;i<4;i++)B.ell(o.ven,[s*.034,T(1.265-i*.062),.094-.004*i+.01*m-(i>2?.006:0)],[.030,.026,.010+.012*m],{k:.008,fin:1});
        for(let i=0;i<3;i++)B.ell(o.tho,[s*(.118+.012*m-i*.007)*sqrt(e),T(1.285-i*.045),.055-.004*i],[.018,.026,.022+.008*m],{k:.012,rot:[0,0,s*.6],fin:1})}}
    else{B.ell(o.tho,[s*.060,T(1.338),.068],[.052,.054,.036],{k:.04});if(m>.5)for(let i=0;i<3;i++)B.ell(o.ven,[s*.030,T(1.23-i*.06),.086],[.026,.024,.012],{k:.012,fin:1})}
    B.ell(o.tho,[s*(.112+.022*m)*sqrt(e),T(1.29),-.035],[.038+.026*m,.13*tq,.052+.016*m],{k:.03});
    B.cap(o.tho,[s*.032,T(1.515),-.028],[s*ex*.82,T(1.462),-.018],.032+.022*m,.036+.016*m,{k:.03});
    B.cap(o['cl'+c],[s*.02,T(1.455),.045+.01*m],[s*ex*.9,T(1.462),.02],.012,.013,{k:.02,fin:1});
    B.ell(o.bas,[s*(.066+.01*f),T(.955),-.066-.03*g],[.078+.01*f+.02*g,.082,.068+.012*f+.02*g],{k:.03})}
    // --- bras
    const ep=J[o['br'+c]],co=J[o['av'+c]],po=J[o['ma'+c]],br=o['br'+c],av2=o['av'+c],ma=o['ma'+c];const R=f?.78:1,al=t=>lerp(ep,co,t),be=t=>lerp(co,po,t),d=M(dir,s),sd=M(norm([.70,.72,0]),s);
    const O=(p,a,b)=>add(add(p,mul(sd,a)),[0,0,b]);
    if(!mh){B.ell(br,add(ep,[s*.004,-.006,.0]),[(.045+.021*m)*R+.01*g,(.052+.021*m)*R+.01*g,(.049+.018*m)*R+.01*g],{k:.035});
    B.cap(br,O(al(.08),.014+.01*m,.006),O(al(.42),.012,.004),(.036+.022*m)*R,.020*R,{k:.02});
    B.cap(br,ep,co,(.040+.010*m+.02*g)*R,(.033+.006*m+.01*g)*R,{k:.03});
    if(m>.2){B.cap(br,O(al(.36),-.002,.014+.010*m),O(al(.78),0,.012+.004*m),(.027+.021*m)*R,(.022+.012*m)*R,{k:.014});B.cap(br,O(al(.25),0,-.014-.010*m),O(al(.72),0,-.012-.004*m),(.029+.020*m)*R,(.020+.008*m)*R,{k:.016})}
    B.cap(av2,co,po,(.034+.008*m+.01*g)*R*av,(.0245+.003*m)*R*sqrt(av),{k:.022});
    B.cap(av2,O(be(.06),.006+.006*m,.008),O(be(.50),.004,.003),(.026+.018*m)*R*av,.021*R*av,{k:.018});B.cap(av2,O(be(.10),-.008-.004*m,-.006),O(be(.52),-.002,-.002),(.024+.013*m)*R*av,.018*R*av,{k:.018})}
    if(!mh||S.griffe||S.gantBoxe)main(B,S,s,c,po,d,mn,ma,av2);
    // --- jambes
    const ha=J[o['cu'+c]],ge=J[o['ti'+c]],ch=J[o['pi'+c]],cu=o['cu'+c],ti=o['ti'+c],pi=o['pi'+c],c1=t=>lerp(ha,ge,t),t1=t=>lerp(ge,ch,t),Q=(p,x,z)=>add(p,[s*x,0,z]);const L=(f?1.02:1)*(S.cui??1);
    if(!mh){B.cap(cu,add(ha,[s*.012,0,0]),ge,(.070+.012*m+.035*g+.006*f)*L,(.046+.006*m+.012*g)*L,{k:.03});
    B.cap(cu,Q(c1(.16),.022,.022),Q(c1(.72),.016,.020),(.042+.024*m)*L,(.030+.014*m)*L,{k:.02});B.cap(cu,Q(c1(.3),-.012,.026),Q(c1(.86),-.012,.016),(.036+.018*m)*L,(.026+.012*m)*L,{k:.018});
    B.cap(cu,Q(c1(.12),.0,-.026),Q(c1(.74),.0,-.018),(.046+.018*m)*L,(.032+.008*m)*L,{k:.025});
    B.ell(cu,[ge[0],ge[1]+.004,ge[2]+.026],[.030,.036,.024],{k:.018});
    B.cap(ti,ge,ch,(.040+.005*m+.01*g)*L*mo,(.028+.003*m+.006*g)*L*mo,{k:.022});
    B.cap(ti,Q(t1(.12),.012,-.022),Q(t1(.46),.008,-.018),(.033+.016*m)*L*mo,(.024+.006*m)*L*mo,{k:.018});B.cap(ti,Q(t1(.12),-.014,-.018),Q(t1(.52),-.008,-.014),(.030+.015*m)*L*mo,(.022+.006*m)*L*mo,{k:.018});
    B.cap(ti,Q(t1(.08),.004,.012),Q(t1(.7),.002,.006),.026*L*mo,.022*L*mo,{k:.018})}
    if(S.patte==='sabot'){B.cap(pi,ch,[ch[0],.05,.03],.036*pd,.05*pd,{k:.02});B.lib(pi,[ch[0],.03,.04],.12,(x,y,z)=>{const X=x-ch[0],Z=z-.035,r=.062*pd+.018*(1-clamp(y/.07,0,1));return max(hypot(X,Z)-r,abs(y-.033)-.033,.007-abs(X)-(Z>0?0:.02))*.8},{dur:1,mat:7,col:hex(S.corne||'#2a211c'),k:0})}
    else if(S.patte==='griffe'){B.ell(pi,[ch[0],.045,.03],[.052*pd,.042,.085*pd],{k:.03});for(let i=0;i<3;i++){const a=(i-1)*.42,x=ch[0]+sin(a)*.10*pd,z=.045+cos(a)*.105*pd;B.cap(pi,[ch[0]+sin(a)*.05,.045,.05],[x,.03,z],.027*pd,.024*pd,{k:.014});B.cap(pi,[x,.032,z+.008],[x+sin(a)*.045*pd,.012,z+cos(a)*.05*pd],.013*pd,.002,{dur:1,mat:7,col:hex(S.corne||'#e8dfc8'),k:0})}}
    else if(!mh||S.chausse){B.cap(pi,ch,[ch[0],.055,-.030],.030,.034,{k:.02});B.ell(pi,[ch[0]+s*.004,.040,.035],[.040*pd,.036,.088*pd],{k:.025});B.ell(pi,[ch[0]+s*.006,.028,.100*pd],[.044*pd,.026,.042*pd],{k:.02});
      if(!S.chausse)for(let i=0;i<5;i++)B.cap(pi,[ch[0]+s*(-.026+i*.0145),.022,.118*pd-i*i*.0018],[ch[0]+s*(-.030+i*.0165),.017,.148*pd-i*i*.003],i?.0095:.0135,i?.009:.013,{k:.006,pw:.6})}
  }
  if(!mh){B.cap(o.cou,[0,T(1.465),-.014],[0,1.60+y0,.0],(f?.041:.053)+.016*m+.02*g,(f?.038:.049)+.010*m+.015*g,{k:.035});
  if(!f&&m>.3)for(const s of[1,-1])B.cap(o.cou,[s*.018,T(1.475),.030],[s*.052,1.625+y0,-.018],.010,.013,{k:.012})}
  // zones pour les vêtements
  const ax=J[o.brG],cx=J[o.avG],px=J[o.maG],hc=J[o.cuG],gc=J[o.tiG],cc=J[o.piG];
  const seg=(p,a,b)=>{const u=sub(b,a),q=sub(p,a),l=dot(u,u),t=dot(q,u)/l,h=clamp(t,0,1);return[t,hypot(q[0]-u[0]*h,q[1]-u[1]*h,q[2]-u[2]*h)]};
  B.zone=(x,y,z)=>{const p=[abs(x),y,z],a=seg(p,ax,cx),b=seg(p,cx,px),c=seg(p,hc,gc),d=seg(p,gc,cc);const db=min(a[1],b[1]),dj=min(c[1],d[1]);
    const tb=b[1]<a[1]?1+max(b[0],0):min(a[0],1),tj=d[1]<c[1]?1+max(d[0],0):min(c[0],1);
    return{s:x>0?1:-1,x:abs(x),y:(y-dy-1)/tq+1,yr:y,z,db,dj,tb,tj,bras:(db<.085+.03*m+.02*g&&(tb>.18||abs(x)>ex-.01)&&y>yh-.2&&(abs(x)>ex*.8))||(abs(x)>abs(px[0])-.07&&y>px[1]-.32),jambe:y<yh-.03&&(dj<.2||y<.2),queue:z<-.17-.07*g&&y<yh+.12,ex,yh}};
  B.peau={col:peau(S),mat:S.pmat??0};
  return B}
export function peau(S){const c=hex(S.peau||'#c98d66');const ch=mixc(c,[c[0]*.95,c[1]*.62,c[2]*.55],.5);return(x,y,z)=>{const n=fbm(x*9,y*9,z*9,3),q=fbm(x*60,y*60,z*60,2);return mixc(mixc(c,ch,clamp(.22+n*.6,0,.6)),mul(c,.82),clamp(q*.5,0,.35))}}
function main(B,S,s,c,po,d,k,ma,av){// poing ou griffe
  const n=norm([s*-.70,-.72,0]),at=(a,b,z)=>[po[0]+(d[0]*a+n[0]*b)*k,po[1]+(d[1]*a+n[1]*b)*k,po[2]+z*k],pm=S.mmat,O=(o)=>o;
  if(S.gantBoxe){B.ell(ma,at(.075,.012,0),[.072*k,.072*k,.066*k],{dur:1,mat:2,col:hex(S.gantBoxe),k2:.004,rug:.28});B.ell(ma,at(.055,.02,.05),[.030*k,.030*k,.026*k],{dur:1,mat:2,col:hex(S.gantBoxe),k2:.012,rug:.28});B.cap(ma,at(-.015,0,0),at(.02,0,0),.043*k,.045*k,{dur:1,mat:2,col:hex(S.gantBord||'#f2f0ea'),rug:.4});return}
  if(S.griffe){const cg=hex(S.corne||'#e9e0cb');B.ell(ma,at(.048,.004,0),[.05*k,.046*k,.046*k],{k:.02});for(let i=0;i<4;i++){const z=(1.5-i)*.026,a=at(.075,.0,z),b=at(.125,.010,z*1.35),e=at(.155,.036,z*1.45),f=at(.185+(S.griffe-1)*.03,.075+(S.griffe-1)*.02,z*1.5);B.cap(ma,a,b,.0155*k,.0145*k,{k:.01});B.cap(ma,b,e,.0145*k,.012*k,{k:.006});B.cap(ma,e,f,.0095*k,.0015,{dur:1,mat:7,col:cg})}
    B.cap(ma,at(.02,.01,.035),at(.07,.04,.062),.017*k,.013*k,{k:.012});B.cap(ma,at(.07,.04,.062),at(.1,.07,.066),.009*k,.0015,{dur:1,mat:7,col:cg});return}
  B.boi(ma,at(.044,0,0),[.026*k,.026*k,.026*k].map((v,i)=>v*[1,1,1.05][i]),.012*k,{k:.018,rot:[0,0,s>0?-.77:.77]});
  for(let i=0;i<4;i++){const z=(1.5-i)*.0205,r=(i===3?.0098:.0112)*k,a=at(.080-(i===3?.006:0)-(i===0?.003:0),-.006,z),b=at(.098-(i===3?.010:0),.026,z),e=at(.070,.044,z*.95);B.cap(ma,a,b,r*1.06,r,{k:.0045,pw:.5});B.cap(ma,b,e,r,r*.95,{k:.0045,pw:.5});B.cap(ma,e,at(.052,.030,z*.92),r*.95,r*.9,{k:.003,pw:.5})}
  B.cap(ma,at(.022,.012,.036),at(.062,.034,.046),.0145*k,.0125*k,{k:.012});B.cap(ma,at(.062,.034,.046),at(.090,.050,.018),.0125*k,.0105*k,{k:.004})}

// ---------- vêtements ----------
const plis=(a,s=1)=>(z,x,y,zz)=>{const b=z.bras?z.tb:z.jambe?z.tj:0;const l=Math.exp(-((b-1)**2)/.05)*1.3+Math.exp(-((b-1.92)**2)/.02)+.35;const n=1-abs(bruit(x*11*s+zz*7,y*26*s+x*9,zz*13*s)*1.5+bruit(x*31*s,y*50*s,zz*29*s)*.35);return a*(n*l-.35)};
const uni=(c,v=.12)=>{c=hex(c);return(x,y,z)=>{const n=fbm(x*22,y*22,z*22,2)*v*2;return[c[0]*(1+n),c[1]*(1+n),c[2]*(1+n)]}};
export function couche(B,f,o){const col=typeof o.col==='function'?o.col:uni(o.col);B.couches.push({f,ep:o.ep??.004,pli:o.pli?plis(o.pli,o.ps):null,ample:o.ample??(o.pli>.0055),creuse:o.creuse,o:null,col,mat:o.mat??1,emi:o.emi,rug:o.rug,met:o.met})}
export const Z={// retournent la profondeur (m) dans la zone
  haut:(t=1.9,bas=1.02,col=1.50)=>z=>z.bras?(t-z.tb)*.25:z.jambe&&z.yr<z.yh-.05&&z.y<bas?-1:min(z.y-bas,(col+.035*min(1,z.x/.14)*0-z.y)+(z.x>.09?.04:0)),
  debardeur:(bas=1.0)=>z=>z.bras?-1:min(z.y-bas,1.47-z.y+(z.x>.05&&z.x<.10?.08:0),z.ex-.035-z.x+(z.y<1.36?.1:0)),
  bas:(t=1.9,h=1.045)=>z=>z.bras||z.queue?-1:z.jambe?(t-z.tj)*.4:min(h-z.y,.5),
  slip:(h=1.03)=>z=>z.bras||z.queue?-1:min(h-z.y,z.y-.885+z.x*.42),
  gant:(t=1.55)=>z=>z.bras?(z.tb-t)*.25:-1,
  botte:(t=1.45)=>z=>z.jambe&&!z.queue?(z.tj-t)*.4:-1,
  bande:(a,b)=>z=>z.bras?min(z.tb-a,b-z.tb)*.25:-1,
  bandej:(a,b)=>z=>z.jambe?min(z.tj-a,b-z.tj)*.4:-1,
  ceinture:(a=.995,b=1.04)=>z=>z.bras||z.queue?-1:min(z.y-a,b-z.y),
  gilet:(bas=1.03,o=.05)=>z=>z.bras?-1:min(z.y-bas,1.49-z.y,z.ex-.03-z.x+(z.y<1.34?.1:0),z.z>0?z.x-o-max(0,z.y-1.3)*.12:1),
  kimono:(t=1.55,bas=1.0)=>(z,x)=>{if(z.bras)return(t-z.tb)*.25;const d=z.y-1.17,v=z.z>.0?abs(x)-max(0,z.y-1.27)*.42:1;return min(z.y-bas,1.54-z.y,z.y>1.27?v:1)},
};
// surface libre : jupe / pans / cape
export function jupe(B,S,o){const J=B.J,yb=J[0][1]+(o.haut??.03),bas=yb-(o.l??.16),km=B.mh?1.13:1,r0=(o.r??.145)*km,r1=(o.r1??.2)*km,ez=min(1,(o.ez??.8)*(B.mh?1.08:1)),ep=o.ep??.006,col=typeof o.col==='function'?o.col:uni(o.col),n=o.plis??14;
  B.lib(OS.bas,[0,(yb+bas)/2,0],max(r1,yb-bas)+.05,(x,y,z)=>{const t=clamp((yb-y)/(yb-bas),0,1),a=atan2(x,z),r=mix(r0,r1,t)+sin(a*n)*.006*t*(o.pl??1),h=hypot(x,(z+.004)/ez);let d=abs(h-r)*ez*.85-ep;const l=bas+(o.dent?abs(((a*o.dent/PI)%1+1)%1-.5)*.07:0);d=max(d,l-y,y-yb);if(o.ouv)d=max(d,o.ouv-abs(x));return d},{dur:1,mat:o.mat??1,col,emi:o.emi,rig:(x,y,z)=>{const t=clamp((yb-y)/(yb-bas),0,1)*(o.suit??.55),s=ss(-.06,.06,x);return[[OS.bas,1-t],[OS.cuG,t*s],[OS.cuD,t*(1-s)]]}})}
export function cape(B,S,o){const J=B.J,y0=J[OS.tho][1]+(o.haut??.17),y1=o.bas??.22,col=typeof o.col==='function'?o.col:uni(o.col),dc=hex(o.dos||o.col),w0=o.w??.17,w1=o.w1??.34;
  B.lib(OS.k2,[0,(y0+y1)/2,-.2],(y0-y1)/2+.36,(x,y,z)=>{const t=clamp((y0-y)/(y0-y1),0,1),w=mix(w0,w1,sqrt(t)),zc=-.115-.13*t-.03*sin(t*3.1)+(x*x)/(w*w)*.075*(1-t*.5)+sin(x*52+t*2)*.013*t+sin(x*23+1)*.012*t;let d=abs(z-zc)*.75-.006;const bord=o.dents?y1+abs(((x/.11)%1+1)%1-.5)*.16:y1+(o.arr?x*x*1.5:0);return max(d,abs(x)-w,bord-y,y-y0-.02*(1-abs(x)/w))},{dur:1,mat:o.mat??1,emi:o.emi,col:(x,y,z,n)=>n&&n[2]>0?mul(dc,.8):col(x,y,z),rig:(x,y)=>{const u=clamp((J[OS.k1][1]-y)/.27,0,3),i=min(2,floor(u)),q=u-i;return y>J[OS.k1][1]?[[OS.tho,1]]:i===0?[[OS.tho,(1-q)*.6],[OS.k1,(1-q)*.4+.0001],[OS.k2,q]]:[[OS.k1+i,1-q],[OS.k1+i+1,q]]}});
  if(o.col2!==null)for(const s of[1,-1])B.ell(OS.tho,[s*(w0-.03),y0-.01,.005],[.055,.035,.1],{dur:1,mat:o.mat??1,col,k2:.01})}
export function queue(B,S,o){const J=B.J,n=o.pts,P=n.length;const col=typeof o.col==='function'?o.col:o.col?uni(o.col):null;for(let i=0;i<5;i++)J[OS.q1+i]=n[min(i,P-1)];
  for(let i=0;i<P-1;i++)B.cap(OS.q1+min(i,4),n[i],n[i+1],o.r[i],o.r[i+1],{k:.03,...(col?{dur:1,k2:.02,col,mat:o.mat??B.peau.mat,rig:(x,y,z)=>{const p=[x,y,z],D=n.slice(0,5).map((q,j)=>[OS.q1+j,Math.exp(-len(sub(p,lerp(n[j],n[min(j+1,P-1)],.5)))/.03)]);return D}}:{})})}
export {uni,plis};
