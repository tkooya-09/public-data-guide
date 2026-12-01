import {createEnemyModel} from './enemy-models.js?v=72';
import {attachSculpt} from './sculpt-models.js?v=24';
import * as T from './three.module.js';
export const GUARDIAN_SIZE=[5,10,9,5.5,11,5,9.5,7,6,4.5,6.5,8];
const sphere=new T.SphereGeometry(1,24,16),mats=new Map();
const colors=['#a99a92','#ad815f','#efa94a','#fff3eb','#80b28b','#98c17b','#a87956','#eee8dd','#ab7e58','#fff6df','#d5a361','#efa9b6'];
const material=c=>{if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.62}));return mats.get(c)};
export function createCreature(id,pirate=false){
 if(pirate)return createEnemyModel(['squirrel','fox','wolf','lion','bear','bird'][id%6]);
 const g=new T.Group(),c=pirate?['#ba8552','#de8b49','#869db7','#e7b65b','#987460','#70b9ce'][id%6]:colors[id],cream='#f8e9d5';g.name=(pirate?'pirate-':'guardian-')+id;
 function p(color,x,y,z,a,b,d,name){const m=new T.Mesh(sphere,material(color));m.position.set(x,y,z);m.scale.set(a,b,d);m.name=name||'';g.add(m);return m}
 function line(points,color,r=.025){const mesh=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v))),30,r,8,false),material(color));g.add(mesh);return mesh}
 function cone(color,x,y,z,r,h){const m=new T.Mesh(new T.ConeGeometry(r,h,20),material(color));m.position.set(x,y,z);g.add(m);return m}
 const snake=!pirate&&id===5,bird=pirate?id===5:id===9;
 p(c,0,.73,0,.41,.51,.31,'body');p(cream,0,.73,.27,.28,.34,.055,'belly');
 if(!snake)for(const s of [-1,1]){p(c,s*.21,.17,.03,.16,.19,.19,'foot');p(c,s*.44,.8,0,.14,.3,.14,'arm');p(c,s*.49,.62,.09,.15,.14,.15,'hand')}
 p(c,0,1.48,0,.58,.5,.43,'head');
 if(!snake&&!bird&&(pirate||![3,6,10,11].includes(id)))for(const s of [-1,1]){const big=!pirate&&id===0,ear=p(c,s*(big?.47:.42),1.87,0,big?.29:.2,big?.31:.23,.14,'ear');p('#e6b3a7',ear.position.x,ear.position.y,.11,big?.2:.12,big?.22:.14,.035,'inner-ear')}
 if(pirate){p('#2d3448',0,.83,.02,.43,.32,.32,'shirt');for(const y of [.66,.83,1])p('#dedce0',0,y,.03,.43,.04,.32);p('#323747',0,1.92,-.02,.43,.18,.35,'pirate-cap');p('#b0976d',.28,.83,-.3,.3,.35,.2,'loot-bag');line([[-.34,1.13,.28],[0,.88,.36],[.36,.59,.25]],'#b89b69',.045);p('#343437',0,1.51,.34,.55,.16,.12,'mask')}
 for(const s of [-1,1]){const x=s*.225;p('#fff9eb',x,1.5,.4,.137,.159,.035);p('#795537',x,1.49,.43,.1,.124,.022);p('#392c26',x,1.49,.45,.066,.085,.013);p('#ffffff',x-.028,1.535,.465,.03,.037,.008);p('#e9a19c',s*.37,1.27,.36,.085,.045,.025);const b=p('#725340',x,1.71,.35,.075,.022,.025);b.rotation.z=-s*.15}
 if(bird){cone('#edb649',0,1.28,.49,.13,.22).rotation.x=Math.PI/2;for(const s of [-1,1])p(c,s*.48,.94,0,.28,.15,.24,'wing')}
 else{p(cream,0,1.24,.4,.25,.17,.1,'muzzle');p('#72513f',0,1.34,.51,.075,.047,.025,'nose');line([[-.14,1.23,.49],[-.08,1.18,.5],[0,1.21,.51],[.08,1.18,.5],[.14,1.23,.49]],'#805646',.014)}
 if(!pirate){
 if(id===0){line([[0,.5,-.2],[.4,.4,-.4],[.7,.65,-.3],[.8,.8,-.1]],'#d8a6a0',.035);p('#fffaf0',0,1.13,.49,.045,.05,.02,'mouse-tooth')}
 if(id===1){for(const s of [-1,1])cone('#f3e5c9',s*.35,2.06,0,.09,.3);const ring=new T.Mesh(new T.TorusGeometry(.095,.02,8,20),material('#edc75e'));ring.position.set(0,1.2,.52);g.add(ring)}
 if(id===2){for(const s of [-1,1])for(let j=0;j<3;j++){const stripe=p('#734c32',s*(.38-j*.02),1.65-j*.17,.32,.13,.035,.035);stripe.rotation.z=s*.3}for(let j=0;j<3;j++)p('#734c32',(j-1)*.12,1.87,.25,.025,.1,.025);line([[0,.5,-.2],[.4,.4,-.5],[.65,.7,-.4]],c,.1)}
 if(id===3){for(const s of [-1,1]){p(c,s*.25,2.1,-.04,.135,.45,.12,'rabbit-ear');p('#e5aeb2',s*.25,2.12,.065,.07,.33,.02)}p(c,0,.55,-.36,.2,.2,.2,'cotton-tail')}
 if(id===4){for(const s of [-1,1]){cone('#e6d6a2',s*.29,2.07,-.03,.075,.3);line([[s*.18,1.23,.48],[s*.4,1.15,.51],[s*.52,1.25,.4]],'#e4d0a3',.025)}line([[0,.4,-.2],[.3,.3,-.5],[.55,.55,-.6]],c,.13);for(let j=0;j<4;j++)cone('#d4a563',0,1.1+j*.2,-.31,.07,.16)}
 if(id===5){for(let j=0;j<3;j++){const coil=new T.Mesh(new T.TorusGeometry(.32-j*.035,.13,12,32),material(c));coil.rotation.x=Math.PI/2;coil.position.set(0,.2+j*.16,0);g.add(coil)}p('#e8a6a3',0,1.12,.48,.035,.09,.02,'tongue')}
 if(id===6){for(const side of [-1,1])cone(c,side*.35,1.99,0,.13,.35);p('#704b38',0,1.88,-.08,.24,.19,.3,'horse-mane');p(c,0,1.25,.47,.32,.24,.18,'long-muzzle');for(const s of [-1,1])p('#71533e',s*.13,1.27,.64,.035,.025,.018);line([[0,.65,-.25],[.1,.4,-.45],[.18,.2,-.4]],'#684735',.08)}
 if(id===7){for(let j=0;j<12;j++){const a=j*Math.PI/6;p('#fff9ed',Math.cos(a)*.44,1.55+Math.sin(a)*.4,-.08,.18,.18,.19)}for(let j=0;j<9;j++){const a=j*Math.PI*2/9;p('#fff9ed',Math.cos(a)*.31,.65+Math.sin(a)*.28,.23,.18,.19,.15)}for(const s of [-1,1])p('#aa8b68',s*.53,1.77,-.05,.19,.18,.15,'horn')}
 if(id===8){p('#d4b38e',0,1.5,.29,.41,.38,.12,'monkey-face');line([[0,.5,-.2],[.3,.3,-.45],[.6,.5,-.4],[.5,.7,-.4]],c,.07)}
 if(id===9){for(let j=0;j<3;j++)p('#df6e61',(j-1)*.09,2,-.02,.08,.17,.08,'comb');p('#de7261',0,1.13,.38,.07,.1,.05)}
 if(id===10){for(const s of [-1,1])p('#9d703f',s*.48,1.68,.02,.18,.33,.15,'floppy-ear');line([[-.32,1.05,.2],[0,.98,.32],[.32,1.05,.2]],'#bf5f52',.07)}
 if(id===11){for(const side of [-1,1]){const ear=cone(c,side*.4,1.93,0,.18,.28);ear.rotation.z=-side*.35}p('#df91a3',0,1.27,.49,.24,.16,.065,'pig-snout');for(const s of [-1,1])p('#995c6c',s*.09,1.27,.55,.028,.04,.015,'nostril');const tail=new T.Mesh(new T.TorusGeometry(.1,.035,8,20,Math.PI*1.6),material(c));tail.position.set(0,.5,-.35);g.add(tail)}
 // Toy weapons use a separate silhouette and palette for every class.
 if([0,3,4,5,6,7,9].includes(id))line([[.55,.6,.17],[.57,1.23,.17]],'#a37b4d',.045);
 if(id===0){line([[.57,1.05,.17],[.4,1.3,.17]],'#a37b4d',.045);line([[.57,1.05,.17],[.74,1.3,.17]],'#a37b4d',.045);line([[.4,1.3,.17],[.57,1.2,.21],[.74,1.3,.17]],'#695544',.015);p('#f8cf61',.57,1.2,.23,.08,.07,.04)}
 if([10].includes(id)){p(id===1?'#a5c2ca':'#eccb69',.56,.9,.29,.29,.35,.075,'shield');p('#fff0be',.56,.92,.37,.1,.12,.025)}
 if(id===2)for(const s of [-1,1])p('#c78947',s*.49,.64,.13,.2,.19,.19,'boxing-glove');
 if(id===3){line([[.56,.62,.2],[.82,.96,.2],[.56,1.34,.2]],'#d58542',.04);line([[.56,.62,.2],[.56,1.34,.2]],'#f0d4ab',.01);cone('#ee9641',.68,1.04,.23,.09,.27).rotation.z=-Math.PI/2;}
 if(id===4){for(let j=0;j<3;j++)p('#dcebef',.57+(j-1)*.1,1.29,.17,.13,.1,.1)}
 if(id===5)line([[.57,1.2,.17],[.8,1.4,.17],[1,1.16,.17],[.88,.96,.17]],'#5d9569',.025);
 if(id===6)cone('#c5d9db',.57,1.39,.17,.11,.3);
 if(id===7){p('#f8e6b0',.57,1.3,.17,.16,.19,.14);p('#d0b160',.57,1.16,.21,.04,.04,.04)}
 if(id===8)line([[.47,.74,.27],[.69,.97,.27],[.91,.75,.27]],'#f8d45e',.075);
 if(id===9)cone('#eac15a',.63,1.24,.19,.19,.36).rotation.z=-Math.PI/2;

 }else{if(id===0){p(c,.3,.96,-.5,.4,.65,.25);for(const x of [.12,.3,.48])p('#805637',x,.98,-.68,.035,.55,.035)}if(id===1||id===2)for(const s of [-1,1])cone(c,s*.4,1.98,0,.19,.42);if(id===3)for(let j=0;j<12;j++){const a=j*Math.PI/6;p('#a3754b',Math.cos(a)*.5,1.47+Math.sin(a)*.47,-.18,.23,.23,.2)}if(id===5)line([[-.42,1.82,.05],[0,1.93,.3],[.42,1.82,.05]],'#344668',.06)}
 if(!pirate&&(id===1||id===11)){const body=g.getObjectByName('body');body.scale.x*=1.2;body.scale.z*=1.15;const belly=g.getObjectByName('belly');belly.position.z+=.09;belly.scale.x*=1.12;if(id===11){const snout=g.getObjectByName('pig-snout');snout.scale.multiplyScalar(1.15);snout.position.z+=.035;g.children.filter(o=>o.name==='nostril').forEach(o=>o.position.z=.61);}g.scale.setScalar(id===1?1.25:1.2);}else g.scale.setScalar(.9);if(!pirate){
  // Normalize different model silhouettes before applying the user's relative size scale.
  g.scale.setScalar(1);g.updateMatrixWorld(true);const bounds=new T.Box3().setFromObject(g),factor=2/(bounds.max.y-bounds.min.y);
  for(const child of g.children){child.position.y-=bounds.min.y;child.position.multiplyScalar(factor);child.scale.multiplyScalar(factor)}
  g.scale.setScalar(GUARDIAN_SIZE[id]/6.5);g.userData.relativeSize=GUARDIAN_SIZE[id];g.userData.assetHeight=2;
 }
 attachSculpt(g,(pirate?'pirate-':'guardian-')+id);
 if(!pirate){const ready=g.userData.ready;g.userData.ready=ready.then(ok=>{if(ok){const visual=g.userData.sculpt,height=g.userData.assetHeight;visual.scale.multiplyScalar(2/height);g.userData.assetHeight=2;}return ok})}
 return g;
}
