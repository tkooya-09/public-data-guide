"""Pack locally generated, polished TripoSR PLY meshes for the web game.
Usage: python tools/pack-triposr-models.py PATH_TO_MESH_DIRECTORY
Requires numpy, trimesh. Input meshes use TripoSR's Z-up, +X-facing coordinates.
"""
from pathlib import Path
import sys,struct
import trimesh,numpy as np
source=Path(sys.argv[1]);target=Path(__file__).resolve().parents[1]/'village/assets/heroes';target.mkdir(exist_ok=True)
for name in ['koriyo','alkong','dalkong','trex']:
 mesh=trimesh.load(source/(name+'-polished.ply'))
 # Keep the connected character and remove isolated reconstruction specks.
 pieces=mesh.split(only_watertight=False);mesh=max(pieces,key=lambda p:len(p.vertices))
 v=mesh.vertices.copy();lo,hi=mesh.bounds;scale=(3.05 if name=='trex' else 2.8)/(hi[2]-lo[2])
 # The head center is a more stable origin than a bounding box including the tail.
 head=v[v[:,2]>lo[2]+(hi[2]-lo[2])*.62];center=np.median(head,axis=0)
 positions=np.column_stack(((v[:,1]-center[1])*scale,(v[:,2]-lo[2])*scale,(v[:,0]-center[0])*scale)).astype('<f4')
 colors=np.asarray(mesh.visual.vertex_colors[:,:3],dtype='uint8');indices=np.asarray(mesh.faces,dtype='<u2').ravel()
 assert len(v)<65536
 data=struct.pack('<4I',0x54535031,len(v),len(indices),1)+positions.tobytes()+colors.tobytes()
 if len(data)%2:data+=b'\0'
 data+=indices.tobytes();(target/(name+'.bin')).write_bytes(data)
 print(name,len(v),'vertices',len(indices)//3,'triangles',len(data),'bytes')
