import assert from 'node:assert/strict';
import {createHeroHealth} from '../village/hero-health.js';
let faints=0,saves=0;const state={},h=createHeroHealth({state,onFaint:()=>faints++,save:()=>saves++}),p={x:0,z:0};
assert.equal(h.hp,100);assert(h.hurt(25));assert.equal(h.hp,75);assert(!h.hurt(25));
for(let i=0;i<100;i++)h.tick(.1,false,p);assert.equal(h.hp,75);assert.equal(h.shield,2);
for(let i=0;i<70;i++)h.tick(.1,true,p);assert.equal(h.hp,75);
for(let i=0;i<30;i++)h.tick(.1,true,p);assert(h.hp>75&&h.hp<85);
assert(h.hurt(200));assert.equal(h.hp,50);assert.equal(faints,1);assert.equal(h.shield,8);assert(!h.hurt(50));assert(saves>=2);
const restored=createHeroHealth({state:JSON.parse(JSON.stringify(state))});assert.equal(restored.hp,50);assert.equal(restored.shield,8);
const night=createHeroHealth({state:{}});night.tick(.1,true,p,[{x:0,z:0,hp:100,level:1}],true);assert.equal(night.hp,80);
const dead=createHeroHealth({state:{heroVitals:{hp:0}},onFaint:()=>faints++});dead.tick(.1,true,p);assert.equal(dead.hp,50);assert.equal(faints,2);
console.log('PASS: default HP, damage, hit protection, paused timers, delayed recovery, faint/respawn, persistence and night raid damage.');

const runner=createHeroHealth({state:{heroVitals:{hp:40}}});for(let i=0;i<200;i++)runner.tick(.1,true,p,[],false,true);assert.equal(runner.hp,40);for(let i=0;i<10;i++)runner.tick(.1,true,p,[],false,false);assert(Math.abs(runner.hp-43)<.001);for(let i=0;i<50;i++)runner.tick(.1,true,p,[],false,true);assert(Math.abs(runner.hp-43)<.001);runner.tick(.1,true,p,[{x:0,z:0,hp:100,level:1}],false,true);assert(runner.hp<43);assert(runner.heal(50));assert(runner.hp>70);console.log('PASS: running pauses regeneration without draining HP, walking resumes recovery, combat damage and potions still work.');
