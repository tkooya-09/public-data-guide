// Only this game's progress is reset; shared-origin apps and map layout are preserved.
export const PROGRESS_KEYS=Object.freeze([
 'bigdata:welfare-extra:v3b1','bigdata:welfare-quest:v3b1',
 'hwaseong:village:bank','hwaseong:village:mission-clear-counts:v1',
 'hwaseong:defense:v1','hwaseong:village:character'
]);
export function createGameStorage(backing){
 let frozen=false;
 return {
  getItem:key=>backing?.getItem(key)??null,
  setItem(key,value){if(!frozen)backing?.setItem(key,value)},
  reset(){
   if(!backing)return; // In-memory play has no saved progress to erase.
   const previous=PROGRESS_KEYS.map(key=>[key,backing.getItem(key)]);
   try{for(const [key] of previous)backing.removeItem(key)}
   catch(error){for(const [key,value] of previous)if(value!==null){try{backing.setItem(key,value)}catch{}}throw error}
   // pagehide/visibility saves still hold the old world until navigation completes.
   frozen=true;
  }
 };
}
