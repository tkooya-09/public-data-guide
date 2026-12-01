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


const bank=world.landmarks.find(p=>p.kind==='bank'),tiger=d.guards.find(g=>g.id===2),positions=[];
for(let i=0;i<1000;i++){d.tick(.05,true);positions.push(tiger.mesh.position.clone());assert(world.allowed(tiger.mesh.position.x,tiger.mesh.position.z));assert(Math.hypot(tiger.mesh.position.x-bank.x,tiger.mesh.position.z-bank.z)<20)}
assert(Math.max(...positions.map(p=>p.x))-Math.min(...positions.map(p=>p.x))>10);
assert(Math.max(...positions.map(p=>p.z))-Math.min(...positions.map(p=>p.z))>12);
d.save();const next=createDefense({...config,scene:new T.Scene()});assert.equal(next.guards.find(g=>g.id===2).radius,18);
console.log('PASS: tiger patrols multiple sides of bank, avoids walls, stays near bank and resumes after reload.');
