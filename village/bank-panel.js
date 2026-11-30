export function createBankPanel({wallet,onOpen,onClose}){
 const $=id=>document.getElementById(id),panel=$('bank-menu'),ratios=[...panel.querySelectorAll('[data-bank-ratio]')];
 let ratio=.5,busyUntil=0,result=null,lastMoney=-1;
 const format=n=>n.toLocaleString('ko-KR')+'만원';
 function isolate(on){for(const el of document.body.children)if(!['bank-menu','loading'].includes(el.id)&&el.tagName!=='SCRIPT')el.inert=on}
 function refresh(){
  $('bank-balance').textContent=format(wallet.money);lastMoney=wallet.money;
  $('bank-invest').textContent='주식 체험 · '+format(Math.max(0,Math.floor((wallet.money-100)*ratio)));
  $('bank-invest').disabled=!!busyUntil||wallet.money<=100;
  $('bank-saving-toggle').textContent=wallet.savings?'적금 해지하기':'적금 가입하기';$('bank-saving-toggle').setAttribute('aria-pressed',String(wallet.savings));
  $('bank-saving-status').textContent=wallet.savings?'가입 중 · 산책하는 동안 이자가 쌓여요':'아직 가입하지 않았어요';
  ratios.forEach(b=>{b.setAttribute('aria-pressed',String(Number(b.dataset.bankRatio)===ratio));b.disabled=!!busyUntil});
 }
 function open(){panel.hidden=false;busyUntil=0;result=null;$('bank-result').textContent='어서 오세요! 모은 지원금으로 주식과 적금을 체험해 보세요.';isolate(true);onOpen?.();refresh();$('bank-close').focus()}
 function close(){if(panel.hidden)return;busyUntil=0;panel.hidden=true;isolate(false);onClose?.()}
 function tick(now){if(panel.hidden)return;if(busyUntil&&now>=busyUntil){busyUntil=0;$('bank-result').textContent=result.label+' '+(result.change>=0?'+':'−')+format(Math.abs(result.change))+' (수수료 포함)';refresh()}else if(wallet.money!==lastMoney)refresh()}
 for(const button of ratios)button.onclick=()=>{ratio=Number(button.dataset.bankRatio);refresh()};
 $('bank-invest').onclick=()=>{
  if(busyUntil)return;result=wallet.invest(ratio);if(result.error){$('bank-result').textContent=result.error;return}
  busyUntil=performance.now()+1800;$('bank-result').textContent='시세를 확인하고 있어요…';refresh();
 };
 $('bank-saving-toggle').onclick=()=>{const on=wallet.toggleSavings();$('bank-result').textContent=on?'적금에 가입했어요. 산책하며 지원금을 차곡차곡 모아봐요!':'적금을 해지했어요. 모은 지원금은 그대로 보관돼요.';refresh()};
 $('bank-close').onclick=close;
 function keyDown(e){
  if(e.key==='Escape'){e.preventDefault();close();return}
  if(e.key==='Tab'){const buttons=[...panel.querySelectorAll('button')].filter(b=>!b.disabled);if(e.shiftKey&&document.activeElement===buttons[0]){e.preventDefault();buttons.at(-1).focus()}else if(!e.shiftKey&&document.activeElement===buttons.at(-1)){e.preventDefault();buttons[0].focus()}}
 }
 return {open,close,tick,keyDown,isOpen:()=>!panel.hidden};
}
