"""Bake the operator's casual/tactical outfits (colour + matching normal map).
Usage: python3 art/bake_outfits.py dist/extraction/field-operator.glb dist/extraction
Body-space masks come from bake_uniforms.py; hems must match HEMS in outfits.js."""
import sys
from pathlib import Path
src=(Path(__file__).parent/'bake_uniforms.py').read_text();exec(src[:src.index('def bake(')])
SLEEVE,KNEE=1.265,.535
rgb=lambda h:np.array([int(h[i:i+2],16)/255 for i in (0,2,4)])
fore=B_('foreL','foreR')&(y>1.0)|B_('armL','armR')&(y<SLEEVE)
fore&=np.abs(x)>.24
shin=B_('shinL','shinR','thighL','thighR')&(y<KNEE)&(y>.235)
S['MAT4']=16
rng=np.random.default_rng(9);mottle=blur(rng.normal(0,1,(N,N)),9);mottle/=mottle.std()
face=np.median(col[(skin>.8)&head],0);print('piel',face.round(3))
SK=(face*.80+rgb('a87a58')*.20)*(1+.035*mottle[...,None]*np.array([.6,1,1.1]))*(1+rng.normal(0,.012,(N,N)))[...,None]
def paint(out,m,c,k=1):
    a=s(m)*k;return out*(1-a)+c*a
def hem(out,limit,part):
    # Stitched edge: a dark seam and its contact shade on the skin.
    d=y-limit;return paint(out,part&(d>-.012)&(d<.010),out*.55)
def bake(name,short,bermuda):
    out=col.copy();nm=nor.copy()
    if short:
        keep=(np.clip(skin*1.4,0,1)*(head|B_('foreL','foreR')))[...,None];cloth=rgb('8d8567')*relief[...,None]
        out=paint(out,sleeve|collar,cloth);out=paint(out,vest,rgb('4a4b38')*relief[...,None]);out=out*(1-keep)+col*keep
        kd=(dark*.75)[...,None]*(1-s(sleeve));out=out*(1-kd)+col*kd
        out=paint(out,B_('foreL','foreR')&(y<=1.0),rgb('33352c')*relief[...,None]);out=paint(out,fore,SK);out=hem(out,SLEEVE,B_('armL','armR'));nm=paint(nm,fore,np.array([0,0,1.]))
    if bermuda:
        out=paint(out,leg&(y>=KNEE),rgb('75694d')*relief[...,None])
        out=paint(out,shin,SK*.97);out=hem(out,KNEE,B_('shinL','shinR','thighL','thighR'));nm=paint(nm,shin,np.array([0,0,1.]))
    save=lambda a,f,q:Image.fromarray((a.clip(0,1)*255).round().astype(np.uint8)).save(OUT/f,quality=q,optimize=True)
    save(out,f'outfit-{name}.jpg',88);save(nm*.5+.5,f'outfit-{name}-n.jpg',86)
for n,a in {'corta':(1,0),'bermuda':(0,1),'corta-bermuda':(1,1)}.items():bake(n,*a)
ib=[k['inverseBindMatrices'] for k in g['skins']][0];M=np.linalg.inv(acc(ib).reshape(-1,4,4).transpose(0,2,1));print({names[j]:M[i][:3,3].round(3).tolist() for i,j in enumerate(g['skins'][0]['joints'])})
for k in ('foreL','shinL'):
    d=np.array([names[g['skins'][0]['joints'][int(a)]] for a in dom])==k
    for a in np.arange(P[d][:,1].min(),P[d][:,1].max(),.05):
        q=P[d&(P[:,1]>=a)&(P[:,1]<a+.05)];print(k,a.round(2),len(q),q.min(0).round(3),q.max(0).round(3))
