import {createBossSkills} from './boss-skills.js?v=86';
import {createCombatFeedback,bossAttackStep} from './combat-feedback.js?v=86';
import {combatSound} from './combat-audio.js?v=85';
import {createEnemyModel} from './enemy-models.js?v=85';
import {enemySize,enemyRegalia,RANKS} from './enemy-style.js?v=72';
import {BOSSES,createBossCreature} from './boss-creatures.js?v=86';
import * as T from './three.module.js';
import {toWorld} from './layout.js';
// Shared geometries and materials keep twenty roaming neighbours inexpensive.
export function createBandits(scene,world,wallet,onHit,{state={},onDefeat=()=>{},save=()=>{},notify=()=>{}}={}){
 const feedback=createCombatFeedback(scene),skills=createBossSkills(scene,{notify,sound:combatSound});
 const sphere=new T.SphereGeometry(1,16,12),mats=new Map();
 const mat=c=>{if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.8}));return mats.get(c)};
 function part(p,c,x,y,z,a,b,d){const o=new T.Mesh(sphere,mat(c));o.position.set(x,y,z);o.scale.set(a,b,d);p.add(o);return o}
 const safe=(x,z)=>world.allowed(x,z)&&Math.hypot(x-world.start.x,z-world.start.z)>13&&[...world.doors,...world.landmarks].every(d=>Math.hypot(x-d.x,z-d.z)>6);
 const actors=[];
 for(let i=0;i<20;i++){
  const desired=toWorld(i%2?680:340,65+Math.floor(i/2)*130);let home=null;
  for(let r=0;r<24&&!home;r+=1.5)for(let a=0;a<Math.PI*2;a+=Math.PI/12){const x=desired.x+Math.cos(a)*r,z=desired.z+Math.sin(a)*r;if(safe(x,z)){home={x,z};break}}
  if(!home)throw Error('No safe bandit territory '+i);
  const plants=(world.treasurePlants||world.tacticalTrees||[]).map(p=>({x:p.x+1.6,z:p.z})).filter(p=>safe(p.x,p.z)&&actors.every(a=>Math.hypot(a.home.x-p.x,a.home.z-p.z)>5)).sort((a,b)=>Math.hypot(a.x-home.x,a.z-home.z)-Math.hypot(b.x-home.x,b.z-home.z));if(plants[0])home=plants[0];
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
  const bossId=i>=11?i-11:null,boss=bossId===null?null:BOSSES[bossId];const kind=i%8;if(!boss){body.clear();body.add(createEnemyModel(['mouse','mole','squirrel','fox','wolf','lion','bear','bird'][kind]))}if(boss){body.clear();body.add(createBossCreature(bossId))}const level=boss?boss.level:i>=8?3:1+Math.floor(i/4),rank=boss?.rank||(level>=3?'elite':'normal');const baseHp=level===3?180:level===2?110:65;root.scale.setScalar(!boss&&kind<2?1.02:enemySize(boss?.hp||baseHp,level));if(!boss)enemyRegalia(root,rank,kind);
  const bar=new T.Mesh(new T.PlaneGeometry(1,.1),new T.MeshBasicMaterial({color:RANKS[rank].color,side:T.DoubleSide}));bar.position.y=boss?3.15:2.65;root.add(bar);const old=state.wildBandits?.find(a=>a.uid==='wild'+i),maxHp=boss?boss.hp:level===3?180:level===2?110:65;
  actors.push({uid:'wild'+i,root,mesh:root,body,home,arms,feet,bar,bossId,boss:!!boss,rank,lossRate:boss?.loss||(.03+level*.025),speed:boss?.speed,level,maxHp,hp:Number.isFinite(old?.hp)&&(!boss||old.bossId===bossId)?Math.max(0,Math.min(maxHp,old.hp/(old.maxHp||(boss?[650,480,320,370,750,620,700,530,400][bossId]:i>=8?110:65))*maxHp)):maxHp,heartHits:boss?boss.hits:level===3?6:level===2?4:3,respawn:old?.hp===0?Math.max(1,Math.min(60+level*10,old.respawn||60)):0,mode:'hide',landing:1,timer:2+i*.7,angle:i*2.4,cool:0,temper:boss?.temper||['ambush','retaliate','aggressive'][i%3],name:boss?.name||['찍이','두리','다람이','여우니','늑대장','사자왕','곰이','새새'][kind],get x(){return root.position.x},get z(){return root.position.z}});
 }
 let protection=5,time=0;
 function snapshot(){state.wildBandits=actors.map(a=>({uid:a.uid,bossId:a.bossId,maxHp:a.maxHp,hp:a.hp,respawn:a.respawn}))}
 function tick(dt,player,active,reduced=false){
  if(!active)return;dt=Math.max(0,Math.min(.06,dt));time+=dt;feedback.tick(dt);protection=Math.max(0,protection-dt);
  for(const a of actors){
   if(a.hp<=0){skills.remove(a);feedback.clearWarning(a.uid);if(a.respawn<=0){feedback.defeat(a.root,a.boss);combatSound('defeat',a.root.position,a.boss)}a.root.visible=false;a.landing=1;if(a.respawn<=0){a.respawn=60+a.level*10;onDefeat({...a,x:a.x,z:a.z,wild:true});snapshot();save()}else{a.respawn-=dt;if(a.respawn<=0){a.hp=a.maxHp;a.previousHp=a.maxHp;a.windup=0;a.mode='hide';a.timer=5;a.root.position.set(a.home.x,0,a.home.z)}}continue}
   const p=a.root.position,d=Math.hypot(player.x-p.x,player.z-p.z),homeDist=Math.hypot(player.x-a.home.x,player.z-a.home.z);a.timer-=dt;a.cool=Math.max(0,a.cool-dt);
   const hurt=a.hp<(a.previousHp??a.hp);a.previousHp=a.hp;
   if(hurt){combatSound('hit',a.root.position,a.boss);a.mode='chase';a.timer=8;a.body.children[0].userData.hitMotion=.32}
   if(a.mode==='hide'){a.root.visible=false;a.landing=1;if(a.timer<=0){a.mode='patrol';a.timer=6+actors.indexOf(a)%7}else continue}
   a.root.visible=true;a.landing=0;a.body.position.y=0;a.bar.scale.x=Math.max(.01,a.hp/a.maxHp);
   const trigger=a.temper==='aggressive'?10:a.temper==='ambush'?3:0;
   if(a.mode==='patrol'&&d<trigger&&a.cool<=0){a.mode='chase';a.timer=8}
   if(a.timer<=0&&!a.skillCast&&a.mode!=='return'){a.mode='return';a.timer=15}
   let tx,tz,speed;
   if(a.mode==='chase'&&homeDist<18){tx=player.x;tz=player.z;speed=a.speed||(3.4+a.level*.45)}
   else if(a.mode==='return'||a.mode==='chase'){a.mode='return';tx=a.home.x;tz=a.home.z;speed=3}
   else{a.angle+=dt*.5;tx=a.home.x+Math.sin(a.angle)*3;tz=a.home.z+Math.cos(a.angle)*3;speed=1.5}
   const ready=a.mode==='chase'&&protection<=0&&a.cool<=0;
   const attack=a.boss?skills.step(a,dt,player,ready):bossAttackStep(a,dt,d,ready);
   a.body.children[0].userData.windupProgress=attack.progress;
   if(!a.boss&&attack.progress!==undefined){feedback.warning(a.uid,p,attack.radius,attack.progress);if(attack.started)combatSound('warning',p,true)}else feedback.clearWarning(a.uid);
   const dx=tx-p.x,dz=tz-p.z,len=Math.hypot(dx,dz),step=Math.min(len,dt*speed);
   if(len>.1&&attack.progress===undefined&&!attack.finished){const nx=p.x+dx/len*step,nz=p.z+dz/len*step;if(safe(nx,p.z))p.x=nx;if(safe(p.x,nz))p.z=nz;a.root.rotation.y=Math.atan2(dx,dz)}
   if(a.mode==='return'&&!a.skillCast&&(Math.hypot(p.x-a.home.x,p.z-a.home.z)<.4||a.timer<=0)){p.set(a.home.x,0,a.home.z);a.mode='hide';a.landing=1;a.root.visible=false;a.timer=5+actors.indexOf(a)%12}
   if(attack.finished){a.actionAttack=.55}
   if(a.mode==='chase'&&attack.strike&&protection<=0){combatSound('attack',p,a.boss);a.actionAttack=.55;const loss=Math.floor(wallet.money*a.lossRate);wallet.setMoney(wallet.money-loss);protection=8;a.cool=15;a.mode='return';a.timer=15;onHit({damage:Math.round((a.rank==='final'?38:a.rank==='boss'?26:a.rank==='mini'?16:8+a.level*2)*(attack.power||1)),name:a.name+' Lv.'+a.level,loss,balance:wallet.money})}
   a.actionAttack=Math.max(0,(a.actionAttack||0)-dt);
   a.body.children[0]?.userData.animate?.(time,!reduced&&len>.1&&attack.progress===undefined,!reduced&&a.actionAttack>0);
   if(len>.1&&attack.progress===undefined&&Math.floor(time*(a.boss?2:3))!==a.lastFoot){a.lastFoot=Math.floor(time*(a.boss?2:3));combatSound('step',p,a.boss)}
  }snapshot();
 }
 snapshot();return {tick,actors,snapshot};
}
