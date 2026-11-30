import assert from 'node:assert/strict';
import {WEAPONS,strikeWeapon,weaponRange} from '../village/weapon-power.js';
import {combatStats} from '../village/guardian-growth.js';
const enemy=(x,z,more={})=>({x,z,hp:1000,landing:0,...more});
for(let id=0;id<12;id++){
 const g={id,hp:100,weaponLevel:0,mesh:{position:{x:0,z:0}}},stats=combatStats(g,[g],['','','',500,10,1]),primary=enemy(2,0),second=enemy(3,0),far=enemy(100,0),landing=enemy(2,.1,{landing:1}),dead=enemy(2,.2,{hp:0});
 const targets=[primary,second,far,landing,dead];const hits=strikeWeapon(g,primary,targets,stats,10);
 assert.equal(primary.hp,986);assert.equal(far.hp,1000);assert.equal(landing.hp,1000);assert.equal(dead.hp,0);
 assert.equal(hits.length,WEAPONS[id].extra?2:1);assert(stats.cooldown<1);
 if(id===5){assert(primary.slow>=13);assert(second.slow>=13)}if([1,10,11].includes(id))assert(primary.stun>10);
 g.weaponLevel=5;const upgraded=combatStats(g,[g],['','','',500,10,1]);assert.equal(upgraded.damage,31.5);assert(upgraded.cooldown<stats.cooldown);assert(weaponRange(id,5)>weaponRange(id));
}
const horse={id:6,mesh:{position:{x:0,z:0}}},a=enemy(3,0),behind=enemy(-1,0),aside=enemy(4,4),front=enemy(5,0);strikeWeapon(horse,a,[a,behind,aside,front],{damage:20,level:0},1);assert.equal(front.hp,986);assert.equal(behind.hp,1000);assert.equal(aside.hp,1000);
const dragon={id:4,mesh:{position:{x:0,z:0}}},center=enemy(1,0),crowd=Array.from({length:20},(_,i)=>enemy(1,i*.05));assert.equal(strikeWeapon(dragon,center,[center,...crowd],{damage:20,level:0},1).length,6);
console.log('PASS: all 12 weapon profiles, stronger/faster upgrades, bounded splash, straight piercing, slow/stun and dead/landing exclusion.');
