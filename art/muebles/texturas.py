# Achica las texturas: color, relieve y superficie de cada mueble.
# python3 texturas.py CARPETA_MODELOS texturas.json SALIDA
import json,sys
from pathlib import Path
from PIL import Image
src,js,out=Path(sys.argv[1]),json.load(open(sys.argv[2])),Path(sys.argv[3]);out.mkdir(parents=True,exist_ok=True)
big={'painted_wooden_cabinet_02','vintage_cabinet_01','GothicCabinet_01','wooden_military_crate','old_military_crate','wooden_crate_01','wooden_crate_02','wine_barrel_01','Barrel_01','barrel_03','treasure_chest','metal_office_desk','vintage_wooden_drawer_01','painted_wooden_cabinet','old_military_compressor','painted_wooden_bench','wooden_table_02','painted_wooden_table'};n=0
for key,(c,nm,r) in js.items():
    name=key.rsplit('.',1)[0];B=name in big
    for t,f,s,q in(('c',c,1024 if B else 512,82),('n',nm,512,80),('r',r,512 if B else 256,78)):
        if not f:print(key,'sin',t);continue
        im=Image.open(src/name/f).convert('RGB');im.thumbnail((s,s),Image.LANCZOS);p=out/f'{key}_{t}.webp';im.save(p,quality=q,method=6);n+=p.stat().st_size
print(len(js),'materiales',round(n/1e6,1),'MB')
