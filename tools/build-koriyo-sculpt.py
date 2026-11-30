"""Hand-authored Blender mascot; no reconstructed mesh or projected face texture.
Run: blender -b -t 4 --python tools/build-koriyo-sculpt.py
"""
import bpy, math, sys
from pathlib import Path
from mathutils import Vector
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'village/assets/koriyo-sculpt';OUT.mkdir(parents=True,exist_ok=True)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def material(name,h,rough=.42):
 c=tuple(int(h[i:i+2],16)/255 for i in (0,2,4));c=tuple(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4 for v in c)
 m=bpy.data.materials.new(name);m.diffuse_color=(*c,1);m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=rough;p.inputs['Coat Weight'].default_value=.12;p.inputs['Coat Roughness'].default_value=.32;return m
gold=material('Sunshine yellow','FFD044');orange=material('Tangerine markings','F49B24');cream=material('Warm cream','FFF1CB');white=material('Eye whites','FFFCF1',.25);brown=material('Chocolate iris','9A572B',.24);dark=material('Soft cocoa','4C2E21',.24);pink=material('Apricot cheeks','F4B18C');tongue=material('Little tongue','EE9985');highlight=material('Catchlight','FFFFFF',.12)
def empty(name,pos,parent=None):
 o=bpy.data.objects.new(name,None);bpy.context.collection.objects.link(o);o.location=pos;o.parent=parent;return o
root=empty('Koriyo',(0,0,0));body=empty('Body',(0,0,0),root);head=empty('Head',(0,0,1.94),body)
def ball(name,pos,scale,mat,parent=body):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=40,ring_count=24);o=bpy.context.object;o.name=name;o.parent=parent;o.location=pos;o.scale=scale;o.data.materials.append(mat)
 for p in o.data.polygons:p.use_smooth=True
 return o
# Soft five-lobed silhouette with a thick, round back of the head.
verts=[];faces=[];N=160;R=64
for j in range(R+1):
 phi=math.pi*j/R
 for i in range(N):
  theta=2*math.pi*i/N;r=1+.085*math.cos(5*(theta-math.pi/2));u=math.sin(phi)
  verts.append((.79*r*u*math.cos(theta),-.585*math.cos(phi),.71*r*u*math.sin(theta)))
for j in range(R):
 for i in range(N):
  a=j*N+i;b=j*N+(i+1)%N;faces.append((a,b,b+N,a+N))
mesh=bpy.data.meshes.new('Rounded star surface');mesh.from_pydata(verts,[],faces);mesh.update();o=bpy.data.objects.new('Star head',mesh);bpy.context.collection.objects.link(o);o.parent=head;mesh.materials.append(gold);mesh.materials.append(orange)
paint=mesh.color_attributes.new(name='Mascot colors',type='FLOAT_COLOR',domain='POINT')
mesh.color_attributes.active_color=paint
headmat=material('Clean head colors','FFFFFF');nodes=headmat.node_tree.nodes;attr=nodes.new('ShaderNodeVertexColor');attr.layer_name='Mascot colors';headmat.node_tree.links.new(attr.outputs['Color'],nodes.get('Principled BSDF').inputs['Base Color']);mesh.materials.clear();mesh.materials.append(headmat)
def smooth(a,b,x):
 t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)
gc=gold.diffuse_color;oc=orange.diffuse_color
for i,vertex in enumerate(mesh.vertices):
 x,y,z=vertex.co;side=smooth(.642,.665,abs(x))*(1-smooth(.42,.45,z))*smooth(.16,.19,z);mix=max(smooth(.635,.652,z),side);paint.data[i].color=tuple(gc[k]*(1-mix)+oc[k]*mix for k in range(4))
for f in mesh.polygons:f.use_smooth=True
# Small body and separate articulated limbs.
ball('Pear body',(0,0,.91),(.345,.285,.455),gold)
ball('Neck',(0,0,1.32),(.18,.17,.2),gold)
ball('Soft belly',(0,-.247,.9),(.245,.047,.29),material('Belly yellow','FFDA65'))
legs=[];arms=[]
for side in [-1,1]:
 leg=empty(('Left' if side<0 else 'Right')+' hip',(side*.19,0,.58),body);legs.append(leg)
 ball('Leg',(0,0,-.19),(.125,.135,.28),gold,leg)
 ball('Rounded foot',(0,-.075,-.465),(.17,.235,.115),gold,leg)
 arm=empty(('Left' if side<0 else 'Right')+' shoulder',(side*.285,0,1.20),body);arms.append(arm)
 part=ball('Arm',(side*.085,-.015,-.205),(.115,.12,.285),gold,arm);part.rotation_euler[1]=side*-.20
 ball('Mitten hand',(side*.13,-.04,-.43),(.14,.13,.145),gold,arm)
 ball('Thumb',(side*.06,-.14,-.41),(.065,.065,.085),gold,arm)
 # Cream side patches and restrained blush.
 cheek=ball('Cream side cheek',(side*.66,-.16,-.265),(.08,.155,.125),cream,head);cheek.rotation_euler[2]=side*-.28
 blush=ball('Blush',(side*.445,-.473,-.205),(.085,.016,.052),pink,head);blush.rotation_euler[2]=side*-.35
 eye=empty(('Left' if side<0 else 'Right')+' eye',(side*.28,-.529,-.01),head);eye.rotation_euler[2]=side*-.23
 ball('Cocoa eye rim',(0,0,0),(.166,.038,.191),brown,eye)
 ball('Eye white',(0,-.022,0),(.152,.033,.177),white,eye)
 ball('Brown iris',(-side*.009,-.050,-.011),(.115,.025,.139),brown,eye)
 ball('Pupil',(-side*.009,-.070,-.012),(.073,.016,.10),dark,eye)
 ball('Big sparkle',(-.033,-.085,.055),(.033,.008,.037),highlight,eye)
 ball('Small sparkle',(.036,-.085,-.058),(.014,.007,.016),highlight,eye)
 brow=ball('Kind eyebrow',(side*.275,-.485,.245),(.062,.016,.021),brown,head);brow.rotation_euler[1]=-side*.18
ball('Muzzle',(0,-.515,-.30),(.225,.103,.167),cream,head)
for side in [-1,1]:ball('Nostril',(side*.043,-.610,-.235),(.017,.011,.014),brown,head)
ball('Smile opening',(0,-.613,-.342),(.115,.012,.062),dark,head)
ball('Tongue',(0,-.625,-.366),(.069,.006,.023),tongue,head)
ball('Upper lip',(0,-.623,-.297),(.117,.011,.021),cream,head)
# A curved, tapering dinosaur tail, built as a continuous mesh.
points=[Vector(v) for v in [(0,.19,.77),(.08,.40,.65),(.28,.62,.59),(.49,.78,.64),(.64,.84,.81),(.67,.82,.97)]]
def cat(t):
 k=min(len(points)-2,int(t));u=t-k;p0=points[max(0,k-1)];p1=points[k];p2=points[k+1];p3=points[min(len(points)-1,k+2)]
 return .5*((2*p1)+(-p0+p2)*u+(2*p0-5*p1+4*p2-p3)*u*u+(-p0+3*p1-3*p2+p3)*u*u*u)
v=[];f=[];steps=64;sides=20
for j in range(steps+1):
 t=j/steps*(len(points)-1);p=cat(t);tangent=(cat(min(t+.005,len(points)-1))-cat(max(0,t-.005))).normalized();axis=tangent.cross(Vector((1,0,0))).normalized();axis2=tangent.cross(axis).normalized();r=.17*(1-j/steps)**.65+.008
 for i in range(sides):v.append(tuple(p+r*(math.cos(i*2*math.pi/sides)*axis+math.sin(i*2*math.pi/sides)*axis2)))
for j in range(steps):
 for i in range(sides):a=j*sides+i;b=j*sides+(i+1)%sides;f.append((a,b,b+sides,a+sides))
f+=[tuple(range(sides-1,-1,-1)),tuple(steps*sides+i for i in range(sides))]
m=bpy.data.meshes.new('Tail mesh');m.from_pydata(v,[],f);m.materials.append(gold);m.materials.append(orange);m.update();tail=bpy.data.objects.new('Curved striped tail',m);bpy.context.collection.objects.link(tail);tail.parent=body
for poly in m.polygons:poly.use_smooth=True;poly.material_index=int(.36<poly.center.y<.44 or .60<poly.center.y<.68 or poly.center.z>.90)
# Looping walk: local hip/shoulder pivots keep hands, feet and face coherent.
scene=bpy.context.scene;scene.render.fps=24;scene.frame_start=1;scene.frame_end=25
for frame in range(1,26):
 phase=(frame-1)/24*math.tau
 body.location.z=.018*(1-math.cos(phase*2));body.rotation_euler[1]=.025*math.sin(phase)
 body.keyframe_insert('location',frame=frame);body.keyframe_insert('rotation_euler',frame=frame)
 head.rotation_euler[2]=.025*math.sin(phase);head.keyframe_insert('rotation_euler',frame=frame)
 for i in range(2):
  sign=1 if i==0 else -1
  legs[i].rotation_euler[0]=sign*.32*math.sin(phase);legs[i].keyframe_insert('rotation_euler',frame=frame)
  arms[i].rotation_euler[0]=-sign*.35*math.sin(phase);arms[i].keyframe_insert('rotation_euler',frame=frame)
scene.frame_set(1)
bpy.ops.object.select_all(action='DESELECT')
for obj in bpy.data.objects:
 if obj==root or obj.parent is not None:obj.select_set(True)
bpy.context.view_layer.objects.active=root
bpy.ops.export_scene.gltf(filepath=str(OUT/'koriyo.glb'),export_format='GLB',use_selection=True,export_animations=True,export_animation_mode='SCENE',export_frame_range=True,export_force_sampling=True)
# Merge the six exported object tracks into one reusable walking clip.
import json,struct
path=OUT/'koriyo.glb';raw=path.read_bytes();length=struct.unpack_from('<I',raw,12)[0];doc=json.loads(raw[20:20+length]);animations=doc.get('animations',[])
if len(animations)>1:
 merged={'name':'Walk','channels':[],'samplers':[]}
 for animation in animations:
  offset=len(merged['samplers']);merged['samplers'].extend(animation['samplers'])
  for channel in animation['channels']:channel['sampler']+=offset;merged['channels'].append(channel)
 doc['animations']=[merged];chunk=json.dumps(doc,separators=(',',':')).encode();chunk+=b' '*((-len(chunk))%4);rest=raw[20+length:];path.write_bytes(struct.pack('<III',0x46546c67,2,20+len(chunk)+len(rest))+struct.pack('<II',len(chunk),0x4e4f534a)+chunk+rest)

# Render views of the exact exported model, with a neutral studio floor.
floor=material('Studio mint','DCECE4');bpy.ops.mesh.primitive_plane_add(size=200);bpy.context.object.data.materials.append(floor);bpy.context.object.location.z=-.008
bpy.ops.object.camera_add();cam=bpy.context.object;cam.data.type='ORTHO';cam.data.ortho_scale=3.35;scene.camera=cam
for pos,power,size in [((-3,-4,6),430,4),((4,-2,3),160,3),((1,3,5),330,3)]:
 bpy.ops.object.light_add(type='AREA',location=pos);lamp=bpy.context.object;lamp.data.energy=power;lamp.data.shape='DISK';lamp.data.size=size;lamp.rotation_euler=(Vector((0,0,1.4))-lamp.location).to_track_quat('-Z','Y').to_euler()
scene.render.engine='CYCLES';scene.cycles.samples=128;scene.cycles.use_denoising=False;scene.render.threads_mode='FIXED';scene.render.threads=4;scene.world.use_nodes=True;scene.world.node_tree.nodes.get('Background').inputs[0].default_value=(.8,.9,1,1);scene.world.node_tree.nodes.get('Background').inputs[1].default_value=.35;scene.view_settings.view_transform='Standard';scene.view_settings.exposure=-.6;scene.render.image_settings.file_format='PNG';scene.render.resolution_x=512;scene.render.resolution_y=512;scene.render.resolution_percentage=100
for name,pos in [('front',(0,-7,2.1)),('side',(7,-.01,2.1)),('back',(0,7,2.1)),('three-quarter',(3,-6,2.7))]:
 cam.location=pos;cam.rotation_euler=(Vector((0,0,1.34))-cam.location).to_track_quat('-Z','Y').to_euler();scene.render.filepath=str(OUT/(name+'.png'));bpy.ops.render.render(write_still=True)
cam.location=(3,-6,2.7);cam.rotation_euler=(Vector((0,0,1.34))-cam.location).to_track_quat('-Z','Y').to_euler();scene.render.resolution_x=384;scene.render.resolution_y=384;scene.cycles.samples=32
frames=Path('/tmp/koriyo-walk');frames.mkdir(exist_ok=True)
for frame in range(1,25):
 scene.frame_set(frame);scene.render.filepath=str(frames/f'{frame:02}.png');bpy.ops.render.render(write_still=True)
print('KORIYO SCULPT COMPLETE',flush=True)
