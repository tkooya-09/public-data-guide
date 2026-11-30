import * as T from './three.module.js';

// Keep the reference-based reconstruction; soften scan ripples and make a toy-like silhouette.
export function polishHeroGeometry(data,id){
 const geometry=data.geometry,p=geometry.attributes.position.array,n=p.length/3,neighbors=Array.from({length:n},()=>new Set()),ix=geometry.index.array;
 for(let i=0;i<ix.length;i+=3){const [a,b,c]=[ix[i],ix[i+1],ix[i+2]];neighbors[a].add(b).add(c);neighbors[b].add(a).add(c);neighbors[c].add(a).add(b)}
 const links=neighbors.map(s=>[...s]),next=new Float32Array(p.length);
 // Paired positive/negative passes smooth without shrinking the head and limbs.
 for(let pass=0;pass<60;pass++){const strength=pass%2?-.48:.46;for(let i=0;i<n;i++){const list=links[i];for(let k=0;k<3;k++){let sum=0;for(const j of list)sum+=p[j*3+k];next[i*3+k]=list.length?p[i*3+k]+strength*(sum/list.length-p[i*3+k]):p[i*3+k]}}p.set(next)}
 for(let i=0;i<n;i++){const j=i*3,y=p[j+1],head=T.MathUtils.smoothstep(y,1.25,1.65),feet=1-T.MathUtils.smoothstep(y,.15,.65);p[j]*=1+head*.11+feet*.05;p[j+2]*=1+head*.08+feet*.04;p[j+1]=y<1.35?y*.84:1.35*.84+(y-1.35)*1.035;}
 // Texture coordinates stay tied to the original reconstruction during reshaping.
 geometry.computeVertexNormals();geometry.computeBoundingBox();geometry.computeBoundingSphere();
 const colors=geometry.attributes.color.array;
 const palettes={koriyo:['#ffd34f','#f6a12c','#fff0ba'],alkong:['#efa8b6','#db7896','#fff0db'],dalkong:['#f4c74a','#b4c77b','#fff0c1'],trex:['#85bd97','#4f9275','#c0dcac']};
 const palette=(palettes[id]||palettes.koriyo).map(c=>new T.Color(c)),normals=geometry.attributes.normal.array;
 for(let i=0;i<n;i++){const j=i*3,weight=(1-T.MathUtils.smoothstep(normals[j+2],.15,.7))*.85;let nearest=palette[0],distance=Infinity;for(const c of palette){const d=(colors[j]-c.r)**2+(colors[j+1]-c.g)**2+(colors[j+2]-c.b)**2;if(d<distance){distance=d;nearest=c}}if(p[j+1]>1.45&&normals[j+2]<.45){if(id==='koriyo')nearest=palette[p[j+1]>geometry.boundingBox.max.y-.24||Math.abs(p[j])>.8&&p[j+1]>2?1:0];else if(id==='alkong'||id==='trex')nearest=palette[0];}for(let k=0;k<3;k++){const target=[nearest.r,nearest.g,nearest.b][k];colors[j+k]=Math.min(1,(colors[j+k]*(1-weight)+target*weight)*1.04+.012)}}
 return data;
}
export function addHeroBlush(body,geometry,id){
 const p=geometry.attributes.position.array,normal=geometry.attributes.normal.array,box=geometry.boundingBox;
 const y=box.max.y*(id==='trex'?.60:.565),spread=(box.max.x-box.min.x)*(id==='trex'?.27:.29),parts=[];
 for(const side of [-1,1]){let best=-1,score=Infinity;for(let i=0;i<p.length;i+=3){if(normal[i+2]<.45)continue;const d=(p[i]-side*spread)**2+(p[i+1]-y)**2;if(d<score){score=d;best=i}}if(best<0)continue;
 const cheek=new T.Mesh(new T.SphereGeometry(1,24,16),new T.MeshStandardMaterial({color:id==='alkong'?'#f09cae':'#f3b3a4',roughness:.6,transparent:true,opacity:.4,depthWrite:false}));cheek.name='soft-blush';const outward=new T.Vector3(normal[best],normal[best+1],normal[best+2]).normalize();cheek.position.set(p[best],p[best+1],p[best+2]).addScaledVector(outward,.018);cheek.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),outward);cheek.scale.set(.09,.047,.009);body.add(cheek);parts.push(cheek);}
 return parts;
}
