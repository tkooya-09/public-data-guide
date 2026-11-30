import * as T from './three.module.js';

// Playable interpretation of the user's AI 혁신학교 / 스마트도시 turnaround.
// The star, orange caps and tail markings are closed volumes, visible from behind.
const GOLD='#ffd24d',CREAM='#fff3d6',INK='#67452f';

// A closed cushion following a rounded silhouette.
export function cushion(outline,center,depth,segments=96,rings=28){
 const curve=new T.CatmullRomCurve3(outline.map(([x,y])=>new T.Vector3(x,y,0)),true,'centripetal');
 const positions=[],indices=[];
 function vertex(x,y,z){positions.push(x,y,z)}
 vertex(center[0],center[1],depth);
 for(let row=1;row<rings;row++){
  const a=row/rings*Math.PI,r=Math.sin(a),z=depth*Math.cos(a);
  for(let i=0;i<segments;i++){const p=curve.getPointAt(i/segments);vertex(center[0]+(p.x-center[0])*r,center[1]+(p.y-center[1])*r,z)}
 }
 const back=positions.length/3;vertex(center[0],center[1],-depth);
 for(let i=0;i<segments;i++)indices.push(0,1+(i+1)%segments,1+i);
 for(let row=0;row<rings-2;row++)for(let i=0;i<segments;i++){
  const a=1+row*segments+i,b=1+row*segments+(i+1)%segments,c=a+segments,d=b+segments;
  indices.push(a,b,c,b,d,c);
 }
 const last=1+(rings-2)*segments;
 for(let i=0;i<segments;i++)indices.push(back,last+i,last+(i+1)%segments);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();return g;
}

export function paintedMesh(geometry,paint){
 geometry.computeBoundingBox();const box=geometry.boundingBox,size=box.getSize(new T.Vector3()),p=geometry.attributes.position,uv=[];
 for(let i=0;i<p.count;i++)uv.push((p.getX(i)-box.min.x)/size.x,(p.getY(i)-box.min.y)/size.y);
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 // A small procedural colour map gives clean paint edges, independent of mesh
 // tessellation. Both sides use the same map, so markings wrap around the rim.
 const width=256,data=new Uint8Array(width*width*4),gold=[255,210,77],orange=[255,165,59];
 for(let y=0;y<width;y++)for(let x=0;x<width;x++){
  const amount=paint(box.min.x+(x+.5)/width*size.x,box.min.y+(y+.5)/width*size.y),offset=(y*width+x)*4;
  for(let k=0;k<3;k++)data[offset+k]=Math.round(gold[k]+(orange[k]-gold[k])*amount);data[offset+3]=255;
 }
 const map=new T.DataTexture(data,width,width);map.colorSpace=T.SRGBColorSpace;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true;map.needsUpdate=true;
 return new T.Mesh(geometry,new T.MeshPhysicalMaterial({map,roughness:.44,clearcoat:.16,clearcoatRoughness:.3}));
}

export function createKoriyo(){
 const root=new T.Group(),body=new T.Group();root.name='koriyo';root.add(body);
 const sphere=new T.SphereGeometry(1,24,16),materials=new Map();
 const mat=(color,gloss=false)=>{const key=color+gloss;if(!materials.has(key))materials.set(key,new T.MeshPhysicalMaterial({color,roughness:gloss?.25:.43,metalness:gloss?.12:0,clearcoat:gloss?.6:.16,clearcoatRoughness:.28}));return materials.get(key)};
 function puff(parent,color,x,y,z,w,h,d,name){const m=new T.Mesh(sphere,mat(color));m.position.set(x,y,z);m.scale.set(w,h,d);if(name)m.name=name;parent.add(m);return m}
 function line(parent,points,color,radius=.02,closed=false){const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),closed,'centripetal');const mesh=new T.Mesh(new T.TubeGeometry(path,Math.min(160,Math.max(20,points.length*3)),radius,8,closed),mat(color,true));parent.add(mesh);return mesh}

 puff(body,GOLD,0,1.08,0,.37,.46,.31,'koriyo-torso');
 puff(body,GOLD,0,1.46,0,.19,.2,.2);
 const head=new T.Group();head.name='koriyo-head';head.position.set(0,2.08,0);body.add(head);
 const outline=[[0,.81],[.16,.73],[.31,.49],[.62,.45],[.8,.33],[.78,.15],[.68,-.11],[.65,-.36],[.51,-.51],[.25,-.6],[0,-.62],[-.25,-.6],[-.51,-.51],[-.65,-.36],[-.68,-.11],[-.78,.15],[-.8,.33],[-.62,.45],[-.31,.49],[-.16,.73]];
 const caps=(x,y)=>Math.max(T.MathUtils.smoothstep(y,.644,.658),T.MathUtils.smoothstep(Math.abs(x),.637,.65)*T.MathUtils.smoothstep(y,.105,.12));
 const skull=paintedMesh(cushion(outline,[0,-.01],.56,128,40),caps);skull.name='koriyo-star-head';head.add(skull);
 for(const s of [-1,1]){
  const cheek=puff(head,CREAM,s*.62,-.28,.22,.12,.17,.12,'koriyo-cheek');cheek.rotation.y=s*.48;
 }
 puff(head,CREAM,0,-.345,.476,.23,.17,.104,'koriyo-muzzle');
 for(const s of [-1,1])puff(head,INK,s*.046,-.25,.572,.019,.014,.012);
 line(head,[[-.105,-.34,.567],[-.058,-.377,.58],[0,-.392,.586],[.058,-.377,.58],[.105,-.34,.567]],INK,.014);

 // Round, warm eyes sit directly on the face. Blink the complete eye group
 // so the whites, pupils and highlights close together without leaving dots.
 const eyes=[];
 for(const side of [-1,1]){
  const eye=new T.Group();eye.name='koriyo-eye';eye.position.set(side*.275,.045,.525);eye.rotation.y=side*.32;head.add(eye);eyes.push(eye);
  puff(eye,'#98683e',0,0,0,.157,.19,.034);
  puff(eye,'#fffdf7',0,0,.019,.145,.178,.036);
  puff(eye,'#815431',0,-.008,.048,.108,.143,.025);
  puff(eye,'#483629',0,-.011,.069,.071,.107,.013);
  puff(eye,'#ffffff',-.031,.047,.085,.032,.039,.008,'koriyo-eye-highlight');
  puff(eye,'#fff7dd',.032,-.054,.085,.014,.017,.006);
  const blush=puff(head,'#f4ad98',side*.455,-.167,.439,.077,.038,.018,'koriyo-blush');blush.rotation.y=side*.55;
 }

 const tail=new T.Group();tail.name='koriyo-tail';tail.position.set(0,.72,-.2);tail.rotation.y=1.0;body.add(tail);
 const tailOutline=[[.03,.12],[.28,.15],[.51,.27],[.74,.56],[.87,.6],[.93,.5],[.9,.29],[1.02,.24],[1.04,.12],[.94,.01],[.69,-.075],[.38,-.07],[.12,-.025]];
 const stripes=(x,y)=>Math.max(1-T.MathUtils.smoothstep(Math.abs(x-(.48+.52*y)),.055,.07),1-T.MathUtils.smoothstep(Math.abs(x-(.78+.27*y)),.046,.062));
 const fin=paintedMesh(cushion(tailOutline,[.54,.17],.145,128,48),stripes);fin.name='koriyo-striped-tail';tail.add(fin);
 puff(body,GOLD,.04,.79,-.24,.16,.17,.21);

 const arms=[-1,1].map(s=>{
  const g=new T.Group();g.position.set(s*.29,1.36,0);body.add(g);
  const arm=puff(g,GOLD,s*.1,-.26,0,.115,.31,.12);arm.rotation.z=s*.18;
  puff(g,GOLD,s*.16,-.48,.026,.135,.14,.12);
  for(let i=0;i<3;i++)puff(g,GOLD,s*(.115+i*.045),-.55,.09,.032,.055,.038);
  puff(g,GOLD,s*.075,-.45,.105,.052,.075,.054);return g;
 });
 const feet=[-1,1].map(s=>{
  const g=new T.Group();g.position.set(s*.185,.4,.01);body.add(g);
  const leg=puff(g,GOLD,0,0,0,.135,.31,.145);leg.rotation.z=-s*.04;
  puff(g,GOLD,s*.025,-.22,.105,.205,.135,.26);return g;
 });
 const shadow=new T.Mesh(new T.CircleGeometry(.55,32),new T.MeshBasicMaterial({color:'#4c6042',transparent:true,opacity:.16,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.055;root.add(shadow);
 function animate(t,moving,phase,waving){
  body.position.y=moving?Math.abs(Math.sin(phase))*.055:Math.sin(t*2.4)*.016;
  body.rotation.z=moving?Math.sin(phase)*.025:0;
  head.rotation.z=Math.sin(t*1.5)*.025;head.rotation.y=Math.sin(t*.8)*.035;
  const blink=t%4.6;eyes.forEach(e=>e.scale.y=blink>4.38?Math.max(.12,Math.abs(blink-4.49)/.11):1);
  tail.rotation.y=1.0+Math.sin(t*3)*.14;tail.rotation.z=Math.sin(t*2)*.035;
  arms.forEach((a,i)=>{a.rotation.x=moving?Math.sin(phase+i*Math.PI)*.42:Math.sin(t*2+i)*.035;a.rotation.z=i===1&&waving?2.15+Math.sin(t*14)*.2:(i?-.08:.08)});
  feet.forEach((f,i)=>{f.position.z=.01+(moving?Math.sin(phase+i*Math.PI)*.23:0);f.position.y=.4+(moving?Math.max(0,Math.sin(phase+i*Math.PI))*.14:0)});
 }
 return {root,body,animate};
}
