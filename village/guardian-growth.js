import {WEAPONS} from './weapon-power.js?v=47';
export const MAX_WEAPON_LEVEL=5;
export const SYNERGY_DISTANCE=18;
export const SYNERGIES=[
 {id:'wall',name:'든든한 앞줄',members:[1,11],effect:'받는 피해 15% 감소',defense:.15},
 {id:'hunt',name:'숲의 사냥꾼',members:[2,8],effect:'공격력 20% 증가',damage:.20},
 {id:'water',name:'숲과 호수',members:[4,5],effect:'공격력 20% 증가',damage:.20},
 {id:'swift',name:'빠른 지원',members:[3,6],effect:'공격 속도 20% 증가',speed:.20},
 {id:'town',name:'마을 경비대',members:[0,10],effect:'받는 피해 15% 감소',defense:.15},
 {id:'cheer',name:'따뜻한 응원',members:[7,9],effect:'초당 최대 체력 1% 회복',regen:.01}
];
export const weaponLevel=value=>Number.isInteger(value)?Math.max(0,Math.min(MAX_WEAPON_LEVEL,value)):0;
export function upgradeCost(id,level,price){level=weaponLevel(level);return level>=MAX_WEAPON_LEVEL?null:Math.ceil(price*.3*(level+1)/10)*10}
export function activeSynergies(unit,guards){if(unit.hp<=0)return [];return SYNERGIES.filter(s=>s.members.includes(unit.id)&&guards.some(other=>other!==unit&&other.hp>0&&other.id!==unit.id&&s.members.includes(other.id)&&Math.hypot(unit.mesh.position.x-other.mesh.position.x,unit.mesh.position.z-other.mesh.position.z)<=SYNERGY_DISTANCE))}
export function combatStats(unit,guards,base,nearWater=false){const level=weaponLevel(unit.weaponLevel),synergies=activeSynergies(unit,guards);return {level,waterBoost:unit.id===4&&nearWater,damage:(unit.id===4&&nearWater?2:1)*base[4]*1.4*(1+.25*level)*(1+synergies.reduce((n,s)=>n+(s.damage||0),0)),cooldown:base[5]*.65*(WEAPONS[unit.id].speed||1)/(1+.04*level)/(1+synergies.reduce((n,s)=>n+(s.speed||0),0)),incoming:1-synergies.reduce((n,s)=>n+(s.defense||0),0),regen:synergies.reduce((n,s)=>n+(s.regen||0),0),healing:6*(1+.25*level),synergies}}
