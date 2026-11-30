import fs from 'node:fs';
import assert from 'node:assert/strict';
import * as T from '../village/three.module.js';
import {decodeHero,upgradeHero} from '../village/triposr-heroes.js';
import {createHero} from '../village/hero-friends.js';
const root=new URL('../village/',import.meta.url);
globalThis.fetch=async url=>{const b=fs.readFileSync(new URL(url));return {ok:true,arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)}};
T.TextureLoader.prototype.load=function(url,loaded){loaded(new T.Texture());};
for(const id of ['koriyo','alkong','dalkong','trex']){
 const b=fs.readFileSync(new URL('assets/heroes/'+id+'.bin',root));const buffer=b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),data=decodeHero(buffer);assert(data.front.length>0);assert(data.geometry.index.array.every(i=>i<data.geometry.attributes.position.count));assert.throws(()=>decodeHero(buffer.slice(0,20)));
 const model=createHero(id);model.root.position.set(23,0,12);model.body.rotation.y=.6;assert(await upgradeHero(id,model));assert.equal(model.source,'TripoSR');assert.deepEqual(model.root.position.toArray(),[23,0,12]);assert.equal(model.body.rotation.y,.6);
 for(const phase of [0,1,2,3,4,5]){model.animate(phase,true,phase,true);model.body.traverse(o=>{if(o.isMesh)assert(o.geometry.attributes.position.array.every(Number.isFinite))});}
 assert.equal(model.body.children.filter(x=>x.name==='soft-blush').length,2);const face=model.body.getObjectByName('Reference face');assert.equal(face.geometry.attributes.color.itemSize,4);assert(face.geometry.attributes.color.array.every(v=>v>=0&&v<=1));assert(model.body.getObjectByName('TripoSR '+id).geometry.boundingBox.max.y<data.geometry.boundingBox.max.y);console.log('PASS:',id,'mesh, reference face, animation, retained avatar position');
}
globalThis.fetch=async()=>({ok:false});const fallback=createHero('koriyo'),before=fallback.body.children.length;assert.equal(await upgradeHero('koriyo',fallback),false);assert.equal(fallback.body.children.length,before);console.log('PASS: download failure retains the existing playable hero.');
