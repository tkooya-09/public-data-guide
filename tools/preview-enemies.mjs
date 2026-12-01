// Export authored model surfaces for offline visual review in Blender.
import fs from 'node:fs';
import * as T from '../village/three.module.js';
import {createEnemyModel} from '../village/enemy-models.js';
const species=process.argv.slice(3),columns=species.length===9?3:4,data=[];
for(const [n,id] of species.entries()){
 const g=createEnemyModel(id),bounds=new T.Box3().setFromObject(g),size=bounds.getSize(new T.Vector3());g.scale.setScalar(2.3/Math.max(size.y,size.x));g.position.set((n%columns-(columns-1)/2)*3.1,(Math.floor((species.length-1)/columns)-Math.floor(n/columns))*3.1,0);g.updateMatrixWorld(true);
 g.traverse(o=>{if(!o.isMesh)return;const v=o.geometry.attributes.position,vertices=[];for(let i=0;i<v.count;i++)vertices.push(new T.Vector3().fromBufferAttribute(v,i).applyMatrix4(o.matrixWorld).toArray());const indices=o.geometry.index?Array.from(o.geometry.index.array):Array.from({length:v.count},(_,i)=>i),faces=[];for(let i=0;i<indices.length;i+=3)faces.push(indices.slice(i,i+3));data.push({vertices,faces,color:o.material.color.toArray()})});
}fs.writeFileSync(process.argv[2],JSON.stringify(data));
