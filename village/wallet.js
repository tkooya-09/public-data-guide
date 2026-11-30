const KEY='bigdata:welfare-extra:v3b1';
const BANK_KEY='hwaseong:village:bank';
const DEFAULT=['2000','0','3','0','0','0'];
const safeMoney=v=>Number.isFinite(Number(v))?Math.max(0,Math.min(9e12,Math.round(Number(v)))):2000;
export function createWallet(storage,{random=Math.random}={}){
 let extra=DEFAULT.slice(),elapsed=0,investments=0,jackpot=0;
 try{const saved=storage.getItem(KEY);if(saved)extra=saved.split('|');const b=JSON.parse(storage.getItem(BANK_KEY));if(b&&Number.isSafeInteger(b.investments)&&b.investments>=0){investments=b.investments;jackpot=Number(b.jackpot)||0}}catch{}
 let money=safeMoney(extra[0]);const listeners=new Set();
 function subscribe(listener){listeners.add(listener);listener(money);return ()=>listeners.delete(listener)}
 function save(){extra[0]=String(money);try{storage.setItem(KEY,extra.join('|'))}catch{}}
 function setMoney(value){money=safeMoney(value);save();for(const listener of listeners)listener(money);return money}
 function toggleSavings(){extra[3]=Number(extra[3])?'0':'1';elapsed=0;save();return !!Number(extra[3])}
 function tick(dt){
  if(!Number(extra[3]))return 0;elapsed+=Math.max(0,Math.min(dt,.1));
  if(elapsed<6)return 0;elapsed-=6;const interest=Math.round(money*.001);if(interest)setMoney(money+interest);return interest;
 }
 function invest(ratio){
  if(![.25,.5,1].includes(ratio))return {error:'투자 비율을 선택해주세요.'};
  const amount=Math.floor((money-100)*ratio);if(money<=100||amount<=0)return {error:'수수료 100만원과 투자할 지원금이 필요해요.'};
  const before=money;investments++;
  if(investments%20===1||jackpot<investments&&Math.floor((jackpot-1)/20)!==Math.floor((investments-1)/20))jackpot=Math.floor((investments-1)/20)*20+1+Math.floor(random()*20);
  const win=Math.max(.25,.5-.1*Math.floor(((investments-1)%20)/5)),weights=[win*.27,win*.73,(1-win)*.30,(1-win)*.45,(1-win)*.25];
  const values=[2,1.5,1,.6,.3],names=['크게 올랐어요!','시세가 올랐어요!','시세가 그대로예요.','시세가 내렸어요.','시세가 많이 내렸어요.'];
  let pick=4,r=random(),sum=0;for(let i=0;i<weights.length;i++){sum+=weights[i];if(r<sum){pick=i;break}}
  const multiplier=investments===jackpot?3:values[pick],label=investments===jackpot?'행운의 상승!':names[pick];
  // Settle once before the result animation so closing the window cannot cancel a trade.
  setMoney(money-100-amount+Math.round(amount*multiplier));
  try{storage.setItem(BANK_KEY,JSON.stringify({investments,jackpot}))}catch{}
  return {amount,multiplier,label,change:money-before,balance:money};
 }
 return {subscribe,setMoney,toggleSavings,tick,invest,get money(){return money},get companions(){return Math.max(0,Math.min(3,Number(extra[1])||0))},get savings(){return !!Number(extra[3])}};
}
