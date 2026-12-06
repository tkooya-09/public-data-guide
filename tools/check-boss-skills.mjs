import assert from 'node:assert/strict';
import * as T from '../village/three.module.js';
import {BOSS_SKILLS,skillZone,insideSkill,createBossSkills} from '../village/boss-skills.js';
import {createCombatFeedback} from '../village/combat-feedback.js';
assert.equal(new Set(BOSS_SKILLS.map(s=>s.name)).size,9);
for(let id=0;id<9;id++){
 const scene=new T.Scene(),messages=[],skills=createBossSkills(scene,{notify:(...m)=>messages.push(m)}),root=new T.Group();root.position.set(0,0,0);
 const a={uid:'boss'+id,bossId:id,root,x:0,z:0,name:'보스',timer:8};const p={x:0,z:1};let result=skills.step(a,.05,p,true);assert(result.started);assert(!result.strike);assert.equal(skills.count,1);
 for(let i=0;i<40&&!result.finished;i++)result=skills.step(a,.05,p,false);
 assert(result.strike);assert.equal(skills.count,0);assert.equal(messages.length,1);
 a.cool=0;result=skills.step(a,.05,p,true);for(let i=0;i<40&&!result.finished;i++)result=skills.step(a,.05,{x:20,z:20},false);
 assert(result.finished);assert(!result.strike);assert.equal(messages.filter(m=>m[0].includes('회피 성공')).length,1);skills.step(a,.05,{x:20,z:20},false);assert.equal(messages.filter(m=>m[0].includes('회피 성공')).length,1);
 skills.step(a,.05,p,true);skills.remove(a);assert.equal(skills.count,0);assert.equal(a.skillCast,null);
 const zone=skillZone(BOSS_SKILLS[id],{x:3,z:4},{x:4,z:4});assert(insideSkill(zone,{x:4,z:4}));assert(!insideSkill(zone,{x:100,z:100}));
}
const line=skillZone(BOSS_SKILLS[2],{x:0,z:0},{x:0,z:3});assert(!insideSkill(line,{x:0,z:-1}));assert(!insideSkill(line,{x:2,z:3}));
const cone=skillZone(BOSS_SKILLS[1],{x:0,z:0},{x:0,z:3});assert(!insideSkill(cone,{x:0,z:-1}));
const scene=new T.Scene(),fx=createCombatFeedback(scene);fx.reward({x:1,z:2},'final');assert.equal(fx.rewardCount,1);fx.tick(1.6);assert.equal(fx.rewardCount,0);assert.equal(scene.children.length,0);for(let i=0;i<12;i++)fx.reward({x:0,z:0});assert.equal(fx.rewardCount,8);fx.clear();assert.equal(scene.children.length,0);
console.log('PASS: 9 unique telegraphed skills, locked aim, hit/dodge bounds, one dodge notice, death cancellation, reward effects bounded and cleaned.');
