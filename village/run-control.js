// Touch toggles immediately, including a second finger while the joystick is held.
export function bindRunControl(button,onChange,now=()=>performance.now()){
 let enabled=false,suppressClickUntil=0;
 function render(){button.setAttribute('aria-pressed',String(enabled));button.textContent=enabled?'달리기 켜짐':'달리기 꺼짐';button.setAttribute('aria-label',enabled?'달리기 켜짐. 누르면 걷기로 변경':'달리기 꺼짐. 누르면 빠르게 이동');}
 function toggle(){enabled=!enabled;render();onChange(enabled)}
 button.onpointerdown=e=>{if(e.pointerType==='mouse')return;e.preventDefault();e.stopPropagation();suppressClickUntil=now()+900;toggle()};
 button.onclick=e=>{if(e.detail!==0&&now()<suppressClickUntil)return;toggle()};
 render();return {get enabled(){return enabled}};
}
