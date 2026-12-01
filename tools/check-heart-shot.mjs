import assert from 'node:assert/strict';
import * as T from '../village/three.module.js';
import {createHeartShots,BASIC_HEART} from '../village/heart-shot.js';
const scene=new T.Scene(),enemies=[],world={allowed:()=>true},hearts=createHeartShots({scene,world,enemies});
assert(hearts.fire({x:0,z:0},0));assert.equal(enemies.length,0);hearts.tick(.5);assert.equal(hearts.shots.length,1);assert(Math.abs(hearts.shots[0].z-3)<1e-7);hearts.tick(.5);assert.equal(hearts.shots.length,0);assert.equal(scene.children.length,0);
const target={x:2,z:0,hp:100},behind={x:-1,z:0,hp:100},far={x:6,z:0,hp:100};enemies.push(target,behind,far);hearts.fire({x:0,z:0},Math.PI/2);assert.equal(target.hp,100);hearts.tick(1);assert.equal(target.hp,100-BASIC_HEART.damage);assert.equal(behind.hp,100);assert.equal(far.hp,100);assert.equal(hearts.shots.length,0);
target.hp=0;world.allowed=(x,z)=>x<1;hearts.fire({x:0,z:0},Math.PI/2);hearts.tick(1);assert.equal(hearts.shots.length,0);assert.equal(far.hp,100);
world.allowed=()=>true;for(let i=0;i<8;i++)assert(hearts.fire({x:0,z:0},0));assert(!hearts.fire({x:0,z:0},0));hearts.clear();assert.equal(scene.children.length,0);
console.log('PASS: heart firing without enemies, facing direction, 4m range, hit-only damage, wall blocking, projectile cap and cleanup.');
