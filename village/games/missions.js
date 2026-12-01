// The eleven original mini-games, isolated from the 2D village and its navigation.
export const MISSION_INFO=[
 {key:'birth',name:'무궁화꽃이 피었습니다',hint:'방향키로 서류를 모아요. 술래가 돌아보면 멈춰요.'},
 {key:'school',name:'달고나 별 따라가기',hint:'방향키로 별 모양 길을 따라가며 아이템을 모아요.'},
 {key:'youth',name:'복지혜택 달리기',hint:'방향키로 달리고 Space로 장애물을 뛰어넘어요.'},
 {key:'marry',name:'저축 동전 모으기',hint:'방향키로 움직이며 동전을 모으고 방해꾼을 피해요.'},
 {key:'home',name:'부동산 계약',hint:'방향키로 움직이며 계약에 필요한 서류를 모아요.'},
 {key:'old',name:'복지 배지 찾기',hint:'방향키로 움직여 숨어 있는 복지 배지를 찾아요.'},
 {key:'kimchi',name:'김장김치 담기',hint:'방향키로 재료를 모아 김치를 완성해요. E로 상호작용해요.'},
 {key:'trash',name:'동탄 분리수거',hint:'E로 쓰레기를 줍고 알맞은 분리수거함에 넣어요.'},
 {key:'plant',name:'여울공원 미로 정원',hint:'방향키로 미로를 걷고 구덩이 앞에서 E로 나무를 심어요.'},
 {key:'sea',name:'제부도 조개잡이',hint:'상어를 피해 조개와 게를 모두 모아요.'},
 {key:'trash2',name:'동탄호수공원 쓰레기 줍기',hint:'30초 안에 E로 쓰레기 8개를 주워 수거함에 모아요.'}
];
export function createMission(key,{context,heroImage,initialMoney=2000,companions=0,onMoney=()=>{}}){
 const ctx=context,CW=320,CH=451,HERO=heroImage;
 const keys={up:0,down:0,left:0,right:0,space:0,e:0};
 let money=initialMoney,lastDt=0;
 function saveExtra(){onMoney(money)}
// ===== 유틸 =====
const clamp=(v,a,b)=>v<a?a:(v>b?b:v);
const dist=(ax,ay,bx,by)=>Math.hypot(ax-bx,ay-by);
function pSeg(px,py,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,l2=dx*dx+dy*dy;let t=l2?((px-ax)*dx+(py-ay)*dy)/l2:0;t=clamp(t,0,1);return Math.hypot(px-(ax+t*dx),py-(ay+t*dy));}
function rrect(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
function F(px,size,w){ctx.font=(w||700)+' '+(size||px)+"px 'Malgun Gothic','Noto Sans CJK KR','맑은 고딕','Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif";}
function hx(c){c=(''+c).replace('#','');if(c.length===3)c=c[0]+c[0]+c[1]+c[1]+c[2]+c[2];return [parseInt(c.slice(0,2),16),parseInt(c.slice(2,4),16),parseInt(c.slice(4,6),16)];}
function mix(a,b,f){const A=hx(a),B=hx(b);return 'rgb('+Math.round(A[0]+(B[0]-A[0])*f)+','+Math.round(A[1]+(B[1]-A[1])*f)+','+Math.round(A[2]+(B[2]-A[2])*f)+')';}

// ===== 공통 그리기(미션·허브 공용) =====
function drawHero(x,y,h,face,walk,t){
  const ratio=(HERO.width&&HERO.height)?HERO.width/HERO.height:0.76, w=h*ratio;
  ctx.save();
  ctx.fillStyle='rgba(0,0,0,.14)'; ctx.beginPath(); ctx.ellipse(x+w*0.06,y+h/2-1,w*0.40,h*0.075,0,0,7); ctx.fill();
  ctx.fillStyle='rgba(0,0,0,.24)'; ctx.beginPath(); ctx.ellipse(x+w*0.03,y+h/2-1,w*0.28,h*0.05,0,0,7); ctx.fill();
  ctx.restore();
  const bob=walk?Math.sin(t*18)*2.5:0;
  ctx.save(); ctx.translate(x,y+bob); if(face<0)ctx.scale(-1,1);
  if(HERO.complete&&HERO.width) ctx.drawImage(HERO,-w/2,-h/2,w,h);
  else {ctx.fillStyle='#f3c33b';ctx.beginPath();ctx.arc(0,0,h*0.3,0,7);ctx.fill();}
  ctx.restore();
}
function icon(em,x,y,size){F(size||20);ctx.fillText(em,x,y);}
function topBar(title,obj,right){
  const g=ctx.createLinearGradient(0,0,0,46);
  g.addColorStop(0,'#1a5b96'); g.addColorStop(1,'#0c3358');
  ctx.fillStyle=g; ctx.fillRect(0,0,CW,46);
  ctx.fillStyle='rgba(255,255,255,.12)'; ctx.fillRect(0,0,CW,3);
  ctx.fillStyle='#ffd45e'; ctx.fillRect(0,46,CW,2);
  ctx.fillStyle='#fff'; ctx.textAlign='left'; F(15);
  ctx.fillText(title.replace(/\s*\(.*/,''),12,16,right?CW-120:CW-24);
  ctx.fillStyle='#ffe9b0'; F(11,11,800); ctx.fillText(obj,12,33,CW-24);
  if(right){ ctx.textAlign='center'; F(13,13,800);
    const w=Math.min(104,ctx.measureText(right).width+18);
    ctx.fillStyle='rgba(255,255,255,.16)'; rrect(CW-12-w,11,w,24,12); ctx.fill();
    ctx.fillStyle='#fff'; ctx.fillText(right,CW-12-w/2,23,w-14); }
  ctx.textAlign='center';
}
function bottomHint(s){
  F(10,10,700); const w=ctx.measureText(s).width+26;
  ctx.fillStyle='rgba(8,22,34,.5)'; rrect(CW/2-w/2,CH-27,w,19,9); ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,.18)'; ctx.lineWidth=1; rrect(CW/2-w/2,CH-27,w,19,9); ctx.stroke();
  ctx.fillStyle='#fff'; ctx.fillText(s,CW/2,CH-17);
}
let flash={msg:'',t:0,col:'#c0392b'};
function setFlash(m,col){flash={msg:m,t:1.3,col:col||'#c0392b'};
  if(col&&col.indexOf('2b8a3e')>=0) sfx('get');
  else if(!col||col.indexOf('c0392b')>=0) sfx('fail');}
function drawFlash(dt){ if(flash.t>0){flash.t-=dt;
  const ap=Math.min(1,flash.t*2.4), pop=1+Math.max(0,(flash.t-1.05))*1.6;
  F(15); const w=Math.max(150,ctx.measureText(flash.msg).width+34);
  ctx.save(); ctx.globalAlpha=ap; ctx.translate(CW/2,CH/2); ctx.scale(pop,pop);
  ctx.fillStyle='rgba(0,0,0,.22)'; rrect(-w/2,-17+3,w,34,12); ctx.fill();
  ctx.fillStyle=flash.col; rrect(-w/2,-17,w,34,12); ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,.55)'; ctx.lineWidth=1.6; rrect(-w/2,-17,w,34,12); ctx.stroke();
  ctx.fillStyle='#fff'; F(15); ctx.fillText(flash.msg,0,0); ctx.restore();}}

// ===== 오디오 엔진 v2 (레이어드 신스 BGM + 효과음, 오프라인) =====
let actx=null, masterGain=null, musicGain=null, musicOn=true, musicTimer=null, musicMode='town', stepIdx=0, nextNoteT=0, noiseBuf=null;
function ensureAudio(){
  if(actx){ if(actx.state==='suspended'&&actx.resume)actx.resume(); return; }
  const AC=window.AudioContext||window.webkitAudioContext; if(!AC)return;
  try{ actx=new AC(); }catch(e){ actx=null; return; }
  masterGain=actx.createGain(); masterGain.gain.value=musicOn?0.85:0.0; masterGain.connect(actx.destination);
  musicGain=actx.createGain(); musicGain.gain.value=0.34; musicGain.connect(masterGain);   // 음악 버스(효과음과 분리)
  try{ const sr=(actx.sampleRate||44100), n=Math.floor(sr*0.4); noiseBuf=actx.createBuffer(1,n,sr); const d=noiseBuf.getChannelData(0); for(let i=0;i<n;i++) d[i]=Math.random()*2-1; }catch(e){ noiseBuf=null; }
  nextNoteT=actx.currentTime+0.16;
  if(typeof setInterval==='function') musicTimer=setInterval(scheduler,55);
}
// 효과음용 단순 톤(마스터 직결)
function tone(freq,start,dur,type,vol){ if(!actx||!masterGain)return;
  const o=actx.createOscillator(),g=actx.createGain();
  o.type=type||'triangle'; o.frequency.value=freq;
  g.gain.setValueAtTime(0.0001,start); g.gain.linearRampToValueAtTime(vol,start+0.02);
  g.gain.exponentialRampToValueAtTime(0.0001,start+dur);
  o.connect(g); g.connect(masterGain); o.start(start); o.stop(start+dur+0.05); }
// 음악 보이스: ADSR + 옵션(디튠/로우패스/비브라토) → 음악 버스
function vce(freq,start,dur,o){ if(!actx||!musicGain)return; o=o||{};
  const vol=o.vol==null?0.1:o.vol, atk=o.atk==null?0.012:o.atk, rel=o.rel==null?0.09:o.rel;
  const g=actx.createGain(); g.gain.setValueAtTime(0.0001,start);
  g.gain.linearRampToValueAtTime(vol,start+atk);
  g.gain.setValueAtTime(vol,Math.max(start+atk+0.001,start+dur-rel));
  g.gain.exponentialRampToValueAtTime(0.0001,start+dur);
  let out=g;
  if(o.cut){ try{ const f=actx.createBiquadFilter(); f.type='lowpass'; f.frequency.value=o.cut; if(f.Q)f.Q.value=o.q||0.8; g.connect(f); out=f; }catch(e){} }
  out.connect(musicGain);
  const mk=(det)=>{ const osc=actx.createOscillator(); osc.type=o.type||'triangle'; osc.frequency.value=freq; if(det&&osc.detune)osc.detune.value=det;
    if(o.vib){ try{ const lfo=actx.createOscillator(), lg=actx.createGain(); lfo.frequency.value=o.vib; lg.gain.value=o.vibd||4; lfo.connect(lg); lg.connect(osc.frequency); lfo.start(start); lfo.stop(start+dur+0.05);}catch(e){} }
    osc.connect(g); osc.start(start); osc.stop(start+dur+0.06); };
  mk(0); if(o.detune) mk(o.detune); }
function noiz(start,dur,vol,cut,hp){ if(!actx||!musicGain||!noiseBuf)return;
  const s=actx.createBufferSource(); s.buffer=noiseBuf;
  const g=actx.createGain(); g.gain.setValueAtTime(vol,start); g.gain.exponentialRampToValueAtTime(0.0001,start+dur);
  let node=s;
  try{ const f=actx.createBiquadFilter(); f.type=hp?'highpass':'lowpass'; f.frequency.value=cut||(hp?6500:3800); node.connect(f); node=f; }catch(e){}
  node.connect(g); g.connect(musicGain); s.start(start); s.stop(start+dur+0.03); }
function kik(start,vol){ if(!actx||!musicGain)return;
  const o=actx.createOscillator(),g=actx.createGain(); o.type='sine';
  o.frequency.setValueAtTime(125,start); o.frequency.exponentialRampToValueAtTime(46,start+0.11);
  g.gain.setValueAtTime(vol||0.16,start); g.gain.exponentialRampToValueAtTime(0.0001,start+0.17);
  o.connect(g); g.connect(musicGain); o.start(start); o.stop(start+0.2); }
function setMusic(m){ m=(m==='mission')?'mission':'town'; if(m!==musicMode){ musicMode=m; stepIdx=0; } }
// 🎵 마을 테마: C–G–Am–F 진행 (패드·베이스·아르페지오·노래·드럼)
const T_BASE=261.63, T_STEP=0.235;
const T_PROG=[{b:0,c:[0,4,7]},{b:-5,c:[2,7,11]},{b:-3,c:[0,4,9]},{b:-7,c:[0,5,9]}];
const T_MEL=[12,null,11,12, 16,14,12,null, 11,null,9,11, 12,null,null,null,  9,null,12,14, 16,null,14,12, 11,9,7,9, 11,null,7,null];
// 🎵 미션 테마: A 단조 긴장(드라이브 베이스·아르페지오·드럼·틱·드론)
const M_BASE=220.0, M_STEP=0.142;
const M_PROG=[{b:0,c:[0,3,7]},{b:0,c:[0,3,7]},{b:5,c:[0,5,8]},{b:7,c:[-1,4,7]}];
const M_BASSPAT=[0,0,12,0, 7,0,12,7];
const M_ARP=[0,3,7,12, 7,11,7,3];
function scheduler(){ if(!actx||!musicGain)return; const ahead=actx.currentTime+0.16;
  while(nextNoteT<ahead){ const t=nextNoteT, i=stepIdx, bar=Math.floor(i/8)%4, sub=i%8;
    if(musicMode==='mission'){ const ch=M_PROG[bar];
      const bo=M_BASSPAT[sub]; vce(M_BASE/2*Math.pow(2,(ch.b+bo)/12), t, M_STEP*1.02, {type:'sawtooth',vol:0.12,atk:0.004,rel:0.04,cut:1000});
      const ao=M_ARP[i%M_ARP.length]; vce(M_BASE*Math.pow(2,(ch.b+ao+12)/12), t, M_STEP*0.6, {type:'square',vol:0.05,atk:0.003,rel:0.04,cut:2600});
      if(sub===0) vce(M_BASE/2*Math.pow(2,ch.b/12), t, M_STEP*8, {type:'triangle',vol:0.05,atk:0.12,rel:0.7,cut:520,detune:8});
      if(sub%2===0) kik(t,0.17);
      noiz(t,0.024,0.022,9000,true);
      if(sub===4) noiz(t,0.14,0.07,3400,false);
      if(sub%2===1) tone(2350,t,0.016,'square',0.03);
      nextNoteT+=M_STEP;
    } else { const ch=T_PROG[bar];
      if(sub%2===0) vce(T_BASE/2*Math.pow(2,ch.b/12), t, T_STEP*1.9, {type:'sine',vol:0.13,atk:0.012,rel:0.12});
      if(sub===0) ch.c.forEach(c=> vce(T_BASE*Math.pow(2,c/12), t, T_STEP*7.4, {type:'sawtooth',vol:0.03,atk:0.1,rel:0.5,cut:1500,detune:7}));
      { const ci=ch.c[i%ch.c.length]; vce(T_BASE*Math.pow(2,(ci+12)/12), t, T_STEP*0.78, {type:'sine',vol:0.045,atk:0.005,rel:0.06}); }
      const m=T_MEL[i%T_MEL.length]; if(m!=null) vce(T_BASE*Math.pow(2,m/12), t, T_STEP*1.5, {type:'triangle',vol:0.12,atk:0.014,rel:0.13,vib:5.5,vibd:3.5,cut:2800});
      if(sub===0||sub===4) kik(t,0.13);
      if(sub===2||sub===6) noiz(t,0.11,0.045,3200,false);
      noiz(t,0.026,0.015,9500,true);
      nextNoteT+=T_STEP;
    }
    stepIdx=(i+1)%32; } }
function sfx(kind){ if(!actx||!masterGain||!musicOn)return; const n=actx.currentTime;
  if(kind==='get'){tone(880,n,0.12,'square',0.16);tone(1175,n+0.06,0.1,'square',0.12);}
  else if(kind==='fail'){tone(180,n,0.22,'sawtooth',0.14);}
  else if(kind==='enter'){tone(523,n,0.1,'square',0.16);tone(784,n+0.1,0.14,'square',0.16);}
  else if(kind==='win'){[523,659,784,1046,784,1046].forEach((f,i)=>tone(f,n+i*0.11,0.18,'triangle',0.18));}
}
function speak(txt){ try{ if(!musicOn)return; const ss=window.speechSynthesis;
  if(!ss||typeof SpeechSynthesisUtterance==='undefined')return;
  const u=new SpeechSynthesisUtterance(txt); u.lang='ko-KR'; u.rate=1.06; u.pitch=1.15; u.volume=1.0;
  ss.cancel(); ss.speak(u); }catch(e){} }
function toggleMusic(){ musicOn=!musicOn;
  if(masterGain&&actx) masterGain.gain.setTargetAtTime(musicOn?0.85:0.0,actx.currentTime,0.05);
  if(musicOn) ensureAudio(); return musicOn; };

// ===== 부양가족(자녀) 동반 =====
let partyN=companions;  // 동반 자녀 수 0~3 (혜택↑ 난이도↑)
function drawParty(x,y,t){ if(!partyN)return;
  const r=(HERO.width&&HERO.height)?HERO.width/HERO.height:0.76;
  for(let i=0;i<partyN;i++){ const cx=x-(i+1)*9-8, cy=y+8+Math.sin(t*6+i*1.3)*2, h=30, w=h*r;
    ctx.save(); ctx.globalAlpha=.26; ctx.fillStyle='#000'; ctx.beginPath(); ctx.ellipse(cx,cy+h/2-1,w*0.3,h*0.05,0,0,7); ctx.fill(); ctx.restore();
    ctx.save(); ctx.translate(cx,cy);
    if(HERO.complete&&HERO.width) ctx.drawImage(HERO,-w/2,-h/2,w,h);
    else { ctx.fillStyle='#f6d34d'; ctx.beginPath(); ctx.arc(0,0,h*0.3,0,7); ctx.fill(); }
    ctx.restore(); }
}
// 미션 공통 플레이 영역
const AREA={x:14,y:54,w:CW-28,h:CH-54-34};
function moveTD(p,dt,sp){
  let vx=(keys.right?1:0)-(keys.left?1:0), vy=(keys.down?1:0)-(keys.up?1:0);
  const mv=!!(vx||vy); if(vx&&vy){vx*=0.7071;vy*=0.7071;}
  sp*=(1-partyN*0.07);
  p.x+=vx*sp*dt; p.y+=vy*sp*dt;
  p.x=clamp(p.x,AREA.x+12,AREA.x+AREA.w-12);
  p.y=clamp(p.y,AREA.y+16,AREA.y+AREA.h-12);
  if(vx>0)p.face=1; else if(vx<0)p.face=-1;
  return {mv,vx,vy};
}
function fieldBg(c1,c2){
  const x=AREA.x,y=AREA.y,w=AREA.w,h=AREA.h,r=14;
  // 본 배경(라운드 + 3스톱 깊이감)
  const g=ctx.createLinearGradient(0,y,0,y+h);
  g.addColorStop(0,c1); g.addColorStop(0.5,mix(c1,c2,0.45)); g.addColorStop(1,c2);
  rrect(x,y,w,h,r); ctx.fillStyle=g; ctx.fill();
  // 상단 광택
  const lg=ctx.createLinearGradient(0,y,0,y+h*0.42);
  lg.addColorStop(0,'rgba(255,255,255,.22)'); lg.addColorStop(1,'rgba(255,255,255,0)');
  rrect(x,y,w,h*0.42,r); ctx.fillStyle=lg; ctx.fill();
  // 하단 음영
  const sg=ctx.createLinearGradient(0,y+h*0.62,0,y+h);
  sg.addColorStop(0,'rgba(0,0,0,0)'); sg.addColorStop(1,'rgba(0,0,0,.16)');
  rrect(x,y+h*0.55,w,h*0.45,r); ctx.fillStyle=sg; ctx.fill();
  // 무대 프레임(이중 테두리)
  ctx.lineWidth=2.5; ctx.strokeStyle='rgba(255,255,255,.5)'; rrect(x+1.5,y+1.5,w-3,h-3,r-1); ctx.stroke();
  ctx.lineWidth=1.4; ctx.strokeStyle='rgba(13,40,60,.3)'; rrect(x,y,w,h,r); ctx.stroke();
}

// =====================================================================
// 미션 1. 출생 — 무궁화꽃이 피었습니다
// =====================================================================
function drawDoll(x,y,looking,phase,t){
  ctx.fillStyle='rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(x,y+26,20,6,0,0,7); ctx.fill();
  ctx.fillStyle='#e88f3c'; ctx.beginPath(); ctx.moveTo(x-16,y+24); ctx.lineTo(x+16,y+24); ctx.lineTo(x+9,y+2); ctx.lineTo(x-9,y+2); ctx.closePath(); ctx.fill();
  ctx.strokeStyle='#f1c27d'; ctx.lineWidth=4; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(x-9,y+8); ctx.lineTo(x-16,y+16); ctx.moveTo(x+9,y+8); ctx.lineTo(x+16,y+16); ctx.stroke();
  const turning=(phase==='TURN');
  ctx.save(); ctx.translate(x,y-8); if(turning)ctx.scale(0.55,1);
  ctx.fillStyle='#f3c98b'; ctx.beginPath(); ctx.arc(0,0,13,0,7); ctx.fill();
  if(looking && !turning){
    ctx.fillStyle='#6b3f2a'; ctx.beginPath(); ctx.arc(0,-3,13,Math.PI,0); ctx.fill();
    ctx.fillStyle='#c0392b'; ctx.beginPath(); ctx.arc(-5,2,2.6,0,7); ctx.fill(); ctx.beginPath(); ctx.arc(5,2,2.6,0,7); ctx.fill();
    ctx.strokeStyle='#9a2b2b'; ctx.lineWidth=1.6; ctx.beginPath(); ctx.arc(0,7,3,0,Math.PI); ctx.stroke();
    ctx.fillStyle='#6b3f2a'; ctx.beginPath(); ctx.arc(-13,1,5,0,7); ctx.fill(); ctx.beginPath(); ctx.arc(13,1,5,0,7); ctx.fill();
  } else {
    ctx.fillStyle='#6b3f2a'; ctx.beginPath(); ctx.arc(0,0,13,0,7); ctx.fill();
    ctx.fillStyle='#5a3522'; ctx.beginPath(); ctx.arc(-13,2,5,0,7); ctx.fill(); ctx.beginPath(); ctx.arc(13,2,5,0,7); ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle='#0d3a66'; F(9,9,800); ctx.fillText(looking?'술래 👀 (멈춰!)':'행정복지센터',x,y+36);
}
function drawDocItem(d,t){
  const pulse=0.5+0.5*Math.sin(t*4);
  ctx.save(); ctx.globalAlpha=0.45*pulse+0.15; ctx.fillStyle='#ffd45e';
  ctx.beginPath(); ctx.arc(d.x,d.y,20,0,7); ctx.fill(); ctx.restore();
  ctx.fillStyle='#fff'; ctx.strokeStyle='#0d3a66'; ctx.lineWidth=2;
  rrect(d.x-12,d.y-15,24,30,3); ctx.fill(); rrect(d.x-12,d.y-15,24,30,3); ctx.stroke();
  ctx.fillStyle='#e0a93c'; rrect(d.x-12,d.y-15,24,7,3); ctx.fill();
  ctx.strokeStyle='#9bb0c4'; ctx.lineWidth=1.4;
  for(let i=0;i<4;i++){ ctx.beginPath(); ctx.moveTo(d.x-7,d.y-3+i*5); ctx.lineTo(d.x+7,d.y-3+i*5); ctx.stroke(); }
  ctx.fillStyle='#0d3a66'; ctx.strokeStyle='#fff'; ctx.lineWidth=3; F(9,9,800);
  ctx.strokeText(d.t,d.x,d.y+26); ctx.fillText(d.t,d.x,d.y+26);
}
function makeBirth(){
  const start={x:AREA.x+AREA.w/2,y:AREA.y+AREA.h-22};
  const p={x:start.x,y:start.y,face:1};
  const doll={x:AREA.x+AREA.w/2, y:AREA.y+48};
  const goal={x:doll.x, y:AREA.y+56, r:26};
  // 잘 보이는 문서 3종(상·중단 배치 — 하단 버튼에 안 가림)
  const items=[
    {x:AREA.x+52,          y:AREA.y+150, t:'출생신고서',     got:false},
    {x:AREA.x+AREA.w-52,   y:AREA.y+175, t:'양육수당 신청서', got:false},
    {x:AREA.x+AREA.w/2,    y:AREA.y+245, t:'첫만남이용권',   got:false},
  ];
  // 장애물(문서·골·시작 위치는 피해서 배치)
  const obs=[]; const ems=['🚧','🪨','🌳','🛞'];
  const avoid=items.concat([{x:goal.x,y:goal.y},{x:start.x,y:start.y}]);
  let tries=0;
  while(obs.length < 7+partyN*2 && tries<400){ tries++;
    const x=AREA.x+40+Math.random()*(AREA.w-80), y=AREA.y+120+Math.random()*(AREA.h-210);
    let ok=true;
    for(const a of avoid){ if(dist(x,y,a.x,a.y)<42){ok=false;break;} }
    for(const o of obs){ if(dist(x,y,o.x,o.y)<36){ok=false;break;} }
    if(ok) obs.push({x,y,r:15,em:ems[obs.length%ems.length]});
  }
  let phase='CHANT', pt=2.0, said=false, started=false;
  const frozen=()=> phase!=='CHANT';
  return {done:false,
    onKey(k){ if(k==='space'||k==='e') started=true; },
    update(dt,t){
      if(!started){ if(keys.up||keys.down||keys.left||keys.right||keys.space){started=true;} else return; }
      if(phase==='CHANT' && !said){ said=true; speak('무궁화 꽃이 피었습니다'); }
      pt-=dt;
      if(pt<=0){
        if(phase==='CHANT'){ phase='TURN'; pt=0.35; }
        else if(phase==='TURN'){ phase='LOOK'; pt=1.0+partyN*0.4+Math.random()*0.5; }
        else { phase='CHANT'; pt=Math.max(1.1,2.2-partyN*0.18)+Math.random()*0.6; said=false; }
      }
      const r=moveTD(p,dt,72); p.walk=r.mv;
      obs.forEach(o=>{ const dx=p.x-o.x,dy=p.y-o.y,d=Math.hypot(dx,dy),R=o.r+10;
        if(d<R&&d>0.01){ p.x=o.x+dx/d*R; p.y=o.y+dy/d*R; } });
      if(frozen() && r.mv){ p.x=start.x; p.y=start.y; p.walk=false; setFlash('들켰다! 처음으로','#c0392b'); }
      items.forEach(it=>{ if(!it.got&&dist(p.x,p.y,it.x,it.y)<18){it.got=true; setFlash('서류 획득: '+it.t,'#2b8a3e');} });
      if(items.every(it=>it.got)&&dist(p.x,p.y,goal.x,goal.y)<goal.r-2) this.done=true;
    },
    draw(t){
      fieldBg('#bfe08c','#8fc167');
      const look=frozen();
      ctx.fillStyle='rgba(13,58,102,.16)'; ctx.beginPath();ctx.arc(goal.x,goal.y,goal.r,0,7);ctx.fill();
      obs.forEach(o=>{ icon(o.em,o.x,o.y,o.r+8); });
      items.forEach(it=>{ if(!it.got)drawDocItem(it,t); });
      drawDoll(doll.x,doll.y,look,phase,t);
      ctx.fillStyle=look?'#c0392b':'#2b8a3e'; rrect(CW/2-86,AREA.y+4,172,22,11); ctx.fill();
      ctx.fillStyle='#fff'; F(11,11,800);
      ctx.fillText(look?'🔴 술래가 돌아봤다 · 멈춰!':'🟢 무궁화 꽃이 피었습니다 🎶',CW/2,AREA.y+15);
      drawParty(p.x,p.y,t); drawHero(p.x,p.y,42,p.face,p.walk,t);
      const c=items.filter(it=>it.got).length;
      // 시작 설명(인트로)
      if(!started){
        ctx.fillStyle='rgba(8,18,28,.72)'; ctx.fillRect(0,0,CW,CH);
        const cx=CW/2; let y=CH*0.3;
        ctx.fillStyle='#ffe066'; F(18,18,800); ctx.fillText('무궁화꽃이 피었습니다',cx,y); y+=30;
        ctx.fillStyle='#fff'; F(13,13,700);
        ctx.fillText('🟢 노래할 땐 이동',cx,y); y+=22;
        ctx.fillText('🔴 술래가 돌아보면 멈춰! (들키면 처음으로)',cx,y); y+=26;
        ctx.fillStyle='#ffd45e'; F(13,13,800);
        ctx.fillText('📄 출생 서류 3개를 모아',cx,y); y+=22;
        ctx.fillText('술래(행정복지센터)에 도착하면 성공!',cx,y); y+=30;
        ctx.fillStyle='#fff'; F(13,13,800);
        if(Math.floor(t*1.5)%2) ctx.fillText('▶ 방향키 또는 화면 탭으로 시작',cx,y);
      }
      topBar('1단계 · 출생 (무궁화꽃이 피었습니다)','술래가 돌아보면 멈춰! 서류 3개 모아 센터로','서류 '+c+'/3');
      bottomHint('초록불 이동 · 빨간불 멈추기 · 서류 모으기 · [Esc]');
    }};
}

// =====================================================================
// 미션 2. 학교 — 달고나 별 따라가기
// =====================================================================
function makeSchool(){
  const cx=AREA.x+AREA.w/2, cy=AREA.y+AREA.h/2-4;
  const Ro=Math.min(AREA.w,AREA.h)*0.40, Ri=Ro*0.46;
  const V=[];
  for(let i=0;i<5;i++){ const ao=(-90+i*72)*Math.PI/180, ai=(-90+i*72+36)*Math.PI/180;
    V.push({x:cx+Math.cos(ao)*Ro,y:cy+Math.sin(ao)*Ro});
    V.push({x:cx+Math.cos(ai)*Ri,y:cy+Math.sin(ai)*Ri}); }
  const p={x:V[0].x,y:V[0].y,face:1};
  let next=1, offT=0;
  const items=[{i:3,em:'🎒',t:'책가방',got:false},{i:7,em:'💳',t:'돌봄카드',got:false}];
  const HALF=18, CHECKPOINT=HALF+6;
  function onRoad(x,y){ let m=1e9; for(let i=0;i<V.length;i++){const a=V[i],b=V[(i+1)%V.length]; m=Math.min(m,pSeg(x,y,a.x,a.y,b.x,b.y));} return m<=HALF; }
  return {done:false,
    update(dt,t){
      const before={x:p.x,y:p.y};const r=moveTD(p,dt,66); p.walk=r.mv;
      if(!onRoad(p.x,p.y)){ offT+=dt; if(offT>0.3){ const back=V[(next-1)%V.length];p.x=back.x;p.y=back.y;offT=0;setFlash('길 밖이에요! 마지막 지점에서 다시','#c0392b');return; } }
      else offT=0;
      if(onRoad(p.x,p.y)&&next<=V.length){const target=V[next%V.length];if(pSeg(target.x,target.y,before.x,before.y,p.x,p.y)<=CHECKPOINT)next++;}
      items.forEach(it=>{ if(!it.got && onRoad(p.x,p.y)&&pSeg(V[it.i].x,V[it.i].y,before.x,before.y,p.x,p.y)<=CHECKPOINT){it.got=true; setFlash('획득: '+it.t,'#2b8a3e');} });
      if(next>V.length && items.every(it=>it.got)) this.done=true;
    },
    draw(t){
      fieldBg('#e9ddc0','#d8c79c');
      // 별 길
      ctx.lineCap='round'; ctx.lineJoin='round';
      ctx.beginPath(); ctx.moveTo(V[0].x,V[0].y); for(let i=1;i<V.length;i++)ctx.lineTo(V[i].x,V[i].y); ctx.closePath();
      ctx.strokeStyle='#caa15a'; ctx.lineWidth=HALF*2+4; ctx.stroke();
      ctx.strokeStyle='#f0d89a'; ctx.lineWidth=HALF*2-2; ctx.stroke();
      // 다음 목표점 표시
      if(next<=V.length){const goal=V[next%V.length];ctx.fillStyle='rgba(43,138,62,.7)';ctx.beginPath();ctx.arc(goal.x,goal.y,8,0,7);ctx.fill();}
      // 시작/끝
      icon('🚩',V[0].x,V[0].y-14,16);
      items.forEach(it=>{ if(!it.got) icon(it.em,V[it.i].x,V[it.i].y,18); });
      drawParty(p.x,p.y,t); drawHero(p.x,p.y,40,p.face,p.walk,t);
      const c=items.filter(it=>it.got).length;
      topBar('2단계 · 학교  (달고나 별 따라가기)','초록 점을 따라 출발 깃발까지 돌아오세요','길 '+Math.min(10,next-1)+'/10 · '+c+'/2');
      bottomHint('초록 점 순서대로! 길 밖이면 마지막 지점부터');
    }};
}

// =====================================================================
// 미션 3. 청년 — 취업 카드 달리기
// =====================================================================
function drawBarrier(x,y){ const w=44,h=17;
  ctx.strokeStyle='#5a5a5a'; ctx.lineWidth=3;
  ctx.beginPath(); ctx.moveTo(x-14,y+2); ctx.lineTo(x-18,y+19); ctx.moveTo(x+14,y+2); ctx.lineTo(x+18,y+19); ctx.stroke();
  ctx.fillStyle='#f4c430'; rrect(x-w/2,y-h/2,w,h,3); ctx.fill();
  ctx.fillStyle='#2e2e2e'; for(let i=0;i<w;i+=15){ ctx.fillRect(x-w/2+i+8,y-h/2,7,h); }
  ctx.strokeStyle='rgba(0,0,0,.3)'; ctx.lineWidth=1.5; rrect(x-w/2,y-h/2,w,h,3); ctx.stroke(); }
function makeYouth(){
  const p={x:AREA.x+44,y:AREA.y+AREA.h/2,face:1,hop:0,hopcd:0};
  const GOOD=[{em:'💵',t:'현금지원'},{em:'🪙',t:'지역화폐'},{em:'💳',t:'카드지원'},{em:'💧',t:'수도세감면'},{em:'🏠',t:'월세지원'},{em:'🧾',t:'세금감면'}];
  const NEED=10;
  let count=0, obs=[], spawnT=0, slow=0, started=false;
  return {done:false,
    onKey(k){ if(k==='space'||k==='e') started=true; },
    update(dt,t){
      if(!started){ if(keys.up||keys.down||keys.left||keys.right||keys.space){started=true;} else return; }
      let vy=(keys.down?1:0)-(keys.up?1:0), vx=(keys.right?1:0)-(keys.left?1:0);
      const sp=(slow>0?42:88); p.y+=vy*sp*dt; p.x+=vx*sp*dt;
      p.x=clamp(p.x,AREA.x+20,AREA.x+AREA.w*0.55); p.y=clamp(p.y,AREA.y+22,AREA.y+AREA.h-14);
      if(slow>0)slow-=dt; if(p.hop>0)p.hop-=dt; if(p.hopcd>0)p.hopcd-=dt; if(keys.space&&p.hop<=0&&p.hopcd<=0){p.hop=0.45;p.hopcd=0.8;}
      p.walk=!!(vy||vx);
      spawnT-=dt;
      if(spawnT<=0){ spawnT=Math.max(0.24,0.44-partyN*0.06)+Math.random()*0.2;
        const roll=Math.random();
        let kind;
        if(roll<0.44){ const g=GOOD[Math.floor(Math.random()*GOOD.length)]; kind={type:'good',em:g.em,t:g.t}; }
        else if(roll<0.66){ kind={type:'spend',em:'💸',t:'과소비'}; }
        else { kind={type:'obs',em:'🚧',t:'장애물'}; }
        kind.x=AREA.x+AREA.w+10; kind.y=AREA.y+30+Math.random()*(AREA.h-50); obs.push(kind);
        if(kind.type==='obs' && Math.random()<0.6){ obs.push({type:'obs',em:'🚧',t:'장애물',x:AREA.x+AREA.w+40,y:AREA.y+30+Math.random()*(AREA.h-50)}); }
      }
      const v=152+partyN*26;
      obs.forEach(o=>o.x-=v*dt);
      obs=obs.filter(o=>{
        const rad=o.type==='obs'?26:17;
        if(dist(p.x,p.y,o.x,o.y)<rad){
          if(o.type==='good'){ count++; setFlash('혜택 +1 ('+o.t+')','#2b8a3e'); return false; }
          if(o.type==='spend' && p.hop<=0){ slow=1.4; setFlash('과소비! 느려짐','#e07b00'); return false; }
          if(o.type==='obs' && p.hop<=0){ count=Math.max(0,count-1); setFlash('🚧 장애물! 카드 -1','#c0392b'); return false; }
          if(p.hop>0) return false;
        }
        return o.x>AREA.x-14;
      });
      if(count>=NEED) this.done=true;
    },
    draw(t){
      fieldBg('#cfe3f5','#a7c6e6');
      ctx.fillStyle='#0d3a66'; ctx.globalAlpha=.10; ctx.fillRect(AREA.x,AREA.y,AREA.w,AREA.h); ctx.globalAlpha=1;
      obs.forEach(o=>{ if(o.type==='obs'){ drawBarrier(o.x,o.y); }
        else { icon(o.em,o.x,o.y,22);
          if(o.type==='good'){ F(8,8,800); const lw=ctx.measureText(o.t).width+8;
            ctx.fillStyle='rgba(255,255,255,.92)'; rrect(o.x-lw/2,o.y+8,lw,12,6); ctx.fill();
            ctx.fillStyle='#0d3a66'; ctx.fillText(o.t,o.x,o.y+14); } } });
      drawParty(p.x,p.y,t); drawHero(p.x,p.y-(p.hop>0?10:0),40,1,p.walk,t);
      ctx.fillStyle='rgba(13,58,102,.85)'; rrect(CW/2-84,AREA.y+4,168,18,9); ctx.fill();
      ctx.fillStyle='#fff'; F(11,11,800); ctx.fillText('🎁 복지혜택 '+count+'/'+NEED+(slow>0?'  🐢느림':''),CW/2,AREA.y+13);
      if(!started){
        ctx.fillStyle='rgba(8,18,28,.76)'; ctx.fillRect(0,0,CW,CH);
        const cx=CW/2; let y=CH*0.27;
        ctx.fillStyle='#ffe066'; F(16,16,800); ctx.fillText('청년 · 복지혜택 모으기',cx,y); y+=28;
        ctx.fillStyle='#fff'; F(13,13,700);
        ctx.fillText('🎁 복지혜택 10개를 모으면 성공!',cx,y); y+=22;
        ctx.fillStyle='#bfe3f2'; F(11,11,800);
        ctx.fillText('💵현금 🪙지역화폐 💳카드 💧수도세 🏠월세 🧾세금',cx,y); y+=22;
        ctx.fillStyle='#ffd45e'; F(12,12,800);
        ctx.fillText('💸 과소비=느려짐 · 🚧 장애물=혜택 -1',cx,y); y+=22;
        ctx.fillStyle='#fff'; F(12,12,700);
        ctx.fillText('[Space] 점프로 장애물을 피해요!',cx,y); y+=26;
        ctx.fillStyle='#fff'; F(13,13,800);
        if(Math.floor(t*1.5)%2) ctx.fillText('▶ 방향키 또는 화면 탭으로 시작',cx,y);
      }
      topBar('3단계 · 청년 (복지혜택 모으기)','현금·지역화폐·수도세·월세·세금 혜택 10개 모으기! 장애물 점프','혜택 '+count+'/'+NEED);
      bottomHint('↑↓ 이동 · [Space] 점프로 장애물 피하기 · [Esc]');
    }};
}

// =====================================================================
// 미션 4. 결혼 — 저축 구슬 모으기
// =====================================================================
function drawPig(x,y,t){
  const bob=Math.sin(t*6+x*0.05)*1.2;
  ctx.fillStyle='rgba(0,0,0,.16)'; ctx.beginPath(); ctx.ellipse(x,y+11,11,4,0,0,7); ctx.fill();
  ctx.fillStyle='#ef8fb3'; ctx.beginPath(); ctx.moveTo(x-9,y-6+bob); ctx.lineTo(x-12,y-14+bob); ctx.lineTo(x-3,y-9+bob); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x+9,y-6+bob); ctx.lineTo(x+12,y-14+bob); ctx.lineTo(x+3,y-9+bob); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#f7a8c4'; ctx.beginPath(); ctx.arc(x,y+bob,11,0,7); ctx.fill();
  ctx.fillStyle='#3a2a2a'; ctx.beginPath(); ctx.arc(x-4,y-3+bob,1.7,0,7); ctx.fill(); ctx.beginPath(); ctx.arc(x+4,y-3+bob,1.7,0,7); ctx.fill();
  ctx.fillStyle='#ef8fb3'; ctx.beginPath(); ctx.ellipse(x,y+3+bob,5,4,0,0,7); ctx.fill();
  ctx.fillStyle='#c96f93'; ctx.beginPath(); ctx.arc(x-1.6,y+3+bob,1,0,7); ctx.fill(); ctx.beginPath(); ctx.arc(x+1.6,y+3+bob,1,0,7); ctx.fill();
}
function makeMarry(){
  const p={x:AREA.x+AREA.w/2,y:AREA.y+AREA.h-30,face:1};
  const coins=[], pigs=[]; const NEED=20;
  for(let i=0;i<NEED;i++) coins.push({x:AREA.x+24+Math.random()*(AREA.w-48),y:AREA.y+26+Math.random()*(AREA.h*0.56),got:false});
  for(let i=0;i<3+partyN;i++){const a=Math.random()*7,sp=92+partyN*14; pigs.push({x:AREA.x+40+Math.random()*(AREA.w-80),y:AREA.y+50+Math.random()*(AREA.h*0.45),vx:Math.cos(a)*sp,vy:Math.sin(a)*sp});}
  let got=0, inv=0;
  return {done:false,
    update(dt,t){
      const r=moveTD(p,dt,82); p.walk=r.mv; if(inv>0)inv-=dt;
      pigs.forEach(b=>{ b.x+=b.vx*dt; b.y+=b.vy*dt;
        if(b.x<AREA.x+14||b.x>AREA.x+AREA.w-14)b.vx*=-1;
        if(b.y<AREA.y+20||b.y>AREA.y+AREA.h*0.60)b.vy*=-1;
        if(inv<=0 && dist(p.x,p.y,b.x,b.y)<17){ const steal=Math.min(money,20); money=Math.max(0,money-20); saveExtra(); inv=1.3;
          setFlash(steal>0?('🐷 돼지가 지원금을 가져갔어요! -'+steal+'만원'):'🐷 과소비 돼지 조심!','#c0392b'); } });
      coins.forEach(m=>{ if(!m.got && dist(p.x,p.y,m.x,m.y)<16){m.got=true; got++; setFlash('💰 저축 동전 +20만원 ('+got+'/'+NEED+')','#2b8a3e');} });
      if(got>=NEED) this.done=true;
    },
    draw(t){
      fieldBg('#f6e2ea','#ecc6d6');
      coins.forEach(m=>{ if(!m.got){
        ctx.fillStyle='#d99a1c'; ctx.beginPath(); ctx.arc(m.x,m.y,9,0,7); ctx.fill();
        ctx.fillStyle='#ffd24a'; ctx.beginPath(); ctx.arc(m.x,m.y,7,0,7); ctx.fill();
        ctx.fillStyle='#b8841a'; F(10,10,800); ctx.fillText('₩',m.x,m.y+0.5);
        ctx.fillStyle='rgba(255,255,255,.75)'; ctx.beginPath(); ctx.arc(m.x-3,m.y-3,1.7,0,7); ctx.fill();
      } });
      pigs.forEach(b=>drawPig(b.x,b.y,t));
      drawParty(p.x,p.y,t); ctx.save(); if(inv>0&&Math.floor(t*10)%2)ctx.globalAlpha=.5; drawHero(p.x,p.y,40,p.face,p.walk,t); ctx.restore();
      topBar('4단계 · 결혼  (저축 동전 모으기)','동전 20개 모두 모으면 완료! 1개=20만원 · 🐷 과소비 돼지 피하기','저축 '+got+'/'+NEED);
      bottomHint('방향키 이동 · 빠른 돼지 피하기 · [Esc] 마을');
    }};
}

// =====================================================================
// 미션 5. 주거 — 부동산 계약(움직이는 서류)
// =====================================================================
function drawContract(d){
  const x=d.x,y=d.y,w=56,h=30;
  ctx.fillStyle='#fff'; ctx.strokeStyle=d.good?'#2f7fd0':'#c0392b'; ctx.lineWidth=2;
  rrect(x-w/2,y-h/2,w,h,4); ctx.fill(); rrect(x-w/2,y-h/2,w,h,4); ctx.stroke();
  ctx.fillStyle=d.good?'#2f7fd0':'#c0392b'; rrect(x-w/2,y-h/2,w,8,4); ctx.fill();
  ctx.fillStyle=d.good?'#2b8a3e':'#c0392b'; ctx.beginPath(); ctx.arc(x+w/2-2,y-h/2-1,6,0,7); ctx.fill();
  ctx.fillStyle='#fff'; F(9,9,800); ctx.fillText(d.good?'✓':'✕',x+w/2-2,y-h/2-1);
  ctx.fillStyle='#23364a'; F(8.5,8.5,800); ctx.fillText(d.label,x,y+4);
}
function makeHome(){
  const start={x:AREA.x+AREA.w/2,y:AREA.y+AREA.h-28};
  const p={x:start.x,y:start.y,face:1};
  const house={x:AREA.x+AREA.w/2,y:AREA.y+44,r:26};
  const GOOD=['집주인확인','계약서확인','등기부등본','확정일자'];
  const BAD=['출생신고서','사망신고서','혼인신고서','여권신청서'];
  function mk(label,good){ const a=Math.random()*7, sp=26+Math.random()*24;
    return {label,good,got:false,x:AREA.x+30+Math.random()*(AREA.w-60),y:AREA.y+105+Math.random()*(AREA.h-175),vx:Math.cos(a)*sp,vy:Math.sin(a)*sp}; }
  const docs=[]; GOOD.forEach(l=>docs.push(mk(l,true)));
  const nBad=Math.min(BAD.length, 3+(partyN>=2?1:0));
  for(let i=0;i<nBad;i++) docs.push(mk(BAD[i],false));
  const totalGood=GOOD.length;
  let started=false, hitCd=0, hitFlash=0;
  return {done:false,
    onKey(k){ if(k==='space'||k==='e') started=true; },
    update(dt,t){
      if(!started){ if(keys.up||keys.down||keys.left||keys.right||keys.space){started=true;} else return; }
      if(hitCd>0)hitCd-=dt; if(hitFlash>0)hitFlash-=dt;
      const r=moveTD(p,dt,84); p.walk=r.mv;
      docs.forEach(d=>{ if(d.got)return; d.x+=d.vx*dt; d.y+=d.vy*dt;
        if(d.x<AREA.x+26||d.x>AREA.x+AREA.w-26)d.vx*=-1;
        if(d.y<AREA.y+95||d.y>AREA.y+AREA.h-16)d.vy*=-1;
        if(dist(p.x,p.y,d.x,d.y)<18){
          if(d.good){ d.got=true; setFlash('확인: '+d.label,'#2b8a3e'); }
          else if(hitCd<=0){ hitCd=0.6; hitFlash=0.5; p.x=start.x; p.y=start.y; setFlash('❌ '+d.label+' · 관계없는 서류!','#c0392b'); }
        } });
      const allGood=docs.filter(d=>d.good).every(d=>d.got);
      if(allGood && dist(p.x,p.y,house.x,house.y)<house.r-2) this.done=true;
    },
    draw(t){
      fieldBg('#bfe6ef','#86c8da');
      ctx.strokeStyle='rgba(255,255,255,.4)';ctx.lineWidth=1.5;
      for(let i=0;i<5;i++){ctx.beginPath();const yy=AREA.y+62+i*((AREA.h-72)/5);for(let xx=AREA.x;xx<AREA.x+AREA.w;xx+=14)ctx.lineTo(xx,yy+Math.sin((xx+t*40)/14)*2);ctx.stroke();}
      const allGood=docs.filter(d=>d.good).every(d=>d.got);
      ctx.fillStyle=allGood?'rgba(43,138,62,.25)':'rgba(13,58,102,.12)'; ctx.beginPath();ctx.arc(house.x,house.y,house.r,0,7);ctx.fill();
      if(allGood){ const pr=0.5+0.5*Math.sin(t*4); ctx.save(); ctx.globalAlpha=0.25+0.3*pr; ctx.fillStyle='#ffd45e'; ctx.beginPath();ctx.arc(house.x,house.y,house.r+4,0,7);ctx.fill(); ctx.restore(); }
      icon('🏠',house.x,house.y-2,24); F(9,9,800);ctx.fillStyle='#0d3a66';ctx.fillText(allGood?'우리집 →입주!':'우리집',house.x,house.y+16);
      docs.forEach(d=>{ if(!d.got) drawContract(d); });
      if(hitFlash>0){ ctx.fillStyle='rgba(192,57,43,'+(hitFlash*0.5)+')'; ctx.fillRect(AREA.x,AREA.y,AREA.w,AREA.h); }
      drawParty(p.x,p.y,t); drawHero(p.x,p.y,40,p.face,p.walk,t);
      const c=docs.filter(d=>d.good&&d.got).length;
      ctx.fillStyle='rgba(13,58,102,.85)'; rrect(CW/2-94,AREA.y+4,188,18,9); ctx.fill();
      ctx.fillStyle='#fff'; F(10,10,800); ctx.fillText('📋 계약 확인서류 '+c+'/'+totalGood,CW/2,AREA.y+13);
      if(!started){
        ctx.fillStyle='rgba(8,18,28,.76)'; ctx.fillRect(0,0,CW,CH);
        const cx=CW/2; let y=CH*0.24;
        ctx.fillStyle='#ffe066'; F(16,16,800); ctx.fillText('주거 · 부동산 계약',cx,y); y+=28;
        ctx.fillStyle='#fff'; F(12,12,700);
        ctx.fillText('계약 전 확인서류를 모아 집 사기!',cx,y); y+=24;
        ctx.fillStyle='#bfe6a0'; F(11,11,800);
        ctx.fillText('✔ 집주인·계약서·등기부등본·확정일자',cx,y); y+=22;
        ctx.fillStyle='#ffb3b3'; F(11,11,800);
        ctx.fillText('✘ 출생·사망신고서 등 관계없는 서류 = 처음으로',cx,y); y+=24;
        ctx.fillStyle='#fff'; F(11,11,700);
        ctx.fillText('서류가 움직여요! 모은 뒤 우리집 도착',cx,y); y+=26;
        ctx.fillStyle='#fff'; F(13,13,800);
        if(Math.floor(t*1.5)%2) ctx.fillText('▶ 방향키 또는 화면 탭으로 시작',cx,y);
      }
      topBar('5단계 · 주거 (부동산 계약)','계약 확인서류 모아 집 사기! 관계없는 서류 주의','확인 '+c+'/'+totalGood);
      bottomHint('움직이는 확인서류 잡기 · 관계없는 서류 피하기 · 우리집으로 · [Esc]');
    }};
}

// =====================================================================
// 미션 6. 노년 — 복지 배지 찾기
// =====================================================================
function makeOld(){
  const p={x:AREA.x+AREA.w/2,y:AREA.y+AREA.h-30,face:1};
  const badges=[
    {x:AREA.x+40,y:AREA.y+70,em:'💰',t:'연금',got:false},
    {x:AREA.x+AREA.w-40,y:AREA.y+90,em:'❤️',t:'건강',got:false},
    {x:AREA.x+50,y:AREA.y+AREA.h-90,em:'🛠️',t:'일자리',got:false},
    {x:AREA.x+AREA.w-46,y:AREA.y+AREA.h-70,em:'🤝',t:'돌봄',got:false},
  ];
  const goal={x:AREA.x+AREA.w/2,y:AREA.y+34,r:24};
  let near=-1;
  return {done:false,
    onKey(k){ if(k==='e'&&near>=0&&!badges[near].got){ badges[near].got=true; setFlash('배지 획득: '+badges[near].t,'#2b8a3e'); } },
    update(dt,t){
      const r=moveTD(p,dt,76); p.walk=r.mv;
      near=-1; badges.forEach((b,i)=>{ if(!b.got&&dist(p.x,p.y,b.x,b.y)<22) near=i; });
      const all=badges.every(b=>b.got);
      if(all && dist(p.x,p.y,goal.x,goal.y)<goal.r-4) this.done=true;
    },
    draw(t){
      fieldBg('#cfe7b8','#a6cf86');
      const all=badges.every(b=>b.got);
      ctx.fillStyle=all?'rgba(43,138,62,.25)':'rgba(120,120,120,.16)'; ctx.beginPath();ctx.arc(goal.x,goal.y,goal.r,0,7);ctx.fill();
      icon('🏢',goal.x,goal.y-2,22); F(9,9,800);ctx.fillStyle='#0d3a66';ctx.fillText('노인복지관',goal.x,goal.y+16);
      badges.forEach((b,i)=>{ if(!b.got){ icon(b.em,b.x,b.y,20); F(8,8,800);ctx.fillStyle='#33502a';ctx.fillText(b.t,b.x,b.y+13);
        if(i===near){ ctx.strokeStyle='#0d3a66';ctx.lineWidth=2;ctx.beginPath();ctx.arc(b.x,b.y,16,0,7);ctx.stroke();
          ctx.fillStyle='#0d3a66';F(9,9,800);ctx.fillText('[E] 획득',b.x,b.y-16);} } });
      drawParty(p.x,p.y,t); drawHero(p.x,p.y,40,p.face,p.walk,t);
      const c=badges.filter(b=>b.got).length;
      topBar('6단계 · 노년  (복지 배지 찾기)','배지 4개 모아 노인복지관 도착','배지 '+c+'/4');
      bottomHint('방향키 이동 · 배지 근처에서 [E] · [Esc] 마을');
    }};
}


// =====================================================================
// 추가 미션 A. 나무심기 공원 (10그루 → 100만원)
// =====================================================================
function makePlant(){
  const GW=11, GH=15, tile=Math.floor(Math.min(AREA.w/GW, AREA.h/GH));
  const ox=AREA.x+(AREA.w-tile*GW)/2, oy=AREA.y+(AREA.h-tile*GH)/2;
  const wall=[]; for(let r=0;r<GH;r++) wall.push(new Array(GW).fill(true));
  (function carve(){ const vis=[]; for(let r=0;r<GH;r++) vis.push(new Array(GW).fill(false));
    wall[1][1]=false; vis[1][1]=true; const st=[[1,1]];
    while(st.length){ const x=st[st.length-1][0], y=st[st.length-1][1];
      const dirs=[[2,0],[-2,0],[0,2],[0,-2]]; for(let i=dirs.length-1;i>0;i--){const j=(Math.random()*(i+1))|0; const tmp=dirs[i];dirs[i]=dirs[j];dirs[j]=tmp;}
      let moved=false;
      for(const d of dirs){ const nx=x+d[0], ny=y+d[1];
        if(nx>0&&nx<GW-1&&ny>0&&ny<GH-1&&!vis[ny][nx]){ wall[ny][nx]=false; wall[y+d[1]/2][x+d[0]/2]=false; vis[ny][nx]=true; st.push([nx,ny]); moved=true; break; } }
      if(!moved) st.pop();
    } })();
  const cc=(c,r)=>({x:ox+c*tile+tile/2, y:oy+r*tile+tile/2});
  const start=cc(1,GH-2); const p={x:start.x,y:start.y,face:1,walk:false};
  const ends=[]; for(let r=1;r<GH-1;r+=2) for(let c=1;c<GW-1;c+=2){ if(wall[r][c])continue;
    let open=0; [[1,0],[-1,0],[0,1],[0,-1]].forEach(d=>{ if(!wall[r+d[1]][c+d[0]])open++; });
    if(open===1 && !(c===1&&r===GH-2)) ends.push([c,r]); }
  for(let i=ends.length-1;i>0;i--){const j=(Math.random()*(i+1))|0; const tmp=ends[i];ends[i]=ends[j];ends[j]=tmp;}
  const NEED=Math.min(6, ends.length||1);
  const holes=[]; for(let i=0;i<NEED;i++){ const pc=cc(ends[i][0],ends[i][1]); holes.push({x:pc.x,y:pc.y,planted:false}); }
  const rad=tile*0.30;
  function canBe(px,py){ const corners=[[-rad,-rad],[rad,-rad],[-rad,rad],[rad,rad]];
    for(const o of corners){ const c=Math.floor((px+o[0]-ox)/tile), r=Math.floor((py+o[1]-oy)/tile);
      if(r<0||c<0||r>=GH||c>=GW||wall[r][c]) return false; } return true; }
  let near=-1;
  function hedge(cx,cy){ const x=cx+1,y=cy+1,w=tile-2,h=tile-2,r=7;
    ctx.fillStyle='rgba(20,60,25,.28)'; rrect(x+1.5,y+3,w,h,r); ctx.fill();
    const g=ctx.createLinearGradient(0,y,0,y+h); g.addColorStop(0,'#5aa64f'); g.addColorStop(1,'#347831');
    rrect(x,y,w,h,r); ctx.fillStyle=g; ctx.fill();
    ctx.fillStyle='#6fbb5e';
    ctx.beginPath(); ctx.arc(x+w*0.32,y+h*0.34,w*0.22,0,7); ctx.fill();
    ctx.beginPath(); ctx.arc(x+w*0.70,y+h*0.40,w*0.20,0,7); ctx.fill();
    ctx.beginPath(); ctx.arc(x+w*0.50,y+h*0.66,w*0.20,0,7); ctx.fill();
    ctx.fillStyle='rgba(196,234,150,.6)';
    ctx.beginPath(); ctx.arc(x+w*0.30,y+h*0.28,w*0.09,0,7); ctx.fill();
    ctx.beginPath(); ctx.arc(x+w*0.66,y+h*0.34,w*0.07,0,7); ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,.18)'; ctx.lineWidth=1.3; rrect(x,y,w,h,r); ctx.stroke(); }
  function sapling(sx,sy){
    ctx.fillStyle='rgba(20,60,25,.22)'; ctx.beginPath(); ctx.ellipse(sx,sy+8,9,3,0,0,7); ctx.fill();
    ctx.fillStyle='#8a5a36'; rrect(sx-2,sy-4,4,12,1.5); ctx.fill();
    ctx.fillStyle='#2f7a33'; ctx.beginPath(); ctx.arc(sx,sy-8,9,0,7); ctx.fill();
    ctx.fillStyle='#49a047'; ctx.beginPath(); ctx.arc(sx-4,sy-6,5.5,0,7); ctx.fill(); ctx.beginPath(); ctx.arc(sx+4,sy-10,5,0,7); ctx.fill();
    ctx.fillStyle='#7ed06f'; ctx.beginPath(); ctx.arc(sx-1,sy-12,4,0,7); ctx.fill(); }
  return {done:false,
    onKey(k){ if(k==='e'&&near>=0&&!holes[near].planted){ holes[near].planted=true; setFlash('🌳 묘목 심기!','#2b8a3e'); } },
    update(dt,t){
      let vx=(keys.right?1:0)-(keys.left?1:0), vy=(keys.down?1:0)-(keys.up?1:0);
      const mv=!!(vx||vy); if(vx&&vy){vx*=0.7071;vy*=0.7071;}
      const sp=90*(1-partyN*0.05);
      const nx=p.x+vx*sp*dt; if(canBe(nx,p.y))p.x=nx;
      const ny=p.y+vy*sp*dt; if(canBe(p.x,ny))p.y=ny;
      if(vx>0)p.face=1; else if(vx<0)p.face=-1; p.walk=mv;
      near=-1; holes.forEach((s,i)=>{ if(!s.planted&&dist(p.x,p.y,s.x,s.y)<tile*0.72)near=i; });
      if(holes.every(s=>s.planted)) this.done=true;
    },
    draw(t){
      fieldBg('#bfe08c','#86bf63');
      // 정원 산책로(통로 칸을 밝은 디딤돌 톤으로)
      for(let r=0;r<GH;r++)for(let c=0;c<GW;c++){ if(!wall[r][c]){
        ctx.fillStyle='rgba(247,250,228,.4)'; rrect(ox+c*tile+2,oy+r*tile+2,tile-4,tile-4,5); ctx.fill(); } }
      for(let r=0;r<GH;r++)for(let c=0;c<GW;c++){ if(wall[r][c]) hedge(ox+c*tile,oy+r*tile); }
      holes.forEach((s,i)=>{ if(s.planted){ sapling(s.x,s.y); }
        else {
          ctx.fillStyle='#6b4423'; ctx.beginPath(); ctx.ellipse(s.x,s.y+1.5,tile*0.3,tile*0.21,0,0,7); ctx.fill();
          ctx.fillStyle='#8a5a32'; ctx.beginPath(); ctx.ellipse(s.x,s.y,tile*0.22,tile*0.15,0,0,7); ctx.fill();
          ctx.strokeStyle='#3f9a3f'; ctx.lineWidth=2; ctx.lineCap='round';
          ctx.beginPath(); ctx.moveTo(s.x,s.y+1); ctx.lineTo(s.x,s.y-tile*0.16); ctx.stroke();
          ctx.fillStyle='#5fc25f'; ctx.beginPath(); ctx.ellipse(s.x-2.5,s.y-tile*0.14,3,2,-0.6,0,7); ctx.fill();
          ctx.beginPath(); ctx.ellipse(s.x+2.5,s.y-tile*0.18,3,2,0.6,0,7); ctx.fill();
          const pulse=0.5+0.5*Math.sin(t*4+i);
          ctx.strokeStyle='rgba(43,138,62,'+(0.45+0.4*pulse)+')'; ctx.lineWidth=2; ctx.setLineDash([4,4]);
          ctx.beginPath(); ctx.arc(s.x,s.y,tile*0.42,0,7); ctx.stroke(); ctx.setLineDash([]);
          if(i===near){ ctx.fillStyle='#0d3a66'; F(9,9,800); ctx.fillText('[E] 심기',s.x,s.y-tile*0.52); } } });
      drawParty(p.x,p.y,t); drawHero(p.x,p.y,30,p.face,p.walk,t);
      const c=holes.filter(s=>s.planted).length;
      topBar('🌳 여울공원 · 미로 정원','생울타리 미로를 헤치며 묘목 '+NEED+'그루 심기! 구덩이에서 [E]','나무 '+c+'/'+NEED);
      bottomHint('방향키로 미로 이동 · [E] 나무 심기 · [Esc] 마을');
    }};
}

// =====================================================================
// 추가 미션 B. 행복복지센터 · 김치 담그기 (100만원)
// =====================================================================
function makeKimchi(){
  const start={x:AREA.x+AREA.w/2,y:AREA.y+AREA.h-30};
  const p={x:start.x,y:start.y,face:1};
  const jar={x:AREA.x+AREA.w/2,y:AREA.y+46,r:24};
  const houses=[
    {x:AREA.x+44,        y:AREA.y+128, done:false},
    {x:AREA.x+AREA.w-44, y:AREA.y+128, done:false},
    {x:AREA.x+AREA.w/2,  y:AREA.y+210, done:false},
  ];
  const ING=[['🥬','배추'],['🌶️','고춧가루'],['🧄','마늘'],['🥕','무'],['🧂','젓갈']];
  let items=[], phase='collect', timeLeft=30, started=false, hitCd=0, hitFlash=0;
  function place(ax,ay){ return {x:ax,y:ay}; }
  function reset(msg){
    items=ING.map(g=>({em:g[0],t:g[1],x:0,y:0,got:false}));
    // 재료 배치(상자·집·시작점 피해서)
    items.forEach(it=>{ let tries=0; do{ it.x=AREA.x+30+Math.random()*(AREA.w-60); it.y=AREA.y+92+Math.random()*(AREA.h*0.40); tries++;
      }while(tries<40 && (dist(it.x,it.y,jar.x,jar.y)<40 || houses.some(h=>dist(it.x,it.y,h.x,h.y)<34))); });
    houses.forEach(h=>h.done=false);
    phase='collect'; timeLeft=30; p.x=start.x; p.y=start.y;
    if(msg) setFlash(msg,'#c0392b');
  }
  reset();
  // 무서운 강아지
  const dogs=[]; const nDog=1+Math.min(3,partyN);
  for(let i=0;i<nDog;i++){ const a=Math.random()*7, sp=44+Math.random()*18; dogs.push({x:AREA.x+40+Math.random()*(AREA.w-80),y:AREA.y+100+Math.random()*(AREA.h*0.40),vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,f:Math.cos(a)>=0?1:-1}); }
  return {done:false,
    onKey(k){ if(k==='space'||k==='e') started=true; },
    update(dt,t){
      if(!started){ if(keys.up||keys.down||keys.left||keys.right||keys.space){started=true;} else return; }
      if(hitCd>0)hitCd-=dt; if(hitFlash>0)hitFlash-=dt;
      timeLeft-=dt; if(timeLeft<=0){ reset('⏰ 시간 초과! 다시 도전'); return; }
      const r=moveTD(p,dt,82); p.walk=r.mv;
      if(phase==='collect'){
        items.forEach(it=>{ if(!it.got&&dist(p.x,p.y,it.x,it.y)<16){it.got=true; setFlash('재료: '+it.t,'#2b8a3e');} });
        if(items.every(it=>it.got)&&dist(p.x,p.y,jar.x,jar.y)<jar.r){ phase='deliver'; setFlash('김치 완성! 이웃집에 배분','#2b8a3e'); }
      } else { // deliver
        houses.forEach(h=>{ if(!h.done&&dist(p.x,p.y,h.x,h.y)<22){ h.done=true; setFlash('이웃집 배분 완료!','#2b8a3e'); } });
        if(houses.every(h=>h.done)) this.done=true;
      }
      // 강아지
      dogs.forEach(s=>{ s.x+=s.vx*dt; s.y+=s.vy*dt;
        if(s.x<AREA.x+18||s.x>AREA.x+AREA.w-18){s.vx*=-1; s.f=s.vx>=0?1:-1;}
        if(s.y<AREA.y+90||s.y>AREA.y+AREA.h*0.62)s.vy*=-1;
        if(dist(p.x,p.y,s.x,s.y)<24 && hitCd<=0){ hitCd=0.8; hitFlash=0.5; timeLeft=Math.max(0,timeLeft-3);
          const dx=p.x-s.x,dy=p.y-s.y,d=Math.hypot(dx,dy)||1; p.x=clamp(p.x+dx/d*36,AREA.x+16,AREA.x+AREA.w-16); p.y=clamp(p.y+dy/d*36,AREA.y+100,AREA.y+AREA.h-14);
          setFlash('🐕 강아지! 시간 -3초','#c0392b'); } });
    },
    draw(t){
      fieldBg('#f3e7cf','#e3d0a8');
      const made=(phase==='deliver');
      // 김장독
      ctx.fillStyle=(!made&&items.every(it=>it.got))?'rgba(43,138,62,.25)':'rgba(120,120,120,.16)'; ctx.beginPath();ctx.arc(jar.x,jar.y,jar.r,0,7);ctx.fill();
      icon('🏺',jar.x,jar.y-2,22); F(9,9,800);ctx.fillStyle='#7a4b00';ctx.fillText('김장독',jar.x,jar.y+16);
      // 이웃집
      houses.forEach(h=>{ const active=made&&!h.done;
        ctx.globalAlpha=made?1:0.45;
        if(active){ const pr=0.5+0.5*Math.sin(t*4); ctx.save(); ctx.globalAlpha=0.3+0.3*pr; ctx.fillStyle='#ffd45e'; ctx.beginPath();ctx.arc(h.x,h.y,20,0,7);ctx.fill(); ctx.restore(); }
        icon(h.done?'✅':'🏠',h.x,h.y,22); ctx.globalAlpha=1;
        F(9,9,800); ctx.fillStyle='#0d3a66'; ctx.fillText(h.done?'배분완료':'이웃집',h.x,h.y+18); });
      // 재료(수집 단계)
      if(phase==='collect') items.forEach(it=>{ if(!it.got)icon(it.em,it.x,it.y,20); });
      // 강아지
      dogs.forEach(s=>{ ctx.save(); ctx.translate(s.x,s.y); if(s.f<0)ctx.scale(-1,1); icon('🐕',0,0,24); ctx.restore(); icon('💢',s.x+10,s.y-12,12); });
      if(hitFlash>0){ ctx.fillStyle='rgba(192,57,43,'+(hitFlash*0.5)+')'; ctx.fillRect(AREA.x,AREA.y,AREA.w,AREA.h); }
      drawParty(p.x,p.y,t); drawHero(p.x,p.y,40,p.face,p.walk,t);
      if(made){ ctx.fillStyle='rgba(255,255,255,.9)'; ctx.beginPath(); ctx.arc(p.x,p.y-30,12,0,7); ctx.fill(); icon('🥬',p.x,p.y-30,16); }
      // 타이머/진행 바
      const lowT=timeLeft<=8;
      ctx.fillStyle=lowT?'rgba(192,57,43,.9)':'rgba(13,58,102,.85)'; rrect(CW/2-92,AREA.y+4,184,18,9); ctx.fill();
      ctx.fillStyle='#fff'; F(11,11,800);
      const prog = made ? ('이웃 배분 '+houses.filter(h=>h.done).length+'/3') : ('재료 '+items.filter(it=>it.got).length+'/'+items.length);
      ctx.fillText('⏱ '+Math.ceil(timeLeft)+'초 · '+prog,CW/2,AREA.y+13);
      if(!started){
        ctx.fillStyle='rgba(8,18,28,.74)'; ctx.fillRect(0,0,CW,CH);
        const cx=CW/2; let y=CH*0.26;
        ctx.fillStyle='#ffe066'; F(16,16,800); ctx.fillText('행복복지센터 · 김치 나눔',cx,y); y+=28;
        ctx.fillStyle='#fff'; F(13,13,700);
        ctx.fillText('① 재료를 모아 김장독에서 김치 만들기',cx,y); y+=22;
        ctx.fillText('② 이웃집 3곳에 김치 배분하기',cx,y); y+=24;
        ctx.fillStyle='#ffd45e'; F(13,13,800);
        ctx.fillText('⏱ 30초 안에! 🐕 강아지 피하기',cx,y); y+=22;
        ctx.fillStyle='#fff'; F(12,12,700);
        ctx.fillText('(강아지에 물리면 시간 -3초)',cx,y); y+=28;
        ctx.fillStyle='#fff'; F(13,13,800);
        if(Math.floor(t*1.5)%2) ctx.fillText('▶ 방향키 또는 화면 탭으로 시작',cx,y);
      }
      topBar('🥬 행복복지센터 · 김치 나눔','30초 내 재료→김치→이웃 배분! 강아지 피하기',made?'배분 '+houses.filter(h=>h.done).length+'/3':'재료 '+items.filter(it=>it.got).length+'/5');
      bottomHint('재료 수집 → 김장독 → 이웃집 배분 · 🐕 피하기 · [Esc]');
    }};
}

// =====================================================================
// 추가 미션 C. 동탄 · 쓰레기 줍기 (100만원)
// =====================================================================
function makeTrash(){
  const start={x:AREA.x+AREA.w/2,y:AREA.y+AREA.h-30};
  const p={x:start.x,y:start.y,face:1};
  // 분리수거함 4종(음식물 추가)
  const bins=[
    {type:'glass',  em:'🍾', label:'병',     col:'#2f8f57', x:AREA.x+AREA.w*0.14, y:AREA.y+58, r:28},
    {type:'plastic',em:'🧴', label:'플라스틱', col:'#d99a2a', x:AREA.x+AREA.w*0.38, y:AREA.y+58, r:28},
    {type:'general',em:'🗑️', label:'일반',   col:'#7a8088', x:AREA.x+AREA.w*0.62, y:AREA.y+58, r:28},
    {type:'food',   em:'🍎', label:'음식물',  col:'#8a5a36', x:AREA.x+AREA.w*0.86, y:AREA.y+58, r:28},
  ];
  const SET={glass:['🍾','🫙','🍶'],plastic:['🧴','🥤','🧃'],general:['🗞️','🧻','🪣'],food:['🍎','🍌','🍗']};
  const COLT={glass:'유리',plastic:'플라스틱',general:'일반',food:'음식물'};
  const TYPES=['glass','plastic','general','food'];
  // 아이템: 총 5개(무작위 종류)
  const items=[]; for(let i=0;i<5;i++){ const tp=TYPES[(Math.random()*TYPES.length)|0];
    items.push({type:tp,em:SET[tp][(Math.random()*SET[tp].length)|0],x:AREA.x+34+Math.random()*(AREA.w-68),y:AREA.y+140+Math.random()*(AREA.h-200),state:'field'}); }
  const total=items.length;
  let carry=null, nearItem=-1, started=false, wrongT=0, hitFlash=0;
  const dogs=[]; const nDog=1+Math.min(3,partyN);
  for(let i=0;i<nDog;i++){ const a=Math.random()*7, sp=42+Math.random()*18; dogs.push({x:AREA.x+40+Math.random()*(AREA.w-80),y:AREA.y+130+Math.random()*(AREA.h-210),vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,f:Math.cos(a)>=0?1:-1}); }
  function dropTo(it){ it.state='field'; it.x=AREA.x+34+Math.random()*(AREA.w-68); it.y=AREA.y+150+Math.random()*(AREA.h-200); }
  return {done:false,
    onKey(k){ if(k==='space'||k==='e') started=true;
      if(k==='e'){
        if(!carry){ if(nearItem>=0){ carry=items[nearItem]; carry.state='carry'; setFlash('주웠다: '+COLT[carry.type],'#2b8a3e'); } }
        else { let bi=-1,bd=40; bins.forEach((b,i)=>{const d=dist(p.x,p.y,b.x,b.y); if(d<bd){bd=d;bi=i;}});
          if(bi>=0){ if(bins[bi].type===carry.type){ carry.state='sorted'; setFlash('분리수거 완료!','#2b8a3e'); carry=null; }
                     else { wrongT=0.8; setFlash('❌ '+bins[bi].label+' 함이 아니에요','#c0392b'); } } }
      } },
    update(dt,t){
      if(!started){ if(keys.up||keys.down||keys.left||keys.right||keys.space){started=true;} else return; }
      if(wrongT>0)wrongT-=dt; if(hitFlash>0)hitFlash-=dt;
      const r=moveTD(p,dt,80); p.walk=r.mv;
      nearItem=-1; if(!carry){ let bd=26; items.forEach((it,i)=>{ if(it.state==='field'){ const d=dist(p.x,p.y,it.x,it.y); if(d<bd){bd=d;nearItem=i;} } }); }
      if(carry){ carry.x=p.x; carry.y=p.y-34; }
      if(carry){ for(const b of bins){ if(b.type===carry.type && dist(p.x,p.y,b.x,b.y)<b.r){ carry.state='sorted'; setFlash('분리수거 완료!','#2b8a3e'); carry=null; break; } } }
      dogs.forEach(s=>{ s.x+=s.vx*dt; s.y+=s.vy*dt;
        if(s.x<AREA.x+18||s.x>AREA.x+AREA.w-18){s.vx*=-1; s.f=s.vx>=0?1:-1;}
        if(s.y<AREA.y+105||s.y>AREA.y+AREA.h-16)s.vy*=-1;
        if(dist(p.x,p.y,s.x,s.y)<26){
          const dx=p.x-s.x,dy=p.y-s.y,d=Math.hypot(dx,dy)||1; p.x=clamp(p.x+dx/d*38,AREA.x+16,AREA.x+AREA.w-16); p.y=clamp(p.y+dy/d*38,AREA.y+110,AREA.y+AREA.h-14);
          hitFlash=0.5; if(carry){ const c=carry; carry=null; dropTo(c); setFlash('🐕 강아지! 쓰레기를 놓쳤다','#c0392b'); }
          else setFlash('🐕 강아지를 피해!','#c0392b');
        } });
      if(items.every(it=>it.state==='sorted')) this.done=true;
    },
    draw(t){
      fieldBg('#cfd6dc','#aeb8c0');
      bins.forEach(b=>{ ctx.fillStyle=b.col; rrect(b.x-24,b.y-20,48,40,6); ctx.fill();
        ctx.fillStyle='rgba(255,255,255,.85)'; rrect(b.x-24,b.y-20,48,9,4); ctx.fill();
        icon(b.em,b.x,b.y+3,22);
        const hl=(carry&&carry.type===b.type); ctx.fillStyle=hl?'#0d7a32':'#0d3a66'; ctx.strokeStyle='#fff'; ctx.lineWidth=3; F(10,10,800);
        ctx.strokeText(b.label,b.x,b.y+33); ctx.fillText(b.label,b.x,b.y+33); });
      items.forEach((it,i)=>{ if(it.state==='field'){ icon(it.em,it.x,it.y,27);
        if(i===nearItem){ctx.fillStyle='#0d3a66';F(9,9,800);ctx.fillText('[E] 줍기',it.x,it.y-18);} } });
      dogs.forEach(s=>{ ctx.save(); ctx.translate(s.x,s.y); if(s.f<0)ctx.scale(-1,1); icon('🐕',0,0,26); ctx.restore();
        icon('💢',s.x+11,s.y-13,12); });
      if(hitFlash>0){ ctx.fillStyle='rgba(192,57,43,'+(hitFlash*0.5)+')'; ctx.fillRect(AREA.x,AREA.y,AREA.w,AREA.h); }
      drawParty(p.x,p.y,t); drawHero(p.x,p.y,40,p.face,p.walk,t);
      if(carry){ ctx.fillStyle='rgba(255,255,255,.9)'; ctx.beginPath(); ctx.arc(carry.x,carry.y,15,0,7); ctx.fill(); icon(carry.em,carry.x,carry.y,22); }
      const c=items.filter(it=>it.state==='sorted').length;
      ctx.fillStyle='rgba(13,58,102,.85)'; rrect(CW/2-92,AREA.y+4,184,18,9); ctx.fill();
      ctx.fillStyle='#fff'; F(10,10,800); ctx.fillText('♻️ 분리수거 '+c+'/'+total+(carry?(' · 든 것: '+COLT[carry.type]):''),CW/2,AREA.y+13);
      if(!started){
        ctx.fillStyle='rgba(8,18,28,.74)'; ctx.fillRect(0,0,CW,CH);
        const cx=CW/2; let y=CH*0.28;
        ctx.fillStyle='#ffe066'; F(17,17,800); ctx.fillText('동탄 · 분리수거 미션',cx,y); y+=28;
        ctx.fillStyle='#fff'; F(13,13,700);
        ctx.fillText('쓰레기 5개를 주워(E) 알맞은 함에!',cx,y); y+=22;
        ctx.fillStyle='#ffd45e'; F(12,12,800);
        ctx.fillText('🍾병  🧴플라스틱  🗑️일반  🍎음식물',cx,y); y+=24;
        ctx.fillStyle='#fff'; F(13,13,700);
        ctx.fillText('🐕 무서운 강아지를 피해요!',cx,y); y+=22;
        ctx.fillText('(물리면 든 쓰레기를 놓쳐요)',cx,y); y+=28;
        ctx.fillStyle='#fff'; F(13,13,800);
        if(Math.floor(t*1.5)%2) ctx.fillText('▶ 방향키 또는 화면 탭으로 시작',cx,y);
      }
      topBar('🗑️ 동탄 · 분리수거','병·플라스틱·일반·음식물 알맞게 분류! 강아지 피하기','분류 '+c+'/'+total);
      bottomHint('[E] 줍기 → 맞는 함에 넣기 · 🐕 강아지 피하기 · [Esc]');
    }};
}



// =====================================================================
// 추가 미션 D. 제부도 바다 · 조개잡이 (조개10·게20·고기30만원, 잡은 만큼)
// =====================================================================
function makeSea(){
  const start={x:AREA.x+AREA.w/2,y:AREA.y+AREA.h-30};
  const p={x:start.x,y:start.y,face:1};
  let earned=0, started=false, hitFlash=0;
  // 잡을 대상: 조개(고정) 6, 게(이동) 4
  const prey=[];
  for(let i=0;i<6;i++) prey.push({k:'clam',em:'🦪',val:10,name:'조개',x:AREA.x+26+Math.random()*(AREA.w-52),y:AREA.y+50+Math.random()*(AREA.h-130),vx:0,vy:0,got:false});
  for(let i=0;i<4;i++){ const a=Math.random()*7; prey.push({k:'crab',em:'🦀',val:20,name:'게',x:AREA.x+26+Math.random()*(AREA.w-52),y:AREA.y+50+Math.random()*(AREA.h-130),vx:Math.cos(a)*26,vy:Math.sin(a)*26,got:false}); }
  const total=prey.length;
  // 상어(위험): 닿으면 처음으로. 자녀 많을수록 더 많음
  const sharks=[]; const nS=3+partyN;
  for(let i=0;i<nS;i++){ const a=Math.random()*7, sp=44+Math.random()*24; sharks.push({x:AREA.x+30+Math.random()*(AREA.w-60),y:AREA.y+70+Math.random()*(AREA.h-180),vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,f:Math.cos(a)>=0?1:-1}); }
  return {done:false, earned:0,
    onKey(k){ if(k==='space'||k==='e') started=true; },
    update(dt,t){
      if(!started){ if(keys.up||keys.down||keys.left||keys.right||keys.space){started=true;} else return; }
      if(hitFlash>0)hitFlash-=dt;
      const r=moveTD(p,dt,92); p.walk=r.mv;
      prey.forEach(c=>{ if(c.got)return; c.x+=c.vx*dt; c.y+=c.vy*dt;
        if(c.x<AREA.x+16||c.x>AREA.x+AREA.w-16)c.vx*=-1;
        if(c.y<AREA.y+34||c.y>AREA.y+AREA.h-14)c.vy*=-1;
        if(dist(p.x,p.y,c.x,c.y)<18){ c.got=true; earned+=c.val; setFlash('+'+c.val+'만원 '+c.name,'#2b8a3e'); }
      });
      sharks.forEach(s=>{ s.x+=s.vx*dt; s.y+=s.vy*dt;
        if(s.x<AREA.x+18||s.x>AREA.x+AREA.w-18){s.vx*=-1; s.f=s.vx>=0?1:-1;}
        if(s.y<AREA.y+38||s.y>AREA.y+AREA.h-16)s.vy*=-1;
        if(dist(p.x,p.y,s.x,s.y)<24){ p.x=start.x; p.y=start.y; p.walk=false; hitFlash=0.5; setFlash('🦈 상어에 물렸다! 처음으로','#c0392b'); }
      });
      if(prey.every(c=>c.got)){ this.earned=earned; this.done=true; }
    },
    draw(t){
      const g=ctx.createLinearGradient(0,AREA.y,0,AREA.y+AREA.h); g.addColorStop(0,'#7cc3d4'); g.addColorStop(1,'#3f86a0');
      ctx.fillStyle=g; ctx.fillRect(AREA.x,AREA.y,AREA.w,AREA.h);
      ctx.strokeStyle='rgba(255,255,255,.35)'; ctx.lineWidth=1.5;
      for(let i=0;i<7;i++){ const yy=AREA.y+24+i*((AREA.h-30)/7); ctx.beginPath();
        for(let xx=AREA.x;xx<AREA.x+AREA.w;xx+=14)ctx.lineTo(xx,yy+Math.sin((xx+t*60)/16)*2.4); ctx.stroke(); }
      prey.forEach(c=>{ if(!c.got) icon(c.em,c.x,c.y,18); });
      sharks.forEach(s=>{ ctx.save(); ctx.translate(s.x,s.y); if(s.f<0)ctx.scale(-1,1); icon('🦈',0,0,24); ctx.restore(); });
      if(hitFlash>0){ ctx.fillStyle='rgba(192,57,43,'+(hitFlash*0.5)+')'; ctx.fillRect(AREA.x,AREA.y,AREA.w,AREA.h); }
      drawParty(p.x,p.y,t); drawHero(p.x,p.y,40,p.face,p.walk,t);
      const got=prey.filter(c=>c.got).length;
      ctx.fillStyle='rgba(13,58,102,.85)'; rrect(CW/2-86,AREA.y+4,172,18,9); ctx.fill();
      ctx.fillStyle='#fff'; F(11,11,800); ctx.fillText('🦪🦀 '+got+'/'+total+' · 💰 '+earned+'만원',CW/2,AREA.y+13);
      if(!started){
        ctx.fillStyle='rgba(8,18,28,.72)'; ctx.fillRect(0,0,CW,CH);
        const cx=CW/2; let y=CH*0.3;
        ctx.fillStyle='#ffe066'; F(18,18,800); ctx.fillText('제부도 바다 · 조개잡이',cx,y); y+=30;
        ctx.fillStyle='#fff'; F(13,13,700);
        ctx.fillText('🦈 상어를 피해서!',cx,y); y+=22;
        ctx.fillText('물리면 처음으로 돌아가요',cx,y); y+=26;
        ctx.fillStyle='#ffd45e'; F(13,13,800);
        ctx.fillText('🦪 조개(10만원) · 🦀 게(20만원)',cx,y); y+=22;
        ctx.fillText('전부 다 잡으면 미션 성공!',cx,y); y+=30;
        ctx.fillStyle='#fff'; F(13,13,800);
        if(Math.floor(t*1.5)%2) ctx.fillText('▶ 방향키 또는 화면 탭으로 시작',cx,y);
      }
      topBar('🌊 제부도 바다 · 조개잡이','상어 피해 조개·게 다 잡기!','잡기 '+got+'/'+total);
      bottomHint('헤엄쳐 잡기 · 🦈 상어 피하기 · 다 잡으면 성공 · [Esc]');
    }};
}

function makeTrashPick(){
  const start={x:AREA.x+AREA.w/2,y:AREA.y+AREA.h-28};
  const p={x:start.x,y:start.y,face:1};
  const ems=['🥤','🍌','🧴','📦','🗞️','🥫','🧃','🍙'];
  const bin={x:AREA.x+AREA.w/2,y:AREA.y+44,r:24};
  let trash=[], near=-1, started=false, timeLeft=30, hitCd=0, hitFlash=0;
  function reset(msg){
    trash=[]; for(let i=0;i<8;i++){ trash.push({x:AREA.x+26+Math.random()*(AREA.w-52),y:AREA.y+92+Math.random()*(AREA.h*0.46),em:ems[i%ems.length],got:false}); }
    p.x=start.x; p.y=start.y; timeLeft=30; near=-1;
    if(msg) setFlash(msg,'#c0392b');
  }
  reset();
  const dogs=[]; for(let i=0;i<2;i++){ const a=Math.random()*7, sp=58+Math.random()*16; dogs.push({x:AREA.x+40+Math.random()*(AREA.w-80),y:AREA.y+100+Math.random()*(AREA.h*0.42),vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,f:Math.cos(a)>=0?1:-1}); }   // 🐕 무서운 강아지 2마리
  return {done:false,
    onKey(k){ if(k==='space'||k==='e') started=true;
      if(k==='e'&&near>=0&&!trash[near].got){ trash[near].got=true; setFlash('주웠다!','#2b8a3e'); } },
    update(dt,t){
      if(!started){ if(keys.up||keys.down||keys.left||keys.right||keys.space){started=true;} else return; }
      if(hitCd>0)hitCd-=dt; if(hitFlash>0)hitFlash-=dt;
      timeLeft-=dt; if(timeLeft<=0){ reset('⏰ 시간 초과! 다시 도전'); return; }
      const r=moveTD(p,dt,80); p.walk=r.mv;
      near=-1; trash.forEach((s,i)=>{ if(!s.got&&dist(p.x,p.y,s.x,s.y)<20)near=i; });
      const all=trash.every(s=>s.got);
      if(all&&dist(p.x,p.y,bin.x,bin.y)<bin.r-2) this.done=true;
      dogs.forEach(s=>{ s.x+=s.vx*dt; s.y+=s.vy*dt;
        if(s.x<AREA.x+18||s.x>AREA.x+AREA.w-18){s.vx*=-1; s.f=s.vx>=0?1:-1;}
        if(s.y<AREA.y+90||s.y>AREA.y+AREA.h*0.62)s.vy*=-1;
        if(dist(p.x,p.y,s.x,s.y)<24 && hitCd<=0){ hitCd=1.1; hitFlash=0.5;
          money=Math.max(0,money-100); saveExtra();
          const dx=p.x-s.x,dy=p.y-s.y,d=Math.hypot(dx,dy)||1; p.x=clamp(p.x+dx/d*38,AREA.x+16,AREA.x+AREA.w-16); p.y=clamp(p.y+dy/d*38,AREA.y+100,AREA.y+AREA.h-14);
          setFlash('🐕 물렸다! -100만원','#c0392b'); } });
    },
    draw(t){ fieldBg('#cfe0d6','#a9cabb');
      const all=trash.every(s=>s.got);
      ctx.fillStyle=all?'rgba(43,138,62,.22)':'rgba(120,120,120,.18)'; ctx.beginPath();ctx.arc(bin.x,bin.y,bin.r,0,7);ctx.fill();
      icon('♻️',bin.x,bin.y-2,22); F(9,9,800);ctx.fillStyle='#0d3a66';ctx.fillText('수거함',bin.x,bin.y+16);
      trash.forEach((s,i)=>{ if(!s.got){ icon(s.em,s.x,s.y,18);
        if(i===near){ctx.fillStyle='#0d3a66';F(9,9,800);ctx.fillText('[E] 줍기',s.x,s.y-14);} } });
      dogs.forEach(s=>{ ctx.save(); ctx.translate(s.x,s.y); if(s.f<0)ctx.scale(-1,1); icon('🐕',0,0,24); ctx.restore(); icon('💢',s.x+10,s.y-12,12); });
      drawParty(p.x,p.y,t); ctx.save(); if(hitFlash>0&&Math.floor(t*16)%2)ctx.globalAlpha=.5; drawHero(p.x,p.y,40,p.face,p.walk,t); ctx.restore();
      const c=trash.filter(s=>s.got).length;
      const lowT=timeLeft<=8;
      ctx.fillStyle=lowT?'#ff5252':'#0d3a66'; F(13,13,800); ctx.fillText('⏱ '+Math.ceil(Math.max(0,timeLeft))+'초 · 쓰레기 '+c+'/8',CW/2,AREA.y+13);
      if(!started){
        ctx.fillStyle='rgba(8,18,28,.74)'; ctx.fillRect(0,0,CW,CH);
        const cx=CW/2; let y=CH*0.28;
        ctx.fillStyle='#ffe066'; F(15,15,800); ctx.fillText('동탄호수공원 · 쓰레기 줍기',cx,y); y+=28;
        ctx.fillStyle='#fff'; F(13,13,700);
        ctx.fillText('30초 안에 쓰레기 8개를 주워(E)',cx,y); y+=22;
        ctx.fillText('♻️ 수거함에 모으면 성공!',cx,y); y+=24;
        ctx.fillStyle='#ff9a6b'; F(12.5,12.5,800); ctx.fillText('🐕 무서운 강아지 조심! 물리면 -100만원',cx,y); y+=26;
        ctx.fillStyle='#fff'; F(13,13,800);
        if(Math.floor(t*1.5)%2) ctx.fillText('▶ 방향키 또는 화면 탭으로 시작',cx,y);
      }
      topBar('🗑️ 동탄호수공원 · 쓰레기 줍기','30초 안에 쓰레기 8개! 🐕 물리면 -100만원','쓰레기 '+c+'/8');
      bottomHint('방향키 이동 · [E] 줍기 · 🐕 강아지 피하기 · [Esc]'); }};
}
const FACT={birth:makeBirth,school:makeSchool,youth:makeYouth,marry:makeMarry,home:makeHome,old:makeOld,plant:makePlant,kimchi:makeKimchi,trash:makeTrash,sea:makeSea,trash2:makeTrashPick};

 const factory=FACT[key];if(!factory)throw new Error('알 수 없는 미션입니다.');
 const game=factory();setMusic('mission');
 function release(){for(const k of Object.keys(keys))keys[k]=0}
 return {
  update(dt,t){lastDt=dt;if(!game.done)game.update(dt,t)},
  draw(t){ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';game.draw(t);drawFlash(lastDt);ctx.restore()},
  keyDown(k){if(!(k in keys))return;ensureAudio();if(!keys[k])game.onKey?.(k);keys[k]=1},
  keyUp(k){if(k in keys)keys[k]=0},
  tap(){ensureAudio();game.onKey?.('space')},
  release,toggleMusic,get done(){return game.done},get earned(){return game.earned},get money(){return money},
  dispose(){release();if(musicTimer)clearInterval(musicTimer);try{window.speechSynthesis?.cancel();actx?.close()?.catch(()=>{})}catch{}}
 };
}
