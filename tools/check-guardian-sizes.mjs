import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import * as T from '../village/three.module.js';
import {createCreature,GUARDIAN_SIZE} from '../village/creatures.js';
globalThis.fetch=async url=>{const data=await fs.readFile(new URL(String(url).split('?')[0]));return {ok:true,arrayBuffer:async()=>data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength)}};
const cast=GUARDIAN_SIZE.map((_,id)=>createCreature(id));
for(let id=0;id<12;id++){const h=new T.Box3().setFromObject(cast[id]).getSize(new T.Vector3()).y;assert(Math.abs(h-GUARDIAN_SIZE[id]*2/6.5)<1e-5)}
await Promise.all(cast.map(g=>g.userData.ready));
for(let id=0;id<12;id++){const g=cast[id],h=new T.Box3().setFromObject(g).getSize(new T.Vector3()).y;assert(Math.abs(h-GUARDIAN_SIZE[id]*2/6.5)<.035,'model size '+id);assert.equal(g.userData.assetHeight,2);assert.equal(g.userData.relativeSize,GUARDIAN_SIZE[id]);}
assert.equal(cast[1].scale.x/cast[0].scale.x,2);assert(Math.abs(cast[2].scale.x/cast[0].scale.x-1.8)<1e-9);assert(Math.abs(cast[11].scale.x/cast[0].scale.x-1.6)<1e-9);
const pirate=createCreature(0,true);await pirate.userData.ready;assert.equal(pirate.scale.x,.9);
console.log('PASS: all 12 fallback and loaded model heights, cow:mouse 2:1, tiger 9, pig 8, stable health-bar height and pirate size preserved.');
