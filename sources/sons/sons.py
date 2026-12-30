# Banque de bruitages : prises enregistrées CC0 superposées, égalisées et masterisées
import numpy as np,subprocess,glob,os,re,json,random
from scipy.signal import butter,sosfilt,resample_poly,fftconvolve
SR=44100;S='/tmp/sn/src/';G=glob.glob('/tmp/lib/game-sound*/package/public/sounds')[0]+'/';F=glob.glob('/tmp/lib/fastmotion*/package/sounds')[0]+'/'
OUT='/home/claude/jojo-combat-/jeu/sons/';os.makedirs(OUT,exist_ok=True);rng=np.random.default_rng(7);random.seed(7)
IDX={}
for f in open('/tmp/sn/f.txt').read().split('\n'):
    if f and '__MACOSX' not in f and '/._' not in f:IDX.setdefault(os.path.basename(f),S+f)
C={}
def lit(p,ch=1):
    if not os.path.exists(p):p=IDX.get(p,p)
    k=(p,ch)
    if k not in C:
        r=subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac',str(ch),'-ar',str(SR),'-'],capture_output=True)
        a=np.frombuffer(r.stdout,np.float32).reshape(-1,ch).astype(np.float64)
        if not len(a):raise SystemExit('illisible '+p+r.stderr.decode()[:200])
        C[k]=a
    return C[k].copy()
o=lambda n:G+'opengameart/'+n+'.mp3';im=lambda n:G+'impact-sounds/'+n+'.mp3';sf=lambda n:G+'sci-fi-sounds/'+n+'.mp3';fs=lambda n:G+'freesound/'+n+'.mp3';fm=lambda n:F+n+'.flac'
def coupe(a,seuil=.02,pre=.002,q=.004):
    m=np.abs(a).max(1);t=seuil*m.max();i=np.nonzero(m>t)[0]
    if not len(i):return a
    a=a[max(0,i[0]-int(pre*SR)):min(len(a),i[-1]+int(.03*SR))];n=int(q*SR);a[:min(n//4+1,len(a))]*=np.linspace(0,1,min(n//4+1,len(a)))[:,None];return a
def fil(a,ty,f,n=2):return sosfilt(butter(n,f,ty,fs=SR,output='sos'),a,axis=0)
hp=lambda a,f,n=2:fil(a,'high',f,n);lp=lambda a,f,n=2:fil(a,'low',f,n);bp=lambda a,f,g,n=2:fil(a,'band',[f,g],n)
def ht(a,r):# hauteur : r>1 plus aigu
    n=max(8,int(len(a)/r));x=np.linspace(0,len(a)-1,n);return np.stack([np.interp(x,np.arange(len(a)),a[:,c]) for c in range(a.shape[1])],1)
def env(a,d,c=2.):n=int(d*SR);a=a[:n];return a*((1-np.linspace(0,1,len(a)))**c)[:,None]
def norm(a,p=.9):return a/(np.abs(a).max()+1e-9)*p
def sat(a,k=1.6):return np.tanh(a*k)/np.tanh(k)
def sub(f0,f1,d,ch=2,c=2.5):
    n=int(d*SR);t=np.arange(n)/SR;f=f1+(f0-f1)*np.exp(-t*18/d*.35);x=np.sin(2*np.pi*np.cumsum(f)/SR)*(1-t/d)**c;x[:60]*=np.linspace(0,1,60);return np.repeat(x[:,None],ch,1)
def bruit(d,ch=2):return rng.standard_normal((int(d*SR),ch))*.35
def st(a,l=.012):# élargit une prise mono
    if a.shape[1]==2:return a
    b=np.concatenate([np.zeros((int(l*SR),1)),a])[:len(a)];h=hp(b,900);return np.concatenate([a+h*.25,a-h*.25],1)
def mix(*L,ch=2):# (son, gain, décalage)
    n=max(len(a)+int(t*SR) for a,g,t in L);r=np.zeros((n,ch))
    for a,g,t in L:
        if a.shape[1]!=ch:a=st(a) if ch==2 else a.mean(1,keepdims=True)
        i=int(t*SR);r[i:i+len(a)]+=a*g
    return r
def ri(d,bas=6000,haut=120,pre=.012):
    n=int(d*SR);x=rng.standard_normal((n,2))*np.exp(-np.linspace(0,6.9,n))[:,None];x=hp(lp(x,bas),haut);x=np.concatenate([np.zeros((int(pre*SR),2)),x]);return x/np.sqrt((x**2).sum(0).mean())
R1=ri(.9);R2=ri(2.2,4200)
def rev(a,g=.2,r=None):
    a=st(a);r=R1 if r is None else r;w=np.stack([fftconvolve(a[:,c],r[:,c]) for c in(0,1)],1);n=max(len(a),len(w));O=np.zeros((n,2));O[:len(a)]=a;O[:len(w)]+=w*g;return O
def fin(a,niv=-14,tete=.95,k=1.5):# saturation douce puis niveau perçu
    a=coupe(sat(norm(a),k),.004);w=hp(a,150);e=np.sqrt(np.convolve((w**2).mean(1),np.ones(2205)/2205,'same').max()+1e-12);a=a*(10**(niv/20)/e);p=np.abs(a).max()
    if p>tete:a=np.tanh(a/p*1.35)/np.tanh(1.35)*tete
    n=min(len(a),int(.02*SR));a[-n:]*=np.linspace(1,0,n)[:,None];return a
B={}
def met(n,L):B[n]=L
P=['qubodupPunch0%d.flac'%i for i in range(1,6)];H=['hit%02d.mp3.flac'%i for i in range(1,38)]
wt=['wet_towel_on_body-%02d.flac'%i for i in range(1,41)];wf=['wet_towel_on_floor-%02d.flac'%i for i in range(1,13)]
# frappes : claquement de peau, corps, grave
def frappe(i,f):
    c=coupe(lit(P[i%5]));s=hp(coupe(lit(wt[(i*7+f*3)%40])),700);h=coupe(lit(H[(i*5+f*11)%37]));q=coupe(lit(im('impactPunch_%s_00%d'%('heavy' if f else 'medium',i%5))))
    L=[(c,.8,0),(env(s,.10+.05*f),.55,.001),(q,.75,0),(env(h,.22),.5,.002),(sub(190-40*f,62-9*f,.13+.09*f),.55+.28*f,0),(env(hp(bruit(.03),2500),.02),.20,0)]
    if f==2:L+=[(env(lit(im('impactPlank_medium_00%d'%(i%5))),.12),.35,.004),(env(lit(fm('booms-and-bass/boom-hit-soft')),.5),.4,0),(env(bp(bruit(.4),200,1800),.35,3),.22,.01)]
    return fin(rev(mix(*L),.05+.05*f),[-14.5,-12.5,-10.5][f],k=1.6+.5*f)
for f in(0,1,2):met('frappe%d'%f,[frappe(i,f) for i in range(6)])
met('bloc',[fin(mix((coupe(lit(im('impactSoft_heavy_00%d'%i))),.9,0),(env(lp(coupe(lit(wt[i*3+1])),2200),.14),.5,0),(env(coupe(lit(im('impactWood_light_00%d'%i))),.10),.35,0),(sub(170,95,.09),.4,0)),-16) for i in range(5)])
met('parade',[fin(rev(mix((coupe(lit('sword_clash.%d.ogg'%i)),.55,0),(env(lit(im('impactBell_heavy_00%d'%(i%5))),.9),.5,0),(env(hp(bruit(.05),4000),.04),.4,0),(sub(240,120,.12),.5,0)),.25),-14) for i in(1,4,7)])
sw=['swosh-%02d.flac'%i for i in range(1,44)]
for f in(0,1,2):met('siffle%d'%f,[fin(mix((ht(coupe(lit(sw[(i*4+f*13)%40])),[1.15,1,.82][f]),.9,0),(env(ht(lit(fm('whooshes/whoosh-fast-'+['soft','medium','hard'][f])),1.15-.04*i),.28+.08*f,1.2),.25+.2*f,0),(env(lp(coupe(lit(G+'rpg-audio/cloth%d.mp3'%(i%4+1))),5000),.2),.18,.01)),[-23,-20.5,-18][f],k=1.1) for i in range(5)])
for s,b in(('pierre','concrete'),('bois','wood'),('herbe','grass'),('neige','snow'),('sable','carpet')):met('pas_'+s,[fin(mix((coupe(lit(im('footstep_%s_00%d'%(b,i)))),.9,0),(sub(120,60,.08),.45,0)),-19) for i in range(5)])
met('tombe',[fin(rev(mix((coupe(lit(wf[i*2])),.7,0),(coupe(lit(im('impactSoft_heavy_00%d'%i))),.8,.003),(coupe(lit('bfh1_falling_0%d.ogg'%(i+1))),.35,.01),(sub(110,42,.28),1,0),(env(lp(bruit(.4),900),.35,3),.25,.02)),.1),-12.5) for i in range(5)])
met('saute',[fin(mix((lit(G+'rpg-audio/cloth%d.mp3'%i),.7,0),(env(coupe(lit(sw[i+20])),.2),.4,.02)),-23,k=1.1) for i in(1,2,3)])
met('ruee',[fin(mix((env(ht(lit(fm('whooshes/whoosh-medium-hard')),1.3+.1*i),.45),.8,0),(lit(G+'rpg-audio/cloth4.mp3'),.4,0)),-18,k=1.2) for i in range(3)])
met('attrape',[fin(mix((coupe(lit(im('impactSoft_medium_00%d'%i))),.8,0),(env(coupe(lit(wt[i+9])),.12),.6,.01),(lit(G+'rpg-audio/cloth%d.mp3'%(i+1)),.5,.02)),-15) for i in range(3)])
ex=['explosion1_0.ogg','explosion2.ogg','explosion3.ogg','Chunky Explosion.mp3']
def expl(i,d=2.2):return mix((env(coupe(lit(ex[i%4])),d,1.4),.8,0),(env(lit(sf('lowFrequency_explosion_00%d'%(i%2))),d),.6,0),(env(coupe(lit(sf('explosionCrunch_00%d'%(i%5)))),d),.4,.01),(sub(120,28,.8),.9,0))
met('boum',[fin(rev(expl(i),.15,R2),-10,k=2) for i in range(4)])
met('sol',[fin(rev(mix((env(coupe(lit(o('ground_slam-%d'%(i+1)))),1.0),.9,0),(coupe(lit('bfh1_rock_hit_01.ogg')),.4,0),(sub(110,34,.4),.9,0)),.1),-12) for i in range(3)])
met('seisme',[fin(rev(mix((env(coupe(lit(o('ground_slam-4'))),1.6),.9,0),(env(lit(fm('booms-and-bass/bass-rumble-medium')),2.4,1),.8,0),(coupe(lit('bfh1_rock_falling_03.ogg')),.5,.15),(coupe(lit('bfh1_rock_falling_06.ogg')),.45,.5),(sub(80,26,1.2),1,0)),.15,R2),-10)])
met('nova',[fin(rev(mix((expl(1),.8,.10),(env(lit(fm('booms-and-bass/boom-hit-strong')),2.2),.7,.10),(env(ht(lit(sf('forceField_002')),.7),1.2),.5,0),(coupe(lit(o('thunder-1')))[:SR*2],.4,.12)),.22,R2),-9.5)])
met('tele',[fin(rev(mix((env(coupe(lit(o('portal-%d'%i))),.9),.8,0),(env(ht(lit(sf('forceField_00%d'%i)),1.4),.5),.4,0)),.2),-17) for i in(1,2,3)])
met('colonne',[fin(rev(mix((env(lit(sf('thrusterFire_002')),1.1,1),.7,0),(env(lit(sf('forceField_001')),1.1),.5,0),(sub(70,55,1.),.7,0)),.15),-13)])
met('rayon',[fin(rev(mix((env(np.tile(lit(sf('laserLarge_003')),(3,1)),1.45,.6),.45,0),(env(lit(sf('spaceEngineLarge_003')),1.45,.5),.7,0),(env(bp(bruit(1.45),500,5200),1.45,.6),.28,0),(sub(62,58,1.45,c=.5),.9,0),(env(ht(coupe(lit(o('thunder-1'))),1.3),1.4),.35,0)),.14),-10.5,k=2.2)])
met('special',[fin(rev(mix((env(ht(lit(fm('risers-and-fallers/riser-1s-strong')),2.0),.55,.3),.55,0),(env(coupe(lit(o('magic-%d'%i))),.8),.55,.02),(env(lit(fm('whooshes/whoosh-fast-hard')),.5),.6,.08)),.15),-15.5) for i in(1,3,5)])
met('super',[fin(rev(mix((env(ht(lit(fm('risers-and-fallers/riser-1s-strong')),1.75),.62,.2),.6,0),(lit(fm('booms-and-bass/boom-hit-strong'))[:int(1.8*SR)],.9,.42),(lit(fm('impacts/impact-deep-hard')),.7,.42),(sub(95,27,1.3),.9,.42),(env(coupe(lit(o('thunder-1'))),1.6),.5,.42),(env(lit(o('chime-2')),1.2),.25,.40)),.28,R2),-9.5,k=1.9)])
met('ko',[fin(rev(mix((frappe(1,2),.8,0),(lit(fm('impacts/impact-deep-hard')),.9,0),(lit(fm('booms-and-bass/boom-drop-strong'))[:int(2.2*SR)],.7,.03),(sub(100,24,1.6),1,0),(env(coupe(lit(o('ground_slam-2'))),1.2),.5,.02)),.35,R2),-9,k=2)])
# matières des coups spéciaux
el=lambda n,L,niv=-15,r=.14:met('el_'+n,[fin(rev(mix(*l),r),niv) for l in L])
el('feu',[[(env(lit(sf('thrusterFire_00%d'%i)),.7),.7,0),(env(coupe(lit(fs('lighter-%d'%i))),.4),.3,0),(env(lp(coupe(lit(o('campfire-%d'%i))),6000),.8),.5,0),(env(lit(fm('whooshes/whoosh-medium-hard')),.5),.5,0),(sub(120,50,.3),.6,0)] for i in(1,2,3)])
el('eclair',[[(env(coupe(lit(o('electric-1')))[i*9000:],.6),.8,0),(env(hp(bruit(.5)*(rng.random((int(.5*SR),1))>.985),1500),.4),2.2,0),(env(ht(coupe(lit(o('thunder-1'))),1.6),.8),.5,0),(sub(200,60,.15),.5,0)] for i in(0,1,2)])
el('glace',[[(env(coupe(lit(o('ice-%d'%i))),.6),.8,0),(env(coupe(lit('bfh1_glass_breaking_0%d.ogg'%i)),.6),.5,0),(env(ht(lit(o('chime-1')),1.5),.6),.25,0)] for i in(1,2,3)])
el('eau',[[(env(coupe(lit(o('splash-%d'%i))),.9),.9,0),(env(lp(coupe(lit(o('bubbles-%d'%i))),3000),.5),.35,.05),(sub(140,60,.15),.5,0)] for i in(1,2,3)])
el('roc',[[(coupe(lit('bfh1_rock_breaking_0%d.ogg'%i)),.9,0),(coupe(lit('bfh1_rock_falling_0%d.ogg'%i)),.5,.06),(sub(110,40,.3),.9,0)] for i in(1,2,3)],-13)
el('lame',[[(coupe(lit('sword.%d.ogg'%i)),.8,0),(env(coupe(lit(sw[i+5])),.3),.5,0),(env(hp(coupe(lit('sword_clash.%d.ogg'%i)),2500),.5),.3,.03)] for i in(1,3,5)],-17)
el('energie',[[(env(lit(sf('forceField_00%d'%i)),.7),.7,0),(env(coupe(lit(sf('laserLarge_00%d'%i))),.5),.35,0),(sub(210,58,.28),.8,0)] for i in(0,1,3)])
el('onde',[[(env(lit(fm('booms-and-bass/bass-808-short')),.6),.8,0),(env(lit(fm('booms-and-bass/boom-hit-medium')),.6),.6,0),(env(coupe(lit(im('impactBell_heavy_00%d'%i))),.5),.2,0)] for i in(0,1,2)],-14)
el('ombre',[[(env(coupe(lit(o('portal-%d'%i))),1.0),.6,0),(env(ht(lit('output (%d).wav'%i),.6),.9),.4,0),(sub(90,35,.6),.8,0)] for i in(1,2,4)])
el('poison',[[(env(coupe(lit(o('squish-%d'%i))),.5),.9,0),(env(lit(sf('slime_00%d'%(i%2))),.5),.5,0),(env(coupe(lit(o('bubbles-%d'%i))),.6),.4,.04)] for i in(1,2,3)])
el('feuille',[[(env(coupe(lit(o('leaves-%d'%i))),.6),.7,0),(env(coupe(lit(sw[i+11])),.3),.6,0),(env(lit(fm('whooshes/whoosh-fast-medium')),.4),.5,0)] for i in(1,2,4)],-17)
el('doux',[[(env(coupe(lit(o('spring-%d'%i))),.5),.55,0),(coupe(lit(im('impactSoft_medium_00%d'%i))),.8,0)] for i in(1,2,3)],-17)
el('croque',[[(env(coupe(lit(o('eat-%d'%i))),.3),.9,0),(coupe(lit(im('impactWood_light_00%d'%i))),.4,0)] for i in(1,2,3)],-16)
# démolitions
met('tole',[fin(rev(mix((coupe(lit('bfh1_metal_hit_0%d.ogg'%i)),.8,0),(env(coupe(lit(im('impactMetal_heavy_00%d'%(i%5)))),.6),.6,0),(env(coupe(lit(im('impactPlate_heavy_00%d'%(i%5)))),.5),.6,.004),(coupe(lit('bfh1_metal_falling_0%d.ogg'%i)),.35,.12),(sub(130,48,.22),.8,0)),.1),-12) for i in(1,2,3,4,5)])
met('bois',[fin(rev(mix((env(coupe(lit('crack%02d.mp3.flac'%i)),.7),.8,0),(env(coupe(lit('impactwood%02d.mp3.flac'%i)),.5),.7,0),(sub(140,55,.18),.7,0)),.08),-12.5) for i in(1,3,5,7,9)])
met('brique',[fin(rev(mix((coupe(lit('bfh1_rock_breaking_0%d.ogg'%(i%3+1))),.9,0),(coupe(lit('bfh1_rock_falling_0%d.ogg'%(i+1))),.6,.05),(sub(120,45,.25),.9,0)),.08),-12) for i in range(5)])
met('verre',[fin(rev(mix((coupe(lit('bfh1_glass_breaking_0%d.ogg'%i)),.9,0),(coupe(lit('bfh1_glass_falling_0%d.ogg'%(i%4+1))),.6,.10),(env(coupe(lit(im('impactGlass_heavy_00%d'%i))),.5),.5,0)),.1),-13.5) for i in(1,2,3,4)])
# interface, cloches, percussions : synthèse détaillée
def modes(f,L,d,ch=2):
    n=int(d*SR);t=np.arange(n)/SR;r=np.zeros((n,2))
    for k,g,q in L:
        for c in(0,1):r[:,c]+=g*np.sin(2*np.pi*f*k*(1+(.0011 if c else -.0009))*t+rng.random()*6)*np.exp(-t*q)
    r[:40]*=np.linspace(0,1,40)[:,None];return r
gg=[(1,.9,1.2),(1.48,.6,1.5),(2.02,.75,1.6),(2.61,.5,2.0),(3.17,.42,2.4),(3.93,.34,2.8),(4.8,.26,3.4),(5.9,.2,4.2),(7.3,.15,5.5),(9.1,.1,7)]
gong=rev(mix((modes(74,gg,3.6),.5,0),(env(lp(bruit(.2),1500),.12),.8,0),(sub(110,60,.3),.6,0),(hp(modes(311,gg,2.0),900)*np.minimum(1,np.arange(int(2.0*SR))/9000)[:,None],.10,0)),.2,R2)
met('gong',[fin(gong,-12.5)])
met('combat',[fin(mix((gong,.55,0),(rev(mix((coupe(lit(o('ground_slam-1'))),.8,0),(sub(130,48,.35),1,0),(env(lit(o('drum-2')),.6),.5,0)),.2),.9,0),(lit(fm('impacts/impact-heavy-hard')),.6,0)),-10.5)])
clo=[(1,.8,5),(2,.35,7),(3.01,.22,9),(5.4,.12,14)]
note=lambda n,d=.5:modes(440*2**((n-69)/12),clo,d)
met('nav',[fin(mix((env(coupe(lit(im('impactWood_light_002'))),.05),.5,0),(env(note(88,.09),.09),.35,0)),-25,k=1.1)])
met('ok',[fin(rev(mix((note(76,.35),.5,0),(note(83,.5),.55,.06),(env(coupe(lit(im('impactPlate_light_001'))),.2),.35,0),(sub(160,90,.1),.5,0)),.12),-19,k=1.1)])
met('retour',[fin(rev(mix((note(76,.25),.4,0),(note(69,.4),.5,.06),(env(coupe(lit(im('impactWood_light_001'))),.1),.4,0)),.1),-21,k=1.1)])
met('non',[fin(mix((sub(150,130,.12),.8,0),(sub(120,100,.16),.8,.11),(env(coupe(lit(im('impactSoft_medium_001'))),.1),.5,0)),-20)])
met('tic',[fin(rev(mix((env(coupe(lit(o('clock_tick-1'))),.12),.7,0),(env(coupe(lit(im('impactWood_medium_001'))),.12),.7,0)),.12),-17)])
met('jauge',[fin(rev(mix((note(76,.5),.4,0),(note(83,.5),.45,.07),(note(88,.9),.5,.14),(env(lit(sf('forceField_000')),.7),.35,0),(sub(90,60,.4),.5,0)),.25),-17,k=1.2)])
met('record',[fin(rev(mix(*[(note(n,.9),.42,i*.095) for i,n in enumerate([72,76,79,84,79,84,88,91])],(env(lit(o('applause-1')),3.0,1),.35,.6)),.25,R2),-14.5,k=1.2)])
met('points',[fin(env(note(93,.06),.06),-27,k=1.1)])
met('acclame',[fin(env(coupe(lit('cheers_1.ogg',2),.05),4.,1.2),-20,k=1.1),fin(mix((env(lit(o('crowd-1'),2),3.5,1.2),.8,0),(env(lit(o('applause-1'),2),3.2,1.2),.6,.2)),-20,k=1.1)])
met('ooh',[fin(env(ht(lit(o('crowd-1'),2)[SR//2:],1.1),1.2,1.5),-24,k=1.1)])
met('bk',[fin(mix((sub(170,48,.24),1,0),(env(hp(bruit(.02),1800),.012),.5,0),(env(lit(im('impactSoft_heavy_001')),.1),.5,0)),-13,k=1.9)])
met('bs',[fin(rev(mix((env(hp(bruit(.25),1400),.18,2.5),.8,0),(sub(240,175,.12),.7,0),(env(coupe(lit(im('impactPlank_medium_001'))),.08),.5,0)),.12),-15,k=1.7)])
met('bh',[fin(hp(mix((modes(5300,[(1,.4,60),(1.34,.35,70),(1.71,.35,75),(2.09,.3,85),(2.6,.2,95)],.09),1,0),(env(hp(bruit(.09),7000),.05,2),1,0)),6000),-25,k=1.1)])
met('bo',[fin(hp(mix((modes(4900,[(1,.4,11),(1.34,.35,12),(1.71,.35,13),(2.09,.3,15)],.4),1,0),(env(hp(bruit(.4),7000),.34,1.6),1,0)),5500),-25,k=1.1)])
met('bc',[fin(hp(mix((env(hp(bruit(2.0),3500),1.9,2.2),1,0),(modes(3100,[(1,.2,2.2),(1.47,.2,2.6),(2.09,.2,3),(2.9,.15,3.5)],2.0),1,0)),2500),-21,k=1.1)])
met('bt',[fin(rev(mix((sub(120,62,.5),1,0),(env(lit(o('drum-%d'%i)),.6),.7,0)),.15),-14) for i in(1,2)])
# voix
V={}
def dure(n):return len(coupe(lit(n)))/SR
def v(n,r=1.,niv=-15,q=None,d=2.2):
    a=q if q is not None else lit(n);a=coupe(a.mean(1,keepdims=True),.03);a=hp(a,75 if r<.9 else 95);a=ht(a,r) if r!=1 else a;a=a[:int(d*SR)]
    p=bp(a,2200,5200);a=norm(a)+norm(p)*.10;w=np.sqrt(np.convolve((a**2).mean(1),np.ones(882)/882,'same'))+.02;a=a*(w**-.35)[:,None];a=np.repeat(a,2,1);return fin(a,niv,k=1.25)[:,:1]
def fam(n,coup,fort,aie,aie2,ko,gagne,**k):V[n]={a:[v(x,**k) if isinstance(x,str) else x for x in b] for a,b in(('coup',coup),('fort',fort),('aie',aie),('aie2',aie2),('ko',ko),('gagne',gagne))}
w=lambda s,L:[s%i+'.wav' for i in L]
AD=S+'voice-clip-pack-male-adventurer-rpg/';AD=os.path.dirname([f for f in open('/tmp/sn/f.txt').read().split('\n') if f.endswith('attackbig0.wav')][0]);a=lambda n:S+AD+'/'+n+'.wav'
fam('hA',[a('attack%d'%i) for i in(0,1,3,5,7)],[a('attackbig%d'%i) for i in(0,1,3,5)],[a('hurt%d'%i) for i in(0,1,2,3,5)],[a('hurt%d'%i) for i in(6,7,8)],[a('death0'),a('death1')],[a('victory0'),a('victory1')])
MG=[f for f in open('/tmp/sn/f.txt').read().split('\n') if f.startswith('male-grunt') and f.endswith('.wav')]
for n,pre in(('hB','1yell'),('hC','2yell'),('hD','3yell'),('hF','yell')):
    L=sorted([S+f for f in MG if os.path.basename(f).startswith(pre)],key=dure);m=len(L);print(n,m,[round(dure(x),2) for x in L]);fam(n,L[:4],L[m//2:m//2+3],L[1:5],L[m//2-1:m//2+2],[L[-1],L[-2]],[L[-3],L[-1]])
gr=[S+f for f in MG if '3grunt' in f];V['hD']['coup']=[v(x) for x in gr[:5]]
SC=['slightscream-%02d.flac'%i for i in range(1,16)];SC=sorted(SC,key=dure);PE=[n for n in IDX if n.startswith('Painsounds')];print('hE',[round(dure(x),2) for x in SC],[round(dure(x),2) for x in PE])
fam('hE',SC[:4],SC[8:11],SC[4:8],PE[:3],[PE[3],SC[-1]],[SC[-2]])
FV=sorted({os.path.dirname(f) for f in open('/tmp/sn/f.txt').read().split('\n') if f.endswith('attack1.wav') and 'female-rpg' in f});print(FV)
for i,d in enumerate(FV[:3]):
    q=lambda n:S+d+'/'+n+'.wav';fam('f%d'%i,[q('attack%d'%k) for k in(1,2,3)]+[q('jump1'),q('jump2')],[q('attack2'),q('attack3'),q('jump3')],[q('damaged1'),q('damaged2'),q('jump1')],[q('damaged2'),q('damaged3')],[v(q('damaged3'),.88)],[q('healed1'),q('healed2')])
FH=lit('female_hurt_grunts_groans_1.ogg');print('fh',len(FH)/SR)
mg=['monster.%d.ogg'%i for i in range(1,17)];mg=sorted(mg,key=dure);fam('mA',mg[:4],mg[7:10],mg[3:7],mg[9:12],mg[-2:],[mg[-3]])
mp=sorted(['monster-%d.wav'%i for i in range(1,11)],key=dure);fam('mB',mp[:3],mp[4:7],mp[2:5],mp[5:7],mp[-2:],[mp[-1]],d=1.8)
fam('mC',['grunt_0%d.ogg'%i for i in range(1,5)],['roar_01.ogg','roar_02.ogg',o('roar-1')],['hurt_01.ogg','hurt_02.ogg','grunt_05.ogg'],['hurt_03.ogg','hurt_04.ogg'],[o('roar-3'),'roar_03.ogg'],[o('roar-2')])
fam('ours',['monster_01.ogg','monster_02.ogg','monster_03.ogg'],[o('roar-4'),o('roar-5')],['grunt_01.ogg','monster_04.ogg'],['monster_05.ogg','troll_01.ogg'],[o('roar-5')],[o('roar-1')],r=.9)
fam('loup',['barking_01.ogg','barking_02.ogg',o('dog-1')],['monster-snarl-attack.ogg',o('dog-3')],[o('dog-2'),o('dog-4')],['monster-snarl-5.ogg'],['howl.ogg'],[fs('wolf_howl-1')])
fam('troll',['troll_01.ogg','troll_02.ogg','grunt_02.ogg'],['troll_03.ogg','roar_01.ogg'],['grunt_03.ogg','grunt_04.ogg'],['hurt_05.ogg','troll_02.ogg'],['roar_03.ogg'],['burp_01.ogg','roar_02.ogg'],r=.88)
fam('alien',['alien_0%d.ogg'%i for i in(1,2,3)],['alien_04.ogg','alien_05.ogg'],['alien_06.ogg','bug_01.ogg'],['weird_01.ogg','scream_01.ogg'],['scream_02.ogg'],['weird_03.ogg','alien_05.ogg'])
fam('insecte',['bug_01.ogg','bug_02.ogg','bug_03.ogg'],['bug_04.ogg','scream_01.ogg'],['bug_02.ogg','spit_01.ogg'],['spit_02.ogg'],['scream_02.ogg'],['bug_04.ogg'])
fam('mignon',['cute_0%d.ogg'%i for i in(1,2,3,4)],['cute_05.ogg','cute_06.ogg'],['cute_07.ogg','cute_08.ogg'],['cute_09.ogg','cute_10.ogg'],['cute_10.ogg'],['cute_05.ogg'])
fam('gelee',['burble_01.ogg','spit_01.ogg','burp_01.ogg'],['burble_02.ogg','burp_02.ogg'],['spit_02.ogg','spit_03.ogg'],['burble_01.ogg'],['burp_02.ogg'],['ooh.ogg'],r=.92)
fam('singe',[fs('monkey-1'),'grunt_05.ogg','barking_02.ogg'],[o('roar-4'),fs('monkey-1')],['grunt_01.ogg','grunt_03.ogg'],['hurt_01.ogg'],[o('roar-3')],[fs('monkey-1')],r=.85,d=1.4)
fam('taureau',['grunt_02.ogg','monster_06.ogg'],[o('cow-1')],['grunt_04.ogg','monster_07.ogg'],['hurt_03.ogg'],[o('cow-1')],[o('cow-1')],r=.8,d=1.5)
fam('oiseau',[o('seagull-1'),o('seagull-2'),o('crow-1')],[o('seagull-3'),o('seagull-4')],[o('crow-1'),o('seagull-2')],[o('seagull-5')],[o('seagull-3')],[o('seagull-4')],r=1.05,d=1.1)
fam('serpent',[o('hiss-1'),o('hiss-2')],[o('hiss-3')],[o('hiss-4'),o('hiss-2')],['monster_04.ogg'],[o('hiss-3')],[o('hiss-1')],d=1.0)
fam('canard',[fs('duck-1'),fs('duck-2'),fs('duck-3')],[fs('duck-1')],[fs('duck-2'),fs('duck-3')],[fs('chicken-1')],[fs('duck-1')],[fs('duck-3')],r=.85,d=.9)
fam('mort',['zombie_pain.ogg',o('zombie-1'),o('zombie-2')],[o('zombie-3'),o('zombie-4')],[o('zombie-5'),o('zombie-1')],['zombie_pain.ogg'],[o('zombie-4')],[o('zombie-3')],d=1.6)
# robot : cris passés dans un modulateur et un filtre en peigne
def robot(x,f=62):
    n=np.arange(len(x))/SR;m=np.sign(np.sin(2*np.pi*f*n))*.5+np.sin(2*np.pi*f*2.01*n)*.5;y=x*(.25+.75*m[:,None]);
    for d in(.0061,.0093):
        k=int(d*SR);y2=y.copy();
        for i in range(1,6):y2[k*i:]+=y[:-k*i]*(.62**i)
        y=y2
    return fin(np.repeat(np.round(y/np.abs(y).max()*22)/22,2,1),-16,k=2)[:,:1]
V['robot']={k:[robot(x,58+7*i) for i,x in enumerate(L)] for k,L in V['hC'].items()}
# assemblage
def ecrit(nom,D,ch,br):
    pad=np.zeros((int(.05*SR),ch));L=[pad];pos=len(pad);T={}
    for k,xs in D.items():
        T[k]=[]
        for x in xs:
            if x.shape[1]!=ch:x=np.repeat(x,ch,1) if ch==2 else x.mean(1,keepdims=True)
            T[k].append([round(pos/SR,4),round(len(x)/SR,4)]);L+=[x,pad];pos+=len(x)+len(pad)
    a=np.concatenate(L).astype(np.float32);subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac',str(ch),'-i','-','-c:a','libmp3lame','-b:a',br,OUT+nom+'.mp3'],input=a.tobytes(),check=True);print(nom,round(pos/SR,1),'s',os.path.getsize(OUT+nom+'.mp3')//1024,'Ko');return T
T={'bruits':ecrit('bruits',B,2,'160k'),'voix':ecrit('voix',{f+'.'+k:x for f,d in V.items() for k,x in d.items()},1,'96k')}
# ambiances : boucles raccordées de 16 s
def bou(L,niv=-27,d=16):
    n=int(d*SR);m=int(2*SR);r=np.zeros((n+m,2))
    for p,g,h in L:
        a=lit(p,2) if isinstance(p,str) else p
        if h:a=h(a)
        a=norm(a,1);k=int(.4*SR);
        while len(a)<n+m:
            q=min(k,len(a)//3);u=np.linspace(0,1,q)[:,None];a=np.concatenate([a[:-q],a[-q:]*np.sqrt(1-u)+a[:q]*np.sqrt(u),a[q:]])
        r+=a[:n+m]*g
    u=np.linspace(0,1,m)[:,None];x=r[:n].copy();x[:m]=r[:m]*np.sqrt(u)+r[n:n+m]*np.sqrt(1-u);e=np.sqrt((hp(x,60)**2).mean());return np.tanh(x*(10**(niv/20)/e))
dr=lambda f:np.repeat((sum(np.sin(2*np.pi*f*k*np.arange(18*SR)/SR+k)*g for k,g in((1,1),(1.5,.5),(2.01,.35),(3.02,.2)))*(.8+.2*np.sin(2*np.pi*np.arange(18*SR)/SR/9)))[:,None],2,1)
AM={'dojo':[(o('forest-1'),.5,None),(o('leaves-5'),.25,None),(o('wind-1'),.3,None)],'neon':[(o('rain-1'),.8,None),(fs('traffic-1'),.5,lambda a:lp(a,1200))],'jungle':[(o('forest-3'),.8,None),(o('crickets-1'),.35,None),(o('frog-1'),.12,None)],'volcan':[(o('campfire-1'),.4,lambda a:lp(a,2500)),(fm('booms-and-bass/bass-rumble-long'),.8,None),(o('wind-3'),.3,lambda a:lp(a,600))],'banquise':[(o('wind-2'),.9,None),(o('wind-4'),.4,None)],'arene':[(o('crowd-1'),.8,None),(o('wind-1'),.2,None)],'manoir':[(o('crickets-2'),.35,None),(o('wind-3'),.6,None),(fs('owl-1'),.25,None)],'port':[(o('ocean_wave-1'),.7,None),(o('seagull-3'),.10,None),(o('wind-1'),.25,None)],'orbite':[(sf('spaceEngineLow_001'),.8,lambda a:lp(a,900)),(sf('computerNoise_001'),.06,None)],'casse':[(o('wind-1'),.5,None),(fs('traffic-3'),.4,lambda a:lp(a,900)),(o('crow-1'),.06,None)],'plage':[(o('ocean_wave-2'),.9,None),(o('ocean_wave-3'),.4,None)],'labo':[(fs('generator-1'),.4,lambda a:lp(a,700)),(o('electric-1'),.10,None),(sf('computerNoise_002'),.06,None)],'village':[(o('crickets-3'),.4,None),(o('crowd-1'),.22,lambda a:lp(a,1600))],'foret':[(o('forest-5'),.8,None),(o('bird-1'),.10,None),(o('leaves-3'),.15,None)],'scene':[(o('crowd-1'),.9,None),(o('applause-1'),.3,None)],'trone':[(dr(49),.7,None),(o('wind-3'),.4,lambda a:lp(a,700))]}
t=0
for k,L in AM.items():
    x=bou(L).astype(np.float32);p=OUT+'a_'+k+'.mp3';subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','96k',p],input=x.tobytes(),check=True);t+=os.path.getsize(p)
print('ambiances',t//1024,'Ko');json.dump(T,open(OUT+'liste.json','w'),separators=(',',':'))
