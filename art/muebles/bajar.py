# Baja modelos y materiales CC0 de Poly Haven. python3 -I bajar_ph.py CARPETA
import json,sys,urllib.request
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
MODELS="""wine_barrel_01 Barrel_01 Barrel_02 barrel_03 barrel_stove metal_jerrycan painted_wooden_chair_01 painted_wooden_chair_02 WoodenTable_01 painted_wooden_table wooden_table_02
round_wooden_table_01 wooden_stool_01 wooden_stool_02 painted_wooden_stool Rockingchair_01 painted_wooden_cabinet painted_wooden_cabinet_02 vintage_cabinet_01 GothicCabinet_01 wooden_bookshelf_worn
painted_wooden_shelves book_encyclopedia_set_01 decorative_book_set_01 old_bed_frame painted_wooden_bench vintage_radio_transceiver Lantern_01 wooden_lantern_01 lantern_chandelier_01 old_military_crate
wooden_military_crate ammo_box wooden_crate_01 wooden_crate_02 old_tyre steel_frame_shelves_01 worn_metal_rack metal_office_desk vintage_wooden_drawer_01 drill_press_01 bench_vice_01 metal_toolbox
tool_cart treasure_chest vintage_suitcase portable_generator old_military_compressor metal_trash_can planter_pot_clay potted_plant_01 potted_plant_02 brass_pot_01 spinning_wheel_01 hanging_picture_frame_02
handsaw_wood wooden_axe rusted_spade_01 medical_box lifebuoy hanging_industrial_lamp jug_01 wicker_basket_01 wicker_basket_02 wine_bottles_01 wooden_bucket_01 wooden_bucket_02 watering_can_metal_01
painted_wooden_nightstand rusted_wheel_rim_01 small_oil_can_01 propane_tank mantel_clock_01 SchoolDesk_01 hand_truck""".split()
TEX="""clay_roof_tiles_02 white_rough_plaster medieval_red_brick old_wooden_floor_02 weathered_planks weathered_brown_planks worn_corrugated_iron corrugated_iron_02 rustic_stone_wall rustic_stone_wall_02 mossy_cobblestone cobblestone_05
grass_path_2 dirt_floor brown_mud_dry gravel_road dry_mud_field_001 damaged_plaster worn_concrete_floor concrete_wall_008 grey_plaster_03 terracotta_floor_tiles rusty_metal_sheet withered_grass""".split()
root=Path(sys.argv[1]).resolve()
def get(u):
    for n in range(4):
        try:return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'generic-asset-client/1.0'}),timeout=60).read()
        except Exception as e:err=e
    raise err
def put(folder,rel,url):
    t=(folder/rel).resolve();assert folder in t.parents,rel;t.parent.mkdir(parents=True,exist_ok=True)
    if not t.exists():t.write_bytes(get(url))
def model(n):
    f=root/'modelos'/n;e=json.loads(get('https://api.polyhaven.com/files/'+n))['gltf']['1k']['gltf']
    for r,i in e['include'].items():put(f,r,i['url'])
    put(f,n+'.gltf',e['url']);return n
def tex(n):
    f=root/'materiales'/n;d=json.loads(get('https://api.polyhaven.com/files/'+n))
    for k,o in(('Diffuse','diff'),('nor_gl','nor'),('arm','arm')):
        if k in d:put(f,o+'.jpg',d[k]['1k']['jpg']['url'])
        else:print(n,'sin',k)
    return n
with ThreadPoolExecutor(8) as p:
    for fn,l in((model,MODELS),(tex,TEX)):
        fs={x:p.submit(fn,x) for x in l}
        for x,q in fs.items():
            try:q.result()
            except Exception as e:print('ERROR',x,e)
