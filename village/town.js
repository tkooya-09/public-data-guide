import * as T from './three.module.js';
import {CHARACTERS,createCharacter,characterPortraits} from './characters.js?v=1';

const $ = id => document.getElementById(id);
const renderer = new T.WebGLRenderer({canvas:$('world'),antialias:true,powerPreference:'low-power'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
const scene=new T.Scene(), camera=new T.PerspectiveCamera(53,1,.15,210);
scene.background=new T.Color(0xbfe2e7);scene.fog=new T.FogExp2(0xcbe4d7,.007);
renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
scene.add(new T.HemisphereLight(0xfff8df,0xa3af8c,2));
const sun=new T.DirectionalLight(0xffecbf,2.15);sun.position.set(-30,55,20);scene.add(sun);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate=false;
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
Object.assign(sun.shadow.camera,{left:-47,right:47,top:47,bottom:-47,near:1,far:140});
sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.035;
const cube=new T.BoxGeometry(1,1,1), ball=new T.IcosahedronGeometry(1,2);
const tube=new T.CylinderGeometry(1,1,1,20), peak=new T.ConeGeometry(1,1,4);
peak.rotateY(Math.PI/4);
const mats=new Map(), batches=new Map(), obstacles=[];
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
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
 // Trim, glass reflections, awning stripes, flower boxes and welcome lamps.
 box(p,'#fff0d5',0,.35,3.12,8,.22,.22);
 orb(p,'#e5be63',.42,1.01,3.15,.08,.08,.06);
 for(const wx of [-2.6,2.6]){
  const shine=box(p,'#b8d9da',wx-.3,2.55,3.225,.1,1.15,.018);shine.rotation.z=-.22;
  for(let f=0;f<5;f++){orb(p,'#669b62',wx-.65+f*.32,1.66,3.38,.2,.16,.18);orb(p,['#f8b1a7','#fff0a9','#dcb3db'][i%3],wx-.65+f*.32,1.79,3.42,.09,.09,.09)}
 }
 for(let aw=0;aw<6;aw++)box(p,aw%2?'#fff4d8':roofs[i%4],-1+aw*.4,2.25,3.56,.4,.12,1.13);
 for(const sx of [-1.32,1.32]){box(p,'#665d4d',sx,1.9,3.17,.06,.47,.12);orb(p,'#ffe2a2',sx,1.88,3.29,.13,.19,.13)}
 for(let tile=-3;tile<=3;tile++){box(p,roofs[(i+1)%4],tile, h+.3,2.7,.04,.04,.5)}
 if(i===0){box(p,'#f6e9cc',0,h+1.2,1.6,1.1,1.1,.15);sign(p,'✦',0,h+1.24,1.7,.8)}
 if(i===1){shape(p,tube,'#f1d7a7',3,h+1.8,0,.035,3,.035);box(p,'#76b6b2',3.45,h+2.65,0,.9,.55,.05)}
 if(i===3){for(const x of [-.35,.35])orb(p,'#f2aaad',x,h+1.4,2,.45,.4,.12)}
 if(i===8||i===10){for(const x of [-5,5]){box(p,'#b28d65',x,.22,1,1.3,.42,1.3);orb(p,'#6fa674',x,.8,1,.8,.8,.8)}}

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
// Handcrafted neighbourhood details, batched with the town below.
function bench(x,z,a){const p=group(town,x,z);p.rotation.y=a;for(const side of [-1,1]){box(p,'#536b60',side*.9,.34,0,.12,.68,.75);box(p,'#536b60',side*.9,.9,-.32,.09,.85,.1)}for(let i=0;i<4;i++){box(p,'#b9865e',0,.65,-.3+i*.2,2.2,.13,.15);if(i<3)box(p,'#cb9c71',0,.95+i*.18,-.35,2.2,.12,.13)}obstacles.push([x,z,1.1])}
bench(-9,4,-.8);bench(-9,-4,-2.3);bench(8,5,.6);bench(7,-7,2.3);
// A low garden, tiny field flowers and stepping stones soften the plaza.
for(let i=0;i<160;i++){const a=rand()*Math.PI*2,r=26+rand()*14,x=Math.cos(a)*r,z=Math.sin(a)*r;if(obstacles.some(([ox,oz,rr])=>Math.hypot(x-ox,z-oz)<rr+1))continue;orb(town,'#7ea75d',x,.15,z,.32,.24,.3);if(i%3===0){shape(town,tube,'#638e53',x,.34,z,.025,.45,.025);for(let k=0;k<5;k++){const b=k*Math.PI*2/5;orb(town,i%2?'#ffe8b1':'#f5b8c6',x+Math.cos(b)*.11,.57,z+Math.sin(b)*.11,.09,.05,.09)}orb(town,'#e7af43',x,.59,z,.06,.04,.06)}}
for(const side of [-1,1])for(let i=0;i<10;i++){const p=group(town,side*(7+i*.35),10+i*.65);p.rotation.y=side*.55;box(p,'#fff1d1',0,.6,0,.13,1.15,.13);box(p,'#fff1d1',0,.4,0,.8,.1,.1);box(p,'#fff1d1',0,.85,0,.8,.1,.1)}
// Welcome arch in the southern garden.
for(const x of [-3.8,3.8]){box(town,'#876f55',x,2.1,16,.3,4.2,.3);box(town,'#d6b887',x,.2,16,.7,.4,.7);orb(town,'#6a9b62',x,3.7,16,.7,.7,.55)}
box(town,'#f2d9a2',0,4.1,16,8.2,.9,.3);sign(town,'코리요의 작은 화성',0,4.13,16.17,7.2);
// Bunting made of individual colourful pennants.
const flagGeo=new T.ConeGeometry(.24,.65,3);for(let i=0;i<13;i++){const x=-3.4+i*.56,y=3.25-.35*Math.sin(i*Math.PI/12);shape(town,tube,'#8c8a70',x,y+.25,16,.018,.13,.018);const f=shape(town,flagGeo,['#eaa29a','#e8c36a','#86b5ab'][i%3],x,y,16,1,1,.15);f.rotation.z=Math.PI;}
// A flower cart, with wooden wheels and a striped canopy.
const cart=group(town,7,0);cart.rotation.y=-.65;box(cart,'#ba8762',0,.85,0,2,.65,1.1);
for(const side of [-1,1]){const wheel=shape(cart,tube,'#5f6556',side*.82,.38,.63,.35,.16,.35);wheel.rotation.x=Math.PI/2;box(cart,'#c6a174',side*.88,1.9,0,.08,2.2,.08)}
for(let i=0;i<8;i++){box(cart,i%2?'#fff1d8':'#d9948e',-.98+i*.28,2.7,0,.28,.12,1.5);orb(cart,'#75a269',-.75+(i%4)*.5,1.28,i<4?-.28:.28,.25,.28,.24);orb(cart,['#ed9f9f','#f3d276','#cab4d2'][i%3],-.75+(i%4)*.5,1.5,i<4?-.28:.28,.18,.15,.18)}sign(cart,'오늘의 꽃',0,.9,.56,1.5);obstacles.push([7,0,1.3]);
// A little water garden away from the central walkway.
const pond=group(town,10,-10);shape(pond,tube,'#c7c7a1',0,.08,0,2.5,.18,1.9);shape(pond,tube,'#82c6c2',0,.19,0,2.25,.04,1.7);for(let i=0;i<5;i++){const a=i*2.3;shape(pond,tube,'#83b67d',Math.cos(a)*1.5,.24,Math.sin(a),.35,.03,.32);orb(pond,'#f5c1ce',Math.cos(a)*1.5,.3,Math.sin(a),.12,.11,.12)}obstacles.push([10,-10,2.5]);
for(let i=0;i<8;i++){const p=group(town,-60+i*17,-65-(i%3)*10);for(let j=0;j<3;j++)orb(p,'#f6f4e4',j*3,18+(j%2)*2,0,4.2,1.8,2.8)}
// Animated details share small geometries; reduced motion keeps the scene calm.
const ripples=[];for(let i=0;i<3;i++){const m=new T.Mesh(new T.RingGeometry(.9,.93,48),new T.MeshBasicMaterial({color:'#e2ffff',transparent:true,opacity:.5,side:T.DoubleSide,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(-6,.84,0);scene.add(m);ripples.push(m)}
const spray=new T.InstancedMesh(new T.SphereGeometry(.045,6,5),new T.MeshBasicMaterial({color:'#d6f6f3'}),32);scene.add(spray);
const petalGeometry=new T.BufferGeometry(),petalPositions=new Float32Array(80*3);for(let i=0;i<80;i++){petalPositions[i*3]=(rand()-.5)*34;petalPositions[i*3+1]=1+rand()*7;petalPositions[i*3+2]=(rand()-.5)*34}petalGeometry.setAttribute('position',new T.BufferAttribute(petalPositions,3));const petals=new T.Points(petalGeometry,new T.PointsMaterial({color:'#ffdae3',size:.10,transparent:true,opacity:.85,depthWrite:false}));scene.add(petals);
const dummy=new T.Object3D();
function animateScenery(t,dt){if(reduced)return;ripples.forEach((r,i)=>{const f=(t*.34+i/3)%1;r.scale.setScalar(.3+f*1.9);r.material.opacity=(1-f)*.48});for(let i=0;i<32;i++){const a=i*2.399,f=(t*.7+i/32)%1;dummy.position.set(-6+Math.cos(a)*f*1.5,2.25+Math.sin(f*Math.PI)*.8-f*1.3,Math.sin(a)*f*1.5);dummy.updateMatrix();spray.setMatrixAt(i,dummy.matrix)}spray.instanceMatrix.needsUpdate=true;for(let i=0;i<80;i++){petalPositions[i*3]+=dt*.18;petalPositions[i*3+1]-=dt*.24;petalPositions[i*3+2]+=Math.sin(t+i)*dt*.13;if(petalPositions[i*3+1]<.2)petalPositions[i*3+1]=7;if(petalPositions[i*3]>18)petalPositions[i*3]=-18}petalGeometry.attributes.position.needsUpdate=true}

// Batch static objects sharing geometry and material to keep mobile draw calls low.
town.updateMatrixWorld(true);
town.traverse(o=>{if(!o.isMesh||o.material.map)return;const k=o.geometry.uuid+o.material.uuid;if(!batches.has(k))batches.set(k,[]);batches.get(k).push(o)});
for(const list of batches.values()){const m=new T.InstancedMesh(list[0].geometry,list[0].material,list.length);list.forEach((o,i)=>{m.setMatrixAt(i,o.matrixWorld);o.removeFromParent()});m.castShadow=true;m.receiveShadow=true;scene.add(m)}
renderer.shadowMap.needsUpdate=true;
const models=CHARACTERS.map(c=>createCharacter(c.id));
const portraits=characterPortraits(models);
let activeCharacter=CHARACTERS[0],koriyo=models[0],avatar=koriyo.root,body=koriyo.body;scene.add(avatar);avatar.position.z=4;
const returned=new URLSearchParams(location.search).get('from');
const previous=doors.find(d=>d.key===returned);
if(previous)avatar.position.set(previous.x*.93,0,previous.z*.93);
let yaw=previous?Math.atan2(-previous.x,-previous.z):0,pitch=.38,distance=8.8,angle=0,phase=0,near=null;
let waveUntil=0,selected=null;
let progress=[];try{progress=JSON.parse(localStorage.getItem('bigdata:welfare-quest:v3b1'))||[]}catch{}
const completed=places.reduce((n,_,i)=>n+Number(!!progress[i]),0);$('progressbar').style.width=(completed/11*100)+'%';$('progress-label').textContent='복지 미션 '+completed+' / 11 완료';
const keys=new Set();const stick={x:0,y:0};
function clearInput(){keys.clear();stick.x=stick.y=0;$('nub').style.transform=''}
function modalOpen(){return !$('character-menu').hidden||!$('help').hidden||!$('mapmenu').hidden}
function enter(){if(modalOpen())return;if(near)location.href='../?villageMission='+encodeURIComponent(near.key)}
function bubble(title,sub){$('bubble').replaceChildren();const b=document.createElement('b'),sp=document.createElement('span');b.textContent=title;sp.textContent=sub;$('bubble').append(b,sp);$('bubble').classList.remove('dismissed');bubbleUntil=performance.now()+5000}
let bubbleUntil=performance.now()+6500;
let started=false,pendingCharacter=null;
const characterButtons=[];
function characterIsolation(on){for(const el of document.body.children){if(!['character-menu','loading'].includes(el.id)&&el.tagName!=='SCRIPT')el.inert=on}}
function chooseCharacter(id){
 pendingCharacter=CHARACTERS.find(c=>c.id===id)||null;
 characterButtons.forEach((b,i)=>b.setAttribute('aria-pressed',String(CHARACTERS[i]===pendingCharacter)));
 $('character-start').disabled=!pendingCharacter;
 $('character-start').textContent=pendingCharacter?pendingCharacter.name+(started?'로 바꾸기':'와 산책 시작'):'친구를 선택해주세요';
 $('character-selection').textContent=pendingCharacter?pendingCharacter.name+' 선택 · '+pendingCharacter.description:'함께할 친구를 선택해주세요.';
}
CHARACTERS.forEach((c,i)=>{
 const button=document.createElement('button');button.className='character-option';button.type='button';button.setAttribute('aria-pressed','false');
 const img=document.createElement('img');img.src=portraits[i];img.alt='';img.width=320;img.height=320;
 const title=document.createElement('strong');title.textContent=c.name;
 const desc=document.createElement('span');desc.textContent=c.description;
 const check=document.createElement('span');check.className='character-check';check.textContent='✓ 선택';check.setAttribute('aria-hidden','true');
 button.append(img,title,desc,check);button.onclick=()=>chooseCharacter(c.id);characterButtons.push(button);$('character-choices').append(button);
});
function closeCharacters(){if(!started)return;$('character-menu').hidden=true;characterIsolation(false);clearInput();$('characterbtn').focus()}
$('characterbtn').onclick=()=>{chooseCharacter(activeCharacter.id);$('character-close').hidden=false;$('character-menu').hidden=false;clearInput();look=null;characterIsolation(true);characterButtons[CHARACTERS.indexOf(activeCharacter)].focus()};
$('character-close').onclick=closeCharacters;
$('character-menu').addEventListener('click',e=>{if(e.target===$('character-menu'))closeCharacters()});
$('character-start').onclick=()=>{
 if(!pendingCharacter)return;
 const pos=avatar.position.clone(),rotation=body.rotation.y;
 scene.remove(avatar);activeCharacter=pendingCharacter;koriyo=models[CHARACTERS.indexOf(activeCharacter)];avatar=koriyo.root;body=koriyo.body;avatar.position.copy(pos);body.rotation.y=rotation;scene.add(avatar);
 started=true;waveUntil=0;try{localStorage.setItem('hwaseong:village:character',activeCharacter.id)}catch{}
 closeCharacters();bubble(activeCharacter.name+'와 함께 출발!','마을을 걸으며 화성의 이야기를 찾아봐요.');
};
let remembered=null;try{remembered=localStorage.getItem('hwaseong:village:character')}catch{}
if(CHARACTERS.some(c=>c.id===remembered))chooseCharacter(remembered);
characterIsolation(true);
characterButtons[Math.max(0,CHARACTERS.findIndex(c=>c.id===remembered))].focus();

$('action').onclick=enter;
$('wave').onclick=()=>{waveUntil=performance.now()+2400;clearInput();bubble('반가워! 나는 '+activeCharacter.name+'야.','오늘도 너와 함께라서 신나!')};
$('info').onclick=()=>{$('help').hidden=false;clearInput();$('close').focus()};
$('close').onclick=()=>{$('help').hidden=true;$('info').focus()};
$('mapbtn').onclick=()=>{$('mapmenu').hidden=false;clearInput();$('mapclose').focus()};
$('mapclose').onclick=()=>{$('mapmenu').hidden=true;$('mapbtn').focus()};
$('wander').onclick=()=>{selected=null;$('mapmenu').hidden=true;$('mapbtn').focus()};
doors.forEach((d,i)=>{const btn=document.createElement('button');btn.className='place';btn.textContent=d.label;const small=document.createElement('small');small.textContent=progress[i]?'✓ 미션 완료':'산책 목적지로 선택';btn.append(small);btn.onclick=()=>{selected=d;$('mapmenu').hidden=true;clearInput();bubble(d.label+'에 가볼까?','작은 지도에서 금색 표시를 따라가요.');$('mapbtn').focus()};$('places').append(btn)});
for(const id of ['help','mapmenu'])$(id).addEventListener('click',e=>{if(e.target===$(id)){$(id).hidden=true;$(id==='help'?'info':'mapbtn').focus()}});
addEventListener('keydown',e=>{
 if(!$('character-menu').hidden){
  if(e.key==='Escape'){e.preventDefault();closeCharacters();return}
  if(e.key==='Tab'){const els=[...$('character-menu').querySelectorAll('button:not([hidden]):not(:disabled)')];if(e.shiftKey&&document.activeElement===els[0]){e.preventDefault();els.at(-1).focus()}else if(!e.shiftKey&&document.activeElement===els.at(-1)){e.preventDefault();els[0].focus()}}return;
 }
 if(e.key==='Escape'){const wasHelp=!$('help').hidden;$('help').hidden=$('mapmenu').hidden=true;clearInput();$(wasHelp?'info':'mapbtn').focus();return}
 if(modalOpen()){
  if(e.key==='Tab'){const modal=!$('help').hidden?$('help'):$('mapmenu'),els=[...modal.querySelectorAll('button,a')];if(e.shiftKey&&document.activeElement===els[0]){e.preventDefault();els.at(-1).focus()}else if(!e.shiftKey&&document.activeElement===els.at(-1)){e.preventDefault();els[0].focus()}}return
 }
 if(['BUTTON','A'].includes(document.activeElement?.tagName)&&[' ','Enter'].includes(e.key))return;
 const k=e.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d','e'].includes(k)){e.preventDefault();keys.add(k);if(k==='e'&&!e.repeat)enter()}
});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));addEventListener('blur',clearInput);
const view=$('world');let look=null;
view.onpointerdown=e=>{if(look||modalOpen())return;look={id:e.pointerId,x:e.clientX,y:e.clientY};view.setPointerCapture(e.pointerId)};
view.onpointermove=e=>{if(look?.id!==e.pointerId)return;yaw-=(e.clientX-look.x)*.007;pitch=T.MathUtils.clamp(pitch+(e.clientY-look.y)*.004,.13,.99);look.x=e.clientX;look.y=e.clientY};
view.onlostpointercapture=()=>look=null;view.onwheel=e=>{e.preventDefault();distance=T.MathUtils.clamp(distance+e.deltaY*.008,4.5,13)}; 
const pad=$('pad');let finger=null;
function moveStick(e){const b=pad.getBoundingClientRect(),x=(e.clientX-b.left-b.width/2)/34,y=(e.clientY-b.top-b.height/2)/34,r=Math.max(1,Math.hypot(x,y));stick.x=x/r;stick.y=y/r;$('nub').style.transform='translate('+stick.x*29+'px,'+stick.y*29+'px)'}
pad.onpointerdown=e=>{if(finger!==null||modalOpen())return;finger=e.pointerId;pad.setPointerCapture(finger);moveStick(e)};pad.onpointermove=e=>{if(e.pointerId===finger)moveStick(e)};pad.onlostpointercapture=()=>{finger=null;clearInput()};
function allowed(x,z){return Math.hypot(x,z)<38&&!obstacles.some(([ox,oz,r])=>Math.hypot(x-ox,z-oz)<r+.26)}
function resize(){renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}addEventListener('resize',resize);resize();
const camPos=new T.Vector3(),target=new T.Vector3();camera.position.set(avatar.position.x+Math.sin(yaw)*distance*Math.cos(pitch),1.4+distance*Math.sin(pitch),avatar.position.z+Math.cos(yaw)*distance*Math.cos(pitch));let then=performance.now(),mapTime=0;
const mini=$('minimap').getContext('2d');
function drawMap(pos){const c=mini;c.clearRect(0,0,264,264);c.fillStyle='#e6eedb';c.beginPath();c.arc(132,132,124,0,Math.PI*2);c.fill();c.strokeStyle='#c5c9ae';c.lineWidth=16;c.beginPath();c.arc(132,132,69,0,Math.PI*2);c.stroke();c.fillStyle='#f6edda';c.beginPath();c.arc(132,132,53,0,Math.PI*2);c.fill();
 doors.forEach((d,i)=>{c.fillStyle=d===selected?'#e9a52c':progress[i]?'#6fa879':'#9fae92';c.beginPath();c.roundRect(132+d.x*3-7,132+d.z*3-7,14,14,4);c.fill()});
 if(selected){c.strokeStyle='#d99b2f';c.lineWidth=2;c.setLineDash([4,5]);c.beginPath();c.moveTo(132+pos.x*3,132+pos.z*3);c.lineTo(132+selected.x*3,132+selected.z*3);c.stroke();c.setLineDash([])}
 c.save();c.translate(132+pos.x*3,132+pos.z*3);c.fillStyle='#fff';c.beginPath();c.arc(0,0,8,0,Math.PI*2);c.fill();c.rotate(-angle);c.fillStyle='#2b7762';c.beginPath();c.moveTo(0,8);c.lineTo(-6,-6);c.lineTo(6,-6);c.closePath();c.fill();c.restore();
}
const doorMarker=new T.Mesh(new T.RingGeometry(.8,1,40),new T.MeshBasicMaterial({color:'#ffe59b',side:T.DoubleSide,transparent:true,opacity:.8}));doorMarker.rotation.x=-Math.PI/2;doorMarker.position.y=.13;scene.add(doorMarker);

function frame(now){const dt=Math.min(.055,(now-then)/1000);then=now;
 let x=stick.x+Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'));
 let z=stick.y+Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup'));
 if(modalOpen()||now<waveUntil){x=0;z=0}
 const len=Math.max(1,Math.hypot(x,z));x/=len;z/=len;
 const dx=(x*Math.cos(yaw)+z*Math.sin(yaw))*dt*6,dz=(-x*Math.sin(yaw)+z*Math.cos(yaw))*dt*6;
 const pos=avatar.position;if(allowed(pos.x+dx,pos.z))pos.x+=dx;if(allowed(pos.x,pos.z+dz))pos.z+=dz;
 if(dx||dz){angle=Math.atan2(dx,dz);phase+=dt*10}
 if(now<waveUntil)angle=yaw;
 body.rotation.y+=Math.atan2(Math.sin(angle-body.rotation.y),Math.cos(angle-body.rotation.y))*Math.min(1,dt*12);
 koriyo.animate(reduced?0:now/1000,!!(dx||dz),phase,now<waveUntil);
 if(now>bubbleUntil)$('bubble').classList.add('dismissed');
 const sy=Math.sin(yaw),cy=Math.cos(yaw);let range=distance*Math.cos(pitch);
 // Pull the camera forward when a facade would obscure the explorer.
 for(let t=.8;t<range;t+=.45){if(doors.some(d=>Math.hypot(pos.x+sy*t-d.x*31/26.7,pos.z+cy*t-d.z*31/26.7)<5)){range=Math.max(.7,t-.5);break}}
 camPos.set(pos.x+sy*range,1.4+distance*Math.sin(pitch),pos.z+cy*range);camera.position.lerp(camPos,Math.min(1,dt*9));target.set(pos.x,1.35,pos.z);camera.lookAt(target);
 const closest=doors.reduce((a,b)=>Math.hypot(a.x-pos.x,a.z-pos.z)<Math.hypot(b.x-pos.x,b.z-pos.z)?a:b);
 const next=Math.hypot(closest.x-pos.x,closest.z-pos.z)<3.25?closest:null;
 if(next!==near){near=next;$('action').hidden=!near;if(near)$('action').textContent=near.label+' 미션 입장'}
 const destination=selected||closest,metres=Math.round(Math.hypot(destination.x-pos.x,destination.z-pos.z));
 const guide=(selected?'목적지 · ':'가까운 곳 · ')+destination.label;if($('guide').textContent!==guide)$('guide').textContent=guide;
 $('distance').textContent=metres<4?'문 앞에 도착했어요. 미션에 입장해 보세요.':activeCharacter.name+'의 발걸음으로 약 '+metres+'m 남았어요.';
 doorMarker.visible=!!(selected||near);if(selected||near){doorMarker.position.x=(selected||near).x;doorMarker.position.z=(selected||near).z;doorMarker.scale.setScalar(reduced?1:1+Math.sin(now*.004)*.08)}
 if(now-mapTime>100){drawMap(pos);mapTime=now}
 animateScenery(now/1000,dt,pos);

 renderer.render(scene,camera);requestAnimationFrame(frame)}
frame(performance.now());$('loading').hidden=true;
