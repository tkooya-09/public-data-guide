import assert from 'node:assert/strict';
import * as T from '../village/three.module.js';
import {createLandscape} from '../village/landscape.js';
import {createBandits} from '../village/bandits.js';
const {createCanvas}=await import(process.env.CANVAS_MODULE||'@napi-rs/canvas');globalThis.document={createElement:()=>createCanvas(768,128)};
const scene=new T.Scene(),world=createLandscape(scene,{getItem:()=>null}),state={},wallet={money:10000,setMoney(v){this.money=v}};let drops=0,hits=0;
const bandits=createBandits(scene,world,wallet,()=>hits++,{state,onDefeat:()=>drops++,save(){}});
assert.equal(bandits.actors.length,20);assert.equal(new Set(bandits.actors.map(a=>a.home.x+','+a.home.z)).size,20);assert.equal(new Set(bandits.actors.map(a=>a.name)).size,17);assert.equal(new Set(bandits.actors.map(a=>a.temper)).size,3);for(const a of bandits.actors)assert(world.allowed(a.x,a.z));
const far={x:999,z:999},a=bandits.actors[0];for(let i=0;i<100;i++)bandits.tick(.06,far,true);a.mode='patrol';a.timer=10;a.hp-=10;bandits.tick(.06,{x:a.x+5,z:a.z},true);assert.equal(a.mode,'chase');a.hp=0;bandits.tick(.06,far,true);assert.equal(drops,1);assert(!a.root.visible);for(let i=0;i<20;i++)bandits.tick(.06,far,true);assert.equal(drops,1);const remaining=a.respawn;assert(remaining>0);const restored=createBandits(new T.Scene(),world,wallet,()=>{}, {state:JSON.parse(JSON.stringify(state)),onDefeat:()=>drops++});assert.equal(restored.actors[0].hp,0);restored.tick(.06,far,true);assert.equal(drops,1);assert(restored.actors[0].respawn<remaining);
for(const temperament of ['aggressive','ambush','retaliate']){const b=bandits.actors.find(b=>b.temper===temperament&&b.hp>0);b.mode='patrol';b.timer=10;b.cool=0;bandits.tick(.01,{x:b.x+5,z:b.z},true);assert.equal(b.mode,temperament==='aggressive'?'chase':'patrol')}
console.log('PASS: 20 distinct territories, 17 species, 3 behaviors, retaliation, one drop per death, hidden death and saved respawn.');

assert.equal(bandits.actors.filter(a=>a.boss).length,9);for(const b of bandits.actors.filter(a=>a.boss)){assert(b.maxHp>=320);assert(b.heartHits>=8);assert(b.root.scale.x>=1.25);assert(b.body.children[0].userData.animate)}
