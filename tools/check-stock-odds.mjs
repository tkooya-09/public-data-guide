import assert from 'node:assert/strict';
import {createWallet} from '../village/wallet.js';
function trade(count,r){const values=new Map([['bigdata:welfare-extra:v3b1','100000|0|3|0|0|0'],['hwaseong:village:bank',JSON.stringify({investments:count,jackpot:20})]]);return createWallet({getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)},{random:()=>r}).invest(.5);}
// Stratified deterministic rolls exercise each complete distribution, excluding the scheduled jackpot turn.
for(const [count,expected] of [[1,.5],[5,.4],[10,.3],[15,.25]]){let wins=0;for(let i=0;i<1000;i++)if(trade(count,(i+.5)/1000).multiplier>1)wins++;assert.equal(wins,expected*1000);assert.equal(trade(count,.999).multiplier,.3);console.log('PASS: ordinary rise probability',expected*100+'%','at investment',count+1);}
assert.equal(trade(19,.99).multiplier,3);console.log('PASS: scheduled lucky rise and existing payoff multipliers preserved.');
