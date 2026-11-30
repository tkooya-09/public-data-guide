// Timers use active game time, matching the ship and bus spawn schedules.
export function upcomingRaids(state){
 const next=Math.floor(state.time/180)+1;
 return ['pirate','bus'].map(kind=>{const wave=next+((next%2===1)===(kind==='pirate')?0:1),count=3*Math.ceil(wave/2);return {kind,wave,count,name:kind==='bus'?'버스 공격':'해적 공격',hint:(kind==='bus'?'중앙 도로의 버스':'해안의 해적선')+'에서 악당 '+count+'마리가 내려요. 은행을 지켜주세요.',remaining:Math.ceil(wave*180-state.time)}});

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
