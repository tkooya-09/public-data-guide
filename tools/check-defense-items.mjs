import assert from 'node:assert/strict';
import * as T from '../village/three.module.js';
import {DEFENSE_ITEMS,itemStats,createItemModel,createDefenseItems} from '../village/defense-items.js';
const world={allowed:(x,z)=>x>=0&&x<200&&z>=0&&z<200,doors:[{x:10,z:10}],landmarks:[]};
function setup(state={bagLevel:3}){const wallet={money:100000,setMoney(n){this.money=n}},enemies=[],scene=new T.Scene();return {wallet,enemies,scene,d:createDefenseItems({world,wallet,enemies,scene,state,notify(){}})}}
assert.equal(DEFENSE_ITEMS.length,12);
for(let id=0;id<12;id++){const {d,wallet,enemies}=setup(),uid=d.buy(id),item=d.items[0];assert.equal(wallet.money,100000-DEFENSE_ITEMS[id].cost);assert(!d.place(uid,{x:0,z:0}));assert(!d.place(uid,{x:10,z:10}));assert(d.place(uid,{x:20,z:20}));const model=createItemModel(id);assert(model.children.length>0);for(let n=0;n<5;n++)assert(d.upgrade(uid));assert(!d.upgrade(uid));assert.equal(item.level,5);assert.equal(item.hp,itemStats(id,5).maxHp);assert.equal(item.uses,itemStats(id,5).uses);const restored=setup({items:d.snapshot()}).d;assert.deepEqual(restored.snapshot(),d.snapshot());enemies.push({x:20,z:20,hp:1000,level:1,id:5,attack:0,mesh:new T.Group()});const e=enemies[0];assert(!d.place(uid,{x:30,z:30}));if(id<5){assert(d.block(e,10,false));assert(item.hp<itemStats(id,5).maxHp);if(id===3)assert(e.hp<1000);if(id===2){item.hp=1;e.attack=0;d.block(e,12,false);assert(e.stun>12)}}else{d.tick(.1,10);assert.equal(item.uses,itemStats(id,5).uses-1);if([5,7,8,10].includes(id))assert(e.stun>10);if(id===6)assert(e.slow>10);if(id===9)assert(e.itemWeakenUntil>10);if(id===11){d.tick(1,11);assert(e.hp<1000)}if([8,10].includes(id))assert(e.hp<1000)}if(id<5)item.hp=0;else item.uses=0;d.cleanup();assert.equal(d.items.length,0)}
const {d,wallet}=setup();wallet.money=1;assert(!d.buy(0));wallet.money=100000;for(let i=0;i<24;i++)assert(d.buy(5));assert(d.buy(5));
const net=setup(),uid=net.d.buy(5);net.d.place(uid,{x:20,z:20});net.enemies.push({x:20,z:20,hp:100,level:1});net.d.tick(.1,10);const used=net.d.items[0].uses;net.d.upgrade(uid);assert.equal(net.d.items[0].uses,used);assert.equal(setup({items:net.d.snapshot()}).d.items[0].uses,used);
console.log('PASS: 12 item models, purchase/cap/funds, terrain and battle lock, +5 cap, effects, consumption and save/restore.');

const fresh=setup({}),bag=fresh.d;assert.equal(bag.bagInfo().capacity,Infinity);
for(let i=0;i<125;i++)assert(bag.grant(i%12));
assert.equal(bag.bagInfo().used,125);assert(!bag.canBuy(999));
const before=fresh.wallet.money;assert(!bag.buyBag(0));assert.equal(fresh.wallet.money,before);
const wall=bag.items[0].uid;assert(bag.place(wall,{x:20,z:20}));assert(bag.pack(wall));
for(const level of [-1,0,1,2,3]){const restored=setup({bagLevel:level,items:JSON.parse(JSON.stringify(bag.snapshot()))});assert.equal(restored.d.items.length,125);assert.equal(restored.d.bagInfo().capacity,Infinity);assert.deepEqual(restored.d.snapshot(),bag.snapshot())}
console.log('PASS: unlimited free storage, 125 items restored for all legacy bags, packing, no expansion charge.');
