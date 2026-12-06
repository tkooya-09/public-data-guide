import assert from 'node:assert/strict';
import * as T from '../village/three.module.js';
import {createEnemyModel,ENEMY_LOOKS} from '../village/enemy-models.js';
import {createCreature} from '../village/creatures.js';
import {createBossCreature,BOSSES,BOSS_SPECIES} from '../village/boss-creatures.js';
const signatures=new Set();
for(const species of Object.keys(ENEMY_LOOKS)){
 const g=createEnemyModel(species),features=g.userData.features;assert(features.length>3);assert.equal(g.userData.species,species);assert(g.userData.rig?.animate);g.userData.animate(2,true,true);const b=new T.Box3().setFromObject(g);assert(Number.isFinite(b.max.y));assert(b.min.y>-.15, species+' below ground');assert(b.max.y>1);let meshes=0,vertices=0;g.traverse(o=>{if(o.isMesh){meshes++;vertices+=o.geometry.attributes.position.count}});assert(meshes<110,species+' draw count');signatures.add(features.join('|'));assert(vertices>0);
}
assert.equal(signatures.size,17);
for(let i=0;i<6;i++)assert(createCreature(i,true).userData.species);
for(let i=0;i<9;i++){const g=createBossCreature(i);assert.equal(g.userData.species,BOSS_SPECIES[i]);assert(g.getObjectByName('enemy-regalia'));assert(BOSSES[i].hp>0)}
console.log('PASS: 17 distinct authored species, features, bounds, articulated rigs and pirate/boss integration.');
for(const species of Object.keys(ENEMY_LOOKS)){
 const g=createEnemyModel(species),pivot=g.getObjectByName('enemy-action-pivot'),animate=g.userData.rig.animate;
 g.position.set(10,0,20);g.scale.setScalar(1.7);animate(0,false,0,false,false);
 const idle=pivot.rotation.x;animate(.1,true,1,false,false);assert.notEqual(pivot.rotation.x,idle);
 animate(.2,false,1,false,true);for(let t=.25;t<.55;t+=.05)animate(t,false,1,false,true);
 assert(pivot.position.z>0,species+' attack extends');
 g.userData.hitMotion=.32;animate(.6,false,1,false,false);animate(.7,false,1,false,false);assert(pivot.position.z<0,species+' hit recoils');
 for(let t=.8;t<2;t+=.05)animate(t,false,1,false,false);
 assert.equal(pivot.position.z,0);assert.deepEqual(g.position.toArray(),[10,0,20]);assert.equal(g.scale.x,1.7);
}
console.log('PASS: all 17 species locomotion, attack windup/strike/recovery, hit recoil, unchanged world position and size.');
