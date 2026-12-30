from pxr import Usd,UsdGeom
from pathlib import Path
from PIL import Image
import json
assets={'box_cube_a06':('SimReady_Box',.5),'decor_book_taiwanese_c05':('SimReady_Book',.65),'fixture_counterTop_laminatedBrown_a02':('SimReady_Counter',.2)}
for name,(key,ratio) in assets.items():
 root=Path(name)/'simready_usd';stage=Usd.Stage.Open(str(root/'payloads/geometries.usd'));m=next(UsdGeom.Mesh(p) for p in stage.Traverse() if p.IsA(UsdGeom.Mesh));pv=UsdGeom.PrimvarsAPI(m.GetPrim()).GetPrimvar('st')
 points=[list(p) for p in m.GetPointsAttr().Get()];counts=list(m.GetFaceVertexCountsAttr().Get());idx=list(m.GetFaceVertexIndicesAttr().Get());uv=[list(p) for p in pv.Get()];uvi=list(pv.GetIndices() or range(len(uv)));mi=[0]*len(counts)
 if name=='box_cube_a06':
  for pr in stage.Traverse():
   if pr.IsA(UsdGeom.Subset):
    for i in UsdGeom.Subset(pr).GetIndicesAttr().Get():mi[i]=0 if 'box_cube' in pr.GetName() else 1
  materials=[['T_CubeBox_A01_Tile_Albedo.png','T_CubeBox_A01_Tile_Normal.png'],['T_CubeBox_A01_Trim_Albedo.png','T_CubeBox_A01_Trim_Normal.png']]
 else: materials=[[next((root/'Textures').glob('*_alb.png')).name,next((root/'Textures').glob('*_nor.png')).name]]
 paths=[]
 for k,pair in enumerate(materials):
  arr=[]
  for i,file in enumerate(pair):
   im=Image.open(root/'Textures'/file).convert('RGB');im.thumbnail((512,512),Image.Resampling.LANCZOS);dest=str(Path.cwd()/f'{key}_{k}_{i}.jpg');im.save(dest,quality=83);arr.append(dest)
  paths.append(arr)
 json.dump(dict(key=key,ratio=ratio,points=points,counts=counts,idx=idx,uv=uv,uvi=uvi,mi=mi,materials=paths),open(key+'.json','w'))
