import {enemyRegalia,enemySize,mergeEnemyDetails} from './enemy-style.js?v=69';
import * as T from './three.module.js';
export const BOSSES=[
 {name:'코끼리 두목',animal:'코끼리',color:'#9b9fa9',hp:1250,speed:3.4,hits:22,size:enemySize(1250,12),level:12,rank:'final',loss:0.18,role:'코 밀치기 · 방어형',temper:'retaliate',weapon:'코 밀치기'},
 {name:'악어 선장',animal:'악어',color:'#6f9958',hp:650,speed:4.2,hits:14,size:enemySize(650,6),level:6,rank:'boss',loss:0.14,role:'턱 돌진 · 균형형',temper:'ambush',weapon:'턱 돌진'},
 {name:'번개 치타',animal:'치타',color:'#e7b04b',hp:300,speed:6.4,hits:8,size:enemySize(300,3),level:3,rank:'mini',loss:0.08,role:'부메랑 · 속도형',temper:'aggressive',weapon:'부메랑 돌진'},
 {name:'하이에나 약탈왕',animal:'하이에나',color:'#b69a6c',hp:380,speed:5.5,hits:10,size:enemySize(380,4),level:4,rank:'mini',loss:0.09,role:'기습 · 추격형',temper:'aggressive',weapon:'기습 돌진'},
 {name:'철갑 코뿔소',animal:'코뿔소',color:'#9399a1',hp:1800,speed:3.5,hits:28,size:enemySize(1800,14),level:14,rank:'final',loss:0.22,role:'철갑 뿔 · 방어형',temper:'retaliate',weapon:'뿔 밀치기'},
 {name:'곰 대장',animal:'곰',color:'#946b4d',hp:900,speed:3.6,hits:18,size:enemySize(900,8),level:8,rank:'boss',loss:0.16,role:'왕주먹 · 힘형',temper:'retaliate',weapon:'왕주먹'},
 {name:'고릴라 거인',animal:'고릴라',color:'#626476',hp:1500,speed:3.9,hits:25,size:enemySize(1500,13),level:13,rank:'final',loss:0.2,role:'바위 주먹 · 힘형',temper:'aggressive',weapon:'바위 주먹'},
 {name:'멧돼지 돌격왕',animal:'멧돼지',color:'#a87552',hp:800,speed:4.8,hits:16,size:enemySize(800,7),level:7,rank:'boss',loss:0.15,role:'엄니 · 돌격형',temper:'ambush',weapon:'엄니 돌진'},
 {name:'그림자 표범',animal:'표범',color:'#dba650',hp:440,speed:5.8,hits:11,size:enemySize(440,5),level:5,rank:'mini',loss:0.1,role:'갈고리 · 기습형',temper:'ambush',weapon:'갈고리 기습'}
];
const sphere=new T.SphereGeometry(1,28,20),materials=new Map();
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
 // Layered cheek fur and brows, rounded claws, embroidered bandana.
 for(const side of [-1,1]){
  if([2,3,6,8].includes(id))for(let j=0;j<3;j++){const tuft=p(c,side*(.5+j*.045),1.65-j*.08,.14,.16,.09,.2);tuft.rotation.z=side*(.25+j*.12)}
  for(let j=0;j<3;j++)p(cream,side*.26+(j-1)*.1,.15,.3,.035,.055,.035);
  p('#e4a5a1',side*.39,1.68,.43,.07,.035,.018);
 }
 if([2,8].includes(id))for(const side of [-1,1])for(let j=0;j<8;j++){const x=side*(.19+(j%2)*.12),y=.6+Math.floor(j/2)*.14;p('#795138',x,y,.35,.045,.045,.022);if(id===8)p(c,x,y,.37,.022,.022,.01)}
 if(id===1)for(const side of [-1,1]){p('#e2dda6',side*.12,1.7,.98,.05,.03,.02);p('#3f6435',side*.25,1.72,.83,.04,.025,.025)}
 if(id===0)for(let j=0;j<3;j++)line([[-.09,1.5-j*.13,.7],[0,1.48-j*.13,.73],[.09,1.5-j*.13,.7]],'#7f8791',.012);
 if(id===4)for(const side of [-1,1])for(let j=0;j<3;j++)p('#d8dce2',side*.54,.96+j*.09,.18,.035,.035,.025);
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
 // Gold hat pin, seams and species-specific equipment complete the silhouette.
 p('#f3cf69',0,2.36,.35,.07,.07,.025);p('#fff0cc',0,2.37,.38,.025,.025,.01);
 for(let j=0;j<7;j++)p('#c2b797',(j-3)*.1,2.26,.34,.022,.018,.018);
 if(id===1){p('#9c754c',.67,.95,.2,.29,.36,.08);for(const side of [-1,1])p('#c3ccd0',.67+side*.23,.95,.27,.026,.27,.025);p('#d9bc71',.67,.95,.29,.09,.09,.03)}
 if(id===3){line([[.62,.65,.19],[.62,1.1,.19],[.46,1.28,.19]],'#ac8150',.04);line([[.62,1.1,.19],[.8,1.28,.19]],'#ac8150',.04);line([[.46,1.28,.19],[.63,1.15,.22],[.8,1.28,.19]],'#e6ce9b',.018)}
 if(id===7){p('#986638',.66,.75,.17,.22,.27,.22);for(const y of [.58,.92]){const ring=new T.Mesh(new T.TorusGeometry(.2,.025,8,20),mat('#9ea5ac'));ring.rotation.x=Math.PI/2;ring.position.set(.66,y,.17);g.add(ring)}}
 enemyRegalia(g,def.rank,id,2.5);mergeEnemyDetails(g);
 g.userData.animate=(t,moving,attack)=>{limbs.forEach((l,i)=>{l.rotation.x=moving?Math.sin(t*8+(i<2?0:Math.PI))*(i%2?.4:.3):0;if(attack&&i%2)l.rotation.x-=Math.max(0,Math.sin(t*14))*.65});g.position.y=moving?Math.abs(Math.sin(t*8))*.035:0};return g;
}
const portraits=new Map();
export function bossPortrait(id){if(portraits.has(id))return portraits.get(id);let renderer;try{renderer=new T.WebGLRenderer({alpha:true,antialias:true});renderer.setSize(128,128);const scene=new T.Scene(),camera=new T.PerspectiveCamera(35,1,.1,20),model=createBossCreature(id);scene.add(model,new T.HemisphereLight(0xffffff,0x8b9b79,2));const light=new T.DirectionalLight(0xffffff,2);light.position.set(3,5,4);scene.add(light);camera.position.set(3.5,2.8,6);camera.lookAt(0,1.3,0);renderer.render(scene,camera);const url=renderer.domElement.toDataURL();portraits.set(id,url);return url}catch{return 'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"><text x="8" y="56" font-size="52">'+['🐘','🐊','🐆','🐾','🦏','🐻','🦍','🐗','🐆'][id]+'</text></svg>')}finally{renderer?.dispose();renderer?.forceContextLoss()}}
