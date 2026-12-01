import * as T from './three.module.js';
export const BOSSES=[
 {name:'코끼리 두목',animal:'코끼리',color:'#9b9fa9',hp:650,speed:3.4,hits:12,size:1.65,temper:'retaliate',weapon:'코 밀치기'},
 {name:'악어 선장',animal:'악어',color:'#6f9958',hp:480,speed:4.2,hits:10,size:1.45,temper:'ambush',weapon:'턱 돌진'},
 {name:'번개 치타',animal:'치타',color:'#e7b04b',hp:320,speed:6.4,hits:8,size:1.25,temper:'aggressive',weapon:'부메랑 돌진'},
 {name:'하이에나 약탈왕',animal:'하이에나',color:'#b69a6c',hp:370,speed:5.5,hits:9,size:1.3,temper:'aggressive',weapon:'기습 돌진'},
 {name:'철갑 코뿔소',animal:'코뿔소',color:'#9399a1',hp:750,speed:3.5,hits:14,size:1.7,temper:'retaliate',weapon:'뿔 밀치기'},
 {name:'곰 대장',animal:'곰',color:'#946b4d',hp:620,speed:3.6,hits:12,size:1.6,temper:'retaliate',weapon:'왕주먹'},
 {name:'고릴라 거인',animal:'고릴라',color:'#626476',hp:700,speed:3.9,hits:13,size:1.65,temper:'aggressive',weapon:'바위 주먹'},
 {name:'멧돼지 돌격왕',animal:'멧돼지',color:'#a87552',hp:530,speed:4.8,hits:11,size:1.45,temper:'ambush',weapon:'엄니 돌진'},
 {name:'그림자 표범',animal:'표범',color:'#dba650',hp:400,speed:5.8,hits:9,size:1.3,temper:'ambush',weapon:'갈고리 기습'}
];
const sphere=new T.SphereGeometry(1,20,14),materials=new Map();
const mat=c=>{if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.65}));return materials.get(c)};
export function createBossCreature(id){
 const def=BOSSES[id],g=new T.Group(),c=def.color,cream='#efe1c4',dark='#343747',limbs=[];
 function p(color,x,y,z,a,b,d,parent=g){const m=new T.Mesh(sphere,mat(color));m.position.set(x,y,z);m.scale.set(a,b,d);parent.add(m);return m}
 function line(points,color,r){const m=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v))),18,r,8,false),mat(color));g.add(m);return m}
 function horn(x,y,z,r,h){const m=new T.Mesh(new T.ConeGeometry(r,h,16),mat(cream));m.position.set(x,y,z);m.rotation.x=.3;g.add(m)}
 const heavy=[0,4,5,6].includes(id);p(c,0,.85,0,heavy?.59:.42,.62,.38);p(cream,0,.8,.33,heavy?.36:.27,.4,.08);
 for(const s of [-1,1]){const leg=new T.Group();leg.position.set(s*.26,.37,0);g.add(leg);p(c,0,-.12,.08,.22,.25,.28,leg);limbs.push(leg);const arm=new T.Group();arm.position.set(s*(heavy?.61:.44),1.18,0);g.add(arm);p(c,0,-.24,.02,id===6?.26:.17,id===6?.44:.3,.19,arm);p(c,0,-.5,.1,id===6?.28:.2,.19,.2,arm);limbs.push(arm)}
 p(c,0,1.83,0,.65,.58,.48);
 for(const s of [-1,1]){p(c,s*.5,2.2,0,id===0?.42:.2,id===0?.48:.22,.15);p('#cfa39c',s*.53,2.2,.13,id===0?.28:.12,id===0?.33:.13,.03)}
 if([2,3,8].includes(id))line([[0,.7,-.3],[.4,.55,-.65],[.8,.8,-.7],[.85,1.12,-.5]],c,.09);
 if(id===1){p(c,0,1.55,.52,.43,.23,.52);line([[0,.6,-.25],[.15,.4,-.8],[.4,.35,-1.3],[.65,.5,-1.5]],c,.18);for(let j=0;j<5;j++)p('#456e3f',0,1.8-j*.27,-.4,.1,.13,.13);for(const s of [-1,1])for(let j=0;j<3;j++)horn(s*.32,1.45,.58+j*.16,.045,.12)}
 else p(cream,0,1.52,.43,.31,.2,.16);
 if(id===0){line([[0,1.65,.48],[0,1.3,.68],[.1,.98,.74],[.32,1.03,.82]],c,.15);for(const s of [-1,1])horn(s*.3,1.38,.6,.08,.3)}
 if(id===4){p(c,0,1.59,.47,.4,.27,.31);horn(0,1.98,.69,.14,.53);p('#707888',0,1.1,-.08,.62,.24,.42)}
 if(id===7){p('#dd9f9d',0,1.53,.58,.27,.18,.1);for(const s of [-1,1]){p('#855655',s*.1,1.53,.68,.035,.055,.02);horn(s*.3,1.51,.6,.07,.3)}}
 if(id===6)p('#a1a2ab',0,1.06,.29,.4,.32,.12);
 if([3,7].includes(id))for(let j=0;j<5;j++)p('#77523f',(j-2)*.12,2.31+(.2-Math.abs(j-2)*.05),-.1,.12,.21,.2);
 if([2,3,8].includes(id))for(const s of [-1,1])for(let j=0;j<9;j++){const x=s*(.3+(j%3)*.1),y=1.65+Math.floor(j/3)*.16;p('#684733',x,y,.38, id===8?.06:.035,.05,.025);if(id===8)p(c,x,y,.402,.025,.025,.008)}
 p(dark,0,2.28,-.05,.57,.19,.42);p(dark,.58,2.22,-.19,.26,.1,.14);p(dark,0,1.88,.4,.61,.17,.1);
 for(const s of [-1,1]){p('#fff8e9',s*.25,1.89,.49,.135,.14,.035);p('#564333',s*.25,1.88,.52,.079,.09,.02);p('#ffffff',s*.25-.025,1.92,.54,.024,.03,.008);const brow=p(dark,s*.24,2.04,.48,.17,.035,.025);brow.rotation.z=s*.25}
 if(![0,1,4,7].includes(id))p('#57433b',0,1.64,.6,.09,.06,.03);
 line([[-.13,1.48,.59],[0,1.43,.61],[.13,1.48,.59]],'#65473a',.018);
 p('#b18d58',.36,.91,-.35,.32,.39,.25);line([[-.42,1.3,.26],[0,1,.42],[.47,.63,.26]],'#b18d58',.045);
 if(id===5)for(const y of [.7,.88,1.06])p(dark,0,y,.36,.39,.045,.055);
 if(id===2)line([[.66,.83,.25],[.85,1.16,.25],[1.04,.88,.25]],'#92643e',.075);
 if(id===6)p('#90989c',.7,.7,.17,.31,.3,.3);
 if(id===4){line([[.7,.6,.12],[.7,1.3,.12]],'#9a7145',.07);p('#a37a51',.7,1.35,.12,.32,.2,.2)}
 if(id===8)line([[.64,.8,.15],[.9,.65,.15],[1,.9,.15],[.86,1.05,.15]],'#afb9be',.04);
 g.userData.animate=(t,moving,attack)=>{limbs.forEach((l,i)=>{l.rotation.x=moving?Math.sin(t*8+(i<2?0:Math.PI))*(i%2?.4:.3):0;if(attack&&i%2)l.rotation.x-=Math.max(0,Math.sin(t*14))*.65});g.position.y=moving?Math.abs(Math.sin(t*8))*.035:0};return g;
}
const portraits=new Map();
export function bossPortrait(id){if(portraits.has(id))return portraits.get(id);let renderer;try{renderer=new T.WebGLRenderer({alpha:true,antialias:true});renderer.setSize(128,128);const scene=new T.Scene(),camera=new T.PerspectiveCamera(35,1,.1,20),model=createBossCreature(id);scene.add(model,new T.HemisphereLight(0xffffff,0x8b9b79,2));const light=new T.DirectionalLight(0xffffff,2);light.position.set(3,5,4);scene.add(light);camera.position.set(3,2.5,5);camera.lookAt(0,1.3,0);renderer.render(scene,camera);const url=renderer.domElement.toDataURL();portraits.set(id,url);return url}catch{return 'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"><text x="8" y="56" font-size="52">'+['🐘','🐊','🐆','🐾','🦏','🐻','🦍','🐗','🐆'][id]+'</text></svg>')}finally{renderer?.dispose();renderer?.forceContextLoss()}}
