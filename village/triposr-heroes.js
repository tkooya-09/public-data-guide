import * as T from './three.module.js';
import {polishHeroGeometry,addHeroBlush} from './hero-polish.js?v=20';

// TripoSR reconstruction, Z-up -> Y-up, +X-facing -> +Z-facing.
// A projected front texture preserves the supplied reference's facial details.
export function decodeHero(buffer){
 const header=new DataView(buffer);if(buffer.byteLength<16||header.getUint32(0,true)!==0x54535031||header.getUint32(12,true)!==1)throw Error('Invalid hero model');
 const count=header.getUint32(4,true),triangles=header.getUint32(8,true);if(count>65535||count<3||triangles%3)throw Error('Invalid hero geometry');
 let offset=16;const positions=new Float32Array(buffer,offset,count*3).slice();offset+=count*12;const bytes=new Uint8Array(buffer,offset,count*3);offset+=count*3;if(offset%2)offset++;if(buffer.byteLength!==offset+triangles*2||!positions.every(Number.isFinite))throw Error('Incomplete hero model');
 const colors=new Float32Array(count*3);for(let i=0;i<colors.length;i++){const c=bytes[i]/255;colors[i]=c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4)}
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage));geometry.setAttribute('color',new T.BufferAttribute(colors,3));geometry.setIndex(new T.BufferAttribute(new Uint16Array(buffer,offset,triangles).slice(),1));geometry.computeVertexNormals();geometry.computeBoundingBox();
 const box=geometry.boundingBox,uv=new Float32Array(count*2),normal=geometry.attributes.normal.array,front=[];
 for(let i=0;i<count;i++){uv[i*2]=(positions[i*3]-box.min.x)/(box.max.x-box.min.x);uv[i*2+1]=(positions[i*3+1]-box.min.y)/(box.max.y-box.min.y)}
 geometry.setAttribute('uv',new T.BufferAttribute(uv,2));const ix=geometry.index.array;
 for(let i=0;i<ix.length;i+=3)if((normal[ix[i]*3+2]+normal[ix[i+1]*3+2]+normal[ix[i+2]*3+2])/3>.25)front.push(ix[i],ix[i+1],ix[i+2]);
 return {geometry,front,positions};
}
export async function upgradeHero(id,model){
 try{
  const response=await fetch(new URL('./assets/heroes/'+id+'.bin?v=15',import.meta.url),{signal:AbortSignal.timeout(15000)});if(!response.ok)throw Error('Hero download failed');
  const data=polishHeroGeometry(decodeHero(await response.arrayBuffer()),id);const mesh=new T.Mesh(data.geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.68}));mesh.name='TripoSR '+id;mesh.castShadow=true;mesh.receiveShadow=false;
  // Reuse the moving avatar's existing root/body so position and camera stay intact.
  model.body.clear();model.body.add(mesh);addHeroBlush(model.body,data.geometry,id);model.source='TripoSR';
  const originals=data.positions.slice(),p=data.geometry.attributes.position,weights=[];
  for(let i=0;i<p.count;i++){const x=originals[i*3],y=originals[i*3+1],z=originals[i*3+2];weights.push({leg:Math.max(0,1-y/.9),arm:id==='trex'?0:Math.max(0,Math.min(1,(Math.abs(x)-.37)*3))*Math.max(0,1-Math.abs(y-1.25)/.5)*(z>-.3?1:0),side:x<0?-1:1})}
  let surfacePositions=null;const normals=data.geometry.attributes.normal.array;
  model.animate=(t,moving,phase,waving)=>{
   model.body.position.y=moving?Math.abs(Math.sin(phase))*.045:Math.sin(t*2)*.012;model.body.rotation.z=moving?Math.sin(phase)*.018:0;
   for(let i=0;i<p.count;i++){const {leg,arm,side}=weights[i],j=i*3,step=moving?Math.sin(phase+(side<0?Math.PI:0)):0,wave=waving&&side>0?(.7+Math.sin(t*10)*.12)*arm:0;p.array[j]=originals[j]+wave*.13;p.array[j+1]=originals[j+1]+Math.max(0,step)*leg*.13+wave*.32;p.array[j+2]=originals[j+2]+step*(leg*.18-arm*.11);if(surfacePositions)for(let k=0;k<3;k++)surfacePositions.array[j+k]=p.array[j+k]+normals[j+k]*.003;}p.needsUpdate=true;if(surfacePositions)surfacePositions.needsUpdate=true;
  };
  // Face texture is optional; the colored reconstruction remains visible offline.
  await new Promise(resolve=>new T.TextureLoader().load(new URL('./assets/heroes/'+id+'-front.png?v=15',import.meta.url).href,texture=>{texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=2;const front=data.geometry.clone();surfacePositions=front.attributes.position;for(let i=0;i<surfacePositions.array.length;i++)surfacePositions.array[i]=p.array[i]+normals[i]*.003;const fade=new Float32Array(p.count*4);for(let i=0;i<p.count;i++){fade[i*4]=fade[i*4+1]=fade[i*4+2]=1;fade[i*4+3]=T.MathUtils.smoothstep(normals[i*3+2],.2,.72);}front.setAttribute('color',new T.BufferAttribute(fade,4));front.setIndex(data.front);const surface=new T.Mesh(front,new T.MeshStandardMaterial({map:texture,vertexColors:true,transparent:true,depthWrite:false,roughness:.68,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));surface.name='Reference face';model.body.add(surface);resolve();},undefined,()=>resolve()));
  return true;
 }catch(error){console.warn('Using lightweight hero:',id,error.message);return false}
}
