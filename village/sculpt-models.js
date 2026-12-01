import * as T from './three.module.js';
import {GLTFLoader} from './vendor/loaders/GLTFLoader.js?v=24';
const templates=new Map(),queue=[];
const shadowGeometry=new T.CircleGeometry(.42,24),shadowMaterial=new T.MeshBasicMaterial({color:'#41644d',transparent:true,opacity:.14,depthWrite:false});let loading=0;
function scheduled(task){return new Promise((resolve,reject)=>{queue.push({task,resolve,reject});pump()})}
function pump(){while(loading<4&&queue.length){const job=queue.shift();loading++;Promise.resolve().then(job.task).then(job.resolve,job.reject).finally(()=>{loading--;pump()})}}
export function loadSculpt(key){
 if(!templates.has(key)){
  const path=key==='koriyo'?'./assets/koriyo-sculpt/koriyo.glb':'./assets/sculpt/'+key+'.glb';
  const pending=scheduled(async()=>{const response=await fetch(new URL(path+'?v=24',import.meta.url),{signal:AbortSignal.timeout(25000)});if(!response.ok)throw Error('Model download failed: '+key);const bytes=await response.arrayBuffer();return await new Promise((resolve,reject)=>new GLTFLoader().parse(bytes,'',gltf=>resolve(gltf.scene),reject))});
  templates.set(key,pending);pending.catch(()=>{if(templates.get(key)===pending)templates.delete(key)});
 }
 return templates.get(key);
}
export function createSculptRig(scene){
 const nodes={};scene.traverse(o=>{const name=o.name.toLowerCase().replace(/[^a-z]/g,'');if(['body','head','lefthip','righthip','leftshoulder','rightshoulder'].includes(name))nodes[name]=o;o.castShadow=false});
 const rest=new Map(Object.values(nodes).map(n=>[n,{position:n.position.clone(),rotation:n.rotation.clone()}]));
 return {nodes,animate(t,moving,phase,waving=false,attacking=false){
  for(const [node,base] of rest){node.position.copy(base.position);node.rotation.copy(base.rotation)}
  const body=nodes.body,head=nodes.head;if(body){body.position.y+=moving?Math.abs(Math.sin(phase))*.025:Math.sin(t*2)*.008;body.rotation.z+=moving?Math.sin(phase)*.018:0}
  if(head)head.rotation.z+=Math.sin(t*1.4)*.018;
  for(const [i,side] of ['left','right'].entries()){
   const leg=nodes[side+'hip'],arm=nodes[side+'shoulder'],stride=moving?Math.sin(phase+i*Math.PI):0;
   if(leg)leg.rotation.x+=stride*.32;
   if(arm){arm.rotation.x-=stride*.35;if(attacking)arm.rotation.x-=.65*Math.max(0,Math.sin(t*13));if(i===1&&waving){arm.rotation.z+=2+Math.sin(t*10)*.16;arm.rotation.x-=.25}}
  }
 }};
}
export async function upgradeSculptHero(key,model){
 try{const template=await loadSculpt(key),visual=template.clone(true),rig=createSculptRig(visual);model.body.clear();model.body.position.y=0;model.body.rotation.z=0;model.body.add(visual);model.animate=(t,moving,phase,waving,attacking)=>rig.animate(t,moving,phase,waving,attacking);model.source='Blender sculpt';model.rig=rig;return true}
 catch(error){if(typeof window!=='undefined')console.warn('Using lightweight character:',key,error.message);return false}
}
export function attachSculpt(group,key){
 const fallback=[...group.children];group.userData.modelKey=key;
 group.userData.ready=loadSculpt(key).then(template=>{const visual=template.clone(true),rig=createSculptRig(visual);const box=new T.Box3().setFromObject(visual);group.userData.assetHeight=box.max.y;fallback.forEach(o=>group.remove(o));group.add(visual);const shadow=new T.Mesh(shadowGeometry,shadowMaterial);shadow.rotation.x=-Math.PI/2;shadow.position.y=.015;visual.add(shadow);group.userData.sculpt=visual;group.userData.rig=rig;group.userData.source='Blender sculpt';return true}).catch(error=>{if(typeof window!=='undefined')console.warn('Using lightweight creature:',key,error.message);return false});return group;
}
export function animateSculptActor(group,dt,attacking=false,movingOverride){
 const data=group.userData,rig=data.rig;if(!rig)return;attacking=attacking||(data.attackMotion||0)>0;data.attackMotion=Math.max(0,(data.attackMotion||0)-dt);const p=group.position,previous=data.lastSculptPosition;
 const moving=movingOverride??(previous?Math.hypot(p.x-previous.x,p.z-previous.z)>.001:false);data.lastSculptPosition={x:p.x,z:p.z};data.sculptTime=(data.sculptTime||0)+dt;data.sculptPhase=(data.sculptPhase||0)+(moving?dt*7:0);rig.animate(data.sculptTime,moving,data.sculptPhase,false,attacking);
}
