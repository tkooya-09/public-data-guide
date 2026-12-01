// Only this game's progress is reset; shared-origin apps and map layout are preserved.
export const PROGRESS_KEYS=Object.freeze([
 'bigdata:welfare-extra:v3b1','bigdata:welfare-quest:v3b1',
 'hwaseong:village:bank','hwaseong:village:mission-clear-counts:v1',
 'hwaseong:defense:v1','hwaseong:village:character',
 'hwaseong:village:position:v1','hwaseong:village:checkpoint:v1'
]);
export function createGameStorage(backing){
 let frozen=false;
 return {
  getItem:key=>backing?.getItem(key)??null,
  setItem(key,value){if(!frozen)backing?.setItem(key,value)},
  restore(data,keys){
   if(!backing||frozen)throw Error('Storage unavailable');
   if(!keys.every(k=>PROGRESS_KEYS.includes(k)&&k!=='hwaseong:village:checkpoint:v1'&&(data[k]===null||typeof data[k]==='string')))throw Error('Invalid snapshot');
   const old=keys.map(k=>[k,backing.getItem(k)]);
   try{for(const k of keys){if(data[k]===null)backing.removeItem(k);else backing.setItem(k,data[k]);if(backing.getItem(k)!==data[k])throw Error('Storage rejected write')}}
   catch(error){for(const [k,v] of old){try{if(v===null)backing.removeItem(k);else backing.setItem(k,v)}catch{}}throw error}
   frozen=true;
  },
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
