export const MOBILE_QUERY='(max-width:700px), (max-width:1024px) and (pointer:coarse), (max-width:950px) and (max-height:550px)';

export function createMobileUI({onMap,onMenuOpen}){
 const $=id=>document.getElementById(id),media=matchMedia(MOBILE_QUERY),menu=$('menu-toggle'),toolbar=$('game-toolbar');
 let expanded=false;
 function closeMenu(focus=false){
  const wasOpen=expanded;expanded=false;document.body.classList.remove('menu-open');menu.setAttribute('aria-expanded','false');
  if(focus&&wasOpen)menu.focus();return wasOpen;
 }
 menu.onclick=()=>{
  if(expanded){closeMenu(true);return}
  expanded=true;document.body.classList.add('menu-open');menu.setAttribute('aria-expanded','true');onMenuOpen?.();$('characterbtn').focus();
 };
 toolbar.addEventListener('click',e=>{if(e.target.closest('button'))closeMenu()});
 toolbar.addEventListener('focusout',e=>{if(expanded&&!toolbar.contains(e.relatedTarget)&&e.relatedTarget!==menu)closeMenu()});
 document.addEventListener('pointerdown',e=>{if(expanded&&!toolbar.contains(e.target)&&!menu.contains(e.target))closeMenu()});
 $('mobile-map').onclick=()=>{closeMenu();onMap()};
 function setView(group,view){
  const names=group==='atlas'?['map','upgrade','list']:['stock','savings'];
  $(group==='atlas'?'mapmenu':'bank-menu').dataset.view=view;
  for(const name of names){const button=$(group+'-'+name+'-tab');button.setAttribute('aria-pressed',String(view===name));if(group==='atlas')$('atlas-'+name+'-pane').hidden=view!==name}
 }
 for(const [group,names] of [['atlas',['map','upgrade','list']],['bank',['stock','savings']]]){
  names.forEach((name,i)=>{
   const button=$(group+'-'+name+'-tab');
   button.onclick=()=>{if(!button.disabled)setView(group,name)};
   button.onkeydown=e=>{if(!['ArrowLeft','ArrowRight'].includes(e.key)||button.disabled)return;e.preventDefault();const next=$(group+'-'+names[(i+(e.key==='ArrowLeft'?-1:1)+names.length)%names.length]+'-tab');if(!next.disabled){next.onclick();next.focus()}};
  });
 }
 function sync(){
  if(!media.matches)closeMenu();
  document.body.classList.toggle('mobile-layout',media.matches);
 }
 media.addEventListener?.('change',sync);sync();setView('atlas','map');setView('bank','stock');
 return {closeMenu,isMenuOpen:()=>expanded,isCompact:()=>media.matches,openMap:()=>{closeMenu();setView('atlas','map')},openBank:()=>{closeMenu();setView('bank','stock')}};
}
