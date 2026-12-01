import assert from 'node:assert/strict';
import {bindGuardDrag} from '../village/guard-drag.js';
class Surface{handlers={};addEventListener(type,fn){(this.handlers[type]??=[]).push(fn)}emit(type,data={}){const event={pointerId:1,button:0,clientX:0,clientY:0,preventDefault(){},stopImmediatePropagation(){this.stopped=true},...data};for(const fn of this.handlers[type]||[])fn(event);return event}}
const root=new Surface(),doc=new Surface(),canvas={getBoundingClientRect:()=>({left:100,right:300,top:100,bottom:400})},card={},unit={uid:'g1'};let drops=0,selected=0,ends=[];
bindGuardDrag({root,doc,canvas,pickCard:t=>t===card?unit:null,pickMap:()=>unit,onSelect(){selected++},onPreview(){},onDrop(){drops++;return true},onEnd:ok=>ends.push(ok)});
const down=(target=card)=>root.emit('pointerdown',{target});const move=(x=150,y=150)=>doc.emit('pointermove',{clientX:x,clientY:y});const up=(x=150,y=150)=>doc.emit('pointerup',{clientX:x,clientY:y});
down();up();assert.equal(drops,0); // A tap still uses the accessible click placement.
down();move();up();assert.equal(drops,1);assert.equal(selected,1);assert.equal(ends.at(-1),true);assert(root.emit('click').stopped);
down(canvas);move();up();assert.equal(drops,2); // Reposition an existing map portrait.
down();move();up(20,20);assert.equal(drops,2);assert.equal(ends.at(-1),false);
down();move();doc.emit('pointercancel');up();assert.equal(drops,2);
down();move();doc.emit('keydown',{key:'Escape'});up();assert.equal(drops,2);
down();doc.emit('pointermove',{pointerId:2,clientX:150,clientY:150});up();assert.equal(drops,2);
down();move();root.hidden=true;up();assert.equal(drops,2);
console.log('PASS: card/map drag, tap fallback, one drop per gesture, click suppression, outside/cancel/Escape/hidden-modal rollback and second-pointer exclusion.');
