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
