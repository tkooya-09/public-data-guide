import {BOSS_SKILLS} from './boss-skills.js?v=86';
import {enemyRegalia,enemySize} from './enemy-style.js?v=72';
import {createEnemyModel,enemyModelPortrait} from './enemy-models.js?v=85';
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
BOSSES.forEach((boss,id)=>{boss.weapon=BOSS_SKILLS[id].name;boss.role+=' · 필살기 '+boss.weapon});
export const BOSS_SPECIES=['elephant','crocodile','cheetah','hyena','rhino','bossbear','gorilla','boar','leopard'];
export function createBossCreature(id){const g=createEnemyModel(BOSS_SPECIES[id]);enemyRegalia(g,BOSSES[id].rank,id,2.7);return g}
export function bossPortrait(id){return enemyModelPortrait(BOSS_SPECIES[id])}
