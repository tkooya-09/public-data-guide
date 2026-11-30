import {attachSculpt,animateSculptActor} from './sculpt-models.js?v=24';
import * as T from './three.module.js';
import {toWorld} from './layout.js';
// Shared geometries and materials keep twenty roaming neighbours inexpensive.
export function createBandits(scene,world,wallet,onHit){
 const sphere=new T.SphereGeometry(1,16,12),mats=new Map();
 const mat=c=>{if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.8}));return mats.get(c)};
 function part(p,c,x,y,z,a,b,d){const o=new T.Mesh(sphere,mat(c));o.position.set(x,y,z);o.scale.set(a,b,d);p.add(o);return o}
 const safe=(x,z)=>world.allowed(x,z)&&Math.hypot(x-world.start.x,z-world.start.z)>13&&[...world.doors,...world.landmarks].every(d=>Math.hypot(x-d.x,z-d.z)>6);
 const actors=[];
 for(let i=0;i<20;i++){
  const desired=toWorld(i%2?680:340,65+Math.floor(i/2)*130);let home=null;
  for(let r=0;r<24&&!home;r+=1.5)for(let a=0;a<Math.PI*2;a+=Math.PI/12){const x=desired.x+Math.cos(a)*r,z=desired.z+Math.sin(a)*r;if(safe(x,z)){home={x,z};break}}
  if(!home)throw Error('No safe bandit territory '+i);
  const root=new T.Group(),body=new T.Group();root.add(body);root.position.set(home.x,0,home.z);scene.add(root);
  const mouse=i%2===0,skin=mouse?'#94847f':'#79534a';
  part(body,skin,0,.7,0,.39,.47,.31);part(body,'#29334f',0,.91,.01,.4,.29,.32);
  if(!mouse)for(const y of [.76,.94,1.12])part(body,'#d9d9e4',0,y,.03,.395,.045,.32);
  part(body,skin,0,1.58,0,.53,.5,.43);
  if(mouse)for(const s of [-1,1]){part(body,skin,s*.43,1.97,0,.27,.31,.13);part(body,'#e6a293',s*.43,1.97,.105,.19,.23,.035)}
  part(body,'#26262a',0,1.61,.34,.53,.17,.13);
  for(const s of [-1,1]){part(body,'#fff1df',s*.2,1.63,.454,.097,.114,.032);part(body,'#49382e',s*.2,1.63,.482,.062,.078,.019);part(body,'#ffffff',s*.2-.018,1.66,.5,.019,.025,.009);part(body,'#e5a08e',s*.34,1.36,.345,.075,.038,.02)}
  part(body,'#c5a28e',0,1.32,.37,.24,.17,.12);part(body,'#80504a',0,1.4,.482,.065,.042,.025);
  if(mouse)part(body,'#fff5dd',0,1.22,.477,.04,.045,.02);
  part(body,'#26324f',0,2.01,-.02,.28,.23,.25);
  for(const y of [2.05,2.15]){const r=y===2.05?.25:.19;const ring=new T.Mesh(new T.TorusGeometry(r,.025,6,20),mat('#d7d8e3'));ring.rotation.x=Math.PI/2;ring.position.set(0,y,-.02);body.add(ring)}
  part(body,'#ad8751',.2,.93,-.34,.25,.31,.16);part(body,'#9a7746',.2,1.22,-.34,.09,.1,.07);
  const arms=[-1,1].map(s=>part(body,skin,s*.4,.79,.02,.12,.27,.13));const feet=[-1,1].map(s=>part(body,mouse?'#d49a8e':skin,s*.2,.17,.07,.17,.18,.22));
  if(mouse){const curve=new T.CatmullRomCurve3([new T.Vector3(0,.5,-.24),new T.Vector3(.42,.4,-.55),new T.Vector3(.58,.7,-.65)]);body.add(new T.Mesh(new T.TubeGeometry(curve,14,.035,6,false),mat('#d49a8e')))}
  // Each territory has a visible bush which conceals the crouching thief.
  const bush=new T.Group();bush.position.set(home.x,0,home.z);scene.add(bush);for(let n=0;n<5;n++)part(bush,n%2?'#739451':'#88a660',Math.sin(n*2.4)*.55,.43,Math.cos(n*2.4)*.45,.56,.52,.5);
  attachSculpt(body,'bandit-'+(mouse?0:1));
  actors.push({root,body,home,arms,feet,mode:'hide',timer:2+i*.7,angle:i*2.4,cool:0,name:mouse?'찍이':'두리'});
 }
 let protection=5,time=0;
 function tick(dt,player,active,reduced=false){
  if(!active)return;dt=Math.max(0,Math.min(.06,dt));time+=dt;protection=Math.max(0,protection-dt);
  for(const a of actors){a.timer-=dt;a.cool=Math.max(0,a.cool-dt);const p=a.root.position,dist=Math.hypot(player.x-p.x,player.z-p.z),homeDist=Math.hypot(player.x-a.home.x,player.z-a.home.z);
   if(a.mode==='return'&&a.timer<=0){p.set(a.home.x,0,a.home.z);a.mode='hide';a.timer=6}
   if(a.mode==='hide'){a.body.position.y=-1.55;if(a.timer<=0&&homeDist<10&&protection<=0){a.mode='chase';a.timer=3.5}else if(a.timer<-5){a.mode='patrol';a.timer=6}continue}
   a.body.position.y=T.MathUtils.lerp(a.body.position.y,0,Math.min(1,dt*9));
   if(a.mode==='patrol'&&homeDist<8&&a.cool<=0&&protection<=0){a.mode='chase';a.timer=3.5}
   if(a.timer<=0&&a.mode!=='return'){a.mode='return';a.timer=20}
   let tx,tz,speed;
   if(a.mode==='chase'&&homeDist<11){tx=player.x;tz=player.z;speed=4.4}else if(a.mode==='return'||a.mode==='chase'){a.mode='return';tx=a.home.x;tz=a.home.z;speed=3.3}else{a.angle+=dt*.5;tx=a.home.x+Math.sin(a.angle)*3.5;tz=a.home.z+Math.cos(a.angle)*3.5;speed=1.6}
   const dx=tx-p.x,dz=tz-p.z,len=Math.hypot(dx,dz),step=Math.min(len,dt*speed);
   if(len>.1){const nx=p.x+dx/len*step,nz=p.z+dz/len*step;if(safe(nx,p.z))p.x=nx;if(safe(p.x,nz))p.z=nz;a.root.rotation.y=Math.atan2(dx,dz)}
   if(a.mode==='return'&&Math.hypot(p.x-a.home.x,p.z-a.home.z)<.35){a.mode='hide';a.timer=5+iTime(a);}
   if(a.mode==='chase'&&dist<1.05&&a.body.position.y>-.35&&protection<=0&&a.cool<=0){const loss=Math.floor(wallet.money*.1);if(loss>0)wallet.setMoney(wallet.money-loss);protection=8;a.cool=18;a.mode='return';a.timer=20;onHit({name:a.name,loss,balance:wallet.money})}
   animateSculptActor(a.body,dt,false,!reduced&&len>.1);
   const swing=reduced?0:Math.sin(time*9)*.16;a.arms.forEach((m,i)=>m.rotation.x=(i?1:-1)*swing);a.feet.forEach((m,i)=>m.position.z=.07+(i?1:-1)*swing);
  }
 }
 function iTime(a){return actors.indexOf(a)*.35}
 return {tick,actors};
}
