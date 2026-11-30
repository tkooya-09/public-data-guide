const legacyMission=new URLSearchParams(location.search).get('villageMission');
const missions=['birth','school','youth','marry','home','old','kimchi','trash','plant','sea','trash2'];
if(missions.includes(legacyMission)){
 location.replace('village/?from='+encodeURIComponent(legacyMission));
}else{
 // Entry works independently of this preview, which uses the playable models.
 try{
  const {CHARACTERS,createCharacter,characterPortraits}=await import('./village/characters.js?v=5');
  const models=CHARACTERS.map(c=>createCharacter(c.id));
  const portraits=characterPortraits(models);
  portraits.front.forEach((src,i)=>{const img=document.getElementById('friend-'+i);img.onload=()=>{img.hidden=false;img.parentElement.classList.add('is-ready')};img.src=src});
  models.forEach(m=>m.root.traverse(o=>{o.geometry?.dispose();if(o.material){for(const material of Array.isArray(o.material)?o.material:[o.material])material.dispose()}}));
 }catch{
  document.body.classList.add('portraits-unavailable');
 }
}
