export function createHeroHealth({state,onChange=()=>{},onHit=()=>{},onFaint=()=>{},save=()=>{}}){
 const max=100,old=state.heroVitals;const data={hp:Number.isFinite(old?.hp)?Math.max(0,Math.min(max,old.hp)):max,max,quiet:0,shield:Math.max(0,Math.min(8,old?.shield||0))};state.heroVitals=data;let shown=-1;
 function update(){const hp=Math.ceil(data.hp);if(hp!==shown){shown=hp;onChange(hp,max)}}
 function faint(){data.hp=50;data.shield=8;data.quiet=0;onFaint();update();save()}
 function hurt(amount,name='악당'){if(data.shield>0||!Number.isFinite(amount)||amount<=0)return false;data.hp=Math.max(0,data.hp-amount);data.quiet=0;data.shield=2;if(data.hp<=0)faint();else{onHit(name,Math.ceil(amount));update();save()}return true}
 function tick(dt,active,player,enemies=[],night=false,running=false){if(!active)return;dt=Math.min(.1,Math.max(0,dt));data.shield=Math.max(0,data.shield-dt);data.quiet+=dt;if(data.hp<=0){faint();return}
 const threat=enemies.find(e=>e.hp>0&&!e.landing&&Math.hypot(e.x-player.x,e.z-player.z)<2);
 if(threat){data.quiet=0;if(hurt(Math.min(35,8+(threat.level||1)*2)*(night?2:1),'해적·버스 악당')&&threat.mesh)threat.mesh.userData.attackMotion=.3}
 else if(!running&&data.quiet>=8&&data.hp<max){data.hp=Math.min(max,data.hp+dt*3);update()}
 }
 function heal(amount){if(!Number.isFinite(amount)||amount<=0||data.hp>=max)return false;data.hp=Math.min(max,data.hp+amount);update();save();return true}
 update();return {hurt,tick,heal,get hp(){return data.hp},get shield(){return data.shield},max};
}
