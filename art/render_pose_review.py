"""Rasterize exported game geometry without a GPU. Diagnostic, untextured view.
python art/render_pose_review.py /tmp/before.json /tmp/after.json art/reviews/crouch-v58.png
"""
import json,sys,gzip,base64,io
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw,ImageFont

W,H=380,440
try:
    font=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf',16)
except OSError:
    font=ImageFont.load_default()

def render(panel):
    bg=np.empty((H,W,3),dtype=np.uint8);bg[:]=[211,220,218]
    depth=np.full((H,W),-np.inf)
    # Side/three-quarter view, same camera and scale for every pose.
    angle=panel.get('view',.95);c,s=np.cos(angle),np.sin(angle)
    right=np.array([c,0,s]);up=np.array([0,1,0]);view=np.cross(right,up)
    for mesh in panel['meshes']:
        vertices=np.asarray(mesh['vertices']);points=np.column_stack([W*.47+np.sum(vertices*right,axis=1)*190,H-25-np.sum(vertices*up,axis=1)*190,np.sum(vertices*view,axis=1)])
        colors=np.asarray(mesh['colors']) if mesh.get('colors') else None
        texture=np.asarray(Image.open(io.BytesIO(base64.b64decode(mesh['texture']))).convert('RGB')) if mesh.get('texture') else None
        uvs=np.asarray(mesh['uv']).reshape(-1,2) if texture is not None else None
        normals=np.asarray(mesh['normals']) if mesh.get('normals') else None
        for ids in np.asarray(mesh['triangles']).reshape(-1,3):
            tri=points[ids];a,b,d=tri
            normal=np.cross(vertices[ids[1]]-vertices[ids[0]],vertices[ids[2]]-vertices[ids[0]])
            normal/=max(1e-10,np.linalg.norm(normal))
            light=.62+.38*abs(normal@np.array([.3,.8,-.5]))
            color=np.asarray(mesh['color'])*255*light
            vertex_colors=colors[ids] if colors is not None else None
            x0=max(0,int(np.floor(tri[:,0].min())));x1=min(W-1,int(np.ceil(tri[:,0].max())))
            y0=max(0,int(np.floor(tri[:,1].min())));y1=min(H-1,int(np.ceil(tri[:,1].max())))
            if x0>x1 or y0>y1:continue
            den=(b[1]-d[1])*(a[0]-d[0])+(d[0]-b[0])*(a[1]-d[1])
            if abs(den)<1e-9:continue
            yy,xx=np.mgrid[y0:y1+1,x0:x1+1];xx=xx+.5;yy=yy+.5
            u=((b[1]-d[1])*(xx-d[0])+(d[0]-b[0])*(yy-d[1]))/den
            v=((d[1]-a[1])*(xx-d[0])+(a[0]-d[0])*(yy-d[1]))/den
            t=1-u-v;z=u*a[2]+v*b[2]+t*d[2]
            target=depth[y0:y1+1,x0:x1+1];mask=(u>=0)&(v>=0)&(t>=0)&(z>target)
            target[mask]=z[mask]
            if normals is not None:
                ns=u[...,None]*normals[ids[0]]+v[...,None]*normals[ids[1]]+t[...,None]*normals[ids[2]]
                ns/=np.maximum(1e-8,np.linalg.norm(ns,axis=-1))[...,None]
                shade=.42+.58*np.abs(np.sum(ns*np.array([.3,.8,-.5]),axis=-1))
            else:shade=np.full_like(u,light)
            if texture is not None:
                uv=u[...,None]*uvs[ids[0]]+v[...,None]*uvs[ids[1]]+t[...,None]*uvs[ids[2]]
                xx=np.clip((uv[...,0]*texture.shape[1]).astype(int),0,texture.shape[1]-1)
                yy=np.clip((uv[...,1]*texture.shape[0]).astype(int),0,texture.shape[0]-1)
                color=texture[yy,xx]*np.asarray(mesh['color'])*shade[...,None]
            elif vertex_colors is not None:color=(u[...,None]*vertex_colors[0]+v[...,None]*vertex_colors[1]+t[...,None]*vertex_colors[2])*255*shade[...,None]
            else:color=np.asarray(mesh['color'])*255*shade[...,None]
            color=np.clip(color,0,255).astype(np.uint8)
            bg[y0:y1+1,x0:x1+1][mask]=color[mask]
    im=Image.fromarray(bg);draw=ImageDraw.Draw(im)
    draw.line((15,H-24,W-15,H-24),fill=(95,119,123));draw.text((14,12),panel['label'],font=font,fill=(31,51,57))
    return im

def load(path):
    p=Path(path)
    return json.loads(gzip.decompress(p.read_bytes()) if p.suffix=='.gz' else p.read_bytes())
before=load(sys.argv[1]);after=load(sys.argv[2])
sheet=Image.new('RGB',(W*4,H*2+80),(14,26,32));draw=ImageDraw.Draw(sheet)
draw.text((16,10),'RIFTBLADE / Geometría, normales y texturas difusas — Revisión CPU, sin iluminación PBR del juego',font=font,fill=(225,236,233))
for row,(name,panels) in enumerate([(sys.argv[5] if len(sys.argv)>5 else 'ANTES',before),(sys.argv[4] if len(sys.argv)>4 else 'DESPUÉS',after)]):
    for col,panel in enumerate(panels):sheet.paste(render(panel),(W*col,55+H*row))
    draw.text((W*4-150,38+H*row),name,font=font,fill=(101,217,190))
path=Path(sys.argv[3]);path.parent.mkdir(parents=True,exist_ok=True);sheet.save(path)
