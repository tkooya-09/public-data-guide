import assert from 'node:assert/strict';
const {createCanvas}=await import(process.env.CANVAS_MODULE||'@napi-rs/canvas');
import * as T from '../village/three.module.js';
import {createLandscape} from '../village/landscape.js';
import {createDefense} from '../village/defense.js';
import {createWallet} from '../village/wallet.js';
import {HABITATS,HEALTH} from '../village/guardian-tactics.js';
const nodes=[];globalThis.document={body:{append(){}},createElement(tag){if(tag==='canvas')return createCanvas(768,128);const e={children:[],append(...v){this.children.push(...v)},replaceChildren(){this.children=[]},showModal(){this.open=true},close(){this.open=false},addEventListener(){},setAttribute(){}};nodes.push(e);return e}};globalThis.addEventListener=()=>{};
const store=new Map(),storage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},scene=new T.Scene(),world=createLandscape(scene,storage),wallet=createWallet(storage);wallet.setMoney(100000);let night=false;const d=createDefense({scene,world,wallet,storage,notify(){},onNight:n=>night=n});
d.shop();const dialog=nodes.find(n=>n.className==='defense-dialog');for(let id=0;id<12;id++)dialog.children[id+3].onclick();dialog.close();assert.equal(d.guards.length,12);for(const g of d.guards){assert.equal(d.tactics.zone(g.mesh.position.x,g.mesh.position.z),HABITATS[g.id]);assert.equal(g.hp,HEALTH[g.id]);}
const rabbit=d.guards.find(g=>g.id===3);d.selectGuard(rabbit.uid);const pos=rabbit.mesh.position.clone();assert(!d.placeGuard({x:-58,z:20}));assert(rabbit.mesh.position.equals(pos));const p=d.tactics.nearest(3,{x:0,z:0});assert(d.placeGuard(p));assert.equal(rabbit.mesh.position.x,p.x);
const projection=d.tactics.projection(660,900,true),point=projection.point(p.x,p.z),back=projection.world(point.x,point.y);assert(Math.hypot(back.x-p.x,back.z-p.z)<1e-8);
const canvas=createCanvas(660,900);d.drawTactics(canvas.getContext('2d'),660,900,true);
const advance=n=>{for(let i=0;i<n*20;i++)d.tick(.05,true)};d.state.time=299.99;d.tick(.02,true);assert.equal(d.ships.length,1);assert(d.ships[0].maxHp>=340);const dragon=d.guards.find(g=>g.id===4);const dragonHp=dragon.hp;advance(8);assert(d.ships[0].hp<340);assert(dragon.hp<dragonHp);advance(30);
// Use the actual saved enemy schema to create a controlled nearby duel.
store.set('hwaseong:defense:v1',JSON.stringify({time:200,wave:1,hp:100,cities:100,owned:[],guardians:[{uid:'g1',id:3,hp:5,x:p.x,z:p.z}],ships:[],enemies:[{x:p.x+.3,z:p.z,id:0,level:2,hp:999,maxHp:999,index:1,attack:0,landing:0}]}));
const duel=createDefense({scene:new T.Scene(),world,wallet,storage,notify(){},onNight(){}});duel.tick(.05,true);assert.equal(duel.guards.length,0,'pirate kills a guardian');assert.equal(JSON.parse(store.get('hwaseong:defense:v1')).guardians.length,0);const reload=createDefense({scene:new T.Scene(),world,wallet,storage,notify(){},onNight(){}});assert.equal(reload.guards.length,0,'dead guardians never respawn on reload');
console.log('PASS: all 12 terrain restrictions, health, map placement/rejection/projection, sea dragon vs ship, pirate counterattack, death and persistence.');
// Bank damage doubles at night, no instant wave while paused, and each ship lands six.
store.clear();const battle=createDefense({scene:new T.Scene(),world,wallet,storage,notify(){},onNight(){}});const before=battle.state.time;battle.tick(100,false);assert.equal(battle.state.time,before);battle.state.time=299.99;battle.tick(.02,true);for(let i=0;i<800;i++)battle.tick(.05,true);assert.equal(battle.enemies.length,6);assert(battle.enemies.every(e=>e.maxHp===110));const e=battle.enemies[0],bank=world.landmarks.find(x=>x.kind==='bank');battle.enemies.splice(1);e.x=bank.x;e.z=bank.z;e.index=battle.path.length;e.landing=0;e.attack=0;battle.state.time=200;battle.state.hp=100;battle.tick(.01,true);assert.equal(battle.state.hp,94);e.attack=0;battle.state.time=345;battle.tick(.01,true);assert.equal(battle.state.hp,82);console.log('PASS: harder pirate health and bank attack, night multiplier, pause, six landings.');

// Placement and partial health survive reload, and battle relocation is blocked.
store.clear();store.set('hwaseong:defense:v1',JSON.stringify({time:200,wave:1,hp:100,cities:100,owned:[],guardians:[{uid:'g42',id:3,hp:37,x:p.x,z:p.z}],ships:[],enemies:[{x:p.x+.5,z:p.z,id:0,level:2,hp:999,maxHp:999,index:1,attack:5,landing:0}]}));
const restored=createDefense({scene:new T.Scene(),world,wallet,storage,notify(){},onNight(){}});assert.equal(restored.guards[0].hp,37);assert.equal(restored.guards[0].mesh.position.x,p.x);restored.selectGuard('g42');assert.equal(restored.placeGuard(d.tactics.nearest(3,{x:60,z:80})),false);assert.equal(restored.guards[0].mesh.position.x,p.x);
// Later waves add boats and stronger crews; departed boats never approach again.
store.clear();const waves=createDefense({scene:new T.Scene(),world,wallet,storage,notify(){},onNight(){}});waves.state.time=599.99;waves.state.wave=1;waves.tick(.02,true);assert.equal(waves.ships.length,2);assert(waves.ships.every(s=>s.level===2));for(let i=0;i<1100;i++)waves.tick(.05,true);assert.equal(waves.enemies.length,12);assert(waves.enemies.every(e=>e.maxHp===140));const departed=waves.ships[0];if(departed){const x=departed.mesh.position.x;waves.tick(.05,true);assert(departed.mesh.position.x<=x)}
console.log('PASS: saved positions/health, battle movement lock, second-wave ships and level scaling.');
