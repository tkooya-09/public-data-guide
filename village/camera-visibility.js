import * as T from './three.module.js';
// Fade only trees intersecting the sight corridor; preserve instanced rendering and depth.
export function blocksView(tree,camera,target){
 const cx=tree.x,cy=3*tree.size,cz=tree.z,dx=camera.x-target.x,dy=camera.y-target.y,dz=camera.z-target.z,len=dx*dx+dy*dy+dz*dz;
 if(len<.01)return false;
 const t=((cx-target.x)*dx+(cy-target.y)*dy+(cz-target.z)*dz)/len;
 if(t<0||t>1.15)return false;
 const f=Math.max(0,Math.min(1,t)),radius=2.5*tree.size+.65;
 return Math.hypot(cx-target.x-dx*f,cy-target.y-dy*f,cz-target.z-dz*f)<radius;
}
export function createCameraVisibility(trees){
 const bindings=[],opacity=trees.map(()=>1);
 function bind(batch,list){
  const geometry=batch.geometry.clone(),values=new Float32Array(list.length).fill(1),attribute=new T.InstancedBufferAttribute(values,1);attribute.setUsage(T.DynamicDrawUsage);geometry.setAttribute('treeVisibility',attribute);batch.geometry=geometry;
  const material=batch.material.clone();material.onBeforeCompile=shader=>{shader.vertexShader='attribute float treeVisibility; varying float vTreeVisibility;\n'+shader.vertexShader;shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvTreeVisibility = treeVisibility;');shader.fragmentShader='varying float vTreeVisibility;\n'+shader.fragmentShader;shader.fragmentShader=shader.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nfloat stipple = fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898,78.233))) * 43758.5453);\nif(stipple > vTreeVisibility) discard;');};material.customProgramCacheKey=()=> 'tree-sight-fade-v1';batch.material=material;bindings.push({attribute,ids:list.map(o=>o.userData.sightTree)});
 }
 function update(camera,target,dt){for(let i=0;i<trees.length;i++){const goal=blocksView(trees[i],camera,target)?.08:1;opacity[i]+=(goal-opacity[i])*Math.min(1,Math.max(0,dt)*(goal<opacity[i]?16:5));}for(const {attribute,ids} of bindings){let changed=false;ids.forEach((id,i)=>{if(Math.abs(attribute.array[i]-opacity[id])>.002){attribute.array[i]=opacity[id];changed=true}});if(changed)attribute.needsUpdate=true}}
 return {bind,update,opacity};
}
