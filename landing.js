// Old mission bookmarks continue in the 3D village. Portraits are static captures
// of the playable models, so the first page does not need a WebGL context.
const legacyMission=new URLSearchParams(location.search).get('villageMission');
const missions=['birth','school','youth','marry','home','old','kimchi','trash','plant','sea','trash2'];
if(missions.includes(legacyMission))location.replace('village/?from='+encodeURIComponent(legacyMission));
for(const img of document.querySelectorAll('.portrait img')){
 function fallback(){img.hidden=true;img.closest('.portrait').classList.remove('is-ready')}
 img.addEventListener('error',fallback);
 if(img.complete&&!img.naturalWidth)fallback();
}

const heroCards=[...document.querySelectorAll('[data-hero]')];
const startLink=document.getElementById('play-3d');
function selectHero(id){
 const selected=heroCards.find(card=>card.dataset.hero===id);
 if(!selected)return;
 for(const card of heroCards){
  const active=card===selected;
  card.setAttribute('aria-pressed',String(active));
  card.querySelector('.hero-check').textContent=active?'✓ 선택했어요':'선택하기';
 }
 startLink.href='village/?v=treasures-57&hero='+encodeURIComponent(id);
 startLink.textContent=selected.dataset.name+'와 은행 지키기';
 document.querySelector('.start-note').textContent=selected.dataset.name+' 선택 완료! 시작 버튼을 눌러 출발해요.';
}
for(const card of heroCards)card.addEventListener('click',()=>selectHero(card.dataset.hero));
try{selectHero(localStorage.getItem('hwaseong:village:character'))}catch{}

try{
 const saved=JSON.parse(localStorage.getItem('hwaseong:defense:v1'));
 if(saved&&Number.isFinite(saved.time)&&Array.isArray(saved.owned)){
  document.getElementById('continue-game').hidden=false;
  const note=document.getElementById('continue-info'),money=Number((localStorage.getItem('bigdata:welfare-extra:v3b1')||'2000').split('|')[0]);
  note.hidden=false;note.textContent='최근 진행 · '+(Number.isFinite(money)?money:0).toLocaleString('ko-KR')+'만원 · 친구 '+(saved.guardians?.length??saved.owned.length)+'명 · 같은 브라우저에서 이어해요';
 }
}catch{}
