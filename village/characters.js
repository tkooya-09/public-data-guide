import * as T from './three.module.js';


import {upgradeSculptHero} from './sculpt-models.js?v=24';
import {createHero} from './hero-friends.js?v=14';
export const CHARACTERS=[
 {id:'koriyo',name:'코리요',description:'노란 별 머리의 다정한 탐험대장',color:'#ffd24d'},
 {id:'alkong',name:'알콩이',description:'분홍 원피스의 사랑스러운 친구',color:'#efa9bc'},
 {id:'dalkong',name:'달콩이',description:'알록달록 알 모자를 쓴 씩씩한 친구',color:'#c6ce83'},
 {id:'trex',name:'티렉스',description:'초록빛 몸과 튼튼한 꼬리의 공룡 친구',color:'#79b58b'}
];
export function createCharacter(id){const model=createHero(id);model.ready=upgradeSculptHero(id,model);return model}

// Use the same models for selection portraits and for the walking avatar.
export function characterPortraits(models){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true});renderer.setSize(320,320);renderer.setPixelRatio(1);renderer.outputColorSpace=T.SRGBColorSpace;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(37,1,.1,30);
 scene.add(new T.HemisphereLight('#fff8ee','#a4bfbb',2.5));const sun=new T.DirectionalLight('#fff2df',2.2);sun.position.set(-3,6,5);scene.add(sun);const fill=new T.DirectionalLight('#e3fff4',1.3);fill.position.set(3,4,-5);scene.add(fill);
 function capture(back){camera.position.set(back?-3.1:3.1,2.65,back?-6.1:6.1);camera.lookAt(0,1.5,0);return models.map(model=>{const parent=model.root.parent,position=model.root.position.clone(),rotation=model.body.rotation.clone(),bodyPosition=model.body.position.clone();try{scene.add(model.root);model.root.position.set(0,0,0);model.body.rotation.set(0,0,0);model.animate(0,false,0,false);renderer.render(scene,camera);return renderer.domElement.toDataURL('image/png')}finally{scene.remove(model.root);model.root.position.copy(position);model.body.rotation.copy(rotation);model.body.position.copy(bodyPosition);if(parent)parent.add(model.root)}})}
 try{return {front:capture(false),back:capture(true)}}finally{renderer.dispose();renderer.forceContextLoss()}
}
