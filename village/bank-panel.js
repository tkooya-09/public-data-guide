import {createStockChart,STOCK_DURATION} from './stock-chart.js?v=7';

export function createBankPanel({wallet,onOpen,onClose}){
 const $=id=>document.getElementById(id),panel=$('bank-menu'),ratios=[...panel.querySelectorAll('[data-bank-ratio]')];
 const reducedMotion=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 const chart=createStockChart($('stock-chart'),{reducedMotion});
 let ratio=.5,busyUntil=0,result=null,lastMoney=-1,balanceBefore=0,lastUi=-Infinity;
 const format=n=>n.toLocaleString('ko-KR')+'만원';
 const signed=n=>(n>=0?'+':'−')+format(Math.abs(n));
 function isolate(on){for(const el of document.body.children)if(!['bank-menu','loading'].includes(el.id)&&el.tagName!=='SCRIPT')el.inert=on}
 function refresh(){
  $('bank-balance').textContent=format(busyUntil?balanceBefore:wallet.money);lastMoney=wallet.money;
  $('bank-invest').textContent=busyUntil?'거래 진행 중…':'투자 시작 · '+format(Math.max(0,Math.floor((wallet.money-100)*ratio)));
  $('bank-invest').disabled=!!busyUntil||wallet.money<=100;
  $('bank-saving-toggle').textContent=wallet.savings?'적금 해지하기':'적금 가입하기';$('bank-saving-toggle').setAttribute('aria-pressed',String(wallet.savings));
  $('bank-saving-toggle').disabled=!!busyUntil;
  $('bank-stock-tab').disabled=$('bank-savings-tab').disabled=!!busyUntil;
  $('bank-saving-status').textContent=wallet.savings?'가입 중 · 산책하는 동안 이자가 쌓여요':'아직 가입하지 않았어요';
  ratios.forEach(b=>{b.setAttribute('aria-pressed',String(Number(b.dataset.bankRatio)===ratio));b.disabled=!!busyUntil});
 }
 function open(){panel.hidden=false;busyUntil=0;result=null;lastUi=-Infinity;chart.reset();$('bank-result').textContent='투자 비율을 고르고, 움직이는 차트를 지켜보세요!';isolate(true);onOpen?.();refresh();tick(performance.now());$('bank-close').focus()}
 function close(){if(panel.hidden)return;busyUntil=0;panel.hidden=true;isolate(false);onClose?.()}
 function tick(now){
  if(panel.hidden)return;const state=chart.tick(now);
  if(busyUntil&&now>=busyUntil){busyUntil=0;lastUi=-Infinity;$('bank-result').textContent=result.label+' '+signed(result.change)+' (수수료 포함)';refresh()}
  else if(wallet.money!==lastMoney)refresh();
  if(now-lastUi>=100){
   lastUi=now;const percent=state.price-100,trend=percent>0?'up':percent<0?'down':'flat';
   $('stock-quote').dataset.trend=trend;$('stock-price').textContent=state.price.toFixed(1);$('stock-change').textContent=(percent>=0?'+':'−')+Math.abs(percent).toFixed(1)+'%';
   $('stock-status').textContent=busyUntil?'거래 중 · '+Math.max(1,Math.ceil((busyUntil-now)/1000))+'초':state.phase==='result'?'거래 완료':'모의 시세';
   $('stock-progress').style.width=(state.progress*100)+'%';
   if(result&&!result.error){const change=busyUntil?Math.round(result.amount*state.price/100)-result.amount-100:result.change;$('stock-pnl').textContent=(busyUntil?'예상 손익 ':'최종 손익 ')+signed(change);$('stock-pnl').dataset.trend=change>=0?'up':'down'}
   else{$('stock-pnl').textContent='상승은 빨강 · 하락은 파랑';$('stock-pnl').dataset.trend='flat'}
   if(busyUntil)$('bank-invest').textContent='차트 움직이는 중 · '+Math.max(1,Math.ceil((busyUntil-now)/1000))+'초';
  }
 }
 for(const button of ratios)button.onclick=()=>{ratio=Number(button.dataset.bankRatio);refresh()};
 $('bank-invest').onclick=()=>{
  if(busyUntil)return;balanceBefore=wallet.money;result=wallet.invest(ratio);if(result.error){$('bank-result').textContent=result.error;return}
  const now=performance.now();busyUntil=now+STOCK_DURATION;lastUi=-Infinity;chart.start(result.multiplier,now);$('bank-result').textContent=format(result.amount)+' 매수! 6초 동안 시세가 움직여요.';refresh();tick(now);
 };
 $('bank-saving-toggle').onclick=()=>{const on=wallet.toggleSavings();$('bank-result').textContent=on?'적금에 가입했어요. 산책하며 지원금을 차곡차곡 모아봐요!':'적금을 해지했어요. 모은 지원금은 그대로 보관돼요.';refresh()};
 $('bank-close').onclick=close;
 function keyDown(e){
  if(e.key==='Escape'){e.preventDefault();close();return}
  if(e.key==='Tab'){const buttons=[...panel.querySelectorAll('button')].filter(b=>!b.disabled&&(b.getClientRects?b.getClientRects().length>0:!b.hidden));if(e.shiftKey&&document.activeElement===buttons[0]){e.preventDefault();buttons.at(-1)?.focus()}else if(!e.shiftKey&&document.activeElement===buttons.at(-1)){e.preventDefault();buttons[0]?.focus()}}
 }
 return {open,close,tick,keyDown,isOpen:()=>!panel.hidden};
}
