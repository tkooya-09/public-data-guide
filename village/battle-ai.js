const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function chooseDefenseTarget(guard,enemies,bank,range){
 const p=guard.mesh.position;
 return enemies.filter(e=>e.hp>0&&!e.landing&&distance(e,p)<range+10&&distance(e,guard.anchor)<=guard.radius+range).sort((a,b)=>{
  // Protect the objective first, then finish wounded intruders nearby.
  const score=e=>(distance(e,p)<=range?-45:0)+(distance(e,bank)<12?-40:0)+distance(e,bank)*.25+distance(e,p)+e.hp/e.maxHp*4;
  return score(a)-score(b);
 })[0];
}
export function steerWithinHabitat(guard,target,dt,tactics,speed=2){
 const p=guard.mesh.position,d=distance(p,target);if(d<.05)return false;
 const angle=Math.atan2(target.z-p.z,target.x-p.x),step=Math.min(d,dt*speed,.3);
 for(const offset of [0,.45,-.45,.9,-.9,1.4,-1.4]){
  const x=p.x+Math.cos(angle+offset)*step,z=p.z+Math.sin(angle+offset)*step;
  if(distance({x,z},guard.anchor)>guard.radius||!tactics.accepts(guard.id,x,z)||!tactics.accepts(guard.id,(x+p.x)/2,(z+p.z)/2))continue;
  guard.mesh.rotation.y=Math.atan2(x-p.x,z-p.z);p.x=x;p.z=z;guard.patrolTarget=null;return true;
 }
 return false;
}
export function choosePirateVictim(enemy,guards){
 const dist=g=>distance(enemy,g.mesh.position),tank=g=>g.id===1||g.id===11;
 return guards.filter(g=>g.hp>0&&(g.id!==4||enemy.id===5||!g.inWater)&&dist(g)<(enemy.id===5?24:tank(g)?7:8)).sort((a,b)=>{
  const score=g=>(tank(g)&&dist(g)<7?-100:0)+dist(g)+(enemy.id===1||enemy.id===5?g.hp/g.maxHp*8:0);
  return score(a)-score(b);
 })[0];
}
export function routeDanger(path,guards){
 let danger=0;
 for(let i=0;i<path.length;i+=4)for(const g of guards)if(g.hp>0){const d=distance(path[i],g.mesh.position);if(d<14)danger+=(14-d)*.5;}
 return path.length*.12+danger;
}
