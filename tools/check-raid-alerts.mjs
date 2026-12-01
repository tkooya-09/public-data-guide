import assert from 'node:assert/strict';
import {upcomingRaids,warnUpcomingRaids} from '../village/raid-alerts.js';
let s={time:0,wave:0,busWave:0},messages=[];const notify=(...m)=>messages.push(m);
assert(warnUpcomingRaids(s,notify));assert(messages[0][0].includes('해적 공격까지 1분'));assert(messages[0][1].includes('1마리'));assert.equal(messages[0][2],8000);
s.time=1;assert(!warnUpcomingRaids(s,notify));s=JSON.parse(JSON.stringify(s));assert(!warnUpcomingRaids(s,notify));
for(let n=1;n<=5;n++){s.time=n*60;assert(warnUpcomingRaids(s,notify));const pirate=upcomingRaids(s).find(r=>r.kind==='pirate');assert.equal(pirate.count,n+1);assert.equal(pirate.remaining,60)}
assert(messages.some(m=>m[0].includes('버스 공격까지 1분')));
const resumed={time:325,wave:5,busWave:0};warnUpcomingRaids(resumed,notify);assert.equal(upcomingRaids(resumed).find(r=>r.kind==='bus').remaining,35);assert.equal(upcomingRaids(resumed).find(r=>r.kind==='pirate').remaining,35);assert(messages.at(-1)[0].includes('35초'));
assert.equal(upcomingRaids({time:360}).find(r=>r.kind==='bus').remaining,360);
console.log('PASS: minute ship counts, 60-second warnings, deduplication, reload persistence and independent bus countdown.');
