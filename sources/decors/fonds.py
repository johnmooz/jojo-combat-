import cv2,numpy as np,sys,gzip,json
sys.path.insert(0,'/tmp/ph')
from agrandit import x4
from PIL import Image
D='/home/claude/jojo-combat-/jeu/decor/f/'
# arène : scène, cap (degrés), luminosité visée
A={'dojo':('autumn_forest_01',205,.30),'neon':('shanghai_bund',212,.07),'jungle':('rainforest_trail',195,.22),'foret':('misty_pines',190,.34),'arene':('bellapais_abbey_ruins',120,.34),'manoir':('pond_bridge_night',60,.035),'port':('small_harbour_sunset',215,.26),'casse':('factory_yard',112,.30),'plage':('umhlanga_sunrise',222,.24),'labo':('industrial_pipe_and_valve_01',190,.13),'village':('cobblestone_street_night',242,.09),'volcan':('the_sky_is_on_fire',225,.12)}
for k in (sys.argv[1:] or A):
    n,cap,lum=A[k];h=cv2.imread(f'/tmp/ph/hdr/{n}.hdr',-1)[...,::-1].astype(np.float32);H,W,_=h.shape
    h=np.roll(h,W//2-int(cap/360*W),1) # cap au centre
    # exposition : médiane de la bande visible
    b=h[int(H*.36):int(H*.60),W//4:3*W//4].mean(2);h*=lum/np.exp(np.log(b+1e-4).mean())
    # environnement 256x128 en demi-flottants, soleil borné
    e=cv2.resize(h,(256,128),interpolation=cv2.INTER_AREA);e=np.minimum(e,60);r=np.ones((128,256,4),np.float16);r[...,:3]=e;open(D+k+'.env','wb').write(gzip.compress(r.tobytes(),9,mtime=0))
    l=(h/(1+h)).clip(0,1)**(1/2.2)
    im=lambda a,p,q:Image.fromarray((a.clip(0,1)*255+.5).astype(np.uint8)).save(p,quality=q,method=6)
    im(cv2.resize(l,(1024,512),interpolation=cv2.INTER_AREA),D+k+'_b.webp',72)
    x0,x1=W//2-W*75//360,W//2+W*75//360;y0,y1=H*50//180,H*140//180
    a=x4(l[y0:y1,x0:x1],p=214);a=cv2.resize(a,(3072,1840),interpolation=cv2.INTER_AREA);im(a,D+k+'_a.webp',78);cv2.imwrite(f'/tmp/ph/f_{k}.jpg',(cv2.resize(a,(1200,720))[...,::-1]*255).astype(np.uint8))
    import os;print(k,[os.path.getsize(D+k+s)//1024 for s in('_a.webp','_b.webp','.env')],flush=True)
