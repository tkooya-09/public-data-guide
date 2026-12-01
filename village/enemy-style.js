import {mergeGeometries} from './vendor/utils/BufferGeometryUtils.js';
import * as T from './three.module.js';
export const RANKS={normal:{label:'일반',color:'#859ba9'},elite:{label:'정예',color:'#56a9d6'},mini:{label:'중간보스',color:'#bd83e6'},boss:{label:'보스',color:'#ed9862'},final:{label:'최종보스',color:'#f3cf69'}};
export function enemySize(hp,level=1){return Math.min(2.65,.92+.24*Math.sqrt(Math.max(1,hp)/65)+.025*Math.min(12,level))}
const sphere=new T.SphereGeometry(1,16,12),mats=new Map();
function material(c){if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.46,metalness:.2}));return mats.get(c)}
// Kept outside the sculpt loader's replacement group so details survive GLB loading.
export function enemyRegalia(parent,rank='normal',kind=0,height=2){
 const g=new T.Group();g.name='enemy-regalia';const spec=RANKS[rank]||RANKS.normal,c=spec.color,boss=['mini','boss','final'].includes(rank);
 function p(color,x,y,z,a,b,d){const o=new T.Mesh(sphere,material(color));o.position.set(x,y,z);o.scale.set(a,b,d);g.add(o);return o}
 const k=height/2;g.scale.setScalar(k);
 p('#624d43',0,.63,.02,.43,.075,.35);p(c,0,.63,.36,.09,.085,.035);p('#fff0cf',0,.64,.4,.035,.038,.012);
 // Brass buttons, shoulder armour and a class-colored neck scarf.
 for(const side of [-1,1]){p(boss?'#4c5066':'#536175',side*.4,1.03,0,.19,.12,.22);p(c,side*.4,1.1,.04,.12,.035,.17);for(let n=0;n<2;n++)p(c,side*.12,.8+n*.13,.34,.026,.028,.02)}
 p(c,0,1.13,.02,.32,.055,.27);const tie=p(c,.25,1.05,-.27,.14,.22,.045);tie.rotation.z=-.35;
 if(boss){p(rank==='final'?'#682c47':'#4e4169',0,.78,-.3,.4,.48,.09);for(const side of [-1,1])p(c,side*.3,.47,-.36,.03,.2,.02)}
 // Rank marker is deliberately above the head, clear from facial features.
 const marker=new T.Mesh(new T.TorusGeometry(.2,.027,8,24),material(c));marker.rotation.x=Math.PI/2;marker.position.y=2.18;g.add(marker);
 const count=rank==='final'?3:rank==='boss'?2:1;
 for(let i=0;i<count;i++){const gem=new T.Mesh(new T.OctahedronGeometry(boss?.085:.05),material(c));gem.position.set((i-(count-1)/2)*.19,2.3,0);g.add(gem)}
 if(!boss){const weapon=new T.Group();weapon.position.set(.52,.65,.1);g.add(weapon);
 const handle=new T.Mesh(new T.CylinderGeometry(.035,.04,.38,10),material('#a37b51'));weapon.add(handle);
 const tip=new T.Mesh(kind%3===0?new T.OctahedronGeometry(.14):kind%3===1?new T.BoxGeometry(.1,.33,.035):new T.SphereGeometry(.12,12,8),material(kind%3===2?'#efc361':'#a8cbd3'));tip.position.y=.26;weapon.add(tip);weapon.rotation.z=-.25;
 }
 mergeEnemyDetails(g);parent.add(g);return g;
}

export function mergeEnemyDetails(group){
 const buckets=new Map();for(const child of [...group.children]){if(!child.isMesh||Array.isArray(child.material))continue;child.updateMatrix();const source=child.geometry,geo=source.index?source.toNonIndexed():source.clone();geo.applyMatrix4(child.matrix);let b=buckets.get(child.material);if(!b){b={geos:[],nodes:[]};buckets.set(child.material,b)}b.geos.push(geo);b.nodes.push(child)}
 for(const [mat,b] of buckets){const merged=mergeGeometries(b.geos);if(merged){b.nodes.forEach(n=>group.remove(n));const mesh=new T.Mesh(merged,mat);mesh.name='merged-enemy-details';group.add(mesh)}b.geos.forEach(g=>g.dispose())}
}
