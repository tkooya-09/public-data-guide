export const GUARD_SPEED=[3.8,3.2,4.6,4.8,3.5,3.2,5.6,3.2,4.4,3.8,4.4,3.3];
export const WEAPONS=[
 {text:'치즈 탄환 · 주변 1명 추가 타격',color:'#ffd66b',radius:3,extra:1,splash:.45},
 {text:'머리 박치기 · 충격파',color:'#edb16e',radius:3,extra:3,splash:.5,stun:.45},
 {text:'호랑이 발톱 · 주변 2명 연속 베기',color:'#ffb359',radius:3.5,extra:2,splash:.65},
 {text:'당근 화살 · 빠른 연사',color:'#ff9565',speed:.75},
 {text:'물빛 마법 · 넓은 범위 폭발',color:'#76dfff',radius:5,extra:5,splash:.65},
 {text:'덩굴 채찍 · 범위 둔화',color:'#a0df79',radius:3,extra:3,splash:.35,slow:3},
 {text:'바람 창 · 직선 관통',color:'#aeece6',pierce:true,extra:3,splash:.7},
 {text:'솜구름 방울 · 아군 회복 강화',color:'#f5b5ed'},
 {text:'바나나 부메랑 · 주변 2명 추가 타격',color:'#ffe177',radius:5,extra:2,splash:.6},
 {text:'햇살 나팔 · 원형 음파',color:'#ffeaa0',radius:4,extra:4,splash:.45},
 {text:'별 방패 · 짧은 기절',color:'#aebdff',stun:.45},
 {text:'코 박치기 · 넓은 충격파',color:'#ffb3cf',radius:3.5,extra:4,splash:.55,stun:.45}
];
export const weaponRange=(id,level=0)=>(id===4?25:id===1||id===11?11:id===2?8:id===6?14:16)+level*.4;
export function strikeWeapon(g,target,enemies,stats,clock){
 const profile=WEAPONS[g.id],hits=[{target,damage:stats.damage}],p=g.mesh.position;
 const dx=target.x-p.x,dz=target.z-p.z,length=Math.hypot(dx,dz)||1;
 const secondary=enemies.filter(e=>e!==target&&e.hp>0&&!e.landing&&(
  profile.pierce?((e.x-p.x)*dx+(e.z-p.z)*dz)/length>0&&((e.x-p.x)*dx+(e.z-p.z)*dz)/length<=length+5&&Math.abs((e.x-p.x)*dz-(e.z-p.z)*dx)/length<1.7:
  profile.radius&&Math.hypot(e.x-target.x,e.z-target.z)<=profile.radius+stats.level*.15
 )).sort((a,b)=>Math.hypot(a.x-target.x,a.z-target.z)-Math.hypot(b.x-target.x,b.z-target.z));
 for(const e of secondary.slice(0,profile.extra||0))hits.push({target:e,damage:stats.damage*profile.splash});
 for(const hit of hits){hit.target.hp-=hit.damage;if(profile.slow)hit.target.slow=Math.max(hit.target.slow||0,clock+profile.slow+stats.level*.15);if(profile.stun)hit.target.stun=Math.max(hit.target.stun||0,clock+profile.stun)}
 return hits;
}
