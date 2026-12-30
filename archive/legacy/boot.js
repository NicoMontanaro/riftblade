import * as THREE from './vendor/three.module.js';
import {GLTFLoader} from './vendor/GLTFLoader.js';
import {MeshoptDecoder} from './vendor/meshopt_decoder.module.js';
import {mergeGeometries} from './vendor/BufferGeometryUtils.js';
import {createNavigation} from "./nav.js";window.createNavigation=createNavigation;
import * as motion from "./motion.js";window.motionMath=motion;
window.MeshoptDecoder=MeshoptDecoder;window.GLTFLoader=GLTFLoader;window.mergeGeometries=mergeGeometries;
const gpuCanvas=()=>document.getElementById('game');
const enter=document.getElementById('start');
enter.disabled=true;enter.textContent='PREPARANDO EL MOTOR…';
function script(src){return new Promise((resolve,reject)=>{const el=document.createElement('script');el.src=src;el.onload=resolve;el.onerror=reject;document.body.appendChild(el)})}
function freshCanvas(){const c=gpuCanvas(),n=c.cloneNode(false);c.replaceWith(n);return n}
let active=null;let backendChoice=new URLSearchParams(location.search).get('mode');try{backendChoice=backendChoice||sessionStorage.getItem('riftBackendRetry')}catch{}
try{
if(navigator.gpu&&backendChoice!=='webgl'&&backendChoice!=='cpu'){
 const adapter=await navigator.gpu.requestAdapter({powerPreference:'high-performance'});
 if(adapter){
  const GPU=await import('./vendor/three.webgpu.js');
  const r=new GPU.WebGPURenderer({canvas:gpuCanvas(),alpha:false,powerPreference:'high-performance',antialias:false,depth:true,stencil:false});
  await r.init();
  if(r.backend.isWebGPUBackend){window.THREE=GPU;window.activeRenderer=r;active='WebGPU'}
  else if(r.backend.isWebGLBackend){window.THREE=GPU;window.activeRenderer=r;active='WebGL 2'}
 }
}
}catch(e){console.warn('WebGPU no disponible, probando WebGL 2',e);freshCanvas()}
if(!active&&backendChoice!=='cpu'){
 try{const c=gpuCanvas(),ctx=c.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance',depth:true,stencil:false});
 if(ctx){window.THREE=THREE;window.activeRenderer=new THREE.WebGLRenderer({canvas:c,context:ctx,antialias:false,powerPreference:'high-performance'});active='WebGL 2'}}
 catch(e){console.warn('Sin aceleración 3D',e);freshCanvas()}
}
window.renderBackend=active||'Compatibilidad';
window.fallbackRenderer=()=>{if(!active)return false;try{sessionStorage.setItem('riftBackendRetry',active==='WebGPU'?'webgl':'cpu');location.reload();return true}catch{return false}};
if(!active){document.getElementById('quality').disabled=true;document.getElementById('quality').title='Disponible con aceleración gráfica'}
try{await script(active?'engine.js':'renderer-compat.js');await script('scene.js');await script('game.js')}
catch(e){document.getElementById('intro').textContent='No se pudo iniciar el motor. Probá Safari actualizado o recargá la página.';console.error(e);enter.textContent='ERROR DE CARGA'}
