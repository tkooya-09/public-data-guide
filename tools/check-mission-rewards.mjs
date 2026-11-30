import fs from 'node:fs';import assert from 'node:assert/strict';
const {createCanvas,Image}=await import(process.env.CANVAS_MODULE||'@napi-rs/canvas');
import {createWallet} from '../village/wallet.js';
import {createMissionPanel} from '../village/mission-panel.js';
import {MISSION_INFO} from '../village/games/missions.js';
globalThis.Image=Image;globalThis.window={};globalThis.devicePixelRatio=2;globalThis.location={set href(v){throw Error('Navigation forbidden: '+v)},replace(){throw Error('Navigation forbidden')}};
function dom(){
 const nodes=new Map();function node(id){if(nodes.has(id))return nodes.get(id);const n={id,tagName:'BUTTON',hidden:['mission-menu','mission-result'].includes(id),disabled:false,dataset:{},attrs:{},style:{},setAttribute(k,v){this.attrs[k]=v},focus(){document.activeElement=this},closest(){return null},setPointerCapture(){}};nodes.set(id,n);return n;}
 const canvas=createCanvas(640,902);Object.assign(canvas,{id:'mission-canvas',tagName:'CANVAS',getBoundingClientRect:()=>({width:320,height:451}),focus(){document.activeElement=this},closest(){return null}});nodes.set('mission-canvas',canvas);
 const controls=['up','left','down','right','space','e'].map(k=>Object.assign(node('key-'+k),{dataset:{gameKey:k}}));const buttons=['mission-close','mission-return','mission-retry','mission-sound'].map(node).concat(controls);
 const panel=node('mission-menu');panel.querySelectorAll=s=>s==='[data-game-key]'?controls:buttons;
 const background=node('world');globalThis.document={getElementById:node,body:{children:[panel,background]},activeElement:null,hidden:false};return {node,background,canvas};
}
const picture=createCanvas(8,8).toDataURL('image/png');
let d=dom(),progress=Array(11).fill(0),closed=[];
const values=new Map([['bigdata:welfare-extra:v3b1','4567|1|2|1|4|3']]);const storage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)};
const real=createMissionPanel({storage,getProgress:()=>progress,onComplete:p=>progress=p,onClose:(m,done)=>closed.push([m.key,done])});
for(const info of MISSION_INFO){assert(real.open(info.key,picture));assert(!d.node('mission-menu').hidden);assert(d.background.inert);assert.equal(d.node('mission-title').textContent,info.name);real.keyDown({key:'w',repeat:false,preventDefault(){}});real.tick(performance.now()+16);real.keyUp({key:'w'});real.tick(performance.now()+32);real.close();assert(!d.background.inert);assert(d.node('mission-menu').hidden)}
assert.equal(closed.length,11);assert(closed.every(r=>r[1]===false));assert(!real.open('invalid',picture));
// Exercise the actual panel's success boundary with a deterministic game result.
const source=fs.readFileSync(new URL('../village/mission-panel.js',import.meta.url),'utf8').replace(/^import .*;$/gm,'').replace('export function','function');
let fake,disposed=0;const factory=(key,options)=>(fake={done:false,money:options.initialMoney,update(){},draw(){},release(){},dispose(){disposed++},keyDown(){},keyUp(){},tap(){},toggleMusic:()=>false,options});
const maker=new Function('createMission','MISSION_INFO','createWallet',source+';return createMissionPanel;')(factory,MISSION_INFO,createWallet);
d=dom();progress=Array(11).fill(0);let completes=0;closed=[];
const panel=maker({storage,getProgress:()=>progress,onComplete:p=>{progress=p;completes++},onClose:(m,done)=>closed.push([m.key,done])});
for(const info of MISSION_INFO){
 assert(panel.open(info.key,picture));fake.money-=100;fake.options.onMoney(fake.money);fake.done=true;panel.tick(performance.now()+17);
 assert.equal(progress[MISSION_INFO.indexOf(info)],1);assert(!d.node('mission-result').hidden);const saved=values.get('bigdata:welfare-extra:v3b1');panel.tick(performance.now()+40);assert.equal(values.get('bigdata:welfare-extra:v3b1'),saved);d.node('mission-return').onclick();assert(!panel.isOpen());
}
assert.equal(completes,11);assert(closed.every(r=>r[1]));assert.equal(JSON.parse(values.get('bigdata:welfare-quest:v3b1')).filter(Boolean).length,11);assert.deepEqual(values.get('bigdata:welfare-extra:v3b1').split('|').slice(1),['1','2','1','4','3']);assert.equal(Number(values.get('bigdata:welfare-extra:v3b1').split('|')[0]),4567+11*1900);
panel.open('birth',picture);const before=values.get('bigdata:welfare-extra:v3b1');d.node('mission-retry').onclick();assert.equal(values.get('bigdata:welfare-extra:v3b1'),before);panel.keyDown({key:'Escape',preventDefault(){}});assert(!panel.isOpen());assert(!closed.at(-1)[1]);assert(disposed>=13);
console.log('All 11 real games open/render/close in place. Completion saves once, preserves unrelated funds/settings, returns to 3D, supports retry and Escape.');

// Rewards are per mission, persist across reload, and only count successful clears.
{
const rewardStorage=new Map(),rs={getItem:k=>rewardStorage.get(k)||null,setItem:(k,v)=>rewardStorage.set(k,v)};d=dom();progress=Array(11).fill(0);let earned=maker({storage:rs,getProgress:()=>progress,onComplete:p=>progress=p});
const key=MISSION_INFO[0].key;for(const expected of [2000,1000,500,250,125,62]){earned.open(key,picture);const before=fake.money;fake.done=true;earned.tick(performance.now()+20);assert.equal(Number(rewardStorage.get('bigdata:welfare-extra:v3b1').split('|')[0])-before,expected);const once=rewardStorage.get('bigdata:welfare-extra:v3b1');earned.tick(performance.now()+40);assert.equal(rewardStorage.get('bigdata:welfare-extra:v3b1'),once);earned.close();}
earned.open(MISSION_INFO[1].key,picture);let before=fake.money;fake.done=true;earned.tick(performance.now()+20);assert.equal(Number(rewardStorage.get('bigdata:welfare-extra:v3b1').split('|')[0])-before,2000);earned.close();
earned.open(key,picture);earned.close();assert.equal(JSON.parse(rewardStorage.get('hwaseong:village:mission-clear-counts:v1'))[key],6);
earned=maker({storage:rs,getProgress:()=>progress,onComplete:p=>progress=p});earned.open(key,picture);before=fake.money;fake.done=true;earned.tick(performance.now()+20);assert.equal(Number(rewardStorage.get('bigdata:welfare-extra:v3b1').split('|')[0])-before,31);earned.close();console.log('PASS: 2000 → 1000 → 500 per mission, no companion bonus, no duplicate awards, retry/cancel unaffected and saved counts survive reload.');

}
