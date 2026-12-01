// Pointer events support mouse, pen and touch; placement commits only on release.
export function bindGuardDrag({root,canvas,pickCard,pickMap,onSelect,onPreview,onDrop,onEnd,doc=document}){
 let drag=null,suppressUntil=0;
 const cancel=()=>{if(!drag)return;const moved=drag.moved;drag=null;if(moved){suppressUntil=Date.now()+500;onEnd(false)}};
 root.addEventListener('pointerdown',e=>{
  if(drag||e.button>0)return;
  const unit=pickCard(e.target)||(e.target===canvas?pickMap(e):null);if(!unit)return;
  drag={id:e.pointerId,unit,x:e.clientX,y:e.clientY,moved:false};
 });
 doc.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  if(root.hidden){cancel();return}
  if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;
  e.preventDefault();if(!drag.moved){drag.moved=true;onSelect(drag.unit)}
  onPreview(drag.unit,e);
 },{passive:false});
 doc.addEventListener('pointerup',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const done=drag;drag=null;if(!done.moved)return;
  e.preventDefault();suppressUntil=Date.now()+500;
  const bounds=canvas.getBoundingClientRect(),inside=e.clientX>=bounds.left&&e.clientX<=bounds.right&&e.clientY>=bounds.top&&e.clientY<=bounds.bottom;
  onEnd(!root.hidden&&inside?onDrop(done.unit,e):false);
 });
 doc.addEventListener('pointercancel',e=>{if(drag?.id===e.pointerId)cancel()});doc.defaultView?.addEventListener('blur',cancel);doc.addEventListener('keydown',e=>{if(e.key==='Escape')cancel()});
 root.addEventListener('click',e=>{if(Date.now()<suppressUntil){e.preventDefault();e.stopImmediatePropagation()}},true);
 root.addEventListener('dragstart',e=>e.preventDefault());
 return {cancel};
}
