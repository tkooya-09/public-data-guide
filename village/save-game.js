export const CHECKPOINT_KEY='hwaseong:village:checkpoint:v1';
export const POSITION_KEY='hwaseong:village:position:v1';
export const SAVE_KEYS=['bigdata:welfare-extra:v3b1','bigdata:welfare-quest:v3b1','hwaseong:village:bank','hwaseong:village:mission-clear-counts:v1','hwaseong:defense:v1','hwaseong:village:character',POSITION_KEY];
export function readCheckpoint(storage){
 try{const s=JSON.parse(storage.getItem(CHECKPOINT_KEY));if(s?.version!==1||!Number.isFinite(s.savedAt)||!s.data||!Number.isFinite(s.summary?.money)||!Number.isInteger(s.summary?.guards)||!SAVE_KEYS.every(k=>s.data[k]===null||typeof s.data[k]==='string'))return null;return s}catch{return null}
}
export function writeCheckpoint(storage,summary){
 const record={version:1,savedAt:Date.now(),summary,data:Object.fromEntries(SAVE_KEYS.map(k=>[k,storage.getItem(k)]))};
 const text=JSON.stringify(record);storage.setItem(CHECKPOINT_KEY,text);
 if(storage.getItem(CHECKPOINT_KEY)!==text)throw Error('Save unavailable');return record;
}
export function restoreCheckpoint(storage){const saved=readCheckpoint(storage);if(!saved)throw Error('Invalid save');storage.restore(saved.data,SAVE_KEYS);return saved}
export function createSavePanel({storage,onSave,onRestore,onHome,doc=document}){
 const dialog=doc.createElement('dialog');dialog.className='defense-dialog save-dialog';dialog.setAttribute('aria-label','게임 저장과 불러오기');
 const title=doc.createElement('h2');title.textContent='저장 · 이어하기';const info=doc.createElement('p');info.textContent='금액·동물·강화·배치·미션·침입 진행을 자동 저장해요. 수동 저장을 하면 그 시점으로 돌아갈 수 있어요. 같은 기기와 브라우저에 저장됩니다.';
 const status=doc.createElement('p');status.setAttribute('role','status');
 const button=(text,fn)=>{const b=doc.createElement('button');b.type='button';b.textContent=text;b.onclick=fn;return b};
 const refresh=()=>{const s=readCheckpoint(storage);status.textContent=s?'마지막 수동 저장: '+new Date(s.savedAt).toLocaleString('ko-KR')+' · '+s.summary.money.toLocaleString('ko-KR')+'만원 · 친구 '+s.summary.guards+'명':'수동 저장 기록이 없어요. 지금 저장해보세요.';load.disabled=!s};
 const save=()=>{try{onSave();refresh();status.textContent='저장 완료! '+status.textContent;return true}catch{status.textContent='저장하지 못했어요. 브라우저 저장 공간과 설정을 확인해주세요.';return false}};
 const load=button('저장한 시점으로 돌아가기',()=>{if(!confirm('마지막 수동 저장 시점으로 돌아갈까요? 그 이후 획득한 돈과 동물, 진행 상황은 되돌아갑니다.'))return;try{onRestore()}catch{status.textContent='저장 기록을 불러오지 못했어요. 현재 게임은 유지됩니다.'}});
 const close=button('게임으로 돌아가기',()=>dialog.close());dialog.append(title,info,status,button('지금 저장',save),load,button('저장하고 시작화면으로',()=>{if(save())onHome()}),close);doc.body.append(dialog);
 return {open(){refresh();dialog.showModal()},get isOpen(){return dialog.open}};
}
