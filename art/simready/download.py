import concurrent.futures,subprocess,json,os
names=['box_cube_a06','decor_book_taiwanese_c05','fixture_counterTop_laminatedBrown_a02']; files=[]
for n in names:
 for x in json.load(open(n+'.json')):
  p=x['path'];q=p.lower()
  if x['type']=='file' and (q.endswith('/.metadata/license.txt') or '/payloads/' in q and q.endswith(('geometries.usd','materials.usda','instances.usda','base.usda')) or '/textures/' in q and ('_alb.' in q or '_albedo.' in q or '_nor.' in q or '_normal.' in q)):files.append(p)
def dl(p):
 os.makedirs(os.path.dirname(p),exist_ok=True);r=subprocess.run(['curl','-fsSL','--max-time','110','https://huggingface.co/datasets/nvidia/simready-assets/resolve/main/'+p,'-o',p]);print(r.returncode,p,flush=True)
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as e:list(e.map(dl,files))
