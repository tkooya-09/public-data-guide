import assert from 'node:assert/strict';
import {createMission} from '../village/games/missions.js';
globalThis.window={};
const cx=160,cy=231.5,ro=292*.4,ri=ro*.46;
const vertices=Array.from({length:10},(_,i)=>{const a=(-90+i*36)*Math.PI/180,r=i%2?ri:ro;return {x:cx+Math.cos(a)*r,y:cy+Math.sin(a)*r}});
for(const companions of [0,3])for(const scale of [1,1.14]){
 const game=createMission('school',{context:{},heroImage:{},companions});let p={...vertices[0]},clock=0;
 function walk(target){const start={...p},steps=Math.ceil(Math.hypot(target.x-p.x,target.y-p.y)/.4),speed=66*(1-companions*.07);for(let n=1;n<=steps;n++){const q={x:start.x+(target.x-start.x)*n/steps,y:start.y+(target.y-start.y)*n/steps};for(const axis of ['x','y']){const delta=q[axis]-p[axis];if(Math.abs(delta)<1e-9)continue;game.release();game.keyDown(axis==='x'?(delta>0?'right':'left'):(delta>0?'down':'up'));const dt=Math.abs(delta)/speed;game.update(dt,clock+=dt);p[axis]=q[axis]}}game.release()}

 for(let i=1;i<10;i++){const v=vertices[i];walk({x:cx+(v.x-cx)*scale,y:cy+(v.y-cy)*scale})}
 assert(!game.done,'must return to flag');walk(vertices[0]);assert(game.done,'full circuit must finish, companions '+companions+' scale '+scale);game.dispose();
}
console.log('PASS: star circuit completes on center and outer edge with 0/3 companions; requires return to flag.');
