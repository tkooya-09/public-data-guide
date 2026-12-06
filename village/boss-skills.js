import * as T from './three.module.js';
export const BOSS_SKILLS=[
 {name:'대지 울림',shape:'circle',radius:4.2,windup:1.2,power:1.1,color:'#efb75d'},
 {name:'거대 턱 물기',shape:'cone',radius:5,angle:Math.PI*.65,windup:1,power:1.15,color:'#86c576'},
 {name:'번개 질주',shape:'line',length:7,width:1.5,windup:.9,power:1,color:'#ffe36b'},
 {name:'약탈자의 급습',shape:'target',radius:2.1,range:5,windup:1.05,power:1.05,color:'#d4a5ed'},
 {name:'철갑 돌진',shape:'line',length:6,width:2.5,windup:1.3,power:1.2,color:'#f18a68'},
 {name:'왕발톱 휘두르기',shape:'cone',radius:4.3,angle:Math.PI,windup:1.1,power:1.15,color:'#e49b6d'},
 {name:'바위 주먹 강타',shape:'target',radius:3,range:6,windup:1.4,power:1.2,color:'#abade8'},
 {name:'엄니 돌파',shape:'line',length:5.5,width:2,windup:1,power:1.1,color:'#e5b679'},
 {name:'그림자 도약',shape:'target',radius:1.8,range:6.5,windup:.95,power:1.1,color:'#c98cf2'}
];
export function skillZone(cfg,origin,player){const yaw=Math.atan2(player.x-origin.x,player.z-origin.z);return {...cfg,x:cfg.shape==='target'?player.x:origin.x,z:cfg.shape==='target'?player.z:origin.z,yaw}}
export function insideSkill(zone,p){const dx=p.x-zone.x,dz=p.z-zone.z,d=Math.hypot(dx,dz);if(zone.shape==='line'){const forward=dx*Math.sin(zone.yaw)+dz*Math.cos(zone.yaw),side=dx*Math.cos(zone.yaw)-dz*Math.sin(zone.yaw);return forward>=0&&forward<=zone.length&&Math.abs(side)<=zone.width/2}if(d>zone.radius)return false;if(zone.shape!=='cone'||d<.001)return true;const angle=Math.atan2(dx,dz)-zone.yaw;return Math.abs(Math.atan2(Math.sin(angle),Math.cos(angle)))<=zone.angle/2}
export function createBossSkills(scene,{notify=()=>{},sound=()=>{}}={}){
 const displays=new Map();
 function remove(a){const o=displays.get(a.uid);if(o){scene.remove(o);o.geometry.dispose();o.material.dispose();displays.delete(a.uid)}a.skillCast=null}
 function marker(a,zone){const shape=new T.Shape();if(zone.shape==='line'){shape.moveTo(-zone.width/2,0);shape.lineTo(zone.width/2,0);shape.lineTo(zone.width/2,zone.length);shape.lineTo(-zone.width/2,zone.length);shape.closePath()}else{const arc=zone.shape==='cone'?zone.angle:Math.PI*2;shape.moveTo(0,0);for(let i=0;i<=48;i++){const angle=-arc/2+arc*i/48;shape.lineTo(Math.sin(angle)*zone.radius,Math.cos(angle)*zone.radius)}shape.closePath()}
 const geometry=new T.ShapeGeometry(shape);geometry.rotateX(Math.PI/2);const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({color:zone.color,transparent:true,opacity:.3,side:T.DoubleSide,depthWrite:false}));mesh.position.set(zone.x,.17,zone.z);mesh.rotation.y=zone.yaw;scene.add(mesh);displays.set(a.uid,mesh);}
 function step(a,dt,player,ready){const cfg=BOSS_SKILLS[a.bossId];if(!cfg)return {strike:false};
  if(a.skillCast){const cast=a.skillCast;cast.remaining=Math.max(0,cast.remaining-dt);const progress=1-cast.remaining/cfg.windup,mesh=displays.get(a.uid);if(mesh)mesh.material.opacity=.22+.48*progress;
   if(cast.remaining>0)return {strike:false,progress,skill:cfg};
   const strike=insideSkill(cast.zone,player);remove(a);a.cool=strike?15:3;sound('attack',a.root.position,true);
   if(!strike&&cast.threatened)notify('✨ 회피 성공!',cfg.name+'을 피했어요. 반격할 기회예요!');
   return {strike,finished:true,power:cfg.power,skill:cfg};
  }
  const distance=Math.hypot(player.x-a.x,player.z-a.z),range=cfg.range||cfg.length||cfg.radius;
  if(ready&&distance<range){const zone=skillZone(cfg,a.root.position,player);a.root.rotation.y=zone.yaw;a.timer=Math.max(a.timer||0,cfg.windup+2);a.skillCast={zone,remaining:cfg.windup,threatened:insideSkill(zone,player)};marker(a,zone);sound('warning',a.root.position,true);notify('⚠ '+a.name+' · '+cfg.name,'표시된 공격 범위 밖으로 피하세요!');return {strike:false,started:true,progress:0,skill:cfg}}
  return {strike:false};
 }
 return {step,remove,get count(){return displays.size}};
}
