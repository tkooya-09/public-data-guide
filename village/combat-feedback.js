import * as T from './three.module.js';
export function createCombatFeedback(scene){
 const bursts=[],falls=[],warnings=new Map(),ringGeometry=new T.RingGeometry(.88,1,48);
 function clearWarning(id){const ring=warnings.get(id);if(!ring)return;scene.remove(ring);ring.material.dispose();warnings.delete(id)}
 function warning(id,p,radius,progress){let ring=warnings.get(id);if(!ring){ring=new T.Mesh(ringGeometry,new T.MeshBasicMaterial({color:'#ff613f',transparent:true,opacity:.8,side:T.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;scene.add(ring);warnings.set(id,ring)}ring.position.set(p.x,.16,p.z);ring.scale.setScalar(radius);ring.material.color.set(progress>.65?'#ff3232':'#ffc04a');ring.material.opacity=.45+progress*.5;}
 function reward(p,rank='boss'){
  if(bursts.length>=8){const old=bursts.shift();scene.remove(old.group);old.material.dispose();old.geo.dispose()}
  const group=new T.Group(),material=new T.MeshBasicMaterial({color:rank==='final'?'#ffd85b':rank==='mini'?'#a3edff':'#d6a4ff',transparent:true,opacity:1,depthWrite:false});
  group.position.set(p.x,0,p.z);const ring=new T.Mesh(ringGeometry,material);ring.rotation.x=-Math.PI/2;ring.position.y=.2;group.add(ring);
  const geo=new T.OctahedronGeometry(.10);for(let i=0;i<16;i++){const star=new T.Mesh(geo,material);star.userData.angle=i*Math.PI*2/16;group.add(star)}scene.add(group);bursts.push({group,material,geo,age:0});
 }
 function defeat(mesh,heavy=false){
  if(falls.length>=24)scene.remove(falls.shift().mesh);
  const ghost=mesh.clone(true);ghost.visible=true;ghost.traverse(o=>{if(o.geometry?.type==='PlaneGeometry')o.visible=false});scene.add(ghost);falls.push({mesh:ghost,age:0,duration:heavy?1.15:.75,scale:ghost.scale.clone(),y:ghost.position.y,heavy});
 }
 function tick(dt){for(let i=bursts.length-1;i>=0;i--){const b=bursts[i];b.age+=dt;const t=b.age/1.5;b.material.opacity=Math.max(0,1-t);b.group.children[0].scale.setScalar(.5+t*4);for(const star of b.group.children.slice(1)){const a=star.userData.angle;star.position.set(Math.sin(a)*t*3,.5+Math.sin(Math.min(1,t)*Math.PI)*2,Math.cos(a)*t*3);star.rotation.y=t*8}if(t>=1){scene.remove(b.group);b.material.dispose();b.geo.dispose();bursts.splice(i,1)}}for(let i=falls.length-1;i>=0;i--){const f=falls[i];f.age+=dt;const t=Math.min(1,f.age/f.duration),fall=Math.min(1,t/.6);f.mesh.rotation.z=Math.sin(fall*Math.PI/2)*(f.heavy?1.35:1.5);f.mesh.position.y=f.y+Math.sin(fall*Math.PI)*(f.heavy?.1:.25);f.mesh.scale.copy(f.scale).multiplyScalar(t>.65?Math.max(.01,(1-t)/.35):1);if(t>=1){scene.remove(f.mesh);falls.splice(i,1)}}}
 function clear(){for(const b of bursts){scene.remove(b.group);b.material.dispose();b.geo.dispose()}bursts.length=0;for(const f of falls)scene.remove(f.mesh);falls.length=0;for(const id of [...warnings.keys()])clearWarning(id)}
 return {warning,clearWarning,reward,defeat,tick,clear,get rewardCount(){return bursts.length},get fallingCount(){return falls.length},get warningCount(){return warnings.size}};
}
// A boss plants its feet and telegraphs a dodgeable strike before applying damage.
export function bossAttackStep(actor,dt,distance,ready){
 const radius=Math.max(1.3,actor.root.scale.x*.85);
 if(!actor.boss)return {strike:ready&&distance<radius,radius};
 if(actor.windup>0){actor.windup=Math.max(0,actor.windup-dt);if(actor.windup===0){actor.cool=distance<radius?15:2;return {strike:distance<radius,radius,finished:true}}return {strike:false,radius,progress:1-actor.windup/.85}}
 if(ready&&distance<radius+1){actor.windup=.85;return {strike:false,radius,progress:0,started:true}}
 return {strike:false,radius};
}
