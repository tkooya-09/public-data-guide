import assert from 'node:assert/strict';
const {createCanvas}=await import(process.env.CANVAS_MODULE||'@napi-rs/canvas');
import * as T from '../village/three.module.js';
import {createLandscape} from '../village/landscape.js';
import {createDefense} from '../village/defense.js';
import {createWallet} from '../village/wallet.js';
import {HABITATS,HEALTH} from '../village/guardian-tactics.js';
let approved=true,questions=[];globalThis.confirm=message=>{questions.push(message);return approved};
const nodes=[];globalThis.document={body:{append(){}},createElement(tag){if(tag==='canvas')return createCanvas(768,128);const e={children:[],append(...v){this.children.push(...v)},replaceChildren(){this.children=[]},showModal(){this.open=true},close(){this.open=false},addEventListener(){},setAttribute(){}};nodes.push(e);return e}};globalThis.addEventListener=()=>{};
const store=new Map(),storage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},scene=new T.Scene(),world=createLandscape(scene,storage),wallet=createWallet(storage);wallet.setMoney(100000);
const config={scene,world,wallet,storage,notify(){},onNight(){}};let recruited=[];const d=createDefense({...config,onDeploy:uid=>recruited.push(uid)});
d.shop();const dialog=nodes.find(n=>n.className==='defense-dialog');const animalPane=dialog.children.find(n=>n.id==='shop-animals'),itemPane=dialog.children.find(n=>n.id==='shop-items'),tabs=dialog.children.find(n=>n.className==='shop-tabs');assert.equal(animalPane.children[0].children.length,12);assert.equal(itemPane.children.find(n=>n.className==='shop-grid').children.length,12);assert.equal(animalPane.hidden,false);assert.equal(itemPane.hidden,true);tabs.children[1].onclick();assert.equal(animalPane.hidden,true);assert.equal(itemPane.hidden,false);tabs.children[0].onclick();
const moneyBefore=wallet.money;
approved=false;animalPane.children[0].children[0].onclick();assert.equal(wallet.money,moneyBefore);assert.equal(d.guards.length,0);assert.match(questions.at(-1),/500만원/);assert.match(questions.at(-1),/정말 구입하시겠습니까/);
const itemCard=itemPane.children.find(n=>n.className==='shop-grid').children[0];itemCard.onclick();assert.equal(d.equipment.items.length,0);assert.equal(wallet.money,moneyBefore);
const potionButton=itemPane.children.find(n=>n.className==='guardian-buy');potionButton.onclick();assert.equal(d.potionCount,0);assert.equal(wallet.money,moneyBefore);
approved=true;itemCard.onclick();assert.equal(d.equipment.items.length,1);d.shop();potionButton.onclick();assert.equal(d.potionCount,1);d.state.potions=0;recruited=[];
for(let id=0;id<12;id++)dialog.children.find(n=>n.id==='shop-animals').children[0].children[id].onclick();assert.equal(recruited.length,12);assert.equal(dialog.open,false);assert.equal(d.guards.length,12);for(const g of d.guards){assert(d.tactics.accepts(g.id,g.mesh.position.x,g.mesh.position.z));assert.equal(g.hp,HEALTH[g.id]);}


assert.equal(d.potionCount,0);const cash=wallet.money;assert(d.buyPotion());assert.equal(wallet.money,cash-100);assert.equal(d.potionCount,1);assert(!d.usePotion(d.guards[0].uid));assert.equal(d.potionCount,1);const g=d.guards[1];g.hp=10;assert(d.usePotion(g.uid));assert.equal(g.hp,190);assert.equal(d.potionCount,0);assert(!d.usePotion(g.uid));assert(d.buyPotion());d.save();const next=createDefense({...config,scene:new T.Scene()});assert.equal(next.potionCount,1);assert(!next.usePotion('missing'));assert.equal(next.potionCount,1);
const {createHeroHealth}=await import('../village/hero-health.js');let shown=0;const vitals=createHeroHealth({state:{},onChange:hp=>shown=hp});assert(!vitals.heal(50));vitals.hurt(60);assert(vitals.heal(50));assert.equal(shown,90);assert(vitals.heal(50));assert.equal(vitals.hp,100);assert(!vitals.heal(50));
let hero=30;const heroDefense=createDefense({...config,scene:new T.Scene(),healHero:amount=>{if(hero>=100)return false;hero=Math.min(100,hero+amount);return true}});assert(heroDefense.usePotion());assert.equal(hero,80);assert.equal(heroDefense.potionCount,0);assert.equal(JSON.parse(store.get('hwaseong:defense:v1')).potions,0);
const shop=scene.getObjectByName('guardian-shop');assert.equal(shop.scale.x,.7);assert.equal(shop.scale.y,.8);const door=world.landmarks.find(p=>p.kind==='shop');assert(world.allowed(door.x,door.z));
console.log('PASS: potion cost, stock, full-health rejection, guardian 50% heal, save/reload, hero heal/HUD, smaller shop and accessible entrance.');

console.log('PASS: shop animal/item/potion confirmation, cancellation without spending, confirmed purchases.');
