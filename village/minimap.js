// Resize the full overview rather than crop away parts of the village.
export function createMinimap({card,canvas,smaller,larger,storage}){
 const key='hwaseong:village:minimap-size';
 let level=2;
 try{const saved=storage.getItem(key);if(saved!==null&&/^[0-4]$/.test(saved))level=Number(saved)}catch{}
 const state={context:canvas.getContext('2d'),width:0,height:0,resize};
 let sizes=[],width=0;
 function resize(){
  const compact=matchMedia('(max-width:700px), (max-width:1024px) and (pointer:coarse), (max-width:950px) and (max-height:550px)').matches;
  if(compact){state.width=innerHeight<=550?46:50;state.height=Math.round(state.width*360/264);card.style.setProperty('--minimap-width',(state.width+12)+'px');canvas.style.width=state.width+'px';canvas.style.height=state.height+'px';const ratio=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(state.width*ratio);canvas.height=Math.round(state.height*ratio);state.context.setTransform(canvas.width/state.width,0,0,canvas.height/state.height,0,0);smaller.disabled=larger.disabled=true;return;}
  const padding=compact?24:28,overhead=compact?94:136;
  const requested=compact?[132,156,180,204,228]:[148,168,192,220,252];
  const heightLimit=compact?(innerWidth>innerHeight?innerHeight-110:Math.min(innerHeight-100,Math.max(220,innerHeight*.52))):innerHeight-125;
  const widthLimit=Math.max(132,Math.min(compact?innerWidth-146:innerWidth-48,(heightLimit-overhead)*264/360+padding));
  sizes=requested.map(w=>Math.round(Math.min(w,widthLimit)));
  width=sizes[level];state.width=width-padding;state.height=Math.round(state.width*360/264);
  card.style.setProperty('--minimap-width',width+'px');
  document.documentElement.style.setProperty('--minimap-width',width+'px');
  canvas.style.width='100%';canvas.style.height=state.height+'px';
  const ratio=Math.min(devicePixelRatio||1,2);
  canvas.width=Math.round(state.width*ratio);canvas.height=Math.round(state.height*ratio);
  state.context.setTransform(canvas.width/state.width,0,0,canvas.height/state.height,0,0);
  smaller.disabled=width<=sizes[0];larger.disabled=width>=sizes[4];
 }
 function change(direction){
  let next=level+direction;
  while(next>=0&&next<5&&sizes[next]===width)next+=direction;
  if(next<0||next>4)return;
  level=next;resize();
  try{storage.setItem(key,String(level))}catch{}
 }
 smaller.onclick=()=>change(-1);larger.onclick=()=>change(1);
 resize();return state;
}
