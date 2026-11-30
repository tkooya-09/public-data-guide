import * as T from './three.module.js';
import {roundedBoxGeometry} from './soft-shapes.js?v=3';
import {createKoriyo} from './koriyo.js?v=guide-9';

export const CHARACTERS = [
 {id:'koriyo',name:'코리오',description:'별 모양 머리와 파란 선글라스의 스마트 친구',color:'#ffd24d'},
 {id:'rabbit',name:'토리',description:'긴 귀와 분홍 가방의 토끼 탐험가',color:'#ef94af'},
 {id:'cat',name:'나비',description:'뾰족한 귀와 파란 스카프의 고양이',color:'#e8a85c'},
 {id:'robot',name:'루미',description:'반짝이는 안테나의 민트빛 로봇',color:'#70c9bf'}
];

export function createCharacter(id){
 if(id==='koriyo')return createKoriyo();
 const robot=id==='robot',cat=id==='cat';
 const root=new T.Group(),body=new T.Group(),head=new T.Group();root.add(body);body.add(head);head.position.y=1.87;head.scale.setScalar(1.06);
 const sphere=new T.SphereGeometry(1,20,14),cube=roundedBoxGeometry(.22,10),materials=new Map();
 const mat=c=>{if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.72}));return materials.get(c)};
 function part(p,c,x,y,z,w,h,d,geo=sphere){const m=new T.Mesh(geo,mat(c));m.position.set(x,y,z);m.scale.set(w,h,d);p.add(m);return m}
 const main=robot?'#70c9bf':cat?'#e8a85c':'#fff1ec',accent=robot?'#f3ce64':cat?'#538fca':'#ef94af',ink='#304b59';
 part(body,main,0,.91,0,.44,.63,.35);part(body,robot?'#e5f9ef':'#fff9e8',0,.9,.3,.29,.38,.09);
 part(head,main,0,0,0,robot?1.18:.62,robot?.94:.56,robot?.85:.5,robot?cube:sphere);
 const eyes=[],ears=[];
 if(robot){
  part(head,ink,0,.02,.436,1.02,.60,.04,cube);
  part(head,'#439e98',0,0,-.432,.58,.24,.025,cube);
  for(let i=0;i<3;i++)part(head,'#dcfff2',-.16+i*.16,0,-.45,.045,.065,.02);
  part(head,main,0,.65,0,.045,.3,.045);part(head,accent,0,.9,0,.13,.13,.13);
  for(const s of [-1,1])part(head,accent,s*.62,0,0,.1,.22,.22);
  for(let i=0;i<3;i++)part(body,i===0?accent:'#52a99b',-.14+i*.14,.95,.4,.045,.045,.025);
 }else if(cat){
  const ear=new T.ConeGeometry(.26,.55,24);
  for(const s of [-1,1]){part(head,main,s*.38,.53,0,1,1,1,ear);part(head,'#efaf9d',s*.38,.55,.15,.15,.22,.05);}
  for(const s of [-1,1])for(let i=0;i<2;i++){const whisker=part(head,ink,s*.46,-.15-i*.1,.44,.25,.018,.018,cube);whisker.rotation.z=s*(i?-.15:.15);}
 }else{
  for(const s of [-1,1]){const ear=new T.Group();ear.position.set(s*.28,.42,0);ear.rotation.z=-s*.16;head.add(ear);ears.push(ear);part(ear,main,0,.3,0,.195,.57,.18);part(ear,accent,0,.33,.16,.105,.39,.025);}
 }
 for(const s of [-1,1]){const eye=part(head,robot?'#b3fff1':ink,s*.22,.07,robot?.48:.475,robot?.09:.077,.105,.04);eyes.push(eye);if(!robot){part(head,'#ffffff',s*.22-.02,.11,.51,.025,.03,.014);const cheek=part(head,'#eea1a3',s*.33,-.15,.411,.085,.045,.018);cheek.rotation.set(.23,s*.55,0);}}
 if(!robot){part(head,'#b66c69',0,-.12,.545,.055,.045,.03);part(head,'#fff9e8',-.1,-.23,.49,.12,.08,.06);part(head,'#fff9e8',.1,-.23,.49,.12,.08,.06);}
 else part(head,'#b3fff1',0,-.14,.48,.2,.025,.02,cube);
 if(cat)for(let i=-1;i<=1;i++){part(head,'#cf9658',i*.16,.28,.435,.04,.115,.02);part(head,'#cf9658',i*.16,.23,-.455,.05,.135,.025);}
 const arms=[-1,1].map(s=>{const g=new T.Group();g.position.set(s*.43,1.18,0);body.add(g);part(g,main,s*.07,-.25,0,.14,.34,.15);part(g,robot?accent:main,s*.1,-.48,.04,.17,.17,.18);return g});
 const feet=[-1,1].map(s=>{const g=new T.Group();g.position.set(s*.24,.25,.08);body.add(g);part(g,robot?ink:main,0,0,0,.2,.25,.29);return g});
 const tail=new T.Group();body.add(tail);
 if(cat){const curve=new T.CatmullRomCurve3([new T.Vector3(0,.55,-.25),new T.Vector3(.35,.7,-.65),new T.Vector3(.58,1.05,-.8),new T.Vector3(.4,1.3,-.8)]);tail.add(new T.Mesh(new T.TubeGeometry(curve,24,.12,12,false),mat(main)));part(tail,main,.4,1.3,-.8,.12,.12,.12);}
 else if(!robot)part(tail,'#fffdf5',0,.61,-.4,.22,.22,.22);
 if(!robot){const scarf=new T.Mesh(new T.TorusGeometry(.3,.06,8,28),mat(accent));scarf.rotation.x=Math.PI/2;scarf.position.set(0,1.36,0);body.add(scarf);part(body,accent,.09,1.2,.34,.1,.18,.05);part(body,accent,0,1,-.36,.3,.32,.13);}
 const shadow=new T.Mesh(new T.CircleGeometry(.6,32),new T.MeshBasicMaterial({color:'#506348',transparent:true,opacity:.16,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.115;root.add(shadow);
 return {root,body,animate(t,moving,phase,waving){
  body.position.y=moving?Math.abs(Math.sin(phase))*.075:Math.sin(t*2.4)*.018;head.rotation.z=Math.sin(t*1.5)*.035;tail.rotation.y=Math.sin(t*3)*.14;ears.forEach((ear,i)=>ear.rotation.z=(i?-.16:.16)+Math.sin(t*2.2+i)*.035);
  const blink=t%4.6;eyes.forEach(e=>e.scale.y=(blink>4.38?.15:1)*.105);
  arms.forEach((a,i)=>{a.rotation.x=moving?Math.sin(phase+i*Math.PI)*.38:0;a.rotation.z=i===1&&waving?2.2+Math.sin(t*14)*.22:(i?-.13:.13)});
  feet.forEach((f,i)=>{f.position.z=.08+(moving?Math.sin(phase+i*Math.PI)*.22:0);f.position.y=.25+(moving?Math.max(0,Math.sin(phase+i*Math.PI))*.12:0)});
 }};
}

// Use the same models for selection portraits and for the walking avatar.
export function characterPortraits(models){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true});renderer.setSize(320,320);renderer.setPixelRatio(1);renderer.outputColorSpace=T.SRGBColorSpace;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(37,1,.1,30);
 scene.add(new T.HemisphereLight('#fff8ee','#a4bfbb',2.5));const sun=new T.DirectionalLight('#fff2df',2.2);sun.position.set(-3,6,5);scene.add(sun);const fill=new T.DirectionalLight('#e3fff4',1.3);fill.position.set(3,4,-5);scene.add(fill);
 function capture(back){camera.position.set(back?-3.1:3.1,2.65,back?-6.1:6.1);camera.lookAt(0,1.5,0);return models.map(model=>{scene.add(model.root);model.animate(0,false,0,false);renderer.render(scene,camera);const url=renderer.domElement.toDataURL('image/png');scene.remove(model.root);return url})}
 try{return {front:capture(false),back:capture(true)}}finally{renderer.dispose();renderer.forceContextLoss()}
}
