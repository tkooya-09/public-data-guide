import assert from 'node:assert/strict';
import * as T from '../village/three.module.js';
import {createHeartShots,BASIC_HEART} from '../village/heart-shot.js';
const scene=new T.Scene(),enemies=[],world={allowed:()=>true},hearts=createHeartShots({scene,world,enemies});
assert(hearts.fire({x:0,z:0},0));assert.equal(enemies.length,0);hearts.tick(.5);assert.equal(hearts.shots.length,1);assert(Math.abs(hearts.shots[0].z-10)<1e-7);hearts.tick(2);assert.equal(hearts.shots.length,0);assert.equal(scene.children.length,0);
const target={x:2,z:0,hp:100},behind={x:-1,z:0,hp:100},far={x:6,z:0,hp:100};enemies.push(target,behind,far);hearts.fire({x:0,z:0},Math.PI/2);assert.equal(target.hp,100);hearts.tick(1);assert.equal(target.hp,100-Math.ceil(100/3));assert.equal(behind.hp,100);assert.equal(far.hp,100);assert.equal(hearts.shots.length,0);
target.hp=0;world.allowed=(x,z)=>x<1;hearts.fire({x:0,z:0},Math.PI/2);hearts.tick(1);assert.equal(hearts.shots.length,0);assert.equal(far.hp,100);
world.allowed=()=>true;for(let i=0;i<8;i++)assert(hearts.fire({x:0,z:0},0));assert(!hearts.fire({x:0,z:0},0));hearts.clear();assert.equal(scene.children.length,0);
console.log('PASS: heart firing without enemies, facing direction, 20m range, hit-only damage, wall blocking, projectile cap and cleanup.');

world.allowed=()=>true;enemies.length=0;const locked={x:2,z:0,hp:110,maxHp:110},bystander={x:0,z:1,hp:100,maxHp:100};enemies.push(locked,bystander);for(let n=0;n<3;n++){assert(hearts.fire({x:0,z:0},0,locked));locked.z+=.1;hearts.tick(1);assert.equal(bystander.hp,100);if(n<2)assert(locked.hp>0)}assert.equal(locked.hp,0);assert.equal(hearts.shots.length,0);console.log('PASS: selected moving target tracking, three hits to defeat, no bystander damage.');

assert.equal(BASIC_HEART.range,20);enemies.length=0;const distant={x:16,z:0,hp:90,maxHp:90};enemies.push(distant);hearts.fire({x:0,z:0},0,distant);hearts.tick(1.5);assert.equal(distant.hp,60);console.log('PASS: selected enemy at 16m receives heart damage.');

hearts.clear();enemies.length=0;const chaser={x:0,z:-4,hp:90,maxHp:90};enemies.push(chaser);const runner={x:0,z:0};for(let hit=0;hit<3;hit++){runner.x+=1;runner.z+=1;assert(hearts.fire(runner,0,chaser));for(let f=0;f<30;f++){runner.z+=.02;hearts.tick(.02)}}assert.equal(chaser.hp,0);hearts.tick(2);assert.equal(scene.children.length,0);console.log('PASS: moving shooter fires behind at chaser; trails and impact particles are cleaned up.');
