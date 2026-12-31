// What went wrong, written where it can be read afterwards: the log of the
// local server that serves the game, and the browser's own storage. Nothing
// leaves this machine. A worker notices when the page itself stops answering.
const KEY='riftFallas';let told=0,where='inicio';
const send=text=>{try{fetch('/falla?'+encodeURIComponent(text.slice(0,900)),{cache:'no-store'}).catch(()=>{})}catch{}};
export function report(kind,detail){
 if(told++>12)return;const text=kind+' · '+where+' · '+String(detail?.stack||detail);send(text);
 try{const l=JSON.parse(localStorage.getItem(KEY)||'[]');l.push(new Date().toISOString()+' '+text.slice(0,600));localStorage.setItem(KEY,JSON.stringify(l.slice(-10)))}catch{}
}
let beat=null,at=0;
export function pulse(now,place){where=place;if(beat&&now-at>500){at=now;beat.postMessage(place)}}
export function watch(){
 addEventListener('error',e=>report('error',e.error||e.message));addEventListener('unhandledrejection',e=>report('promesa',e.reason));
 document.addEventListener('webglcontextlost',()=>report('video','se perdió el contexto gráfico'),true);document.addEventListener('webglcontextrestored',()=>report('video','volvió el contexto gráfico'),true);
 try{
  const src=`let t=0,w='',said=false;onmessage=e=>{if(e.data===null){t=0;return}t=Date.now();w=e.data;if(said){said=false;fetch('${location.origin}/falla?'+encodeURIComponent('volvió a responder · '+w)).catch(()=>{})}};setInterval(()=>{if(t&&!said&&Date.now()-t>5000){said=true;fetch('${location.origin}/falla?'+encodeURIComponent('página colgada más de 5 s · '+w)).catch(()=>{})}},1000)`;
  beat=new Worker(URL.createObjectURL(new Blob([src],{type:'text/javascript'})));document.addEventListener('visibilitychange',()=>{if(document.hidden)beat.postMessage(null)});
 }catch{beat=null}
}
