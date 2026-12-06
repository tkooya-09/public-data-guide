import {enemyModelPortrait} from './enemy-models.js?v=85';
import {enemySize,RANKS} from './enemy-style.js?v=72';
import {BOSSES,bossPortrait} from './boss-creatures.js?v=86';
export const RAID_NAMES=['다람이','여우니','늑대장','사자왕','곰이','새새'];
export const FOREST_NAMES=['찍이','두리',...RAID_NAMES];
export function enemyPortrait(name){const boss=BOSSES.findIndex(b=>b.name===name);if(boss>=0)return bossPortrait(boss);const i=FOREST_NAMES.indexOf(name);return enemyModelPortrait(['mouse','mole','squirrel','fox','wolf','lion','bear','bird'][Math.max(0,i)])}
export function enemyStars(level){return '★'.repeat(Math.min(5,Math.max(1,Math.floor(level)||1)))}
const temper={aggressive:'선제공격 · 10m',ambush:'근접매복 · 3m',retaliate:'공격받으면 반격'};
export function raidStats(id,level,night=false){return {name:RAID_NAMES[id],hp:80+level*30,hero:Math.min(35,8+level*2)*(night?2:1),damage:(7+level*3)*(night?2:1),bank:(4+level*2)*(night?2:1),speed:(1.15+id*.025+Math.min(.85,level*.07)).toFixed(2),attack:id===5?'원거리 · 1.5초':'근접 · 1.1초',hearts:3}}
export function createEnemyGuide({defense,bandits,onOpen=()=>{}}){
 const dialog=document.createElement('dialog');dialog.className='defense-dialog enemy-guide';dialog.setAttribute('aria-label','악당 도감과 능력치');document.body.append(dialog);let tab='raids';
 const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n};
 function identity(name,level){const wrap=el('div',null,'enemy-identity'),img=el('img'),info=el('div'),stars=el('span',enemyStars(level),'enemy-stars');img.src=enemyPortrait(name);img.alt=name+' 3D 캐릭터';img.width=56;img.height=56;img.loading='lazy';stars.setAttribute('aria-label','위험도 '+Math.min(5,Math.max(1,level))+'성 · 레벨 '+level);info.append(el('strong',name),stars,el('small','Lv.'+level));wrap.append(img,info);return wrap}
 function table(headers,rows){const wrap=el('div',null,'enemy-table-scroll');wrap.tabIndex=0;wrap.setAttribute('aria-label','능력치 표 · 좌우로 밀어 보기');const t=el('table'),head=el('thead'),tr=el('tr');headers.forEach(h=>{const th=el('th',h);th.scope='col';tr.append(th)});head.append(tr);t.append(head);const body=el('tbody');rows.forEach(row=>{const tr=el('tr');row.forEach((v,i)=>{const cell=el(i?'td':'th');if(typeof v==='object')cell.append(v);else cell.textContent=String(v);if(!i)cell.scope='row';tr.append(cell)});body.append(tr)});t.append(body);wrap.append(t);dialog.append(wrap)}
 function render(){dialog.replaceChildren();const header=el('div',null,'enemy-guide-head'),close=el('button','닫기');close.type='button';close.onclick=()=>dialog.close();header.append(el('h2','악당 도감 · 능력치'),close);dialog.append(header);const tabs=el('div',null,'enemy-guide-tabs');for(const [id,name] of [['raids','🔴 해적·버스'],['forest','🔵 숲속 도둑'],['rewards','🎁 보상·공략']]){const b=el('button',name);b.type='button';b.setAttribute('aria-pressed',String(tab===id));b.onclick=()=>{tab=id;render()};tabs.append(b)}dialog.append(tabs);if(tab!=='rewards')dialog.append(el('p','별은 레벨에 따른 위험도예요. Lv.1~4는 별 1~4개, Lv.5 이상은 별 5개이며 정확한 레벨과 능력치를 함께 확인하세요.','enemy-guide-note'));const night=defense.state.time%180>=165;
 if(tab==='raids'){
 const level=Math.max(1,defense.state.wave||1),busLevel=Math.max(1,defense.state.busWave||1);dialog.append(el('p','현재 '+(night?'밤 · 공격력 2배':'낮')+' · 지도에서 해적은 빨간색입니다. 표는 방어·둔화·약화 효과 적용 전 수치예요.'));
 for(const [label,l] of [['해적 · 현재 단계 Lv.'+level,level],['버스 악당 · 현재 단계 Lv.'+busLevel,busLevel]]){dialog.append(el('h3',label));table(['이름','크기','체력','주인공 피해','수호대 피해','은행 피해','이동 m/s','공격'],RAID_NAMES.map((_,id)=>{const s=raidStats(id,l,night);return [identity(s.name,l),enemySize(s.hp,l).toFixed(2)+'배',s.hp,s.hero,s.damage,s.bank,s.speed,s.attack]}))}
 dialog.append(el('p','해적선은 1분마다 1·2·3…마리, 버스는 6분마다 3·6·9…마리가 옵니다. 일반 해적·버스 악당은 기본 하트 3발로 처치할 수 있어요.','enemy-guide-note'));
 }else if(tab==='forest'){
 dialog.append(el('p','동물마다 얼굴·체형·장비가 달라요. 숲속 20마리 (일반·정예 11 / 중간보스 3 / 보스 3 / 최종보스 3) · 파란색 표시 · 숨었을 때는 지도와 공격 대상에서 제외됩니다. 공격에 닿으면 주인공 체력이 줄고 보유금도 빼앗겨요.'));
 table(['이름','등급·특성','크기','레벨','현재/최대 HP','주인공 피해','성향','추격 m/s','빼앗는 돈','하트','상태'],bandits.actors.map(a=>[identity(a.name,a.level),(RANKS[a.rank]||RANKS.normal).label+(a.boss?' · '+BOSSES[a.bossId].role:''),(a.root?.scale.x??enemySize(a.maxHp,a.level)).toFixed(2)+'배',a.level,Math.ceil(a.hp)+' / '+a.maxHp,a.rank==='final'?38:a.rank==='boss'?26:a.rank==='mini'?16:8+a.level*2,temper[a.temper],(a.speed||(3.4+a.level*.45)).toFixed(2),Number(((a.lossRate??(.03+a.level*.025))*100).toFixed(1))+'%',a.heartHits+'발',a.hp<=0?'재등장 '+Math.ceil(a.respawn)+'초':a.landing?'숨는 중':a.mode==='chase'?'추격 중':'이동 중']));
 dialog.append(el('p','피격 후 8초 보호 · 처치 후 레벨에 따라 70~200초 뒤 재등장 · 밤에도 숲속 도둑의 갈취 비율은 같습니다.','enemy-guide-note'));
 }else{
 table(['종류','돈 (만원)','아이템 확률','희귀 무기'],[['해적·버스','50~100','15%','5%'],['숲 Lv.1','50~100','15%','5%'],['숲 Lv.2','100~200','18%','7%'],['숲 Lv.3','150~300','21%','9%'],['중간보스 Lv.3~5','300~600','30%','10%'],['보스 Lv.6~8','500~1,000','35%','15%'],['최종보스 Lv.12~14','900~1,800','43%','22%']]);
 dialog.append(el('p','주인공 체력은 100입니다. 공격을 8초 동안 피한 뒤 걷거나 쉬면 초당 3씩 회복합니다. 달리는 동안에는 회복이 멈춥니다. 체력이 0이면 시작 지점에서 체력 50으로 일어나 8초간 보호됩니다.'));
 dialog.append(el('p','돈은 확정으로 떨어지고, 추가 보상은 아이템 또는 희귀 무기 중 하나예요. 동전은 2.5m 안으로 다가가면 자동으로 줍고, 아이템·무기 상자는 열기·줍기(E)를 눌러 여세요.'));
 dialog.append(el('p','희귀 무기: 공격력 +50% · 중복 획득 시 150만원. 가방이 가득 차면 아이템은 바닥에 남습니다.'));
 dialog.append(el('p','밤에는 해적·버스의 공격력이 2배이며, 모든 악당의 지도 표시가 숨겨집니다. 숲속 도둑은 자기 구역을 벗어나면 돌아가므로 유인해서 싸워보세요.'));
 }
 }
 function open(){onOpen();render();dialog.showModal()}
 return {open,get isOpen(){return dialog.open}};
}
