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

const bank=world.landmarks.find(p=>p.kind==='bank');
for(const g of d.guards){assert(d.tactics.bankZone(g.anchor.x,g.anchor.z),'bank placement '+g.id);assert(Math.hypot(g.anchor.x-bank.x,g.anchor.z-bank.z)<=12,'near objective '+g.id)}
d.save();const snapshot=JSON.parse(store.get('hwaseong:defense:v1'));
for(const guard of snapshot.guardians){
 store.set('hwaseong:defense:v1',JSON.stringify({...snapshot,time:0,wave:0,busWave:0,mapVersion:40,guardians:[guard],owned:[guard.id],enemies:[{x:bank.x,z:bank.z,spawn:{x:bank.x,z:bank.z},index:99999,id:0,level:1,hp:10000,maxHp:10000,attack:999}]}));
 const battle=createDefense({...config,scene:new T.Scene()});
 for(let n=0;n<240;n++)battle.tick(.05,true);
 assert(battle.enemies[0].hp<10000,'guardian '+guard.id+' must attack bank intruder');
 assert(battle.state.hp===100,'bank not damaged by test target');
}
console.log('PASS: purchase all 12 into bank defense zone, save/reload placement, each species independently attacks bank intruder.');
