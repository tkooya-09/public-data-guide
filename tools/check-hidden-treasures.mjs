import assert from 'node:assert/strict';
import * as T from '../village/three.module.js';
import {createLandscape} from '../village/landscape.js';
import {createHiddenTreasures} from '../village/hidden-treasures.js';
import {createDefenseItems} from '../village/defense-items.js';
const {createCanvas}=await import(process.env.CANVAS_MODULE||'@napi-rs/canvas');
globalThis.document={createElement:()=>createCanvas(768,128)};
const scene=new T.Scene(),world=createLandscape(scene,{getItem:()=>null}),state={},wallet={money:100,setMoney(n){this.money=n}},equipment=createDefenseItems({scene,world,wallet,enemies:[],state,notify(){}});
let saved;const cfg={scene,world,state,wallet,equipment,save(){saved=JSON.stringify(state)},notify(){}};
const loot=createHiddenTreasures(cfg);assert.equal(loot.slots.length,50);assert(loot.candidates.length>50);assert.equal(new Set(loot.slots.map(s=>s.x+','+s.z)).size,50);
for(const s of loot.slots)assert(world.allowed(s.x,s.z));
const s=loot.slots[0],p={x:s.x,z:s.z};s.reward={kind:'money',amount:40};assert(loot.collect(p));assert.equal(wallet.money,140);assert(Math.hypot(s.x-p.x,s.z-p.z)>=12);assert.equal(loot.slots.length,50);
for(let i=0;i<3;i++)assert(equipment.grant(10));const item=loot.slots[1],old={x:item.x,z:item.z};item.reward={kind:'item',id:0};assert(loot.collect(old));assert.equal(item.x,old.x);assert.equal(equipment.items.length,3);
state.bagLevel=0;assert(loot.collect(old));assert.equal(equipment.items.length,4);assert.equal(wallet.money,140);assert.equal(equipment.items[3].id,0);
const next=loot.slots[2],before={x:next.x,z:next.z};next.reward={kind:'item',id:0};loot.collect(before);assert.equal(next.x,before.x);assert.equal(equipment.items.length,4);
const restored=JSON.parse(saved);const reload=createHiddenTreasures({...cfg,scene:new T.Scene(),state:restored,save(){}});assert.deepEqual(reload.slots,JSON.parse(saved).hiddenTreasures);
assert.equal(loot.collect({x:999,z:999}),false);
for(let i=0;i<100;i++){const s=loot.slots[i%50],p={x:s.x,z:s.z};s.reward={kind:'money',amount:20};assert(loot.collect(p));assert.equal(loot.slots.length,50);assert.equal(new Set(loot.slots.map(s=>s.x+','+s.z)).size,50)}
console.log('PASS: 50 reachable plant caches, random relocation, money/items, no free purchase charge, bag limits, persistence and 100 repeated collections. Candidates:',loot.candidates.length);
