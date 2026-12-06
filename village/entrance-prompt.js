export function createEntrancePrompt({onEnter,onOpen}){
 const dialog=document.createElement('dialog');dialog.className='defense-dialog entrance-prompt';
 dialog.setAttribute('aria-labelledby','entrance-question');
 const title=document.createElement('h2');title.id='entrance-question';title.textContent='들어가시겠습니까?';
 const description=document.createElement('p'),actions=document.createElement('div');
 actions.style.cssText='display:flex;gap:10px';
 const cancel=document.createElement('button'),accept=document.createElement('button');
 cancel.textContent='아니요';accept.textContent='들어가기';cancel.type=accept.type='button';
 cancel.style.flex=accept.style.flex='1';
 dialog.style.maxWidth='360px';actions.append(cancel,accept);dialog.append(title,description,actions);document.body.append(dialog);
 let target=null;const visited=new Map();
 cancel.onclick=()=>dialog.close();
 accept.onclick=()=>{const entry=target;dialog.close();if(entry)onEnter(entry)};
 function update(position,near,enabled){
  for(const [key,entry] of visited)if(Math.hypot(entry.x-position.x,entry.z-position.z)>5)visited.delete(key);
  if(!enabled||dialog.open||!near||!['mission','bank','shop'].includes(near.kind)||visited.has(near.key))return;
  target=near;visited.set(near.key,near);description.textContent=near.label+' 입구에 도착했어요.';
  onOpen();dialog.showModal();cancel.focus();
 }
 return {update,get isOpen(){return dialog.open}};
}
