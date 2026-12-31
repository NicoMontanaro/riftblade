# Pasa los materiales CC0 de Poly Haven a los tres archivos que usa el juego.
# python3 materiales.py CARPETA_MATERIALES dist/extraction/city
import sys
from pathlib import Path
import numpy as np
from PIL import Image
S,O=Path(sys.argv[1]),Path(sys.argv[2])
# nombre del juego: (original, gris medio y contraste si lo tiñe el juego, o el color medio que tenía el anterior)
L={'PH_Tiles':('clay_roof_tiles_02',),'PH_Planks':('weathered_brown_planks',),'PH_Siding':('weathered_planks',),'PH_Rubble':('rustic_stone_wall',),'PH_Cobble':('cobblestone_05',(132,122,100)),'PH_Brick':('medieval_red_brick',(122,88,70)),
   'PH_Corrugated':('worn_corrugated_iron',190,.8),'PH_Stucco':('white_rough_plaster',205,.22),'PH_Oxido':('rusty_metal_sheet',200,.9),
   'PH_Pasto':('grass_path_2',(107,98,84)),'PH_Huella':('dry_mud_field_001',(127,119,106)),'PH_Barro':('brown_mud_dry',(107,95,82))}
n=0
for k,(src,*g) in L.items():
    for t,name,q in(('diff','BaseColor',84),('nor','Normal',82),('arm','ORM',78)):
        im=Image.open(S/src/f'{t}.jpg').convert('RGB')
        if t=='diff' and g and isinstance(g[0],tuple):
            a=np.asarray(im).astype(float);a*=np.array(g[0])/a.reshape(-1,3).mean(0);im=Image.fromarray(np.clip(a,0,255).astype('uint8'))
        elif t=='diff' and g:
            a=np.asarray(im.convert('L')).astype(float);a=(a-a.mean())*g[1]+g[0];im=Image.fromarray(np.clip(a,0,255).astype('uint8')).convert('RGB')
        # El suelo de tierra y el revoque no brillan: la aspereza no baja de un piso.
        if t=='arm' and k in('PH_Barro','PH_Huella','PH_Pasto','PH_Stucco','PH_Cobble'):
            a=np.asarray(im).copy();a[...,1]=(200+a[...,1]*(55/255)).astype('uint8');im=Image.fromarray(a)
        s=1024 if t!='arm' else 512;im=im.resize((s,s),Image.LANCZOS);p=O/f'{k}_{name}.jpg';im.save(p,quality=q,optimize=True,progressive=True);n+=p.stat().st_size
print(len(L),'materiales',round(n/1e6,1),'MB')
