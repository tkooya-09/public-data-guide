"""Build the full toy-style cast in Blender; authored surfaces and articulated nodes."""
import bpy,math,json,sys
from pathlib import Path
from mathutils import Vector
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT/'village/assets/sculpt';OUT.mkdir(exist_ok=True,parents=True)
COLORS=['A99A92','AD815F','F2AB43','FFF4EB','79B38C','99BD72','AC7856','F3E8D7','AA7953','FFF8E5','D7A461','F0A9B4']
SPECIES=['mouse','bull','tiger','rabbit','dragon','snake','horse','sheep','monkey','rooster','dog','pig']
PIRATES=['squirrel','fox','wolf','lion','bear','bird']
def mat(name,h,rough=.46):
 if name in materials:return materials[name]
 c=[int(h[i:i+2],16)/255 for i in (0,2,4)];c=[v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4 for v in c]
 m=bpy.data.materials.new(name);m.diffuse_color=(*c,1);m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=rough;p.inputs['Coat Weight'].default_value=.09;materials[name]=m;return m
def group(name,pos=(0,0,0),parent=None):
 o=bpy.data.objects.new(name,None);bpy.context.collection.objects.link(o);o.parent=parent;o.location=pos;return o
def ball(name,pos,size,m,parent):
 key=m.name
 if key not in spheres:
  bpy.ops.mesh.primitive_uv_sphere_add(segments=28,ring_count=18);temp=bpy.context.object;mesh=temp.data;mesh.materials.append(m)
  for p in mesh.polygons:p.use_smooth=True
  spheres[key]=mesh;bpy.data.objects.remove(temp,do_unlink=True)
 o=bpy.data.objects.new(name,spheres[key]);bpy.context.collection.objects.link(o);o.parent=parent;o.location=pos;o.scale=size;return o
def tube(name,pts,r,m,parent):
 c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';c.resolution_u=12;c.bevel_depth=r;c.bevel_resolution=3;s=c.splines.new('BEZIER');s.bezier_points.add(len(pts)-1)
 for b,p in zip(s.bezier_points,pts):b.co=p;b.handle_left_type='AUTO';b.handle_right_type='AUTO'
 o=bpy.data.objects.new(name,c);bpy.context.collection.objects.link(o);o.parent=parent;c.materials.append(m);c.use_fill_caps=True;ball(name+' rounded end',pts[-1],(r,r,r),m,parent);return o
def cone(name,pos,r,depth,m,parent,tip=0):
 bpy.ops.mesh.primitive_cone_add(vertices=32,radius1=r,radius2=tip,depth=depth);o=bpy.context.object;o.name=name;o.parent=parent;o.location=pos;o.data.materials.append(m);bevel=o.modifiers.new('Soft edges','BEVEL');bevel.width=.035;bevel.segments=3
 for p in o.data.polygons:p.use_smooth=True
 return o
def ring(name,pos,major,minor,m,parent,rot=(math.pi/2,0,0)):
 bpy.ops.mesh.primitive_torus_add(major_radius=major,minor_radius=minor,major_segments=32,minor_segments=10);o=bpy.context.object;o.name=name;o.parent=parent;o.location=pos;o.rotation_euler=rot;o.data.materials.append(m)
 for p in o.data.polygons:p.use_smooth=True
 return o
def heart(pos,size,m,parent):
 # Filled, beveled heart outline built from a curve.
 pts=[(0,0,-.8),(-.7,0,-.05),(-.8,0,.5),(-.4,0,.72),(0,0,.4),(.4,0,.72),(.8,0,.5),(.7,0,-.05)]
 c=bpy.data.curves.new('Heart','CURVE');c.dimensions='2D';c.fill_mode='BOTH';c.extrude=.025;c.bevel_depth=.035;c.bevel_resolution=3;s=c.splines.new('BEZIER');s.bezier_points.add(len(pts)-1);s.use_cyclic_u=True
 for b,p in zip(s.bezier_points,pts):b.co=(p[0],p[2],0);b.handle_left_type='AUTO';b.handle_right_type='AUTO'
 o=bpy.data.objects.new('Heart applique',c);bpy.context.collection.objects.link(o);o.parent=parent;o.location=pos;o.rotation_euler=(math.pi/2,0,0);o.scale=(size,)*3;c.materials.append(m)
def clear():
 bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
 global materials,spheres;materials={};spheres={}
def build_animal(species,kind,index):
 clear();root=group('Cast');body=group('Body',parent=root);head=group('Head',(0,0,1.36),body)
 bad=kind!='guardian';color=COLORS[index] if not bad else {'squirrel':'B78352','fox':'E69245','wolf':'8C9DB6','lion':'E8AE4B','bear':'97705A','bird':'74BACF','mouse':'A79992','mole':'8D6355'}[species]
 skin=mat('Skin',color);cream=mat('Cream','FFF0D6');dark=mat('Cocoa','513629',.28);iris=mat('Iris','92582F',.25);white=mat('White','FFFDF5',.26);blush=mat('Blush','EFA79C');navy=mat('Navy','303B58');gold=mat('Gold','F3C351');wood=mat('Wood','A67C4F');pink=mat('Pink','D9939F')
 tank=species in ['bull','pig'];bw=.38 if tank else .30
 ball('Body surface',(0,0,.65),(bw,.27,.38),skin,body);ball('Belly',(0,-.24,.63),(bw*.72,.055,.26),cream,body)
 ball('Round head',(0,0,0),(.54,.43,.47),skin,head)
 if species=='monkey':ball('Face patch',(0,-.31,-.01),(.405,.14,.355),cream,head)
 arms=[]
 for side in [-1,1]:
  leg=group(('Left' if side<0 else 'Right')+' hip',(side*.17,0,.39),body)
  ball('Leg',(0,0,-.12),(.115,.12,.20),skin,leg);ball('Foot',(0,-.065,-.30),(.145,.19,.10),skin if species not in ['bull','horse','sheep'] else dark,leg)
  arm=group(('Left' if side<0 else 'Right')+' shoulder',(side*(bw-.015),0,.89),body);arms.append(arm)
  arm.rotation_euler[1]=side*-.12;ball('Arm',(side*.055,0,-.15),(.10,.11,.22),skin,arm);ball('Hand',(side*.08,-.04,-.31),(.12,.115,.12),skin,arm)
 # Ears/antlers and species silhouette.
 for side in [-1,1]:
  if species in ['mouse','monkey','squirrel','bear','lion','tiger']:
   radius=.24 if species=='mouse' else .16
   ball('Ear',(side*.43,0,.37),(radius,.115,radius),skin,head);ball('Inner ear',(side*.43,-.10,.37),(radius*.66,.025,radius*.67),pink,head)
  elif species=='rabbit':
   ear=ball('Long ear',(side*.23,.03,.60),(.12,.115,.39),skin,head);ear.rotation_euler[1]=side*.14;inner=ball('Inner ear',(side*.23,-.075,.62),(.065,.02,.28),pink,head);inner.rotation_euler[1]=side*.14
  elif species in ['fox','wolf','horse','pig']:
   ear=cone('Pointed ear',(side*.36,.01,.48),.155,.34,skin,head);ear.rotation_euler[1]=side*.22
   ball('Inner ear',(side*.36,-.10,.49),(.075,.025,.10),pink,head)
  elif species=='dog':
   ear=ball('Floppy ear',(side*.46,0,.19),(.15,.14,.29),mat('Ear brown','A67844'),head);ear.rotation_euler[1]=side*.15
  elif species in ['bull','dragon','sheep']:
   ball('Side ear',(side*.49,.02,.20),(.20,.09,.105),skin,head)
   if species=='sheep':ring('Curled horn',(side*.48,.02,.28),.12,.06,wood,head)
   else:tube('Rounded horn',[(side*.30,.04,.35),(side*.39,.04,.53),(side*.34,.04,.64)],.06,cream,head)
 # Face: shallow eye layers, ivory muzzle, smiles.
 if bad:
  for side in [-1,1]:ball('Mask',(side*.21,-.385,.015),(.245,.07,.145),mat('Mask black','292D31'),head)
 for side in [-1,1]:
  eye=group(('Left' if side<0 else 'Right')+' eye',(side*.205,-.401,.035),head);eye.rotation_euler[2]=-side*.19
  ball('Eye rim',(0,0,0),(.123,.028,.145),iris,eye);ball('Eye white',(0,-.018,0),(.112,.025,.134),white,eye);ball('Iris',(-side*.006,-.040,-.008),(.084,.020,.108),iris,eye);ball('Pupil',(-side*.006,-.055,-.01),(.052,.012,.075),dark,eye);ball('Eye sparkle',(-.025,-.067,.037),(.025,.006,.029),white,eye)
  ball('Rosy cheek',(side*.35,-.346,-.18),(.065,.018,.036),blush,head)
  brow=ball('Brow',(side*.21,-.36,.235),(.062,.018,.020),dark,head);brow.rotation_euler[1]=side*(.20 if bad else -.12)
 bird=species in ['rooster','bird']
 if bird:
  ball('Beak',(0,-.43,-.16),(.12,.14,.065),gold,head)
  for side in [-1,1]:ball('Wing',(side*.36,.04,.7),(.19,.25,.12),skin,body)
 else:
  muzzle=.27 if species in ['bull','pig','horse'] else .21
  ball('Muzzle',(0,-.37,-.22),(muzzle,.13,.145),pink if species=='pig' else cream,head)
  if species in ['bull','pig','horse']:
   for side in [-1,1]:ball('Nostril',(side*.075,-.495,-.19),(.024,.014,.026),dark,head)
  else:ball('Nose',(0,-.50,-.155),(.045,.025,.029),dark,head)
  tube('Smile',[(-.10,-.492,-.25),(-.05,-.509,-.285),(0,-.512,-.27),(.05,-.509,-.285),(.10,-.492,-.25)],.011,dark,head)
 if species in ['mouse','squirrel']:ball('Little tooth',(0,-.516,-.31),(.035,.015,.04),white,head)
 if species=='bull':ring('Nose ring',(0,-.51,-.28),.065,.015,gold,head)
 if species in ['tiger','lion']:
  if species=='lion':
   for i in range(14):
    a=i*math.tau/14;ball('Mane',(math.cos(a)*.48,.10,math.sin(a)*.44),(.20,.19,.20),mat('Mane','AE743E'),head)
  else:
   for side in [-1,1]:
    for j in range(3):stripe=ball('Tiger stripe',(side*(.40-j*.016),-.29,.22-j*.13),(.095,.025,.021),dark,head);stripe.rotation_euler[1]=side*.35
   for j in range(3):ball('Forehead stripe',((j-1)*.11,-.235,.37),(.024,.026,.075),dark,head)
 if species=='sheep':
  for i in range(11):a=i*math.tau/11;ball('Head wool',(math.cos(a)*.40,.06,.10+math.sin(a)*.34),(.16,.17,.16),white,head)
  for i in range(10):a=i*math.tau/10;ball('Body wool',(math.cos(a)*.25,-.09,.64+math.sin(a)*.25),(.16,.19,.15),white,body)
 if species=='horse':
  for i in range(4):ball('Mane',(0,.12,1.75-i*.17),(.16,.20,.13),dark,body)
  tube('Horse tail',[(0,.20,.68),(.07,.43,.54),(.10,.46,.28)],.07,dark,body)
 if species in ['rabbit','bear']:ball('Pom tail',(0,.29,.52),(.15,.15,.15),skin,body)
 if species in ['fox','wolf','squirrel']:
  tail=ball('Bushy tail',(.27,.36,.71),(.26,.26,.43),skin,body);tail.rotation_euler[1]=-.30
  ball('Tail tip',(.39,.37,1.0),(.18,.21,.17),cream if species!='squirrel' else dark,body)
 if species in ['mouse','monkey','tiger','lion','dog']:
  tube('Curved tail',[(0,.20,.55),(.25,.42,.40),(.46,.44,.57),(.43,.44,.77)],.028 if species=='mouse' else .055,skin,body)
  if species=='lion':ball('Tail tuft',(.43,.44,.77),(.09,.09,.12),mat('Mane','AE743E'),body)
 if species=='pig':ring('Curly tail',(0,.30,.55),.085,.026,skin,body,rot=(math.pi/2,0,0))
 if species=='dragon':
  for side in [-1,1]:tube('Whisker',[(side*.13,-.48,-.22),(side*.34,-.49,-.31),(side*.46,-.42,-.22)],.018,cream,head)
  tube('Dragon tail',[(0,.18,.50),(.25,.44,.32),(.50,.53,.44),(.57,.54,.66)],.10,skin,body)
  for i in range(5):cone('Dorsal crest',(0,.32,1.73-i*.22),.08,.17,gold,body)
 if species=='snake':
  for limb in [o for o in bpy.data.objects if o.parent==body and ('hip' in o.name or 'shoulder' in o.name)]:
   for child in list(limb.children):bpy.data.objects.remove(child,do_unlink=True)
   bpy.data.objects.remove(limb,do_unlink=True)
  arms=[]
  for j in range(3):ring('Snake coil',(0,0,.12+j*.12),.26-j*.025,.105,skin,body,rot=(0,0,0))
  ball('Tongue',(0,-.51,-.31),(.025,.02,.065),blush,head)
 if species=='rooster':
  red=mat('Comb red','DF6C5C')
  for i in range(3):ball('Comb',((i-1)*.085,0,.49),(.075,.10,.14),red,head)
  ball('Wattle',(0,-.38,-.29),(.06,.035,.08),red,head)
 if species=='dog':tube('Red bandana',[(-.24,-.13,.96),(0,-.29,.89),(.24,-.13,.96)],.05,mat('Scarf','C96256'),body)
 if bad:
  shirt=ball('Striped shirt',(0,0,.72),(bw+.012,.28,.25),navy,body)
  for z in [.57,.73,.89]:ball('Shirt stripe',(0,-.003,z),(bw+.015,.283,.027),white,body)
  ball('Loot bag',(.19,.29,.75),(.20,.18,.28),wood,body);tube('Bag strap',[(-.27,-.19,.94),(0,-.31,.73),(.26,-.23,.52)],.035,wood,body)
  if species!='mole':
   ball('Pirate cap',(0,.02,.43),(.36,.30,.17),navy,head)
   if kind=='bandit':
    for z in [.45,.53]:ring('Cap stripe',(0,.02,z),.30 if z==.45 else .24,.015,white,head,rot=(0,0,0))
  else:
   for i in range(3):quiff=ball('Hair tuft',((i-1)*.07,0,.48),(.055,.08,.16),dark,head);quiff.rotation_euler[1]=-.4
  if species=='bird':tube('Bandana tails',[(.3,.13,.42),(.47,.20,.39),(.53,.20,.49)],.045,navy,head)
 elif species not in ['bull','pig']:
  weapon=group('Weapon',(.06,-.08,-.20),arms[1] if arms else body)
  if not arms:weapon.location=(.40,-.03,.65)
  if species=='mouse':
   tube('Cheese slingshot',[(0,0,-.15),(0,0,.14),(-.13,0,.30)],.032,wood,weapon);tube('Fork',[(0,0,.14),(.13,0,.30)],.032,wood,weapon);tube('Elastic',[(-.13,0,.30),(0,-.04,.22),(.13,0,.30)],.012,dark,weapon);ball('Cheese',(0,-.045,.22),(.07,.05,.06),gold,weapon)
  elif species=='rabbit':
   tube('Carrot bow',[(0,0,-.26),(.16,0,0),(0,0,.32)],.038,mat('Carrot orange','EF953F'),weapon);tube('Bow string',[(0,0,-.26),(0,0,.32)],.009,cream,weapon);cone('Carrot arrow',(.03,-.03,.13),.07,.30,mat('Carrot orange','EF953F'),weapon);ball('Carrot leaves',(.03,-.03,.33),(.06,.03,.09),mat('Leaf','77A767'),weapon)
  elif species=='tiger':ball('Tiger glove',(0,-.04,-.03),(.18,.16,.17),gold,weapon)
  elif species=='dragon':
   tube('Cloud staff',[(0,0,-.30),(.28,0,.50)],.032,wood,weapon)
   for i in range(3):ball('Cloud',(.28+(i-1)*.09,0,.52+(.04 if i==1 else 0)),(.095,.07,.08),white,weapon)
  elif species=='snake':tube('Vine whip',[(0,0,-.22),(.06,0,.24),(.20,0,.40),(.29,0,.26),(.23,0,.16)],.027,mat('Vine','4C8E57'),weapon)
  elif species=='horse':tube('Wind lance',[(0,0,-.28),(0,0,.62)],.028,wood,weapon);cone('Lance tip',(0,0,.72),.08,.23,mat('Silver','BAD8DC'),weapon)
  elif species=='sheep':ball('Bell',(0,0,.23),(.12,.10,.15),gold,weapon);tube('Bell handle',[(0,0,-.1),(0,0,.17)],.03,wood,weapon)
  elif species=='monkey':tube('Banana boomerang',[(-.13,0,.02),(0,0,.24),(.20,0,.04)],.06,gold,weapon)
  elif species=='rooster':horn=cone('Sun horn',(0,-.06,.11),.14,.30,gold,weapon,tip=.035);horn.rotation_euler[0]=math.pi/2
  elif species=='dog':ball('Star shield',(0,-.08,.04),(.23,.065,.28),gold,weapon);ball('Shield emblem',(0,-.146,.05),(.07,.012,.10),cream,weapon)
 return root

def build_hero(name):
 # Reuse the approved Koriyo proportions, surfaces and facial construction.
 source=(ROOT/'tools/build-koriyo-sculpt.py').read_text().split('# Looping walk:')[0]
 source=source.replace("ROOT=Path(__file__).resolve().parents[1]","ROOT=Path(__file__).resolve().parents[1]")
 scope={'__file__':str(ROOT/'tools/build-koriyo-sculpt.py')};exec(source,scope)
 root,body,head=scope['root'],scope['body'],scope['head'];root.name=name
 skin=scope['gold'];accent=scope['orange'];cream=scope['cream'];ball0=scope['ball'];make=scope['material']
 def recolor(m,h):
  temp=make('Palette '+h,h);m.diffuse_color=temp.diffuse_color;m.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=temp.diffuse_color
 if name=='alkong':
  recolor(skin,'EFA4B3');recolor(accent,'E583A0');recolor(bpy.data.objects['Soft belly'].data.materials[0],'FFF0DA')
  headmesh=bpy.data.objects['Star head'].data
  for c in headmesh.color_attributes.active_color.data:c.color=skin.diffuse_color
  dress=cone('Bell dress',(0,0,.82),.49,.50,cream,body,tip=.26)
  ring('Gold hem',(0,0,.57),.47,.022,make('Dress trim','BF995D'),body,rot=(0,0,0))
  for pos,size in [((.18,-.40,.76),.14),((-.19,-.43,.63),.10),((-.08,-.31,.94),.065)]:heart(pos,size,accent,body)
 elif name=='dalkong':
  old=bpy.data.objects.get('Star head');bpy.data.objects.remove(old,do_unlink=True);ball0('Round face',(0,0,0),(.73,.585,.66),skin,head)
  # Egg helmet: dome with a wavy rim leaving both eyes unobstructed.
  verts=[];faces=[];N=80;R=24
  for j in range(R+1):
   t=j/R*math.pi/2
   for i in range(N):
    a=i/N*math.tau;rim=.10-.05*math.cos(a*5);verts.append((.77*math.sin(t)*math.cos(a),.61*math.sin(t)*math.sin(a),rim+(.76-rim)*math.cos(t)))
  for j in range(R):
   for i in range(N):a=j*N+i;b=j*N+(i+1)%N;faces.append((a,b,b+N,a+N))
  m=bpy.data.meshes.new('Egg shell');m.from_pydata(verts,[],faces);m.materials.append(cream);o=bpy.data.objects.new('Egg helmet',m);bpy.context.collection.objects.link(o);o.parent=head
  for f in m.polygons:f.use_smooth=True
  green=make('Egg green','A9BF79')
  for a,t in [(-1.8,.60),(-.85,1.0),(.0,.75),(1.0,1.1),(2.1,.7),(3.0,1.1)]:
   normal=Vector((math.sin(t)*math.cos(a),math.sin(t)*math.sin(a),math.cos(t)));pos=(normal.x*.78,normal.y*.62,.10+normal.z*.66);spot=ball0('Egg spot',pos,(.11,.11,.013),green,head);spot.rotation_mode='QUATERNION';spot.rotation_quaternion=Vector((0,0,1)).rotation_difference(normal)
 elif name=='trex':
  recolor(skin,'81B68D');recolor(accent,'4D8F66');recolor(bpy.data.objects['Soft belly'].data.materials[0],'BDD5A7')
  bpy.data.objects.remove(bpy.data.objects['Star head'],do_unlink=True);ball0('Dinosaur skull',(0,.015,.02),(.66,.57,.72),skin,head)
  for o in list(bpy.data.objects):
   if o.parent==head and any(o.name.startswith(n) for n in ['Muzzle','Nostril','Smile','Tongue','Upper lip','Cream side']):bpy.data.objects.remove(o,do_unlink=True)
  ball0('Dinosaur muzzle',(0,-.44,-.27),(.45,.27,.24),skin,head)
  for side in [-1,1]:
   ball0('Dino nostril',(side*.15,-.68,-.17),(.035,.015,.024),accent,head);fang=cone('Small fang',(side*.28,-.62,-.38),.045,.10,cream,head);fang.rotation_euler[0]=math.pi
  tube('Dinosaur smile',[(-.29,-.63,-.36),(0,-.70,-.40),(.29,-.63,-.36)],.012,accent,head)
  for i in range(6):ball0('Dorsal bump',(0,.29+i*.035,2.60-i*.25),(.085,.12,.12),accent,body)
  body.scale=(1.10,1.10,1.05)
 return root

def export_render(root,key):
 # Share identical unit spheres for lightweight mobile downloads and GPU buffers.
 cache={}
 for obj in bpy.data.objects:
  if obj.type=='MESH' and obj.data.name.startswith('Sphere') and not obj.data.color_attributes:
   signature=(len(obj.data.vertices),len(obj.data.polygons),tuple(m.name for m in obj.data.materials))
   if signature in cache:obj.data=cache[signature]
   else:cache[signature]=obj.data
 bpy.ops.object.select_all(action='DESELECT')
 def select(o):
  o.select_set(True)
  for c in o.children:select(c)
 select(root);bpy.context.view_layer.objects.active=root
 bpy.ops.export_scene.gltf(filepath=str(OUT/(key+'.glb')),export_format='GLB',use_selection=True,export_animations=False)
 bpy.ops.object.camera_add(location=(3,-6,2.55));cam=bpy.context.object;cam.data.type='ORTHO';cam.data.ortho_scale=3.35 if key in ['alkong','dalkong','trex'] else 2.85;target=1.35 if key in ['alkong','dalkong','trex'] else 1.05;cam.rotation_euler=(Vector((0,0,target))-cam.location).to_track_quat('-Z','Y').to_euler();scene=bpy.context.scene;scene.camera=cam
 for pos,power,size in [((-3,-4,6),430,4),((4,-2,3),160,3),((1,3,5),330,3)]:
  bpy.ops.object.light_add(type='AREA',location=pos);o=bpy.context.object;o.data.energy=power;o.data.size=size;o.rotation_euler=(Vector((0,0,target))-o.location).to_track_quat('-Z','Y').to_euler()
 scene.render.engine='CYCLES';scene.cycles.samples=48;scene.cycles.use_denoising=False;scene.render.threads_mode='FIXED';scene.render.threads=4;scene.world.use_nodes=True;scene.world.node_tree.nodes.get('Background').inputs[0].default_value=(.8,.9,1,1);scene.world.node_tree.nodes.get('Background').inputs[1].default_value=.35;scene.view_settings.view_transform='Standard';scene.view_settings.exposure=-.6;scene.render.film_transparent=True;scene.render.resolution_x=384;scene.render.resolution_y=384;scene.render.resolution_percentage=100;scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGBA';scene.render.filepath=str(OUT/(key+'.png'));bpy.ops.render.render(write_still=True)
 print('CAST READY',key,flush=True)

jobs=[('hero',i,n) for i,n in enumerate(['alkong','dalkong','trex'])]+[('guardian',i,n) for i,n in enumerate(SPECIES)]+[('pirate',i,n) for i,n in enumerate(PIRATES)]+[('bandit',i,n) for i,n in enumerate(['mouse','mole'])]
if '--' in sys.argv:
 chosen=sys.argv[sys.argv.index('--')+1:];jobs=[j for j in jobs if (j[2] if j[0]=='hero' else j[0]+'-'+str(j[1])) in chosen]
for kind,i,name in jobs:
 clear();key=name if kind=='hero' else kind+'-'+str(i);root=build_hero(name) if kind=='hero' else build_animal(name,kind,i);export_render(root,key)
