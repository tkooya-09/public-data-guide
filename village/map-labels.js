// Callouts share the same map coordinates as the buildings and their entrances.
const SHORT=['행정복지','학교','청년센터','웨딩홀','주거상담','노인복지','행복복지','자원순환','여울공원','제부도','호수공원'];
export function createMapLabels(destinations){
 let cachedKey='',cached=[];
 const title=(d,large)=>large?(d.kind==='bank'?'은행 · 방어 목표':d.label):d.kind==='mission'?SHORT[d.index]:d.kind==='bank'?'은행':d.kind==='shop'?'상점':d.key.startsWith('gtx-')?'GTX역':d.key.startsWith('goal-')?'아파트':d.key.startsWith('tomb-')?'융건릉':d.label.replace('해안 ','');
 function layout(c,width,height,large,project,selected){
  const compact=width<175,key=[width,height,large,compact?selected?.key:''].join(':');
  if(key===cachedKey)return cached;
  const font=large?Math.max(10,Math.min(18,width/27,height/30)):14,row=font+(large?6:8),gap=large?2:3;
  c.font='700 '+font+'px "Malgun Gothic","Noto Sans CJK KR",sans-serif';
  const visible=compact?destinations.filter(d=>d===selected||d.kind==='bank'||d.kind==='shop'||d.key.startsWith('tomb-')||d.key.startsWith('gtx-')):destinations;
  const boxes=[];
  for(const left of [true,false]){
   const lane=visible.filter(d=>(d.mapX<480)===left).map(d=>{
    const [px,py]=project(d.mapX,d.mapY);let text=title(d,large),max=width/2-12;
    while(c.measureText(text).width+14>max&&text.length>2)text=text.slice(0,-1);
    const w=c.measureText(text).width+14;
    return {key:d.key,d,text,font,x:left?5:width-w-5,y:py-row/2,w,h:row,px,py};
   }).sort((a,b)=>a.py-b.py||a.px-b.px);
   let floor=large?24:18;
   for(const b of lane){b.y=Math.max(floor,Math.min(height-row-6,b.y));floor=b.y+row+gap}
   let ceiling=height-6;
   for(let i=lane.length-1;i>=0;i--){const b=lane[i];b.y=Math.min(b.y,ceiling-row);ceiling=b.y-gap}
   boxes.push(...lane);
  }
  cachedKey=key;cached=boxes;return boxes;
 }
 function draw(c,width,height,large,project,selected,progress){
  const boxes=layout(c,width,height,large,project,selected);
  const color=d=>d===selected?'#ae701a':d.kind==='bank'?'#246c61':d.kind==='mission'?(progress[d.index]?'#39785a':'#a15f43'):'#4b7186';
  c.save();c.lineWidth=1;
  for(const b of boxes){c.strokeStyle=color(b.d)+'99';c.beginPath();c.moveTo(b.px,b.py);c.lineTo(Math.max(b.x,Math.min(b.x+b.w,b.px)),b.y+b.h/2);c.stroke()}
  for(const d of destinations){
   const [x,y]=project(d.mapX,d.mapY);c.fillStyle=color(d);c.strokeStyle='#fffdf0';c.lineWidth=1.5;c.beginPath();c.arc(x,y,large?4.5:3.5,0,Math.PI*2);c.fill();c.stroke();
  }
  for(const b of boxes){
   const chosen=b.d===selected;c.fillStyle=chosen?'#ffe6a3':'#fffdf3ee';c.strokeStyle=chosen?'#b9832b':'#d3dec8';c.beginPath();c.roundRect(b.x,b.y,b.w,b.h,7);c.fill();c.stroke();
   c.fillStyle=color(b.d);c.font='700 '+b.font+'px "Malgun Gothic","Noto Sans CJK KR",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(b.text,b.x+b.w/2,b.y+b.h/2+.5);
  }
  c.restore();return boxes;
 }
 return {draw};
}

// Draw last so guardians, terrain highlights and raid markers cannot hide the objective.
export function drawBankGoal(c,x,y,large,hp=100,tiny=false){
 const r=tiny?5:large?15:10;c.save();c.translate(x,y);
 c.fillStyle='#ffc95b44';c.strokeStyle='#d17a13';c.lineWidth=large?3:2;
 c.beginPath();c.arc(0,0,r+7,0,Math.PI*2);c.fill();c.stroke();
 c.fillStyle='#fff7d7';c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill();
 c.fillStyle='#80501e';c.beginPath();c.moveTo(-r*.65,-r*.2);c.lineTo(0,-r*.65);c.lineTo(r*.65,-r*.2);c.closePath();c.fill();
 for(const dx of [-.45,0,.45])c.fillRect(r*dx-1,-r*.1,2,r*.65);
 c.fillRect(-r*.65,r*.6,r*1.3,2);
 if(tiny){c.restore();return;}
 const text='은행 '+Math.round(hp)+'%',font=large?13:10;c.font='800 '+font+'px sans-serif';
 const w=c.measureText(text).width+14;c.fillStyle='#80501e';c.beginPath();c.roundRect(-w/2,r+9,w,font+8,5);c.fill();
 c.fillStyle='#fff7da';c.textAlign='center';c.textBaseline='middle';c.fillText(text,0,r+13+font/2);c.restore();
}

export function drawShopGoal(c,x,y,large,tiny=false){
 const r=tiny?5:large?14:9;c.save();c.translate(x,y);c.fillStyle='#fff4d7';c.strokeStyle='#b06f2f';c.lineWidth=large?2.5:1.5;c.beginPath();c.arc(0,0,r+4,0,Math.PI*2);c.fill();c.stroke();
 c.fillStyle='#c78b4d';c.fillRect(-r*.7,-r*.25,r*1.4,r);c.fillStyle='#fff2cd';c.fillRect(-r*.4,r*.1,r*.8,r*.65);
 for(let i=0;i<4;i++){c.fillStyle=i%2?'#fff6df':'#d68959';c.fillRect(-r*.8+i*r*.4,-r*.65,r*.4,r*.55)}
 if(!tiny){const text=large?'상점 · 동물/아이템':'상점';c.font='800 '+(large?12:10)+'px sans-serif';const w=c.measureText(text).width+12;c.fillStyle='#99602a';c.beginPath();c.roundRect(-w/2,-r-24,w,18,5);c.fill();c.fillStyle='#fff9eb';c.textAlign='center';c.textBaseline='middle';c.fillText(text,0,-r-15)}c.restore();
}
