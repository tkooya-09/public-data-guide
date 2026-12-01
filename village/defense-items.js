import * as T from './three.module.js';
import {roundedBoxGeometry} from './soft-shapes.js?v=3';
export const BAGS=[{name:'작은 소풍 가방',capacity:4,cost:100},{name:'튼튼한 여행 가방',capacity:8,cost:250},{name:'대형 탐험 가방',capacity:16,cost:600},{name:'특대 수호 가방',capacity:24,cost:1000}];
export const itemSize=id=>id<5?3:id<10?2:1;
export const DEFENSE_ITEMS=[
 ['통나무 방책',250,'방벽','도둑을 막고 공격을 대신 받아요',320,0,'#ad8054'],
 ['가시 덤불벽',350,'방벽','접근한 도둑에게 지속 피해와 둔화',180,8,'#81ad65'],
 ['얼음 방벽',450,'방벽','파괴될 때 주변 도둑을 얼려요',220,0,'#93dbef'],
 ['거울 반사벽',600,'방벽','원거리 도둑의 공격 피해 30% 반사',260,0,'#acd4ed'],
 ['신기루 환영벽',500,'방벽','넓은 범위의 도둑을 붙잡아 공격을 유도',120,0,'#bd9de1'],
 ['삼베 투척망',200,'포획망','도둑 1명 이동 정지 3초',0,0,'#c7a06b'],
 ['끈적이 거미줄망',350,'포획망','주변 도둑의 이동 속도 감소',0,0,'#c69cde'],
 ['쇠사슬 포획망',450,'포획망','도둑 1명 이동 정지 5초',0,0,'#9aabba'],
 ['벼락 전류망',650,'포획망','최대 3명 연쇄 피해와 짧은 기절',0,35,'#87d9f0'],
 ['흡수 봉인망',600,'포획망','주변 도둑의 공격력과 야간 강화 억제',0,0,'#d88b8c'],
 ['강철 곰덫',300,'함정','도둑 1명에게 피해와 이동 정지',0,50,'#a5a6bb'],
 ['독침 발판',400,'함정','밟은 도둑에게 5초간 지속 피해',0,12,'#bc9b75']
].map(([name,cost,kind,text,hp,damage,color],id)=>({id,name,cost,kind,text,hp,damage,color}));
export function itemStats(id,level=0){const cfg=DEFENSE_ITEMS[id],l=Math.max(0,Math.min(5,Math.floor(level)||0));return {...cfg,level:l,maxHp:cfg.hp*(1+l*.2),damage:cfg.damage*(1+l*.2),uses:(id<5?0:id===10||id===11?2:3)+Math.floor(l/2),duration:(id===7?5:id===5?3:id===8?1:2)+l*.15,range:(id===4?6:3.2)+l*.12,costNext:l>=5?null:Math.round(cfg.cost*.4*(l+1)),cooldown:Math.max(4,7-l*.4)}}
const boxGeo=roundedBoxGeometry(.13,3),sphereGeo=new T.SphereGeometry(1,10,8),tubeGeo=new T.CylinderGeometry(1,1,1,8),coneGeo=new T.ConeGeometry(1,1,7),mats=new Map();
function material(color,alpha=1){const key=color+alpha;if(!mats.has(key))mats.set(key,new T.MeshStandardMaterial({color,roughness:.55,metalness:color==='#9aabba'?.45:.05,transparent:alpha<1,opacity:alpha}));return mats.get(key)}
export function createItemModel(id,level=0){const root=new T.Group(),cfg=DEFENSE_ITEMS[id];root.name='defense-item-'+id;
 const part=(geo,c,x,y,z,sx,sy,sz,alpha=1)=>{const m=new T.Mesh(geo,material(c,alpha));m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;root.add(m);return m};
 if(id===0){for(let x=-1.2;x<=1.3;x+=.6){const p=part(tubeGeo,cfg.color,x,1,0,.18,2,.18);p.rotation.z=.2;part(coneGeo,'#e5c28a',x-.2,2.1,0,.18,.4,.18)}for(const y of [.65,1.35]){const p=part(tubeGeo,'#7f5b38',0,y,.2,.12,3,.12);p.rotation.z=Math.PI/2}}
 else if(id===1){for(let i=0;i<8;i++){const a=i*2.4;part(sphereGeo,i%2?'#78a861':'#9bb96b',Math.cos(a),.8+(i%2)*.4,Math.sin(a)*.4,.7,.8,.7);part(coneGeo,'#e1a4aa',Math.cos(a)*1.4,1.5,Math.sin(a)*.7,.14,.4,.14)}}
 else if(id===2){for(let i=-1;i<=1;i++){const m=part(boxGeo,i%2?'#9bdff3':'#b6eff6',i*.85,1.1,0,.92,2.2+(i===0?.4:0),.65,.8);m.rotation.z=i*.08}}
 else if(id===3){part(boxGeo,'#6fa0bc',0,1.2,0,3,2.4,.35);part(boxGeo,'#b9e5f1',0,1.2,.22,2.6,2,.12,.7);for(const x of [-1.25,1.25])for(const y of [.3,2.1])part(sphereGeo,'#e4e9f7',x,y,.32,.12,.12,.12)}
 else if(id===4){for(let y=0;y<3;y++)for(let x=0;x<4;x++)part(boxGeo,'#bb93da',(x-1.5)*.7+(y%2)*.15,.35+y*.65,0,.65,.6,.55,x===0?.35:.8)}
 else if(id<10){for(const x of [-1.4,1.4])part(tubeGeo,'#6f7d8d',x,.8,0,.08,1.6,.08);for(let i=-2;i<=2;i++){for(const flip of [false,true]){const line=part(tubeGeo,cfg.color,flip?i*.5:0,.75,flip?0:i*.45,.045,2.8,.045);line.rotation[flip?'x':'z']=Math.PI/2}}if(id===8){for(const x of [-1,1])part(coneGeo,'#fff2a3',x,1.2,0,.2,.7,.12)}if(id===9)part(boxGeo,'#ffdb8a',0,1,0,.55,.8,.1);if(id===6)for(const x of [-.8,.8])part(sphereGeo,'#bd83d6',x,.9,.3,.2,.2,.2)}
 else if(id===10){const ring=new T.Mesh(new T.TorusGeometry(1,.12,6,16),material(cfg.color));ring.rotation.x=Math.PI/2;ring.position.y=.2;root.add(ring);for(let i=0;i<12;i++){const a=i*Math.PI/6;part(coneGeo,cfg.color,Math.cos(a),.45,Math.sin(a),.14,.5,.14)}part(tubeGeo,'#d5d2dc',0,.16,0,.5,.12,.5)}
 else{part(boxGeo,'#a87d54',0,.18,0,2.6,.35,2);for(const x of [-.8,0,.8])for(const z of [-.55,.55])part(coneGeo,'#bac0cf',x,.65,z,.13,.7,.13)}
 if(level){const trim=new T.Mesh(new T.TorusGeometry(1.7,.04+level*.008,5,24),material(level>=3?'#eec36d':'#c5d6d0'));trim.rotation.x=Math.PI/2;trim.position.y=.12;root.add(trim);for(let i=0;i<level;i++)part(sphereGeo,'#ffd67a',(i-(level-1)/2)*.25,.25,1.65,.08,.08,.08)}
 return root;
}
export function createDefenseItems({scene,world,wallet,enemies,state,notify,changed=()=>{}}){
 const items=[];let serial=0;const hasFight=p=>enemies.some(e=>e.hp>0&&Math.hypot(e.x-p.x,e.z-p.z)<9);
 for(const raw of (Array.isArray(state.items)?state.items:[]).slice(0,60))if(DEFENSE_ITEMS[raw.id]){const stats=itemStats(raw.id,raw.level),item={uid:'i'+(++serial),id:raw.id,level:stats.level,hp:Math.max(0,Math.min(stats.maxHp,raw.hp??stats.maxHp)),uses:Math.max(0,Math.min(stats.uses,raw.uses??stats.uses)),assignedTo:typeof raw.assignedTo==='string'?raw.assignedTo:null,placed:!!raw.placed,x:Number(raw.x)||0,z:Number(raw.z)||0,cool:Math.max(0,Math.min(10,raw.cool||0))};if(item.placed&&!canPlace(item,item))item.placed=false;item.mesh=createItemModel(item.id,item.level);item.mesh.position.set(item.x,0,item.z);item.mesh.visible=item.placed;scene.add(item.mesh);items.push(item)}
 // Preserve existing inventories when introducing capacity limits.
 if(!Number.isInteger(state.bagLevel)||state.bagLevel< -1||state.bagLevel>=BAGS.length){const used=items.filter(i=>!i.placed).reduce((n,i)=>n+itemSize(i.id),0);state.bagLevel=used?(BAGS.findIndex(b=>b.capacity>=used)===-1?3:BAGS.findIndex(b=>b.capacity>=used)):-1}
 function bagInfo(){const cfg=BAGS[state.bagLevel];return {level:state.bagLevel,name:cfg?.name||'가방 없음',capacity:cfg?.capacity||0,used:items.filter(i=>!i.placed).reduce((n,i)=>n+itemSize(i.id),0)}}
 function canBuy(id){const b=bagInfo();return !!DEFENSE_ITEMS[id]&&b.level>=0&&b.used+itemSize(id)<=b.capacity&&items.length<60}
 function buyBag(level){const cfg=BAGS[level];if(!cfg||level<=state.bagLevel||wallet.money<cfg.cost)return false;wallet.setMoney(wallet.money-cfg.cost);state.bagLevel=level;changed();return true}
 function pack(uid){const item=items.find(i=>i.uid===uid),b=bagInfo();if(!item||!item.placed||hasFight(item)||b.used+itemSize(item.id)>b.capacity)return false;item.placed=false;item.mesh.visible=false;changed();return true}
 function snapshot(){return items.map(({uid,id,level,hp,uses,assignedTo,placed,x,z,cool})=>({uid,id,level,hp,uses,assignedTo,placed,x,z,cool}))}
 function canPlace(item,p){return Number.isFinite(p.x)&&Number.isFinite(p.z)&&world.allowed(p.x,p.z)&&[[-1,0],[1,0],[0,-1],[0,1]].every(([x,z])=>world.allowed(p.x+x*1.6,p.z+z*1.6))&&!items.some(o=>o!==item&&o.placed&&Math.hypot(o.x-p.x,o.z-p.z)<3.5)&&![...world.doors,...world.landmarks].some(d=>Math.hypot(d.x-p.x,d.z-p.z)<3)}
 function buy(id,free=false){const cfg=DEFENSE_ITEMS[id];if(!cfg||(!free&&wallet.money<cfg.cost)||!canBuy(id))return false;const stats=itemStats(id),item={uid:'i'+(++serial),id,level:0,hp:stats.maxHp,uses:stats.uses,assignedTo:null,placed:false,x:0,z:0,cool:0,mesh:createItemModel(id)};item.mesh.visible=false;scene.add(item.mesh);if(!free)wallet.setMoney(wallet.money-cfg.cost);items.push(item);changed();return item.uid}
 function place(uid,p){const item=items.find(i=>i.uid===uid);if(!item||!canPlace(item,p)||(item.placed&&hasFight(item)))return false;item.assignedTo=null;item.placed=true;item.x=p.x;item.z=p.z;item.mesh.position.set(p.x,0,p.z);item.mesh.visible=true;changed();return true}
 function upgrade(uid){const item=items.find(i=>i.uid===uid);if(!item)return false;const old=itemStats(item.id,item.level);if(old.costNext===null||wallet.money<old.costNext)return false;wallet.setMoney(wallet.money-old.costNext);item.level++;const next=itemStats(item.id,item.level);item.hp+=next.maxHp-old.maxHp;item.uses+=next.uses-old.uses;scene.remove(item.mesh);item.mesh=createItemModel(item.id,item.level);item.mesh.position.set(item.x,0,item.z);item.mesh.visible=item.placed;scene.add(item.mesh);changed();return true}
 function freeze(e,duration,clock){if((e.itemImmune||0)>clock)return;e.stun=Math.max(e.stun||0,clock+duration/(1+Math.max(0,e.level-1)*.12));e.itemImmune=e.stun+3}
 function tick(dt,clock){for(const e of enemies){if(e.hp>0&&e.itemPoisonUntil>clock)e.hp-=dt*(e.itemPoisonDamage||0)}for(const item of items){if(!item.placed)continue;const stats=itemStats(item.id,item.level);item.cool=Math.max(0,item.cool-dt);const targets=enemies.filter(e=>e.hp>0&&!e.landing&&Math.hypot(e.x-item.x,e.z-item.z)<stats.range);if(item.id===1){for(const e of targets){e.hp-=stats.damage*dt;e.slow=Math.max(e.slow||0,clock+.4)}}if(item.id<5||!targets.length||item.cool>0||item.uses<=0)continue;item.cool=stats.cooldown;item.uses--;const affected=targets.slice(0,[5,7,10,11].includes(item.id)?1:3+(item.level===5?1:0));for(const e of affected){if([5,7,8,10].includes(item.id))freeze(e,stats.duration,clock);if(item.id===6)e.slow=Math.max(e.slow||0,clock+5+item.level*.3);if(item.id===9)e.itemWeakenUntil=clock+5+item.level*.3;if([8,10].includes(item.id))e.hp-=stats.damage;if(item.id===11){e.itemPoisonUntil=clock+5;e.itemPoisonDamage=stats.damage}}item.mesh.rotation.y+=.2;changed()}}
 function block(e,clock,night){const wall=items.find(i=>i.placed&&i.id<5&&i.hp>0&&Math.hypot(e.x-i.x,e.z-i.z)<itemStats(i.id,i.level).range);if(!wall)return false;if(e.attack<=0){const damage=(7+e.level*3)*(e.itemWeakenUntil>clock?.7:(night?2:1));wall.hp-=damage;e.attack=1.2;e.mesh.userData.attackMotion=.3;if(wall.id===3&&e.id===5)e.hp-=damage*(.3+wall.level*.03);if(wall.hp<=0&&wall.id===2)for(const other of enemies)if(Math.hypot(other.x-wall.x,other.z-wall.z)<5)freeze(other,itemStats(wall.id,wall.level).duration,clock);changed()}return true}
 function cleanup(){for(let i=items.length-1;i>=0;i--)if(items[i].id<5?items[i].hp<=0:items[i].uses<=0){scene.remove(items[i].mesh);notify(DEFENSE_ITEMS[items[i].id].name+' 소모','상점에서 다시 구매할 수 있어요.');items.splice(i,1);changed()}}
 function draw(c,w,h,large,projection){for(const item of items){if(!item.placed)continue;const p=projection.point(item.x,item.z);c.save();c.fillStyle=DEFENSE_ITEMS[item.id].color;c.strokeStyle='#654d34';c.lineWidth=1.5;const size=large?8:3;c.fillRect(p.x-size,p.y-size,size*2,size*2);c.strokeRect(p.x-size,p.y-size,size*2,size*2);if(large){c.font='bold 10px sans-serif';c.textAlign='center';c.fillStyle='#312f32';c.fillText(String(item.id+1),p.x,p.y+3);if(item.level)c.fillText('+'+item.level,p.x,p.y-10)}c.restore()}}
 return {grant:id=>buy(id,true),items,bagInfo,buyBag,canBuy,pack,snapshot,buy,place,upgrade,tick,block,cleanup,draw,canPlace};
}
let portraitsCache;
export function itemPortraits(){if(portraitsCache)return portraitsCache;const renderer=new T.WebGLRenderer({alpha:true,antialias:true});renderer.setSize(128,128);renderer.outputColorSpace=T.SRGBColorSpace;const scene=new T.Scene(),camera=new T.PerspectiveCamera(38,1,.1,30);scene.add(new T.HemisphereLight('#fff8e7','#9fbdb2',3));const light=new T.DirectionalLight('#fff1df',3);light.position.set(3,6,5);scene.add(light);camera.position.set(4,4,6);camera.lookAt(0,1,0);try{return portraitsCache=DEFENSE_ITEMS.map(c=>{const mesh=createItemModel(c.id);scene.add(mesh);renderer.render(scene,camera);const url=renderer.domElement.toDataURL();scene.remove(mesh);return url})}finally{renderer.dispose();renderer.forceContextLoss()}}
