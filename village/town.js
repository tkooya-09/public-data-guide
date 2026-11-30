import * as T from './three.module.js';

const $ = id => document.getElementById(id);
const renderer = new T.WebGLRenderer({canvas:$('world'),antialias:true,powerPreference:'low-power'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
const scene=new T.Scene(), camera=new T.PerspectiveCamera(53,1,.15,210);
scene.background=new T.Color(0xcde8ef);scene.fog=new T.FogExp2(0xd6e8df,.009);
scene.add(new T.HemisphereLight(0xfff8df,0xa3af8c,2));
const sun=new T.DirectionalLight(0xffecbf,2.15);sun.position.set(-30,55,20);scene.add(sun);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate=false;
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
Object.assign(sun.shadow.camera,{left:-47,right:47,top:47,bottom:-47,near:1,far:140});
sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.035;
const cube=new T.BoxGeometry(1,1,1), ball=new T.IcosahedronGeometry(1,1);
const tube=new T.CylinderGeometry(1,1,1,20), peak=new T.ConeGeometry(1,1,4);
peak.rotateY(Math.PI/4);
const mats=new Map(), batches=new Map(), obstacles=[];
let seed=73;
function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
function material(color){if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,roughness:1}));return mats.get(color)}
function shape(parent,geo,color,x,y,z,w,h,d){const m=new T.Mesh(geo,material(color));m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m}
function box(p,c,x,y,z,w,h,d){return shape(p,cube,c,x,y,z,w,h,d)}
function orb(p,c,x,y,z,w,h,d){return shape(p,ball,c,x,y,z,w,h,d)}
function group(p,x=0,z=0){const g=new T.Group();g.position.set(x,0,z);p.add(g);return g}
function sign(p,label,x,y,z,width){const canvas=document.createElement('canvas');canvas.width=512;canvas.height=100;const c=canvas.getContext('2d');c.fillStyle='#254e48';c.fillRect(0,0,512,100);c.strokeStyle='#ecca84';c.lineWidth=5;c.strokeRect(5,5,502,90);c.textAlign='center';c.textBaseline='middle';c.font='bold 47px system-ui,sans-serif';c.fillStyle='#fff5d8';c.fillText(label,256,53,475);const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;const mesh=new T.Mesh(new T.PlaneGeometry(width,width/5.12),new T.MeshBasicMaterial({map:tex}));mesh.position.set(x,y,z);p.add(mesh)}
const town=group(scene);
box(town,'#94b96c',0,-.28,0,300,.5,300);
function disk(color,r,y,h){return shape(town,tube,color,0,y,0,r,h,r)}
function ring(color,inside,outside,y){const g=new T.RingGeometry(inside,outside,112);g.rotateX(-Math.PI/2);const m=new T.Mesh(g,material(color));m.position.y=y;town.add(m)}
ring('#c9b7a3',17,26,.018);ring('#565e65',17.6,23,.03);ring('#efddaa',20.18,20.3,.046);
const stones=['#e7d7bd','#dccbae','#eedfc6','#dfd0ba'];
disk('#cabca5',17,.015,.07);
for(let i=-10;i<=10;i++)for(let j=-10;j<=10;j++){const x=i*1.6+(j%2)*.75,z=j*1.6;if(Math.hypot(x,z)<16.1)box(town,stones[Math.floor(rand()*4)],x,.062,z,1.56,.035,1.56)}
const places=[['birth','행정복지센터'],['school','학교'],['youth','청년센터'],['marry','웨딩홀'],['home','주거상담소'],['old','노인복지관'],['kimchi','행복복지센터'],['trash','동탄 자원순환센터'],['plant','여울공원'],['sea','제부도 안내소'],['trash2','동탄호수공원']];
const walls=['#f1d3a9','#c7ddd7','#e7baa9','#eee1c5'], roofs=['#ad6551','#517a78','#a96458','#697d93'];
const doors=[];
places.forEach(([key,label],i)=>{
 const a=i*Math.PI*2/places.length,x=31*Math.sin(a),z=-31*Math.cos(a),p=group(town,x,z);p.rotation.y=-a;
 const h=i===0?5.4:4.4+(i%3)*.5;
 box(p,walls[i%4],0,h/2,0,8,h,6);shape(p,peak,roofs[i%4],0,h+1.32,0,6.4,2.8,4.8);
 box(p,'#705946',0,.93,3.02,1.35,1.86,.15);box(p,'#dec49a',0,.12,3.5,2.5,.24,1);
 for(const wx of [-2.6,2.6]){box(p,'#fff0cc',wx,2.4,3.05,1.75,2,.15);box(p,'#698e93',wx,2.4,3.15,1.45,1.68,.11);box(p,'#f8e5bd',wx,2.4,3.24,.1,1.7,.09);box(p,'#9d624a',wx,1.42,3.3,1.85,.32,.45)}
 for(const edge of [-3.84,3.84])box(p,'#80664f',edge,h/2,3.06,.18,h,.14);
 box(p,'#997d61',0,h-.08,3.07,8,.17,.15);
 box(p,'#f4e0b8',0,2.15,3.55,2.3,.18,1.15);
 for(const side of [-1,1])box(p,'#8e7053',side,.99,3.95,.1,2,.1);
 sign(p,label,0,h-.65,3.13,5.9);
 box(p,'#d4c5af',0,.025,5,3,.07,4);
 for(let n=0;n<6;n++)box(p,'#f6f1df',0,.065,8.2+n*.86,2.8,.035,.45);
 doors.push({key,label,x:26.7*Math.sin(a),z:-26.7*Math.cos(a)});obstacles.push([x,z,4.7]);
});
function tree(x,z,blossom,size=1){const p=group(town,x,z);p.scale.setScalar(size);shape(p,tube,'#77553f',0,1.6,0,.25,3.2,.29);
 for(let k=0;k<7;k++){const a=k*2.4,rad=k===6?0:1.15;orb(p,blossom?['#efb6c1','#f5cbd3','#eaa8b6'][k%3]:['#78a45e','#66905a','#93b96c'][k%3],rad*Math.cos(a),3.1+(k===6?1.1:rand()*.6),rad*Math.sin(a),1.45,1.22,1.4)}
 shape(p,tube,'#90a66f',.2,.083,.35,1.35,.04,1);obstacles.push([x,z,.5*size])}
for(let i=0;i<11;i++){let a=(i+.5)*2*Math.PI/11;tree(15*Math.sin(a),-15*Math.cos(a),true);tree(28*Math.sin(a),-28*Math.cos(a),false,1.2);
 const p=group(town,24.3*Math.sin(a+.1),-24.3*Math.cos(a+.1));shape(p,tube,'#495752',0,1.5,0,.085,3,.085);orb(p,'#fff1c2',0,3.2,0,.28,.4,.28)}
for(let i=0;i<68;i++){let a=rand()*2*Math.PI,r=40+rand()*23;tree(r*Math.sin(a),r*Math.cos(a),i%9===0,.8+rand()*.9)}
for(let i=0;i<24;i++){let a=i*2*Math.PI/24;orb(town,'#92af89',82*Math.sin(a),-4,82*Math.cos(a),16+rand()*10,10+rand()*12,18)}
// A stone fountain and flower borders frame the promenade.
const fountain=group(town,-6,0);shape(fountain,tube,'#c19d82',0,.4,0,2.4,.72,2.4);shape(fountain,tube,'#76c6cb',0,.78,0,2.12,.09,2.12);shape(fountain,tube,'#e6ccb0',0,1,0,.35,1.8,.35);orb(fountain,'#a8e1e2',0,2.1,0,.5,.7,.5);obstacles.push([-6,0,2.65]);
for(let i=0;i<8;i++){const a=(i+.4)*Math.PI/4,p=group(town,12*Math.sin(a),12*Math.cos(a));p.rotation.y=a;box(p,'#b39c87',0,.23,0,2.8,.45,1);for(let j=0;j<10;j++)orb(p,['#d98081','#f5cb69','#c295c6'][j%3],(rand()-.5)*2.5,.52,(rand()-.5)*.8,.2,.3,.2)}
// Batch static objects sharing geometry and material to keep mobile draw calls low.
town.updateMatrixWorld(true);
town.traverse(o=>{if(!o.isMesh||o.material.map)return;const k=o.geometry.uuid+o.material.uuid;if(!batches.has(k))batches.set(k,[]);batches.get(k).push(o)});
for(const list of batches.values()){const m=new T.InstancedMesh(list[0].geometry,list[0].material,list.length);list.forEach((o,i)=>{m.setMatrixAt(i,o.matrixWorld);o.removeFromParent()});m.castShadow=true;m.receiveShadow=true;scene.add(m)}
renderer.shadowMap.needsUpdate=true;
const avatar=group(scene);avatar.position.z=4;
const body=group(avatar);orb(body,'#398a79',0,1,0,.42,.55,.34);orb(body,'#efc497',0,1.72,0,.43,.43,.41);
for(const side of [-1,1]){orb(body,'#3d3b37',side*.15,1.75,.36,.047,.065,.04);orb(body,'#edc094',side*.4,.94,0,.13,.33,.14)}
shape(body,tube,'#c89142',0,2.02,0,.59,.09,.55);orb(body,'#e8b65f',0,2.13,0,.44,.26,.43);box(body,'#bb7346',0,1,-.32,.5,.57,.22);
const feet=[-1,1].map(s=>orb(body,'#745547',s*.18,.28,.05,.17,.27,.24));
const shadow=shape(avatar,tube,'#aeaa89',0,.097,0,.45,.03,.31);
const returned=new URLSearchParams(location.search).get('from');
const previous=doors.find(d=>d.key===returned);
if(previous)avatar.position.set(previous.x*.93,0,previous.z*.93);
let yaw=previous?Math.atan2(-previous.x,-previous.z):0,pitch=.38,distance=10,angle=Math.PI,phase=0,near=null;
const keys=new Set();const stick={x:0,y:0};
function clearInput(){keys.clear();stick.x=stick.y=0;$('nub').style.transform=''}
function enter(){if(!$('help').hidden)return;if(near)location.href='../?villageMission='+encodeURIComponent(near.key)}
$('action').onclick=enter;$('info').onclick=()=>{$('help').hidden=false;clearInput();$('close').focus()};$('close').onclick=()=>{$('help').hidden=true};
addEventListener('keydown',e=>{if(e.key==='Escape'){$('help').hidden=true;return}if(!$('help').hidden)return;const k=e.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d','e'].includes(k)){e.preventDefault();keys.add(k);if(k==='e'&&!e.repeat)enter()}});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));addEventListener('blur',clearInput);
const view=$('world');let look=null;
view.onpointerdown=e=>{if(look)return;look={id:e.pointerId,x:e.clientX,y:e.clientY};view.setPointerCapture(e.pointerId)};
view.onpointermove=e=>{if(look?.id!==e.pointerId)return;yaw-=(e.clientX-look.x)*.007;pitch=T.MathUtils.clamp(pitch+(e.clientY-look.y)*.004,.13,.99);look.x=e.clientX;look.y=e.clientY};
view.onlostpointercapture=()=>look=null;view.onwheel=e=>{e.preventDefault();distance=T.MathUtils.clamp(distance+e.deltaY*.008,4.5,13)}; 
const pad=$('pad');let finger=null;
function moveStick(e){const b=pad.getBoundingClientRect(),x=(e.clientX-b.left-b.width/2)/34,y=(e.clientY-b.top-b.height/2)/34,r=Math.max(1,Math.hypot(x,y));stick.x=x/r;stick.y=y/r;$('nub').style.transform='translate('+stick.x*29+'px,'+stick.y*29+'px)'}
pad.onpointerdown=e=>{if(finger!==null)return;finger=e.pointerId;pad.setPointerCapture(finger);moveStick(e)};pad.onpointermove=e=>{if(e.pointerId===finger)moveStick(e)};pad.onlostpointercapture=()=>{finger=null;clearInput()};
function allowed(x,z){return Math.hypot(x,z)<38&&!obstacles.some(([ox,oz,r])=>Math.hypot(x-ox,z-oz)<r+.26)}
function resize(){renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}addEventListener('resize',resize);resize();
const camPos=new T.Vector3(),target=new T.Vector3();let then=performance.now();
function frame(now){const dt=Math.min(.055,(now-then)/1000);then=now;
 let x=stick.x+Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'));
 let z=stick.y+Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup'));
 const len=Math.max(1,Math.hypot(x,z));x/=len;z/=len;
 const dx=(x*Math.cos(yaw)+z*Math.sin(yaw))*dt*6,dz=(-x*Math.sin(yaw)+z*Math.cos(yaw))*dt*6;
 const pos=avatar.position;if(allowed(pos.x+dx,pos.z))pos.x+=dx;if(allowed(pos.x,pos.z+dz))pos.z+=dz;
 if(dx||dz){angle=Math.atan2(dx,dz);phase+=dt*11}body.rotation.y=angle;body.position.y=(dx||dz) ? .055*Math.abs(Math.sin(phase)) : 0;
 feet.forEach((f,i)=>f.position.z=.05+((dx||dz)?Math.sin(phase+i*Math.PI)*.18:0));
 const sy=Math.sin(yaw),cy=Math.cos(yaw);let range=distance*Math.cos(pitch);
 // Pull the camera forward when a facade would obscure the explorer.
 for(let t=.8;t<range;t+=.45){if(doors.some(d=>Math.hypot(pos.x+sy*t-d.x*31/26.7,pos.z+cy*t-d.z*31/26.7)<5)){range=Math.max(.7,t-.5);break}}
 camPos.set(pos.x+sy*range,1.4+distance*Math.sin(pitch),pos.z+cy*range);camera.position.copy(camPos);target.set(pos.x,1.25,pos.z);camera.lookAt(target);
 const closest=doors.reduce((a,b)=>Math.hypot(a.x-pos.x,a.z-pos.z)<Math.hypot(b.x-pos.x,b.z-pos.z)?a:b);
 const next=Math.hypot(closest.x-pos.x,closest.z-pos.z)<3.25?closest:null;
 if(next!==near){near=next;$('action').hidden=!near;if(near)$('action').textContent=near.label+' 미션 입장'}
 const guide='가까운 곳 · '+closest.label;if($('guide').textContent!==guide)$('guide').textContent=guide;
 renderer.render(scene,camera);requestAnimationFrame(frame)}
frame(performance.now());$('loading').hidden=true;
