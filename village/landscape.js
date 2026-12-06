import {createCameraVisibility} from './camera-visibility.js?v=78';
import * as T from './three.module.js';
import {roundedBoxGeometry,softRoofGeometry} from './soft-shapes.js?v=3';
import {MAP,ROAD_BRANCHES,LABELS,readLayout,toWorld,toMap,traceSpine,spinePoints} from './layout.js?v=40';
import {createMapLabels,drawShopGoal,drawBankGoal as paintBankGoal} from './map-labels.js?v=42';

export function createLandscape(scene,storage){
 const layout=readLayout(storage),town=new T.Group();town.name='landscape';scene.add(town);
 const cube=new T.BoxGeometry(1,1,1),softCube=roundedBoxGeometry(.12,6),ball=new T.SphereGeometry(1,16,12),tube=new T.CylinderGeometry(1,1,1,16),roof=softRoofGeometry();
 const mats=new Map(),obstacles=[],cameraBlocks=[],water=[],boats=[],clouds=[],doors=[],landmarks=[],spine=spinePoints(),tacticalTrees=[],treasurePlants=[],sightTrees=[];let seed=771;
 const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 const mat=c=>{if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.84}));return mats.get(c)};
 function mesh(p,g,c,x,y,z,w,h,d){const m=new T.Mesh(g,mat(c));m.position.set(x,y,z);m.scale.set(w,h,d);p.add(m);return m}
 const box=(p,c,x,y,z,w,h,d)=>mesh(p,w>=.8&&h>=.5&&d>=.07&&w<30?softCube:cube,c,x,y,z,w,h,d);
 const orb=(p,c,x,y,z,w,h,d)=>mesh(p,ball,c,x,y,z,w,h,d);
 function group(x,y,parent=town){const p=new T.Group(),v=toWorld(x,y);p.position.set(v.x,0,v.z);parent.add(p);return p}
 function block(x,y,w,d,h=8){const v=toWorld(x,y),b={x:v.x,z:v.z,w:w/2,d:d/2,h};obstacles.push(b);if(h>3)cameraBlocks.push(b)}
 function roundBlock(x,y,r,h=0){const v=toWorld(x,y);obstacles.push({x:v.x,z:v.z,r,h})}
 function label(p,text,x,y,z,width=7,color='#275b54'){
  const canvas=document.createElement('canvas');canvas.width=768;canvas.height=128;const c=canvas.getContext('2d');c.fillStyle=color;c.beginPath();c.roundRect(0,0,768,128,42);c.fill();c.strokeStyle='#ffffff66';c.lineWidth=4;c.beginPath();c.roundRect(10,10,748,108,34);c.stroke();c.fillStyle='#fffdf2';c.textAlign='center';c.textBaseline='middle';c.font='bold 58px "Malgun Gothic","Noto Sans CJK KR",sans-serif';c.fillText(text,384,68,720);
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(width,width/6),new T.MeshBasicMaterial({map:tex,transparent:true,side:T.DoubleSide}));m.position.set(x,y,z);p.add(m);return m;
 }
 function bench(x,y,rotation=0){const p=group(x,y);p.rotation.y=rotation;for(const s of [-1,1]){box(p,'#425d62',s*.95,.4,0,.14,.8,.8);box(p,'#425d62',s*.95,.9,-.32,.12,1,.12)}for(let i=0;i<4;i++)box(p,'#c68b57',0,.73,-.3+i*.2,2.3,.12,.16);for(let i=0;i<3;i++)box(p,'#dfaa76',0,1+i*.2,-.37,2.3,.14,.12);roundBlock(x,y,1.15)}
 function lamp(x,y){const p=group(x,y);mesh(p,tube,'#486466',0,1.65,0,.07,3.3,.07);box(p,'#486466',.23,3.3,0,.6,.09,.09);orb(p,'#ffe9ad',.48,3.17,0,.2,.23,.2);box(p,'#497576',.48,3.43,0,.55,.1,.5)}
 function tree(x,y,size=1,blossom=false,solid=true){tacticalTrees.push(toWorld(x,y));treasurePlants.push(toWorld(x,y));const p=group(x,y);p.scale.setScalar(size);mesh(p,tube,'#86654d',0,1.6,0,.17,3.2,.23);for(let k=0;k<5;k++){const a=k*2.4,r=k===4?0:.85;orb(p,blossom?['#f6bad0','#ffdae5','#efadc7'][k%3]:['#91bd7c','#6ba789','#b0ce87'][k%3],Math.cos(a)*r,3+(k===4?.9:rand()*.4),Math.sin(a)*r,1.3,1.4,1.3)}const sightId=sightTrees.length;sightTrees.push({...toWorld(x,y),size});p.traverse(o=>{if(o.isMesh)o.userData.sightTree=sightId});if(solid)roundBlock(x,y,.3*size);}
 function flowers(x,y,color='#f5bc89'){treasurePlants.push(toWorld(x,y));const p=group(x,y);for(let i=0;i<9;i++){const a=i*2.4,r=.25+rand()*.8;orb(p,'#73945d',Math.cos(a)*r,.18,Math.sin(a)*r,.35,.25,.3);orb(p,i%3?color:'#fff5c5',Math.cos(a)*r,.4,Math.sin(a)*r,.14,.12,.13)}}
 function fence(o){const p=group(o.x,o.y);p.rotation.y=o.rot?Math.PI/2:0;for(let i=-2;i<=2;i++)box(p,'#fff5dd',i*.7,.65,0,.13,1.3,.15);for(let i=-2;i<=2;i++)orb(p,'#fff5dd',i*.7,1.3,0,.11,.12,.11);box(p,'#e9d8b4',0,.45,0,3.5,.12,.12);box(p,'#e9d8b4',0,1.05,0,3.5,.12,.12)}
 const missionObjects=ROAD_BRANCHES.map((s,i)=>({...layout.find(o=>o.type==='bldg'&&o.stage===i),key:s.key,label:LABELS[i],index:i}));
 const bigObjects=layout.filter(o=>['bldg','goal','gtx','tomb','shop','bank','house','tower','lake'].includes(o.type));
 const connections=bigObjects.filter(o=>o.type!=='lake').map(o=>{const y=o.y+34,x=o.x;const end=spine.reduce((a,b)=>Math.hypot(a.x-x,a.y-y)<Math.hypot(b.x-x,b.y-y)?a:b);return {x,y,end}});
 // The ground uses the exact two Bézier segments and branches of the 2D map.
 const groundCanvas=document.createElement('canvas');groundCanvas.width=1770;groundCanvas.height=2706;const g=groundCanvas.getContext('2d');g.scale(2,2);
 const grad=g.createLinearGradient(0,0,MAP.width,MAP.height);grad.addColorStop(0,'#b4d697');grad.addColorStop(.5,'#a6ca8b');grad.addColorStop(1,'#92be81');g.fillStyle=grad;g.fillRect(0,0,MAP.width,MAP.height);
 for(let i=0;i<5500;i++){g.fillStyle=i%2?'#d6e9ac28':'#46765018';g.fillRect(170+rand()*(MAP.width-170),rand()*MAP.height,1+rand()*5,1+rand()*4)}
 for(const [x,y,w,h] of [[610,1050,150,120],[650,225,140,110],[300,1155,120,100]]){g.fillStyle='#b2ba7788';g.fillRect(x-w/2,y-h/2,w,h);g.strokeStyle='#85936166';g.lineWidth=2;for(let yy=y-h/2;yy<y+h/2;yy+=8){g.beginPath();g.moveTo(x-w/2,yy);g.lineTo(x+w/2,yy);g.stroke()}}
 const branch=(x,y,endX=MAP.width/2,endY=y)=>{g.beginPath();g.moveTo(endX,endY);g.lineTo(x,y)};g.lineCap='round';g.lineJoin='round';
 for(const s of ROAD_BRANCHES){g.strokeStyle='#c0b89a';g.lineWidth=27;branch(s.x,s.y);g.stroke();g.strokeStyle='#ece1bd';g.lineWidth=21;branch(s.x,s.y);g.stroke()}
 for(const p of connections){g.strokeStyle='#c3b999';g.lineWidth=21;branch(p.x,p.y,p.end.x,p.end.y);g.stroke();g.strokeStyle='#eadfc0';g.lineWidth=16;branch(p.x,p.y,p.end.x,p.end.y);g.stroke()}
 g.strokeStyle='#c7cbb7';g.lineWidth=62;traceSpine(g);g.stroke();g.strokeStyle='#f6ead2';g.lineWidth=55;traceSpine(g);g.stroke();g.strokeStyle='#646e78';g.lineWidth=46;traceSpine(g);g.stroke();g.strokeStyle='#717b82';g.lineWidth=38;traceSpine(g);g.stroke();g.strokeStyle='#f5d479';g.lineWidth=2;g.setLineDash([16,14]);traceSpine(g);g.stroke();g.setLineDash([]);
 g.fillStyle='#e7d2a3';g.fillRect(151,0,19,MAP.height);g.fillStyle='#f2e5bc';g.fillRect(163,0,7,MAP.height);g.fillStyle='#80cdd6';g.fillRect(0,0,151,MAP.height);
 const groundTex=new T.CanvasTexture(groundCanvas);groundTex.colorSpace=T.SRGBColorSpace;groundTex.anisotropy=4;
 const ground=new T.Mesh(new T.PlaneGeometry(MAP.width*MAP.scale,MAP.height*MAP.scale),new T.MeshStandardMaterial({map:groundTex,roughness:1}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;town.add(ground);
 box(town,'#72955f',0,-.65,0,MAP.width*MAP.scale,1.2,MAP.height*MAP.scale);
 // Western coast, aligned to x=0..156 in 2D coordinates.
 const oceanGeo=new T.PlaneGeometry(156*MAP.scale,MAP.height*MAP.scale,12,90);oceanGeo.rotateX(-Math.PI/2);
 const ocean=new T.Mesh(oceanGeo,new T.MeshStandardMaterial({color:'#53b5ce',roughness:.28,metalness:.2}));const ov=toWorld(78,MAP.height/2);ocean.position.set(ov.x,.055,ov.z);scene.add(ocean);water.push({mesh:ocean,base:new Float32Array(oceanGeo.attributes.position.array),ocean:true});
 for(let y=25;y<MAP.height;y+=24){const p=group(150,y);box(p,'#d8f3eb',0,.09,0,.1,.025,2.2+rand()*1.4)}
 // Boardwalk follows the coast without replacing the 2D roads.
 for(let y=70;y<1300;y+=8){const p=group(179,y);box(p,'#d5b888',0,.08,0,1.6,.16,1.38);if(y%24===22)lamp(189,y)}
 function civic(o){const p=group(o.x,o.y),i=o.index;
  const wall=['#fff0d2','#e8f1e5','#d2e9ed','#f9dde3','#e4efdf','#e5def2','#f6e4b9','#d6e7e3','#e4ecce','#e4f0ed','#dfeddb'][i],top=['#dc967e','#7fb8a7','#8cb6cc','#d998b1','#7eb29b','#a79bc6','#e3bb70','#8cbdb8','#9abd82','#8bc6cb','#8dbb9c'][i],sign=['#9a5845','#396e64','#43677e','#92566d','#39715f','#685a81','#846329','#477671','#527544','#427f88','#4c7a5d'][i];
  const park=i===8||i===10,sea=i===9;let h=park?3.4:i===1?6.7:5.6,w=park?7.4:10.8,d=park?5.2:7.5;
  box(p,'#c5c6b3',0,.12,1.7,w+2,.24,d+5);box(p,wall,0,h/2,0,w,h,d);mesh(p,roof,top,0,h+1.25,0,w*.78,2.8,d*.82);
  for(const x of [-w/2+.22,w/2-.22])box(p,'#f9f5df',x,h/2,d/2+.05,.25,h,.18);
  box(p,'#92715c',0,1.22,d/2+.08,1.8,2.44,.15);box(p,'#99c2c4',0,1.65,d/2+.18,1.35,1.3,.06);orb(p,'#eec36b',.55,1.02,d/2+.25,.07,.07,.06);
  for(const x of [-3.6,3.6]){if(park&&Math.abs(x)>w/2-.6)continue;box(p,'#faf7e7',x,2.5,d/2+.09,2.2,2.3,.15);box(p,'#75a6b3',x,2.5,d/2+.18,1.9,2,.12);box(p,'#e9f5e9',x,2.5,d/2+.26,.1,2.1,.1);box(p,'#edf3e1',x,2.5,d/2+.26,2,.1,.1);box(p,'#ac795d',x,1.35,d/2+.3,2.25,.32,.55);for(let n=0;n<5;n++){orb(p,'#5b9565',x-.8+n*.4,1.6,d/2+.36,.25,.2,.2);orb(p,i%2?'#f4b1b2':'#fff1ab',x-.8+n*.4,1.8,d/2+.4,.11,.13,.11)}}
  for(const s of [-1,1]){box(p,'#496a64',s*1.35,2.3,d/2+.17,.08,.5,.12);orb(p,'#ffe8ab',s*1.35,2.2,d/2+.3,.16,.23,.16)}
  for(let k=0;k<8;k++)box(p,k%2?'#fff3d5':top,-1.4+k*.4,2.9,d/2+.6,.4,.12,1.25);
  box(p,'#f2eddc',0,.25,d/2+.8,3.4,.5,1.4);box(p,'#d9d5bf',0,.1,d/2+1.7,4,.2,1.2);
  label(p,o.label,0,h-.65,d/2+.18,park?6.4:8.2,sign);
  if(i===1){box(p,'#f5ead0',0,h+1,2.6,1.6,1.6,.25);const clock=new T.Mesh(new T.CircleGeometry(.58,32),mat('#fffaf1'));clock.position.set(0,h+1,2.75);p.add(clock);box(p,'#406164',0,h+1.18,2.8,.05,.38,.04);box(p,'#406164',.17,h+1,2.8,.34,.05,.04);mesh(p,tube,'#d1cfbc',4,h+2,0,.04,4,.04);box(p,'#79b7c0',4.65,h+3.3,0,1.3,.75,.05)}
  if(i===3){for(const s of [-1,1])orb(p,'#e795aa',s*.35,h+1,2.6,.52,.5,.16);mesh(p,roof,'#e795aa',0,h+.58,2.6,.62,.6,.17)}
  if(i===7){for(let j=0;j<3;j++){box(p,['#588bc0','#dbaa55','#6a9970'][j],-3+j*1.3,.6,d/2+2.9,.9,1.2,.9);box(p,'#e8f0db',-3+j*1.3,1.24,d/2+2.9,1,.12,1)}}
  if(park){for(let j=0;j<7;j++){const a=j*2.4;flowers(o.x+Math.cos(a)*40,o.y+Math.sin(a)*31,'#f5b5d1')}bench(o.x+43,o.y+16,-.5)}
  if(sea){label(p,'SEASIDE',0,h+.4,d/2+.2,3.2,'#3a8d9e');for(const s of [-1,1]){const ring=new T.Mesh(new T.TorusGeometry(.5,.15,8,24),mat('#f7a15d'));ring.position.set(s*4,1.5,d/2+.2);p.add(ring)}}
  block(o.x,o.y,w+.5,d+.5,h+2.8);const v=toWorld(o.x,o.y);doors.push({key:o.key,label:o.label,index:i,x:v.x,z:v.z+d/2+2.3,bx:v.x,bz:v.z,mapX:o.x,mapY:o.y,kind:'mission'});
  lamp(o.x-w/MAP.scale/2-7,o.y+20);flowers(o.x+w/MAP.scale/2+9,o.y+20,i%2?'#e9a1bd':'#fff1a8');
 }
 missionObjects.forEach(civic);
 const descriptions={goal:'여행의 끝에 만나는 꿈의 아파트. 북쪽 마을의 가장 높은 집이에요.',gtx:'역 앞에서 잠깐 쉬어가요. 철길 너머로 새로운 여행을 상상해 보세요.',tomb:'융건릉의 산책길과 역사를 둘러보세요.',shop:'십이지신 친구와 회복·은행 수리 아이템을 구매해요.',bank:'초록색 문 앞으로 오세요. 모은 지원금으로 주식과 적금을 체험할 수 있어요.',tower:'서쪽 해안과 마을을 바라보는 전망대예요.'};
 let towerNumber=0;
 for(const o of layout){const p=group(o.x,o.y),v=toWorld(o.x,o.y);
  if(o.type==='goal'){
   for(const [x,w,h] of [[-4,6,16],[3,6,20]]){box(p,'#edf0e6',x,h/2,0,w,h,7);box(p,'#7bb5a8',x,h+.12,0,w+.3,1.2,7.3);for(let floor=0;floor<h/2.5-1;floor++)for(let col=0;col<3;col++){box(p,'#7fabb7',x-1.8+col*1.8,2+floor*2.3,3.55,1.15,1.3,.12);box(p,'#d7decf',x-1.8+col*1.8,1.28+floor*2.3,3.7,1.5,.15,.45)}}box(p,'#466b71',0,1.3,3.6,2.5,2.6,.2);label(p,'꿈의 아파트',0,3.6,3.8,7);block(o.x,o.y,14,8,21);
  }else if(o.type==='gtx'){
   box(p,'#e4eee9',0,2.8,0,13,5.6,7);box(p,'#305d70',0,5.6,0,15,.6,8.6);for(let x=-5;x<=5;x+=2.5)box(p,'#83bcc8',x,2.5,3.55,1.9,3.8,.1);label(p,'GTX 동탄역',0,4.8,3.7,10,'#356e87');block(o.x,o.y,14,8,6.5);
   for(const z of [-6.3,-8.4])box(p,'#738080',0,.12,z,24,.16,.12);for(let i=0;i<28;i++)box(p,'#9e8a77',-12+i*.9,.04,-7.35,.2,.12,2.7);
   box(p,'#f1f4ef',2,1.3,-7.4,12,2.5,1.8);box(p,'#65aaad',2,.75,-6.46,12,.38,.08);for(let i=0;i<7;i++)box(p,'#628a9d',-3+i*1.6,1.65,-6.45,1.1,.8,.09);block(o.x,o.y-41,13,3,3);
  }else if(o.type==='tomb'){
   orb(p,'#7baf62',0,.5,-2,5,2.8,4);orb(p,'#8bb76e',5,.4,-4,3.8,2.2,3.2);for(const s of [-1,1]){box(p,'#a45342',s*3.4,2.3,4,.3,4.6,.3);box(p,'#874539',s*3.4,.2,4,.65,.4,.65)}box(p,'#a7503f',0,4.3,4,7.5,.35,.4);box(p,'#555b62',0,4.6,4,8,.35,1.3);label(p,'융건릉',0,3.7,4.25,3.5,'#854a3c');block(o.x,o.y-12,11,8,3);for(const s of [-1,1])mesh(p,tube,'#d7d3bd',s*2.7,.6,2,.4,1.2,.4);
  }else if(o.type==='shop'){
   p.name='guardian-shop';box(p,'#fff0ce',0,2.4,0,9,4.8,6.5);box(p,'#5b8b72',0,4.9,0,10,.6,7.5);
   for(let i=0;i<7;i++)box(p,i%2?'#fff5de':'#eeac68',-3.6+i*1.2,3.25,4.0,1.2,.3,2);
   box(p,'#497e6d',0,1.5,3.35,2,3,.15);for(const x of [-2.8,2.8])box(p,'#99cbd0',x,1.9,3.35,2,1.9,.15);
   box(p,'#e3cf9c',0,.1,4.6,5,.2,2.8);label(p,'동물 · 아이템 상점',0,4.2,3.6,8,'#96652f');p.scale.set(.7,.8,.7);block(o.x,o.y,7,4.9,4.4);
  }else if(o.type==='bank'){
   p.name='bank-building';
   // A rounded little fortress: wider hall, twin towers and cream battlements.
   box(p,'#eee3d1',0,3.8,0,11.4,7.6,6.5);box(p,'#d6c4a4',0,.35,0,11.8,.7,6.8);
   box(p,'#648c83',0,7.65,0,11.8,.5,7);box(p,'#fff0d5',0,8,0,12,.35,7.2);
   for(let x=-4.8;x<=4.9;x+=1.6)for(const z of [-3.3,3.3])box(p,'#fff0d5',x,8.5,z,.9,1,.65);
   for(const x of [-6.2,6.2]){
    const tower=mesh(p,tube,'#e6d6b9',x,4.6,0,1.65,9.2,1.65);tower.name='bank-castle-tower';
    mesh(p,tube,'#cbbb9b',x,.35,0,1.85,.7,1.85);mesh(p,tube,'#fff0d5',x,9.2,0,1.9,.55,1.9);
    for(let i=0;i<8;i++){const a=i*Math.PI/4;box(p,'#fff0d5',x+Math.cos(a)*1.55,9.8,Math.sin(a)*1.55,.65,.9,.65)}
    for(const y of [3.3,6.6]){box(p,'#486e75',x,y,1.64,.65,1.45,.12);orb(p,'#486e75',x,y+.7,1.64,.325,.33,.08);}
    mesh(p,tube,'#bd9348',x,11,0,.05,2.5,.05);box(p,x<0?'#e8ae65':'#7cb7a2',x+.5,11.7,0,1,.6,.06);
    roundBlock(o.x+x/MAP.scale,o.y,1.85);cameraBlocks.push({x:v.x+x,z:v.z,w:1.9,d:1.9,h:12.5});
   }
   for(const x of [-3.6,3.6]){box(p,'#d4c3a5',x,5.9,3.3,1.35,2.1,.15);box(p,'#79b0b7',x,5.9,3.42,1.05,1.75,.1);box(p,'#fff0d5',x,5.9,3.5,.12,1.8,.08);}
   orb(p,'#e2b95e',0,6.6,3.5,.65,.65,.12);label(p,'★',0,6.6,3.65,.85,'#aa8134');
   for(const x of [-3.6,3.6]){mesh(p,tube,'#fff2d9',x,2.6,3.6,.3,5.2,.3);box(p,'#d4cbb7',x,.2,3.6,.9,.4,.9)}
   // A clear double doorway, warm lamps, and a walkable mat face the approach path.
   box(p,'#fff6dc',0,1.7,3.32,3.2,3.4,.25);box(p,'#254f4e',0,1.6,3.49,2.75,3.1,.14);
   for(const x of [-.68,.68]){box(p,'#63aaa8',x,1.65,3.6,1.24,2.85,.12);box(p,'#c6e6dd',x,2.14,3.68,1.02,1.5,.06);box(p,'#d7b65b',x<0?-.15:.15,1.42,3.75,.09,.52,.1)}
   box(p,'#397565',0,3.57,3.9,3.8,.28,1.7);box(p,'#f3cf77',0,3.47,4.7,3.7,.1,.12);
   for(const x of [-1.8,1.8]){box(p,'#496b60',x,2.7,3.42,.16,.6,.15);orb(p,'#ffe6a0',x,2.6,3.58,.18,.28,.16)}
   box(p,'#ddd5bd',0,.1,4.65,4.8,.2,2.8);box(p,'#72a18b',0,.22,5.12,3.4,.04,1.3);
   for(const x of [-.32,.32])orb(p,'#fff3c8',x,.25,5.13+(x<0?.14:-.14),.12,.02,.22);
   label(p,'입구',0,3.05,3.8,1.25,'#316f5e');label(p,'화성 행복은행',0,4.9,3.8,8,'#446a74');block(o.x,o.y,11.8,7,8.8);
  }else if(o.type==='tower'){
   for(const s of [-1,1])for(const z of [-1.3,1.3])box(p,'#9f805c',s*1.3,3,z,.18,6,.18);box(p,'#d8bb87',0,5.7,0,3.4,.35,3.4);mesh(p,roof,'#567b79',0,7,0,3,2,3);for(const z of [-1.6,1.6])box(p,'#b29467',0,6.25,z,3.2,.12,.12);block(o.x,o.y,3.5,3.5,8);
  }else if(o.type==='lake'){
   const r=Math.max(25,Math.min(90,Number(o.r)||52))*MAP.scale;mesh(p,tube,'#d0d5b4',0,.04,0,r+.55,.14,r*.8+.55);const geo=new T.CircleGeometry(r,64);geo.rotateX(-Math.PI/2);geo.scale(1,1,.8);const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:'#69bdc8',roughness:.25,metalness:.2}));m.position.set(v.x,.15,v.z);scene.add(m);water.push({mesh:m,base:new Float32Array(geo.attributes.position.array)});obstacles.push({x:v.x,z:v.z,r:r+.5});
   for(let i=0;i<8;i++){const a=i*2.4;orb(p,'#aaa98b',Math.cos(a)*(r+.6),.25,Math.sin(a)*(r*.8+.6),.4,.4,.45)}
   for(let i=0;i<7;i++){const a=i*2.4;mesh(p,tube,'#82ae75',Math.cos(a)*r*.65,.22,Math.sin(a)*r*.5,.35,.025,.29);orb(p,'#f1b4c5',Math.cos(a)*r*.65,.3,Math.sin(a)*r*.5,.12,.09,.12)}
   bench(o.x-(r+3)/MAP.scale,o.y,-Math.PI/2);
  }else if(o.type==='tree'){tree(o.x,o.y,Math.max(.6,Math.min(1.6,o.s||1)),o.y>450&&o.y<700&&o.x<480)}
  else if(o.type==='bench')bench(o.x,o.y);
  else if(o.type==='lamp')lamp(o.x,o.y);
  else if(o.type==='flower')flowers(o.x,o.y,/^#[0-9a-f]{6}$/i.test(o.col)?o.col:'#f3b1be');
  else if(o.type==='fence')fence(o);
  else if(o.type==='bridge'){for(let i=0;i<15;i++)box(p,'#bf9a68',-3+i*.43,.3,0,.4,.5,2.7);for(const z of [-1.35,1.35]){box(p,'#9c7a52',0,1.1,z,6.5,.12,.12);for(let i=0;i<6;i++)box(p,'#9c7a52',-3+i*1.2,.8,z,.12,1.5,.12)}}
  else if(o.type==='boat2'){const boat=new T.Group();boat.position.copy(p.position);scene.add(boat);mesh(boat,roof,'#c88458',0,.27,0,1.3,.7,2.3);box(boat,'#f5e8cf',0,.7,0,1.3,.4,2.5);mesh(boat,tube,'#947c59',0,1.8,0,.045,2.8,.045);const sail=new T.Mesh(new T.PlaneGeometry(1.3,1.8),new T.MeshStandardMaterial({color:'#fff4d0',side:T.DoubleSide}));sail.position.set(.6,2,0);boat.add(sail);boats.push(boat)}
  else if(o.type==='car'){box(p,'#e4b854',0,.65,0,1.7,.7,3);box(p,'#9fc7c9',0,1.2,-.1,1.4,.65,1.5);for(const x of [-.85,.85])for(const z of [-.95,.95])orb(p,'#425263',x,.35,z,.22,.3,.3);roundBlock(o.x,o.y,1.6)}
  else if(o.type==='signpost'){box(p,'#927957',0,1,0,.12,2,.12);label(p,String(o.label||'산책길').slice(0,24),0,1.9,.1,3.4,'#547b68')}
  else if(o.type==='house'){box(p,'#efe0c1',0,2,0,5,4,4);mesh(p,roof,'#d8977e',0,5,0,4.1,2.5,3.4);box(p,'#6c9ca5',-1.2,2,2.05,1,1.3,.1);box(p,'#92765b',.8,1.1,2.05,1,2.2,.1);block(o.x,o.y,5.5,4.5,6)}
  else if(o.type==='worker'&&o.kind==='farm'){for(let row=0;row<5;row++){box(p,'#947351',0,.06,-2+row*.8,4,.12,.45);for(let j=0;j<6;j++)orb(p,'#90b867',-1.7+j*.65,.27,-2+row*.8,.23,.22,.23)}}
  if(['goal','gtx','tomb','shop','bank','tower'].includes(o.type)){const names={goal:'꿈의 아파트',gtx:'GTX 동탄역',tomb:'융건릉',shop:'수호대 상점',bank:'화성 행복은행',tower:'해안 전망대 '+(o.type==='tower'?++towerNumber:'')};landmarks.push({key:o.type+'-'+landmarks.length,label:names[o.type],kind:o.type==='bank'?'bank':o.type==='shop'?'shop':'landmark',x:v.x,z:v.z+(o.type==='tower'?3.5:o.type==='bank'?5.6:o.type==='shop'?4.55:6.5),mapX:o.x,mapY:o.y,description:descriptions[o.type]})}
 }
 // Additional planting follows the original roads and keeps all entrances clear.
 function reserved(x,y,pad=0){if(bigObjects.some(o=>Math.hypot(x-o.x,y-o.y)<(o.type==='lake'?(o.r||52)+25:60)+pad))return true;if(spine.some(s=>Math.hypot(x-s.x,y-s.y)<40+pad))return true;return false}
 for(let i=0;i<175;i++){const x=193+rand()*660,y=28+rand()*1290;if(!reserved(x,y))tree(x,y,.7+rand()*.65,i%9===0)}
 for(let i=0;i<180;i++){const x=190+rand()*665,y=20+rand()*1310;if(!reserved(x,y,-12))flowers(x,y,['#efb7c9','#faf2b6','#bbd2ef'][i%3])}
 for(let i=7;i<spine.length;i+=16){const s=spine[i];lamp(s.x-34,s.y);if(i%32===7)bench(s.x+40,s.y)}
 // Distant hills sit outside the walkable map, keeping the horizon open.
 for(let i=0;i<24;i++){const x=i%2?-25:925,y=-30+i*62,p=group(x,y);orb(p,['#86b69d','#9ac5a8','#afd1b4'][i%3],0,-2,0,10+rand()*8,7+rand()*9,16)}
 for(let i=0;i<9;i++){const p=group(250+i*75,-70,scene);p.position.y=24+rand()*12;for(let j=0;j<3;j++)orb(p,'#fff7e7',j*3,Math.sin(j)*1.5,0,3.9,1.8,2);clouds.push(p)}
 const start=toWorld(260,625);
 // Batch repeated meshes to keep the enlarged landscape inexpensive to draw.
 const visibility=createCameraVisibility(sightTrees);town.updateMatrixWorld(true);const batches=new Map();town.traverse(o=>{if(!o.isMesh||o.material.map)return;const k=o.geometry.uuid+o.material.uuid+(o.userData.sightTree!==undefined?':tree':'');if(!batches.has(k))batches.set(k,[]);batches.get(k).push(o)});
 for(const list of batches.values()){const batch=new T.InstancedMesh(list[0].geometry,list[0].material,list.length);list.forEach((o,i)=>{batch.setMatrixAt(i,o.matrixWorld);o.removeFromParent()});if(list[0].userData.sightTree!==undefined)visibility.bind(batch,list);batch.castShadow=true;batch.receiveShadow=true;scene.add(batch)}
 function allowed(x,z){const p=toMap(x,z);if(p.x<173||p.x>MAP.width-8||p.y<10||p.y>MAP.height-10)return false;return !obstacles.some(b=>b.r?Math.hypot(x-b.x,z-b.z)<b.r+.32:Math.abs(x-b.x)<b.w+.36&&Math.abs(z-b.z)<b.d+.36)}
 function safeSpawn(point){if(allowed(point.x,point.z))return point;for(let r=1;r<=14;r+=.75)for(let a=0;a<Math.PI*2;a+=Math.PI/12){const p={x:point.x+Math.cos(a)*r,z:point.z+Math.sin(a)*r};if(allowed(p.x,p.z))return p}return start}
 for(const d of [...doors,...landmarks]){const point=safeSpawn(d);d.x=point.x;d.z=point.z;}
 function animate(t,reduced){if(reduced)return;for(const w of water){const a=w.mesh.geometry.attributes.position;for(let i=0;i<a.count;i++){const x=w.base[i*3],z=w.base[i*3+2];a.array[i*3+1]=w.base[i*3+1]+Math.sin(x*.6+z*.25+t*1.25)*(w.ocean?.035:.018)}a.needsUpdate=true}boats.forEach((b,i)=>{b.position.y=.15+Math.sin(t*1.2+i)*.07;b.rotation.z=Math.sin(t+i)*.035});clouds.forEach((c,i)=>{c.position.x+=Math.sin(t*.02+i)*.0008})}
 const mapLabels=createMapLabels([...doors,...landmarks]);
 function drawMap(c,pos,selected,progress,angle,width,height,large=false){
  c.clearRect(0,0,width,height);c.fillStyle='#f5f8ee';c.fillRect(0,0,width,height);const margin=large?24:10,scale=Math.min((width-margin*2)/MAP.width,(height-margin*2)/MAP.height),ox=(width-MAP.width*scale)/2,oy=(height-MAP.height*scale)/2;
  c.drawImage(groundCanvas,ox,oy,MAP.width*scale,MAP.height*scale);
  const dot=(x,y)=>[ox+x*scale,oy+y*scale];
  for(const o of layout.filter(o=>o.type==='lake')){const [x,y]=dot(o.x,o.y);c.fillStyle='#65b9c8';c.beginPath();c.ellipse(x,y,(o.r||52)*scale,(o.r||52)*scale*.8,0,0,Math.PI*2);c.fill()}
  for(const tree of tacticalTrees){const p=toMap(tree.x,tree.z),[x,y]=dot(p.x,p.y);c.fillStyle='#6a9e6d88';c.beginPath();c.arc(x,y,large?2.3:1.2,0,Math.PI*2);c.fill()}
  const mp=toMap(pos.x,pos.z),[px,py]=dot(mp.x,mp.y);
  if(selected){const dest=toMap(selected.x,selected.z),[tx,ty]=dot(dest.x,dest.y);c.strokeStyle='#cf8a29';c.lineWidth=2;c.setLineDash([4,4]);c.beginPath();c.moveTo(px,py);c.lineTo(tx,ty);c.stroke();c.setLineDash([]);c.beginPath();c.arc(tx,ty,large?11:8,0,Math.PI*2);c.stroke()}
  const labels=width<=110?[]:mapLabels.draw(c,width,height,large,dot,selected,progress);
  c.save();c.translate(px,py);c.rotate(-angle);c.fillStyle='#fff';c.beginPath();c.arc(0,0,7,0,Math.PI*2);c.fill();c.fillStyle='#1d6b61';c.beginPath();c.moveTo(0,8);c.lineTo(-5,-5);c.lineTo(5,-5);c.closePath();c.fill();c.restore();c.fillStyle='#36594e';c.font='bold '+(large?16:14)+'px system-ui';c.textAlign='left';c.fillText('N',8,15);return labels;
 }
 function drawBankGoal(c,width,height,large=false,hp=100){
  const bank=landmarks.find(d=>d.kind==='bank');if(!bank)return;
  const margin=large?24:10,scale=Math.min((width-margin*2)/MAP.width,(height-margin*2)/MAP.height);
  const shop=landmarks.find(d=>d.kind==='shop');if(shop)drawShopGoal(c,(width-MAP.width*scale)/2+shop.mapX*scale,(height-MAP.height*scale)/2+shop.mapY*scale,large,width<=110);
  paintBankGoal(c,(width-MAP.width*scale)/2+bank.mapX*scale,(height-MAP.height*scale)/2+bank.mapY*scale,large,hp,width<=110);
 }
 function region(x,z){const p=toMap(x,z);return p.x<300?'제부도 · 서해 산책길':p.y<380?'역과 주거마을':p.y>920?'청년 · 가족마을':p.x>640?'동탄 · 공원 산책길':'융건릉 · 중앙마을'}
 return {visibility,layout,treasurePlants,tacticalTrees,doors,landmarks,obstacles,cameraBlocks,start:safeSpawn(start),allowed,safeSpawn,animate,drawMap,drawBankGoal,region,groundCanvas};
}
