import * as T from './three.module.js';
export const GUARDIANS=[['자이','쥐','치즈 새총',500,8,1],['축이','소','튼튼 방패',700,6,2],['인이','호랑이','호랑이 장갑',900,18,1.5],['묘이','토끼','당근 활',700,10,.9],['진이','용','구름 지팡이',1500,25,2],['사이','뱀','덩굴 채찍',800,8,1],['오이','말','바람 창',900,15,1],['미이','양','솜구름 방울',1000,5,2],['신이','원숭이','바나나 부메랑',900,12,1],['유이','닭','햇살 나팔',800,7,1],['술이','개','별 방패',800,10,1],['해이','돼지','꿀꿀 망치',1200,30,2]];
const colors=['#a69591','#a87955','#efa642','#fff1e5','#7fb788','#91bb66','#9a6849','#eee4d4','#a67850','#fff4dd','#d8ab64','#efa6ae'];
export function createDefense({scene,world,wallet,storage,notify,onNight}){
 const bank=world.landmarks.find(d=>d.kind==='bank'),shore=world.doors.find(d=>d.key==='sea')||{x:-43,z:16};
 const key='hwaseong:defense:v1';let state={time:0,wave:0,hp:100,owned:[],enemies:[],cities:100,ships:[]};try{const s=JSON.parse(storage.getItem(key));if(s&&Number.isFinite(s.time)&&Array.isArray(s.owned)&&Array.isArray(s.enemies))state={...state,...s}}catch{}
 let clock=0,saveClock=0,night=false;const enemies=[],guards=[],ships=[],effects=[];
 const sphere=new T.SphereGeometry(1,12,8),materials=new Map();
 function material(c){if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.8}));return materials.get(c)}
 function ball(parent,c,x,y,z,a,b,d){const m=new T.Mesh(sphere,material(c));m.position.set(x,y,z);m.scale.set(a,b,d);parent.add(m);return m}
 function animal(id,pirate=false){const g=new T.Group(),c=pirate?['#b47c49','#e29a56','#8394b3','#dbab63','#93715b','#65b9d0'][id%6]:colors[id];ball(g,c,0,.7,0,.43,.55,.32);ball(g,c,0,1.5,0,.57,.5,.45);for(const s of [-1,1]){ball(g,c,s*.25,.15,0,.19,.18,.27);ball(g,c,s*.49,.85,0,.14,.3,.15);ball(g,c,s*.42,1.88,0,.2,id===3&&!pirate?.48:.23,.15);ball(g,'#fff7df',s*.21,1.53,.4,.13,.15,.045);ball(g,'#392d28',s*.21,1.53,.44,.07,.09,.025);ball(g,'#edaaa0',s*.33,1.3,.39,.1,.05,.025)}ball(g,'#fff0d0',0,1.27,.4,.21,.13,.08);if(pirate){ball(g,'#27334b',0,1.95,0,.47,.16,.37);ball(g,'#29334a',0,.8,.05,.45,.25,.32);ball(g,'#b69a66',0,.8,-.32,.3,.37,.2)}else{ball(g,id===3?'#f69b42':'#ffd976',.58,.9,.25,.14,.4,.13);if(id===4||id===5)ball(g,c,0,.5,-.5,.22,.23,.6);if(id===1)for(const s of [-1,1])ball(g,'#fff1cb',s*.4,2.05,0,.09,.23,.08)}if(!pirate){
 if(id===0){for(const side of [-1,1]){ball(g,c,side*.5,1.97,0,.3,.3,.12);ball(g,'#e9b2ad',side*.5,1.98,.09,.2,.2,.04)}ball(g,c,.35,.5,-.6,.08,.09,.6)}
 if(id===2){for(let j=0;j<3;j++)ball(g,'#765039',(j-1)*.17,1.85,.34,.045,.13,.02);ball(g,c,.3,.6,-.6,.13,.14,.6)}
 if(id===4){for(const side of [-1,1])ball(g,'#efda99',side*.28,2.03,0,.08,.25,.07);ball(g,'#e8a95e',0,1.9,-.32,.16,.19,.12)}
 if(id===5){ball(g,c,0,.35,0,.65,.25,.6)}
 if(id===6){ball(g,'#684731',0,1.87,-.18,.22,.31,.3);ball(g,c,0,1.25,.5,.3,.23,.21)}
 if(id===7)for(let j=0;j<12;j++){const a=j*Math.PI/6;ball(g,'#fff8ed',Math.cos(a)*.46,1.58+Math.sin(a)*.42,-.03,.2,.2,.2)}
 if(id===9){ball(g,'#eb725d',0,2.03,0,.14,.24,.14);ball(g,'#e7ad48',0,1.35,.5,.19,.1,.14)}
 if(id===10)for(const side of [-1,1])ball(g,'#9b6d3d',side*.48,1.7,0,.18,.35,.17);
 if(id===11){ball(g,'#e4839e',0,1.3,.49,.25,.16,.08);for(const side of [-1,1])ball(g,'#9e506c',side*.09,1.3,.56,.035,.05,.015)}
 if([1,10].includes(id))ball(g,'#91cbe0',.58,.93,.38,.31,.38,.07);
 if(id===11)ball(g,'#d19c6b',.59,1.3,.25,.32,.19,.2);
 if(id===0){for(const side of [-1,1])ball(g,'#ab7d4b',.58+side*.12,1.2,.25,.06,.2,.06)}
 if(id===3){const bow=new T.Mesh(new T.TorusGeometry(.33,.035,6,16,Math.PI),material('#b27645'));bow.position.set(.65,1,.28);g.add(bow)}
 if(id===8){const boomerang=new T.Mesh(new T.TorusGeometry(.26,.08,6,10,Math.PI),material('#ffda65'));boomerang.position.set(.6,1.25,.25);g.add(boomerang)}
 }else{if(id===0)ball(g,c,.4,.9,-.6,.45,.7,.3);if(id===1||id===2)for(const side of [-1,1]){const ear=new T.Mesh(new T.ConeGeometry(.22,.5,4),material(c));ear.position.set(side*.38,2,0);g.add(ear)}if(id===3)for(let j=0;j<10;j++){const a=j*Math.PI/5;ball(g,'#98653d',Math.cos(a)*.5,1.5+Math.sin(a)*.45,-.16,.24,.24,.21)}if(id===5){ball(g,'#edb65e',0,1.3,.5,.17,.1,.15);for(const side of [-1,1])ball(g,c,side*.6,1,0,.3,.13,.2)}}
 g.scale.setScalar(.9);return g}
 // Walkable grid retains the existing 2D-derived streets and building footprints.
 const step=2,minX=-48,minZ=-119,maxX=77,maxZ=119,W=Math.floor((maxX-minX)/step)+1,H=Math.floor((maxZ-minZ)/step)+1;
 const open=new Uint8Array(W*H);for(let z=0;z<H;z++)for(let x=0;x<W;x++)open[z*W+x]=world.allowed(minX+x*step,minZ+z*step)?1:0;
 function cell(p){let best=-1,d=Infinity;for(let i=0;i<open.length;i++)if(open[i]){const n=Math.hypot(minX+i%W*step-p.x,minZ+Math.floor(i/W)*step-p.z);if(n<d){d=n;best=i}}return best}
 function route(a,b){const start=cell(a),goal=cell(b),prev=new Int32Array(open.length).fill(-1),queue=[start];prev[start]=start;for(let j=0;j<queue.length&&prev[goal]<0;j++){const n=queue[j];for(const v of [n-1,n+1,n-W,n+W])if(v>=0&&v<open.length&&open[v]&&prev[v]<0&&(Math.abs(v-n)!==1||Math.floor(v/W)===Math.floor(n/W))){prev[v]=n;queue.push(v)}}if(prev[goal]<0)return [];const path=[];for(let n=goal;n!==start;n=prev[n])path.push({x:minX+n%W*step,z:minZ+Math.floor(n/W)*step});return path.reverse()}
 const spawn=world.safeSpawn({x:shore.x,z:shore.z+4}),path=route(spawn,bank);
 function addEnemy(data){const e={x:spawn.x,z:spawn.z,id:0,level:1,hp:35,index:0,attack:0,...data};e.mesh=animal(e.id,true);e.mesh.position.set(e.x,0,e.z);scene.add(e.mesh);enemies.push(e)}
 function deploy(id){const n=guards.length,angle=n*2.399,rad=3+n%4*1.1,p=world.safeSpawn({x:bank.x+Math.cos(angle)*rad,z:bank.z+Math.sin(angle)*rad});const mesh=animal(id);mesh.position.set(p.x,0,p.z);scene.add(mesh);guards.push({id,mesh,cool:0})}
 state.time=Math.max(0,Number(state.time)||0);state.wave=Math.max(0,Math.floor(Number(state.wave)||0));state.hp=Math.max(0,Math.min(100,Number(state.hp)||0));
 state.owned=state.owned.filter(id=>Number.isInteger(id)&&GUARDIANS[id]);
 state.owned.forEach(id=>{if(GUARDIANS[id])deploy(id)});state.enemies.forEach(addEnemy);
 const ruins=world.doors.map((d,i)=>{const g=new T.Group();g.position.set(d.bx??d.x,0,d.bz??d.z);for(let j=0;j<3;j++)ball(g,'#77766e',(j-1)*.9,4+j,0,.6,.75,.6);for(let j=0;j<4;j++)ball(g,'#817d71',(j-1.5)*.8,.2,3,.4,.25,.4);g.visible=false;scene.add(g);return g});
 const hud=document.createElement('div');hud.id='defense-hud';document.body.append(hud);
 const dialog=document.createElement('dialog');dialog.className='defense-dialog';document.body.append(dialog);
 function save(){state.ships=ships.map(s=>({age:s.age,launched:s.launched,id:s.id,x:s.mesh.position.x,z:s.mesh.position.z}));state.enemies=enemies.map(({x,z,id,level,hp,index,attack})=>({x,z,id,level,hp,index,attack}));try{storage.setItem(key,JSON.stringify(state))}catch{}}
 function shop(){dialog.replaceChildren();const heading=document.createElement('h2');heading.textContent='융건릉 · 십이지신 수호대';const info=document.createElement('p');info.textContent='보유 '+wallet.money.toLocaleString()+'만원 · 구입하면 은행에 자동 배치돼요.';const close=document.createElement('button');close.textContent='닫기';close.onclick=()=>dialog.close();dialog.append(heading,info,close);GUARDIANS.forEach((g,id)=>{const btn=document.createElement('button');btn.className='guardian-buy';btn.textContent=g[0]+' ('+g[1]+') · '+g[2]+' · '+g[3]+'만원';btn.disabled=wallet.money<g[3];btn.onclick=()=>{if(wallet.money<g[3])return;wallet.setMoney(wallet.money-g[3]);state.owned.push(id);deploy(id);save();notify(g[0]+' 합류!','은행 주변에서 자동으로 해적을 막아요.');shop()};dialog.append(btn)});if(!dialog.open)dialog.showModal()}
 function reward(mission){const id=Math.max(0,world.doors.findIndex(d=>d.key===mission.key))%12;state.owned.push(id);deploy(id);save();notify(GUARDIANS[id][0]+' 수호대 합류!','미션 보상으로 은행 방어에 참여해요.')}
 function ship(n,total){const g=new T.Group();ball(g,'#936b46',0,.5,0,2,.7,3);const pole=new T.Mesh(new T.CylinderGeometry(.08,.1,5,8),material('#69492f'));pole.position.y=3;g.add(pole);const sail=new T.Mesh(new T.PlaneGeometry(3,3),new T.MeshStandardMaterial({color:'#f2dfb2',side:T.DoubleSide}));sail.position.set(0,3.4,.1);g.add(sail);for(let j=0;j<3;j++){const stripe=new T.Mesh(new T.PlaneGeometry(.45,3),material('#53566b'));stripe.position.set(-1+j,3.4,.12);g.add(stripe)}g.position.set(-65-n%3*6,0,shore.z+(n-(total-1)/2)*6);scene.add(g);ball(g,'#fff5d7',0,3.6,.16,.32,.34,.04);for(const side of [-1,1])ball(g,'#383b48',side*.13,3.65,.2,.07,.09,.025);ships.push({mesh:g,age:0,launched:false,id:n})}
 for(const saved of state.ships||[]){ship(saved.id,1);const s=ships.at(-1);s.age=saved.age;s.launched=saved.launched;s.mesh.position.x=saved.x;s.mesh.position.z=saved.z;}
 function lose(){save();dialog.replaceChildren();const title=document.createElement('h2');title.textContent='은행이 해적에게 털렸어요!';const p=document.createElement('p');p.textContent=state.wave+'차 침입까지 버텼어요. 모은 돈과 수호대는 유지돼요.';const btn=document.createElement('button');btn.textContent='도시를 복구하고 다시 시작';btn.onclick=()=>{enemies.splice(0).forEach(e=>scene.remove(e.mesh));ships.splice(0).forEach(e=>scene.remove(e.mesh));state.time=state.wave=0;state.hp=state.cities=100;dialog.close();save()};dialog.append(title,p,btn);if(!dialog.open)dialog.showModal()}
 dialog.addEventListener('cancel',e=>{if(state.hp<=0)e.preventDefault()});
 function tick(dt,active){if(!active)return;if(state.hp<=0){if(!dialog.open)lose();return}state.time+=dt;clock+=dt;saveClock+=dt;night=state.time%180>=165;onNight(night);const wave=Math.floor(state.time/300);if(wave>state.wave){state.wave=wave;for(let i=0;i<wave;i++)ship(i,wave);notify(wave+'차 해적선 '+wave+'척 출현!','제부도 앞바다에서 레벨 '+wave+' 해적들이 다가와요.');save()}
 for(const s of ships){s.age+=dt;s.mesh.position.x=Math.min(-50,s.mesh.position.x+dt*.65);s.mesh.position.y=Math.sin(clock+s.id)*.13;if(s.age>=20&&!s.launched){s.launched=true;for(let j=0;j<3;j++)addEnemy({id:(state.wave-1+j+s.id)%6,level:state.wave,hp:30+state.wave*15});}}
 for(let i=ships.length-1;i>=0;i--)if(ships[i].age>70){scene.remove(ships[i].mesh);ships.splice(i,1)}
 for(const e of enemies){const goal=path[e.index]||bank;let d=Math.hypot(goal.x-e.x,goal.z-e.z);if(d<.3&&e.index<path.length)e.index++;else if(Math.hypot(bank.x-e.x,bank.z-e.z)>2){const speed=(.8+Math.min(.6,e.level*.04))*(e.slow>clock?.45:1);e.x+=(goal.x-e.x)/Math.max(d,.01)*Math.min(d,dt*speed);e.z+=(goal.z-e.z)/Math.max(d,.01)*Math.min(d,dt*speed);e.mesh.rotation.y=Math.atan2(goal.x-e.x,goal.z-e.z)}else{e.attack-=dt;if(e.attack<=0){state.hp=Math.max(0,state.hp-(night?2:1)*(2+e.level)*(guards.some(g=>[1,10].includes(g.id))?.8:1));e.attack=2}}e.mesh.position.set(e.x,Math.abs(Math.sin(clock*5+e.id))*.07,e.z);}
 // City damage accumulates during an invasion; ruined neighborhoods are shown by smoke.
 if(enemies.length){state.cities=Math.max(0,state.cities-dt*enemies.length*.025*(night?2:1));}
 for(const g of guards){g.cool-=dt;if(g.cool>0)continue;const cfg=GUARDIANS[g.id],range=[1,2,11].includes(g.id)?7:g.id===6?16:13,target=enemies.filter(e=>e.hp>0&&Math.hypot(e.x-g.mesh.position.x,e.z-g.mesh.position.z)<range).sort((a,b)=>a.hp-b.hp)[0];if(!target)continue;g.cool=cfg[5];g.mesh.rotation.y=Math.atan2(target.x-g.mesh.position.x,target.z-g.mesh.position.z);target.hp-=cfg[4]*(guards.some(g=>g.id===9)?1.15:1);if(g.id===5)target.slow=clock+3;if(g.id===4||g.id===8)for(const e of enemies)if(e!==target&&Math.hypot(e.x-target.x,e.z-target.z)<4)e.hp-=cfg[4]*.5;if(g.id===7)state.hp=Math.min(100,state.hp+1);if(g.id===2)target.index=Math.max(0,target.index-1);const p=ball(scene,'#ffe681',g.mesh.position.x,1.1,g.mesh.position.z,.14,.14,.14);effects.push({mesh:p,target,life:.4});}
 for(let i=effects.length-1;i>=0;i--){const f=effects[i];f.life-=dt;f.mesh.position.lerp(new T.Vector3(f.target.x,1,f.target.z),Math.min(1,dt*12));if(f.life<=0){scene.remove(f.mesh);effects.splice(i,1)}}
 for(let i=enemies.length-1;i>=0;i--)if(enemies[i].hp<=0){scene.remove(enemies[i].mesh);enemies.splice(i,1);wallet.setMoney(wallet.money+50)}
 ruins.forEach((r,i)=>{r.visible=state.cities<100-(i+1)*7;r.rotation.y=Math.sin(clock*.2+i)*.03});
 hud.textContent='🏦 '+Math.ceil(state.hp)+'% · 🏙 '+Math.ceil(state.cities)+'% · 🛡 '+guards.length+'명 · 🏴‍☠️ '+state.wave+'차 / '+enemies.length+'마리 · 다음 '+Math.ceil(300-state.time%300)+'초'+(night?' · 🌙 공격력 ×2':'');
 if(saveClock>3){saveClock=0;save()}if(state.hp<=0)lose();}
 addEventListener('pagehide',save);
 return {tick,shop,reward,isOpen:()=>dialog.open,state,path,guards,enemies};
}
