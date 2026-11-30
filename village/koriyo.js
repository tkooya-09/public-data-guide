import * as T from './three.module.js';

// A game interpretation of Hwaseong's Koriyo: golden frill, orange markings,
// cream muzzle and a broad, striped dinosaur tail. See the in-game credits.
export function createKoriyo(){
 const root=new T.Group(), body=new T.Group();root.add(body);
 const sphere=new T.SphereGeometry(1,24,16), materials=new Map();
 const mat=c=>{if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.68}));return materials.get(c)};
 const gold='#ffbf27', orange='#f58327', cream='#fff4cc', ink='#593827';
 function puff(p,c,x,y,z,w,h,d){const m=new T.Mesh(sphere,mat(c));m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=false;p.add(m);return m}
 function line(p,points,c,r=.022){const curve=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)));const m=new T.Mesh(new T.TubeGeometry(curve,18,r,7,false),mat(c));p.add(m);return m}
 puff(body,gold,0,.89,0,.5,.65,.4);puff(body,cream,0,.86,.34,.32,.41,.105);
 const tail=new T.Group();tail.position.set(0,.6,-.25);body.add(tail);
 const tailCurve=new T.CatmullRomCurve3([new T.Vector3(0,0,0),new T.Vector3(.08,.03,-.5),new T.Vector3(.26,.22,-1.05),new T.Vector3(.43,.52,-1.38)]);
 const tailMesh=new T.Mesh(new T.TubeGeometry(tailCurve,24,.23,12,false),mat(gold));tail.add(tailMesh);
 puff(tail,gold,.38,.37,-1.17,.27,.42,.37);
 for(let i=0;i<3;i++)puff(tail,orange,.12+i*.1,.21+i*.13,-.5-i*.27,.24,.065,.12);
 const head=new T.Group();head.position.y=1.9;body.add(head);
 puff(head,gold,0,0,0,.78,.64,.45);
 // Rounded scalloped frill, rather than a human face or a pointed star.
 for(const [x,y,w,h] of [[-.68,.22,.22,.3],[-.48,.53,.27,.25],[0,.67,.27,.25],[.48,.53,.27,.25],[.68,.22,.22,.3],[-.68,-.26,.19,.23],[.68,-.26,.19,.23]]){
  puff(head,gold,x,y,-.15,w,h,.23);puff(head,orange,x,y+.035,-.015,w*.7,h*.57,.1);
 }
 puff(head,gold,0,-.1,.27,.66,.45,.34);
 puff(head,cream,0,-.28,.54,.34,.25,.16);
 const eyes=[];
 for(const s of [-1,1]){
  const eye=new T.Group();eye.position.set(s*.31,.12,.44);head.add(eye);eyes.push(eye);
  puff(eye,cream,0,0,0,.142,.19,.06);puff(eye,ink,s*-.012,0,.055,.091,.135,.045);puff(eye,'#ffffff',-.025,.055,.092,.032,.044,.014);
  puff(head,'#f88f67',s*.49,-.18,.5,.115,.064,.026);
  puff(head,ink,s*.115,-.24,.694,.018,.023,.008);
 }
 line(head,[[-.14,-.36,.68],[0,-.408,.696],[.14,-.36,.68]],ink,.016);
 // A tiny nose sparkle is Koriyo's familiar star mark.
 const star=new T.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?.032:.073;const x=Math.cos(a)*r,y=-Math.sin(a)*r;i?star.lineTo(x,y):star.moveTo(x,y)}star.closePath();
 const badge=new T.Mesh(new T.ShapeGeometry(star),mat('#ef9a22'));badge.position.set(0,-.1,.698);head.add(badge);
 const arms=[-1,1].map(s=>{const g=new T.Group();g.position.set(s*.45,1.16,.02);body.add(g);puff(g,gold,s*.09,-.23,0,.15,.34,.17);puff(g,gold,s*.12,-.48,.04,.19,.18,.18);return g});
 const feet=[-1,1].map(s=>{const g=new T.Group();g.position.set(s*.27,.26,.08);body.add(g);puff(g,gold,0,0,0,.22,.26,.28);for(let i=-1;i<=1;i++)puff(g,cream,i*.1,-.13,.24,.045,.065,.04);return g});
 // Little explorer's neckerchief and a teal satchel stay clear of the face.
 const scarf=new T.Mesh(new T.TorusGeometry(.31,.065,8,32),mat('#2b9b8b'));scarf.rotation.x=Math.PI/2;scarf.position.set(0,1.36,.01);body.add(scarf);
 puff(body,'#2b9b8b',.08,1.2,.42,.11,.2,.05);
 puff(body,'#328c82',0,1.02,-.4,.32,.38,.14);puff(body,'#67b7a2',0,1.19,-.5,.29,.16,.07);
 const shadow=new T.Mesh(new T.CircleGeometry(.6,32),new T.MeshBasicMaterial({color:'#506348',transparent:true,opacity:.16,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.115;root.add(shadow);
 function animate(t,moving,phase,waving){
  body.position.y=moving?Math.abs(Math.sin(phase))*.075:Math.sin(t*2.4)*.018;
  body.rotation.z=moving?Math.sin(phase)*.035:0;
  head.rotation.z=Math.sin(t*1.5)*.035;head.rotation.y=Math.sin(t*.8)*.045;
  const blink=t%4.6;eyes.forEach(e=>e.scale.y=blink>4.38?Math.max(.08,Math.abs(blink-4.49)/.11):1);
  tail.rotation.y=Math.sin(t*3)*.15;
  arms.forEach((a,i)=>{a.rotation.x=moving?Math.sin(phase+i*Math.PI)*.38:Math.sin(t*2+i)*.04;a.rotation.z=i===1&&waving?2.2+Math.sin(t*14)*.22:(i?-.13:.13)});
  feet.forEach((f,i)=>{f.position.z=.08+(moving?Math.sin(phase+i*Math.PI)*.22:0);f.position.y=.26+(moving?Math.max(0,Math.sin(phase+i*Math.PI))*.12:0)});
  shadow.scale.setScalar(moving?.95:1);
 }
 return {root,body,animate};
}
