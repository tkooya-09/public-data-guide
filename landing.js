// Old mission bookmarks continue in the 3D village. Portraits are static captures
// of the playable models, so the first page does not need a WebGL context.
const legacyMission=new URLSearchParams(location.search).get('villageMission');
const missions=['birth','school','youth','marry','home','old','kimchi','trash','plant','sea','trash2'];
if(missions.includes(legacyMission))location.replace('village/?from='+encodeURIComponent(legacyMission));
for(const img of document.querySelectorAll('.portrait img')){
 function fallback(){img.hidden=true;img.parentElement.classList.remove('is-ready')}
 img.addEventListener('error',fallback);
 if(img.complete&&!img.naturalWidth)fallback();
}
