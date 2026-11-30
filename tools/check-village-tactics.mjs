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
d.shop();const dialog=nodes.find(n=>n.className==='defense-dialog');for(let id=0;id<12;id++)dialog.children[id+3].onclick();assert.equal(recruited.length,12);assert.equal(dialog.open,false);assert.equal(d.guards.length,12);for(const g of d.guards){assert(d.tactics.accepts(g.id,g.mesh.position.x,g.mesh.position.z));assert.equal(g.hp,HEALTH[g.id]);}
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
const battle=make();battle.state.busWave=999;battle.tick(100,false);assert.equal(battle.state.time,0);battle.state.time=179.99;battle.tick(.02,true);assert.equal(battle.ships.length,1);assert(Math.abs(battle.ships[0].mesh.position.z)>110);const times=[];let previous=0;
for(let i=0;i<2600;i++){battle.tick(.05,true);if(battle.enemies.length>previous){times.push(battle.state.time);previous=battle.enemies.length;}}
assert.equal(times.length,6);for(let i=1;i<6;i++)assert(times[i]-times[i-1]>=3.15);assert.equal(battle.enemies.length,6);assert(battle.enemies.every(e=>e.maxHp===110));assert.equal(new Set(battle.enemies.map(e=>e.lane)).size,3);assert(new Set(battle.enemies.map(e=>JSON.stringify(e.path))).size>=3);
const bank=world.landmarks.find(x=>x.kind==='bank'),e=battle.enemies[0];battle.enemies.splice(1);e.x=bank.x;e.z=bank.z;e.index=e.path.length;e.landing=0;e.attack=0;battle.state.time=200;battle.state.hp=100;battle.tick(.01,true);assert.equal(battle.state.hp,94);e.attack=0;battle.state.time=345;battle.tick(.01,true);assert.equal(battle.state.hp,82);
const waves=make({time:359.99,wave:1});waves.tick(.02,true);assert.equal(waves.ships.length,2);assert.deepEqual(new Set(waves.ships.map(s=>s.edge)),new Set([-1,1]));for(let i=0;i<2800;i++)waves.tick(.05,true);assert.equal(waves.enemies.length,12);assert(waves.enemies.every(e=>e.maxHp===140));assert(waves.enemies.every(e=>Math.abs(e.spawn.z)<120&&world.allowed(e.spawn.x,e.spawn.z)));assert(waves.ships.every(s=>Math.abs(s.dock.z)<=108));assert(waves.enemies.every(e=>e.path.length>0));
console.log('PASS: 3-minute waves, top/bottom approaches, full-coast landings spaced 3.2s, three raid routes, six per boat, level scaling, night x2 and pause.');

const migrated=make({rules:1,time:650,wave:2});assert.equal(migrated.state.time,390);assert.equal(migrated.state.wave,2);console.log('PASS: existing five-minute saves migrate without adding an unexpected wave.');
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
 assert.equal(raid.enemies.length,6);
 for(const enemy of raid.enemies){assert(world.allowed(enemy.spawn.x,enemy.spawn.z));assert(enemy.path.length>0);assert(enemy.path.every(p=>world.allowed(p.x,p.z)))}
}
for(const [w,h,large] of [[700,660,true],[180,300,false]]){
 const canvas=createCanvas(w,h),ctx=canvas.getContext('2d');
 const hits=world.drawMap(ctx,{x:0,z:0},null,[],0,w,h,large);
 assert(hits.some(h=>h.d.kind==='bank'&&h.text.includes('은행')));
 world.drawBankGoal(ctx,w,h,large,76);
}
console.log('PASS: north/middle/south landings, all six crew have walkable bank routes, bank objective on both maps.');

const tigerDefense=make({guardians:[{uid:'tiger',id:2,hp:150,weaponLevel:2,x:0,z:0}]});
tigerDefense.selectGuard('tiger');
assert(tigerDefense.placeGuard({x:bank.x,z:bank.z}));
const tiger=tigerDefense.guards[0];assert.equal(tiger.weaponLevel,2);assert.equal(tiger.radius,4);
assert(Math.hypot(tiger.mesh.position.x-bank.x,tiger.mesh.position.z-bank.z)<.01);
const bankBuilding=world.layout.find(o=>o.type==='bank');
const center={x:(bankBuilding.x-885/2)*.18,z:(bankBuilding.y-1353/2)*.18};
assert(tigerDefense.placeGuard(center));assert(world.allowed(tiger.mesh.position.x,tiger.mesh.position.z));
assert(!tigerDefense.placeGuard({x:-60,z:0}));
for(let i=0;i<1200;i++){tigerDefense.tick(.05,true);assert(world.allowed(tiger.mesh.position.x,tiger.mesh.position.z));assert(Math.hypot(tiger.mesh.position.x-bank.x,tiger.mesh.position.z-bank.z)<=4.001)}
const savedTiger=JSON.parse(store.get('hwaseong:defense:v1')).guardians.find(g=>g.uid==='tiger');assert.equal(savedTiger.radius,4);assert.equal(savedTiger.weaponLevel,2);
console.log('PASS: tiger at bank entrance, building click snaps safely, water rejected, tight patrol and upgrade retained.');
// Bus raids use their own offset schedule and survive a mid-unload reload.
const roadRaid=make({time:269.99,wave:1,busWave:0,hp:100000});roadRaid.tick(.02,false);assert.equal(roadRaid.buses.length,0);roadRaid.tick(.02,true);assert.equal(roadRaid.buses.length,1);
let midway=null;const arrivals=[];let busCount=0;
for(let i=0;i<1600;i++){roadRaid.tick(.05,true);const n=roadRaid.enemies.filter(e=>e.source==='bus').length;if(n>busCount){arrivals.push(roadRaid.state.time);busCount=n}const saved=JSON.parse(store.get('hwaseong:defense:v1'));if(!midway&&saved.buses?.[0]?.unloaded===2)midway=JSON.parse(JSON.stringify(saved));if(busCount===6)break}
assert.equal(busCount,6);assert(midway);for(let i=1;i<arrivals.length;i++)assert(arrivals[i]-arrivals[i-1]>=3.15);
assert(roadRaid.enemies.filter(e=>e.source==='bus').every(e=>e.path.length>0&&world.allowed(e.spawn.x,e.spawn.z)));assert.equal(new Set(roadRaid.enemies.filter(e=>e.source==='bus').map(e=>e.lane)).size,3);
const resumed=make(midway);assert.equal(resumed.buses[0].unloaded,2);assert.equal(resumed.enemies.filter(e=>e.source==='bus').length,2);
for(let i=0;i<400;i++)resumed.tick(.05,true);assert.equal(resumed.enemies.filter(e=>e.source==='bus').length,6);
const robber=resumed.enemies.find(e=>e.source==='bus');robber.x=bank.x;robber.z=bank.z;robber.index=robber.path.length;robber.attack=0;const hp=resumed.state.hp;resumed.tick(.05,true);assert(resumed.state.hp<hp);
console.log('PASS: bus pause, 90-second offset, six spaced robbers, three walkable bank routes, mid-unload save/resume without duplicates and bank damage.');
