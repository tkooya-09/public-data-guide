import {toWorld,MAP,toMap} from './layout.js';
export const TERRAIN_NAMES={field:'들판',forest:'숲',sea:'바다',building:'건물 주변'};
export const HABITATS=['building','field','forest','field','sea','forest','field','field','forest','building','building','field'];
export const HEALTH=[80,240,150,90,190,100,120,110,100,90,180,190];
export function createTactics(world){
 const buildings=[...world.doors,...world.landmarks].filter(d=>!d.key.startsWith('tower'));
 const trees=world.layout.filter(o=>o.type==='tree').map(o=>toWorld(o.x,o.y));
 function zone(x,z){if(x>=-78&&x< -49.05&&Math.abs(z)<120)return 'sea';if(!world.allowed(x,z))return null;if(buildings.some(b=>Math.hypot(x-b.x,z-b.z)<11))return 'building';if(trees.some(t=>Math.hypot(x-t.x,z-t.z)<7))return 'forest';return 'field'}
 function accepts(id,x,z){return zone(x,z)===HABITATS[id]}
 function nearest(id,preferred){let best=null,dist=Infinity;for(let z=-117;z<=117;z+=2)for(let x=-76;x<=76;x+=2)if(accepts(id,x,z)){const d=Math.hypot(x-preferred.x,z-preferred.z);if(d<dist){dist=d;best={x,z}}}return best}
 function projection(w,h,large=false){const margin=large?24:10,scale=Math.min((w-margin*2)/MAP.width,(h-margin*2)/MAP.height),ox=(w-MAP.width*scale)/2,oy=(h-MAP.height*scale)/2;return {point(x,z){const p=toMap(x,z);return {x:ox+p.x*scale,y:oy+p.y*scale}},world(x,y){return toWorld((x-ox)/scale,(y-oy)/scale)},scale}}
 return {zone,accepts,nearest,projection};
}
