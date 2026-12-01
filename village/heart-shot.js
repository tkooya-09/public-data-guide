import * as T from './three.module.js';
export const BASIC_HEART={name:'💕 작은 하트',range:20,hitsToDefeat:3,speed:12,cooldown:.8};
const shape=new T.Shape();shape.moveTo(0,-.28);shape.bezierCurveTo(-.52,.02,-.34,.52,0,.23);shape.bezierCurveTo(.34,.52,.52,.02,0,-.28);
const geometry=new T.ExtrudeGeometry(shape,{depth:.06,bevelEnabled:true,bevelSize:.025,bevelThickness:.02,bevelSegments:2,steps:1,curveSegments:10});
const pink=new T.MeshStandardMaterial({color:'#ff80ac',emissive:'#ff477e',emissiveIntensity:.25,roughness:.45}),light=new T.MeshStandardMaterial({color:'#ffc0d7',roughness:.5});
export function createHeartShots({scene,world,enemies,camera}){
 const shots=[];
 function fire(p,angle=0,target=null){if(shots.length>=8)return false;const mesh=new T.Group();mesh.name='basic-heart-shot';const heart=new T.Mesh(geometry,pink);heart.scale.setScalar(.68);const little=new T.Mesh(geometry,light);little.scale.setScalar(.32);little.position.set(.23,.18,-.02);mesh.add(heart,little);mesh.position.set(p.x,1.15,p.z);scene.add(mesh);shots.push({mesh,x:p.x,z:p.z,dx:Math.sin(angle),dz:Math.cos(angle),distance:0,target});return true}
 function tick(dt){for(let i=shots.length-1;i>=0;i--){const s=shots[i];let remove=false,left=Math.min(Math.max(0,dt)*BASIC_HEART.speed,BASIC_HEART.range-s.distance);while(left>1e-8&&!remove){if(s.target){if(s.target.hp<=0||!enemies.includes(s.target)){remove=true;break}const dx=s.target.x-s.x,dz=s.target.z-s.z,d=Math.hypot(dx,dz);if(d>.001){s.dx=dx/d;s.dz=dz/d}}const step=Math.min(.12,left),x=s.x+s.dx*step,z=s.z+s.dz*step;left-=step;s.distance+=step;if(!world.allowed(x,z)){remove=true;break}s.x=x;s.z=z;const target=(s.target?[s.target]:enemies).filter(e=>e.hp>0&&!e.landing&&Math.hypot(e.x-x,e.z-z)<.65).sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))[0];if(target){target.heartMaxHp=target.maxHp||target.heartMaxHp||target.hp;target.hp=Math.max(0,target.hp-Math.ceil(target.heartMaxHp/(target.heartHits||BASIC_HEART.hitsToDefeat)));remove=true;break}}s.mesh.position.set(s.x,1.15+Math.sin(s.distance*3)*.04,s.z);if(camera)s.mesh.quaternion.copy(camera.quaternion);if(remove||s.distance>=BASIC_HEART.range-1e-8){scene.remove(s.mesh);shots.splice(i,1)}}}
 function clear(){for(const s of shots)scene.remove(s.mesh);shots.length=0}
 return {fire,tick,clear,shots};
}
