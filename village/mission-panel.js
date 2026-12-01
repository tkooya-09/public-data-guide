import {createMission,MISSION_INFO} from './games/missions.js?v=62';
import {createWallet} from './wallet.js?v=19';

export function createMissionPanel({storage,wallet=createWallet(storage),getProgress,onComplete,onOpen,onClose}){
 const $=id=>document.getElementById(id),panel=$('mission-menu'),canvas=$('mission-canvas'),ctx=canvas.getContext('2d');
 const KM={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',a:'left',s:'down',d:'right',' ':'space',e:'e'};
 const rewardKey='hwaseong:village:mission-clear-counts:v1';
 const counts=Object.fromEntries(MISSION_INFO.map((m,i)=>[m.key,getProgress()[i]?1:0]));
 try{const saved=JSON.parse(storage.getItem(rewardKey));for(const m of MISSION_INFO)if(Number.isSafeInteger(saved?.[m.key])&&saved[m.key]>=0)counts[m.key]=saved[m.key]}catch{}
 // The shared wallet uses whole ten-thousand-won units; smaller fractions are dropped.
 const nextReward=key=>Math.floor(2000/2**Math.min(20,counts[key]||0));
 let game=null,current=null,portrait='',finished=false,lastTime=0;
 function saveMoney(value){wallet.setMoney(value);$('mission-wallet').textContent='모은 지원금 '+wallet.money.toLocaleString('ko-KR')+'만원'}
 function isolate(on){for(const el of document.body.children)if(!['mission-menu','loading'].includes(el.id)&&el.tagName!=='SCRIPT')el.inert=on}
 function release(){game?.release()}
 function close(){if(panel.hidden)return;release();game?.dispose();game=null;panel.hidden=true;isolate(false);onClose?.(current,finished)}
 function open(key,image){
  const info=MISSION_INFO.find(m=>m.key===key);if(!info)return false;
  game?.dispose();current=info;portrait=image;finished=false;lastTime=performance.now();
  const hero=new Image();hero.src=image;
  game=createMission(key,{context:ctx,heroImage:hero,initialMoney:wallet.money,companions:wallet.companions,onMoney:saveMoney});
  $('mission-title').textContent=info.name;$('mission-hint').textContent=info.hint+' · 이번 완료 보상 '+nextReward(key).toLocaleString('ko-KR')+'만원';
  $('mission-wallet').textContent='모은 지원금 '+wallet.money.toLocaleString('ko-KR')+'만원';
  $('mission-result').hidden=true;$('mission-sound').textContent='소리 켜짐';$('mission-sound').setAttribute('aria-pressed','true');
  panel.hidden=false;isolate(true);onOpen?.();canvas.focus();return true;
 }
 function finish(){
  if(finished)return;finished=true;release();
  const index=MISSION_INFO.findIndex(m=>m.key===current.key),progress=Array.from({length:11},(_,i)=>getProgress()[i]?1:0);
  progress[index]=1;const reward=nextReward(current.key);counts[current.key]=Math.min(100000,(counts[current.key]||0)+1);saveMoney(game.money+reward);
  try{storage.setItem('bigdata:welfare-quest:v3b1',JSON.stringify(progress));storage.setItem(rewardKey,JSON.stringify(counts))}catch{}
  onComplete?.(progress,current);
  $('mission-result-title').textContent='미션 성공!';$('mission-reward').textContent=reward.toLocaleString('ko-KR')+'만원 획득 · 다음 보상 '+nextReward(current.key).toLocaleString('ko-KR')+'만원 · '+progress.filter(Boolean).length+' / 11 완료';
  $('mission-result').hidden=false;$('mission-return').focus();
 }
 function tick(now){
  if(!game||panel.hidden)return;
  const dt=Math.min(.05,Math.max(0,(now-lastTime)/1000));lastTime=now;
  if(document.hidden){release();return}
  if(!finished){game.update(dt,now/1000);if(game.done)finish()}
  const bounds=canvas.getBoundingClientRect(),w=Math.max(1,Math.round(bounds.width)),h=Math.max(1,Math.round(bounds.height)),ratio=Math.min(devicePixelRatio||1,2);
  if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)}
  ctx.setTransform(ratio,0,0,ratio,0,0);ctx.fillStyle='#e8f0dc';ctx.fillRect(0,0,w,h);
  const scale=Math.min(w/320,h/451);ctx.translate((w-320*scale)/2,(h-451*scale)/2);ctx.scale(scale,scale);game.draw(now/1000);
 }
 function keyDown(e){
  if(panel.hidden)return;
  if(e.key==='Escape'){e.preventDefault();close();return}
  if(e.key==='Tab'){
   const els=[canvas,...panel.querySelectorAll('button')].filter(el=>!el.disabled&&!el.hidden&&!el.closest('[hidden]'));
   if(e.shiftKey&&document.activeElement===els[0]){e.preventDefault();els.at(-1)?.focus()}
   else if(!e.shiftKey&&document.activeElement===els.at(-1)){e.preventDefault();els[0]?.focus()}return;
  }
  if(['BUTTON','A'].includes(document.activeElement?.tagName)&&[' ','Enter'].includes(e.key))return;
  const k=KM[e.key]||KM[e.key.toLowerCase()];if(k){e.preventDefault();if(!finished&&!e.repeat)game?.keyDown(k)}
 }
 function keyUp(e){const k=KM[e.key]||KM[e.key.toLowerCase()];if(k)game?.keyUp(k)}
 $('mission-close').onclick=close;$('mission-return').onclick=close;
 $('mission-retry').onclick=()=>open(current.key,portrait);
 $('mission-sound').onclick=()=>{const on=game?.toggleMusic();$('mission-sound').textContent=on?'소리 켜짐':'소리 꺼짐';$('mission-sound').setAttribute('aria-pressed',String(!!on))};
 canvas.onpointerdown=()=>{canvas.focus();if(!finished)game?.tap()};
 for(const button of panel.querySelectorAll('[data-game-key]')){
  const k=button.dataset.gameKey;
  button.onpointerdown=e=>{e.preventDefault();button.setPointerCapture(e.pointerId);if(!finished)game?.keyDown(k)};
  button.onpointerup=button.onpointercancel=button.onlostpointercapture=()=>game?.keyUp(k);
  button.onclick=e=>{if(e.detail===0&&!finished){game?.keyDown(k);setTimeout(()=>game?.keyUp(k),140)}};
 }
 return {open,close,tick,keyDown,keyUp,release,isOpen:()=>!panel.hidden};
}
