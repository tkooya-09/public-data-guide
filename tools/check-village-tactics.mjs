import assert from 'node:assert/strict';
const {createCanvas}=await import(process.env.CANVAS_MODULE||'@napi-rs/canvas');
import * as T from '../village/three.module.js';
import {createLandscape} from '../village/landscape.js';
import {createDefense} from '../village/defense.js';
import {createWallet} from '../village/wallet.js';
import {HABITATS,HEALTH} from '../village/guardian-tactics.js';
const nodes=[];globalThis.document={body:{append(){}},createElement(tag){if(tag==='canvas')return createCanvas(768,128);const e={children:[],append(...v){this.children.push(...v)},replaceChildren(){this.children=[]},showModal(){this.open=true},close(){this.open=false},addEventListener(){},setAttribute(){}};nodes.push(e);return e}};globalThis.addEventListener=()=>{};
const store=new Map(),storage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},scene=new T.Scene(),world=createLandscape(scene,storage),wallet=createWallet(storage);wallet.setMoney(100000);
const config={scene,world,wallet,storage,notify(){},onNight(){}};let recruited=[];const d=createDefense({...config,onDeploy:uid=>recruited.push(uid)});
d.shop();const dialog=nodes.find(n=>n.className==='defense-dialog');const animalPane=dialog.children.find(n=>n.id==='shop-animals'),itemPane=dialog.children.find(n=>n.id==='shop-items'),tabs=dialog.children.find(n=>n.className==='shop-tabs');assert.equal(animalPane.children[0].children.length,12);assert.equal(itemPane.children.find(n=>n.className==='shop-grid').children.length,12);assert.equal(animalPane.hidden,false);assert.equal(itemPane.hidden,true);tabs.children[1].onclick();assert.equal(animalPane.hidden,true);assert.equal(itemPane.hidden,false);tabs.children[0].onclick();for(let id=0;id<12;id++)dialog.children.find(n=>n.id==='shop-animals').children[0].children[id].onclick();assert.equal(recruited.length,12);assert.equal(dialog.open,false);assert.equal(d.guards.length,12);for(const g of d.guards){assert(d.tactics.accepts(g.id,g.mesh.position.x,g.mesh.position.z));assert.equal(g.hp,HEALTH[g.id]);}
const rabbit=d.guards.find(g=>g.id===3);d.selectGuard(rabbit.uid);const pos=rabbit.mesh.position.clone();assert(!d.placeGuard({x:-58,z:20}));assert(rabbit.mesh.position.equals(pos));const p=d.tactics.nearest(3,{x:0,z:0});assert(d.placeGuard(p));assert(d.setPatrolRadius(4));assert(!d.setPatrolRadius(100));
const starts=d.guards.map(g=>g.mesh.position.clone());for(let i=0;i<1200;i++){d.tick(.05,true);for(const g of d.guards){assert(d.tactics.accepts(g.id,g.mesh.position.x,g.mesh.position.z),g.id+' escaped terrain');assert(Math.hypot(g.mesh.position.x-g.anchor.x,g.mesh.position.z-g.anchor.z)<=g.radius+.001,g.id+' escaped radius')}}
for(const id of [3,4,6,8]){const g=d.guards.find(g=>g.id===id);assert(g.mesh.position.distanceTo(starts[id])>.1,'guardian '+id+' should patrol')}
assert.equal(HABITATS[4],'lake');assert.equal(HABITATS[6],'road');assert.equal(HABITATS[8],'forest');
const projection=d.tactics.projection(660,900,true),point=projection.point(p.x,p.z),back=projection.world(point.x,point.y);assert(Math.hypot(back.x-p.x,back.z-p.z)<1e-8);d.drawTactics(createCanvas(660,900).getContext('2d'),660,900,true);
console.log('PASS: all 12 terrain restrictions, immediate placement callback, 60-second bounded patrol, radius controls and map projection.');
const make=(data)=>{store.clear();if(data)store.set('hwaseong:defense:v1',JSON.stringify({rules:2,time:100,wave:0,busWave:999,hp:100,cities:100,owned:[],guardians:[],ships:[],enemies:[],...data}));return createDefense({...config,scene:new T.Scene()})};
const duel=make({guardians:[{uid:'g42',id:3,hp:5,x:p.x,z:p.z,anchor:p,radius:4}],enemies:[{x:p.x+.3,z:p.z,id:0,level:2,hp:999,maxHp:999,index:1,attack:0,landing:0}]});duel.selectGuard('g42');assert(!duel.placeGuard(d.tactics.nearest(3,{x:60,z:80})));duel.tick(.05,true);assert.equal(duel.guards.length,0);assert.equal(JSON.parse(store.get('hwaseong:defense:v1')).guardians.length,0);const reloaded=createDefense({...config,scene:new T.Scene()});assert.equal(reloaded.guards.length,0);
const restored=make({guardians:[{uid:'g42',id:3,hp:37,x:p.x,z:p.z,anchor:p,radius:12}]});assert.equal(restored.guards[0].hp,37);assert.equal(restored.guards[0].radius,12);assert.equal(restored.guards[0].mesh.position.x,p.x);
const lake=d.tactics.nearest(4,world.landmarks.find(x=>x.kind==='bank')),shore=world.safeSpawn({x:lake.x+13,z:lake.z});const dragonBattle=make({guardians:[{uid:'g1',id:4,hp:190,x:lake.x,z:lake.z}],enemies:[{x:shore.x,z:shore.z,id:5,level:1,hp:500,maxHp:500,index:1,attack:0,landing:0}]});dragonBattle.tick(.05,true);assert(dragonBattle.guards[0].hp<190);assert(dragonBattle.enemies[0].hp<500);
console.log('PASS: counterattack, death without resurrection, saved position/health/radius, battle movement lock, lake dragon versus ranged pirate.');
const migrated=make({rules:1,time:650,wave:2});assert.equal(migrated.state.time,390);assert.equal(migrated.state.wave,6);console.log('PASS: existing five-minute saves migrate without adding an unexpected wave.');
// Big tanks intercept attacks, absorb damage and ram without firing projectiles.
for(const id of [1,11]){const at=d.tactics.nearest(id,{x:0,z:0}),tankFight=make({guardians:[{uid:'tank',id,hp:HEALTH[id],x:at.x,z:at.z},{uid:'friend',id:3,hp:90,x:at.x,z:at.z}],enemies:[{x:at.x+.8,z:at.z,id:0,level:1,hp:500,maxHp:500,index:1,attack:0,landing:0}]});const tank=tankFight.guards[0],friend=tankFight.guards[1],pirate=tankFight.enemies[0],before=pirate.x;tankFight.tick(.05,true);assert(tank.mesh.scale.x>=1.2);assert.equal(friend.hp,90);assert(tank.hp<HEALTH[id]);assert(HEALTH[id]-tank.hp<10);assert(pirate.hp<500);assert(pirate.stun>0);assert(pirate.x>before);assert.equal(tank.ram,1);tankFight.tick(.05,true);assert(tank.mesh.rotation.x>0);assert(!tank.mesh.getObjectByName('hammer'));assert(!tank.mesh.getObjectByName('shield'));}
console.log('PASS: larger bull/pig, tank priority, damage reduction, head/snout ram animation, impact and short stun.');

// Sample both ends and the middle of the coast, then unload real crew into walkable routes.
for(const randomValue of [0,.5,.999999]){
 const original=Math.random;let raid;
 try{Math.random=()=>randomValue;raid=make({time:179.99,wave:0});raid.tick(.02,true)}finally{Math.random=original}
 const boat=raid.ships[0];assert(Math.abs(boat.dock.z-(-108+216*randomValue))<1e-6);
 boat.mesh.position.set(boat.dock.x,0,boat.dock.z);boat.arrived=true;
 for(let i=0;i<400;i++)raid.tick(.05,true);
 assert.equal(raid.enemies.length,3);
 for(const enemy of raid.enemies){assert(world.allowed(enemy.spawn.x,enemy.spawn.z));assert(enemy.path.length>0);assert(enemy.path.every(p=>world.allowed(p.x,p.z)))}
}
for(const [w,h,large] of [[700,660,true],[180,300,false]]){
 const canvas=createCanvas(w,h),ctx=canvas.getContext('2d');
 const hits=world.drawMap(ctx,{x:0,z:0},null,[],0,w,h,large);
 assert(hits.some(h=>h.d.kind==='bank'&&h.text.includes('은행')));
 world.drawBankGoal(ctx,w,h,large,76);
}
console.log('PASS: north/middle/south landings, all crew have walkable bank routes, bank objective on both maps.');

const bank=world.landmarks.find(d=>d.kind==='bank');
const tigerDefense=make({guardians:[{uid:'tiger',id:2,hp:150,weaponLevel:2,x:0,z:0}]});
tigerDefense.selectGuard('tiger');
assert(tigerDefense.placeGuard({x:bank.x,z:bank.z}));
const tiger=tigerDefense.guards[0];assert.equal(tiger.weaponLevel,2);assert.equal(tiger.radius,18);
assert(Math.hypot(tiger.mesh.position.x-bank.x,tiger.mesh.position.z-bank.z)<.01);
const bankBuilding=world.layout.find(o=>o.type==='bank');
const center={x:(bankBuilding.x-885/2)*.18,z:(bankBuilding.y-1353/2)*.18};
assert(tigerDefense.placeGuard(center));assert(world.allowed(tiger.mesh.position.x,tiger.mesh.position.z));
assert(!tigerDefense.placeGuard({x:-60,z:0}));
for(let i=0;i<1200;i++){tigerDefense.tick(.05,true);assert(world.allowed(tiger.mesh.position.x,tiger.mesh.position.z));assert(Math.hypot(tiger.mesh.position.x-bank.x,tiger.mesh.position.z-bank.z)<=18.001)}
const savedTiger=JSON.parse(store.get('hwaseong:defense:v1')).guardians.find(g=>g.uid==='tiger');assert.equal(savedTiger.radius,18);assert.equal(savedTiger.weaponLevel,2);
console.log('PASS: tiger at bank entrance, building click snaps safely, water rejected, bank perimeter patrol and upgrade retained.');

// Minute-based ships, increasing crew and persisted mid-unload progress.
for(let wave=1;wave<=5;wave++){
 const raid=make({scheduleVersion:3,time:wave*60-.01,wave:wave-1,busWave:0});
 raid.tick(.02,false);assert.equal(raid.buses.length+raid.ships.length,0);
 raid.tick(.02,true);const isShip=true,expected=wave;
 assert.equal(raid.ships.length,isShip?1:0);assert.equal(raid.buses.length,isShip?0:1);
 const transport=isShip?raid.ships[0]:raid.buses[0];assert.equal(transport.crewCount,expected);
 if(isShip){transport.arrived=true;transport.mesh.position.set(transport.dock.x,0,transport.dock.z)}else transport.distance=transport.stopDistance;
 const times=[];let previous=0,midway;
 for(let i=0;i<800;i++){raid.state.hp=100;raid.tick(.05,true);if(raid.enemies.length>previous){times.push(raid.state.time);previous=raid.enemies.length}const saved=JSON.parse(store.get('hwaseong:defense:v1'));if(!midway&&(isShip?saved.ships[0]:saved.buses[0])?.unloaded===1)midway=JSON.parse(JSON.stringify(saved));if(transport.unloaded===expected)break}
 assert.equal(raid.enemies.length,expected);assert.equal(times.length,expected);for(let i=1;i<times.length;i++)assert(times[i]-times[i-1]>=3.15);
 assert(raid.enemies.every(e=>e.id>=0&&e.id<6&&e.path.length>0));assert(midway);
 const resumed=make(midway);const vehicle=isShip?resumed.ships[0]:resumed.buses[0];assert.equal(vehicle.crewCount,expected);
 for(let i=0;i<800&&vehicle.unloaded<expected;i++){resumed.state.hp=100;resumed.tick(.05,true)}
 assert.equal(resumed.enemies.length,expected);
 const e=resumed.enemies[0];e.x=bank.x;e.z=bank.z;e.index=e.path.length;e.landing=0;e.attack=0;resumed.state.hp=100;resumed.tick(.05,true);assert(resumed.state.hp<100);
}
const legacy=make({time:410,wave:2,busWave:1});assert.equal(legacy.state.scheduleVersion,3);legacy.tick(.01,true);assert.equal(legacy.buses.length+legacy.ships.length,0);
console.log('PASS: minute-based ship raids, 1/2/3/4/5 crew, staggered unloading, model ID cycling, saved counts, bank damage and no migration surprise raid.');
// Guardian support slots survive saves and deploy without consuming inventory twice.
const support=make({guardians:[{uid:'support-g',id:3,hp:90,x:p.x,z:p.z,anchor:p,radius:8}]});wallet.setMoney(100000);assert(support.equipment.buyBag(0));const itemUid=support.equipment.buy(0);assert(support.equipSupport('support-g',itemUid));assert.equal(support.roster()[0].support,itemUid);support.save();const supportReload=createDefense({...config,scene:new T.Scene()});assert.equal(supportReload.roster()[0].support,itemUid);assert(supportReload.equipSupport('support-g',null));assert.equal(supportReload.roster()[0].support,null);
const supportState=JSON.parse(store.get('hwaseong:defense:v1'));supportState.items[0].assignedTo='support-g';supportState.enemies=[{x:p.x+.5,z:p.z,id:0,level:1,hp:500,maxHp:500,index:0,attack:1,landing:0}];const armed=make(supportState);armed.tick(.05,true);assert(armed.equipment.items[0].placed);assert.equal(armed.equipment.items[0].assignedTo,null);assert.equal(armed.equipment.bagInfo().used,0);
assert(!armed.selectHeroWeapon(4));assert(armed.selectHeroWeapon(3));const foe=armed.enemies[0],beforeHp=foe.hp;assert(armed.attackHero({x:foe.x+1,z:foe.z}));assert(foe.hp<beforeHp);assert(!armed.attackHero({x:foe.x+1,z:foe.z}));armed.save();assert.equal(JSON.parse(store.get('hwaseong:defense:v1')).heroWeapon,3);
console.log('PASS: support assign/unassign/save/automatic deployment, hero weapon unlock/select/damage/cooldown/save.');

for(const time of [360,720]){const raid=make({scheduleVersion:3,time:time-.01,wave:time/60-1,busWave:time/360-1});raid.tick(.02,true);assert.equal(raid.ships.length,1);assert.equal(raid.ships[0].crewCount,time/60);assert.equal(raid.buses.length,1);assert.equal(raid.buses[0].crewCount,time/360*3);raid.save();const resumed=make(JSON.parse(store.get('hwaseong:defense:v1')));resumed.tick(.02,true);assert.equal(resumed.ships.length,1);assert.equal(resumed.buses.length,1)}
console.log('PASS: independent unchanged bus schedule at 6/12 minutes, simultaneous arrivals, no duplicate after reload.');

const aim=make({time:10,enemies:[{x:p.x+2,z:p.z,id:0,level:1,hp:110,maxHp:110,index:0,attack:99,landing:0}]});const victim=aim.enemies[0];assert(aim.selectEnemy(victim));assert(!aim.selectEnemy({hp:100}));assert(aim.selectEnemy(victim));assert(!aim.attackHero({x:p.x-25,z:p.z},0));assert(aim.attackHero(p,0));assert(!aim.attackHero(p,0));
console.log('PASS: enemy selection validation, selected target 20m range limit and attack cooldown.');

// Both maps hide enemy positions and transport markers at night, without deleting units.
const mapRaid=make({time:160,wave:2,enemies:[{x:p.x+2,z:p.z,id:0,level:1,hp:110,maxHp:110,index:0,attack:99,landing:0}]});
const markerColors=(large)=>{const colors=[];const ctx=new Proxy({},{get:(o,k)=>k==='fill'?()=>colors.push(o.fillStyle):k in o?o[k]:()=>{},set:(o,k,v)=>(o[k]=v,true)});mapRaid.drawTactics(ctx,660,900,large);return colors};
for(const large of [false,true]){mapRaid.state.time=164;assert(markerColors(large).includes('#d65458'));mapRaid.state.time=165;assert(!markerColors(large).includes('#d65458'));assert.equal(mapRaid.enemies.length,1);mapRaid.state.time=180;assert(markerColors(large).includes('#d65458'))}
console.log('PASS: enemies hidden on both maps at night and visible again at dawn; enemies remain in world.');
const rewardFight=make({time:10,enemies:[{x:p.x+2,z:p.z,id:0,level:1,hp:0,maxHp:110,index:0,attack:99,landing:0}]});const oldCash=wallet.money;rewardFight.tick(.02,true);assert.equal(rewardFight.enemies.length,0);assert(rewardFight.loot.drops.some(x=>x.kind==='money'));assert.equal(wallet.money,oldCash);const count=rewardFight.loot.drops.length;rewardFight.tick(.02,true);assert.equal(rewardFight.loot.drops.length,count);
const rareFight=make({time:10,lootWeapons:[3],enemies:[{x:p.x+2,z:p.z,id:0,level:1,hp:110,maxHp:110,index:0,attack:99,landing:0}]});assert(rareFight.heroWeapons().find(w=>w.id===3).rare);assert(rareFight.selectHeroWeapon(3));rareFight.selectEnemy(rareFight.enemies[0]);assert(rareFight.attackHero(p));assert.equal(rareFight.enemies[0].hp,95);console.log('PASS: defeated enemies drop coins once, no automatic cash credit, loot weapon unlock and +50% damage on selected target.');
const hunt=make({time:10}),wild={uid:'wildtest',x:p.x+2,z:p.z,id:0,level:3,hp:180,maxHp:180,heartHits:6,landing:0,mesh:new T.Group()};hunt.setWildTargets([wild]);assert(hunt.selectEnemy(wild));assert(hunt.attackHero(p));for(let i=0;i<10;i++)hunt.tick(.05,true);assert.equal(wild.hp,150);wild.landing=1;assert(!hunt.selectEnemy(wild));console.log('PASS: wild target selection and strong six-hit heart damage; hidden target cannot be selected.');
