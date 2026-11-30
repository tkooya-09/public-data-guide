import * as T from './three.module.js';
import {GLTFLoader} from './vendor/loaders/GLTFLoader.js';
const canvas=document.getElementById('preview'),status=document.getElementById('status'),walk=document.getElementById('walk');
try{
 const renderer=new T.WebGLRenderer({canvas,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
 const scene=new T.Scene();scene.background=new T.Color('#dcece4');const camera=new T.PerspectiveCamera(32,1,.1,40);scene.add(new T.HemisphereLight('#fff9eb','#a0bda9',2.1));
 for(const [pos,intensity] of [[[-3,5,4],3],[[3,2,3],1],[[1,4,-3],2]]){const light=new T.DirectionalLight('#ffffff',intensity);light.position.set(...pos);scene.add(light)}
 const platform=new T.Mesh(new T.CircleGeometry(1.1,64),new T.MeshBasicMaterial({color:'#c2d8c5'}));platform.rotation.x=-Math.PI/2;platform.position.y=-.015;scene.add(platform);
 let angle=0,model,mixer,action,walking=false,drag=null,old=performance.now();
 function resize(){const w=canvas.clientWidth,h=canvas.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
 function pose(){camera.position.set(Math.sin(angle)*6,2.05,Math.cos(angle)*6);camera.lookAt(0,1.35,0)}
 addEventListener('resize',resize);resize();pose();
 document.querySelectorAll('[data-view]').forEach(button=>button.onclick=()=>{angle=Number(button.dataset.view);pose();document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)))});
 canvas.onpointerdown=e=>{drag=e.clientX;canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{if(drag===null)return;angle+=(drag-e.clientX)*.01;drag=e.clientX;pose();document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed','false'))};canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=()=>{drag=null};
 walk.onclick=()=>{walking=!walking;walk.setAttribute('aria-pressed',String(walking));walk.textContent=walking?'멈추기':'걸어보기';if(action){action.reset().play();mixer.setTime(0)}};
 new GLTFLoader().load('./assets/koriyo-sculpt/koriyo.glb',gltf=>{model=gltf.scene;scene.add(model);mixer=new T.AnimationMixer(model);if(gltf.animations.length){action=mixer.clipAction(gltf.animations[0]);action.play();mixer.setTime(0);walk.disabled=false}status.textContent='좌우로 밀어서 돌려보세요';},undefined,()=>{status.textContent='3D 모델을 불러오지 못했어요. 아래 방향별 이미지와 걷기 모습을 확인해 주세요.'});
 function frame(now){requestAnimationFrame(frame);const dt=Math.min((now-old)/1000,.05);old=now;if(document.hidden)return;if(walking)mixer?.update(dt);renderer.render(scene,camera)}requestAnimationFrame(frame);
}catch(error){status.textContent='이 환경에서는 3D 미리보기를 열 수 없어요. 아래 이미지와 걷기 모습을 확인해 주세요.';console.error(error)}
