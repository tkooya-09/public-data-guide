import assert from 'node:assert/strict';
import {bindRunControl} from '../village/run-control.js';
let clock=0,run=false;const button={attributes:{},setAttribute(k,v){this.attributes[k]=v}},control=bindRunControl(button,v=>run=v,()=>clock);
const touch={pointerType:'touch',isPrimary:false,preventDefault(){},stopPropagation(){}};
assert.equal(button.attributes['aria-pressed'],'false');button.onpointerdown(touch);assert(run);assert.equal(button.textContent,'달리기 켜짐');button.onclick({detail:1});assert(run);
clock=100;button.onpointerdown(touch);assert(!run);button.onclick({detail:1});assert(!run);
clock=1100;button.onpointerdown({pointerType:'mouse'});assert(!run);button.onclick({detail:1});assert(run);button.onclick({detail:0});assert(!run);
assert.equal(control.enabled,false);
console.log('PASS: secondary touch while joystick held, duplicate click suppression, repeated touch, mouse, keyboard and visible state');
