import {mergeGeometries} from './vendor/utils/BufferGeometryUtils.js';
import * as T from './three.module.js';
export const RANKS={normal:{label:'일반',color:'#859ba9'},elite:{label:'정예',color:'#56a9d6'},mini:{label:'중간보스',color:'#bd83e6'},boss:{label:'보스',color:'#ed9862'},final:{label:'최종보스',color:'#f3cf69'}};
export function enemySize(hp,level=1){return Math.min(2.65,.92+.24*Math.sqrt(Math.max(1,hp)/65)+.025*Math.min(12,level))}
const sphere=new T.SphereGeometry(1,16,12),mats=new Map();
function material(c){if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.46,metalness:.2}));return mats.get(c)}
// Kept outside the sculpt loader's replacement group so details survive GLB loading.
export function enemyRegalia(parent,rank='normal',kind=0,height=2){
 const g=new T.Group();g.name='enemy-regalia';const c=(RANKS[rank]||RANKS.normal).color,boss=['mini','boss','final'].includes(rank);
 // Only a small rank crest: clothing and anatomy are now individually authored.
 if(boss||rank==='elite'){const n=rank==='final'?3:rank==='boss'?2:1;for(let i=0;i<n;i++){const gem=new T.Mesh(new T.OctahedronGeometry(boss?.075:.045),material(c));gem.position.set((i-(n-1)/2)*.18,height+.12,0);g.add(gem)}}
 parent.add(g);return g;
}
export function mergeEnemyDetails(group){
 const buckets=new Map();for(const child of [...group.children]){if(!child.isMesh||Array.isArray(child.material))continue;child.updateMatrix();const source=child.geometry,geo=source.index?source.toNonIndexed():source.clone();geo.applyMatrix4(child.matrix);let b=buckets.get(child.material);if(!b){b={geos:[],nodes:[]};buckets.set(child.material,b)}b.geos.push(geo);b.nodes.push(child)}
 for(const [mat,b] of buckets){const merged=mergeGeometries(b.geos);if(merged){b.nodes.forEach(n=>group.remove(n));const mesh=new T.Mesh(merged,mat);mesh.name='merged-enemy-details';group.add(mesh)}b.geos.forEach(g=>g.dispose())}
}
