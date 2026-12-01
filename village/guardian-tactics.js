import {toWorld,MAP,toMap,spinePoints,ROAD_BRANCHES} from './layout.js';
export const TERRAIN_NAMES={land:'육지 · 은행 주변',field:'풀밭',forest:'나무 주변',lake:'자유 이동 · 물가 공격력 2배',road:'길',building:'건물 주변'};
export const HABITATS=['building','field','land','field','lake','forest','road','field','forest','building','building','field'];
export const HEALTH=[80,360,150,90,190,100,120,110,100,90,180,320];
export function createTactics(world){
 const buildings=[...world.doors,...world.landmarks].filter(d=>!d.key.startsWith('tower'));
 const trees=world.tacticalTrees||world.layout.filter(o=>o.type==='tree').map(o=>toWorld(o.x,o.y));
 const lakes=world.layout.filter(o=>o.type==='lake').map(o=>({...toWorld(o.x,o.y),r:Math.max(25,Math.min(90,Number(o.r)||52))*MAP.scale}));
 const spine=spinePoints(),segments=[];
 const line=(a,b,r)=>segments.push({a:toWorld(a.x,a.y),b:toWorld(b.x,b.y),r});
 for(let i=1;i<spine.length;i++)line(spine[i-1],spine[i],4);
 for(const p of ROAD_BRANCHES)line({x:MAP.width/2,y:p.y},p,1.7);
 for(const o of world.layout.filter(o=>['bldg','goal','gtx','tomb','shop','bank','house','tower'].includes(o.type))){const p={x:o.x,y:o.y+34},end=spine.reduce((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)<Math.hypot(b.x-p.x,b.y-p.y)?a:b);line(p,end,1.25)}
 function road(x,z){return segments.some(({a,b,r})=>{const dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a.x-dx*t,z-a.z-dz*t)<r})}
 function zone(x,z){if(lakes.some(l=>((x-l.x)/(l.r-.45))**2+((z-l.z)/(l.r*.8-.45))**2<1))return 'lake';if(!world.allowed(x,z))return null;if(road(x,z))return 'road';if(buildings.some(b=>Math.hypot(x-b.x,z-b.z)<11))return 'building';if(trees.some(t=>Math.hypot(x-t.x,z-t.z)<5.5))return 'forest';return 'field'}
 const bank=world.landmarks.find(d=>d.kind==='bank');
 function bankZone(x,z){return !!bank&&Math.hypot(x-bank.x,z-bank.z)<=18&&world.allowed(x,z)&&zone(x,z)!=='lake'}
 const coast=toWorld(MAP.shore,MAP.height/2).x;
 function inWater(x,z){return x<=coast||lakes.some(l=>((x-l.x)/l.r)**2+((z-l.z)/(l.r*.8))**2<=1)}
 function nearWater(x,z){return x<=coast+8||lakes.some(l=>((x-l.x)/(l.r+8))**2+((z-l.z)/(l.r*.8+8))**2<=1)}
 function accepts(id,x,z){if(id===4)return x>=-77&&x<=77&&z>=-117&&z<=117&&(world.allowed(x,z)||x<=coast||lakes.some(l=>((x-l.x)/(l.r+.7))**2+((z-l.z)/(l.r*.8+.7))**2<=1));if(bankZone(x,z))return true;return HABITATS[id]==='land'?world.allowed(x,z)&&zone(x,z)!=='lake':zone(x,z)===HABITATS[id]}
 const candidates=new Map();
 function nearest(id,preferred){const habitat=HABITATS[id];if(!candidates.has(habitat)){const list=[];for(let z=-117;z<=117;z+=2)for(let x=-48;x<=76;x+=2)if(accepts(id,x,z))list.push({x,z});candidates.set(habitat,list)}return candidates.get(habitat).reduce((best,p)=>!best||Math.hypot(p.x-preferred.x,p.z-preferred.z)<Math.hypot(best.x-preferred.x,best.z-preferred.z)?p:best,null)}
 function projection(w,h,large=false){const margin=large?24:10,scale=Math.min((w-margin*2)/MAP.width,(h-margin*2)/MAP.height),ox=(w-MAP.width*scale)/2,oy=(h-MAP.height*scale)/2;return {point(x,z){const p=toMap(x,z);return {x:ox+p.x*scale,y:oy+p.y*scale}},world(x,y){return toWorld((x-ox)/scale,(y-oy)/scale)},scale}}
 return {zone,accepts,nearest,projection,lakes,bankZone,nearWater,inWater};
}
