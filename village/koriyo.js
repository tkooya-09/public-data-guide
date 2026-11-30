import * as T from './three.module.js';

// Reinterpreted in 3D from the official yellow Koriyo turnaround shown in the credits.
// Five broad frill lobes, white oval muzzle, orange flank/tail markings, long limbs.
export function createKoriyo(){
 const root=new T.Group(),body=new T.Group();root.add(body);
 const sphere=new T.SphereGeometry(1,24,16),materials=new Map();
 const gold='#ffc326',orange='#ef8627',cream='#fffdf2',ink='#71451f';
 const mat=c=>{if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.65}));return materials.get(c)};
 function puff(p,c,x,y,z,w,h,d){const m=new T.Mesh(sphere,mat(c));m.position.set(x,y,z);m.scale.set(w,h,d);p.add(m);return m}
 function line(p,points,c,r=.02){const path=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)));const m=new T.Mesh(new T.TubeGeometry(path,20,r,8,false),mat(c));p.add(m);return m}
 puff(body,gold,0,1.12,0,.32,.5,.27);
 // The belly remains yellow, matching the reference rather than a cream tummy.
 for(const side of [-1,1])for(let i=0;i<3;i++){const mark=puff(body,orange,side*.28,.92+i*.18,.135,.035,.105,.11);mark.rotation.z=side*(i%2?.7:-.55)}
 const head=new T.Group();head.position.y=2.12;body.add(head);
 const frill=new T.Shape();frill.moveTo(0,.67);frill.bezierCurveTo(-.18,.67,-.22,.45,-.39,.43);frill.bezierCurveTo(-.69,.47,-.82,.28,-.7,.08);frill.quadraticCurveTo(-.64,-.08,-.64,-.34);frill.quadraticCurveTo(-.74,-.5,-.46,-.55);frill.quadraticCurveTo(0,-.75,.46,-.55);frill.quadraticCurveTo(.74,-.5,.64,-.34);frill.quadraticCurveTo(.64,-.08,.7,.08);frill.bezierCurveTo(.82,.28,.69,.47,.39,.43);frill.bezierCurveTo(.22,.45,.18,.67,0,.67);frill.closePath();
 const geo=new T.ExtrudeGeometry(frill,{depth:.32,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.065,bevelThickness:.065,curveSegments:18});
 const rim=new T.Mesh(geo,mat(ink));rim.scale.set(1.035,1.035,.045);rim.position.z=-.27;head.add(rim);
 const face=new T.Mesh(geo,mat(gold));face.position.z=-.2;head.add(face);
 // Orange caps are flush with the yellow shield-shaped frill.
 const capShape=new T.Shape();capShape.moveTo(-.19,.51);capShape.quadraticCurveTo(0,.79,.19,.51);capShape.quadraticCurveTo(0,.47,-.19,.51);const crest=new T.Mesh(new T.ShapeGeometry(capShape),mat(orange));crest.position.z=.19;head.add(crest);
 for(const s of [-1,1]){const cap=puff(head,orange,s*.62,.29,.16,.105,.16,.035);cap.rotation.z=s*.6;}
 // Rounded face volume gives the side profile a dinosaur's muzzle.
 puff(head,gold,0,-.14,.16,.53,.43,.22);
 puff(head,ink,0,-.35,.36,.255,.27,.1);puff(head,cream,0,-.34,.39,.235,.25,.1);
 const eyes=[];
 for(const s of [-1,1]){
  const eye=new T.Group();eye.position.set(s*.285,.06,.325);head.add(eye);eyes.push(eye);
  puff(eye,ink,0,0,0,.126,.179,.045);puff(eye,cream,0,0,.025,.111,.163,.035);puff(eye,ink,0,0,.052,.075,.125,.03);puff(eye,'#ffffff',-.02,.055,.077,.027,.04,.012);
  puff(head,ink,s*.08,-.265,.491,.009,.012,.008);
 }
 line(head,[[-.19,-.425,.455],[0,-.457,.49],[.19,-.425,.455]],ink,.012);
 const tail=new T.Group();tail.position.set(0,.8,-.15);body.add(tail);
 const curve=new T.CatmullRomCurve3([new T.Vector3(0,0,0),new T.Vector3(.12,-.05,-.42),new T.Vector3(.4,.12,-.85),new T.Vector3(.55,.48,-1.18)]);
 tail.add(new T.Mesh(new T.TubeGeometry(curve,28,.16,12,false),mat(gold)));
 const fin=puff(tail,gold,.43,.25,-.85,.23,.38,.59);fin.rotation.x=-.55;
 for(const side of [-1,1])for(let i=0;i<4;i++){const stripe=puff(tail,orange,.43+side*.21,.07+i*.11,-.5-i*.2,.025,.06,.17);stripe.rotation.x=-.45;}
 const arms=[-1,1].map(s=>{const g=new T.Group();g.position.set(s*.29,1.4,0);body.add(g);const arm=puff(g,gold,s*.16,-.35,0,.12,.44,.13);arm.rotation.z=s*.35;puff(g,gold,s*.29,-.65,.04,.17,.17,.16);puff(g,orange,s*.35,-.72,.16,.03,.045,.016);return g});
 const feet=[-1,1].map(s=>{const g=new T.Group();g.position.set(s*.18,.44,.02);body.add(g);const leg=puff(g,gold,s*.035,0,0,.135,.42,.14);leg.rotation.z=-s*.1;puff(g,gold,s*.06,-.25,.09,.22,.16,.25);for(let i=-1;i<=1;i++)puff(g,cream,s*.06+i*.12,-.29,.285,.048,.052,.03);return g});
 const shadow=new T.Mesh(new T.CircleGeometry(.53,32),new T.MeshBasicMaterial({color:'#4c6042',transparent:true,opacity:.18,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.115;root.add(shadow);
 function animate(t,moving,phase,waving){body.position.y=moving?Math.abs(Math.sin(phase))*.055:Math.sin(t*2.4)*.012;body.rotation.z=moving?Math.sin(phase)*.025:0;head.rotation.z=Math.sin(t*1.5)*.025;head.rotation.y=Math.sin(t*.8)*.035;const blink=t%4.6;eyes.forEach(e=>e.scale.y=blink>4.38?Math.max(.08,Math.abs(blink-4.49)/.11):1);tail.rotation.y=Math.sin(t*3)*.16;arms.forEach((a,i)=>{a.rotation.x=moving?Math.sin(phase+i*Math.PI)*.4:Math.sin(t*2+i)*.035;a.rotation.z=i===1&&waving?2.15+Math.sin(t*14)*.2:(i?-.04:.04)});feet.forEach((f,i)=>{f.position.z=.02+(moving?Math.sin(phase+i*Math.PI)*.22:0);f.position.y=.44+(moving?Math.max(0,Math.sin(phase+i*Math.PI))*.13:0)})}
 return {root,body,animate};
}
