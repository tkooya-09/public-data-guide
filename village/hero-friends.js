import * as T from './three.module.js';
import {cushion,paintedMesh} from './koriyo.js?v=14';

// Four separately proportioned, fully volumetric characters from the supplied turnaround.
export function createHero(id='koriyo'){
 const rex=id==='trex',pink=id==='alkong',egg=id==='dalkong';
 const skin=rex?'#79b68e':pink?'#efa4ae':'#ffd24a',cream=rex?'#bbd6ad':pink?'#fff0db':'#fff3cb',accent=rex?'#397e61':pink?'#df718f':'#f69c20';
 const root=new T.Group(),body=new T.Group(),head=new T.Group(),mats=new Map();root.name=id;body.name=id+'-body';root.add(body);body.add(head);head.name=id+'-head';head.position.y=rex?2.02:1.99;
 const sphere=new T.SphereGeometry(1,32,24);
 function mat(color,gloss=false){const key=color+gloss;if(!mats.has(key))mats.set(key,new T.MeshPhysicalMaterial({color,roughness:gloss?.21:.51,clearcoat:gloss?.3:.12,clearcoatRoughness:.4}));return mats.get(key)}
 function puff(p,c,x,y,z,a,b,d,name){const m=new T.Mesh(sphere,mat(c));m.position.set(x,y,z);m.scale.set(a,b,d);m.name=name||'';p.add(m);return m}
 function curve(p,points,c,r=.02){const path=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)));const m=new T.Mesh(new T.TubeGeometry(path,40,r,10,false),mat(c));p.add(m);return m}
 function shape(p,outline,c,depth,name){const m=new T.Mesh(cushion(outline,[0,0],depth,112,36),mat(c));m.name=name;p.add(m);return m}
 const star=[[0,.79],[.17,.72],[.3,.52],[.58,.45],[.77,.4],[.82,.26],[.75,.07],[.7,-.16],[.66,-.35],[.5,-.5],[.26,-.58],[0,-.6],[-.26,-.58],[-.5,-.5],[-.66,-.35],[-.7,-.16],[-.75,.07],[-.82,.26],[-.77,.4],[-.58,.45],[-.3,.52],[-.17,.72]];
 if(rex){puff(head,skin,0,.07,-.06,.66,.73,.56,'trex-round-skull');puff(head,skin,0,-.26,.4,.57,.31,.34,'trex-wide-snout');puff(head,'#89c098',0,-.39,.43,.49,.17,.3,'trex-lower-jaw')}
 else if(egg){puff(head,skin,0,-.02,0,.72,.63,.55,'dalkong-face');
  // Egg shell is a dome with a wavy open rim, so it cannot cover the eyes.
  const positions=[],ix=[],rows=28,segments=80;
  for(let r=0;r<=rows;r++)for(let j=0;j<=segments;j++){const a=j/segments*Math.PI*2,t=r/rows*Math.PI/2;const rim=.04+Math.max(0,Math.sin(a))*.25+.025*Math.cos(a*5);positions.push(.77*Math.sin(t)*Math.cos(a),rim+(.78-rim)*Math.cos(t),.59*Math.sin(t)*Math.sin(a))}
  for(let r=0;r<rows;r++)for(let j=0;j<segments;j++){const a=r*(segments+1)+j,b=a+segments+1;ix.push(a,b,a+1,b,b+1,a+1)}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setIndex(ix);geo.computeVertexNormals();const shell=new T.Mesh(geo,mat('#fff3ce'));shell.material.side=T.DoubleSide;head.add(shell);shell.name='dalkong-egg-helmet';
  const rim=[];for(let j=0;j<=80;j++){const a=j/80*Math.PI*2;rim.push([.77*Math.cos(a),.04+Math.max(0,Math.sin(a))*.25+.025*Math.cos(a*5),.59*Math.sin(a)])}curve(head,rim,'#ad8041',.018);
  for(const [a,t,c] of [[.9,.7,'#9fbe70'],[1.8,1.05,'#f0bc3e'],[2.9,.65,'#a9c77c'],[4.1,1.15,'#ecc13c'],[5.3,.8,'#9db867'],[.2,1.2,'#eeb739']]){const n=new T.Vector3(Math.sin(t)*Math.cos(a),Math.cos(t),Math.sin(t)*Math.sin(a));const spot=puff(head,c,.78*n.x,.04+Math.max(0,Math.sin(a))*.25+(.75-Math.max(0,Math.sin(a))*.25)*n.y,.6*n.z,.12,.145,.012,'egg-shell-spot');spot.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),n)}
  puff(head,'#f3c245',0,.77,-.03,.1,.14,.1,'egg-crest');
 }else{const skull=shape(head,star,skin,.56,id+'-star-head');if(!pink){
  const paint=(x,y)=>Math.max(T.MathUtils.smoothstep(y,.62,.63),1-T.MathUtils.smoothstep(Math.pow((Math.abs(x)-.72)/.15,2)+Math.pow((y-.29)/.19,2),.97,1.03));const painted=paintedMesh(skull.geometry,paint);skull.material=painted.material;}}
 // Side cheek patches sit flush against each head, retaining a clean back view.
 if(!rex)for(const s of [-1,1]){const cheek=puff(head,cream,s*.62,-.29,.22,.13,.17,.11,'cream-cheek');cheek.rotation.y=s*.55}
 const eyes=[];
 for(const s of [-1,1]){
  const eye=new T.Group();head.add(eye);eye.position.set(s*(rex?.265:.28),rex?.09:-.015,rex?.477:.514);eye.rotation.y=s*.22;eyes.push(eye);
  puff(eye,rex?'#497c51':'#aa7543',0,0,0,.176,.202,.043,'eye-outline');
  puff(eye,'#fffdf4',0,0,.025,.16,.186,.039,'eye-white');
  puff(eye,rex?'#72934f':'#9b6234',s*-.012,-.012,.055,.122,.153,.029,'iris');
  puff(eye,'#523b29',s*-.012,-.012,.077,.079,.112,.018,'pupil');
  puff(eye,'#ffffff',-.035,.052,.094,.039,.046,.009,'eye-highlight');puff(eye,'#ffe5ac',.04,-.064,.095,.016,.019,.007);
  if(pink){curve(head,[[s*.39,.13,.52],[s*.44,.17,.5],[s*.47,.22,.46]],'#855041',.022);}
  if(rex){const brow=puff(head,accent,s*.27,.32,.46,.22,.063,.073,'trex-brow');brow.rotation.z=s*.3;}
  else{const brow=puff(head,pink?'#cb7685':'#bc8039',s*.28,.265,.47,.085,.025,.024);brow.rotation.z=-s*.18;}
  const blush=puff(head,pink?'#e67f94':rex?'#5a9f76':'#efae6d',s*(rex?.48:.43),-.22,rex?.51:.46,.085,.052,.018,'blush');blush.rotation.y=s*.35;
 }
 if(rex){for(const s of [-1,1]){puff(head,'#3f7d5c',s*.2,-.16,.715,.045,.028,.014,'nostril');const fang=new T.Mesh(new T.ConeGeometry(.055,.14,16),mat('#fff2d9'));fang.rotation.z=Math.PI;fang.position.set(s*.39,-.38,.65);head.add(fang)}curve(head,[[-.39,-.4,.65],[-.2,-.435,.71],[0,-.44,.74],[.2,-.435,.71],[.39,-.4,.65]],'#4d8062',.013)}
 else{
  puff(head,cream,0,-.34,.5,.25,.19,.105,'muzzle');
  for(const s of [-1,1])puff(head,'#8a5831',s*.05,-.245,.593,.021,.017,.012,'nostril');
  if(egg)curve(head,[[-.12,-.365,.592],[0,-.41,.615],[.12,-.365,.592]],'#88552f',.014);
  else{const mouth=shape(head,[[-.13,.035],[0,.015],[.13,.035],[.09,-.06],[0,-.085],[-.09,-.06]],'#90473a',.014,'happy-mouth');mouth.position.set(0,-.345,.607);puff(head,'#f79d9c',0,-.415,.617,.075,.029,.008,'tongue');puff(head,'#fff9e9',0,-.335,.618,.09,.022,.009,'smile')}
 }
 puff(body,skin,0,1.04,0,rex?.43:.35,rex?.56:.43,rex?.36:.29,'round-torso');puff(body,skin,0,1.45,0,.21,.2,.22,'neck');
 if(rex)puff(body,cream,0,1.06,.307,.31,.42,.065,'trex-belly');
 if(!pink&&!rex)for(const s of [-1,1])puff(body,accent,s*.3,1.15,.1,.055,.11,.14,'body-spot');
 if(pink){
  // Rounded bell dress, gold hem and raised heart appliqués.
  const dressGeo=new T.LatheGeometry([new T.Vector2(.27,1.32),new T.Vector2(.29,1.22),new T.Vector2(.36,1.05),new T.Vector2(.49,.83),new T.Vector2(.56,.74),new T.Vector2(.56,.69),new T.Vector2(.5,.67)],64);const dress=new T.Mesh(dressGeo,mat('#fff0df'));dress.material.side=T.DoubleSide;body.add(dress);dress.name='alkong-bell-dress';
  const hem=[];for(let i=0;i<=64;i++){const a=i/64*Math.PI*2;hem.push([Math.cos(a)*.54,.695,Math.sin(a)*.54])}curve(body,hem,'#bc8a4c',.025);
  for(const s of [-1,1])curve(body,[[s*.25,1.33,.12],[s*.21,1.4,.23],[s*.15,1.31,.29]],'#b79250',.027);
  for(const [x,y,z,size] of [[.19,.9,.455,.15],[-.26,.77,.44,.1],[-.12,1.13,.325,.065]]){const heart=shape(body,[[0,-1],[-.9,-.05],[-1,.5],[-.55,.85],[0,.45],[.55,.85],[1,.5],[.9,-.05]],'#e281a0',.08,'dress-heart');heart.scale.set(size,size,size);heart.position.set(x,y,z)}
 }
 const tail=new T.Group();if(pink)tail.scale.setScalar(.6);tail.position.set(0,.75,-.2);body.add(tail);tail.name=id+'-tail';
 // Tapered swept tail with a genuine rounded back profile.
 const tailPath=new T.CatmullRomCurve3([new T.Vector3(0,0,0),new T.Vector3(.13,-.08,-.36),new T.Vector3(.45,-.12,-.7),new T.Vector3(.77,-.04,-.91),new T.Vector3(.98,.18,-.98)]);
 const geo=new T.TubeGeometry(tailPath,44,1,18,false),p=geo.attributes.position;
 for(let i=0;i<p.count;i++){const u=Math.floor(i/19)/44,center=tailPath.getPointAt(u),r=(rex?.24:pink?.12:.18)*(1-u)+.025;p.setXYZ(i,center.x+(p.getX(i)-center.x)*r,center.y+(p.getY(i)-center.y)*r,center.z+(p.getZ(i)-center.z)*r)}geo.computeVertexNormals();const tm=new T.Mesh(geo,mat(skin));tail.add(tm);puff(tail,skin,.98,.18,-.98,.035,.035,.035);
 if(!pink&&!rex)for(const u of [.52,.76]){const pos=tailPath.getPointAt(u);puff(tail,accent,pos.x,pos.y+.09,pos.z,.1,.045,.1,'tail-spot')}
 if(rex){for(let i=0;i<5;i++){const spike=puff(body,accent,0,2.69-i*.33,-.22-i*.066,.09,.13,.13,'back-spine');if(i===0)spike.position.z=-.14}for(const u of [.35,.55,.75,.9]){const pos=tailPath.getPointAt(u);puff(tail,accent,pos.x,pos.y+.1,pos.z,.08,.12,.08,'tail-spine')}}
 const arms=[-1,1].map(s=>{const g=new T.Group();g.position.set(s*(rex?.38:.3),1.35,0);body.add(g);puff(g,skin,s*.08,-.2,.015,.115,rex?.23:.27,.13);puff(g,skin,s*.12,-.39,.06,.14,.14,.13);for(let j=0;j<3;j++)puff(g,skin,s*(.07+j*.045),-.46,.13,.034,.058,.037);g.rotation.z=s*(pink?.2:.06);return g});
 const feet=[-1,1].map(s=>{const g=new T.Group();g.position.set(s*(rex?.23:.19),.39,0);body.add(g);puff(g,skin,0,0,0,rex?.17:.125,.3,.15);puff(g,skin,s*.025,-.23,.1,rex?.24:.185,.13,.25);if(rex)for(let j=0;j<3;j++)puff(g,cream,(j-1)*.11,-.245,.3,.045,.037,.066);return g});
 const shadow=new T.Mesh(new T.CircleGeometry(.6,40),new T.MeshBasicMaterial({color:'#496142',transparent:true,opacity:.15,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.05;root.add(shadow);
 function animate(t,moving,phase,waving){body.position.y=moving?Math.abs(Math.sin(phase))*.045:Math.sin(t*2)*.012;body.rotation.z=moving?Math.sin(phase)*.02:0;head.rotation.z=Math.sin(t*1.3)*.02;head.rotation.y=Math.sin(t*.7)*.025;tail.rotation.y=Math.sin(t*2.4)*.12;eyes.forEach(e=>e.scale.y=t%5>4.8?Math.max(.12,Math.abs(t%5-4.9)*10):1);arms.forEach((a,i)=>{a.rotation.x=moving?Math.sin(phase+i*Math.PI)*.4:0;a.rotation.z=i===1&&waving?2+Math.sin(t*12)*.18:(i?1:-1)*(pink?.2:.06)});feet.forEach((f,i)=>{f.position.z=moving?Math.sin(phase+i*Math.PI)*.2:0;f.position.y=.39+(moving?Math.max(0,Math.sin(phase+i*Math.PI))*.12:0)})}
 return {root,body,animate};
}
