import assert from 'node:assert/strict';
import * as T from '../village/three.module.js';
import {createEnemyLoot} from '../village/enemy-loot.js';
let values=[],grants=[],space=true;const state={},wallet={money:0,setMoney(n){this.money=n}},config={scene:new T.Scene(),state,wallet,equipment:{canBuy:()=>space,grant:id=>(grants.push(id),true)},save(){},notify(){},weaponNames:Array.from({length:12},(_,i)=>'weapon'+i),random:()=>values.shift()??.5};
const loot=createEnemyLoot(config);values=[0,.8];loot.spawn({x:0,z:0});assert.equal(loot.drops.length,1);assert.equal(wallet.money,0);assert(!loot.collect({x:10,z:0}));assert(loot.collect({x:0,z:0}));assert.equal(wallet.money,50);assert(!loot.collect({x:0,z:0}));
values=[.5,.1,.5];loot.spawn({x:0,z:0});space=false;loot.collect({x:0,z:0});assert.equal(wallet.money,125);assert.equal(loot.drops.length,1);assert.equal(grants.length,0);space=true;loot.collect({x:0,z:0});assert.deepEqual(grants,[6]);
values=[0,.01,0];loot.spawn({x:0,z:0});loot.collect({x:0,z:0});assert.deepEqual(state.lootWeapons,[1]);values=[0,.01,0];loot.spawn({x:0,z:0});loot.collect({x:0,z:0});assert.equal(wallet.money,375);assert.deepEqual(state.lootWeapons,[1]);
values=[0,.8];loot.spawn({x:1,z:1});loot.snapshot();const restored=JSON.parse(JSON.stringify(state)),next=createEnemyLoot({...config,state:restored,scene:new T.Scene()});assert.equal(next.drops.length,1);assert.equal(next.drops[0].amount,50);assert.deepEqual(restored.lootWeapons,[1]);console.log('PASS: guaranteed coins, item/rare branches, pickup range, no duplicate rewards, full bag retains items, duplicate weapons converted and save/restore.');
for(const [rank,mult,rare,total] of [['mini',6,.10,.40],['boss',10,.15,.50],['final',18,.22,.65]]){
 const state={},local=createEnemyLoot({...config,state,scene:new T.Scene()});values=[0,.99];local.spawn({x:0,z:0,boss:true,rank,wild:true,level:14});assert.equal(local.drops[0].amount,50*mult);
 values=[0,rare-.001,0];local.spawn({x:0,z:0,boss:true,rank});assert.equal(local.drops.at(-1).kind,'weapon');
 values=[0,total-.001,0];local.spawn({x:0,z:0,boss:true,rank});assert.equal(local.drops.at(-1).kind,'item');
}console.log('PASS: tiered boss money and rare/item probability boundaries.');
