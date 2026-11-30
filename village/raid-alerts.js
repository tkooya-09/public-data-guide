// Timers use active game time, matching the ship and bus spawn schedules.
export function upcomingRaids(state){
 return [
  {kind:'pirate',wave:Math.max(state.wave,Math.floor(state.time/180))+1,offset:0,name:'해적 공격',hint:'해적선이 해안으로 접근합니다. 수호대를 준비하세요.'},
  {kind:'bus',wave:Math.max(state.busWave||0,Math.max(0,Math.floor((state.time-90)/180)))+1,offset:90,name:'버스 공격',hint:'악당 버스가 중앙 도로로 들어옵니다. 은행 주변을 지켜주세요.'}
 ].map(r=>({...r,remaining:Math.ceil(r.wave*180+r.offset-state.time)}));
}
export function warnUpcomingRaids(state,notify){
 state.raidAlerts??={};let changed=false;
 for(const raid of upcomingRaids(state)){
  if(raid.remaining>0&&raid.remaining<=60&&(state.raidAlerts[raid.kind]||0)<raid.wave){
   state.raidAlerts[raid.kind]=raid.wave;changed=true;
   notify((raid.kind==='bus'?'🚌 ':'🏴‍☠️ ')+raid.name+'까지 '+(raid.remaining===60?'1분':raid.remaining+'초')+' 남았습니다!',raid.hint,8000);
  }
 }
 return changed;
}
