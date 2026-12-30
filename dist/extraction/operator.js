import {designedSkin,equipmentTemplate,newBlade,bladeKey,newGun,gunKey,fitParts,holds} from './field-design.js?v=151';
import {agentReady,assembleAgent,wearLook} from './agent.js?v=151';
import {fitGloves,withoutHands} from './gloves.js?v=151';
import * as T from 'three';
export const pivots={body:[0,0,0],head:[0,1.56,0],armL:[-.3,1.45,0],foreL:[-.39,1.17,0],armR:[.3,1.45,0],foreR:[.39,1.17,0],thighL:[-.126,.96,0],shinL:[-.145,.52,-.005],thighR:[.126,.96,0],shinR:[.145,.52,-.005],footL:[-.15,.13,0],footR:[.15,.13,0],pelvis:[0,.96,0]};
export const skinNames=['body','head','armL','foreL','armR','foreR','thighL','shinL','thighR','shinR','footL','footR','pelvis'];
export function skinPartsFrom(original){const parts=[];original?.traverse(n=>{if(n.isSkinnedMesh)parts.push(n)});return parts}
function mountBlade(joints,p){
 const sword=newBlade(p);if(joints.handL){joints.handL.add(sword);sword.position.set(.030,-.079,-.068)}else{joints.foreL.add(sword);sword.position.set(-.017,-.265,.025)}sword.rotation.set(1.43,0,.16);return sword;
}
export function refreshBlade(o,p){
 if(!o.sword||o.bladeKind===bladeKey(p))return;
 const old=o.sword;o.sword=mountBlade(o.joints,p);o.sword.quaternion.copy(old.quaternion);o.sword.visible=old.visible;
 old.removeFromParent();o.bladeKind=bladeKey(p);
}
// Swap clothes in place: the skeleton, weapons and animation state stay.
export function refreshOutfit(o,p){if(o.agent)wearLook(o,p)}
function mountGun(o,p,fallback){
 const rifle=fitParts(newGun(p,fallback),p);o.gunKind=gunKey(p);
 o.hold=holds[rifle?.userData.kind]||holds.carbine;
 if(rifle){o.torso.add(rifle);rifle.position.set(-.09,1.32,.30)}
 o.rifle=rifle;o.mag=undefined;o.lastStockOffset=null;
}
export function refreshGun(o,p){
 if(!o.rifle||o.gunKind===gunKey(p))return;
 const old=o.rifle;mountGun(o,p,old);o.rifle.visible=old.visible;o.rifle.quaternion.copy(old.quaternion);old.removeFromParent();
}
export function buildOperator(original,skinParts,p,material=m=>m,lowSkinParts=[]){
 if(agentReady()){
  const o=assembleAgent(p);o.sword=mountBlade(o.joints,p);o.bladeKind=bladeKey(p);mountGun(o,p,original?.getObjectByName('rifle'));return o;
 }
 let root=new T.Group(),torso=new T.Group(),joints={};root.add(torso);
 if(skinParts.length){
  // The field mesh ships its own anatomical pivots. Use its inverse binds
  // even when the weapon props are cloned from the fallback model.
  const src=skinParts[0],bind=src.userData.fieldFit===53?src.skeleton:null;
  const anchors=bind?Object.fromEntries(bind.bones.map((bone,i)=>[bone.name,
    new T.Vector3().setFromMatrixPosition(bind.boneInverses[i].clone().invert()).toArray()])):pivots;
  for(let key of ['body','pelvis',...skinNames.filter(k=>k!=='body'&&k!=='pelvis')]){let parent=key==='body'?null:key.startsWith('fore')?'arm'+key.at(-1):key.startsWith('shin')?'thigh'+key.at(-1):key.startsWith('foot')?'shin'+key.at(-1):key.startsWith('thigh')?'pelvis':'body';let bone=new T.Bone();bone.name=key;bone.position.fromArray(anchors[key]);if(parent)bone.position.sub(new T.Vector3(...anchors[parent]));(parent?joints[parent]:torso).add(bone);joints[key]=bone}
  root.updateMatrixWorld(true);
  let skeleton=new T.Skeleton(skinNames.map(k=>joints[k]));
  // Only the detailed deployed body has a cuff to cut; stand-ins keep their fists.
  const o={root,torso,joints},gloves=p.enemy&&bind?fitGloves(o,p):null;
  const high=[],low=[];for(let src of [...skinParts,...lowSkinParts]){let design=designedSkin({geometry:src.geometry,material:material(src.material)},p),isLow=lowSkinParts.includes(src),mesh=new T.SkinnedMesh(gloves&&!isLow?withoutHands(design.geometry):design.geometry,design.material);torso.add(mesh);mesh.bind(skeleton);mesh.frustumCulled=false;mesh.castShadow=true;mesh.receiveShadow=false;mesh.visible=!isLow;(isLow?low:high).push(mesh)}
  const gear=equipmentTemplate(p).map(part=>{const mesh=new T.SkinnedMesh(part.geometry,part.material);torso.add(mesh);mesh.bind(skeleton);mesh.frustumCulled=false;mesh.castShadow=true;return mesh});
  const sword=mountBlade(joints,p);
  if(gloves)high.push(gloves);
  Object.assign(o,{sword,skeleton,gear,bladeKind:bladeKey(p),hipHeight:anchors.pelvis[1],lod:low.length?{high,low}:null});
  mountGun(o,p,original?.getObjectByName('rifle'));return o;
 }
 let m=new T.Mesh(new T.CapsuleGeometry(.32,1.1,4,8),new T.MeshStandardMaterial({color:p.enemy?0xa95741:0x42696e}));m.position.y=.87;torso.add(m);return {root,torso,joints}
}
