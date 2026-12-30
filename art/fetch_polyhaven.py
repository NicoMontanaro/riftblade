"""Download the CC0 Poly Haven sources used by build_v61_models.mjs.
python3 art/fetch_polyhaven.py SOURCE_DIR
"""
import json,sys,urllib.request
from pathlib import Path
from PIL import Image
ASSETS={'antique_katana_01':1024,'antique_estoc':512,'kite_shield':512,'old_military_crate':512,'wooden_military_crate':512,
 'ammo_box':512,'metal_jerrycan_green':512,'Barrel_01':512,'gothic_statue':1024}
def get(url):
    return urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'asset-fetch/1.0'}),timeout=60).read()
def main():
    root=Path(sys.argv[1]).resolve();root.mkdir(parents=True,exist_ok=True)
    for name,size in ASSETS.items():
        folder=root/name
        if not (folder/(name+'.gltf')).exists():
            entry=json.loads(get('https://api.polyhaven.com/files/'+name))['gltf']['1k']['gltf']
            for rel,item in [*entry['include'].items(),(name+'.gltf',entry)]:
                target=(folder/rel).resolve()
                if folder not in target.parents:raise SystemExit('Ruta inesperada en '+name)
                target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(get(item['url']))
        for image in folder.rglob('*.jpg'):
            im=Image.open(image)
            # Colour keeps full size; surface maps are halved.
            side=size if '_diff' in image.name else size//2
            if max(im.size)>side:
                im=im.convert('RGB');im.thumbnail((side,side),Image.Resampling.LANCZOS);im.save(image,quality=86,optimize=True)
        print(name,'listo')
if __name__=='__main__':main()
