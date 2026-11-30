import * as T from './three.module.js';
import {createKoriyo} from './koriyo.js?v=cute-10';
export function createHero(id){
 const m=createKoriyo(),head=m.root.getObjectByName('koriyo-head'),sphere=new T.SphereGeometry(1,20,14);
 function puff(p,c,x,y,z,a,b,d){const o=new T.Mesh(sphere,new T.MeshStandardMaterial({color:c,roughness:.7}));o.position.set(x,y,z);o.scale.set(a,b,d);p.add(o);return o}
 if(id==='alkong'){
  m.root.traverse(o=>{if(!o.isMesh||!o.material)return;const c=o.material.color.getHexString();if(o.material.map||c==='ffd24d'){o.material=o.material.clone();o.material.map=null;o.material.color.set('#efa9bc')}});
  const skirt=new T.Mesh(new T.ConeGeometry(.58,.48,32,1,true),new T.MeshStandardMaterial({color:'#fff0d9',side:T.DoubleSide}));skirt.position.y=.83;m.body.add(skirt);
  for(const s of [-1,1])puff(m.body,'#e17da2',s*.19,.78,.43,.13,.13,.025);
 }else if(id==='dalkong'){
  const shell=puff(head,'#fff3c8',0,.15,-.03,.78,.68,.57);shell.scale.y=.53;
  // Helmet sits above the eyes; coloured spots distinguish the egg friend.
  shell.position.y=.36;
  for(const [x,y,z] of [[-.32,.58,.4],[.3,.68,.28],[0,.79,.08]])puff(head,'#a6bd62',x,y,z,.11,.08,.035);
 }else if(id==='trex'){
  m.root.traverse(o=>{if(!o.isMesh||!o.material)return;const c=o.material.color.getHexString();if(o.material.map||c==='ffd24d'){o.material=o.material.clone();o.material.map=null;o.material.color.set('#79b58b')}});
  head.getObjectByName('koriyo-star-head').visible=false;
  puff(head,'#79b58b',0,.03,-.02,.61,.64,.52);puff(head,'#86bd91',0,-.22,.39,.48,.25,.26);
  for(const s of [-1,1]){puff(head,'#3e785b',s*.18,-.09,.62,.032,.045,.018);puff(head,'#fff7df',s*.29,-.29,.61,.045,.085,.03)}
  for(let i=0;i<5;i++)puff(m.body,'#427e60',0,1.2+i*.28,-.3-i*.02,.1,.13,.13);
  puff(m.body,'#b8d6a6',0,1.05,.29,.26,.37,.045);
 }
 return m;
}
