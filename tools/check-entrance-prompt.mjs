import assert from 'node:assert/strict';
import {createEntrancePrompt} from '../village/entrance-prompt.js';
let dialog;globalThis.document={body:{append(n){dialog=n}},createElement(){return {style:{},children:[],open:false,setAttribute(){},append(...n){this.children.push(...n)},showModal(){this.open=true},close(){this.open=false},focus(){}}}};
let entries=[],opens=0;const prompt=createEntrancePrompt({onEnter:e=>entries.push(e),onOpen:()=>opens++});
const door={key:'shop',kind:'shop',label:'수호대 상점',x:0,z:0},p={x:0,z:0};
prompt.update(p,door,false);assert(!prompt.isOpen);
prompt.update(p,{...door,kind:'landmark'},true);assert(!prompt.isOpen);
prompt.update(p,door,true);assert(prompt.isOpen);assert.equal(opens,1);
const [cancel,accept]=dialog.children[2].children;cancel.onclick();assert(!prompt.isOpen);assert.equal(entries.length,0);
for(let i=0;i<20;i++)prompt.update(p,door,true);assert(!prompt.isOpen);
prompt.update({x:6,z:0},null,true);prompt.update(p,door,true);assert(prompt.isOpen);accept.onclick();assert.equal(entries[0],door);assert(!prompt.isOpen);
prompt.update(p,door,true);assert(!prompt.isOpen);
for(const kind of ['bank','mission']){prompt.update(p,{...door,key:kind,kind},true);assert(prompt.isOpen);cancel.onclick()}
console.log('PASS: building-only entrance prompt, confirm/cancel, no repeated prompts, re-arm after leaving, disabled while modal/inactive.');
