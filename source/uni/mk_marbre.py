# Fabrique les textures de marbre (marbre.js) : bruit fractal calculé, sans aucune photo. python3 mk_marbre.py
import io,base64,os
import numpy as np, sys
from scipy.ndimage import gaussian_filter, map_coordinates, zoom
from PIL import Image
W,H=1000,1414
def noise(rng,w,h,cw,ch):   # bruit lisse, cellules cw x ch
    g=rng.standard_normal((int(h/ch)+5,int(w/cw)+5)); y,x=np.mgrid[0:h,0:w]
    return map_coordinates(g,[y/ch+1.5,x/cw+1.5],order=3,mode='reflect')
class F:   # champ de bruit lu à des coordonnées quelconques
    def __init__(s,rng,n=64): s.g=rng.standard_normal((n,n))
    def __call__(s,u,v): n=s.g.shape[0]; return map_coordinates(s.g,[(v%n),(u%n)],order=3,mode='grid-wrap')
def fbm(rng,u,v,o=5,g=.5,l=2.03):
    r=0; a=1; t=0
    for i in range(o): r=r+a*F(rng)(u*l**i+i*7.3,v*l**i+i*3.1); t+=a*a; a*=g
    return r/np.sqrt(t)
def make(seed,ang=-52):
    rng=np.random.default_rng(seed); y,x=np.mgrid[0:H,0:W].astype(float); x/=W; y/=W
    t=np.deg2rad(ang); u=x*np.cos(t)+y*np.sin(t); v=-x*np.sin(t)+y*np.cos(t)   # u le long des veines
    wx=fbm(rng,u*1.6,v*2.6,5,.55); w2=fbm(rng,u*5,v*8,4,.6)
    V=v+.075*wx+.016*w2; U=u+.05*fbm(rng,u*2,v*2,3)
    # nuages : bandes larges et douces
    b=fbm(rng,U*.6,V*3.6,3,.5); cl=np.clip((b+.05)/1.7,0,1)**1.1
    tex=fbm(rng,U*4,V*13,5,.62); cl=cl*(.72+.28*np.clip(tex*.5+.5,0,1.3))
    # veines principales : lignes de crête, cassées et d'épaisseur variable
    def ridge(fu,fv,o,w,g=.5): n=fbm(rng,U*fu,V*fv,o,g); return np.exp(-(np.abs(n)/w)**1.05)
    m=np.clip(fbm(rng,U*2.2,V*4,3)*.6+.35,0,1); near=gaussian_filter(np.clip(b*.55+.35,0,1),14)
    r1=ridge(.42,3.4,6,.06,.55)*np.clip(fbm(rng,U*5,V*9,3)*.7+.45,0,1)*near
    r2=ridge(.9,7.5,6,.055,.57)*m*near*np.clip(fbm(rng,U*9,V*14,3)*.8+.25,0,1)
    r3=ridge(1.9,18,5,.07,.6)*np.clip(near-.35,0,1)*1.5*np.clip(fbm(rng,U*14,V*24,2)*.9+.05,0,1)
    halo=gaussian_filter(r1,9)*1.7+gaussian_filter(r2,5)*.8
    ve=np.clip(r1*.95+r2*.75+r3*.55,0,1)
    cl=np.clip(cl*.8+halo*.55,0,1)
    # paillettes d'accent (or) sur quelques veines
    ac=np.clip(r1*0,0,1)
    n=fbm(rng,U*.5,V*3+4,6,.55); ac=np.exp(-(np.abs(n)/.017)**1.1)*np.clip(fbm(rng,U*3,V*5,3)*1.2-.05,0,1)
    ac=np.clip(ac+gaussian_filter(ac,1.2)*.5,0,1)
    return cl,ve,ac
if __name__=='__main__':
    o=[]
    for s in (27,14,12):   # pages de recettes, couverture et catégories, pages de recettes
        im=Image.fromarray(np.stack([np.clip(c,0,1)*255 for c in make(s)],-1).astype('uint8')).resize((900,1273),3); b=io.BytesIO(); im.save(b,'JPEG',quality=68,subsampling=0,optimize=True); o.append(base64.b64encode(b.getvalue()).decode())
    open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'marbre.js'),'w').write("// Textures de marbre du style « Marbre », calculées (bruit fractal, faites pour cette appli, sans photo).\n// Rouge : nuages, vert : veines, bleu : filets d'or. Les couleurs sont posées par bookmarbre.js.\nvar MB_MAP="+repr(o)+";\n")
