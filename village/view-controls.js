// One finger looks around; two fingers zoom. Mouse drag and wheel remain available.
export function createViewControls({canvas,isBlocked,onRotate,getDistance,setDistance}){
 const pointers=new Map();let span=0;
 const clamp=v=>Math.max(4.5,Math.min(21,v));
 const distance=()=>{const [a,b]=[...pointers.values()];return a&&b?Math.hypot(a.x-b.x,a.y-b.y):0};
 function release(){const ids=[...pointers.keys()];pointers.clear();span=0;for(const id of ids){try{canvas.releasePointerCapture?.(id)}catch{}}}
 canvas.onpointerdown=e=>{
  if(isBlocked()||e.pointerType==='mouse'&&e.button!==0)return;
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});canvas.setPointerCapture(e.pointerId);span=distance();
 };
 canvas.onpointermove=e=>{
  const p=pointers.get(e.pointerId);if(!p)return;if(isBlocked()){release();return}
  const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
  if(pointers.size>=2){const next=distance();if(span>8&&next>8)setDistance(clamp(getDistance()*span/next));span=next}
  else onRotate(dx,dy);
 };
 function end(e){pointers.delete(e.pointerId);span=distance()}
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=end;
 canvas.onwheel=e=>{e.preventDefault();if(!isBlocked())setDistance(clamp(getDistance()+e.deltaY*.008))};
 return {release};
}
