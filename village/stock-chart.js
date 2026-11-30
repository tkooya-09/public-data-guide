export const STOCK_DURATION=6000;

// A fictional market: the animated path ends at the game's settled multiplier.
export function createStockChart(canvas,{random=Math.random,reducedMotion=false}={}){
 const ctx=canvas.getContext('2d'),COUNT=96,STEP=130;
 let phase='idle',history=[],path=[],startTime=0,lastTime=0,idleTime=0,price=100,progress=0,lastDraw=-Infinity;
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 function next(value){return clamp(value+(100-value)*.055+(random()-.5)*2.3,93,107)}
 function reset(now=performance.now()){
  phase='idle';history=[100];for(let i=1;i<=COUNT;i++)history.push(next(history.at(-1)));
  price=history.at(-1);progress=0;lastTime=now;idleTime=0;lastDraw=-Infinity;
 }
 function start(multiplier,now=performance.now()){
  const target=100*clamp(Number(multiplier)||1,.1,4),noise=[0];
  for(let i=1;i<=COUNT;i++)noise.push(noise.at(-1)+(random()-.5)*5);
  path=Array.from({length:COUNT+1},(_,i)=>{
   const t=i/COUNT,bridge=noise[i]-noise.at(-1)*t,envelope=Math.sin(Math.PI*t);
   return Math.max(8,100+(target-100)*t+bridge+envelope*(Math.sin(t*27)*8+Math.sin(t*61)*3));
  });
  path[0]=100;path[COUNT]=target;phase='trading';startTime=now;lastTime=now;progress=0;price=100;lastDraw=-Infinity;
 }
 function draw(values,now){
  const bounds=canvas.getBoundingClientRect(),w=Math.max(220,Math.round(bounds.width)),h=Math.max(140,Math.round(bounds.height)),ratio=Math.min(globalThis.devicePixelRatio||1,2);
  if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)}
  ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);ctx.fillStyle='#143e39';ctx.fillRect(0,0,w,h);
  const left=12,right=w-47,top=17,bottom=h-28,pw=right-left,ph=bottom-top;
  const lo=Math.min(100,...values),hi=Math.max(100,...values),pad=Math.max(5,(hi-lo)*.18),min=lo-pad,max=hi+pad;
  const y=v=>bottom-(v-min)/(max-min)*ph,x=i=>left+i/COUNT*pw;
  ctx.font='11px system-ui';ctx.textBaseline='middle';ctx.textAlign='left';ctx.lineWidth=1;
  for(let i=0;i<=4;i++){const yy=top+ph*i/4;ctx.strokeStyle='#d7eee518';ctx.beginPath();ctx.moveTo(left,yy);ctx.lineTo(right,yy);ctx.stroke();ctx.fillStyle='#a3c6ba';ctx.fillText((max-(max-min)*i/4).toFixed(0),right+7,yy)}
  for(let i=0;i<=4;i++){const xx=left+pw*i/4;ctx.strokeStyle='#d7eee50d';ctx.beginPath();ctx.moveTo(xx,top);ctx.lineTo(xx,bottom);ctx.stroke()}
  ctx.strokeStyle='#ffe2a35c';ctx.setLineDash([3,4]);ctx.beginPath();ctx.moveTo(left,y(100));ctx.lineTo(right,y(100));ctx.stroke();ctx.setLineDash([]);
  ctx.fillStyle='#c8dcd0';ctx.font='10px "Malgun Gothic","Noto Sans CJK KR",sans-serif';ctx.textAlign='left';ctx.fillText('기준 100',left+4,y(100)-7);
  const rising=price>=100,accent=rising?'#ffb197':'#86c9ff';
  // Four price samples form each candle; the newest wick grows with every frame.
  for(let i=0;i<values.length-1;i+=4){
   const chunk=values.slice(i,Math.min(i+5,values.length)),open=chunk[0],close=chunk.at(-1),xx=x(i+Math.min(4,chunk.length-1)/2),cw=Math.max(3,pw/24*.55);
   ctx.strokeStyle=ctx.fillStyle=close>=open?'#f4a58e':'#79b7e7';ctx.globalAlpha=.65;ctx.lineWidth=1;
   ctx.beginPath();ctx.moveTo(xx,y(Math.max(...chunk)));ctx.lineTo(xx,y(Math.min(...chunk)));ctx.stroke();ctx.fillRect(xx-cw/2,Math.min(y(open),y(close)),cw,Math.max(1.5,Math.abs(y(open)-y(close))));
  }
  ctx.globalAlpha=1;
  const endIndex=phase==='idle'?COUNT:progress*COUNT,lastX=x(endIndex),lastY=y(price),gradient=ctx.createLinearGradient(0,top,0,bottom);gradient.addColorStop(0,rising?'#ffb19724':'#86c9ff24');gradient.addColorStop(1,'#143e3900');
  ctx.beginPath();values.forEach((v,i)=>{const xx=x(i===values.length-1?endIndex:i);if(i===0)ctx.moveTo(xx,y(v));else ctx.lineTo(xx,y(v))});ctx.lineTo(lastX,bottom);ctx.lineTo(left,bottom);ctx.closePath();ctx.fillStyle=gradient;ctx.fill();
  ctx.beginPath();values.forEach((v,i)=>{const xx=x(i===values.length-1?endIndex:i);if(i===0)ctx.moveTo(xx,y(v));else ctx.lineTo(xx,y(v))});ctx.strokeStyle=accent;ctx.lineWidth=2.3;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke();
  const pulse=reducedMotion||phase==='result'?7:7+Math.sin(now*.005)*2;ctx.fillStyle=accent+'22';ctx.beginPath();ctx.arc(lastX,lastY,pulse,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff8df';ctx.beginPath();ctx.arc(lastX,lastY,3.5,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle=accent+'66';ctx.lineWidth=1;ctx.setLineDash([2,4]);ctx.beginPath();ctx.moveTo(lastX,lastY);ctx.lineTo(right,lastY);ctx.stroke();ctx.setLineDash([]);
  ctx.fillStyle=accent;ctx.beginPath();ctx.roundRect(right+3,clamp(lastY-10,4,h-23),42,20,5);ctx.fill();ctx.fillStyle='#163e39';ctx.font='700 10px system-ui';ctx.textAlign='center';ctx.fillText(price.toFixed(1),right+24,clamp(lastY,14,h-13));
  ctx.fillStyle='#91b7a7';ctx.font='10px "Malgun Gothic","Noto Sans CJK KR",sans-serif';ctx.textAlign='left';ctx.fillText(phase==='idle'?'모의 시세 흐름':'매수',left,h-11);ctx.textAlign='right';ctx.fillText(phase==='idle'?'지금':phase==='result'?'거래 완료':Math.max(1,Math.ceil((1-progress)*6))+'초 남음',right,h-11);
 }
 function tick(now){
  const dt=clamp(now-lastTime,0,100);lastTime=now;let values;
  if(phase==='idle'){
   idleTime+=dt;while(idleTime>=STEP){idleTime-=STEP;history.shift();history.push(next(history.at(-1)))}
   values=history.slice();price=history.at(-2)+(history.at(-1)-history.at(-2))*(idleTime/STEP);values[COUNT]=price;
  }else{
   progress=clamp((now-startTime)/STOCK_DURATION,0,1);const index=progress*COUNT,whole=Math.floor(index);
   price=whole===COUNT?path[COUNT]:path[whole]+(path[whole+1]-path[whole])*(index-whole);
   values=path.slice(0,whole+1);if(whole<COUNT)values.push(price);if(progress===1)phase='result';
  }
  if(!reducedMotion||now-lastDraw>=180||phase==='result'){draw(values,now);lastDraw=now}
  return {phase,price,progress};
 }
 reset();return {reset,start,tick};
}
