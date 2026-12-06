import {configureCombatAudio,updateCombatListener,combatSound} from './combat-audio.js?v=85';
import {createEntrancePrompt} from './entrance-prompt.js?v=83';
import {createHeroHealth} from './hero-health.js?v=79';
import {createEnemyGuide} from './enemy-guide.js?v=86';
import {createHiddenTreasures} from './hidden-treasures.js?v=81';
import {createHeroGear} from './hero-gear.js?v=81';
import {createGuardianPanel} from './guardian-panel.js?v=81';
import {DEFENSE_ITEMS,itemStats,itemPortraits} from './defense-items.js?v=81';
import {POSITION_KEY,writeCheckpoint,restoreCheckpoint,createSavePanel} from './save-game.js?v=43';
import {bindGuardDrag} from './guard-drag.js?v=42';
import {bindRunControl} from './run-control.js?v=36';
import {createDefense} from './defense.js?v=86';
import {createBandits} from './bandits.js?v=86';
import * as T from './three.module.js';
import {CHARACTERS,createCharacter,characterPortraits} from './characters.js?v=74';
import {createLandscape} from './landscape.js?v=78';
import {createMinimap} from './minimap.js?v=52';
import {createMissionPanel} from './mission-panel.js?v=62';
import {createWallet} from './wallet.js?v=26';
import {createGameStorage} from './game-storage.js?v=43';
import {createBankPanel} from './bank-panel.js?v=8';
import {createMobileUI} from './mobile-ui.js?v=38';
import {createViewControls} from './view-controls.js?v=8';

const $ = id => document.getElementById(id);
const renderer = new T.WebGLRenderer({canvas:$('world'),antialias:true,powerPreference:'low-power'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
const scene=new T.Scene(), camera=new T.PerspectiveCamera(52,1,.15,420);
scene.background=new T.Color(0xc5e7ee);scene.fog=new T.FogExp2(0xd3e5d9,.0035);
renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
const ambient=new T.HemisphereLight(0xfff8df,0xa3af8c,2);scene.add(ambient);
const sun=new T.DirectionalLight(0xffecbf,2.15);sun.position.set(-60,110,80);scene.add(sun);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate=false;
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-150,right:150,top:150,bottom:-150,near:1,far:350});
sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.035;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let backingStorage;try{backingStorage=localStorage}catch{}
const storage=createGameStorage(backingStorage);
const world=createLandscape(scene,storage),doors=world.doors,destinations=[...doors,...world.landmarks];
const wallet=createWallet(storage);
wallet.subscribe(money=>{$('current-money').textContent=money.toLocaleString('ko-KR')+'만원'});
$('resetbtn').onclick=()=>{
 clearInput();viewControls?.release();
 if(!confirm('처음부터 다시 시작할까요?\n보유 금액, 미션 기록, 수호대와 무기 강화, 해적 웨이브와 수동 저장 기록이 모두 초기화됩니다.\n새 게임은 2,000만원으로 시작해요.'))return;
 try{storage.reset()}catch{alert('진행 기록을 초기화하지 못했어요. 다시 시도해주세요.');return}
 const url=new URL(location.href);url.searchParams.delete('from');location.replace(url.href);
};
const places=doors;
renderer.shadowMap.needsUpdate=true;
const models=CHARACTERS.map(c=>createCharacter(c.id));
const portraits=characterPortraits(models);
let activeCharacter=CHARACTERS[0],koriyo=models[0],avatar=koriyo.root,body=koriyo.body;scene.add(avatar);avatar.position.set(world.start.x,0,world.start.z);
const returned=new URLSearchParams(location.search).get('from');
const previous=doors.find(d=>d.key===returned);
if(previous){const spawn=world.safeSpawn({x:previous.x,z:previous.z+1});avatar.position.set(spawn.x,0,spawn.z)}
let yaw=previous?0:-.9,pitch=.32,distance=14.5,angle=yaw,phase=0,near=null;
try{const p=JSON.parse(storage.getItem(POSITION_KEY));if(!previous&&Number.isFinite(p?.x)&&Number.isFinite(p?.z)){const spawn=world.safeSpawn(p);avatar.position.set(spawn.x,0,spawn.z);if(Number.isFinite(p.yaw))yaw=angle=p.yaw}}catch{}
body.rotation.y=angle;
let enemyGuide=null,heroGear=null,guardianPanel=null,savePanel=null,defense=null,game=null,bank=null,mobile=null,viewControls=null;const progressNodes=[],placeButtons=new Map();
let runMode=false;
let waveUntil=0,selected=null;
let progress=[];try{const saved=JSON.parse(storage.getItem('bigdata:welfare-quest:v3b1'));if(Array.isArray(saved))progress=saved}catch{}
function updateProgress(){const completed=places.reduce((n,_,i)=>n+Number(!!progress[i]),0),label='복지 미션 '+completed+' / 11 완료';$('progressbar').style.width=(completed/11*100)+'%';$('progress-label').textContent=label;$('mobile-progress').textContent=completed+' / 11';$('mobile-progress').setAttribute('aria-label',label);progressNodes.forEach((node,i)=>node.textContent=progress[i]?'✓ 미션 완료':'복지 미션 · 목적지 선택')}
updateProgress();
const keys=new Set();const stick={x:0,y:0};
let attackHeld=false,attackPointer=null,heroFireUntil=0;
function clearInput(){attackHeld=false;attackPointer=null;keys.clear();stick.x=stick.y=0;$('nub').style.transform='';game?.release()}
function modalOpen(){return entrancePrompt.isOpen||!!enemyGuide?.isOpen||!!heroGear?.isOpen||!!guardianPanel?.isOpen||!!savePanel?.isOpen||!!defense?.isOpen()||!!mobile?.isMenuOpen()||!$('character-menu').hidden||!$('help').hidden||!$('mapmenu').hidden||!$('landmark-menu').hidden||!$('mission-menu').hidden||!$('bank-menu').hidden}
const entrancePrompt=createEntrancePrompt({onOpen:()=>{clearInput();viewControls?.release()},onEnter:entry=>{near=entry;enter()}});
function enter(){if(!started||modalOpen()||!near)return;if(near.kind==='mission')game.open(near.key,portraits.front[CHARACTERS.indexOf(activeCharacter)]);else if(near.kind==='bank')bank.open();else if(near.kind==='shop'){clearInput();defense.shop()}else{$('landmark-title').textContent=near.label;$('landmark-description').textContent=near.description;$('landmark-menu').hidden=false;clearInput();$('landmark-close').focus()}}
let lastNotice='',lastNoticeAt=-Infinity;
function bubble(title,sub,duration=2800){const now=performance.now(),key=title+'|'+sub;if(key===lastNotice&&now-lastNoticeAt<4000)return;lastNotice=key;lastNoticeAt=now;$('bubble').replaceChildren();const b=document.createElement('b'),sp=document.createElement('span');b.textContent=title;sp.textContent=sub;$('bubble').append(b,sp);$('bubble').classList.remove('dismissed');bubbleUntil=now+Math.min(duration,4000)}
let bubbleUntil=performance.now()+2800;
let started=false,pendingCharacter=null;
const characterButtons=[],portraitImages=[];
function setPortraitView(back){portraitImages.forEach((img,i)=>img.src=portraits[back?'back':'front'][i]);$('frontview').setAttribute('aria-pressed',String(!back));$('backview').setAttribute('aria-pressed',String(back));$('portrait-hint').textContent=back?'동글동글, 뒤에서도 귀여운 친구들':'마음에 드는 친구를 골라주세요'}
$('frontview').onclick=()=>setPortraitView(false);
$('backview').onclick=()=>setPortraitView(true);
function characterIsolation(on){for(const el of document.body.children){if(!['character-menu','loading'].includes(el.id)&&el.tagName!=='SCRIPT')el.inert=on}}
function chooseCharacter(id){
 pendingCharacter=CHARACTERS.find(c=>c.id===id)||null;
 characterButtons.forEach((b,i)=>b.setAttribute('aria-pressed',String(CHARACTERS[i]===pendingCharacter)));
 $('character-start').disabled=!pendingCharacter;
 $('character-start').textContent=pendingCharacter?pendingCharacter.name+(started?'로 바꾸기':'와 은행 지키기'):'친구를 선택해주세요';
 $('character-selection').textContent=pendingCharacter?pendingCharacter.name+' 선택 · '+pendingCharacter.description:'함께할 친구를 선택해주세요.';
}
CHARACTERS.forEach((c,i)=>{
 const button=document.createElement('button');button.className='character-option';button.style.setProperty('--character-color',c.color);button.type='button';button.setAttribute('aria-pressed','false');
 const img=document.createElement('img');img.src=portraits.front[i];portraitImages.push(img);img.alt='';img.width=320;img.height=320;
 const title=document.createElement('strong');title.textContent=c.name;
 const desc=document.createElement('span');desc.textContent=c.description;
 const check=document.createElement('span');check.className='character-check';check.textContent='✓ 선택';check.setAttribute('aria-hidden','true');
 button.append(img,title,desc,check);button.onclick=()=>chooseCharacter(c.id);characterButtons.push(button);$('character-choices').append(button);
});
function closeCharacters(){$('character-menu').hidden=true;characterIsolation(false);clearInput();$(started?'characterbtn':'walk-start').focus()}
function openCharacters(){mobile?.closeMenu();chooseCharacter(started?activeCharacter.id:(CHARACTERS.some(c=>c.id===remembered)?remembered:'koriyo'));$('character-close').hidden=false;$('character-menu').hidden=false;clearInput();viewControls?.release();characterIsolation(true);characterButtons[CHARACTERS.indexOf(pendingCharacter)].focus()}
function refreshHeroPortraits(){const next=characterPortraits(models);portraits.front=next.front;portraits.back=next.back;setPortraitView($('backview').getAttribute('aria-pressed')==='true');renderer.shadowMap.needsUpdate=true;}
const heroesReady=Promise.all(models.map(model=>model.ready)).then(results=>{if(results.some(Boolean))refreshHeroPortraits()}).catch(error=>console.warn('Portrait refresh skipped',error));
$('characterbtn').onclick=openCharacters;$('walk-start').onclick=openCharacters;
$('character-close').onclick=closeCharacters;
$('character-menu').addEventListener('click',e=>{if(e.target===$('character-menu'))closeCharacters()});
$('character-start').onclick=()=>{
 if(!pendingCharacter)return;
 const pos=avatar.position.clone(),rotation=body.rotation.y;
 scene.remove(avatar);activeCharacter=pendingCharacter;koriyo=models[CHARACTERS.indexOf(activeCharacter)];avatar=koriyo.root;body=koriyo.body;avatar.position.copy(pos);body.rotation.y=rotation;scene.add(avatar);
 started=true;document.body.classList.remove('welcome');$('welcome-card').hidden=true;waveUntil=0;try{storage.setItem('hwaseong:village:character',activeCharacter.id)}catch{}
 closeCharacters();bubble(activeCharacter.name+'와 함께 출발!','상점에서 친구를 영입하고 도둑으로부터 은행을 지켜요.');
};
let remembered=null;try{remembered=storage.getItem('hwaseong:village:character')}catch{}
const requestedHero=new URLSearchParams(location.search).get('hero');
const landingHero=CHARACTERS.find(c=>c.id===requestedHero);
if(previous||landingHero||new URLSearchParams(location.search).get('continue')==='1'){chooseCharacter(landingHero?.id||(CHARACTERS.some(c=>c.id===remembered)?remembered:'koriyo'));$('character-start').onclick()}else $('walk-start').focus();
game=createMissionPanel({storage,wallet,getProgress:()=>progress,onComplete:(next,mission)=>{progress=next;updateProgress();defense?.reward(mission)},onOpen:()=>{clearInput();viewControls?.release();mobile?.closeMenu()},onClose:(mission,completed)=>{clearInput();$('action').focus();bubble(completed?'미션을 완료했어요!':'산책을 이어가요',completed?'지원금과 십이지신 친구를 받았어요. 친구는 은행을 지켜요.':'같은 자리에서 다음 이야기를 찾아보세요.')}});
bank=createBankPanel({wallet,onOpen:()=>{clearInput();viewControls?.release();mobile?.openBank()},onClose:()=>{clearInput();$('action').focus();bubble('은행에서 나왔어요','모은 지원금 '+wallet.money.toLocaleString('ko-KR')+'만원 · 산책을 이어가요.')}});

$('action').onclick=enter;
bindRunControl($('runbtn'),enabled=>{runMode=enabled});
$('landmark-close').onclick=()=>{$('landmark-menu').hidden=true;$('action').focus()};
$('landmark-menu').addEventListener('click',e=>{if(e.target===$('landmark-menu'))$('landmark-close').onclick()});
$('wave').onclick=()=>{waveUntil=performance.now()+2400;clearInput();bubble('반가워! 나는 '+activeCharacter.name+'야.','오늘도 너와 함께라서 신나!')};
$('info').onclick=()=>{mobile?.closeMenu();$('help').hidden=false;clearInput();viewControls?.release();$('close').focus()};
$('close').onclick=()=>{$('help').hidden=true;$('info').focus()};
$('mapbtn').onclick=()=>{refreshGuardList();mobile?.openMap();$('mapmenu').hidden=false;clearInput();viewControls?.release();$('mapclose').focus()};
$('minimap').onclick=()=>$('mapbtn').onclick();$('minimap').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();$('mapbtn').onclick()}};
$('minimap-open').onclick=()=>$('mapbtn').onclick();
$('mapclose').onclick=()=>{$('mapmenu').hidden=true;$('mapbtn').focus()};
$('wander').onclick=()=>{selected=null;$('mapmenu').hidden=true;$('mapbtn').focus()};
destinations.forEach((d,i)=>{const btn=document.createElement('button');btn.className='place';btn.textContent=d.label;const small=document.createElement('small');small.textContent=d.kind==='bank'?'입장 가능 · 주식·적금':d.kind==='shop'?'동물 영입 · 아이템 구매':d.kind==='landmark'?'풍경과 이야기':progress[i]?'✓ 미션 완료':'복지 미션 · 목적지 선택';if(d.kind==='mission')progressNodes.push(small);btn.append(small);btn.onclick=()=>{selected=d;$('mapmenu').hidden=true;clearInput();bubble(d.label+'에 가볼까?','여행지도에서 금색 목적지를 확인해요.');$('mapbtn').focus()};placeButtons.set(d.key,btn);$(d.kind==='mission'?'places':'landmarks').append(btn)});
for(const id of ['help','mapmenu'])$(id).addEventListener('click',e=>{if(e.target===$(id)){$(id).hidden=true;$(id==='help'?'info':'mapbtn').focus()}});
addEventListener('keydown',e=>{
 if(heroGear?.isOpen||guardianPanel?.isOpen||savePanel?.isOpen||defense?.isOpen()){clearInput();return}
 if(e.key==='Escape'&&mobile?.closeMenu(true)){e.preventDefault();clearInput();return}
 if(game?.isOpen()){game.keyDown(e);return}
 if(bank?.isOpen()){bank.keyDown(e);return}
 if(!$('character-menu').hidden){
  if(e.key==='Escape'){e.preventDefault();closeCharacters();return}
  if(e.key==='Tab'){const els=[...$('character-menu').querySelectorAll('button:not([hidden]):not(:disabled)')];if(e.shiftKey&&document.activeElement===els[0]){e.preventDefault();els.at(-1).focus()}else if(!e.shiftKey&&document.activeElement===els.at(-1)){e.preventDefault();els[0].focus()}}return;
 }
 if(!$('landmark-menu').hidden){if(e.key==='Escape'){e.preventDefault();$('landmark-close').onclick()}else if(e.key==='Tab'){e.preventDefault();$('landmark-close').focus()}return}
 if(e.key==='Escape'){const wasHelp=!$('help').hidden;$('help').hidden=$('mapmenu').hidden=true;clearInput();$(wasHelp?'info':'mapbtn').focus();return}
 if(modalOpen()){
  if(e.key==='Tab'){const modal=!$('help').hidden?$('help'):$('mapmenu'),els=[...modal.querySelectorAll('button,a,select')].filter(el=>el.getClientRects?el.getClientRects().length>0:!el.hidden);if(e.shiftKey&&document.activeElement===els[0]){e.preventDefault();els.at(-1)?.focus()}else if(!e.shiftKey&&document.activeElement===els.at(-1)){e.preventDefault();els[0]?.focus()}}return
 }
 if(['BUTTON','A'].includes(document.activeElement?.tagName)&&[' ','Enter'].includes(e.key)&&e.key!==' ')return;
 const k=e.key.toLowerCase();if(started&&['r','w','b',' '].includes(k)){e.preventDefault();if(k===' '){attackHeld=true;if(!e.repeat)fireHero();return}if(!e.repeat){clearInput();viewControls.release();if(k==='r')heroGear.use();else if(k==='w')heroGear.weapons();else if(k==='b')heroGear.bag();else if(!defense.attackHero(avatar.position,body.rotation.y))bubble('공격할 도둑이 가까이 없거나 준비 중이에요','W로 무기를 선택할 수 있어요.')}return}if(['arrowup','arrowdown','arrowleft','arrowright','a','s','d','e','shift'].includes(k)){e.preventDefault();keys.add(k);if(k==='e'&&!e.repeat){if(!defense.loot.collect(avatar.position))enter()}}
});
addEventListener('keyup',e=>{keys.delete(e.key.toLowerCase());if(e.key===' ')attackHeld=false;game?.keyUp(e)});
addEventListener('blur',()=>{clearInput();viewControls?.release();mobile?.closeMenu()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearInput();viewControls?.release();mobile?.closeMenu()}});
viewControls=createViewControls({canvas:$('world'),isBlocked:modalOpen,onRotate:(dx,dy)=>{yaw-=dx*.007;pitch=T.MathUtils.clamp(pitch+dy*.004,.13,.99)},getDistance:()=>distance,setDistance:value=>distance=value});
const pad=$('pad');let finger=null;
function moveStick(e){const b=pad.getBoundingClientRect(),x=(e.clientX-b.left-b.width/2)/34,y=(e.clientY-b.top-b.height/2)/34,r=Math.max(1,Math.hypot(x,y));stick.x=x/r;stick.y=y/r;$('nub').style.transform='translate('+stick.x*29+'px,'+stick.y*29+'px)'}
pad.onpointerdown=e=>{if(finger!==null||modalOpen())return;finger=e.pointerId;pad.setPointerCapture(finger);moveStick(e)};pad.onpointermove=e=>{if(e.pointerId===finger)moveStick(e)};pad.onlostpointercapture=()=>{finger=null;stick.x=stick.y=0;$('nub').style.transform=''};
const allowed=world.allowed;
const mini=createMinimap({card:$('minimap-card'),canvas:$('minimap'),smaller:$('minimap-smaller'),larger:$('minimap-larger'),storage});
function resize(){renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();mini.resize();if(game?.isOpen())renderer.render(scene,camera)}addEventListener('resize',resize);resize();
const camPos=new T.Vector3(),target=new T.Vector3();camera.position.set(avatar.position.x+Math.sin(yaw)*distance*Math.cos(pitch),1.4+distance*Math.sin(pitch),avatar.position.z+Math.cos(yaw)*distance*Math.cos(pitch));let then=performance.now(),mapTime=0;
const fullCanvas=$('travelmap'),fullMap=fullCanvas.getContext('2d');let mapHits=[];
function drawMap(pos){
 world.drawMap(mini.context,pos,selected,progress,angle,mini.width,mini.height);defense?.drawTactics(mini.context,mini.width,mini.height);defense?.equipment.draw(mini.context,mini.width,mini.height,false,defense.tactics.projection(mini.width,mini.height));world.drawBankGoal(mini.context,mini.width,mini.height,false,defense?.state.hp??100);
 if(!$('mapmenu').hidden){refreshGuardGrowth();const bounds=fullCanvas.getBoundingClientRect();if(bounds.width<1)return;const w=Math.round(bounds.width),h=Math.round(bounds.height),ratio=Math.min(devicePixelRatio||1,2);if(fullCanvas.width!==Math.round(w*ratio)||fullCanvas.height!==Math.round(h*ratio)){fullCanvas.width=Math.round(w*ratio);fullCanvas.height=Math.round(h*ratio)}fullMap.setTransform(ratio,0,0,ratio,0,0);mapHits=world.drawMap(fullMap,pos,selected,progress,angle,w,h,true);defense?.drawTactics(fullMap,w,h,true);defense?.equipment.draw(fullMap,w,h,true,defense.tactics.projection(w,h,true));world.drawBankGoal(fullMap,w,h,true,defense?.state.hp??100)}
}
let rosterMode='guards',selectedItem=null,itemImages=null;
function itemRoster(){return defense?.equipment.items.map(i=>({...itemStats(i.id,i.level),...i,item:true,maxUses:itemStats(i.id,i.level).uses,name:DEFENSE_ITEMS[i.id].name,terrain:'육지 · 입구 제외'}))||[]}
function itemPicture(id){if(!itemImages){try{itemImages=itemPortraits()}catch{itemImages=[]}}return itemImages[id]||''}
function chooseItem(uid){selectedItem=uid;defense.selectGuard(null);rosterMode='items'}
function equipmentCard(item){const b=document.createElement('button');b.type='button';b.className='guard-card';b.dataset.itemUid=item.uid;b.setAttribute('aria-pressed',String(item.uid===selectedItem));const image=document.createElement('img');image.src=itemPicture(item.id);image.alt='';const title=document.createElement('strong');title.textContent=item.name+' +'+item.level;const status=document.createElement('small');status.textContent=(item.placed?'설치됨':'가방 속')+' · '+(item.id<5?'내구도 '+Math.ceil(item.hp):'남은 횟수 '+item.uses);b.append(image,title,status);b.onclick=()=>{chooseItem(item.uid);refreshGuardList();$('guard-placement-hint').textContent='아이템 사진을 지도에 끌어 놓으세요. 건물 입구와 물에는 설치할 수 없어요.'};return b}
$('roster-guards').onclick=()=>{rosterMode='guards';selectedItem=null;refreshGuardList()};$('roster-items').onclick=()=>{rosterMode='items';defense.selectGuard(null);refreshGuardList()};
function refreshItemGrowth(panel){const item=itemRoster().find(i=>i.uid===selectedItem);const signature=JSON.stringify([selectedItem,item?.level,item?.placed,defense.balance,defense.equipment.bagInfo()]);if(panel.dataset.signature===signature)return;panel.dataset.signature=signature;panel.replaceChildren();if(!item)return;const title=document.createElement('strong');title.textContent=item.name+' +'+item.level;const text=document.createElement('p');text.textContent=item.text+' · '+(item.id<5?'최대 내구도 '+item.maxHp:'최대 사용 '+item.maxUses+'회')+(item.damage?' · 피해 '+item.damage:'');const button=document.createElement('button');button.id='weapon-upgrade';button.disabled=item.costNext===null||defense.balance<item.costNext;button.textContent=item.costNext===null?'최고 단계 +5':'+ '+(item.level+1)+' 강화 · '+item.costNext+'만원';button.onclick=()=>{if(defense.equipment.upgrade(item.uid))refreshGuardList()};const note=document.createElement('small');note.textContent='확정 강화 · 피해·내구도 단계당 +20% · 소모되면 사라져요';panel.append(title,text,button,note);if(item.placed){const pack=document.createElement('button');pack.textContent='🎒 가방에 다시 넣기';pack.onclick=()=>{const ok=defense.equipment.pack(item.uid);$('guard-placement-hint').textContent=ok?'가방에 보관했어요.':'근처에 도둑이 있어 지금은 회수할 수 없어요.';refreshGuardList()};panel.append(pack)}}
function refreshGuardList(){
 const upgradeList=$('upgrade-cards');upgradeList.replaceChildren();
 const list=$('guard-cards'),roster=defense?.roster()||[],scrollTop=list.scrollTop,scrollLeft=list.scrollLeft;list.replaceChildren();
 $('guard-cancel').hidden=!defense?.selectedGuard&&!selectedItem;$('roster-guards').setAttribute('aria-pressed',String(rosterMode==='guards'));$('roster-items').setAttribute('aria-pressed',String(rosterMode==='items'));
 if(!roster.length){const note=document.createElement('p');note.textContent='아직 친구가 없어요. 수호대 상점에서 영입하거나 미션을 완료하세요.';list.append(note);upgradeList.append(note.cloneNode(true))}
 for(const g of roster){const card=document.createElement('button');card.type='button';card.className='guard-card';card.dataset.uid=g.uid;card.setAttribute('aria-pressed',String(g.uid===defense.selectedGuard));const img=document.createElement('img');img.src='./assets/sculpt/guardian-'+g.id+'.png?v=24';img.alt='';img.width=64;img.height=64;const name=document.createElement('strong');name.textContent=g.name+' +'+g.weaponLevel;const terrain=document.createElement('small');terrain.textContent=g.terrain+' · 크기 '+g.size;const hp=document.createElement('small');hp.textContent='♥ '+g.hp+'/'+g.maxHp;const compatible=document.createElement('small');compatible.className='guard-compatibility';compatible.textContent=g.synergies.length?'♥ 궁합 발동':'';card.append(img,name,terrain,hp,compatible);card.onclick=()=>{selectedItem=null;defense.selectGuard(g.uid);refreshGuardList();guardianPanel.open(g.uid);$('guard-placement-hint').textContent=g.id===2?'호랑이를 은행 앞에 붙이려면 금색 은행 아이콘이나 은행 이름을 눌러주세요.':g.name+'를 놓을 '+g.terrain+'의 초록색 자리를 눌러주세요.'};list.append(card);const upgradeCard=card.cloneNode(true);upgradeCard.onclick=card.onclick;upgradeList.append(upgradeCard)}
 const equipment=itemRoster();if(rosterMode==='items'){list.replaceChildren();const bag=defense.equipment.bagInfo(),info=document.createElement('p');info.className='bag-capacity';info.textContent='🎒 '+bag.name+' · '+bag.used+'개 보관 · 용량 제한 없음';list.append(info);for(const item of equipment)list.append(equipmentCard(item));if(!equipment.length){const note=document.createElement('p');note.textContent='상점에서 방어 아이템을 구매하세요.';list.append(note)}}if(equipment.length){const title=document.createElement('h3');title.textContent='방어 아이템 강화';upgradeList.append(title);for(const item of equipment)upgradeList.append(equipmentCard(item))}
 list.scrollTop=scrollTop;list.scrollLeft=scrollLeft;refreshGuardGrowth();
}
function refreshGuardGrowth(){
 const panel=$('guard-growth');if(selectedItem){refreshItemGrowth(panel);return}const g=defense?.roster().find(g=>g.uid===defense.selectedGuard);
 const signature=JSON.stringify([g?.uid,g?.weaponLevel,g?.attack,g?.synergies,defense?.balance]);if(panel.dataset.signature===signature)return;const restoreFocus=document.activeElement?.id==='weapon-upgrade';panel.dataset.signature=signature;panel.replaceChildren();
 if(!g){const p=document.createElement('p');p.textContent='친구를 고르면 무기 강화와 궁합을 볼 수 있어요.';panel.append(p);return}
 const heading=document.createElement('strong');heading.textContent=g.weapon+' +'+g.weaponLevel;
 const effect=document.createElement('p');effect.textContent=g.weaponEffect+' · '+g.cooldown+'초마다 공격';
 const stats=document.createElement('p');stats.textContent='공격력 '+g.attack+' · 보유 '+defense.balance.toLocaleString()+'만원';
 const synergy=document.createElement('p');synergy.className='synergy-info';const partnerId=g.partner.members.find(id=>id!==g.id),names=['쥐','소','호랑이','토끼','용','뱀','말','양','원숭이','닭','개','돼지'];synergy.textContent=g.synergies.length?'♥ '+g.partner.name+' · '+g.partner.effect: names[partnerId]+([4,5,6,7,9].includes(partnerId)?'과':'와')+' 18m 이내 → '+g.partner.effect;
 const upgrade=document.createElement('button');upgrade.type='button';upgrade.id='weapon-upgrade';upgrade.disabled=!g.canUpgrade;upgrade.textContent=g.upgradeCost===null?'최고 단계 +5':'+ '+(g.weaponLevel+1)+' 강화 · '+g.upgradeCost.toLocaleString()+'만원';upgrade.setAttribute('aria-label',g.weapon+' 다음 단계 강화'+(g.upgradeCost===null?' 완료':', 비용 '+g.upgradeCost+'만원, 다음 공격력 '+g.nextAttack));upgrade.onclick=()=>{const result=defense.upgradeWeapon(g.uid);$('guard-placement-hint').textContent=result.message;refreshGuardList();$('weapon-upgrade')?.focus({preventScroll:true})};
 const note=document.createElement('small');note.textContent=g.upgradeCost===null?'공격력 +125% · 최고 강화':(g.canUpgrade?'확정 강화 · 다음 공격력 '+g.nextAttack:'돈이 부족해요 · 다음 공격력 '+g.nextAttack);
 panel.append(heading,stats,effect,synergy,upgrade,note);if(restoreFocus)upgrade.focus({preventScroll:true});
}
$('upgrade-to-map').onclick=()=>{$('atlas-map-tab').onclick();$('atlas-map-tab').focus()};
$('guard-cancel').onclick=()=>{selectedItem=null;defense.selectGuard(null);refreshGuardList();$('guard-placement-hint').textContent='친구 사진을 지도 위 초록색 구역으로 끌어 놓으세요.'};
$('missionbtn').onclick=()=>{$('mapbtn').onclick();$('atlas-list-tab').onclick();$('atlas-list-tab').focus()};
fullCanvas.onclick=e=>{const guard=pickGuardOnMap(e);if(guard&&!selectedItem){guardianPanel.open(guard.uid);return}const bounds=fullCanvas.getBoundingClientRect(),x=e.clientX-bounds.left,y=e.clientY-bounds.top;if(selectedItem){const placed=defense.equipment.place(selectedItem,dropPoint(e));$('guard-placement-hint').textContent=placed?'아이템 설치 완료!':'설치 불가: 육지의 빈 자리로 옮겨주세요.';refreshGuardList();return}if(defense?.selectedGuard){const placed=defense.placeGuard(dropPoint(e));$('guard-placement-hint').textContent=placed?'배치 완료! 친구가 이 주변에서 자동으로 순찰해요.':'배치 불가: 초록 구역을 선택해주세요. 전투 중에는 이동할 수 없어요.';refreshGuardList();return}const hit=mapHits.find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h)||mapHits.find(b=>Math.hypot(x-b.px,y-b.py)<12);if(hit)placeButtons.get(hit.key)?.onclick()};
function pickGuardOnMap(e){const b=fullCanvas.getBoundingClientRect(),p=defense.tactics.projection(b.width,b.height,true);return defense.guards.map(g=>{const at=p.point(g.mesh.position.x,g.mesh.position.z);return {g,d:Math.hypot(e.clientX-b.left-at.x,e.clientY-b.top-at.y)}}).filter(v=>v.d<18).sort((a,b)=>a.d-b.d)[0]?.g}
function dropPoint(e){const b=fullCanvas.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;const hit=mapHits.find(h=>h.d.kind==='bank'&&((x>=h.x&&x<=h.x+h.w&&y>=h.y&&y<=h.y+h.h)||Math.hypot(x-h.px,y-h.py)<10));return hit?{x:hit.d.x,z:hit.d.z}:defense.tactics.projection(b.width,b.height,true).world(x,y)}
const dragGhost=document.createElement('div');dragGhost.className='guard-drag-ghost';dragGhost.hidden=true;const dragImage=document.createElement('img'),dragLabel=document.createElement('span');dragImage.alt='';dragGhost.append(dragImage,dragLabel);document.body.append(dragGhost);
bindGuardDrag({root:$('mapmenu'),canvas:fullCanvas,
 pickCard:target=>{const card=target.closest('#guard-cards .guard-card');return card?(card.dataset.itemUid?itemRoster().find(i=>i.uid===card.dataset.itemUid):defense?.roster().find(g=>g.uid===card.dataset.uid)):null},
 pickMap:e=>{const b=fullCanvas.getBoundingClientRect(),projection=defense.tactics.projection(b.width,b.height,true),roster=[...defense.roster().map(g=>({...g,...{x:defense.guards.find(v=>v.uid===g.uid).mesh.position.x,z:defense.guards.find(v=>v.uid===g.uid).mesh.position.z}})),...itemRoster().filter(i=>i.placed)];return roster.map(g=>{const p=projection.point(g.x,g.z);return {g,d:Math.hypot(e.clientX-b.left-p.x,e.clientY-b.top-p.y)}}).filter(v=>v.d<22).sort((a,b)=>a.d-b.d)[0]?.g},
 onSelect:g=>{if(g.item)chooseItem(g.uid);else{selectedItem=null;defense.selectGuard(g.uid)};document.querySelectorAll('#guard-cards .guard-card').forEach(c=>c.setAttribute('aria-pressed',String((c.dataset.itemUid||c.dataset.uid)===g.uid)));dragImage.src=g.item?itemPicture(g.id):'./assets/sculpt/guardian-'+g.id+'.png?v=24'},
 onPreview:(g,e)=>{const b=fullCanvas.getBoundingClientRect(),p=dropPoint(e),inside=e.clientX>=b.left&&e.clientX<=b.right&&e.clientY>=b.top&&e.clientY<=b.bottom,valid=inside&&(g.item?defense.equipment.canPlace(defense.equipment.items.find(i=>i.uid===g.uid),p):defense.tactics.accepts(g.id,p.x,p.z));dragGhost.hidden=false;dragGhost.style.left=e.clientX+'px';dragGhost.style.top=e.clientY+'px';dragGhost.dataset.valid=String(valid);dragLabel.textContent=valid?'여기에 놓기':g.terrain+'에 놓으세요';$('guard-placement-hint').textContent=valid?'손을 떼면 배치됩니다. 전투 중인 친구는 옮길 수 없어요.':'초록색 활동 구역으로 끌어주세요.'},
 onDrop:(g,e)=>{if(g.item)return defense.equipment.place(g.uid,dropPoint(e));defense.selectGuard(g.uid);return defense.placeGuard(dropPoint(e))},
 onEnd:ok=>{dragGhost.hidden=true;refreshGuardList();$('guard-placement-hint').textContent=ok?'배치 완료! 새 위치 주변에서 은행을 지켜요.':'배치하지 않았어요. 활동 구역을 확인하세요. 전투 중에는 옮길 수 없어요.'}
});
for(const kind of ['shop','bank'])$('find-'+kind).onclick=()=>{const d=world.landmarks.find(d=>d.kind===kind);if(d){defense.selectGuard(null);placeButtons.get(d.key)?.onclick()}};
const doorMarker=new T.Mesh(new T.RingGeometry(.8,1,40),new T.MeshBasicMaterial({color:'#ffe59b',side:T.DoubleSide,transparent:true,opacity:.8}));doorMarker.rotation.x=-Math.PI/2;doorMarker.position.y=.13;scene.add(doorMarker);


defense=createDefense({scene,world,wallet,storage,camera,notify:bubble,healHero:amount=>heroHealth.heal(amount),onDeploy:uid=>{if(uid.startsWith('i')){chooseItem(uid);$('mapbtn').onclick();$('guard-placement-hint').textContent='아이템을 원하는 자리에 놓으세요.'}else{selectedItem=null;rosterMode='guards';defense.selectGuard(uid);refreshGuardList();}},onLocate:shore=>{selected=shore;bubble('제부도 침입 위치를 표시했어요','금색 목적지로 이동하면 해적선과 상륙 지점을 볼 수 있어요.')},onNight:night=>{sun.intensity=night?.45:2.15;ambient.intensity=night?.65:2;scene.background.set(night?'#253552':'#c5e7ee');scene.fog.color.set(night?'#253552':'#d3e5d9')}});
const heroHealth=createHeroHealth({state:defense.state,onChange:(hp,max)=>{$('hero-hp-text').textContent='♥ 체력 '+hp+'/'+max;$('hero-hp-fill').style.width=(hp/max*100)+'%';$('hero-vitals').setAttribute('aria-valuenow',hp);$('hero-vitals').dataset.low=String(hp<=30)},onHit:(name,damage)=>bubble('♥ 체력 -'+damage,'8초 동안 공격을 피한 뒤 걷거나 쉬면 회복해요. 달릴 때는 회복이 멈춰요.'),onFaint:()=>{const p=world.safeSpawn(world.start);avatar.position.set(p.x,0,p.z);clearInput();defense.selectEnemy(null);bubble('잠깐 쉬고 다시 출발해요','체력 50으로 시작 지점에 돌아왔어요. 8초 동안 보호돼요.')},save:()=>defense.save()});
const bandits=createBandits(scene,world,wallet,({name,loss,balance,damage})=>{heroHealth.hurt(damage||10,name);if(heroHealth.shield>=8)return;bubble(name+'의 공격'+(loss?' · '+loss.toLocaleString('ko-KR')+'만원 분실':''),'♥ '+Math.ceil(heroHealth.hp)+'/100 · 보유 '+balance.toLocaleString('ko-KR')+'만원')},{state:defense.state,notify:bubble,onDefeat:e=>defense.loot.spawn(e),save:()=>defense.save()});
defense.setWildTargets(bandits.actors);
enemyGuide=createEnemyGuide({defense,bandits,onOpen:()=>{mobile?.closeMenu();clearInput();viewControls?.release()}});$('enemy-guide-btn').onclick=()=>enemyGuide.open();
// Full combat statistics are available in Menu instead of covering the world.
const defenseHud=$('defense-hud');$('game-toolbar').append(defenseHud.querySelector('.defense-details'),defenseHud.querySelector('button'));
heroGear=createHeroGear({defense,position:()=>avatar.position,facing:()=>angle,notify:bubble,onChange:refreshGuardList});
function fireHero(){if(!started||modalOpen()||defense.state.hp<=0)return false;const fired=defense.attackHero(avatar.position,body.rotation.y);if(fired){combatSound('attack',avatar.position);heroFireUntil=performance.now()+220;waveUntil=0}return fired}
const attackButton=$('touch-attack');attackButton.style.touchAction='none';attackButton.setAttribute('aria-label','공격 · 누르고 있으면 연속 발사');
attackButton.onpointerdown=e=>{if(e.button>0||attackPointer!==null||!started||modalOpen())return;e.preventDefault();attackPointer=e.pointerId;attackButton.setPointerCapture(e.pointerId);attackHeld=true;fireHero()};
function releaseAttack(e){if(e.pointerId!==attackPointer)return;attackPointer=null;attackHeld=false}
attackButton.onpointerup=releaseAttack;attackButton.onpointercancel=releaseAttack;attackButton.onlostpointercapture=releaseAttack;
attackButton.onclick=e=>{if(e.detail===0)fireHero()};

const treasures=createHiddenTreasures({scene,world,state:defense.state,wallet,equipment:defense.equipment,save:()=>defense.save(),notify:bubble});
$('touch-open').onclick=()=>{if(!started||modalOpen())return;if(defense.loot.collect(avatar.position)){refreshGuardList();return;}if(near){clearInput();enter();return}const p=avatar.position,item=defense.equipment.items.filter(i=>i.placed&&Math.hypot(i.x-p.x,i.z-p.z)<=4).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];if(!item){if(treasures.collect(p)){refreshGuardList();return}bubble('주변을 더 찾아보세요','나무와 덤불 가까이에서 열기·줍기를 누르면 숨은 상자를 찾을 수 있어요.');return}if(defense.equipment.pack(item.uid)){refreshGuardList();bubble(DEFENSE_ITEMS[item.id].name+' 줍기 완료','가방에 보관했어요.')}else bubble('지금은 주울 수 없어요','가방 공간을 확보하고 주변 도둑을 먼저 물리쳐주세요.')};
$('touch-bag').onclick=()=>{if(!started||modalOpen())return;clearInput();viewControls.release();heroGear.bag()};
$('touch-weapon').onclick=()=>{if(!started||modalOpen())return;clearInput();viewControls.release();heroGear.weapons()};
$('touch-item').onclick=()=>{if(!started||modalOpen())return;clearInput();heroGear.items()};
$('bagbtn').onclick=()=>{mobile?.closeMenu();clearInput();heroGear.bag()};$('weaponbtn').onclick=()=>{mobile?.closeMenu();clearInput();heroGear.weapons()};$('useitembtn').onclick=()=>{mobile?.closeMenu();clearInput();heroGear.items()};
guardianPanel=createGuardianPanel({defense,onChange:refreshGuardList,onPlace:uid=>{selectedItem=null;rosterMode='guards';defense.selectGuard(uid);$('mapbtn').onclick();$('atlas-map-tab').onclick()},onItem:()=>{$('mapbtn').onclick();$('atlas-map-tab').onclick();$('roster-items').onclick()}});
const guardRay=new T.Raycaster();let guardTap=null;
$('world').addEventListener('pointerdown',e=>{if(e.button>0||modalOpen())return;guardTap={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false}});
$('world').addEventListener('pointermove',e=>{if(guardTap&&Math.hypot(e.clientX-guardTap.x,e.clientY-guardTap.y)>6)guardTap.moved=true});
$('world').addEventListener('pointercancel',()=>{guardTap=null});
$('world').addEventListener('pointerup',e=>{const tap=guardTap;guardTap=null;if(!tap||tap.id!==e.pointerId||tap.moved||modalOpen()||!started)return;const b=$('world').getBoundingClientRect();guardRay.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1),camera);const units=[...defense.guards,...[...defense.enemies,...bandits.actors].filter(e=>e.hp>0&&!e.landing)];const hit=guardRay.intersectObjects(units.map(g=>g.mesh),true)[0];if(!hit){defense.selectEnemy(null);return}const enemy=[...defense.enemies,...bandits.actors].find(g=>{let o=hit.object;while(o){if(o===g.mesh)return true;o=o.parent}return false});if(enemy){defense.selectEnemy(enemy);bubble(enemy.uid?.startsWith('wild')?(enemy.boss?(enemy.rank==='final'?'👑 최종보스 ':enemy.rank==='mini'?'◆ 중간보스 ':'◆ 보스 '):'')+enemy.name+' · Lv.'+enemy.level:'💕 공격 대상 선택',enemy.uid?.startsWith('wild')?({aggressive:'선제공격형',ambush:'근접 매복형',retaliate:'공격받으면 반격'}[enemy.temper])+' · 하트 '+enemy.heartHits+'발 · 처치 후 보상 줍기':'공격·던지기로 선택한 무기를 사용해요. 기본 하트는 20m · 3발!');return}defense.selectEnemy(null);const g=defense.guards.find(g=>{let o=hit.object;while(o){if(o===g.mesh)return true;o=o.parent}return false});if(g){clearInput();viewControls.release();guardianPanel.open(g.uid)}});
$('quick-map').onclick=()=>$('mapbtn').onclick();$('quick-save').onclick=()=>$('savebtn').onclick();
function savePosition(){if(!started)return;storage.setItem(POSITION_KEY,JSON.stringify({x:avatar.position.x,z:avatar.position.z,yaw,savedAt:Date.now()}))}
function saveNow(){if(!started)throw Error('Start game first');wallet.setMoney(wallet.money);if(Number((storage.getItem('bigdata:welfare-extra:v3b1')||'').split('|')[0])!==wallet.money)throw Error('Wallet save failed');if(!defense.save())throw Error('Defense save failed');savePosition();storage.setItem('hwaseong:village:character',activeCharacter.id);return writeCheckpoint(storage,{money:wallet.money,guards:defense.roster().length,hero:activeCharacter.name})}
savePanel=createSavePanel({storage,onSave:saveNow,onRestore:()=>{restoreCheckpoint(storage);location.replace('./?v=save-43&continue=1')},onHome:()=>location.assign('../?v=save-43')});
for(const id of ['savebtn','map-save'])$(id).onclick=()=>{clearInput();viewControls?.release();mobile?.closeMenu();savePanel.open()};
addEventListener('pagehide',()=>{try{savePosition()}catch{}});document.addEventListener('visibilitychange',()=>{if(document.hidden&&started){defense.save();try{savePosition()}catch{}}});
let positionSaveTime=0;
function frame(now){const dt=Math.min(.055,(now-then)/1000);then=now;
 if(game.isOpen()){game.tick(now);requestAnimationFrame(frame);return}
 if(started&&(positionSaveTime+=dt)>5){positionSaveTime=0;try{savePosition()}catch{}}
 updateCombatListener(avatar.position,started&&!modalOpen()&&!document.hidden);
 defense.tick(dt,started&&!modalOpen()&&!document.hidden);
 treasures.update(avatar.position,started&&!modalOpen());
 if(started&&!document.hidden)wallet.tick(dt);bank.tick(now);
 let x=stick.x+Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'));
 let z=stick.y+Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('arrowup'));
 if(!started||modalOpen()||now<waveUntil){x=0;z=0}
 const len=Math.max(1,Math.hypot(x,z));x/=len;z/=len;
 const running=runMode||keys.has('shift'),speed=running?10:6;
 const dx=(x*Math.cos(yaw)+z*Math.sin(yaw))*dt*speed,dz=(-x*Math.sin(yaw)+z*Math.cos(yaw))*dt*speed;
 const pos=avatar.position,oldX=pos.x,oldZ=pos.z;if(allowed(pos.x+dx,pos.z))pos.x+=dx;if(allowed(pos.x,pos.z+dz))pos.z+=dz;
 if(started&&!modalOpen()&&!document.hidden&&defense.state.hp>0)defense.loot.collectCoins(pos);
 if(dx||dz){angle=Math.atan2(dx,dz);phase+=dt*speed*1.7}
 if(now<waveUntil)angle=yaw;
 body.rotation.y+=Math.atan2(Math.sin(angle-body.rotation.y),Math.cos(angle-body.rotation.y))*Math.min(1,dt*12);
 if(attackHeld)fireHero();
 attackButton.classList.toggle('firing',now<heroFireUntil);
 koriyo.animate(reduced?0:now/1000,!!(dx||dz),phase,now<waveUntil,now<heroFireUntil);
 if(now>bubbleUntil)$('bubble').classList.add('dismissed');
 const sy=Math.sin(yaw),cy=Math.cos(yaw);let range=distance*Math.cos(pitch);
 // Pull the camera forward when a facade would obscure the explorer.
 for(let t=.8;t<range;t+=.45){if(world.cameraBlocks.some(b=>Math.abs(pos.x+sy*t-b.x)<b.w+.3&&Math.abs(pos.z+cy*t-b.z)<b.d+.3&&1.4+Math.tan(pitch)*t<b.h)){range=Math.max(.7,t-.5);break}}
 camPos.set(pos.x+sy*range,1.4+distance*Math.sin(pitch),pos.z+cy*range);camera.position.lerp(camPos,Math.min(1,dt*9));target.set(pos.x,1.35,pos.z);camera.lookAt(target);world.visibility.update(camera.position,target,dt);
 const closest=destinations.reduce((a,b)=>Math.hypot(a.x-pos.x,a.z-pos.z)<Math.hypot(b.x-pos.x,b.z-pos.z)?a:b);
 const next=Math.hypot(closest.x-pos.x,closest.z-pos.z)<3.25?closest:null;
 near=next;$('action').hidden=!started||!near;if(near)$('action').textContent=near.kind==='bank'?(mobile?.isCompact()?'은행 들어가기':'은행 들어가기 · E'):(near.kind==='shop'?'상점 들어가기':near.label+(near.kind==='mission'?' 미션 입장':' 둘러보기'));
 entrancePrompt.update(pos,near,started&&!modalOpen()&&!document.hidden&&defense.state.hp>0);
 const destination=selected||closest,metres=Math.round(Math.hypot(destination.x-pos.x,destination.z-pos.z));
 const guide=(selected?'목적지 · ':'가까운 곳 · ')+destination.label;if($('guide').textContent!==guide)$('guide').textContent=guide;
 $('distance').textContent=metres<4?(destination.kind==='bank'?'초록색 은행 문 앞이에요. E키나 입장 버튼을 눌러보세요.':destination.kind==='mission'?'문 앞에 도착했어요. 미션에 입장해 보세요.':'도착했어요. 주변 풍경을 둘러보세요.'):activeCharacter.name+'의 발걸음으로 약 '+metres+'m 남았어요.';
 doorMarker.visible=!!(selected||near);if(selected||near){doorMarker.position.x=(selected||near).x;doorMarker.position.z=(selected||near).z;doorMarker.scale.setScalar(reduced?1:1+Math.sin(now*.004)*.08)}
 if(now-mapTime>100){drawMap(pos);mapTime=now}
 world.animate(now/1000,reduced);
 bandits.tick(dt,pos,started&&!modalOpen()&&!document.hidden&&defense.state.hp>0,reduced);
 heroHealth.tick(dt,started&&!modalOpen()&&!document.hidden&&defense.state.hp>0,pos,defense.enemies,defense.state.time%180>=165,running&&Math.hypot(pos.x-oldX,pos.z-oldZ)>.0001);
 $('region').textContent=world.region(pos.x,pos.z);$('compass-needle').style.transform='rotate('+(-yaw)+'rad)';

 $('touch-actions').hidden=!started||modalOpen()||defense.state.hp<=0;
 renderer.render(scene,camera);requestAnimationFrame(frame)}
configureCombatAudio(storage,$('combat-sound'));
mobile=createMobileUI({onMap:()=>$('mapbtn').onclick(),onMenuOpen:()=>{clearInput();viewControls.release()}});
frame(performance.now());heroesReady.finally(()=>{$('loading').hidden=true});
