import {DEFENSE_ITEMS} from './defense-items.js?v=81';
export function createGuardianPanel({defense,onPlace,onItem,onChange}){
 const dialog=document.createElement('dialog');dialog.className='defense-dialog guardian-panel';dialog.setAttribute('aria-label','동물 상태와 장비');document.body.append(dialog);let uid=null;
 const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n};
 function render(message=''){
  const g=defense.roster().find(g=>g.uid===uid);dialog.replaceChildren();if(!g){dialog.close();return}
  const head=el('div');head.className='guardian-profile';const img=el('img');img.src='./assets/sculpt/guardian-'+g.id+'.png?v=24';img.alt=g.name;const title=el('h2',g.name+' · 수호대');const close=el('button','닫기');close.onclick=()=>dialog.close();head.append(img,title,close);dialog.append(head);
  const stats=el('div');stats.className='guardian-stats';for(const [label,value] of [['체력',g.hp+' / '+g.maxHp],['공격력',g.attack],['이동 속도',g.speed+'m/s'],['공격 주기',g.cooldown+'초'],['활동 구역',g.terrain],['순찰 범위',g.radius+'m']]){const cell=el('div');cell.append(el('small',label),el('strong',String(value)));stats.append(cell)}dialog.append(stats);
  if(g.id===4)dialog.append(el('p',g.waterBoost?'🌊 물가 강화 발동 · 공격력 2배':'🌊 호수·바다에서 약 8m 이내면 공격력 2배'));
  const potion=el('button','🧪 물약 먹이기 · 체력 50% 회복 · '+defense.potionCount+'개');potion.disabled=defense.potionCount<1||g.hp>=g.maxHp;potion.onclick=()=>{const ok=defense.usePotion(uid);onChange();render(ok?'체력을 회복했어요.':'물약이나 체력을 확인하세요.')};dialog.append(potion);
  dialog.append(el('h3','무기 · '+g.weapon+' +'+g.weaponLevel),el('p',g.weaponEffect));
  const upgrade=el('button',g.upgradeCost===null?'최고 강화 +5':'+ '+(g.weaponLevel+1)+' 강화 · '+g.upgradeCost+'만원');upgrade.disabled=!g.canUpgrade;upgrade.onclick=()=>{const result=defense.upgradeWeapon(uid);onChange();render(result.message)};dialog.append(upgrade,el('p','보유 '+defense.balance.toLocaleString()+'만원'+(g.nextAttack?' · 다음 공격력 '+g.nextAttack:'')));
  dialog.append(el('h3','궁합'),el('p',g.partner.name+' · '+g.partner.effect+' · '+(g.synergies.length?'발동 중':'짝 동물이 18m 이내에 있으면 발동')));
  dialog.append(el('h3','보조 아이템 1칸'));
  const assigned=defense.equipment.items.find(i=>i.uid===g.support);dialog.append(el('p',assigned?DEFENSE_ITEMS[assigned.id].name+' +'+assigned.level+' 맡김':'현재 맡긴 아이템 없음'));
  dialog.append(el('p','적이 9m 안에 오면 주변 빈 육지에 자동 설치해요. 맡긴 아이템도 가방 공간을 사용합니다.'));
  const choices=el('div');choices.className='support-choices';for(const item of defense.equipment.items.filter(i=>!i.placed&&(!i.assignedTo||i.assignedTo===uid))){const b=el('button',DEFENSE_ITEMS[item.id].name+' +'+item.level+(item.uid===g.support?' · 맡김':' · 맡기기'));b.disabled=item.uid===g.support;b.onclick=()=>{defense.equipSupport(uid,item.uid);onChange();render('아이템을 맡겼어요.')};choices.append(b)}if(!choices.children.length)choices.append(el('p','가방에 보관한 아이템이 없어요. 상점에서 구매하세요.'));dialog.append(choices);
  if(assigned){const remove=el('button','맡기기 해제');remove.onclick=()=>{defense.equipSupport(uid,null);onChange();render('가방 보관으로 변경했어요.')};dialog.append(remove)}
  const actions=el('div');actions.className='guardian-actions';const place=el('button','동물 위치 배치');place.onclick=()=>{dialog.close();onPlace(uid)};const items=el('button','가방 · 아이템 관리');items.onclick=()=>{dialog.close();onItem()};actions.append(place,items);dialog.append(actions);const status=el('p',message);status.setAttribute('role','status');dialog.append(status);
 }
 return {open(value){uid=value;render();if(!dialog.open)dialog.showModal()},get isOpen(){return dialog.open}};
}
