let context,enabled=true,listener={x:0,z:0},active=true;const last=new Map();let voices=0;
export function configureCombatAudio(storage,button){
 try{enabled=storage.getItem('hwaseong:combat-sound')!=='off'}catch{}
 const refresh=()=>{button.textContent=enabled?'🔊 전투 소리 켜짐':'🔇 전투 소리 꺼짐';button.setAttribute('aria-pressed',String(enabled))};
 const unlock=()=>{if(!enabled)return;try{const AC=globalThis.AudioContext||globalThis.webkitAudioContext;if(AC){context??=new AC();context.resume()?.catch(()=>{})}}catch{}};
 globalThis.addEventListener('pointerdown',unlock);globalThis.addEventListener('keydown',unlock);
 button.onclick=()=>{enabled=!enabled;try{storage.setItem('hwaseong:combat-sound',enabled?'on':'off')}catch{}if(enabled)unlock();else context?.suspend()?.catch(()=>{});refresh()};refresh();
}
export function updateCombatListener(p,on){listener=p;active=on}
export function combatSound(kind,p,heavy=false){
 if(!enabled||!active||!context||context.state!=='running'||voices>=8)return false;
 const distance=p?Math.hypot(p.x-listener.x,p.z-listener.z):0;if(distance>28)return false;
 const now=context.currentTime,gap=kind==='step'?.16:kind==='hit'?.07:.10;if(now-(last.get(kind)??-100)<gap)return false;last.set(kind,now);
 const [frequency,end,duration,volume]=kind==='step'?[heavy?65:130,45,.075,heavy?.055:.025]:kind==='warning'?[330,660,.25,.06]:kind==='defeat'?[heavy?120:250,45,heavy?.35:.22,.06]:kind==='hit'?[180,60,.10,.04]:[470,170,.10,.035];
 try{const oscillator=context.createOscillator(),gain=context.createGain();oscillator.type=kind==='step'||kind==='defeat'?'triangle':'sine';oscillator.frequency.setValueAtTime(frequency,now);oscillator.frequency.exponentialRampToValueAtTime(end,now+duration);gain.gain.setValueAtTime(.001,now);gain.gain.linearRampToValueAtTime(volume*(1-distance/30),now+.008);gain.gain.exponentialRampToValueAtTime(.001,now+duration);oscillator.connect(gain);gain.connect(context.destination);voices++;oscillator.onended=()=>{voices--;oscillator.disconnect();gain.disconnect()};oscillator.start(now);oscillator.stop(now+duration+.02);return true}catch{return false}
}
