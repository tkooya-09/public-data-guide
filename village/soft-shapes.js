import * as T from './three.module.js';

// Shared, low-poly rounded shapes. Reuse these geometries for instanced scenery.
export function roundedBoxGeometry(radius=.12,segments=4){
 const geometry=new T.BoxGeometry(1,1,1,segments,segments,segments),p=geometry.attributes.position,n=geometry.attributes.normal;
 const point=new T.Vector3(),core=new T.Vector3(),normal=new T.Vector3(),inner=.5-radius;
 for(let i=0;i<p.count;i++){
  point.fromBufferAttribute(p,i);for(const axis of ['x','y','z']){const v=point[axis],step=Math.round(Math.abs(v)*segments);point[axis]=step===0?0:Math.sign(v)*(inner+radius*(step-1)/(segments/2-1))}core.copy(point).clampScalar(-inner,inner);normal.copy(point).sub(core).normalize();point.copy(core).addScaledVector(normal,radius);
  p.setXYZ(i,point.x,point.y,point.z);n.setXYZ(i,normal.x,normal.y,normal.z);
 }
 return geometry;
}

export function softRoofGeometry(){
 const levels=[[-.5,.66],[-.44,.71],[-.34,.70],[.25,.25],[.43,.11],[.49,.035]],count=32,positions=[],indices=[];
 for(const [y,r] of levels)for(let i=0;i<count;i++){
  const a=i/count*Math.PI*2,c=Math.cos(a),s=Math.sin(a);
  positions.push(Math.sign(c)*Math.pow(Math.abs(c),.34)*r,y,Math.sign(s)*Math.pow(Math.abs(s),.34)*r);
 }
 for(let row=0;row<levels.length-1;row++)for(let i=0;i<count;i++){
  const a=row*count+i,b=row*count+(i+1)%count,c=a+count,d=b+count;indices.push(a,c,b,b,c,d);
 }
 const bottom=positions.length/3;positions.push(0,-.5,0);const top=positions.length/3;positions.push(0,.5,0);
 for(let i=0;i<count;i++){indices.push(bottom,i,(i+1)%count);const a=(levels.length-1)*count+i,b=(levels.length-1)*count+(i+1)%count;indices.push(top,b,a)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();return g;
}
