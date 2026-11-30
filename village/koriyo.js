import * as T from './three.module.js';

// Reinterpreted in 3D from the official yellow Koriyo turnaround shown in the credits.
// A full rounded skull sits behind the soft frill; markings wrap around the rear.
export function createKoriyo(){
 const root=new T.Group(),body=new T.Group();root.add(body);
 const sphere=new T.SphereGeometry(1,24,16),materials=new Map();
 const gold='#ffca37',orange='#f39835',cream='#fffdf3',ink='#684829';
 const mat=c=>{if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.72}));return materials.get(c)};
 function puff(p,c,x,y,z,w,h,d){const m=new T.Mesh(sphere,mat(c));m.position.set(x,y,z);m.scale.set(w,h,d);p.add(m);return m}
 function line(p,points,c,r=.02){const path=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)));const m=new T.Mesh(new T.TubeGeometry(path,20,r,8,false),mat(c));p.add(m);return m}
 puff(body,gold,0,1.1,0,.38,.46,.32);
 puff(body,gold,0,1.46,-.01,.19,.22,.21);
 // The belly remains yellow, matching the reference rather than a cream tummy.
 for(const side of [-1,1])for(let i=0;i<3;i++){const mark=puff(body,orange,side*.333,.92+i*.16,.13,.028,.085,.13);mark.rotation.z=side*(i%2?.7:-.55)}
 const head=new T.Group();head.name='koriyo-head';head.position.y=2.1;body.add(head);
 // The head has its own closed ellipsoid, so the back is rounded in every camera view.
 const skull=puff(head,gold,0,-.015,-.14,.665,.61,.61);skull.name='koriyo-rounded-back';
 function surfacePatch(parent,point,name){
  const positions=[],indices=[],segments=32,rings=5;
  positions.push(...point(0,0));
  for(let j=1;j<=rings;j++)for(let i=0;i<segments;i++)positions.push(...point(i/segments*Math.PI*2,j/rings));
  for(let i=0;i<segments;i++)indices.push(0,(i+1)%segments+1,i+1);
  for(let j=0;j<rings-1;j++)for(let i=0;i<segments;i++){
   const a=1+j*segments+i,b=1+j*segments+(i+1)%segments,c=a+segments,d=b+segments;indices.push(a,b,c,b,d,c);
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setIndex(indices);geo.computeVertexNormals();
  const patch=new T.Mesh(geo,new T.MeshStandardMaterial({color:orange,roughness:.72,side:T.DoubleSide}));patch.name=name;parent.add(patch);return patch;
 }
 function rearMark(theta,phi,rx,ry){
  surfacePatch(head,(a,r)=>{const th=theta+Math.cos(a)*rx*r,ph=phi+Math.sin(a)*ry*r;return [.672*Math.sin(ph)*Math.sin(th),-.015+.617*Math.cos(ph),-.14+.617*Math.sin(ph)*Math.cos(th)]},'koriyo-rear-mark');
 }
 rearMark(Math.PI,.57,.24,.13);rearMark(Math.PI-.88,1.0,.19,.13);rearMark(Math.PI+.88,1.0,.19,.13);
 const frill=new T.Shape();frill.moveTo(0,.67);frill.bezierCurveTo(-.18,.67,-.22,.45,-.39,.43);frill.bezierCurveTo(-.69,.47,-.82,.28,-.7,.08);frill.quadraticCurveTo(-.64,-.08,-.64,-.34);frill.quadraticCurveTo(-.74,-.5,-.46,-.55);frill.quadraticCurveTo(0,-.75,.46,-.55);frill.quadraticCurveTo(.74,-.5,.64,-.34);frill.quadraticCurveTo(.64,-.08,.7,.08);frill.bezierCurveTo(.82,.28,.69,.47,.39,.43);frill.bezierCurveTo(.22,.45,.18,.67,0,.67);frill.closePath();
 const geo=new T.ExtrudeGeometry(frill,{depth:.15,bevelEnabled:true,bevelSegments:4,steps:1,bevelSize:.075,bevelThickness:.085,curveSegments:18});
 const face=new T.Mesh(geo,mat(gold));face.name='koriyo-frill';face.position.z=-.025;head.add(face);
 // Orange caps are flush with the yellow shield-shaped frill.
 const capShape=new T.Shape();capShape.moveTo(-.19,.51);capShape.quadraticCurveTo(0,.79,.19,.51);capShape.quadraticCurveTo(0,.47,-.19,.51);const crest=new T.Mesh(new T.ShapeGeometry(capShape),mat(orange));crest.position.z=.218;head.add(crest);
 for(const s of [-1,1]){const cap=puff(head,orange,s*.62,.29,.215,.105,.16,.025);cap.rotation.z=s*.6;}
 // Rounded face volume gives the side profile a dinosaur's muzzle.
 puff(head,gold,0,-.13,.17,.56,.43,.25);
 puff(head,cream,0,-.33,.405,.25,.24,.11);
 const eyes=[];
 for(const s of [-1,1]){
  const eye=new T.Group();eye.position.set(s*.28,.075,.35);head.add(eye);eyes.push(eye);
  puff(eye,ink,0,0,0,.136,.181,.045);puff(eye,cream,0,0,.025,.121,.167,.035);puff(eye,ink,0,0,.052,.086,.132,.03);puff(eye,'#ffffff',-.022,.055,.077,.032,.043,.012);puff(eye,'#ffffff',.032,-.046,.078,.014,.019,.009);
  puff(head,'#f6ad72',s*.43,-.17,.385,.085,.043,.025);
  puff(head,ink,s*.08,-.265,.491,.009,.012,.008);
 }
 line(head,[[-.16,-.397,.492],[0,-.439,.513],[.16,-.397,.492]],ink,.012);
 const tail=new T.Group();tail.position.set(0,.8,-.15);body.add(tail);
 const curve=new T.CatmullRomCurve3([new T.Vector3(0,0,0),new T.Vector3(.12,-.05,-.42),new T.Vector3(.4,.12,-.85),new T.Vector3(.55,.48,-1.18)]);
 tail.add(new T.Mesh(new T.TubeGeometry(curve,28,.16,12,false),mat(gold)));puff(tail,gold,.55,.48,-1.18,.16,.16,.16);
 const fin=puff(tail,gold,.43,.25,-.85,.23,.38,.59);fin.rotation.x=-.55;
 for(const side of [-1,1])for(let i=0;i<4;i++)surfacePatch(fin,(a,r)=>{const y=.06+Math.sin(a)*.31*r,z=-.62+i*.4+Math.cos(a)*.10*r;return [side*Math.sqrt(1-y*y-z*z)*1.012,y,z]},'koriyo-tail-stripe');
 const arms=[-1,1].map(s=>{const g=new T.Group();g.position.set(s*.29,1.4,0);body.add(g);const arm=puff(g,gold,s*.15,-.31,0,.145,.38,.16);arm.rotation.z=s*.35;puff(g,gold,s*.26,-.57,.06,.2,.19,.18);puff(g,orange,s*.33,-.64,.19,.028,.037,.015);return g});
 const feet=[-1,1].map(s=>{const g=new T.Group();g.position.set(s*.18,.44,.02);body.add(g);const leg=puff(g,gold,s*.035,0,0,.16,.37,.17);leg.rotation.z=-s*.1;puff(g,gold,s*.06,-.23,.1,.245,.18,.29);for(let i=-1;i<=1;i++)puff(g,cream,s*.06+i*.12,-.27,.34,.048,.052,.03);return g});
 const shadow=new T.Mesh(new T.CircleGeometry(.53,32),new T.MeshBasicMaterial({color:'#4c6042',transparent:true,opacity:.18,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.115;root.add(shadow);
 function animate(t,moving,phase,waving){body.position.y=moving?Math.abs(Math.sin(phase))*.055:Math.sin(t*2.4)*.016;body.rotation.z=moving?Math.sin(phase)*.025:0;head.rotation.z=Math.sin(t*1.5)*.025;head.rotation.y=Math.sin(t*.8)*.04;const blink=t%4.6;eyes.forEach(e=>e.scale.y=blink>4.38?Math.max(.08,Math.abs(blink-4.49)/.11):1);tail.rotation.y=Math.sin(t*3)*.19;tail.rotation.z=Math.sin(t*2)*.035;arms.forEach((a,i)=>{a.rotation.x=moving?Math.sin(phase+i*Math.PI)*.4:Math.sin(t*2+i)*.035;a.rotation.z=i===1&&waving?2.15+Math.sin(t*14)*.2:(i?-.04:.04)});feet.forEach((f,i)=>{f.position.z=.02+(moving?Math.sin(phase+i*Math.PI)*.22:0);f.position.y=.44+(moving?Math.max(0,Math.sin(phase+i*Math.PI))*.13:0)})}
 return {root,body,animate};
}
