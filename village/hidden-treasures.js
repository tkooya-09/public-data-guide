import * as T from './three.module.js';
import {DEFENSE_ITEMS} from './defense-items.js?v=61';

// Rewards and hiding places are saved with the defense state and manual checkpoints.
export function createHiddenTreasures({scene,world,state,wallet,equipment,save,notify,random=Math.random}){
 const candidates=[];
 for(const plant of world.treasurePlants||world.tacticalTrees||[]){
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4,p={x:plant.x+Math.cos(a)*1.5,z:plant.z+Math.sin(a)*1.5};
   if(world.allowed(p.x,p.z)&&![...world.doors,...world.landmarks].some(d=>Math.hypot(d.x-p.x,d.z-p.z)<6)&&!candidates.some(c=>Math.hypot(c.x-p.x,c.z-p.z)<4)){candidates.push(p);break}
  }
 }
 const pick=list=>list[Math.min(list.length-1,Math.floor(random()*list.length))];
 const reward=()=>random()<.65?{kind:'money',amount:20+Math.floor(random()*61)}:{kind:'item',id:Math.floor(random()*12)};
 const validReward=r=>r&&(r.kind==='money'?Number.isInteger(r.amount)&&r.amount>=20&&r.amount<=80:r.kind==='item'&&Number.isInteger(r.id)&&!!DEFENSE_ITEMS[r.id]);
 const slots=[];
 for(const raw of Array.isArray(state.hiddenTreasures)?state.hiddenTreasures:[]){
  if(slots.length>=50)break;
  const p=candidates.find(c=>Math.hypot(c.x-raw.x,c.z-raw.z)<.01);
  if(p&&validReward(raw.reward)&&!slots.some(s=>s.x===p.x&&s.z===p.z))slots.push({...p,reward:{...raw.reward}});
 }
 function vacant(old=null){const free=candidates.filter(c=>!slots.some(s=>s.x===c.x&&s.z===c.z));const distant=old?free.filter(c=>Math.hypot(c.x-old.x,c.z-old.z)>=12):free;return pick(distant.length?distant:free)}
 while(slots.length<50){const p=vacant();if(!p)break;slots.push({...p,reward:reward()})}
 state.hiddenTreasures=slots;
 const geometry=new T.BoxGeometry(.65,.48,.5),material=new T.MeshStandardMaterial({color:'#c58a4a',roughness:.65}),trim=new T.MeshStandardMaterial({color:'#ffe19a',emissive:'#93621b',emissiveIntensity:.25});
 const meshes=slots.map(s=>{const root=new T.Group();const box=new T.Mesh(geometry,material);box.position.y=.24;root.add(box);const band=new T.Mesh(new T.BoxGeometry(.12,.5,.52),trim);band.position.y=.25;root.add(band);root.position.set(s.x,0,s.z);root.visible=false;scene.add(root);return root});
 function update(p,active=true){slots.forEach((s,i)=>{meshes[i].visible=active&&Math.hypot(s.x-p.x,s.z-p.z)<=3.5;meshes[i].position.set(s.x,0,s.z)})}
 let collecting=false;
 function collect(p){
  if(collecting)return false;
  const s=slots.filter(s=>Math.hypot(s.x-p.x,s.z-p.z)<=3).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];
  if(!s)return false;
  collecting=true;
  try{
   if(s.reward.kind==='item'&&!equipment.canBuy(s.reward.id)){notify('🎁 아이템 상자를 발견했어요!','가방이 꽉 찼어요. 사용하거나 가방을 확장해주세요. 상자는 여기 남아요.');return true}
   const next=vacant(s);if(!next)return false;
   let title;
   if(s.reward.kind==='money'){wallet.setMoney(wallet.money+s.reward.amount);title='💰 숨은 돈 상자! +'+s.reward.amount+'만원'}
   else {if(!equipment.grant(s.reward.id))return true;title='🎁 '+DEFENSE_ITEMS[s.reward.id].name+' 획득!'}
   Object.assign(s,next,{reward:reward()});update(p);save();notify(title,'나무와 덤불에 다른 상자가 다시 숨겨졌어요.');return true;
  }finally{collecting=false}
 }
 save();
 return {slots,candidates,collect,update};
}
