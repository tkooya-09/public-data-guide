import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import * as T from '../village/three.module.js';
import {createCharacter} from '../village/characters.js';
import {createCreature} from '../village/creatures.js';
import {attachSculpt,animateSculptActor,loadSculpt,createSculptRig} from '../village/sculpt-models.js?v=24';
let requests=0,active=0,maxActive=0;
globalThis.fetch=async url=>{requests++;active++;maxActive=Math.max(maxActive,active);try{const data=await fs.readFile(new URL(String(url).split('?')[0]));return {ok:true,arrayBuffer:async()=>data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength)}}finally{active--}};
const heroes=['koriyo','alkong','dalkong','trex'].map(createCharacter);heroes.forEach(m=>{m.root.position.set(4,0,8);m.body.rotation.y=1.1});
assert((await Promise.all(heroes.map(m=>m.ready))).every(Boolean));
for(const m of heroes){assert.equal(m.source,'Blender sculpt');assert.equal(m.body.rotation.y,1.1);assert.equal(m.root.position.x,4);for(const t of [0,.2,.5,1,2]){m.animate(t,true,t*7,true);m.root.updateMatrixWorld(true);m.root.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite)))}assert(m.rig.nodes.rightshoulder);assert(m.rig.nodes.lefthip)}
const cast=[...Array.from({length:12},(_,i)=>createCreature(i)),...Array.from({length:6},(_,i)=>createCreature(i,true)),...Array.from({length:2},(_,i)=>attachSculpt(new T.Group(),'bandit-'+i))];
for(const actor of cast){actor.position.set(11,0,12);actor.rotation.y=.6;const bar=new T.Group();bar.name='Health marker';actor.add(bar)}
assert((await Promise.all(cast.map(a=>a.userData.ready))).every(Boolean));
for(const actor of cast){assert(actor.userData.sculpt);assert(actor.getObjectByName('Health marker'));assert.equal(actor.position.x,11);assert.equal(actor.rotation.y,.6);for(let i=0;i<12;i++){actor.position.x+=.02;animateSculptActor(actor,.05,true);actor.updateMatrixWorld(true);actor.traverse(o=>{assert(o.matrixWorld.elements.every(Number.isFinite));if(o.isMesh){assert(!o.material.map,'No projected face images');assert(o.geometry.attributes.position.array.every(Number.isFinite))}})}assert(actor.userData.assetHeight>1.5&&actor.userData.assetHeight<3.5)}
assert(cast[1].scale.x>=1.25);assert(cast[11].scale.x>=1.2);
const before=requests,copy=createCreature(3);await copy.userData.ready;assert.equal(requests,before);assert.notEqual(copy.userData.sculpt,cast[3].userData.sculpt);assert.notEqual(copy.userData.rig.nodes.body,cast[3].userData.rig.nodes.body);
const old=cast[3].userData.rig.nodes.rightshoulder.rotation.x;animateSculptActor(copy,.2,true,true);assert.equal(cast[3].userData.rig.nodes.rightshoulder.rotation.x,old);
assert(maxActive<=4);assert.equal(requests,24);
const bad=new T.Group(),fallback=new T.Mesh(new T.SphereGeometry(),new T.MeshBasicMaterial());bad.add(fallback);attachSculpt(bad,'missing-test');assert.equal(await bad.userData.ready,false);assert(bad.children.includes(fallback));
console.log('PASS: all 24 sculpt models, independent articulated walk/attack/wave poses, retained health bars and world positions, tank scales, cached downloads (max 4 concurrent), download failure fallback.');
