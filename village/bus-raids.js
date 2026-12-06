import * as T from './three.module.js';
import {spinePoints,toWorld} from './layout.js';
import {createCreature} from './creatures.js?v=85';
import {animateSculptActor} from './sculpt-models.js?v=24';
// The getaway bus follows the same curved center road drawn on both maps.
export function createBusRaids({scene,world,bank,spawnEnemy,notify,saved=[]}){
 const buses=[];
 function add(level,data={}){
  let path=spinePoints().map(p=>toWorld(p.x,p.y));if(level%2)path.reverse();
  const lengths=[0];for(let i=1;i<path.length;i++)lengths.push(lengths[i-1]+Math.hypot(path[i].x-path[i-1].x,path[i].z-path[i-1].z));
  const stop=path.reduce((best,p,i)=>Math.hypot(p.x-bank.x,p.z-bank.z)<Math.hypot(path[best].x-bank.x,path[best].z-bank.z)?i:best,0);
  const mesh=new T.Group();mesh.name='villain-bus';
  const box=(color,x,y,z,w,h,d)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color,roughness:.7}));m.position.set(x,y,z);mesh.add(m);return m};
  box('#66557f',0,1.4,0,2.5,2.3,5.6);box('#e3c8a3',0,2.6,0,2.5,.25,5.6);box('#acd9df',0,1.95,2.82,2.1,.9,.04);
  for(const side of [-1,1]){for(const z of [-1.8,-.5,.8])box('#acd9df',side*1.26,2,z,.04,.8,.9);for(const z of [-1.8,1.8]){const wheel=new T.Mesh(new T.CylinderGeometry(.48,.48,.24,12),new T.MeshStandardMaterial({color:'#30323b'}));wheel.rotation.z=Math.PI/2;wheel.position.set(side*1.3,.5,z);mesh.add(wheel)}box('#fff0ae',side*.8,.9,2.84,.4,.3,.08)}
  const door=box('#382d51',1.28,1.3,1.8,.08,1.8,.8);
  const crew=[];for(let id=0;id<6;id++){const m=createCreature(id,true);m.scale.multiplyScalar(.38);m.position.set((id%2-.5)*1.1,2.75,(Math.floor(id/2)-1)*1.3);mesh.add(m);crew.push(m)}
  const bus={level,crewCount:6,distance:0,unloaded:0,unloadClock:0,...data,mesh,crew,path,lengths,stopDistance:lengths[stop],door};
  crew.forEach((m,i)=>m.visible=i<Math.min(6,bus.crewCount-bus.unloaded));buses.push(bus);scene.add(mesh);position(bus);return bus;
 }
 function position(b){let i=1;while(i<b.lengths.length-1&&b.lengths[i]<b.distance)i++;const a=b.path[i-1],p=b.path[i],t=Math.min(1,Math.max(0,(b.distance-b.lengths[i-1])/(b.lengths[i]-b.lengths[i-1]||1)));b.mesh.position.set(a.x+(p.x-a.x)*t,0,a.z+(p.z-a.z)*t);b.mesh.rotation.y=Math.atan2(p.x-a.x,p.z-a.z);}
 for(const data of saved)add(data.level,data);
 function tick(dt){for(const b of [...buses]){
  if(b.unloaded<b.crewCount&&b.distance>=b.stopDistance){b.door.visible=false;b.unloadClock+=dt;
   if(b.unloadClock>=3.2){b.unloadClock-=3.2;const id=b.unloaded++,pos=b.mesh.position,angle=b.mesh.rotation.y;const landing=world.safeSpawn({x:pos.x+Math.cos(angle)*2.2,z:pos.z-Math.sin(angle)*2.2+(id%3-1)*.7});
    spawnEnemy({id:id%6,level:b.level,hp:80+b.level*30,x:landing.x,z:landing.z,spawn:landing,lane:id%3,landing:0,source:'bus'});b.crew.forEach((m,i)=>m.visible=i<Math.min(6,b.crewCount-b.unloaded));
    if(id===0)notify('악당 버스가 멈췄어요!','악당 '+b.crewCount+'마리가 차례로 내려 은행을 노려요.');
   }
  }else{b.door.visible=true;b.distance=Math.min(b.unloaded<b.crewCount?b.stopDistance:b.lengths.at(-1),b.distance+dt*4);position(b)}
  for(const member of b.crew)if(member.visible)animateSculptActor(member,dt,false,false);
  if(b.unloaded===b.crewCount&&b.distance>=b.lengths.at(-1)){scene.remove(b.mesh);buses.splice(buses.indexOf(b),1)}
 }}
 function clear(){for(const b of buses)scene.remove(b.mesh);buses.length=0}
 const snapshot=()=>buses.map(({level,crewCount,distance,unloaded,unloadClock})=>({level,crewCount,distance,unloaded,unloadClock}));
 return {buses,add,tick,clear,snapshot};
}
