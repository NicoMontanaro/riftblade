import * as fort from './defences.js?v=165';
import * as bul from './bulwark.js?v=165';
import * as raids from './raids.js?v=165';
import * as village from './community.js?v=165';
import * as excel from './excellence.js?v=165';
import * as habit from './habits.js?v=165';
import {footstepGate} from './footstep-audio.js?v=165';
import {mouseControls} from './mouse.js?v=165';
import {updateNoise,alertLevel,unaware,beds} from './stealth.js?v=165';
import * as mod from './mods.js?v=165';
import * as rack from './armory.js?v=165';
import * as wear from './outfits.js?v=165';
import * as flame from './wildfire.js?v=165';
import * as water from './tide.js?v=165';
import {tide as estero} from './relief.js?v=165';
import * as nade from './grenades.js?v=165';
import * as toss from './toss.js?v=165';
import * as quest from './missions.js?v=165';
import {campSites,campAt,openCamps,campCrew} from './camps.js?v=165';
import * as aims from './objectives.js?v=165';
import {beginAim,endAim,slideTrigger,peekFire} from './cover.js?v=165';
import {swordPose} from './sword-motion.js?v=165';
import {tickReaction} from './reaction.js?v=165';
import * as mortal from './mortality.js?v=165';
import * as trait from './traits.js?v=165';
import * as spec from './specialists.js?v=165';
import {openUp,SHIELD} from './shield.js?v=165';
import * as peril from './danger.js?v=165';
import * as road from './trail.js?v=165';
import {corpseLife,tickCorpse,beginFall} from './balance.js?v=165';
import {rememberPose,visualPose,resetPose} from './presentation.js?v=165';
import {rangeDamage,hitSnapshot,hitResult,spreadPose,scatter,reticleGap,addImpact,addStain,updateFeedback} from './feedback.js?v=165';
import * as baseSys from './safehouse.js?v=165';
import * as rpg from './progression.js?v=165';
import * as inv from './inventory.js?v=165';
import * as up from './upgrades.js?v=165';
import * as combo from './combo.js?v=165';
import * as hold from './holdout.js?v=165';
import {applyEncounter,paceEncounter,rewardFor,applyCrew,paceCrew} from './encounters.js?v=165';
import {strike,shock,launch,juggle,AMBUSH} from './combat.js?v=165';
import {SLASH} from './timing.js?v=165';
import {district,districtSector} from './district.js?v=165';
import {bounds,regions} from './frontier.js?v=165';
import {kick,climb,descend,freshRecoil,feelOf} from './gunfeel.js?v=165';
import {freshWeight,land as weigh,tickWeight} from './weight.js?v=165';
import {knockdown,tickDown,DOWN} from './knockdown.js?v=165';
import {hitPart} from './reaction.js?v=165';
import {ZONES,cameraPose,traceShot,joystick,aimFriction,followThumb,worldHit} from './camera.js?v=165';
import {makeCaptive,tickCaptive,free,FREE_REACH} from './captive.js?v=165';
import {sentryPosts,placeSentry,calmSentry,ACTIVE} from './sentries.js?v=165';
import * as wall from './lean.js?v=165';
import * as arms from './cadence.js?v=165';
import * as lens from './scope.js?v=165';
import * as sense from './instinct.js?v=165';
import * as corpse from './bodies.js?v=165';
import {against,hideaway} from './context.js?v=165';
import {miss,tickAbsent,mate} from './absent.js?v=165';
import * as under from './under.js?v=165';
import * as chase from './chase.js?v=165';
import * as cellar from './cellars.js?v=165';
import * as home from './returned.js?v=165';
import * as kids from './kids.js?v=165';
import * as pub from './pulperia.js?v=165';
import * as town from './town.js?v=165';
import {forget,trail} from './burrow.js?v=165';
import {discover} from './squad.js?v=165';
import * as host from './hostage.js?v=165';
import * as convoy from './convoy.js?v=165';
import * as radio from './radio.js?v=165';
import * as doors from './doors.js?v=165';
import * as deed from './deeds.js?v=165';
import * as act3 from './phases.js?v=165';
import {chiefs,crown,chiefReward,chiefXP} from './chiefs.js?v=165';
import {rattle as shotFrom,configureEnemy,updateEnemy,hearAt,route,rouse,nav as paths} from './enemies.js?v=165';
import * as wild from './fauna.js?v=165';
import {command,freshSquad} from './squad.js?v=165';
import {underFire} from './tactics.js?v=165';
import {DECK,windowFor,hitConfirmed,lowerBy,clamp,norm,modules,freshSave,canBuild,build,bank,canAct,phase,mapData,placeSolid,liftSolid,lineClear,floorAt,createActor,damage,tickActor,blocked} from './world.js?v=165';
import {createRenderer} from './render.js?v=165';
import {strip,createTacticalMap,heading} from './tactical-map.js?v=165';
import {toggleGuard,cancelGuard,maintainGuard} from './guard.js?v=165';
import {createLayoutEditor} from './control-layout.js?v=165';
import {soundEngine} from './audio.js?v=165';
const $=id=>document.getElementById(id), empty=()=>({metal:0,circuits:0,supplies:0}), key='riftExtractionV02';
let save=freshSave();try{let old=JSON.parse(localStorage.getItem(key));if(old){save={...save,...old,stock:{...save.stock,...old.stock},built:{...save.built,...old.built}}}}catch{}
inv.upgradeSave(save);baseSys.normalizeBase(save);rpg.normalizeProfile(save);up.normalizePlus(save);excel.normalizeMarks(save,inv.gear);mod.normalizeMods(save);camp.normalizeCampaign(save);land.normalizeWorld(save);town.normalizeFair(save.world);village.normalizeCamp(save);raids.normalizeRaids(save);tale.normalizeFolk(save);chore.normalizeErrands(save);way.normalizeWayside(save);asks.normalizeAsks(save);foe.normalizeRival(save);job.normalizeHeist(save);gang.normalizeCrew(save);pup.normalizeDog(save);craft.normalizeSkills(save);hide.normalizeLeather(save);ember.normalizeHearth(save);faith.normalizeFaith(save);bond.setTack(hide.bagsMore(save));coach.normalizeLessons(save);plans.normalizePlan(save);wear.normalizeLook(save);
let settings={sensitivity:.88,invert:false,aimAssist:true,graphics:"auto",volume:.7,ambient:.6,showPerf:false,torch:"auto",tips:true};try{settings={...settings,...JSON.parse(localStorage.getItem('riftControlSettings')||'{}')}}catch{}
if(settings.padScheme!==2){settings.padBindings=migrateBindings(settings.padBindings);settings.padScheme=2;saveSettings()}
function saveSettings(){try{localStorage.setItem('riftControlSettings',JSON.stringify(settings))}catch{}}
function store(){try{localStorage.setItem(key,JSON.stringify(save))}catch{}}
function actor(x,z,enemy=false){let a=createActor(x,z,enemy);a.pitch=0;return a}
function refugeSpawn(){let p=actor(...baseSys.refugeSpawn);p.yaw=0;return p}
// The map with a stool wherever one of the garrison sits down.
const groundwork=()=>{const d=mapData(save.levels);d.fittings.push(...chores.stools(d));return d};
const state={jolt:freshWeight(),combo:combo.freshCombo(),p:refugeSpawn(),foes:[],fallen:[],friends:[],caches:[],shots:[],impacts:[],stains:[],marks:[],time:0,mode:'base',entered:false,data:groundwork(),bag:empty(),run:null,report:null,camera:null,meds:2,grenades:2,grenadesOut:[],blasts:[],camps:[],missions:null};let running=false,fps=60,context=null,fireHeld=false,hitTime=0,hitKind='flesh';
inv.link(save,()=>state.mode==='raid'?state.run:null);
const renderer=await createRenderer($('game'),settings);renderer.rebuild(state.data);$('loading').classList.add('hidden');
const sound=soundEngine(),stepsAudio=footstepGate(),ambience=createAmbience(),sky=skyAt(save.world?.clock||0);function audio(){sound.start()}
function sfx(type,source=state.p){sound.play(type,settings.volume,source,state.p)}
// News is a small click; only steel sounds like steel.
function cue(){sound.work('snap',settings.volume*.5,state.p,state.p,{rate:.78})}
// What it sounds like to bring each weapon to hand.
const slings={twins:['grab',1.18,'lock',1.12],revolver:['grab',1.12,'close',1.1],smg:['grab',1.04,'snap',1.05],shotgun:['grab',.88,'close',.86],bolt:['grab',.86,'lock',.86],carbine:['grab',.94,'snap',.92]};
function unsling(p,blade=p.weapon==='katana'){
 if(blade)return sfx('draw');const [a,r,b,q]=slings[p.gun]||slings.carbine;sound.work(a,settings.volume*.85,p,p,{rate:r});sound.work(b,settings.volume*.6,p,p,{rate:q,late:.13});
}

const padMenu=createPadMenu({root:$('overlay'),hint:$('padHint'),back(){
 if(!$('controlSettings').hidden){$('controlSettings').hidden=true;padMenu.reset()}
 else if(state.entered)play();
 else if(!$('basecard').hidden)menu();
}});
let menuAt=0;
let pane='basePane',forgeOpen=false;
function showPane(next){pane=next;for(let id of ['basePane','gunPane','gearPane','missionPane','profilePane','cargoPane','postPane','folkPane','cookPane'])$(id).hidden=id!==next;for(let b of document.querySelectorAll('[data-pane]'))b.classList.toggle('active',b.dataset.pane===next)}
for(let b of document.querySelectorAll('[data-pane]'))b.onclick=()=>{showPane(b.dataset.pane);refreshBase();refreshInventory()};
function menu(result='',access=false){padMenu.reset();$('overlay').classList.remove('talking');$('mapPanel').hidden=true;running=false;resetInput();$('overlay').classList.remove('hidden');$('hud').classList.remove('on');$('controls').classList.remove('on');$('result').textContent=result;let raid=state.mode==='raid';$('raid').hidden=raid;$('outfit').hidden=raid||access;$('resume').hidden=!state.entered;$('basecard').hidden=!raid&&!access;$('overlay').classList.toggle('singleMenu',!raid&&!access);$('abandon').hidden=!raid;$('intro').textContent=raid?('Pausa. El mundo te espera donde lo dejaste: se guarda solo. Si volvés sin la mochila, queda tirada donde estás y la podés ir a buscar.'):'Los invasores ocuparon nuestra tierra. Fuiste agente de fuerzas especiales y volviste a buscarla. Liberá sus lugares, ayudá a los vecinos a reconstruir y defendé lo que recuperes: van a querer volver.';$('raid').textContent=save.world.sortie?'CONTINUAR DONDE QUEDASTE':'ENTRAR AL CAMPAMENTO';if(!raid&&save.world.sortie)$('outfit').hidden=true;if(state.entered&&!raid)$('raid').hidden=true;$('baseTabs').hidden=raid;$('panelTitle').textContent=raid?'TU MOCHILA':'CAMPAMENTO';$('raidReport').hidden=raid||!state.report;showPane(raid?'cargoPane':['cargoPane','folkPane','postPane','cookPane'].includes(pane)?'basePane':pane);refreshBase();refreshInventory()}
function refreshBase(){
 for(let k of Object.keys(save.stock))if($(k))$(k).textContent=save.stock[k];
 $('extracts').textContent=state.mode==='raid'&&state.run?inv.used(state.run)+' / '+state.run.capacity:'NV '+rpg.levelAt(save.xp)+' · '+save.extractions+' SALIDAS';
 let detail=$('upgrades');detail.replaceChildren();
 if(state.mode!=='base')return;
 function actionRow(k){let v=modules[k],lv=save.levels[k]||0,c=baseSys.price(save,k),row=el('div','inventoryRow'),info=el('div');info.append(el('strong','',v.name+(lv?' · NV '+lv:'')),el('small','',v.effect+(c?' · '+materials(c):' · Máximo')));let b=el('button','',lv===3?'MÁXIMO':lv?'MEJORAR':'CONSTRUIR');b.disabled=!baseSys.canBuild(save,k);b.onclick=()=>{if(state.mode==='base'&&baseSys.build(save,k)){const was=state.campStage,n=village.settleIn(save);state.campStage=village.stage(save);updateBaseWorld();if(n)note((n>1?'LLEGARON '+n+' VECINOS':'LLEGÓ UN VECINO')+' · YA TIENEN TECHO',3);if(was&&was!==state.campStage)note('ESTO YA ES '+({PARAJE:'UN PARAJE',COMUNIDAD:'UNA COMUNIDAD'}[state.campStage]||'UN '+state.campStage),4)}};row.append(info,b);detail.append(row)}
 {const row=el('div','inventoryRow'),info=el('div');state.campStage=village.stage(save);info.append(el('strong','rare-rare',state.campStage),el('small','',village.summary(save)));row.append(info);detail.append(row)}
 for(const k of Object.keys(modules))if(!modules[k].defence)actionRow(k);
 detail.append(el('div','invSub','DEFENSAS'));for(const k of Object.keys(modules))if(modules[k].defence)actionRow(k);
}
// Changing room: the menu opens a gap and the camera faces the character.
function fittingRoom(){
 const bench=pane==='gunPane',on=!running&&state.mode==='base'&&(pane==='gearPane'||bench)&&!$('basecard').hidden&&!$('overlay').classList.contains('hidden');
 $('overlay').classList.toggle('fitting',on);$('overlay').classList.toggle('bench',on&&bench);if(!on)return null;
 if(bench){turnPiece();const a=$('raid').getBoundingClientRect(),b=$('resume').getBoundingClientRect(),c=$('basecard').getBoundingClientRect();return rack.benchView(state.eyed,innerWidth/innerHeight,[Math.max(a.right,b.right)/innerWidth,c.left/innerWidth])}
 const p=state.p,yaw=p.visualYaw??p.yaw,at=[p.x,p.y+.98,p.z];let far=0,fx=0,fz=0;
 // In front of him; with a wall or a bench there, from whichever side has room.
 for(const t of [.42,-.42,.95,-.95,1.5,-1.5,2.2,-2.2]){const x=Math.sin(yaw+t),z=-Math.cos(yaw+t),d=Math.min(3.7,Math.max(1.5,worldHit(at,[x,.04,z],state.data.solids,3.9,.1)-.1));if(d>far+.05){far=d;fx=x;fz=z}if(far>=3.3)break}
 return {fitting:true,actor:null,eye:[p.x+fx*far,p.y+1.12,p.z+fz*far],dir:[-fx,-.045,-fz],fov:36};
}
function updateBaseWorld(){store();state.data=groundwork();fort.ready(state.data.barriers,save);syncTowns(true);renderer.rebuild(state.data);refreshBase();refreshInventory();sfx('loot')}
function el(tag,className,value){let e=document.createElement(tag);if(className)e.className=className;if(value!==undefined)e.textContent=value;return e}
function materials(loot){return Object.entries(loot||{}).filter(([,n])=>n>0).map(([k,n])=>n+' '+({metal:'metal',circuits:'circuitos',supplies:'suministros'}[k])).join(' · ')||'Sin materiales'}
const foundWith={foreman:'el Capataz, en La Estancia',duet:'el Casero, en el Barrio Este',dockhand:'el Estibador, en el Puerto Seco',bellringer:'el jefe del Pueblo',deed:'el jefe de la Colonia del Agua',heiress:'la Administradora, en el Casco',ferryman:'el Lanchero, en el Destacamento',logger:'el Obrajero, en El Obraje',sower:'el Patrón, en La Arrocera',caulker:'la Calafate, en el Astillero Viejo',umbral:'el Guardián'};
// ---- The armoury: every weapon he owns, one at a time over the bench.
function syncArmory(){
 const run=state.mode==='raid'&&state.run,worn=run?run.equipped:save.loadout;if(!rack.has(save,state.eyed))state.eyed=worn.rifle;
 state.armory={...state.armory,wall:rack.onWall(save,worn,!run&&!running&&pane==='gunPane'?state.eyed:''),eyed:rack.viewOf(save,state.eyed)||rack.viewOf(save,'standard')};
}
// It swings by itself until he turns it with the mouse or the right stick.
function turnPiece(){
 const a=state.armory;if(!a)return;const now=performance.now(),dt=Math.min(.05,(now-(a.at||now))/1000);a.at=now;
 const h=pad.turnX||0,v=pad.turnY||0;if(h||v){a.held=true;a.spin=(a.spin||0)+h*2.6*dt;a.lean=clamp((a.lean||0)+v*1.6*dt,-.9,.9)}
 a.swing=(a.swing||0)+(a.held?0:dt);a.turn=(a.spin||0)+.38*Math.sin(a.swing*.55);a.tilt=a.lean||0;
}
{let from=null;const box=$('overlay');box.addEventListener('pointerdown',e=>{if(box.classList.contains('bench')&&!e.target.closest('section')&&state.armory){from=[e.clientX,e.clientY];box.setPointerCapture(e.pointerId);state.armory.held=true}});
 box.addEventListener('pointermove',e=>{if(!from||!state.armory)return;const a=state.armory;a.spin=(a.spin||0)+(e.clientX-from[0])*.009;a.lean=clamp((a.lean||0)+(e.clientY-from[1])*.006,-.9,.9);from=[e.clientX,e.clientY]});for(const k of ['pointerup','pointercancel'])box.addEventListener(k,()=>{from=null})}
function eye(id){state.eyed=id;Object.assign(state.armory??={},{held:false,spin:0,lean:0,swing:0});sound.work('grab',settings.volume*.6,state.p,state.p,{rate:1.05});refreshInventory()}
function carryGun(id){
 const g=inv.gear[id],slot=inv.slotOf(g);if(state.mode!=='base'||!inv.select(save,slot,id))return;
 state.p.weapon=slot==='blade'?'katana':'rifle';state.p.bare='';state.p.unarmed=false;if(slot!=='blade')state.hand=slot;armUp();store();refreshInventory();unsling(state.p);
}
const kindName=g=>g.slot==='blade'?'Machete':{smg:'Subfusil',twins:'Dos pistolas',shotgun:'Escopeta',bolt:'Fusil de precisión',revolver:'Revólver'}[g.gun]||'Fusil';
// One press looks at it; pressing the one being looked at takes it along.
function gunRack(slot,label){
 const box=el('div','rackBox'),row=el('div','rack'),missing=[];box.append(el('label','',label));
 for(const [id,g] of Object.entries(inv.gear)){
  if(inv.slotOf(g)!==slot)continue;const on=save.loadout[slot]===id,seen=state.eyed===id;
  if(!rack.has(save,id)){missing.push(g.name+(inv.recipes[id]?' (se fabrica)':foundWith[id]?' (la lleva '+foundWith[id]+')':''));continue}
  const v=rack.viewOf(save,id),b=el('button','rackItem'+(on?' on':'')+(seen?' seen':'')),src=renderer.portrait?.(g.slot,id,v.plus,v.ex,v.mods);b.type='button';b.setAttribute('aria-label',label+' '+g.name);b.setAttribute('aria-pressed',String(seen));
  if(src){const im=el('img');im.src=src;im.alt='';im.draggable=false;b.append(im)}
  b.append(el('strong','rare-'+g.rarity,up.enhanced(save,id).name),el('i','',on?'LA LLEVÁS':seen?'OTRA VEZ: LLEVARLA':g.free||save.gear[id]<2?kindName(g):kindName(g)+' · x'+save.gear[id]));
  b.onclick=()=>seen?on||carryGun(id):eye(id);row.append(b);
 }
 box.append(row);if(missing.length)box.append(el('small','rackMissing','Por conseguir: '+missing.join(' · ')));return box;
}
function forgeRows(box,wanted){
 box.append(el('div','invSub','Disponibles: '+materials(save.stock)));
 for(const [id,r] of Object.entries(inv.recipes)){
  const g=inv.gear[id];if(!wanted(g))continue;const row=el('div','inventoryRow'),info=el('div'),b=el('button','','FABRICAR');b.setAttribute('aria-label','Fabricar '+g.name);
  info.append(el('strong','rare-'+g.rarity,g.name+' · '+g.desc),el('small','',materials(r.cost)+(r.workshop&&!(save.levels.workshop>=r.workshop)?' · Requiere taller':'')),el('small','trait',trait.traitText(id)));b.disabled=!inv.canCraft(save,id);
  b.onclick=()=>{if(state.mode!=='base'||!inv.craft(save,id))return;if(g.slot==='rifle'||g.slot==='blade'){state.eyed=id;armUp()}else inv.select(save,g.slot,id);store();refreshBase();refreshInventory();sfx('loot')};row.append(info,b);box.append(row);
 }
}
function refreshArmory(){
 const box=$('gunPane'),card=$('basecard'),top=card.scrollTop;box.replaceChildren();syncArmory();
 const id=state.armory.eyed.id;state.eyed=id;const g=inv.gear[id],now=up.enhanced(save,id),slot=inv.slotOf(g),on=save.loadout[slot]===id,head=el('div','gunCard'),bars=el('div','gunBars'),take=el('button','primary',on?'LA LLEVÁS PUESTA':'LLEVAR ESTA');
 head.append(el('small','',kindName(g).toUpperCase()),el('strong','rare-'+g.rarity,now.name),el('p','',g.use||g.desc),el('small','trait',trait.traitText(id)));
 for(const w of rack.worth(save,id)){const b=el('div','gunBar'),m=el('i'),f=el('b');f.style.width=(w.k*100).toFixed(0)+'%';m.append(f);b.append(el('span','',w.name),m,el('em','',w.text));bars.append(b)}
 take.type='button';take.setAttribute('aria-label','Llevar esta arma');take.classList.toggle('worn',on);take.onclick=()=>on||carryGun(id);const all=rack.SLOTS.flatMap(([k])=>rack.mine(save,k)),turn=el('div','gunTurn');for(const [d,t] of [[-1,'◂ ANTERIOR'],[1,'SIGUIENTE ▸']]){const b=el('button','secondary',t);b.type='button';b.setAttribute('aria-label',d<0?'Arma anterior':'Arma siguiente');b.onclick=()=>eye(all[(all.indexOf(id)+d+all.length)%all.length]);turn.append(b)}head.prepend(turn);head.append(bars,take);box.append(head);
 if(g.slot==='rifle'){
  box.append(el('div','cargoTitle','Accesorios de esta arma'));const no=[];
  for(const k of mod.modIds){
   const m=mod.mods[k];if(!mod.fitsOn({...g,id},k)){no.push(rack.whyNot(g,k));continue}
   const own=save.mods[k],put=own&&mod.wears(save,id,k),row=el('div','inventoryRow'),info=el('div'),b=el('button','',own?put?'QUITAR':'PONER':'FABRICAR');b.setAttribute('aria-label',m.name);
   info.append(el('strong',put?'rare-rare':'',m.name+(own?put?' · Puesto':' · Guardado':'')),el('small','',m.desc+(own?'':' · '+materials(m.cost)+((save.levels.workshop||0)<m.workshop?' · Requiere taller':'')+' · También aparece en la provincia')));
   b.disabled=!own&&!mod.canBuildMod(save,k);b.onclick=()=>{if(state.mode!=='base')return;if(own?mod.toggleMod(save,k,id):mod.buildMod(save,k)){armUp();store();refreshBase();refreshInventory();sound.work(own&&put?'grab':'lock',settings.volume*.8,state.p,state.p)}};row.append(info,b);box.append(row);
  }
  for(const t of new Set(no))box.append(el('p','invSub',t));
 }
 box.append(el('div','cargoTitle','Trabajo de herrero'));
 {const cost=up.plusPrice(save,id),need=cost?up.workshopFor(now.plus+1):0,row=el('div','inventoryRow'),info=el('div'),b=el('button','',cost?'MEJORAR A +'+(now.plus+1)+oddsText(id):'MÁXIMO');b.setAttribute('aria-label','Mejorar arma');
  info.append(el('strong',now.plus>=5?'rare-epic':now.plus>=3?'rare-rare':'',now.name),el('small','','Daño sin accesorios '+now.damage+(cost?' → '+up.plusDamage(g.damage,now.plus+1)+' · '+materials(cost)+(up.chanceOf(save,id)<1?' · Si falla se pierden sólo los materiales, y la próxima sale mejor':'')+((save.levels.workshop||0)<need?' · Requiere taller NV '+need:''):'')));
  b.disabled=!up.canEnhance(save,id);b.onclick=()=>{const done=state.mode==='base'&&up.enhance(save,id);if(done){forged(id,done);armUp();train('herreria',45);store();refreshBase();refreshInventory();sfx('clash')}};row.append(info,b);box.append(row);
  // The first press asks, the second erases: nothing is lost by accident.
  for(const k of now.ex){
   const o=excel.options[k],sure=state.erasing===id+k,line=el('div','inventoryRow'),what=el('div'),x=el('button','secondary',sure?'¿SEGURO? BORRAR':'BORRAR');what.append(el('strong','rare-excel','◆ '+o.name),el('small','',o.text));
   x.onclick=()=>{if(state.mode!=='base')return;if(!sure)state.erasing=id+k;else{state.erasing='';excel.erase(save,id,k);armUp();store();sfx('clash')}refreshInventory()};line.append(what,x);box.append(line);
  }}
 box.append(el('div','cargoTitle','Tus armas'));for(const [slot,label] of rack.SLOTS)box.append(gunRack(slot,label));
 const forge=el('button','secondary',gunForge?'CERRAR FABRICACIÓN':'FABRICAR UN ARMA');forge.onclick=()=>{gunForge=!gunForge;refreshInventory()};box.append(forge);
 if(gunForge)forgeRows(box,g=>g.slot==='rifle'||g.slot==='blade');
 card.scrollTop=top;
}
let gunForge=false;
const oddsText=id=>{const c=up.chanceOf(save,id);return c<1?' · '+Math.round(c*100)+' %':''};
function forged(id,done){const now=up.enhanced(save,id);note(done==='ok'?'QUEDÓ · '+now.name.toUpperCase():'NO TOMÓ EL TEMPLE · EL ARMA ESTÁ INTACTA · PRÓXIMA '+Math.round(up.chanceOf(save,id)*100)+' %',3.2);if(done==='fail')sfx('reload')}
function refreshInventory(){
 if(state.mode==='base')armUp();
 let load=$('loadout');load.replaceChildren();let cs=$('contractOptions');cs.replaceChildren();
 syncArmory();if(state.mode==='base'){
  refreshArmory();
  let op=$('operatorProgress'),list=$('talentList');op.replaceChildren();list.replaceChildren();let lv=rpg.levelAt(save.xp),start=rpg.threshold(lv),end=rpg.threshold(lv+1),points=rpg.available(save),line=el('div','operator-level'),meter=el('div','talent-bar'),bar=el('i');
  line.append(el('strong','','NIVEL '+lv),el('span','talent-points',points+' puntos disponibles'));bar.style.width=((save.xp-start)/(end-start)*100)+'%';meter.append(bar);op.append(line,el('div','invSub',save.xp+' XP / '+end+' XP'),meter);
  for(let [id,t] of Object.entries(rpg.talents)){let row=el('div','inventoryRow'),info=el('div');info.append(el('strong','',t.name+' · '+save.talents[id]+'/5'),el('small','',t.desc));let b=el('button','','+ 1 PUNTO');b.disabled=!points||save.talents[id]>=5;b.onclick=()=>{if(rpg.invest(save,id)){store();refreshInventory()}};row.append(info,b);list.append(row)}
  skillRows($('skillList'));
  load.append(el('div','cargoTitle','Vestuario'));
  for(const [slot,{label,options}] of Object.entries(wear.wardrobe)){
   const row=el('div','inventoryRow'),info=el('div'),sel=el('select');info.append(el('label','',label),el('small','',wear.hiddenBy(save.look,slot)));sel.setAttribute('aria-label',label);
   for(const [id,name] of Object.entries(options)){const o=el('option','',name);o.value=id;sel.append(o)}
   sel.value=save.look[slot];sel.onchange=()=>{if(wear.wear(save,slot,sel.value)){state.p.look=save.look;store();refreshInventory()}};row.append(info,sel);load.append(row);
  }
  load.append(el('div','cargoTitle','Equipo · fuerza '+peril.power(save)),el('p','invSub',trait.wayLine(trait.kitOf(save.loadout))));
  for(let [slot,label] of Object.entries(inv.slots)){
   if(inv.defaults[slot])continue;
   let row=el('div','inventoryRow'),info=el('div'),head=el('label','',label),id=save.loadout[slot],g=inv.gear[id];info.append(head,el('small','',g?.desc||(slot==='pack'?'8 espacios de carga':'Sin armadura adicional')),el('small','trait',trait.traitText(id)));
   let sel=el('select');sel.setAttribute('aria-label',label);if(slot!=='rifle'&&slot!=='blade'){let o=el('option','','Sin equipo especial');o.value='';sel.append(o)}
   for(let [gid,item] of Object.entries(inv.gear))if(item.slot===slot&&(item.free||save.gear[gid]>0)){let count=save.gear[gid]||0,o=el('option','',item.name+(item.free?' · Libre':' · x'+count));o.value=gid;o.disabled=!item.free&&!count;sel.append(o)}
   sel.value=id||'';sel.onchange=()=>{if(inv.select(save,slot,sel.value||null)){store();refreshInventory()}};row.append(info,sel);load.append(row);
  }
  let forge=el('button','secondary',forgeOpen?'CERRAR FABRICACIÓN':'FABRICAR EQUIPO');forge.onclick=()=>{forgeOpen=!forgeOpen;refreshInventory()};load.append(forge);
  if(forgeOpen)forgeRows(load,g=>g.slot!=='rifle'&&g.slot!=='blade');
  if(forgeOpen){load.append(el('div','cargoTitle','Cueros · '+save.leather.hides+' de '+hide.TOP),el('p','invSub','Se consiguen faenando lo que cazás en los esteros.'));for(const w of hide.works){const n=hide.made(save,w),full=!w.gear&&n>=w.max,row=el('div','inventoryRow'),info=el('div'),b=el('button','',full?'HECHO':'COSER');info.append(el('strong','',w.name(Math.min(n,w.max-1))),el('small','',w.text+(full?'':' · '+hide.costOf(save,w)+' cueros')));b.disabled=full||!hide.canWork(save,w);b.onclick=()=>{if(state.mode==='base'&&hide.work(save,w.id)){bond.setTack(hide.bagsMore(save));if(w.gear)inv.select(save,'armor','coleto');store();refreshBase();refreshInventory();sfx('loot')}};row.append(info,b);load.append(row)}}
  {const q=camp.progress(save),box=el('div','operationCard'),list=el('ul');box.append(el('small','','OPERACIÓN · ETAPA '+(q.index+1)+' DE '+camp.stages.length+(q.cycle?' · OCUPACIÓN REFORZADA +'+q.cycle:'')),el('strong','',q.stage.name),el('p','invSub',q.stage.text));for(const g of q.stage.goals||[])list.append(el('li',save.campaign.done.includes(g.id)?'done':'',(save.campaign.done.includes(g.id)?'✓ ':'○ ')+g.label));if(!q.stage.goals)list.append(el('li','',q.n+' de '+q.of+' derrotados'));box.append(list,el('small','rare-intel','Al completar la etapa: '+materials(q.stage.reward)));cs.append(planCard(),heistCard()||'',provinceCard(),folkCard(),box)}
  if(state.report){let r=state.report,box=$('raidReport');box.replaceChildren(el('strong','',r.success?(inv.productive(r)||r.operation?'VOLVISTE CON LO TUYO':'DE VUELTA EN EL CAMPAMENTO'):'CAÍSTE EN EL ESTERO'),el('div','',r.kills+' hostiles neutralizados · '+r.used+' espacios de botín'),el('div','',(r.success?'Recuperado: ':r.left?'Quedó en tu mochila: ':'Perdido: ')+materials(r.loot)));if(r.found.length)box.append(el('div','',(r.success?'Equipo recuperado: ':r.left?'Equipo en tu mochila: ':'Equipo perdido: ')+r.found.map(id=>inv.gear[id].name).join(', ')));if(!r.success&&r.equipped.length)box.append(el('div','',(r.left?'También quedó ahí: ':'Equipo equipado perdido: ')+r.equipped.map(id=>inv.gear[id].name).join(', ')));if(r.style)box.append(el('div','rare-intel','Mejor estilo: '+combo.RANKS[r.style].name+(r.success?' · +'+10*r.style+' XP':'')));if(r.haul)box.append(el('div','rare-intel','Trajiste una carga '+road.names[r.haul].toLowerCase()+' · +'+road.haulXP(r.haul)+' XP'));if(r.missions)box.append(el('div','rare-intel','Misiones cumplidas: '+r.missions+(r.success?' · +'+quest.missionXP*r.missions+' XP':'')));if(r.chiefs?.length)box.append(el('div','rare-epic','Jefes derrotados: '+r.chiefs.map(id=>chiefs.find(c=>c.id===id).title).join(', ')+(r.success?' · +'+chiefXP*r.chiefs.length+' XP':'')));if(r.newMods?.length)box.append(el('div','rare-rare','Accesorios nuevos: '+r.newMods.map(id=>mod.mods[id].name).join(', ')));if(r.risk)box.append(el('div','rare-intel','Riesgo: alerta '+heat.names[r.risk].toLowerCase()+' · '+materials(heat.riskReward({max:r.risk}))));if(r.operation){const o=r.operation;box.append(el('div',o.lost?'':'rare-epic',o.lost?'Avance de la operación perdido: '+o.lost:o.completed?'ETAPA COMPLETA · '+o.name+' · '+materials(o.reward)+(o.freed?' · PROVINCIA LIBERADA: VUELVEN MÁS FUERTES':''):'Operación «'+o.name+'» · '+(o.left===1?'falta 1 objetivo':'faltan '+o.left+' objetivos')))}if(r.plan&&!r.plan.open)box.append(el('div',r.plan.lost?'':'rare-epic',r.plan.lost?'Plan perdido: '+r.plan.name:'Plan cumplido: '+r.plan.name+' · '+materials(r.plan.got)));for(const t of r.changes||[])box.append(el('div','',t));if(r.xp)box.append(el('div','rare-intel','+'+r.xp.gain+' XP · Nivel '+r.xp.level+(r.xp.leveled?' · NUEVO NIVEL':'')))}
 }else{
  let sum=$('cargoSummary'),list=$('cargoList');sum.replaceChildren();list.replaceChildren();let r=state.run;
  if(!r)return;
  let meter=el('div','cargoMeter'),bar=el('i');bar.style.width=(inv.used(r)/r.capacity*100)+'%';meter.append(bar);sum.append(el('div','cargoTitle',inv.used(r)+' / '+r.capacity+' espacios'),meter,el('div','invSub',materials(inv.totals(r))));{const u=guiseRow();if(u)sum.append(u)}
  const cantHide=hideBlock(),tier=road.tierOf(road.worth(r)),bury=el('div','inventoryRow'),all=el('button','','ESCONDER TODO ACÁ');
  for(const hull of holdsNear()){const row=el('div','inventoryRow'),put=el('button','','CARGAR TODO'),get=el('button','','SACAR'),acts=el('div','rowActions');put.disabled=!r.cargo.length;get.disabled=!hull.items.length;put.onclick=()=>{if(loadHold(hull)){refreshBase();refreshInventory()}};get.onclick=()=>{unloadHold(hull);refreshBase();refreshInventory()};acts.append(put,get);const info=el('div');info.append(el('strong','',hull.title),el('small','',inv.used({cargo:hull.items})+' / '+hull.cap+' espacios · '+hull.tip));row.append(info,acts);sum.append(row)}
  all.disabled=!!cantHide||!r.cargo.length;all.onclick=()=>{if(hideLoad()){refreshBase();refreshInventory()}};
  bury.append(el('small','','Carga '+road.names[tier].toLowerCase()+(tier?': cuanto más vale, más te buscan. ':'. ')+(cantHide&&r.cargo.length?cantHide.charAt(0)+cantHide.slice(1).toLowerCase()+'.':'Escondites: '+road.holes(save.world)+' de '+road.HOLES+'. Nadie los toca hasta que vuelvas.')),all);sum.append(bury,el('p','invSub',trait.wayLine(trait.kitOf(r.equipped))));
  if(!r.cargo.length)list.append(el('p','invSub','Todavía no recogiste botín.'));
  for(const c of r.cargo){
   const heap=c.id==='materiales',n=heap?inv.stacks(Object.values(c.loot).reduce((a,b)=>a+b,0)):c.size,g=inv.gear[c.gear],row=el('div','inventoryRow'),info=el('div'),acts=el('div','rowActions');
   info.append(el('strong','rare-'+c.rarity,c.name),el('small','',n+' espacio'+(n===1?'':'s')+' · '+(g?inv.slots[inv.slotOf(g)]+' · '+g.desc+(g.use?' · '+g.use:''):c.mod?mod.mods[c.mod].desc:materials(c.loot)+' · '+inv.STACK+' por espacio')),el('small','trait',trait.traitText(c.gear)),...c.ex?[el('small','rare-excel','◆ '+excel.text(c.ex))]:[]);
   const after=()=>{state.bag=inv.totals(r);refit();refreshBase();refreshInventory()};
   if(g){const b=el('button','','EQUIPAR');b.onclick=()=>{const old=r.armorWorn??inv.gear[r.equipped.armor]?.armor??0;if(!inv.equip(r,c.id)){note('HACÉ LUGAR PRIMERO');return}if(c.ex)engrave(c.gear,c.ex);wearField(g,old);unsling(state.p,g.slot==='blade');after()};acts.append(b)}
   const b=el('button','','SOLTAR');b.onclick=()=>{const item=inv.drop(r,c.id);if(item){state.caches.push({...item,id:'suelto-'+Math.round(save.world.clock*60)+'-'+(state.dropSerial=(state.dropSerial||0)+1),x:state.p.x,z:state.p.z,y:floorAt(state.data.solids,state.p.x,state.p.z,state.p.y),ammo:0});after()}};acts.append(b);const z=el('button','','ESCONDER');z.disabled=!!cantHide;z.onclick=()=>{if(hideLoad(c.id))after()};acts.append(z);row.append(info,acts);list.append(row);
  }
  list.append(el('p','invSub','Llevás: '+inv.gear[r.equipped.rifle].name+' · '+inv.gear[r.equipped.side].name+' · '+inv.gear[r.equipped.blade].name+'. La munición y las granadas van en el chaleco: no ocupan lugar.'));
 }
}
function play(){state.sight=null;state.entered=true;audio();resetPose(state.p);for(let e of state.foes)resetPose(e);running=true;resetInput();hud();$('overlay').classList.add('hidden');$('hud').classList.add('on');$('controls').classList.add('on');layoutEditor.apply()}
// Weapon as carried right now: owned attachments plus those found this raid.
function refit(){
 const p=state.p,run=state.run;if(state.mode!=='raid'||!run)return;
 mod.fitWeapon(p,run.rifle,mod.activeMods(save,run,p.rifleId));p.aiming&&=p.weapon==='rifle';
}
const reinforced=(c,i)=>camp.reinforce(recruit(c,i),save.campaign.cycle);
function recruit(c,i){const e=actor(c.x,c.z,true);applyCrew(e,c,i);configureEnemy(e,i);paceCrew(e);return peril.harden(e,peril.dangerAt(c.x,c.z),c.level||0)}
// Whoever arrives comes ready for the way the player has been fighting.
function adapt(e,key){if(habit.equip(e,save.world.habits,key).includes('lejos')&&!e.craft&&e.weapon==='rifle'&&(e.rank||0)>=4&&!e.ai?.post)spec.specialize(e,'sniper');return e}
function tellHabits(news){for(const n of news){if(n.up)radio.say(state.radio??=radio.freshRadio(),tale.folk[0].name,habit.kinds[n.kind].say);else if(!n.level)note('YA NO ESPERAN QUE '+habit.kinds[n.kind].name.toUpperCase().replace('TIRÁS','TIRES').replace('PELEÁS','PELEES').replace('ATACÁS','ATAQUES').replace('ANDÁS','ANDES'),3)}}
function witnessed(e,p){
 const h=save.world.habits;if(e.chief)tellHabits(habit.forget(h));if(e.craft==='dog'||e.craft==='mortar')return;const last=e.last||(p.deed||p.weapon==='katana'?{blade:true}:null);if(!last)return;
 if(!state.foes.some(o=>o!==e&&o.health>0&&o.craft!=='dog'&&Math.hypot(o.x-e.x,o.z-e.z)<32))return;
 tellHabits(habit.learn(h,{cabeza:last.head,machete:last.blade,sigilo:state.alert<2,noche:sky.day<.45&&!p.beam,lejos:last.far}));
}
// What each one leaves behind, and now and then an excellent weapon.
function spoils(e,item,danger){
 const p=state.p;let c=item;if(p.ex?.greed&&c.loot)c={...c,loot:Object.fromEntries(Object.entries(c.loot).map(([k,n])=>[k,Math.ceil(n*(1+p.ex.greed))]))};
 const slot=inv.gear[c.gear]?.slot,fine=slot==='rifle'||slot==='blade';let ex=null;
 if(fine&&(e.chief||e.role==='boss'))ex=excel.fromChief(save,slot,danger);else if(fine&&e.hunter&&Math.random()<excel.HUNTER)ex=excel.roll(slot,danger);
 else if(e.role==='elite'&&danger>=7&&Math.random()<excel.STRAY){const own=Object.keys(inv.gear).filter(k=>inv.gear[k].free),id=own[Math.floor(Math.random()*own.length)],g=inv.gear[id];ex=excel.roll(g.slot,4).slice(0,1);c={id:c.id,name:g.name,gear:id,size:2,rarity:g.rarity,ammo:c.ammo||0,loot:inv.blank()}}
 if(ex){note('SOLTÓ UN ARMA EXCELENTE · '+inv.gear[c.gear].name.toUpperCase(),4);cue()}return excel.bless(c,ex);
}
function engrave(id,ex){
 const g=inv.gear[id],{added,full}=excel.imprint(save,id,g.slot,ex);if(added.length)note(g.name.toUpperCase()+' · '+added.map(k=>excel.options[k].name.toUpperCase()).join(' Y '),3.5);
 if(full.length)note('YA TIENE '+excel.TOP+' PROPIEDADES · BORRÁ UNA EN EL CAMPAMENTO PARA SUMAR OTRA',3.5);
}
function campCrews(from=state.camps){
 return from.filter(c=>c.occupied).flatMap(c=>campCrew(campSites.find(s=>s.id===c.id)).map((m,i)=>{const e=recruit(m,i);e.ai.post=m.post;e.yaw=m.post.yaw;e.rest=m.post.act==='sit'||m.post.act==='sleep'?m.post.act:'';e.ai.settled=true;return adapt(m.post.act==='guard'&&m.weapon==='katana'&&e.rank>=4?spec.specialize(e,'shield'):e,c.id+i+Math.floor(save.world.clock/900))}));
}
const missionWorld={
 threat:p=>state.siege||state.holdout||state.scene&&state.scene.stage!=='leave'?null:faith.threat(save,p),
 raiders(s){
  const crew=missionWorld.squad([0,1,2,3].map(i=>{const q=faith.postOf(s,i);return [q.x,q.z]}),['patrol','elite','scout','patrol'],undefined,2,'');
  crew.forEach((e,i)=>{const q=faith.postOf(s,i);if(!i&&q.act==='drill')Object.assign(e,{weapon:'katana'});e.ai.post=q;e.ai.home=[q.x,q.z];e.ai.settled=true;e.yaw=q.yaw;e.vow=true});return crew;
 },
 squad(spots,roles,officer,level=0,special=null){const picks=spots.map((s,i)=>i&&i===spots.length-1||i===2&&spots.length>4?special??spec.craftIn(level):'');return spots.map(([x,z],i)=>{const e=reinforced({x,z,level,role:roles[i]||'patrol',weapon:i%3===2?'katana':'rifle',gun:i%2?'smg':'carbine',title:!i&&officer||undefined},i);if(picks[i])spec.specialize(e,picks[i]);adapt(e,'s'+(state.adaptSerial=(state.adaptSerial||0)+1));state.foes.push(e);return e})},
 crate([x,z],name='',lean=true){if(lean)[x,z]=against(state.data.solids,x,z)||[x,z];const id=mod.nextMod(save,state.run,state.run.missions||0),item={id:'mission-'+(state.crateSerial=(state.crateSerial||0)+1),x,z,y:0,size:1,rarity:'epic',grenades:2,ammo:18,...(id?{name:mod.mods[id].name,mod:id,loot:inv.blank()}:{name:name||'Caja de suministros',loot:{metal:5,circuits:3,supplies:3}})};state.caches.push(item);return item},
 captive([x,z]){const c=makeCaptive(actor(x,z),state.crateSerial||0);c.yaw=Math.atan2(state.p.x-x,z-state.p.z);state.friends=[...state.friends.filter(v=>v.villager),c];return c},
 pads:()=>[...district.exits,[baseSys.refugeGate.x,baseSys.refugeGate.z]],
 holds:item=>!!state.run.got?.includes(item.id)||state.run.cargo.some(c=>c.id===item.id)
};
// What a mission pays comes from what was done, not out of thin air.
function prizeFor(a,p){
 if(a.kind==='supply')return '';
 if(a.kind==='hunt'){missionWorld.crate([a.target.x,a.target.z],'Lo que llevaba el oficial',false);return 'REVISÁ LO QUE LLEVABA EL OFICIAL'}
 if(a.kind==='signal'){
  const far=c=>Math.hypot(c.x-p.x,c.z-p.z),c=state.caches.filter(c=>/^cache-/.test(c.id)&&!c.intel&&far(c)>14&&far(c)<150).sort((x,y)=>far(x)-far(y))[0];
  if(c){c.intel=true;c.ammo=(c.ammo||0)+18;c.grenades=(c.grenades||0)+1;return 'LA RADIO NOMBRÓ UN DEPÓSITO A '+Math.round(far(c))+' M · MARCADO EN EL MAPA'}
 }
 missionWorld.crate(a.kind==='signal'?[p.x,p.z]:quest.freeSpots(state.data.solids,a.x,a.z,1)[0]||[a.x,a.z],a.kind==='rescue'?'Lo que te dejó el vecino':a.kind==='signal'?'Equipo de radio':'');
 return a.kind==='rescue'?'TE DEJÓ LO QUE TENÍA GUARDADO':a.kind==='signal'?'QUEDÓ EL EQUIPO DE RADIO':'TE DEJARON ALGO EN EL LUGAR';
}
// The one who is missing, and the mate who goes to look for him.
function updateAbsent(p,dt){
 for(const e of state.fallen)if(e.quiet&&e.hidden===undefined&&corpse.movable(e))e.hidden=corpse.covered(e,state.data.decor);
 const l=state.absent??=[];if(!l.length)return;
 for(const [kind,e,m] of tickAbsent(l,state.foes,dt,{solids:state.data.solids,alert:state.alert||0,fallen:state.fallen})){
  const close=Math.hypot(e.x-p.x,e.z-p.z)<48;
  if(kind==='goes'){if(close)shout(e,'¿Y el otro? No contesta. Voy a ver.');note(m.body.hidden?'UNO VA A BUSCAR AL QUE FALTA · VA SOLO':'UNO VA A BUSCARLO · EL CUERPO ESTÁ A LA VISTA',3)}
  else if(kind==='finds'){discover(e,m.body,state.foes,rouse);if(close)shout(e,'¡Hombre caído! ¡Revisen todo!');warn('ENCONTRARON EL CUERPO',2.4)}
  else if(kind==='doubts'){if(close)shout(e,'¿Dónde se metió este?')}
  else if(kind==='gives'){if(close)shout(e,'Se habrá ido a dormir por ahí. Siempre igual.');if(m.body.hidden){note('NO ENCONTRÓ NADA · VUELVE A SU PUESTO',2.4);train('sigilo',12)}}
 }
}
function updateMissions(dt){
 const p=state.p,m=state.missions,run=state.run;if(!m)return;
 const d=state.pace??=pace.freshPace(),level=state.pressure?.level||0,close=state.foes.filter(e=>e.health>0&&e.ai?.seen&&Math.hypot(e.x-p.x,e.z-p.z)<40).length;
 pace.tickPace(d,dt,{alert:state.alert||0,close,health:p.health/p.maxHP,kills:Math.max(0,run.kills-(d.kills??run.kills)),level});d.kills=run.kills;
 // After a peak nothing new is asked for a while; after a long silence, it is.
 if(!m.active){if(pace.resting(d)||save.plan&&!save.plan.done)m.wait=Math.max(m.wait,4);else if(pace.idle(d)){m.wait=0;d.quiet=0}if(!pace.room(d)||save.world.attack||save.camp.raid.until)m.wait=Math.max(m.wait,1)}
 if(state.holdout&&!m.active)return;
 // Whoever is far away is taken off the field, but never the one asked for.
 {const a=m.active;if(a?.kind==='hunt'&&a.target.health>0&&!state.foes.includes(a.target))state.foes.push(a.target);if(a?.kind==='supply'&&!missionWorld.holds(a.item)&&!state.caches.includes(a.item))state.caches.push(a.item)}
 const event=quest.tickMissions(m,p,state.data.solids,state.camps,missionWorld,dt),a=m.active||m.last;if(event==='new'||event==='done'||event==='expired')pace.tell(d);
 if((state.alert||0)>=3||close)m.squad=Math.max(m.squad,pace.BREATH);
 if(event==='new'){note('MISIÓN · '+a.text.toUpperCase()+(save.follow&&!save.loose?' · SUMADA AL MAPA':''),4.5);state.folkAt=0;cue()}
 else if(event==='arrive')note(a.kind==='virgen'?'YA ESTÁN EN LA GRUTA · QUE NO LA ROMPAN':'YA ESTÁN EN LA CAPILLA · QUE NO LA PRENDAN',3.5);
 else if(event==='crack'){warn('LE ESTÁN PEGANDO A LA IMAGEN',2.2);sound.play('hit',settings.volume*.7,a,p,{rate:1.6})}
 else if(event==='lit'){warn('PRENDIERON LA PUERTA · APAGALA ANTES DE QUE AGARRE EL TECHO',4);cue()}
 else if(event==='lost'){faith.settle(save,a,false);pace.tell(d);if(save.follow==='radio')save.follow='';state.folkAt=0;note(a.kind==='virgen'?'ROMPIERON LA IMAGEN · LOS VECINOS LA VAN A ARREGLAR':'SE QUEMÓ LA CAPILLA · LOS VECINOS LA VAN A LEVANTAR',5);radio.say(state.radio??=radio.freshRadio(),tale.folk[0].name,a.kind==='virgen'?'Juntamos los pedazos, todos. Doña Mirta los tiene envueltos en una sábana. En un tiempo vuelve a su lugar.':'Quedaron las paredes. Con paredes se empieza. Dejanos unos días.',{urgent:true});saveSortie()}
 else if(event==='signal'){hearAt(state.foes,a.x,a.z,30);warn('SEÑAL INTERVENIDA · TE ESCUCHARON',2.5)}
 else if(event==='freed')warn('EL VECINO TE SIGUE · SACALO POR EL CAMINO MARCADO',3.5);
 else if(event==='expired')note('MISIÓN PERDIDA · '+a.title,2.5);
 else if(event==='done'){
  run.missions=(run.missions||0)+1;favour('mission');heat.addHeat(state.pressure,'mission');p.reserve+=12;state.grenades=Math.min(nade.CARRY,state.grenades+1);
  const prize=prizeFor(a,p);
  if(faith.threats[a.kind]){faith.settle(save,a,true);save.stock.supplies+=6;save.xp=(save.xp||0)+90;for(const v of Object.values(save.world.places))if(v.free&&(v.guard||0)<1){v.guard=1;break}radio.say(state.radio??=radio.freshRadio(),tale.folk[0].name,a.kind==='virgen'?'La Virgen está entera. Esta tarde van a ir todos a llevarle flores. Te dejaron algo.':'La capilla sigue en pie. El domingo tocamos la campana, y que la escuchen. Te dejaron algo.',{urgent:true});saveSortie()}
  if(a.kind==='rescue'){const r=village.join(save);note(r==='in'?'SE VIENE A VIVIR AL CAMPAMENTO':r==='wait'?'QUIERE VENIR AL CAMPAMENTO · HACÉ RANCHOS':'SE VA CON SU FAMILIA · EN EL CAMPAMENTO NO ENTRA NADIE MÁS',3.5)}
  note('MISIÓN CUMPLIDA · '+(prize||'+12 MUNICIÓN'),3.5);sfx('loot');
 }
 for(const c of state.friends)if(!c.villager)tickCaptive(c,p,state.data.solids,dt);
 // He leaves for good once safe, or when the chance is lost and out of sight.
 state.friends=state.friends.filter(c=>c.villager||m.active?.captive===c||(c.gone=(c.gone||0)+dt)<6);
 // A freed place stays quiet unless it is under attack.
 if(state.here&&save.world.places[state.here.id].free||state.siege||state.holdout)return;
 const plan=heat.squadPlan(state.pressure);if(pace.resting(d)){pace.owe(d,dt,plan.every);return}
 const entry=quest.squadEntry(m,p,state.foes,state.data.solids,dt,Math.random,plan);
 if(entry)for(const e of missionWorld.squad(entry.spots.concat(pace.owing(d)?quest.freeSpots(state.data.solids,...entry.spots[0],pace.collect(d),[2.2,3.2]):[]),plan.roles,undefined,plan.level)){e.ai.home=[...entry.goal];e.ai.rest=0;e.march=true}
}
function updateOperation(dt){
 const p=state.p,run=state.run,h=state.pressure;if(!run||!h)return;
 const event=camp.tickCampaign(save,run,p,dt);state.opGoals=camp.pending(save,run);
 if(event?.type==='start'){hearAt(state.foes,p.x,p.z,26);warn('SABOTAJE · AGUANTÁ JUNTO AL OBJETIVO',2.5);cue()}
 if(event?.type==='done'){heat.addHeat(h,'objective');hearAt(state.foes,p.x,p.z,40);state.blasts.push({x:event.goal.x+1.4,y:event.goal.y+.4,z:event.goal.z+1.4,age:0,life:1.5,max:1.5});note(event.goal.label.toUpperCase()+' · LISTO · ASEGURALO EN UN PUESTO O EN EL CAMPAMENTO',4.5);sfx('loot')}
 const change=heat.tickPressure(h,dt,state.alert);
 if(change==='up'){note('ALERTA '+h.level+' · '+heat.names[h.level]+(h.level===3?' · SABEN DÓNDE ESTÁS':''),3.5);cue()}
 if(!pace.resting(state.pace)&&(state.pace?.still??99)>25&&heat.huntDue(h,state.foes.filter(e=>e.health>0&&Math.hypot(e.x-p.x,e.z-p.z)<60).length)){
  const plan=heat.squadPlan(h),entry=quest.squadEntry({squad:0},p,[],state.data.solids,1);
  if(entry){for(const e of missionWorld.squad(entry.spots,plan.roles,'Cazador',plan.level)){e.march=true;e.ai.home=[p.x,p.z];e.ai.memory=14;e.ai.last=[p.x,p.z];e.ai.planned=true}warn('CAZADORES EN CAMINO · CAMBIÁ DE POSICIÓN',3)}else h.hunt=5;
 }
}
// The glint gives time to react; the message only says where to look.
let sentryNote=-99;
function sentryWarning(e){
 const p=state.p,side=angleTo(p.yaw,Math.atan2(e.x-p.x,p.z-e.z));if(state.time-sentryNote<9)return;sentryNote=state.time;
 warn('TIRADOR · '+(Math.abs(side)<.8?'AL FRENTE':Math.abs(side)>2.35?'ATRÁS':side>0?'DERECHA':'IZQUIERDA')+' · CUBRITE',2.4);
}
function updateChiefs(){
 const p=state.p;
 for(const e of state.foes){
  if(!e.chief||e.health<=0||e.leaving!==undefined)continue;const d=Math.hypot(e.x-p.x,e.z-p.z);
  if(d<34&&!e.rival&&!state.chiefSeen.has(e.chief)){state.chiefSeen.add(e.chief);warn(e.title.toUpperCase()+' · JEFE DE LA ZONA',3.5);cue()}
  if(d<34&&act3.fightOf(e).mortar&&!e.mortar){e.mortar='none';const at=act3.placeMortar(e,state.data.solids);if(at){const g=act3.makeMortar(configureEnemy(actor(...at,true)),e);g.yaw=Math.atan2(p.x-g.x,g.z-p.z);state.foes.push(g);e.mortar='up';break}}
 }
 for(const e of [...state.foes]){
  if(e.health<=0||e.leaving!==undefined||!act3.fightOf(e)||Math.hypot(e.x-p.x,e.z-p.z)>48)continue;
  const ev=act3.tickChief(e,p,1/60,state.data.solids,{mortar:e.mortar!=='down'});if(!ev)continue;
  if(ev.act){
   state.zones=[];hearAt(state.foes,e.x,e.z,22);cue();weigh(state.jolt,{power:.7,side:1});shout(e,ev.say);warn(e.title.toUpperCase()+' · FASE '+ev.act+' DE 3',3);
   if(ev.calls.length){const spots=hold.arrivalPoints(state.data.solids,[Math.round(e.x),Math.round(e.z)],p,ev.calls.length);
    missionWorld.squad(spots,['elite','scout'],undefined,1,'').forEach((h,i)=>{if(ev.calls[i])spec.specialize(h,ev.calls[i]);h.ai.memory=9;h.ai.last=[p.x,p.z];h.ai.planned=true})}
  }
  if(ev.move)warn(act3.moves[ev.move].name+' · '+act3.moves[ev.move].tip,1.9);
  if(ev.zones)(state.zones??=[]).push(...ev.zones);
  if(ev.move==='rain')sound.play('dash',settings.volume,e,p,{rate:.6});
  if(ev.shot)sprayShot(e);
  if(ev.open)warn(ev.empty?'SE QUEDÓ SIN BALAS · AHORA':'QUEDÓ ABIERTO · AHORA',1.5);
 }
 for(const z of act3.tickZones(state.zones??=[],1/60))landZone(z);
}
// A long burst: many rounds, each one lighter than an aimed shot.
function sprayShot(e){const full=e.rifleDamage;e.rifleDamage=Math.max(4,Math.round(full*.55));e.attack='';e.reload=0;e.shotWait=0;shoot(e);e.rifleDamage=full}
function landZone(z){
 const p=state.p,shell=z.kind==='shell';weigh(state.jolt,{power:Math.max(0,1.2-Math.hypot(z.x-p.x,z.z-p.z)/13),side:.5});
 if(shell)state.blasts.push({x:z.x,y:z.y,z:z.z,age:0,life:1.5,max:1.5});
 for(let i=0;i<6;i++)addImpact(state,{kind:'dust',point:[z.x+Math.cos(i*1.05)*z.r*(shell?.2:.75),z.y+.12,z.z+Math.sin(i*1.05)*z.r*(shell?.2:.75)],origin:[z.x,z.y-1,z.z],normal:[0,1,0]});
 sound.play('hit',settings.volume,z,p,{rate:shell?.42:.55});hearAt(state.foes,z.x,z.z,shell?16:8);
 const n=act3.zoneDamage(z,p);if(n){damage(p,n,z);combo.takeHit(state.combo)}
 // Shells do not take sides.
 if(shell)for(const e of state.foes){if(e.health<=0||e.chief||e.role==='boss'||e.craft==='mortar')continue;const n=act3.zoneDamage(z,e);if(n){damage(e,n,z);knockdown(e,Math.atan2(e.x-z.x,z.z-e.z))}}
}
function brokenMachines(){
 for(const g of state.foes.filter(e=>e.craft==='mortar'&&e.health<=0)){
  state.foes.splice(state.foes.indexOf(g),1);for(const e of state.foes)if(e.chief===g.serves)e.mortar='down';state.zones=(state.zones||[]).filter(z=>z.kind!=='shell');
  state.blasts.push({x:g.x,y:g.y+.3,z:g.z,age:0,life:1.5,max:1.5});sound.play('hit',settings.volume,g,state.p,{rate:.4});note('MORTERO DESTRUIDO · SE ACABÓ LA LLUVIA',3);
 }
}
function clearedCamps(){
 for(const c of state.camps)if(c.occupied&&!c.cleared&&!state.foes.some(e=>e.camp===c.id&&e.health>0)){
  c.cleared=true;favour('camp');const s=campSites.find(v=>v.id===c.id);save.world.camps[c.id]=save.world.clock+land.BACK.camp;
  state.run.camps=(state.run.camps||0)+1;heat.addHeat(state.pressure,'camp');missionWorld.crate([s.x+s.chest[0],s.z+s.chest[1]],'',false);note(s.name+' · DESPEJADO · HAY UNA CAJA',3.5);sfx('loot');
 }
}
// ---- Skills that grow by doing
function train(id,n){const now=craft.practise(save,id,n);if(now){note('↑ '+craft.skills[id].name.toUpperCase()+' · NIVEL '+now,3);sfx('loot')}return now}
function applySkills(p){
 const L=k=>craft.level(save,k),blade=p.weapon==='katana';p.ex=p.kit?.ex?.[blade?'blade':'rifle']||null;p.pierce=!!p.ex?.pierce;p.styleBonus=combo.styleBonus(state.combo)+(blade?craft.edge(L('machete')):craft.aim(L('punteria')));p.steady=craft.steady(L('punteria'))*(faith.atPeace(save)?.88:1);p.quietStep=craft.quiet(L('sigilo'))*(p.kit?.noise??1)*hide.hush(save);p.counter=Math.max(0,(p.counter||0)-1/60);p.styleBonus+=blade?trait.cutBonus(p.kit,{wet:p.wet>.12,counter:p.counter>0}):p.kit?.gun||0;
}
function skillRows(box){
 box.replaceChildren(el('div','cargoTitle','Habilidades · '+craft.total(save)+' de '+craft.TOP*Object.keys(craft.skills).length));
 for(const [id,s] of Object.entries(craft.skills)){const l=craft.level(save,id),row=el('div','inventoryRow'),info=el('div'),meter=el('div','talent-bar'),bar=el('i');bar.style.width=craft.progress(save,id)*100+'%';meter.append(bar);info.append(el('strong','',s.name+' · NV '+l),el('small','',(/[+−]0 %/.test(s.gain(l))?'':s.gain(l)+' · ')+s.how),meter);row.append(info);box.append(row)}
}
function useMed(){
 const p=state.p;if(p.health>=p.maxHP)return;
 if(state.meds>0){state.meds--;p.health=Math.min(p.maxHP,p.health+craft.bandage(craft.level(save,'curacion'))+(p.kit?.med||0));if(!train('curacion',16))note('CURA APLICADA');return}
 const f=craft.eat(save,p.maxHP-p.health);if(f){p.health=Math.min(p.maxHP,p.health+f.heal);note('COMISTE '+f.name.toUpperCase()+' · +'+f.heal);sfx('loot')}
}
function fishAction(){
 const f=state.fishing,L=craft.level(save,'pesca');
 if(!f){state.fishing=rod.cast(context.spot,L);note('LÍNEA AL AGUA · ESPERÁ EL PIQUE',2);sfx('dash');return}
 state.fishing=null;if(!f.biting){note('RECOGISTE ANTES DE TIEMPO');return}
 const got=craft.bite(L),kept=craft.store(save,'raw',got.id),up=train('pesca',got.xp);store();if(!up)note(kept?got.name.toUpperCase()+' · ASALO EN CUALQUIER FOGÓN':'NO TE ENTRAN MÁS · COCINÁ',2.5);sfx('loot');
}
// What happens to an animal that a bullet or the machete reached.
function woundAnimal(a,n,point,skill){
 const p=state.p,k=wild.kinds[a.kind],dead=wild.hurt(a,n,p.x,p.z);addImpact(state,{kind:'flesh',point,origin:[p.x,p.y+1.3,p.z],normal:[0,1,0]});hitTime=.14;hitKind=dead?'kill':'flesh';sfx('hit');
 if(!train(skill,dead?4:1)&&dead)note(k.name.toUpperCase()+' · ACERCATE A FAENAR',2);
}
function carveAnimal(a){
 const k=wild.kinds[a.kind],n=craft.carve(save,k.meat),skins=hide.flay(save,k.hide,a.size<1);a.taken=true;const up=train('caza',k.xp);store();
 if(!up)note((n?craft.fishOf(k.meat).name.toUpperCase()+' x'+n:'NO TE ENTRA MÁS CARNE · COCINÁ')+(skins>0?' · CUERO x'+skins:''),2.8);if(!state.toldHide){state.toldHide=true;note('LA CARNE SE ASA EN CUALQUIER FUEGO · EL CUERO SE TRABAJA EN EL CAMPAMENTO',4)}sfx('loot');
}
// ---- Fires in the field
const embers=ember.fireSpots(campSites),campOf=f=>state.camps.find(c=>c.id===f.id)||state.townFires?.find(c=>c.id===f.id);
function fireNear(p){
 if(!p.grounded||p.drag||p.holding||p.deed||(state.alert||0)>1||state.siege||state.kindle)return null;const f=ember.fireAt(state.townFires?.length?[...embers,...state.townFires]:embers,p),c=f&&campOf(f);if(!c||ember.hostile(c))return null;
 return {type:'fire',fire:f,name:c.burning?'COCINAR EN EL FUEGO':'PRENDER EL FUEGO'};
}
function fireAction(f){
 const p=state.p;if(campOf(f).burning){cookMenu(f);return true}
 releaseMouseAim();endAim(p,true);state.kindle={f,t:0,hp:p.health,x:p.x,z:p.z,low:p.crouched,time:ember.lightTime(sky.rain)};note(sky.rain>.5?'LA LEÑA ESTÁ MOJADA · VA A TARDAR':'JUNTÁS UNAS RAMAS',1.8);return false;
}
function updateFires(p,dt){
 for(const c of state.camps)c.burning=ember.burning(c,save.world);for(const c of state.townFires||[]){c.cleared=town.evening(save.world.clock);c.burning=ember.burning(c,save.world)}
 const k=state.kindle;if(!k)return;const stop=()=>{state.kindle=null;p.tend=null;p.crouched=k.low};
 if(p.health<k.hp||p.down||p.horse||p.aiming||fireHeld||Math.hypot(p.x-k.x,p.z-k.z)>.35||Math.hypot(p.vx,p.vz)>1.2){stop();note('DEJASTE EL FUEGO A MEDIAS',1.4);return}
 k.t+=dt;p.crouched=true;k.yaw??=p.yaw;k.yaw+=angleTo(k.yaw,Math.atan2(k.f.x-p.x,p.z-k.f.z))*Math.min(1,dt*8);p.yaw=k.yaw;p.tend={k:clamp((k.t-.2)/.5,0,1),at:[k.f.x+(p.x-k.f.x)*.42+.05*Math.sin(k.t*11),(k.f.barrel?.80:.26)+.03*Math.sin(k.t*13),k.f.z+(p.z-k.f.z)*.42]};
 if(k.t<k.time)return;ember.light(save.world,k.f.id);campOf(k.f).burning=true;stop();store();sfx('loot');note(sky.day<.4?'PRENDIÓ · DE NOCHE SE VE DE LEJOS':'PRENDIÓ · YA PODÉS COCINAR',2.6);
}
// ---- Prayer, and the fire at the chapel door
const prayNear=p=>{if(!p.grounded||p.drag||p.holding||p.deed||p.horse||p.boat||state.pray||(state.alert||0)>1||state.siege||state.holdout?.left)return null;const s=faith.prayAt(p);return s?{type:'pray',site:s,name:'REZAR'}:null};
const douseNear=p=>{const a=state.missions?.active;return !state.pray&&p.grounded&&!p.holding&&faith.canDouse(a,p)?{type:'pray',fire:a,name:'APAGAR EL FUEGO'}:null};
function prayAction(c){
 const p=state.p;releaseMouseAim();endAim(p,true);state.pray={p,site:c.site,fire:c.fire,t:0,hp:p.health,x:p.x,z:p.z,low:p.crouched,line:-1};
 hush();if(c.fire)note('LE TIRÁS TIERRA AL FUEGO',1.6);
}
function updatePrayer(p,dt){
 state.harm=save.faith.harm;const k=state.pray;if(!k)return;const stop=()=>{state.pray=null;k.p.pray=0;k.p.tend=null;k.p.crouched=k.low};
 if(k.p!==p||p.health<k.hp||p.down||p.horse||p.aiming||fireHeld||p.attack||Math.hypot(p.x-k.x,p.z-k.z)>.35||Math.hypot(p.vx,p.vz)>1.2){stop();return}
 k.t+=dt;p.crouched=true;k.yaw??=p.yaw;
 if(k.fire){
  const [x,,z]=faith.sites[k.fire.id].fire;k.yaw+=angleTo(k.yaw,Math.atan2(x-p.x,p.z-z))*Math.min(1,dt*8);p.yaw=k.yaw;p.tend={k:clamp((k.t-.1)/.4,0,1),at:[x+(p.x-x)*.5+.09*Math.sin(k.t*7),.30+.16*Math.abs(Math.sin(k.t*3.5)),z+(p.z-z)*.5]};
  if(!k.fire.lit){stop();return}if(k.t>=faith.DOUSE){faith.douse(k.fire);stop();sfx('loot');note(k.fire.crew?.some(e=>e.health>0)?'APAGADO · QUEDAN ELLOS':'APAGADO',2.5)}return;
 }
 k.yaw+=angleTo(k.yaw,k.site.pray[2])*Math.min(1,dt*6);p.yaw=k.yaw;p.pray=clamp((k.t-.25)/.7,0,1)*clamp((faith.PRAY+.5-k.t)/.6,0,1);
 const l=faith.words[k.site.words],at=k.t<1?-1:k.t<4.8?0:1;if(at>k.line){k.line=at;talk.echo=l[at];talk.echoTime=3.4}
 if(k.t<faith.PRAY)return;stop();const n=faith.prayed(save);p.health=Math.min(p.maxHP,p.health+n);store();
 note(faith.harmed(save,k.site.id)?'EN PAZ · '+(k.site.id==='gruta'?'LA IMAGEN VA A VOLVER A SU NICHO':'LA CAPILLA SE VA A LEVANTAR DE NUEVO'):'EN PAZ · EL PULSO MÁS FIRME POR UN RATO',3.5);
}
// ---- the marsh by itself: water that rises, straw that burns, lightning
function ready(){
 if(state.fuelOf!==state.data){state.fuelOf=state.data;state.fuel=flame.fuelMap(state.data.items,state.data.decor)}
 if(!state.blaze){flame.normalizeBurns(save);state.burnt=flame.burntMap(save.burns);state.blaze=flame.freshFire();water.setTide(save.world.clock)}
}
const keepBurns=()=>{save.burns=[...state.burnt].slice(-flame.KEEP)};
const keptPlaces=()=>[...homes(),...land.places.map(v=>[v.x,v.z]),...(state.missions?.active?[[state.missions.active.x,state.missions.active.z]]:[])];
function kindleStraw(x,z,odds=1){ready();const dry=water.drynessAt(save.world.clock);if(sky.rain>.25||dry<.45||Math.random()>odds)return false;return flame.ignite(state.blaze,state.fuel,state.burnt,x,z)}
function updateMarsh(dt){
 ready();const p=state.p,f=state.blaze,clock=save.world.clock,dry=state.parched=(state.dryAt=(state.dryAt||0)-dt)<=0||state.parched===undefined?(state.dryAt=4,water.drynessAt(clock)):state.parched;
 water.follow(clock,dt);
 if(estero.rise>water.HIGH&&!state.tideTold&&pace.room(state.pace)){state.tideTold=true;pace.tell(state.pace);radio.say(state.radio??=radio.freshRadio(),tale.folk[0].name,'Con tanta lluvia creció el estero. Por el bajo se camina más pesado, pero la canoa pasa donde antes tocaba fondo.')}else if(estero.rise<.015)state.tideTold=false;
 const b=sky.bolt;if(b&&state.strike?.id!==b.id&&b.age<.5)state.strike=thunderbolt(b.id);
 // Some dry afternoon the straw catches by itself, far enough to be only news.
 state.blazeAt??=900+Math.random()*700;if((state.blazeAt-=dt)<=0){state.blazeAt=60;if(!f.on.size&&dry>.8&&sky.rain<.05&&state.alert<2&&pace.room(state.pace)&&!save.world.attack&&!state.holdout&&!state.siege){const at=flame.outbreak(state.fuel,state.burnt,p,keptPlaces());if(at&&flame.ignite(f,state.fuel,state.burnt,...at)){for(const [u,v] of [[2,0],[0,2],[2,2]])flame.ignite(f,state.fuel,state.burnt,at[0]+u,at[1]+v);state.blazeAt=1500+Math.random()*1200;pace.tell(state.pace);radio.say(state.radio??=radio.freshRadio(),tale.folk[0].name,'Se ve humo al '+flame.bearing(p,...at)+' tuyo: agarró fuego el pajonal. No pases a favor del viento; en el agua y en los caminos se corta solo.')}}}
 air.bare=state.burnt.size?(x,z)=>state.burnt.has(flame.keyOf(x,z)):null;
 if(!f.on.size){air.heat=air.smoke=null;return}
 air.heat=(x,z)=>flame.shun(f,x,z);air.smoke=(a,b,c,d)=>flame.screened(f,a,b,c,d);
 const done=flame.tickFire(f,state.fuel,state.burnt,dt,{wind:sky.wind,rain:sky.rain,dry});if(done.length){for(const k of done)state.burnt.set(k,clock+flame.HEAL);keepBurns()}
 if((state.singeAt=(state.singeAt||0)-dt)>0)return;state.singeAt=.6;
 for(const e of [p,...state.foes]){if(e.health<=0||e.boat||e.y>.9||e.deck)continue;const n=flame.heatAt(f,e.x,e.z);if(n<.3)continue;
  if(e===p&&p.horse){const h=state.horse;if(h){h.hits=(h.hits||0)+n*9}continue}
  damage(e,Math.max(1,Math.round((e.maxHP||100)*flame.BITE*.6*n)),{x:e.x+.01,z:e.z,y:e.y});if(e===p&&!(state.burnTold>state.time)){state.burnTold=state.time+8;warn('TE ESTÁS QUEMANDO · SALÍ DEL PAJONAL',1.8)}}
 for(const a of state.fauna||[])if(a.health>0&&a.state!=='flee'&&flame.shun(f,a.x,a.z,8)){const [k]=f.on.keys(),[x,z]=flame.centre(k);wild.scare(a,x,z)}
}
// Lightning looks for a tree standing alone, never close to anybody.
function crackle(p){
 if(state.fireAt>state.time)return state.fireHeard||0;state.fireAt=state.time+.25;let n=0;
 for(const [k,c] of state.blaze?.on||[]){const [x,z]=flame.centre(k),d=Math.hypot(x-p.x,z-p.z);if(d<44)n+=.22*flame.force(c)*(1-d/44)**2}
 for(const f of embers){const d=Math.hypot(f.x-p.x,f.z-p.z);if(d<9&&campOf(f)?.burning)n=Math.max(n,.26*(1-d/9))}return state.fireHeard=Math.min(1,n);
}
function thunderbolt(id){
 const p=state.p,r=n=>{const v=Math.sin(id*n+4.7)*43758.5453;return v-Math.floor(v)},a=r(12.9)*6.283,d=70+r(78.2)*110;let x=p.x+Math.cos(a)*d,z=p.z+Math.sin(a)*d;
 let best=null,q=18;for(const [key,u,,v] of state.data.decor)if(/^(Frontier_Tree|Palma|Lapacho)$/.test(key)){const l=Math.hypot(u-x,v-z);if(l<q&&Math.hypot(u-p.x,v-p.z)>55){q=l;best=[u,v]}}
 if(best)[x,z]=best;if(state.mode==='raid'&&best&&!keptPlaces().some(([u,v])=>Math.hypot(u-x,v-z)<40)&&!state.blaze.on.size)flame.ignite(state.blaze,state.fuel,state.burnt,x,z);return {id,x,z};
}
function updateFauna(dt){
 const p=state.p;updateFires(p,dt);state.fauna??=wild.populateFauna(state.data.solids);
 wild.tickFauna(state.fauna,p,state.data.solids,dt,{clock:save.world.clock,foes:state.foes,bite:(a,n)=>{if(p.dash||p.health<=0)return;damage(p,n,a,true);warn(a.kind==='yacare'?'¡YACARÉ! ALEJATE DE LA ORILLA':'¡TE EMBISTIÓ EL CHANCHO!',2);sfx('hit')}});
 if(p.attack==='slash'){if(p.attackAge<SLASH.windup)p.cutWild=null;else if(p.attackAge<=SLASH.activeEnd+.017){const done=p.cutWild??=new Set();for(const a of wild.inReach(state.fauna,p,state.data.solids))if(!done.has(a)){done.add(a);woundAnimal(a,Math.round((p.bladeDamage||34)*(1+(p.styleBonus||0))),[a.x,a.y+.45,a.z],'machete')}}}
}
function updateFishing(dt){
 const f=state.fishing;if(!f)return;const r=rod.tickFishing(f,state.p,dt,state.alert>1||!!state.p.hit);
 if(r==='bite')sfx('clash');else if(r==='lost'||r==='left'){state.fishing=null;note(r==='lost'?'SE ESCAPÓ':'DEJASTE LA LÍNEA')}
}
function refreshCook(){
 const box=$('cookPane');box.replaceChildren();const l=craft.level(save,'cocina'),any=craft.portions(save,'raw')+craft.portions(save);
 box.append(el('p','invSub','Cocina NV '+l+' · Pesca NV '+craft.level(save,'pesca')+' · Lo asado se come con el botón de curar cuando te quedás sin vendajes.'));
 if(state.cooked){box.append(el('p','folkSays',state.cooked));state.cooked=''}
 if(!any)box.append(el('p','invSub','No tenés nada para asar. Pescá en las cañas de la orilla (puntos celestes del mapa) o cazá en los esteros.'));
 const line=(name,text,label,fn)=>{const row=el('div','inventoryRow'),info=el('div'),b=el('button','',label);info.append(el('strong','',name),el('small','',text));b.onclick=()=>{fn();store();padMenu.reset();refreshCook()};row.append(info,b);box.append(row)};
 for(const f of craft.foods){const raw=save.larder.raw[f.id],done=save.larder.cooked[f.id];
  if(raw)line(f.name+' · x'+raw,'Cura '+f.heal+' · Se quema '+Math.round(craft.burn(l,f)*100)+' de cada 100','ASAR',()=>{const r=craft.cook(save,f.id);state.cooked=(r.burnt?'Se te quemó. Pasa.':f.name+' a las brasas, a punto.')+(r.up?' Cocina subió a nivel '+r.up+'.':'');sfx(r.burnt?'hit':'loot')});
  if(done)line(f.name+' a las brasas · x'+done,'+'+Math.round(f.heal/2)+' de vida máxima por 20 minutos si lo comés tranquilo acá','COMER',()=>{const n=craft.feast(save,f.id);state.p.maxHP=state.p.health=Math.max(state.mode==='raid'?state.p.maxHP:0,100+baseSys.baseBonus(save).hp+tale.mealBonus(save));state.cooked='Panza llena: +'+n+' de vida máxima.';sfx('loot')});
 }
 if(state.cookAt){const b=el('button','secondary','APAGAR EL FUEGO');b.onclick=()=>{ember.quench(save.world,state.cookAt.id);campOf(state.cookAt).burning=false;store();sfx('ui');$('resume').click()};box.append(b)}
}
function cookMenu(at=null){state.cookAt=at;menu('',true);$('panelTitle').textContent='FOGÓN';$('baseTabs').hidden=true;$('raidReport').hidden=true;showPane('cookPane');refreshCook()}
// Held, the button shows where it lands; let go, it flies. The same button
// serves the grenade and the charge: whichever is in the hand.
const stockOf=k=>k==='c4'?state.c4||0:state.grenades,lethal=()=>state.lethal==='c4'?'c4':'nade',laid=()=>(state.charges||[]).filter(c=>c.stuck);
function pickLethal(k,tell=true){if(k==='c4'&&!stockOf('c4')&&!state.charges?.length||k==='nade'&&!state.grenades){if(tell)note(k==='c4'?'NO TE QUEDAN CARGAS':'NO TE QUEDAN GRANADAS',1.4);return false}state.lethal=k;sound.work('grab',settings.volume*.6,state.p,state.p,{rate:1.1});return true}
function startToss(){
 const p=state.p;if(state.mode!=='raid'||state.toss||p.throwTime>0||p.dash||p.guard||p.holding||p.drag||p.seat||p.health<=0)return;
 if(!stockOf(lethal())&&!(lethal()==='c4'&&laid().length)&&stockOf(toss.other(lethal())))state.lethal=toss.other(lethal());
 if(!stockOf(lethal())&&!(lethal()==='c4'&&laid().length)){note('NO TE QUEDAN GRANADAS NI CARGAS',1.4);return}
 p.reload=0;endAim(p,true);state.toss={kind:lethal(),t:0,path:null,shown:false};
}
const tossHeld=()=>keys.has('KeyG')||padDown('grenade')||$('grenade').classList.contains('held');
const truckWalls=()=>(state.trucks||[]).filter(t=>!t.halted).flatMap(t=>convoy.truckBoxes({...t,y:0}).map(b=>Object.assign(b,{truck:t})));
// While it is in the hand the other buttons change it or put it away.
function tossKeys(){
 const t=state.toss;if(!t)return;let swap=false;for(const k of ['swap','other','lethal','gun1','gun2','gun3','blade'])if(queue.delete(k))swap=true;
 if(swap&&pickLethal(toss.other(t.kind))){t.kind=state.lethal;t.path=null;t.t=Math.max(t.t,toss.TAP+.01)}
 if(queue.delete('crouch')){state.toss=null;note('GUARDASTE LA '+(t.kind==='c4'?'CARGA':'GRANADA'),1)}
 for(const k of ['fire','slash','aim','guard','reload'])queue.delete(k);
}
function updateToss(dt){
 const p=state.p,t=state.toss;p.windup=Math.max(0,Math.min(1,(p.windup||0)+(t&&t.t>.08?dt/.14:-dt/.10)));if(!t)return;
 if(p.dash||p.health<=0||p.down||p.stun>.2||p.ladder||state.mode!=='raid'){state.toss=null;return}
 p.fireBuffer=0;p.combatLock=Math.max(p.combatLock||0,.2);t.t+=dt;
 const cam=state.camera||cameraPose(p,state.data.solids),solids=state.data.solids,walls=truckWalls();t.shown=t.t>.12&&stockOf(t.kind)>0;
 if(t.shown&&((t.beat=(t.beat||0)+1)%2||!t.path)){t.path=toss.flight(toss.throwAt(p,toss.pointed(cam,solids),t.kind),solids,walls);const [x,y,z]=t.path.end;t.near=Math.hypot(x-p.x,y-p.y,z-p.z)<(t.kind==='c4'?toss.BOOM.reach:nade.BLAST)*.8&&t.kind==='nade'}
 if(tossHeld())return;
 state.toss=null;if(t.kind==='c4'&&t.t<toss.TAP&&laid().length){fireCharges();return}
 if(!stockOf(t.kind)){if(t.kind==='c4')note('NO TE QUEDAN CARGAS · TOCÁ PARA DETONAR',1.6);return}
 const g=toss.throwAt(p,toss.pointed(cam,solids),t.kind);p.throwTime=.38;p.combatLock=.5;sfx('dash');
 if(t.kind==='c4'){state.c4--;(state.charges||=[]).push({...g,yaw:p.yaw,dull:Math.random()})}else{state.grenades--;state.grenadesOut.push(g)}
}
function showToss(){
 const t=state.toss,b=$('tossHud'),n=laid().length,key=(a,k)=>padHUD?buttonName(settings.padBindings,a):k,touch=!padHUD&&!matchMedia('(pointer:fine)').matches,far=n&&lethal()==='c4'&&!laid().some(c=>Math.hypot(c.x-state.p.x,c.z-state.p.z)<toss.RADIO);
 const text=state.mode!=='raid'||lens.through(state.p)?'':t?.shown?'SOLTÁ: '+(t.kind==='c4'?'PEGAR LA CARGA':'LANZAR')+(touch?'':' · '+key('swap','X')+': '+(t.kind==='c4'?'GRANADA':'CARGA C4')+' · '+key('crouch','Z')+': GUARDAR'):!t&&n?far?'CARGAS FUERA DE ALCANCE':lethal()==='c4'?(touch?'TOCÁ EL BOTÓN':'TOCÁ '+key('grenade','G'))+': DETONAR '+n+(n>1?' CARGAS':' CARGA'):'':'';
 if(b.textContent!==text)b.textContent=text;b.hidden=!text;
}
// All of them, one behind the other, as far as the signal reaches.
function fireCharges(){
 const p=state.p,near=laid().filter(c=>!c.boom&&Math.hypot(c.x-p.x,c.z-p.z)<toss.RADIO);if(!near.length){note('LAS CARGAS QUEDARON FUERA DE ALCANCE',1.6);return}
 sound.work('lock',settings.volume*.8,p,p);near.sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z)).forEach((c,i)=>{c.boom=.12+i*.16});
}
function blowTruck(c){
 const t=state.trek;if(!t?.truck||t.truck.burst)return;const [x,z]=[c.x-t.truck.x,c.z-t.truck.z],s=Math.sin(t.truck.yaw),k=Math.cos(t.truck.yaw),side=Math.abs(x*k+z*s),along=Math.abs(x*s-z*k);if(side>2.6||along>4.6)return;
 t.truck.burst=true;if(!t.boxes)park(t);t.held=true;for(const e of t.crew)if(e.health>0){e.trail=null;e.stroll=0;e.ai.home=[e.x,e.z];e.ai.memory=Math.max(e.ai.memory||0,4);e.ai.last=[c.x,c.z]}
 state.blasts.push({x:t.truck.x,y:1.2,z:t.truck.z,age:0,life:2.2,max:2.2});note('EL CAMIÓN NO CAMINA MÁS',2.6);
}
function updateCharges(dt){
 const list=state.charges;if(!list?.length)return;const walls=list.some(c=>!c.stuck)?truckWalls():[];
 for(const c of list){
  if(!c.stuck){if(toss.tickCharge(c,dt,state.data.solids,walls)){if(c.box)toss.mount(c,c.box.truck);c.box=null;c.grass=beds.some(([x,z,w,d])=>Math.abs(c.x-x)<=w&&Math.abs(c.z-z)<=d);sound.work('grab',settings.volume*.8,c,state.p,{rate:.85})}}
  else{c.age+=dt;toss.carry(c);if(c.boom>0&&(c.boom-=dt)<=0)c.gone=true}
 }
 const gone=list.filter(c=>c.gone);state.charges=list.filter(c=>!c.gone);for(const c of gone){explode({x:c.x+c.normal[0]*.1,y:c.y+c.normal[1]*.1,z:c.z+c.normal[2]*.1,...toss.BOOM});blowTruck(c);for(const o of state.charges)if(o.stuck&&!o.boom&&Math.hypot(o.x-c.x,o.y-c.y,o.z-c.z)<3)o.boom=.08}
}
// Those already fighting may notice one lying in the open.
const dangers=()=>state.charges?.length?[...state.grenadesOut,...state.charges.filter(c=>toss.inSight(c,1-sky.day,c.grass)).map(c=>(c.fuse=9,c))]:state.grenadesOut;
// The warning gives the player the whole fuse to move away.
function enemyGrenade(e,[x,,z]){
 const g=nade.lobAt(e,x,z,state.data.solids);if(!g)return false;
 state.grenadesOut.push(g);const p=state.p,side=angleTo(p.yaw,Math.atan2(e.x-p.x,p.z-e.z));
 warn('¡GRANADA! · '+(Math.abs(side)<.8?'AL FRENTE':Math.abs(side)>2.35?'ATRÁS':side>0?'DERECHA':'IZQUIERDA'),2.2);sound.play('dash',settings.volume,e,p);return true;
}
const angleTo=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
function explode(g){
 if(!g.fuel&&cellar.nearFuel(g))lightFuel();if(state.mode==='raid'&&g.y<1&&g.y>-1&&kindleStraw(g.x,g.z,.55))for(const [u,v] of [[2,0],[-2,0],[0,2]])kindleStraw(g.x+u,g.z+v,.7);
 const p=state.p;if(state.horse&&state.mode==='raid'){const n=nade.blastDamage(g,state.horse,state.data.solids);if(n)state.horse.hits=(state.horse.hits||0)+n*.9}if(!g.foe)g.rank=p.rank;weigh(state.jolt,{power:Math.max(0,1.4-Math.hypot(g.x-p.x,g.z-p.z)/14),side:.6});state.blasts.push({x:g.x,y:g.y,z:g.z,age:0,life:1.5,max:1.5});
 for(let i=0;i<4;i++)addImpact(state,{kind:'dust',point:[g.x+Math.cos(i*1.6)*.3,g.y+.15,g.z+Math.sin(i*1.6)*.3],origin:[g.x,g.y-1,g.z],normal:[0,1,0]});
 for(const e of g.foe?[p]:[...state.foes,p]){
  if(e.health<=0)continue;const n=nade.blastDamage(g,e,state.data.solids);if(!n)continue;
  const before=hitSnapshot(e);if(e===p){damage(p,Math.round(n*.55*(p.kit?.blast??1)),g);combo.takeHit(state.combo)}else{damage(e,n,g);confirmedImpact(p,e,before,[e.x,e.y+1,e.z]);if(e.health>0)spec.scareDog(e,6);if(e.craft==='shield'&&e.health>0)opened(e,'LA GRANADA LE ABRIÓ EL ESCUDO');if(e.health>0&&n>=28)knockdown(e,Math.atan2(e.x-g.x,g.z-e.z))}
 }
 if(g.foe)for(const c of runaway()){const n=nade.blastDamage(g,c,state.data.solids);if(n)damage(c,Math.round(n*.5),g)}
 if(!g.foe&&state.launch){const n=motor.blast(state.launch,g);if(n)hurtLaunch(n,'blast')}
 hearAt(state.foes,g.x,g.z,34);if(!g.foe&&state.pressure)heat.addHeat(state.pressure,'blast');sound.boom(settings.volume,g,p)||sound.play('shot',Math.min(1,settings.volume*1.5),g,p,{rate:.42});
}
function updateGrenades(dt){
 updateCharges(dt);
 state.p.throwTime=Math.max(0,(state.p.throwTime||0)-dt);
 for(const g of state.grenadesOut)if(nade.tickGrenade(g,dt,state.data.solids))sound.play('hit',settings.volume*.35,g,state.p,{rate:1.7});
 for(const g of state.grenadesOut.filter(g=>g.fuse<=0))explode(g);
 state.grenadesOut=state.grenadesOut.filter(g=>g.fuse>0);
 for(const b of state.blasts){b.age+=dt;b.life-=dt}state.blasts=state.blasts.filter(b=>b.life>0);
}
// ---- The living province ----
// Everybody who belongs somewhere, with the key under which his absence is
// remembered.
function garrison(){
 const list=district.foes.map(([x,z],i)=>{const c=chiefs.find(c=>c.x===x&&c.z===z);return {key:c?'j:'+c.id:'f'+i,x,z,make(){const e=actor(x,z,true);applyEncounter(e,i);configureEnemy(e,i);paceEncounter(e);return c?crown(e,c):e}}});
 sentryPosts.forEach((s,i)=>list.push({key:'s'+i,x:s[0],z:s[1],make(){const e=placeSentry(actor(s[0],s[1],true),s,i);configureEnemy(e,i);e.yaw=s[3];return e}}));
 for(const c of chiefs)if(!list.some(v=>v.key==='j:'+c.id))list.push({key:'j:'+c.id,x:c.x,z:c.z,make(){const e=actor(c.x,c.z,true);configureEnemy(e,list.length);return crown(e,c)}});
 for(const v of list)v.zone=zoneAt(v.x,v.z)?.id||'';return list;
}
const people=garrison(),headcount=id=>people.filter(v=>v.zone===id).length;
function enlist(v){const e=v.make(),out=v.key.startsWith('j:')&&gossip.chiefAway(save.world,v.key.slice(2));if(out){Object.assign(e,{x:out.x,z:out.z});e.ai.home=[out.x,out.z];e.fresh=true}e.spawnKey=v.key;e.zone=v.zone;const more=save.campaign.cycle+land.strength(save.world,v.zone);peril.harden(e,peril.dangerAt(v.x,v.z),more);camp.reinforce(e,more);return adapt(spec.specialize(e,e.chief||e.role==='boss'?'':spec.craftFor(v.key,peril.dangerAt(v.x,v.z))),v.key)}
const boxes=()=>camp.rotateCaches(inv.makeCaches(state.data.loot,land.epoch(save.world)),land.epoch(save.world)).filter(c=>!(save.world.taken[c.id]>save.world.clock)).map(c=>peril.enrich(c,peril.dangerAt(c.x,c.z),(parseInt(c.id.slice(6))*37+land.epoch(save.world)*53)%100/100));
function packBox(){const k=save.world.pack;return k&&{id:'pack',pack:true,name:'Tu mochila',x:k.x,y:k.y,z:k.z,size:0,rarity:'epic',loot:inv.blank(),ammo:0}}
// What is worn changes how one fights, and how strong one is.
function kitUp(){
 const p=state.p,run=state.mode==='raid'&&state.run,worn=run?run.equipped:save.loadout,k=p.kit=trait.kitOf(inv.inHand(worn,gunHand()),save.marks);p.faint=k.faint;p.rank=peril.power(save,worn);
 if(run){p.maxEnergy=100+baseSys.baseBonus(save).energy+rpg.perks(save).energy+k.energy;p.energy=Math.min(p.energy,p.maxEnergy)}
}
// ---- Carrying it home: tracks, trackers, ambushes and hidden loads
const homes=()=>[[baseSys.refugeGate.x,baseSys.refugeGate.z],...land.freed(save.world).map(v=>[v.x,v.z])];
const dryAt=(x,z)=>depthAt(x,z)<=.3;
function stashBoxes(){state.caches=state.caches.filter(c=>!c.stash);for(const s of save.world.stash)state.caches.push({id:s.id,stash:true,name:bond.isBag(s)?'Las alforjas':'Lo que escondiste',x:s.x,y:s.y,z:s.z,size:0,rarity:'rare',loot:inv.blank(),ammo:0})}
const hideBlock=()=>{const p=state.p,z=zoneAt(p.x,p.z),c=campAt(p.x,p.z),here=c&&state.camps.find(v=>v.id===c.id);return road.whyNot(save.world,p,{alert:state.alert,taken:!!z&&!save.world.places[z.id]?.free,camp:!!here?.occupied&&!here.cleared})};
function hideLoad(id=null){
 const why=hideBlock();if(why){note(why,2.5);return false}
 if(!road.hide(save.world,state.p,state.run,id))return false;stashBoxes();state.bag=inv.totals(state.run);refit();saveSortie();note('QUEDÓ ESCONDIDO · LO TENÉS MARCADO EN EL MAPA',3);sfx('loot');return true;
}
function sendTrackers(t,tier){
 const p=state.p,w=save.world,solids=state.data.solids,spotsAt=(x,z)=>quest.freeSpots(solids,x,z,4).filter(([a,b])=>dryAt(a,b)),seen=(x,z)=>lineClear(solids,p.x,p.y+1.4,p.z,x,1.3,z);
 const entry=road.trackEntry(t,p,spotsAt,seen);if(!entry){t.wait=5;return}
 const crew=missionWorld.squad(entry.spots,road.party(tier),'Rastreador',tier-1,tier>1?'dog':null),h=!t.hunter&&(tier>2||t.sent)?road.nextHunter(w):null;t.sent=(t.sent||0)+1;
 if(h){t.hunter=h.id;road.arm(crew[0],h,w.hunters[h.id].grudge);Object.assign(crew[0].ai,{run:3.3,oldHP:crew[0].health})}
 for(const e of crew){e.march=true;e.tracking={at:entry.at,good:!!h};e.ai.rest=0}
 note(h?h.line+(w.hunters[h.id].grudge?' · NO SE OLVIDÓ DE VOS':''):'ENCONTRARON TUS HUELLAS · EL AGUA LAS BORRA',4.5);cue();
}
function setAmbush(t,home){
 const p=state.p,solids=state.data.solids,spot=road.ambushAt(p,home,{spotsAt:(x,z)=>quest.freeSpots(solids,x,z,4),seen:(x,z)=>lineClear(solids,p.x,p.y+1.4,p.z,x,1.3,z),dry:dryAt});
 if(!spot){t.ambush=8;return}
 t.ambush=280;for(const e of missionWorld.squad(spot.spots,['elite','scout','patrol','elite'],'Emboscador',t.tier-1)){e.lurking=true;e.yaw=Math.atan2(p.x-e.x,e.z-p.z);e.ai.post={x:e.x,z:e.z,yaw:e.yaw,act:'lurk',phase:0};e.ai.settled=true}
}
function updateTrail(dt){
 const p=state.p,t=state.trail??=road.freshTrail(),solids=state.data.solids,tier=road.tierOf(road.worth(state.run)),before=t.tier;
 road.layTracks(t,p,dt,{rain:sky.rain||0,tracks:p.kit?.tracks??1});
 const home=homes().sort((a,b)=>Math.hypot(a[0]-p.x,a[1]-p.z)-Math.hypot(b[0]-p.x,b[1]-p.z))[0],dx=home[0]-p.x,dz=home[1]-p.z,far=Math.hypot(dx,dz),safe=far<45||!!state.siege;
 let lost=0;for(const e of state.foes)if(e.tracking&&e.health>0){road.follow(t,e,dt);if(!e.tracking)lost++}
 const after=road.chasing(state.foes);t.chase=after.length?Math.min(...after.map(e=>Math.hypot(e.x-p.x,e.z-p.z))):0;t.found=after.some(e=>e.ai.seen);
 if(lost&&!after.length)note('PERDIERON TU RASTRO',3);
 const near=state.foes.filter(e=>e.health>0&&Math.hypot(e.x-p.x,e.z-p.z)<60).length;
 if(road.pursuitDue(t,tier,dt,{safe,busy:!!after.length||near>=12}))sendTrackers(t,tier);
 if(tier>before&&tier>(t.told||0)){t.told=tier;if(tier>1)note(tier>2?'LLEVÁS UN TESORO · VAN A VENIR POR ÉL':'CARGA VALIOSA · YA LES INTERESÁS',3.5)}
 if(tier>1&&!safe&&!state.alert){t.ambush-=dt;if(t.ambush<=0&&near<9&&p.speed>1&&(p.vx*dx+p.vz*dz)>.35*far*p.speed)setAmbush(t,home)}
 // The bush goes quiet before an ambush: that is the only warning.
 const trap=state.foes.some(e=>e.lurking&&e.health>0&&unaware(e)&&Math.hypot(e.x-p.x,e.z-p.z)<38);
 if(trap&&!t.trap)note('EL MONTE SE CALLÓ DE GOLPE',3);t.trap=trap;t.hush+=((trap?1:0)-t.hush)*(1-Math.exp(-dt*3));
}
// Crossing into a harder place is announced, with what it means for you.
function warnDanger(){
 const p=state.p,d=state.danger=peril.dangerAt(p.x,p.z),v=peril.verdict(d,p.rank||1),name=sectorName(p),seen=state.warned??=new Map();
 if(v&&d>3&&!(seen.get(name)>state.time-150)){note(name+' · PELIGRO '+d+' · '+peril.words[v],3.5);if(v>1)cue()}if(v&&d>3)seen.set(name,state.time);
}
function outfitRun(){
 const run=state.run,bonus=baseSys.baseBonus(save),perks=rpg.perks(save);run.rifle=up.enhanced(save,inv.gunOf(run.equipped,run.hand));run.blade=up.enhanced(save,run.equipped.blade);
 save.fielded=Object.values(run.equipped).filter(Boolean);run.capacity=(inv.gear[run.equipped.pack]?.capacity||8)+bonus.capacity+perks.capacity;
}
// Equipment changed in the middle of an outing.
function wearField(g,armor=0){
 const p=state.p,run=state.run;outfitRun();if(['rifle','side'].includes(inv.slotOf(g)))toGun(p,inv.slotOf(g));if(g.slot==='armor')p.armor=Math.max(0,p.armor-armor)+g.armor;armUp();
 p.ammo=Math.min(p.ammo,p.mag);p.reload=0;saveSortie();
}
// One long gun on the back, one short at the belt. Each keeps its own rounds.
const gunHand=()=>(state.mode==='raid'&&state.run?state.run.hand:state.hand)||'rifle';
function toGun(p,hand){
 p.bare='';p.unarmed=false;
 const run=state.mode==='raid'&&state.run;p.weapon='rifle';p.reload=0;p.attack='';if(hand===gunHand())return;
 if(run){const was={ammo:p.ammo,reserve:p.reserve},s=run.spare;run.hand=hand;p.ammo=0;outfitRun();armUp();const all=arms.carryOf(p);p.ammo=Math.min(p.mag,s?.ammo??p.mag);p.reserve=Math.min(all,s?.reserve??all);run.spare=was}
 else{state.hand=hand;armUp()}
}
// Hands empty, and back: whatever asks for a weapon draws it again.
function drawArm(p,to){if(!bare.draw(p,to))return;endAim(p,true);unsling(p)}
function putAway(p){
 if(p.bare){if(!p.boat&&!p.horse)drawArm(p);return}const was=p.weapon;if(!bare.canStow(p))return;releaseMouseAim();endAim(p,true);cancelGuard(p);wall.leave(p);bare.stow(p);
 if(was==='katana')sound.work('grab',settings.volume*.5,p,p);else unsling(p,false);if(!state.toldBare){state.toldBare=true;note('MANOS LIBRES · APUNTÁ O TOCÁ '+(padHUD?buttonName(settings.padBindings,'swap'):'X')+' PARA SACAR EL ARMA',3)}
}
function changeGun(p,hand){releaseMouseAim();endAim(p,true);cancelGuard(p);p.aiming=false;toGun(p,hand);p.swapTime=.15;unsling(p)}
// Rounds that do not fit in this gun go to the other one.
function stowSpare(n){
 const s=state.run?.spare,id=state.run&&inv.gunOf(state.run.equipped,gunHand()==='side'?'rifle':'side');if(!s||!id||n<=0)return 0;
 const got=Math.max(0,Math.min(n,arms.carryOf({rifleId:id,gun:inv.gear[id].gun,mag:inv.gear[id].mag})-s.reserve));s.reserve+=got;return got;
}
// The weapons in hand are the ones chosen, in the camp and outside.
function armUp(){
 const p=state.p,run=state.mode==='raid'&&state.run,worn=run?run.equipped:save.loadout,mine=inv.gunOf(worn,gunHand()),rest=inv.gunOf(worn,gunHand()==='side'?'rifle':'side'),rifle=run?run.rifle:up.enhanced(save,mine),blade=run?run.blade:up.enhanced(save,save.loadout.blade),g=inv.gear[mine];
 p.rifleId=mine;p.gun=g.gun||'carbine';p.rifleName=rifle.name;p.bladeId=run?run.equipped.blade:save.loadout.blade;p.bladePlus=blade.plus||0;p.riflePlus=rifle.plus||0;p.rifleEx=!!rifle.ex?.length;p.bladeEx=!!blade.ex?.length;p.bladeName=blade.name;p.agile=!!g.agile;p.muzzleSide=undefined;
 {const o=up.enhanced(save,rest);p.spareGun={gun:inv.gear[rest].gun||'carbine',rifleId:rest,riflePlus:o.plus||0,rifleEx:!!o.ex?.length,ammo:0,reserve:0};if(run)mod.fitWeapon(p.spareGun,o,mod.activeMods(save,run,rest));else{p.spareGun.modKey=mod.keyOf(save,o);p.modKey=mod.keyOf(save,rifle);p.silenced=p.modKey.includes('silencer')}}
 if(run){p.bladeDamage=blade.damage;refit()}kitUp();syncArmory();
}
function saveSortie(){
 if(state.mode!=='raid'||!state.run||state.run.closed||state.p.health<=0)return;
 land.snapshot(save.world,state.p,state.run,{meds:state.meds,grenades:state.grenades,c4:(state.c4||0)+(state.charges?.length||0),heat:state.pressure,boat:state.p.boat?.id||''});store();
}
addEventListener('pagehide',saveSortie);document.addEventListener('visibilitychange',()=>{if(document.hidden)saveSortie()});
const clockText=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
function worldEvent(ev){
 if(!ev)return;pace.tell(state.pace);const name=land.placeOf(ev.id).name;foe.hear(save,{held:'aguante',lost:'perdido',free:'libre',all:'todo'}[ev.type],asks.nice(name));
 if(ev.type==='attack'){convoy.muster(save.world,state.data.solids);save.world.attack.until+=tipOff();overRadio('muster',save.world.attack.base,ev.id,true);warn((ev.great?'GRAN OFENSIVA · ':'')+'ATACAN '+name+' · DEFENDELA',5);cue()}
 else if(ev.type==='held'){if(ev.away)overRadio('held','',ev.id);note(ev.away?name+' · LOS VECINOS AGUANTARON':name+' · ATAQUE RECHAZADO',5);sfx('loot')}
 else if(ev.type==='lost'){overRadio('lost','',ev.id,true);for(const v of people)if(v.zone===ev.id)delete save.world.dead[v.key];state.friends=state.friends.filter(c=>c.villager!==ev.id);note('PERDIMOS '+name+' · HAY QUE RECUPERARLA',5);cue()}
 else if(ev.type==='free')note(name+' LIBRE · LOS VECINOS VUELVEN',5);
 else if(ev.type==='all')note('¡LA PROVINCIA ES NUESTRA! · PREPARAN UNA GRAN OFENSIVA',7);
}
function wave(s,post){
 const last=++s.wave>=s.waves,level=Math.min(5,1+land.strength(save.world,s.id)+(s.waves>2?1:0));
 const dry=([x,z])=>depthAt(x,z)<=.5;let spots=hold.arrivalPoints(state.data.solids,[post.x,post.z],state.p,5).filter(dry);
 if(spots.length<3)spots=quest.freeSpots(state.data.solids,post.x,post.z,6,[14,17,20]).filter(dry);
 const crew=missionWorld.squad(spots.slice(0,last?5:4),['elite','patrol','scout','patrol','elite'],'Oficial',level);
 crew.forEach((e,i)=>{if(last&&!i){const c=chiefs.find(c=>c.id===s.id);if(c){crown(e,c);peril.harden(e,peril.dangerAt(post.x,post.z),level);camp.reinforce(e,save.campaign.cycle+land.strength(save.world,s.id))}}e.siege=s.id;e.march=true;e.ai.home=[post.x,post.z];e.ai.rest=0;e.ai.memory=8;e.ai.last=[post.x,post.z]});
 s.rest=bul.REST;s.told=s.got=false;s.quiet=0;bul.dismiss(state.friends);warn(last?'ÚLTIMA OLEADA · VIENE EL JEFE':'OLEADA '+s.wave+' DE '+s.waves,3);cue();return crew.length;
}
// ---- The roads: trucks between their places and columns that walk to ours ----
const mapName=id=>id?radio.nice(land.placeOf(id).name):'';
// Whoever is free and closest to the matter speaks; otherwise the camp does.
function overRadio(kind,a,b,urgent=false){
 if(state.mode!=='raid')return;const own=tale.folk.filter(f=>f.home&&save.world.places[f.home]?.free),who=own.find(f=>f.home===b)||own.find(f=>f.home===a)||tale.folk[0];
 radio.say(state.radio??=radio.freshRadio(),who.name,radio.lines[kind](mapName(a),mapName(b)),{urgent});
}
function park(t){t.boxes=convoy.truckBoxes({...t.truck,y:0});for(const b of t.boxes)placeSolid(state.data.solids,b);paths.retouch(state.data.solids,t.boxes);t.truck.halted=true}
function unpark(t){if(!t?.boxes)return;for(const b of t.boxes)liftSolid(state.data.solids,b);paths.retouch(state.data.solids,t.boxes);t.boxes=null;t.truck.halted=false}
function clearRoads(){clearWorks();boat.leave(state.p||{});getDown(state.p);dropLaunch();state.boats=null;unpark(state.trek);unpark(state.wreck);state.trek=state.wreck=null;state.trucks=[];state.marches=[]}
// Give bodies to what is about to come into view, never in plain sight.
function embody(m){
 const p=state.p,solids=state.data.solids,truck=m.kind==='convoy',n=truck?5:4,spots=[];
 for(const [i,off] of convoy.file(n,truck).entries()){const at=convoy.slotAt(m.way,m.s+off,i,truck),free=blocked(solids,...at,.3,.36)?quest.freeSpots(solids,...at,1)[0]:at;if(free)spots.push(free)}
 if(spots.length<3)return null;
 const goal=truck?save.world.road.convoy.to:save.world.attack.id,level=truck?Math.max(1,Math.ceil(land.placeOf(goal).level/2)):Math.min(5,1+land.strength(save.world,goal)+(save.world.attack.great?1:0));
 const crew=missionWorld.squad(spots,truck?['elite','patrol','scout','patrol','patrol']:['elite','patrol','scout','patrol'],truck?'Jefe de convoy':'Oficial',level,(c=>c==='sniper'?'shield':c)(spec.craftIn(level)));
 crew.forEach((e,i)=>{e.slot=i;e.marching=m.kind;e.ai.rest=0;e.yaw=m.yaw});
 const t={...m,goal,crew,quiet:0,truck:truck?{x:m.x,z:m.z,yaw:m.yaw,halted:false}:null};if(truck){unpark(state.wreck);state.wreck=null}return t;
}
function dissolve(t,gone=true){unpark(t);for(const e of t.crew){e.trail=null;e.stroll=0;e.marching='';e.ai.home=[e.x,e.z]}if(gone)state.foes=state.foes.filter(e=>!t.crew.includes(e)||e.health<=0);state.trek=null}
function convoyTaken(t){
 const ev=convoy.seize(save.world),[x,z]=[t.truck.x-Math.sin(t.truck.yaw)*4.4,t.truck.z+Math.cos(t.truck.yaw)*4.4],spots=quest.freeSpots(state.data.solids,x,z,2,[.2,1.2,2.2,3.2]),n=state.crateSerial=(state.crateSerial||0)+1;
 missionWorld.crate(spots[0]||[x,z]);const [u,v]=spots[1]||[x+1,z];state.caches.push({id:'convoy-'+n,name:'Carga del convoy',x:u,z:v,y:0,size:2,rarity:'rare',ammo:24,grenades:1,loot:{metal:8,circuits:5,supplies:8}});
 save.xp+=80;heat.addHeat(state.pressure,'mission');note('CONVOY TOMADO · LA CARGA ESTÁ ATRÁS DEL CAMIÓN',4.5);sfx('loot');overRadio('seized',ev.from,ev.to);
 state.wreck={truck:t.truck,boxes:t.boxes};if(!t.boxes)park(state.wreck);state.trek=null;saveSortie();
}
function columnBroken(t){
 const a=save.world.attack;state.trek=null;if(!a)return;const how=convoy.cutColumn(save.world);save.xp+=90;overRadio(how,'',a.id);
 if(how==='over'){worldEvent(land.settleAttack(save.world,true));for(const [k,n] of Object.entries({metal:4,circuits:2,supplies:4}))save.stock[k]+=n;note('COLUMNA DESHECHA EN EL CAMINO · '+land.placeOf(t.goal).name+' A SALVO',5)}
 else note('CAYÓ LA VANGUARDIA · FALTA EL RESTO',4);
 saveSortie();
}
function moveTrek(t,dt){
 const p=state.p,w=save.world,live=t.crew.filter(e=>e.health>0),truck=!!t.truck;
 if(truck?!w.road.convoy:w.attack?.id!==t.goal){dissolve(t,Math.hypot(t.x-p.x,t.z-p.z)>60);return}
 if(!live.length){truck?convoyTaken(t):columnBroken(t);return}
 if(Math.hypot(t.x-p.x,t.z-p.z)>convoy.LOST&&live.every(e=>Math.hypot(e.x-p.x,e.z-p.z)>70)){if(truck)w.road.convoy.s=t.s;dissolve(t);return}
 // Walking into the truck is being seen by its escort.
 if(truck&&!t.truck.halted&&p.health>0&&Math.hypot(t.x-p.x,t.z-p.z)<4.6&&p.y<2.2)for(const e of live){e.ai.memory=Math.max(e.ai.memory,3);e.ai.last=[p.x,p.z]}
 const hot=live.some(e=>e.ai.seen||e.ai.memory>0||e.stun>0||e.down);
 if(hot){t.quiet=0;if(!t.held){t.held=true;for(const e of live){e.trail=null;e.stroll=0;e.ai.home=[e.x,e.z]}if(truck)park(t)}}
 else if(t.held&&!t.truck?.burst&&(t.quiet+=dt)>7){t.held=false;unpark(t)}
 if(!truck)w.attack.until=Math.max(w.attack.until,w.clock+(t.way.len-t.s)/convoy.PACE+4);
 if(truck)w.road.convoy.s=t.s;
 if(t.held)return;
 const slots=convoy.file(6,truck),off=e=>{const [x,z]=convoy.slotAt(t.way,t.s+slots[e.slot],e.slot,truck);return Math.hypot(e.x-x,e.z-z)};
 // The file waits for whoever falls behind, but not for ever.
 const far=live.some(e=>!e.astray&&off(e)>8);t.wait=far?(t.wait||0)+dt:0;if(t.wait>9){t.wait=0;for(const e of live)if(off(e)>8)e.astray=true}
 const lag=Math.max(0,...live.filter(e=>!e.astray).map(off));
 t.s+=convoy.PACE*dt*Math.max(0,Math.min(1,(9-lag)/4));Object.assign(t,convoy.pose(t.way,t.s,truck?2.6:1));if(truck)Object.assign(t.truck,{x:t.x,z:t.z,yaw:t.yaw});
 for(const e of live){const s=t.s+slots[e.slot],[x,z]=convoy.slotAt(t.way,s,e.slot,truck),fx=Math.sin(t.yaw),fz=-Math.cos(t.yaw),gap=(x-e.x)*fx+(z-e.z)*fz;e.trail=convoy.slotAt(t.way,s+3.5,e.slot,truck);e.stroll=clamp((convoy.PACE+gap*.7)/(e.ai.run*.92),.18,1.15)}
 const rest=t.way.len-t.s;
 if(truck&&rest<9){const ev=convoy.arrive(w);overRadio('arrive',ev.from,ev.to);park(t);state.wreck={truck:t.truck,boxes:t.boxes};t.boxes=null;t.truck=null;dissolve(t,false)}
}
function roadEvent(ev){
 if(!ev)return;overRadio(ev.type,ev.from,ev.to);if(ev.type==='depart'){const a=save.world.rumor.active;if(a?.kind==='convoy'&&a.id===ev.from+'>'+ev.to)endRumor('convoy','');}
}
function updateRoads(dt){
 const w=save.world,p=state.p,solids=state.data.solids;roadEvent(convoy.tickRoad(w,solids,dt,{held:state.trek?.kind==='convoy',p}));
 const list=[],add=(kind,way,s)=>{if(way&&s>0&&s<way.len)list.push({kind,way,s,...convoy.pose(way,s)})};
 if(state.trek)moveTrek(state.trek,dt);const t=state.trek;
 if(t)list.push({kind:t.kind,way:t.way,s:t.s,x:t.x,z:t.z,yaw:t.yaw});
 if(w.road.convoy&&t?.kind!=='convoy')add('convoy',convoy.convoyWay(w,solids),w.road.convoy.s);
 if(w.attack&&!state.siege&&t?.kind!=='column'){const v=convoy.columnWay(w,solids);if(v)add('column',v,convoy.columnAt(w,v))}
 state.marches=list;
 if(!t&&!state.siege)for(const m of [...list].reverse()){
  const d=Math.hypot(m.x-p.x,m.z-p.z),rest=m.way.len-m.s;if(d>convoy.NEAR||m.s<6||rest<(m.kind==='column'?48:22)||d<34||d<60&&lineClear(solids,p.x,p.y+1.4,p.z,m.x,1.3,m.z))continue;
  if(state.trek=embody(m))break;
 }
 if(state.wreck&&Math.hypot(state.wreck.truck.x-p.x,state.wreck.truck.z-p.z)>140){unpark(state.wreck);state.wreck=null}
 state.trucks=[state.trek?.truck,state.wreck?.truck].filter(Boolean);
 const c=state.marches.find(m=>m.kind==='column');if(c&&c.way.len-c.s<95&&!state.closeSaid){state.closeSaid=true;overRadio('close','',w.attack.id,true)}if(!w.attack)state.closeSaid=false;
}
// Between one lot and the next there is time to reload and look around.
function breather(s){if(s.wave>0&&!s.told&&s.rest>8){s.told=true;note('UN RESPIRO · HAY QUE PREPARARSE PARA LA OTRA TANDA',3.5);for(const c of state.friends)if(c.hurt>6&&(c.villager===s.id||c.settler))c.hurt=6}}
// ---- Getting ready: barricades, wires and the box, before and between waves
function prepare(id,place,o={}){
 if(state.works?.id===id)return;clearWorks();const keep=[...state.caches.map(c=>[c.x,c.z]),...state.friends.filter(c=>c.stand!==undefined||c.settler).map(c=>[c.x,c.z]),...tale.folk.map(f=>folkPoint(f.id)).filter(Boolean).map(q=>[q.x,q.z])];
 for(const q of town.built(state.data,id))for(const k of [-1.6,0,1.6])keep.push(town.toWorld(q,k,0));
 const list=bul.plan(state.data.solids,place,{dry:dryAt,keep,...o});for(const w of list)if(w.kind==='cajon')bul.raiseBox(state.data.solids,w);if(o.wires)list.push(...o.wires);state.works={id,x:place.x,z:place.z,list};
}
function clearWorks(){bul.clear(state.data?.solids,state.works?.list);state.works=null;state.prep=false;state.labor=null;bul.dismiss(state.friends)}
const restOf=()=>state.siege||state.holdout;
function workNear(p){
 const q=state.works;if(!q||p.horse||p.boat||p.seat||p.holding||p.drag||!p.grounded||restOf()?.left)return null;
 if(state.labor)return {type:'work',stop:true,name:bul.kinds[state.labor.w.kind].act+' · '+Math.round(100*state.labor.w.k)+' %'};
 const w=bul.nearWork(q.list,p),s=restOf();if(!w||!state.prep)return null;if(w.kind!=='cajon')return {type:'work',work:w,name:bul.kinds[w.kind].act};
 if(!q.got)return {type:'work',work:w,name:bul.kinds.cajon.act};return (s?s.rest:state.readyT)>bul.READY+2?{type:'work',ready:true,name:'DAR LA VOZ: ESTAMOS LISTOS'}:null;
}
function readyAction(c){
 const p=state.p,q=state.works;if(c.stop){state.labor=null;p.tend=null;return}if(!q)return;
 if(c.ready){if(restOf())restOf().rest=bul.READY;else state.readyT=0;for(const e of state.friends)if(e.villager===q.id||e.settler)e.crouched=true;warn('TODOS A SUS PUESTOS',2);cue();return}
 if(c.work.kind==='cajon'){q.got=true;p.reserve=Math.min(Math.max(p.reserve,arms.carryOf(p)),p.reserve+p.mag*3);state.meds=Math.max(2,state.meds);state.grenades=Math.max(2,state.grenades);state.c4=Math.max(1,state.c4||0);sfx('loot');note('BALAS, VENDAS Y GRANADAS',1.8);return}
 releaseMouseAim();endAim(p,true);cancelGuard(p);p.reload=0;state.labor={w:c.work,hp:p.health,beat:0};
}
const builders=()=>[state.p,...state.friends,...state.foes];
function workDone(w){const [n,t]=bul.count(state.works?.list,w.kind);sound.play('hit',settings.volume*.5,w,state.p,{rate:.8});note((w.kind==='muro'?'BARRICADA LISTA':'ALAMBRE TENDIDO')+' · '+n+' DE '+t,1.6)}
function updateWorks(dt){
 const p=state.p,q=state.works;if(!q)return;const l=state.labor;
 if(l){const w=l.w;if(!state.prep||p.health<l.hp||p.attack||p.aiming||(p.speed||0)>1.2||p.dash>0||!p.grounded||Math.hypot(p.x-w.x,p.z-w.z)>bul.REACH+2.2||w.built&&!w.sprung&&w.k>=1){state.labor=null;p.tend=null}
  else{const t=w.k*bul.kinds[w.kind].time;p.crouched=true;p.yaw+=clamp(angleTo(p.yaw,Math.atan2(w.x-p.x,p.z-w.z)),-dt*5,dt*5);const d=Math.max(.01,Math.hypot(w.x-p.x,w.z-p.z)),r=Math.min(.55,d);p.tend={k:Math.min(1,t/.3),at:[p.x+(w.x-p.x)/d*r,p.y+.62+.13*Math.sin(t*8),p.z+(w.z-p.z)/d*r]};
   if((l.beat-=dt)<=0){l.beat=w.kind==='muro'?.52:.7;w.kind==='muro'?sound.play('hit',settings.volume*.3,w,p,{rate:1.5}):sound.work('cases',settings.volume*.5,w,p,{rate:.8})}
   if(bul.build(state.data.solids,w,dt,1,builders())){state.labor=null;p.tend=null;workDone(w)}}}
 for(const [w,e] of bul.trip(q.list,state.foes,sky.day)){rattle(w);if(e.health>0&&!state.wireSaid){state.wireSaid=true;note('SUENAN LAS LATAS · UNO CAYÓ EN EL ALAMBRE',2.6)}}
 if(!restOf()&&!state.prep&&Math.hypot(p.x-q.x,p.z-q.z)>48)clearWorks();
}
// Nobody waits for ever on one who got lost.
function chaseLast(s,post,arrive){
 const crew=state.foes.filter(e=>e.siege===s.id&&e.health>0);if(bul.chase(s,crew,state.p,post,state.data.solids,1/60,arrive)!=='leave')return;
 for(const e of crew){e.siege='';e.march=false;if(e.ai){e.ai.memory=0;e.ai.seen=false;e.ai.home=[e.x,e.z]}}state.foes=state.foes.filter(e=>!crew.includes(e)||Math.hypot(e.x-state.p.x,e.z-state.p.z)<16);s.left=0;s.quiet=0;note(crew.length>1?'LOS ÚLTIMOS SE ESCAPARON POR EL MONTE':'EL ÚLTIMO SE ESCAPÓ POR EL MONTE',3);
}
const prepText=s=>{const q=state.works,[a,b]=bul.count(q?.list,'muro'),[c,d]=bul.count(q?.list,'alambre');return 'PREPARATE'+(s?' · '+(s.wave<s.waves?'TANDA '+(s.wave+1)+' DE '+s.waves+' EN '+clockText(Math.max(0,Math.ceil(s.rest))):''):'')+(b?' · BARRICADAS '+a+'/'+b:'')+(d?' · ALAMBRES '+c+'/'+d:'')};
const lastOne=s=>{const p=state.p,l=state.foes.filter(e=>e.siege===s.id&&e.health>0);if(!l.length||l.length>2)return '';const e=l.sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];return ' A '+Math.round(Math.hypot(e.x-p.x,e.z-p.z))+' m'};
function updateSiege(dt){
 const w=save.world,p=state.p,a=w.attack,post=a&&land.placeOf(a.id),d=post?Math.hypot(p.x-post.x,p.z-post.z):Infinity;
 if(a&&!state.siege&&d<70){
  // Waiting at the place: they come on foot and can be seen arriving.
  const t=state.trek?.kind==='column'?state.trek:null,begin=wave=>{state.siege={id:a.id,wave,waves:a.great?3:2,rest:4,away:0}};
  prepare(a.id,post);if(state.readyFor!==a.id){state.readyFor=a.id;state.wireSaid=false;state.works.got=false;state.readyT=Math.min(bul.FIRST,Math.max(10,a.until-w.clock));warn(post.name+' · PREPARATE, YA VIENEN',3.5)}
  if(t){if(t.way.len-t.s<46){begin(1);for(const e of t.crew)if(e.health>0){e.trail=null;e.stroll=0;e.marching='';Object.assign(e,{siege:a.id,march:true});e.ai.home=[post.x,post.z];e.ai.rest=0;e.ai.memory=8;e.ai.last=[post.x,post.z]}state.trek=null;warn('OLEADA 1 DE '+state.siege.waves,3);cue()}}
  else{state.readyT-=dt;a.until=w.clock+12+Math.max(0,state.readyT);if(state.readyT<=0)begin(0)}
 }else if(!a)state.readyFor='';
 state.prep=!!a&&d<70&&!state.siege&&!(state.trek?.held&&state.trek.kind==='column')||!!state.siege&&!state.siege.left&&state.siege.wave<state.siege.waves;
 const s=state.siege;if(!s)return;if(!a||a.id!==s.id){state.siege=null;return}
 s.away=d>115?s.away+dt:0;if(s.away>15){state.siege=null;for(const e of state.foes)if(e.siege===s.id)e.siege='';return}
 s.left=state.foes.filter(e=>e.siege===s.id&&e.health>0).length;
 if(s.left)chaseLast(s,post,()=>hold.arrivalPoints(state.data.solids,[post.x,post.z],p,1)[0]);
 if(s.left){state.prep=false;const own=state.friends.filter(c=>c.villager===s.id&&!c.folk),was=s.lone||0;
  if(own.length&&militia.overrun(s,{left:s.left,standing:own.filter(c=>c.armed).length,player:d},dt)){state.siege=null;for(const e of state.foes)if(e.siege===s.id)e.siege='';worldEvent(land.settleAttack(w,false));return}
  if(!was&&s.lone)warn(post.name+' · SE QUEDA SIN DEFENSA: VOLVÉ A LA BANDERA',4);return}
 if(s.wave<s.waves){if(!s.told&&s.wave>0&&state.works)state.works.got=false;breather(s);if((s.rest-=dt)<=0&&!wave(s,post))s.rest=3;return}
 state.prep=false;
 state.siege=null;worldEvent(land.settleAttack(w,true));save.xp+=120;for(const [k,n] of Object.entries({metal:5,circuits:3,supplies:5}))save.stock[k]+=n;saveSortie();
}
// ---- The camp itself, when they find it ----
function tellRaid(r){
 note(r.won?'EL CAMPAMENTO AGUANTÓ · +'+r.xp+' XP · '+materials(r.got):'SAQUEARON EL CAMPAMENTO · '+(Object.keys(r.lost).length?'SE LLEVARON '+materials(r.lost):'NO HABÍA NADA QUE LLEVARSE'),6);
 if(state.radio)radio.say(state.radio,tale.folk[0].name,raids.voices[r.won?'won':'lost']);sfx(r.won?'loot':'draw');
}
// What the patrol dropped inside the fence is not lost when things calm down.
function gatherLeft(){
 for(const c of state.caches){if(!c.dropped||!baseSys.insideRefuge(c.x,c.z,-6))continue;for(const [k,n] of Object.entries(c.loot||{}))if(n&&k in save.stock)save.stock[k]+=n;
  if(c.gear){save.gear[c.gear]=Math.min(99,(save.gear[c.gear]||0)+1);if(c.ex)engrave(c.gear,c.ex)}}
 state.caches=state.caches.filter(c=>!c.dropped||!baseSys.insideRefuge(c.x,c.z,-6));
}
// Blows on the gate, cutters on the wire. Without tins nobody hears those.
const COMPASS={este:'EL ESTE',oeste:'EL OESTE',sur:'EL SUR'};
function rattle(b){
 const p=state.p,d=Math.hypot(b.x-p.x,b.z-p.z)||1,k=Math.min(1,7/d),at={x:p.x+(b.x-p.x)*k,z:p.z+(b.z-p.z)*k};
 for(let i=0;i<4;i++)sound.work('cases',settings.volume,at,p,{late:i*.13,rate:.62+.09*(i%3)});
}
function batter(e,b,dt){
 const ev=fort.hurt(b,dt,state.data.solids),gate=b.id==='gate';
 if(gate&&(e.blow=(e.blow||0)-dt)<=0){e.blow=.95+(e.ai.index%3)*.12;sound.play('hit',settings.volume,e,state.p,{rate:.55});if(e.weapon==='katana'&&!e.attack)slash(e)}
 if(!gate&&b.level>0){if(!state.cans)state.folkAt=0;state.cans={id:b.id,x:b.x,z:b.z,until:state.time+4};if((b.ring=(b.ring||0)-dt)<=0){b.ring=2.1;rattle(b)}}
 if(ev==='first'&&(gate||b.level>0))warn(gate?'ESTÁN GOLPEANDO LA TRANQUERA':'SUENAN LAS LATAS · CORTAN POR '+COMPASS[b.id],3.5);
 if(ev==='down'){for(const o of state.foes)if(o.siege===raids.ID){o.job=null;o.ai.path=[];o.ai.nextPath=0}state.cans=null;if(gate||b.level>0)warn(gate?'CAYÓ LA TRANQUERA':'ENTRAN POR '+COMPASS[b.id],3.5);sound.play('hit',settings.volume,b,state.p,{rate:.42})}
}
function raidWave(s){
 const p=state.p,spots=raids.arrivals(state.data.solids,++s.wave,raids.crew(save,s.wave),p);if(spots.length<2){s.wave--;return 0}
 const crew=missionWorld.squad(spots,['elite','patrol','scout','patrol','elite','patrol'],'Oficial',raids.level(save)),home=[baseSys.CAMP.x+1,baseSys.CAMP.z-4];
 for(const e of crew){e.siege=raids.ID;e.march=true;e.ai.home=[...home];e.ai.rest=0;e.ai.memory=8;e.ai.last=[...home]}
 s.rest=bul.REST;s.told=false;s.quiet=0;bul.dismiss(state.friends);warn(s.waves>1&&s.wave>1?'VIENEN MÁS · POR EL CAMINO DEL MUELLE':'YA ESTÁN EN EL SENDERO'+(save.levels.mangrullo>0?' · DESDE EL MANGRULLO LOS MARCÁS':''),3.5);cue();return crew.length;
}
function endCampRaid(won){if(won)foe.hear(save,'campo');pace.tell(state.pace);state.cans=null;for(const e of state.foes)e.job=null;for(const e of state.foes)if(e.siege===raids.ID)e.siege='';tellRaid(raids.settleRaid(save,won));state.folkAt=0;if(state.mode==='raid')saveSortie();else store()}
function updateCampRaid(dt){
 const p=state.p,d=Math.hypot(p.x-raids.place.x,p.z-raids.place.z),home=state.mode==='base',s=state.holdout;
 if(!s){
  const ev=raids.tickRaids(save,dt,{home,near:d<raids.NEAR,busy:!!(save.world.attack||state.siege)||!home&&!pace.room(state.pace)});if(!ev)return;
  if(ev==='spotted'){save.camp.raid.until+=tipOff();const t=save.levels.mangrullo>0;radio.say(state.radio??=radio.freshRadio(),tale.folk[0].name,raids.voices[t?'spotted':'blind'],{urgent:true});warn('VAN AL CAMPAMENTO · VOLVÉ A DEFENDERLO',5);cue();state.folkAt=0;return}
  if(ev==='away'){endCampRaid(Math.random()<raids.odds(save));return}
  if(home){if(p.seat)bench.rise(p);startRaid(true,true)}
  state.holdout={id:raids.ID,wave:0,waves:raids.waves(save),rest:bul.REST,away:0,left:0,calm:0};{prepare(raids.ID,{x:baseSys.CAMP.x,z:baseSys.CAMP.z-4},{walls:2,near:[4.5,6,7.5,9],far:[],wires:[bul.wire(0,[2.4,71],[0,-1]),bul.wire(0,[10,74.6],[1,0])]});state.wireSaid=false;state.works.got=false;state.prep=true;warn('SE LOS OYE EN EL SENDERO · PREPARATE',3.5)}return;
 }
 if(s.calm){s.calm=Math.max(0,s.calm-dt);if(!s.calm||d>40||!state.caches.some(c=>c.dropped&&baseSys.insideRefuge(c.x,c.z,-6))&&s.calm<raids.CALM-6){if(baseSys.insideRefuge(p.x,p.z,.6)){s.calm=.2;s.done=!p.deed&&!p.attack}else{gatherLeft();state.holdout=null;fort.mend(state.data.barriers,state.data.solids);for(const c of state.friends)if(c.settler)militia.arm(c,'')}}return}
 state.prep=!s.left&&s.wave<s.waves;
 if(state.cans&&state.cans.until<state.time){state.cans=null;state.folkAt=0}
 raids.hold(save);s.left=state.foes.filter(e=>e.siege===raids.ID&&e.health>0).length;
 s.away=d>115?s.away+dt:0;if(s.away>15){const won=Math.random()<raids.odds(save);state.foes=state.foes.filter(e=>e.siege!==raids.ID);state.holdout=null;endCampRaid(won);return}
 {const p0=state.foes.filter(e=>e.siege===raids.ID);if((s.jobAt=(s.jobAt||0)-dt)<=0){s.jobAt=.5;fort.assign(p0,state.data.barriers,s.wave)}const shut=fort.sealed(state.data.barriers);p0.forEach((e,i)=>{if(!e.job)raids.press(e,i,dt,shut&&!baseSys.insideRefuge(e.x,e.z))})}
 if(s.left)chaseLast(s,raids.place,()=>raids.arrivals(state.data.solids,s.wave,1,p)[0]);
 if(s.left){state.prep=false;const was=s.lone||0,out=state.friends.filter(c=>c.settler&&c.armed).length;
  if(militia.overrun(s,{left:s.left,standing:out,player:d},dt)){state.holdout=null;endCampRaid(false);return}
  if(!was&&s.lone)warn('EL CAMPAMENTO QUEDA SIN DEFENSA · VOLVÉ',4);return}
 if(s.wave<s.waves){if(!s.told&&s.wave>0&&state.works)state.works.got=false;breather(s);if(s.wave>0&&save.camp.people>0&&fort.patch(state.data.barriers,dt,state.data.solids))note('LOS VECINOS LEVANTARON LO QUE TIRARON',2.4);
  // They shut the gate at the last moment, with everybody inside.
  if(s.rest<3&&s.shut!==s.wave){const b=fort.gateOf(state.data.barriers);s.shut=s.wave;if(b?.level>0&&!b.closed&&!b.broken&&baseSys.insideRefuge(p.x,p.z)&&save.camp.people>0&&fort.gateClear(b,[p,...state.friends,...state.foes])&&moveGate(b,true))note('LOS VECINOS CERRARON LA TRANQUERA',3)}
  if((s.rest-=dt)<=0&&!raidWave(s))s.rest=2;return}
 state.prep=false;
 endCampRaid(true);s.calm=raids.CALM;
}
// ---- Neighbours with a trade ----
const spots={};
function folkPoint(id){const at=tale.whereIs(save,id);if(!at)return null;if(at==='campamento')return campSpot(id);return spots[at]??=folkSpot(state.data.solids,land.placeOf(at))}
function gatherFolk(){
 const p=state.p;for(const f of tale.folk){const here=state.friends.find(c=>c.folk===f.id),at=folkPoint(f.id),d=at?Math.hypot(at.x-p.x,at.z-p.z):Infinity;
  if(here&&!here.guest&&(d>100||Math.hypot(here.x-at.x,here.z-at.z)>4))state.friends=state.friends.filter(c=>c!==here);else if(!here&&d<85)state.friends.push(makeFolk(f.id,at,actor))}
{const near=Math.hypot(p.x-baseSys.CAMP.x,p.z-baseSys.CAMP.z)<85,want=near?Math.min(village.SEEN,save.camp.people):0;state.friends=state.friends.filter(c=>!c.settler||c.settler<=want);
  for(let i=0;i<want;i++){const spot=village.post(i,save.levels),c=state.friends.find(c=>c.settler===i+1);if(c)c.chore=spot.chore;else state.friends.push(makeSettler(i,spot,actor))}}
 state.targets=aims.assignments(save,state.mode==='raid'?state:{...state,camps:openCamps(land.epoch(save.world)).map(c=>({...c,cleared:save.world.camps[c.id]>save.world.clock})),foes:chiefs.map(c=>({chief:c.id,x:c.x,z:c.z,health:1,title:c.title}))},p,id=>{const at=folkPoint(id);return at&&[at.x,at.z]});state.targets=aims.settle(save,state.targets);state.folkMarks=tale.marked(save,outerLoot);
 if(state.mode==='raid')for(const c of tale.wanted(save))if(!state.caches.some(v=>v.id===c.id))state.caches.push(c);
}
state.folkStatus=id=>tale.status(save,id);
function favour(kind,n=1,quest=''){for(const f of tale.happen(save,kind,n,quest)){note(f.name.toUpperCase()+' · LISTO, VOLVÉ A VERLO'.replace('VERLO',f.slim?'VERLA':'VERLO'),3.5);sfx('loot')}}
// The guard posts, and the work of the three neighbours of the south.
const strikeRail=e=>{for(let i=0;i<4;i++)setTimeout(()=>{if(running&&e.health>0)sound.play('clash',settings.volume,e,state.p,{rate:.62})},i*230)};
function sackAt(id){
 const mine=l=>(l||[]).some(c=>c.errand===id),w=save.world,p=state.p,h=w.horse;if(mine(state.run?.cargo))return 'here';
 if(mine(h?.items))return state.horse&&Math.hypot(state.horse.x-p.x,state.horse.z-p.z)<9?'here':'away';
 for(const b of state.boats||[])if(mine(b.items))return p.boat===b||Math.hypot(b.x-p.x,b.z-p.z)<9?'here':'away';
 return mine(w.pack?.items)||(w.stash||[]).some(s=>mine(s.items))||mine(state.caches)?'away':'';
}
function updateWatch(p,dt){
 let survey=null;
 {const ev=over.tickOverwatch(state.overwatch??=over.freshOverwatch(),state.foes,p,state.data.solids,dt,!!state.holdout&&!state.holdout.calm);
  if(ev?.[0]==='seen'){warn('TE VIERON EN EL MANGRULLO · AGACHATE Y LA BARANDA TE CUBRE',3.5);if(ev[1])shout(ev[1],'¡Hay alguien en el mangrullo! ¡Tírenle!')}
  if(ev?.[0]==='lost')note('TE PERDIERON DE VISTA',2)}
 for(const [kind,at,n] of post.tickWatch(state.lookouts??={at:'',t:0},state.foes,p,dt,state.time,state.data.solids,state.holdout&&!state.holdout.calm?save.levels.mangrullo||0:0)){
  if(kind==='spots'){sfx('ui');note('DESDE EL MANGRULLO · '+n+(n>1?' MARCADOS':' MARCADO'),2)}
  if(kind==='sees')warn('EL VIGÍA TE VIO · VA A DAR LA ALARMA',2.4);
  if(kind==='alarm'){strikeRail(at);warn(n?'ALARMA EN LA ATALAYA · VIENEN PARA ACÁ':'ALARMA EN LA ATALAYA',3)}
  if(kind==='ready')note('QUEDATE QUIETO PARA OTEAR',2.2);
  if(kind==='survey'){survey=at.id;sfx('ui');note(n?'OTEASTE · '+n+(n>1?' MARCADOS':' MARCADO'):'OTEASTE · NADIE A LA VISTA',2.4);train('sigilo',4+2*Math.min(6,n))}
 }
 state.buoys=chore.buoys(save);
 for(const [kind,id,n] of chore.tick(save,state.errand??={},p,dt,{survey,has:sackAt})){
  const name=tale.folkOf(id).name.toUpperCase();
  if(kind==='slow')note('ESPINEL · FRENÁ LA CANOA AL LADO',2);
  if(kind==='line'){sfx('loot');note('ESPINEL '+n+' DE 3',2);state.folkAt=0}
  if(kind==='lost'){chore.lost(save,id);warn('SE PERDIÓ LA BOLSA · PEDILE OTRA A '+name,3.5);state.folkAt=0}
  if(kind==='done'){const job=save.errands[id].job;if(job.sack)for(const l of [state.run?.cargo,save.world.horse?.items,...(state.boats||[]).map(b=>b.items)]){const i=l?.findIndex(c=>c.errand===job.sack)??-1;if(i>=0)l.splice(i,1)}
   const got=chore.finish(save,id);if(save.follow==='e-'+id)save.follow='';sfx('loot');note(name+' · '+chore.trades[id].thanks+' · +'+got.xp+' XP · '+materials(got.pay).toUpperCase(),4);state.folkAt=0;saveSortie()}
 }
}
// A new task never takes the place of the one being followed.
function joined(id,bye=''){const first=aims.add(save,id,state.targets||[]);state.folkAt=0;return (first?'Te lo marqué en el mapa. ':'Te lo sumé al mapa, sin tocar lo que venías siguiendo. ')+bye}
function errandLine(id,line){
 const t=chore.trades[id],s=t&&chore.status(save,id);if(!t||s==='none')return;const pays='Recompensa: '+materials(t.pay)+' · '+(45+5*Math.min(9,save.errands[id].n))+' XP';
 if(s==='rest')return line(t.title,'Por ahora está. Volvé en un rato.','DESCANSA',false,()=>{});
 if(s==='empty')return line(t.title,'Cuando haya otro lugar libre, tengo a quién mandarle arroz.','TODAVÍA NO',false,()=>{});
 if(s==='active'){const g=chore.point(save,id,state.p),on=save.follow==='e-'+id;return line(t.title,g.label+' · '+pays,on?'MARCADO EN EL MAPA':'SEGUIR EN EL MAPA',!on,()=>{aims.pick(save,'e-'+id);state.folkAt=0;cue()})}
 const job=chore.next(save,id),sack=job.kind==='haul'?chore.sackOf(job):null,out=state.mode==='raid'&&state.run,fits=!sack||out&&inv.room(state.run,sack);
 line(t.title,t.ask+(sack?' Ocupa '+sack.size+' espacios.':'')+' '+pays,fits?'ACEPTAR':out?'SIN LUGAR':'AFUERA',!!fits,()=>{const j=chore.accept(save,id);if(!j)return;if(j.sack)inv.collect(state.run,chore.sackOf(j));state.folkSaid=joined('e-'+id,'Andá con cuidado.');cue();saveSortie()});
}
function updateFolk(dt,danger){
 if((state.folkAt=(state.folkAt||0)-dt)<=0){state.folkAt=1;refreshRumor();gatherAskers();gatherSaved();gatherFolk()}
 for(const c of state.friends)if(c.settler){if(state.mode==='base'&&c.hurt>0){militia.tickFighter(c,[],state.data.solids,dt,folkStrike);continue}if(state.mode==='base'&&c.armed)militia.arm(c,'');if(c.armed||c.hurt>0)continue;if(state.prep&&state.works?.id===raids.ID){const mates=state.friends.filter(m=>m.settler&&!m.armed&&!(m.hurt>0)),was=c.duty,r=bul.help(c,state.works.list,mates,state.data.solids,dt,builders());if(r){if(r==='done')workDone(c.duty||was);continue}}const spot=village.post(c.settler-1,save.levels);if(!danger&&walkBack(c,spot,state.data.solids,dt))continue;c.stand=spot.yaw;tickFolk(c,state.p,state.data.solids,dt,danger);if(c.near>.6&&c.near<1&&!(c.said>state.time)&&!state.p.seat){c.said=state.time+75;speak(c,village.words[state.campLine=((state.campLine??-1)+1)%village.words.length])}}
 for(const c of state.friends)if(c.asker||(c.saved||c.keeper&&!c.packing)&&!(c.hurt>0))tickFolk(c,state.p,state.data.solids,dt,danger);
 for(const c of state.friends)if(c.folk){
  if(c.guest){const host=state.p;if(!host.seat||host.seat.up||danger)c.guest.done=true;tickGuest(c,host,state.data.solids,dt)}
  else tickFolk(c,state.p,state.data.solids,dt,danger)}
}
// ---- People met on the road, and the favours of each place ----
state.afford=c=>inv.afford(save,c);state.askStatus=id=>id.includes('@')?'none':home.people[id]?save.world.saved[id]&&home.ready(save.world,id)?'offer':'none':asks.incoming(save,id).length?'ready':asks.status(save,id,state.afford);
// A panel to talk: what the other says, and one row per thing to do.
function talkPanel(title,render){
 state.folkOpen='';state.panel=render;menu('',true);$('panelTitle').textContent=title;$('baseTabs').hidden=true;$('raidReport').hidden=true;showPane('folkPane');$('overlay').classList.add('talking');refreshTalk();
}
function refreshTalk(){
 const box=$('folkPane'),q=state.panel?.();box.replaceChildren();if(!q)return;
 if(q.say)box.append(el('p','folkSays','“'+q.say+'”'));if(q.hint)box.append(el('p','invSub',q.hint));
 for(const r of q.rows){const row=el('div','inventoryRow'),info=el('div'),b=el('button','',r.label);info.append(el('strong','',r.name),el('small','',r.text));b.disabled=!r.ok;b.onclick=()=>{r.go();if(state.run)state.bag=inv.totals(state.run);store();if(running)return;padMenu.reset();refreshBase();refreshTalk()};row.append(info,b);box.append(row)}
 if(q.foot)box.append(el('p','invSub',q.foot));
}
const canTalk=()=>state.alert<3&&!state.siege?.left&&!state.holdout?.left;
const talkNear=p=>{const c=state.friends.filter(c=>(c.asker||(c.saved||c.keeper&&!c.packing)&&!(c.hurt>0)||c.prisoner&&!c.walking||c.met&&c.met===state.scene&&['open','doubt'].includes(c.met.stage)&&c.first)&&Math.hypot(c.x-p.x,c.z-p.z)<2.3&&Math.abs(c.y-p.y)<1.2).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];return c&&canTalk()?{type:'talk',who:c,name:c.asker||c.saved||c.keeper||c.prisoner||c.met.kind==='mercachifle'?c.title.toUpperCase():''}:null};
function talkTo(c){if(c.keeper){fairMenu(c);return}if(c.saved){savedMenu(c.saved);return}if(c.prisoner){rivalMenu();return}if(c.asker)askMenu(c.asker);else talkPanel('',()=>sceneView());if(!c.asker)$('panelTitle').textContent=way.view(save,state.scene,sceneCtx()).title}
// The favours.
const askerSpots={},savedSpots={},townPlans={};
// ---- Freed places coming back to life
// Whoever has a post of his own chooses first; the plan is made around them.
function townPlan(v){
 if(townPlans[v.id])return townPlans[v.id];const f=spots[v.id]??=folkSpot(state.data.solids,v),own=[f&&[f.x,f.z],f?.stall,...[askerSpot(v.id),...home.ids.filter(k=>home.people[k].home===v.id).map(k=>savedSpot(k,v.id))].map(s=>s&&[s.x,s.z])].filter(Boolean);
 return townPlans[v.id]=town.plan(state.data,v,own);
}
function syncTowns(quiet=false){
 const w=save.world,p=state.p;let moved=false,any=false;
 for(const v of land.places){
  const q=w.places[v.id],want=q.free?q.level:0,now=state.data.towns?.[v.id]?.level||0;if(want===now)continue;
  // Nothing is put up on top of somebody.
  const list=townPlan(v),fresh=list.filter(o=>town.kinds[o.kind].level<=want&&town.kinds[o.kind].level>now),over=(c,m)=>fresh.some(o=>town.boxes(o).some(b=>Math.abs(b.x-c.x)<b.w/2+m&&Math.abs(b.z-c.z)<b.d/2+m));
  if(!quiet&&state.mode==='raid'&&(over(p,.6)||p.horse&&over(state.horse||p,1.4)))continue;any=true;moved=town.apply(state.data,v,want,list)||moved;
  for(const c of state.friends)if(over(c,.4)){const at=quest.freeSpots(state.data.solids,c.x,c.z,1,[1.6,2.4,3.4])[0];if(at)[c.x,c.z]=at}
 }
 if(!any&&state.townFires)return;state.seatsOf=null;
 state.townFires=land.places.flatMap(v=>town.built(state.data,v.id).filter(q=>q.kind==='fogon').map(q=>({id:'t:'+v.id,x:q.x,z:q.z,occupied:false,cleared:false,burning:false})));
 state.townLamps=[...pub.lamps,...land.places.flatMap(v=>town.lamps(state.data,v.id))];if(moved&&!quiet)renderer.recity?.(state.data);
}
// By day the stalls open; when the light goes, people sit around the fire.
function updateTown(dt,tense){
 const p=state.p,clock=save.world.clock,out=c=>{if(c.seat)bench.clear(c);c.guest=null;c.strum='';c.act='';c.restAt=state.time+20};updatePub(dt,tense);updateKids(dt,tense);
 for(const c of state.friends)if(c.guest?.host){
  if(tense||c.armed||c.hurt>0||c.crew||c.leaving){out(c);continue}
  if(!town.evening(clock)||sky.rain>.55){c.guest.done=true;c.strum=''}tickGuest(c,c.guest.host,state.data.solids,dt);if(!c.guest)out(c);
 }
 for(const c of state.friends)if(c.keeper&&c.packing)walkOff(c,p,state.data.solids,dt);
 if((state.townAt=(state.townAt||0)-dt)>0)return;state.townAt=1;const v=land.places.find(v=>Math.hypot(v.x-p.x,v.z-p.z)<85),far=(o,r)=>Math.hypot(o.x-p.x,o.z-p.z)>r;
 state.friends=state.friends.filter(c=>!c.keeper||c.pub||c.livesIn===v?.id&&save.world.places[v.id].free&&!(c.packing&&far(c,40)));
 if(!v||!save.world.places[v.id].free){state.townSeen='';return}const list=town.built(state.data,v.id),first=state.townSeen!==v.id;state.townSeen=v.id;
 for(const q of list)if(town.stalls[q.kind]){
  const id=q.kind+'@'+v.id,c=state.friends.find(c=>c.keeper===id);
  if(c){if(!town.open(clock)&&!tense)c.packing=true;continue}
  const s=town.keeper(q),d=Math.hypot(s.x-p.x,s.z-p.z);if(!town.open(clock)||tense||!first&&d<14&&facing(p,s))continue;
  const i=v.id.length+(q.kind==='huerta'?1:4);state.friends.push(Object.assign(makeTraveller(null,{...s,title:town.stalls[q.kind].name,slim:q.kind==='huerta'},actor,i),{keeper:id,villager:'folk',livesIn:v.id,trade:town.stalls[q.kind].trade}));
 }
 const f=list.find(q=>q.kind==='fogon');if(!f||tense||!town.evening(clock)||sky.rain>.55||!state.townFires.find(o=>o.id==='t:'+v.id)?.burning)return;
 const at=town.seats(f),taken=[p,...state.friends.filter(c=>c.seat)],free=at.filter(s=>!state.friends.some(c=>c.guest?.spot===s||c.guest&&Math.hypot(c.guest.spot.x-s.x,c.guest.spot.z-s.z)<.4)&&!taken.some(c=>Math.hypot(c.x-s.x,c.z-s.z)<.55)),sat=state.friends.filter(c=>c.guest?.host&&c.villager===v.id);
 // One place is always left for whoever arrives.
 if(sat.length<5&&free.length>1){const c=state.friends.filter(c=>c.villager===v.id&&!c.guest&&!c.armed&&!(c.hurt>0)&&!c.crew&&!c.leaving&&!((c.restAt||0)>state.time)).sort((a,b)=>Math.hypot(a.x-f.x,a.z-f.z)-Math.hypot(b.x-f.x,b.z-f.z))[0];if(c){const s=free.sort((a,b)=>Math.hypot(a.x-c.x,a.z-c.z)-Math.hypot(b.x-c.x,b.z-c.z))[0];c.goal=null;invite(c,s,0);c.guest.host={x:f.x,z:f.z}}}
 // From the third level on, one of them brings the guitar.
 if(save.world.places[v.id].level>=3&&!sat.some(c=>c.strum)){const c=sat.find(c=>c.seat?.k>=1&&!c.slim)||sat.find(c=>c.seat?.k>=1);if(c)c.strum='rest'}
 const near=sat.filter(c=>c.seat?.k>=1&&!far(c,8));if(near.length&&!(state.bark?.life>0)&&(state.fireTalk||0)<state.time&&(state.alert||0)<1){state.fireTalk=state.time+34;speak(near[Math.floor(state.time)%near.length],town.talk[state.fireLine=((state.fireLine??-1)+1)%town.talk.length])}
}
// The pulpería: whoever serves, whoever sits, and the one with the guitar.
function updatePub(dt,tense){
 const p=state.p,clock=save.world.clock,d=Math.hypot(pub.X-p.x,pub.Z-p.z),mine=state.friends.filter(c=>c.pub);
 if(d>90||!pub.open(clock)&&d>30){state.pubSeen=false;if(mine.length)state.friends=state.friends.filter(c=>!c.pub);return}
 for(const c of mine)if(c.at){if(tense){if(c.seat)bench.clear(c);c.crouched=true;tickActor(c,dt,state.data.solids,{x:0,z:0});continue}c.crouched=false;if(!c.seat){bench.sit(c,c.at);c.seat.k=1}bench.tickSeat(c,dt)}
 if((state.pubAt=(state.pubAt||0)-dt)>0)return;state.pubAt=1;
 // They come and go while nobody is there to see it.
 {const want=new Set(pub.guests(clock)),free=o=>d>34||!state.pubSeen||Math.hypot(o.x-p.x,o.z-p.z)>4&&!facing(p,o);state.friends=state.friends.filter(c=>!c.pub||(c.at?want.has(c.pub-1):pub.open(clock))||!free(c));
  if(pub.open(clock)&&free(pub.keeper)&&!state.friends.some(c=>c.pub&&c.keeper))state.friends.push(Object.assign(makeTraveller(null,{...pub.keeper},actor,1),{pub:9,keeper:pub.ID+'@'+pub.ID,villager:'folk',livesIn:pub.ID,trade:pub.keeper.trade}));
  for(const i of want)if(free(pub.seats[i])&&!state.friends.some(c=>c.pub===i+1)){const s=pub.seats[i],c=Object.assign(makeTraveller(null,{...s,title:i%2?'Parroquiana':'Parroquiano',slim:i%2===1},actor,[2,0,3,1][i]),{pub:i+1,at:s,villager:'folk',strum:s.strum?'rest':''});bench.sit(c,s);c.seat.k=1;state.friends.push(c)}}
 state.pubSeen=d<60;
 const sat=mine.filter(c=>c.at&&c.seat);if(!tense&&sat.length&&d<6&&!(state.bark?.life>0)&&(state.pubTalk||0)<state.time){state.pubTalk=state.time+30;speak(sat[Math.floor(state.time)%sat.length],pub.talk[state.pubLine=((state.pubLine??-1)+1)%pub.talk.length])}
}
// Children, only where the place is free and only while it is quiet.
const yards={};
function updateKids(dt,tense){
 const p=state.p,w=save.world;let g=state.play;
 const v=g?land.placeOf(g.id):land.places.find(v=>Math.hypot(v.x-p.x,v.z-p.z)<85),far=o=>Math.hypot(o.x-p.x,o.z-p.z),scare=q=>tense||w.attack?.id===q.id||state.foes.some(e=>e.health>0&&Math.hypot(e.x-q.x,e.z-q.z)<42);
 if(g){
  if(far(v)>100||!w.places[v.id].free){state.kids=[];state.play=null;return}
  const said=kids.tick(g,state.kids,p,state.data.solids,dt,scare(v)||!kids.hours(w.clock)||sky.rain>.4);g.t=g.home?(g.t||0)+dt:0;
  state.kids=state.kids.filter(c=>!c.inside&&!(g.home&&(far(c)>60||g.t>14&&!facing(p,c)||g.t>25)));if(!state.kids.length){state.play=null;state.kidsAt=state.time+kids.CALM;return}
  g.laugh=said==='tag'||g.laugh&&!g.home;const c=!g.home&&state.kids.find(c=>far(c)<3.2);
  if(c&&!(state.bark?.life>0)&&(state.kidTalk||0)<state.time){state.kidTalk=state.time+22;speak(c,kids.words[state.kidLine=((state.kidLine??-1)+1)%kids.words.length])}
  return;
 }
 if((state.kidsTick=(state.kidsTick||0)-dt)>0)return;state.kidsTick=1;
 const n=v?kids.count(w.places[v.id].level):0;if(!n||!w.places[v.id].free||(state.kidsAt||0)>state.time||!kids.hours(w.clock)||sky.rain>.4||scare(v))return;
 const key=v.id+w.places[v.id].level,at=yards[key]??=kids.ground(state.data,v,[...town.built(state.data,v.id).map(q=>[q.x,q.z,5]),...state.friends.filter(c=>c.folk||c.asker||c.saved).map(c=>[c.x,c.z,3])])||'none';if(at==='none')return;
 // In sight of the player they come out of the house; otherwise they are already there.
 const seen=Math.hypot(at.x-p.x,at.z-p.z)<26,from=seen?at.home:[at.x,at.z];if(seen&&Math.hypot(from[0]-p.x,from[1]-p.z)<5)return;
 state.play=Object.assign(kids.game(at),{id:v.id,rest:seen?1:0});if(seen)state.play.left=kids.REST;
 state.kids=quest.freeSpots(state.data.solids,...from,n,[.4,1,1.7,2.4]).map(([x,z],i)=>Object.assign(makeTraveller(null,{x,z,yaw:i*2,title:''},actor,i,kids.looks[(i+v.id.length)%kids.looks.length]),{kid:true,num:i}));
}
const fairWords={food:()=>'un plato caliente que te deja entero',fish:n=>n+' pescados crudos',meat:n=>n+' cortes de carne',hides:n=>n+' cueros',meds:n=>n+(n>1?' vendas':' venda'),ammo:n=>n+' balas',grenades:n=>n+(n>1?' granadas':' granada')};
function fairMenu(c){
 const [kind,id]=c.keeper.split('@'),s=town.stalls[kind]||pub.stall,p=state.p,w=save.world,list=o=>Object.entries(o).map(([k,n])=>fairWords[k]?fairWords[k](n):materials({[k]:n})).join(' y '),mats=o=>Object.fromEntries(Object.entries(o).filter(([k])=>!fairWords[k]));let said=s.say[(state.fairLine=((state.fairLine??-1)+1))%s.say.length];
 const can=d=>Object.entries(d.give).every(([k,n])=>k==='fish'||k==='meat'?asks.count(save,k)>=n:k==='hides'?save.leather.hides>=n:inv.afford(save,{[k]:n})),fits=d=>d.get.food?p.health<p.maxHP-1:d.get.ammo?arms.carryOf(p)-(p.reserve||0)>=12:d.get.grenades?state.grenades<nade.CARRY:true;
 talkPanel(s.name.toUpperCase()+' · '+(land.placeOf(id)?.name||pub.keeper.title.toUpperCase()),()=>({say:said,rows:[...s.deals.map(d=>{const n=town.left(w,id,d.id),ok=n>0&&can(d)&&fits(d);return {name:d.name,text:'Das '+list(d.give)+' · recibís '+list(d.get)+(n>0?' · '+(n>1?'quedan '+n:'queda uno')+' por hoy':''),label:n<1?'MAÑANA':!fits(d)?d.get.food?'ESTÁS ENTERO':'NO TE ENTRA MÁS':can(d)?'CAMBIAR':'NO TE ALCANZA',ok,go:()=>{
  for(const [k,v] of Object.entries(d.give))if(k==='fish'||k==='meat')asks.take(save,k,v);else if(k==='hides')save.leather.hides-=v;inv.spend(save,mats(d.give));
  for(const [k,v] of Object.entries(d.get))if(k==='food'){p.health=p.maxHP;p.energy=p.maxEnergy||100}else if(k==='meds')state.meds+=v;else if(k==='ammo')arms.stow(p,v);else if(k==='grenades')state.grenades=Math.min(nade.CARRY,state.grenades+v);else save.stock[k]+=v;
  town.used(w,id,d.id);said=d.get.food?'Despacio, que quema.':'Hecho. Que te sirva.';sfx('loot');refreshInventory();saveSortie()}}}),...(kind===pub.ID?[{name:'¿Qué se comenta?',text:'Por acá pasan todos.',label:'PREGUNTAR',ok:true,go:()=>{const t=gossip.tell(w,c.title,rumorCtx());said=t?t.say:w.rumor.active?'Lo último ya lo sabés. Andá a ver, y después me contás.':'Hoy está todo quieto. Pasá más tarde.';if(t){joined('rumor');sfx('loot');store()}}}]:[]),{name:'Seguir camino',text:'',label:'SALIR',ok:true,go:()=>play()}],foot:fundsText()}));
}
// Where one of the freed stands: off the paths and seats, away from the rest.
function savedSpot(id,place){
 const key=id+'@'+place;if(savedSpots[key])return savedSpots[key];const at=asks.where(place);
 if(place===home.CAMP)return savedSpots[key]=campClearing(at,[askerSpot(place),...home.ids.map(o=>savedSpots[o+'@'+place])].filter(Boolean).map(s=>[s.x,s.z]));
 const solids=state.data.solids,f=folkSpot(solids,at),a=askerSpot(place),v=quest.freeSpots(solids,at.x,at.z,16,[4.4,5.4,6.6,7.8]).find(([x,z])=>(!f||Math.hypot(f.x-x,f.z-z)>3&&Math.hypot(f.stall[0]-x,f.stall[1]-z)>2.2)&&(!a||Math.hypot(a.x-x,a.z-z)>2.6)&&lineClear(solids,at.x+(x-at.x)*.25,1.4,at.z+(z-at.z)*.25,x,1.4,z));
 return savedSpots[key]=v?{x:v[0],z:v[1],yaw:Math.atan2(at.x-v[0],v[1]-at.z)}:null;
}
function gatherSaved(){
 const w=save.world,p=state.p,far=(o,r)=>Math.hypot(o.x-p.x,o.z-p.z)>r;
 // He comes and goes while nobody is looking, and the radio tells.
 const d=state.mode==='raid'&&pace.room(state.pace)&&(state.alert||0)<1&&!w.attack&&!state.siege?.left&&!state.holdout?.left&&home.due(w);
 if(d&&far(asks.where(d.to),45)&&!state.friends.some(c=>c.saved===d.id&&!far(c,45))){const from=home.settle(w,d);radio.say(state.radio??=radio.freshRadio(),tale.folk[0].name,home.news(d.id,from,d.to,asks.where(d.to).name));pace.tell(state.pace);store()}
 state.friends=state.friends.filter(c=>!c.saved||!far(c,100)&&(home.where(w,c.saved)===c.livesIn||!far(c,30)));
 for(const id of home.ids){const place=home.where(w,id);if(!place||far(asks.where(place),85)||state.friends.some(c=>c.saved===id))continue;const s=savedSpot(id,place);if(s)state.friends.push(makeSaved(id,home.people[id],s,place,actor))}
 for(const c of state.friends)if(c.saved&&!w.saved[c.saved].met&&!c.called&&!far(c,7)&&!p.seat&&(state.alert||0)<2&&!(state.bark?.life>0)){c.called=true;speak(c,home.people[c.saved].call);break}
}
function savedMenu(id){
 const w=save.world,s=w.saved[id],who=home.people[id];let said=home.greet(w,id);const first=!s.met;s.met=true;if(first){save.xp=(save.xp||0)+40;note('+40 XP',1.6)}
 talkPanel(who.name.toUpperCase()+' · '+who.trade.toUpperCase(),()=>{
  const ok=home.ready(w,id),rows=[{name:who.give,text:ok?home.list(home.share(w,id)):'Ya te dio lo que tenía. Pasá más tarde.',label:ok?'RECIBIR':'MÁS TARDE',ok,go:()=>{
   const g=home.take(w,id);if(!g)return;for(const [k,n] of Object.entries(g)){if(k==='fish')save.larder.raw.mojarra=Math.min(99,(save.larder.raw.mojarra||0)+n);else if(k==='meds')state.meds+=n;else save.stock[k]+=n}
   said='Tomá, lo guardé para vos.';sfx('loot');state.folkAt=0;refreshInventory();saveSortie()}}];
  rows.push({name:'¿Sabés algo?',text:'Lo que oyó por ahí.',label:'PREGUNTAR',ok:!state.askedSaved?.[id]||state.askedSaved[id]<w.clock,go:()=>{
   (state.askedSaved??={})[id]=w.clock+120;const t=gossip.ready(w)?gossip.reveal(w,who.name,who.knows,rumorCtx()):null;
   said=t?t.say:w.rumor.active?'Primero fijate en lo que ya te contaron. Después hablamos.':'Ahora no sé nada nuevo. Si me entero, te cuento.';if(t){joined('rumor');sfx('loot');store()}}});
  rows.push({name:'Seguir camino',text:'',label:'SALIR',ok:true,go:()=>play()});
  return {say:said,rows,foot:w.saved[id].at===who.home?'Volvió a su casa.':'Espera en el campamento hasta que '+home.TITLE(land.placeOf(who.home).name)+' esté libre.'};
 });
}
function askerSpot(id){
 if(askerSpots[id])return askerSpots[id];const solids=state.data.solids,at=asks.where(id),face=(x,z)=>({x,z,yaw:Math.atan2(at.x-x,z-at.z)});
 if(id!==asks.CAMPO){const f=folkSpot(solids,at),v=quest.freeSpots(solids,at.x,at.z,12,[3.4,4.4,5.4,6.6]).find(([x,z])=>(!f||Math.hypot(f.x-x,f.z-z)>3.4&&Math.hypot(f.stall[0]-x,f.stall[1]-z)>2.2)&&lineClear(solids,at.x+(x-at.x)*.25,1.4,at.z+(z-at.z)*.25,x,1.4,z));return askerSpots[id]=v?face(...v):null}
 return askerSpots[id]=campClearing(at,[]);
}
function campClearing(at,extra){
 const solids=state.data.solids,taken=[...extra,...tale.folk.map(f=>tale.campBed(f.id)),...Array.from({length:village.SEEN},(_,i)=>{const s=village.post(i,{huerta:3});return [s.x,s.z]}),...baseSys.refugeStations.map(s=>[s.x,s.z])];
 const seats=bench.seats(solids,state.data.decor);
 for(const room of [2.7,1.5])for(const r of [3.2,4,5,6,7,8])for(let i=0;i<16;i++){const x=at.x+1.4+Math.cos(i*.393)*r,z=at.z+1.6+Math.sin(i*.393)*r;if(baseSys.insideRefuge(x,z,1.6)&&!blocked(solids,x,z,.1,.6)&&taken.every(([a,b],i)=>Math.hypot(a-x,b-z)>(i<extra.length?2.9:1.7))&&seats.every(s=>Math.hypot(s.x-x,s.z-z)>room))return {x,z,yaw:Math.atan2(at.x+1.4-x,z-at.z-1.6)}}
 return null;
}
function gatherAskers(){
 const p=state.p;for(const id of asks.drop(save)){if(save.follow==='p-'+id)save.follow='';note(asks.askerOf(id).name.toUpperCase()+' · YA NO SE PUEDE CUMPLIR LO QUE TE PIDIÓ',3)}
 state.friends=state.friends.filter(c=>!c.asker||asks.ours(save,c.asker)&&Math.hypot(c.x-p.x,c.z-p.z)<100);
 for(const id of asks.all){const at=asks.where(id);if(!asks.ours(save,id)||Math.hypot(at.x-p.x,at.z-p.z)>85||state.friends.some(c=>c.asker===id))continue;const s=askerSpot(id);if(s)state.friends.push(makeAsker(id,asks.askerOf(id),s,actor))}
}
function askMenu(id){
 const who=asks.askerOf(id);let said='';
 const pays=(j,at)=>'Recompensa: '+materials(asks.kinds[j.kind].pay(j.n))+' · '+asks.xpOf(save,at)+' XP';
 const hand=at=>{const got=asks.finish(save,at,c=>inv.spend(save,c));if(!got)return;if(save.follow==='p-'+at)save.follow='';said=got.thanks+(got.guard?' Y nos estamos organizando: si vienen, no nos agarran dormidos.':'');sfx('loot');state.folkAt=0;state.told='+'+got.xp+' XP · '+materials(got.pay);refreshInventory();saveSortie()};
 talkPanel(who.name.toUpperCase()+' · '+who.trade.toUpperCase(),()=>{
  const s=asks.status(save,id,state.afford),v=save.asks[id],rows=[],bye={name:'Seguir camino',text:'',label:'SALIR',ok:true,go:()=>play()};let say=said;
  for(const o of asks.incoming(save,id))rows.push({name:asks.kinds[save.asks[o].job.kind].title+' de '+asks.askerOf(o).name,text:pays(save.asks[o].job,o),label:'ENTREGAR',ok:true,go:()=>hand(o)});
  if(s==='offer'){const j=asks.next(save,id);say||=asks.words(save,id,j);rows.push({name:asks.kinds[j.kind].title,text:[asks.need(j)?'Hacen falta '+asks.need(j)+'.':'',pays(j,id)].filter(Boolean).join(' '),label:'ACEPTAR',ok:true,go:()=>{asks.accept(save,id);said=joined('p-'+id,j.kind==='fish'?'En la orilla quedaron cañas puestas.':'No hay apuro.');cue();saveSortie()}})}
  if(s==='active'||s==='ready'){const j=v.job,on=save.follow==='p-'+id,give=s==='ready';say||=give?'¿Es para acá todo eso?':j.to?'¿Ya se lo pudiste llevar?':'Cuando puedas. Acá estamos.';rows.push({name:asks.kinds[j.kind].title,text:(j.to?'Para '+asks.askerOf(j.to).name+', en '+asks.nice(asks.where(j.to).name)+'.':'Hacen falta '+asks.need(j)+(['fish','meat','fry'].includes(j.kind)?' · tenés '+asks.count(save,j.kind):'')+'.')+' '+pays(j,id),label:give?'ENTREGAR':on?'MARCADO EN EL MAPA':'SEGUIR EN EL MAPA',ok:give||!on,go:()=>{if(give)hand(id);else{aims.pick(save,'p-'+id);state.folkAt=0;cue()}}})}
  if(s==='rest')say||='Por ahora nos arreglamos. Pasá más tarde.';if(s==='full')say||='Ya tenés bastante con lo que te pidieron otros. Después hablamos.';
  rows.push(bye);const foot=[state.told,v.n?'Le hiciste '+v.n+(v.n>1?' favores':' favor'):''].filter(Boolean).join(' · ');state.told='';return {say,rows,foot};
 });
}
// The road.
const sceneCtx=()=>({meds:state.meds,afford:state.afford,fish:asks.count(save,'fish'),dato:!!tale.nearestTaken(save.world,state.p)});
function sceneView(){
 const q=state.scene;if(!q)return null;const v=way.view(save,q,sceneCtx());
 return {say:v.say,hint:v.hint,rows:v.rows.map(r=>({...r,go:()=>decide(r.id)}))};
}
function decide(id){
 const q=state.scene,p=state.p,who=state.friends.find(c=>c.met===q&&c.first);if(!q||!who)return;let stay=false,line='';pace.tell(state.pace);
 if(q.kind==='rendido'&&id==='curar')foe.hear(save,'soldado');
 for(const [what,v] of way.choose(save,q,id)){
  if(what==='stay')stay=true;if(what==='say')line=v;if(what==='pay')inv.spend(save,v);if(what==='xp')gainRoad(v);if(what==='meds')state.meds=Math.max(0,state.meds+v);if(what==='ammo')arms.stow(p,v);if(what==='fish')asks.take(save,'fish',v);
  if(what==='dato'){const z=tale.nearestTaken(save.world,p);if(z){save.help.marks=z.id;save.help.marksUntil=save.world.clock+900;state.folkAt=0;note('MARCADO EN EL MAPA · LO QUE GUARDAN EN '+z.name,4)}}
  if(what==='join'){const r=village.join(save);note(r==='in'?'SE VIENE A VIVIR AL CAMPAMENTO':r==='wait'?'QUIERE VENIR AL CAMPAMENTO · HACÉ RANCHOS':'EN EL CAMPAMENTO NO ENTRA NADIE MÁS · SE VA CON UNOS PARIENTES',3.5)}
  if(what==='spring')spring(q,v);
 }
 sfx(stay?'loot':'ui');saveSortie();if(stay)return;
 if(q.stage==='guard')note('CUIDÁ EL CARRO MIENTRAS LO ARREGLAN',3);if(q.stage==='still')note('QUEDATE QUIETO A SU LADO',2.4);
 if(q.stage==='walk'){who.stand=who.yaw;aims.add(save,'scene',state.targets||[]);state.folkAt=0}
 if(q.stage==='leave'&&who.rest){who.rest='';who.rising=.7}
 play();if(line)speak(who,line);
}
function gainRoad(n){save.xp=(save.xp||0)+n;note('+'+n+' XP',1.6)}
// They were waiting behind the bushes. Whoever suspected gets a moment more.
function spring(q,aware){
 const p=state.p;q.sprung=true;for(const e of state.foes)if(e.lurk===q){e.lurk=null;Object.assign(e.ai,{memory:9,last:[p.x,p.z],lastY:p.y,heardOnly:false,engaged:true,react:aware?1.3:.35});if(aware){e.stun=Math.max(e.stun||0,.9);e.tagged=45}}
 warn(aware?'ERA UNA TRAMPA · LOS AGARRASTE MAL PARADOS':'ERA UNA TRAMPA · CUBRITE',3);cue();
}
function openScene(){
 const p=state.p,solids=state.data.solids,at=way.spot(solids,p,state.foes,(x,z)=>paths.walkClear(solids,p.x,p.z,x,z)||route(solids,p.x,p.z,x,z,30000).length>0,Math.random,state.data.items);if(!at)return false;
 const home=[{x:baseSys.refugeGate.x,z:baseSys.refugeGate.z,label:'tu campamento'},...land.freed(save.world).map(v=>({x:v.x,z:v.z,label:asks.nice(v.name)}))].map(h=>({...h,far:Math.round(Math.hypot(h.x-at[0],h.z-at[1]))})).filter(h=>h.far>70&&h.far<420&&route(solids,at[0],at[1],h.x,h.z,60000).length>0).sort((a,b)=>a.far-b.far)[0]||null;
 const kind=way.next(save,home),yaw=Math.atan2(p.x-at[0],at[1]-p.z),q=state.scene=way.open(save,kind,at,yaw,home);
 q.people.forEach((v,i)=>{const look=v.uniform?{...enemyLook({id:'rendido'+q.n,outfit:'regular',role:'patrol'}),vest:'sin',kit:'sin',head:'pelo',face:'sin'}:null,e=makeTraveller(q,v,actor,q.n+i,look);e.first=!i;state.friends.push(e)});
 if(q.box){const c=Math.abs(Math.cos(yaw)),s=Math.abs(Math.sin(yaw));q.solid={x:q.x,y:.7,z:q.z,w:1.5*c+2.5*s,h:1.4,d:1.5*s+2.5*c,m:'wood',ry:0,solid:true,hidden:true};placeSolid(solids,q.solid);paths.retouch(solids,[q.solid])}
 if(q.trap){const spots=quest.freeSpots(solids,q.x,q.z,45,[8,10,12,14,16]).filter(([x,z])=>Math.hypot(x-p.x,z-p.z)>Math.hypot(q.x-p.x,q.z-p.z)-3).map(v=>({v,seen:lineClear(solids,q.x,1.6,q.z,v[0],.9,v[1])?1:0,d:Math.hypot(v[0]-q.x,v[1]-q.z)})).sort((a,b)=>a.seen-b.seen||(a.seen?b.d-a.d:a.d-b.d)),picks=[];/* behind something when there is something */for(const o of spots)if(picks.length<3&&picks.every(v=>Math.hypot(v[0]-o.v[0],v[1]-o.v[1])>3.5))picks.push(o.v);for(const e of missionWorld.squad(picks,['patrol','scout','patrol'],undefined,0,'')){e.lurk=q;e.crouched=true;e.yaw=Math.atan2(q.x-e.x,e.z-q.z);e.ai.home=[e.x,e.z];e.hold=e.health}}
 return true;
}
function closeScene(){
 const q=state.scene;if(!q)return;state.scene=null;if(q.solid){liftSolid(state.data.solids,q.solid);paths.retouch(state.data.solids,[q.solid])}state.friends=state.friends.filter(c=>c.met!==q);state.foes=state.foes.filter(e=>e.lurk!==q);if(save.follow==='scene')save.follow='';
}
function updateScene(dt){
 const p=state.p,q=state.scene,calm=pace.room(state.pace)&&(state.alert||0)<1&&!save.world.attack&&!state.siege&&!state.holdout&&!save.camp.raid.until;
 if((state.debtAt=(state.debtAt??30)-dt)<=0){state.debtAt=5;if(calm){const d=way.due(save);if(d)repay(d)}}
 if(!q){if((state.sceneAt=(state.sceneAt||0)-dt)<=0){state.sceneAt=3;if(way.ready(save,calm)&&!p.boat&&!state.here&&!sheltered(p.x,p.z)&&!openScene())state.sceneAt=8}return}
 const people=state.friends.filter(c=>c.met===q),who=people.find(c=>c.first),d=Math.hypot(q.x-p.x,q.z-p.z),danger=(state.alert||0)>2;if(!who){closeScene();return}
 if(!q.called&&d<way.NEAR&&(state.alert||0)<3&&lineClear(state.data.solids,p.x,p.y+1.5,p.z,who.x,who.y+1,who.z)){q.called=true;pace.tell(state.pace);if(q.kind!=='despedida')speak(who,way.call[q.kind])}
 if(q.trap&&!q.sprung&&state.foes.some(e=>e.lurk===q&&(e.health<e.hold||Math.hypot(e.x-p.x,e.z-p.z)<4.5))){spring(q,true);q.stage='leave'}
 const busy=way.tick(save,q,dt,{near:d,still:(p.speed||0)<.25&&!p.attack,foes:state.foes.filter(e=>e.guest===q&&e.health>0).length,at:q.home&&Math.hypot(who.x-q.home.x,who.z-q.home.z)<7});
 if(busy==='patrol'){const e=quest.squadEntry({squad:0},p,[],state.data.solids,1);if(e){for(const f of missionWorld.squad(e.spots.slice(0,2),['patrol','scout'],undefined,0,'')){f.guest=q;f.march=true;f.ai.home=[q.x,q.z];f.ai.rest=0;f.ai.memory=9;f.ai.last=[q.x,q.z]}warn('VIENE GENTE POR EL RUIDO · CUIDALOS',3);speak(people[1]||who,'¡Ahí vienen!')}}
 if(busy==='fixed'){gainRoad(60);speak(who,'¡Listo! Si algún día necesitás algo, buscanos.');sfx('loot')}
 if(busy==='abandoned')speak(who,'¡No nos dejes solos!');
 if(busy==='half')speak(who,'Le gustaba este lugar. Decía que acá el viento no molesta.');
 if(busy==='stayed'){gainRoad(30);speak(who,'Gracias. Nadie se queda.')}
 if(busy==='arrived'){gainRoad(55);sfx('loot');speak(who,'Llegamos. Decí la verdad: ¿vos sabías el camino?');state.folkAt=0}
 if(busy==='lost')note(who.title.toUpperCase()+' QUEDÓ ATRÁS',2.5);
 q.aim=q.stage==='walk'?{who:who.title,label:'Llevalo hasta '+q.home.label,x:q.home.x,z:q.home.z}:q.stage==='guard'?{who:who.title,label:'Cuidá el carro',x:q.x,z:q.z}:null;
 for(const c of people){
  if(q.stage==='walk')tickCaptive(c,p,state.data.solids,dt);
  else if(q.stage==='leave'&&!['carro','mercachifle'].includes(q.kind)&&!c.settled)walkOff(c,p,state.data.solids,dt,!!q.trap);
  else if(c.rest){c.vx=c.vz=0;c.speed=0;tickActor(c,dt,state.data.solids,{x:0,z:0});if(d<8&&!danger){const t=Math.atan2(p.x-c.x,c.z-p.z);c.yaw+=Math.atan2(Math.sin(t-c.yaw),Math.cos(t-c.yaw))*Math.min(1,dt*2)}}
  else tickFolk(c,q.kind==='carro'&&c.first&&q.stage!=='open'||q.kind==='despedida'&&q.stage!=='open'?{x:1e4,z:1e4}:p,state.data.solids,dt,danger);
 }
 const over=!['open','doubt','guard','still','walk'].includes(q.stage);if(over&&!q.shut){q.shut=true;way.close(save);state.folkAt=0}
 const gap=Math.hypot(who.x-p.x,who.z-p.z);if(over?d>72&&gap>45:q.stage!=='walk'&&d>way.GONE){if(!over){if(q.called)way.refuse(save,q);save.wayside.next=save.world.clock+(q.called?way.GAP:60)}closeScene()}
}
// What was done on the road comes back.
function repay(d){
 const say=way.news[d.kind];if(say)radio.say(state.radio??=radio.freshRadio(),tale.folk[0].name,say(d.who),{urgent:true});pace.tell(state.pace);
 if(d.kind==='familia'){const r=village.join(save);save.stock.supplies+=4;note(r==='in'?'UN VECINO MÁS EN EL CAMPAMENTO · +4 SUMINISTROS':r==='wait'?'ESPERAN TECHO EN EL CAMPAMENTO · HACÉ RANCHOS':'TE DEJARON 4 SUMINISTROS',4)}
 if(d.kind==='recuerdo'){save.stock.supplies+=5;save.stock.circuits+=3;note('UN PAQUETE EN EL CAMPAMENTO · +5 SUMINISTROS Y 3 CIRCUITOS',4)}
 if(d.kind==='viajero'){save.stock.metal+=4;save.stock.supplies+=4;note('TE MANDARON 4 DE METAL Y 4 SUMINISTROS',4)}
 store();
}
// The soldier who was let go keeps his word, once.
function tipOff(){if(!save.wayside.tip)return foe.favour(save);save.wayside.tip=false;radio.say(state.radio??=radio.freshRadio(),tale.folk[0].name,way.news.aviso(),{urgent:true});return 90}
// The neighbours who come along. Nobody joins on his own: he walks up and asks.
const myCrew=()=>state.friends.filter(c=>c.crew),nameUp=c=>(c.crew?.name||c.title.split(' ')[0]).toUpperCase();
function crewWho(c){return c.settler?{from:raids.ID,i:c.settler-1,slim:c.slim}:c.num>=0&&land.places.some(v=>v.id===c.villager)?{from:c.villager,i:c.num,slim:c.slim}:null}
const askable=c=>!c.crew&&!c.armed&&!(c.hurt>0)&&!c.seat&&!c.folk&&!c.asker&&!c.saved&&!c.pub&&!c.keeper&&!c.guest&&!c.met&&!c.prisoner&&!!crewWho(c);
const closest=(list,p,r)=>list.filter(c=>Math.hypot(c.x-p.x,c.z-p.z)<r&&Math.abs(c.y-p.y)<1.2).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];
const facing=(p,c)=>Math.cos(Math.atan2(c.x-p.x,p.z-c.z)-p.yaw)>.55;
function crewDown(p){if(!p.grounded||state.lift)return null;const c=closest(state.friends.filter(c=>(c.crew||c.preso)&&c.hurt>1&&!c.lifted&&!c.boat),p,gang.REACH);return c?{type:'crew',lift:c,name:'LEVANTAR A '+nameUp(c)}:null}
function crewNear(p){
 if(!p.grounded||p.drag||p.holding||state.alert>1||!canTalk())return null;const c=closest(state.friends.filter(c=>(gang.standing(c)&&!c.horse&&!c.boat||askable(c))&&facing(p,c)),p,gang.REACH);if(!c)return null;
 return {type:'crew',who:c,name:'HABLAR CON '+(c.crew?nameUp(c):gang.person(...Object.values(crewWho(c))).name.toUpperCase())};
}
function crewRide(p){const h=p.horse;if(state.alert>2||h.v>.6||myCrew().some(c=>c.horse))return null;const c=closest(myCrew().filter(c=>gang.standing(c)&&c.crew.order==='seguir'),p,3.6);return c?{type:'crew',ride:c,name:'QUE SUBA '+nameUp(c)}:null}
function bring(c){
 const w=crewWho(c),m=w&&gang.ask(save,w,c.look);if(!m)return null;const level=save.world.places[w.from]?.level||1;gang.join(c,m,level);state.crewOut=state.time+1;return c;
}
function crewMenu(c){
 const p=state.p;let all=false,said='';
 if(!c.crew){
  const w=crewWho(c),who=gang.person(w.from,w.i,w.slim),others=state.friends.filter(o=>o!==c&&askable(o)&&Math.hypot(o.x-p.x,o.z-p.z)<9&&!gang.refusal(save,crewWho(o).from,crewWho(o).i)),no=gang.refusal(save,w.from,w.i),n=Math.min(others.length,gang.room(save)-1);
  const go=list=>()=>{const came=list.map(c=>bring(c)).filter(Boolean);store();play();if(came.length){note(came.map(nameUp).join(', ')+(came.length>1?' VIENEN':' VIENE')+' CON VOS',3);speak(c,came.length>1?'Vamos con vos. Decinos qué hacer.':'Voy con vos. Decime qué hacer.')}};
  talkPanel(who.name,()=>({say:no||'¿Qué andás necesitando?',hint:'Tiene '+(who.gun==='shotgun'?'una ':'un ')+gang.guns[who.gun].name+'.',rows:[{name:'Pedirle ayuda',text:'Va con vos hasta que le digas que se vuelva.',label:'VENÍ CONMIGO',ok:!no,go:go([c])},...(!no&&n>0?[{name:'Pedirles ayuda a los '+(n+1),text:'También a quienes están al lado.',label:'VENGAN',ok:true,go:go([c,...others.slice(0,n)])}]:[])],foot:'Te acompañan '+save.crew.with.length+' de '+gang.MOST+'.'}));return;
 }
 talkPanel(c.crew.name,()=>{const many=myCrew().filter(gang.standing).length>1,list=()=>all?myCrew().filter(gang.standing):[c];return {say:said||'Decime.',hint:'Vida '+Math.ceil(c.health)+'/'+c.maxHP+' · '+gang.guns[c.gun].name+' · ahora: '+gang.orders[c.crew.order].name.toLowerCase(),
  rows:[...Object.entries(gang.orders).map(([k,o])=>({name:o.name,text:o.text,label:c.crew.order===k&&!all?'YA ESTÁ':'DECIRLE',ok:all||c.crew.order!==k,go:()=>{for(const e of list())gang.order(e,k);store();play();speak(c,o.said)}})),
   ...(many?[{name:all?'Se lo decís a todos':'Se lo decís sólo a '+c.crew.name,text:'Cambiá a quién le hablás.',label:all?'SÓLO A UNO':'A TODOS',ok:true,go:()=>{all=!all}}]:[]),
   {name:'Volvete a tu casa',text:all?'Se despiden todos.':'Se despide y se va caminando.',label:'GRACIAS',ok:true,go:()=>{for(const e of list())sendHome(e);store();play();speak(c,'Suerte. Si me necesitás, ya sabés dónde estoy.')}}]}});
}
function sendHome(e,tired=false){if(!e.crew)return;gang.leave(save,e.crew,tired);if(e.horse)gang.getOff(e,stud.beside(state.data.solids,state.horse||e));Object.assign(e,{leaving:true,crew:null,villager:'gone',armed:false,unarmed:true,weapon:'none',aiming:false,crouched:false,foe:null,attack:'',reload:0})}
function crewAction(c){
 const p=state.p;if(c.lift){state.lift={who:c.lift,t:0,x:p.x,z:p.z,hp:p.health};return false}
 if(c.ride){gang.pillion(c.ride,state.horse);speak(c.ride,'Dale, que me agarro.');return false}
 crewMenu(c.who);return true;
}
// Whoever is with him is always in the save; here he gets a body again.
function gatherCrew(){
 const p=state.p;state.friends=state.friends.filter(c=>c.crew||!(c.num>=0&&gang.has(save,c.villager,c.num)||c.settler&&gang.has(save,raids.ID,c.settler-1)));
 for(const m of save.crew.with){
  let c=state.friends.find(c=>c.crew===m);const far=c?Math.hypot(c.x-p.x,c.z-p.z):Infinity,lost=(far>55||c?.left&&far>18&&!p.boat&&!facing(p,c))&&m.order==='seguir'&&!(c?.hurt>0)&&!c?.horse&&!c?.boat&&(state.alert||0)<2;if(c&&!lost)continue;
  // Afloat there is no ground behind him: whoever has no body yet is aboard.
  if(p.boat){const i=gang.freeSeat(myCrew());if(c||p.boat.k<1||m.order!=='seguir'||i<0)continue;c=makeCaptive(actor(p.boat.x,p.boat.z),0);gang.join(c,m,save.world.places[m.from]?.level||1);state.friends.push(c);gang.climbIn(c,p.boat,i);continue}
  if(p.y>1.6||p.y<-.4)continue;
  // Out of the picture: behind him.
  const back=c?17:4,[x,z]=quest.freeSpots(state.data.solids,p.x-Math.sin(p.yaw)*back,p.z+Math.cos(p.yaw)*back,1,[.5,1.5,2.5,4])[0]||[];if(x===undefined)continue;
  if(c)Object.assign(c,{x,z,y:0,vx:0,vz:0,vy:0,left:false});else{c=makeCaptive(actor(x,z),0);gang.join(c,m,save.world.places[m.from]?.level||1);if(m.order!=='seguir')m.order='seguir';state.friends.push(c)}c.ai.path=[];
 }
}
function mateFire(c,foe,n){
 const y=c.y+1.38-lowerBy(c),a=[c.x,y,c.z],miss=n?0:.6+Math.random()*.7,s=Math.random()<.5?-1:1,b=[foe.x+Math.cos(c.yaw)*miss*s,foe.y+1.1-lowerBy(foe)+(n?0:.2),foe.z+Math.sin(c.yaw)*miss*s];
 state.shots.push({a,b,kind:0,life:.08,by:c,off:0});kick(c.rk??=freshRecoil(),c);c.recoil=.6;sound.gunshot(gunSound.voiceOf(c),settings.volume,c,state.p,{roof:roofed(state.data.items,c)});hearAt(state.foes,c.x,c.z,26);underFire(state.foes,a,b);
 if(!n)return;const before=hitSnapshot(foe);damage(foe,n,c);folkImpact(c,foe,before,b,false);if(foe.ai&&foe.health>0&&Math.random()<.35){foe.quarry=c;foe.quarryAt=1.5}
}
function updateCrew(dt){
 const p=state.p;if((state.crewAt=(state.crewAt||0)-dt)<=0){state.crewAt=1;if((save.crew.with.length||state.crewOut)&&!state.waking)gatherCrew()}
 const mine=myCrew(),hot=state.mode==='raid'&&!p.guise&&gang.fighting(state.fight??={left:0},{p,foes:state.foes,force:!!state.jail?.chase?.on||!!state.siege?.left||!!state.holdout?.left},dt),h=state.horse,b=p.boat;crewBoat(mine,dt,hot);
 mine.forEach((c,n)=>{
  if(c.horse){if(p.horse===h&&h?.mode==='ridden'&&c.health>0){gang.carry(c,h,dt);return}gang.getOff(c,stud.beside(state.data.solids,h||c));resetPose(c)}
  if(c.boat)return;let go=null;if(b&&c.crew.order==='seguir'&&gang.standing(c)){const at=gang.toBoat(c,b,state.data.solids,dt),i=gang.freeSeat(mine);if(at===true&&i>=0){gang.climbIn(c,b,i);sfx('step',c);if(!mine.some(o=>o!==c&&!o.boat&&gang.toBoat(o,b,state.data.solids,0)))note(mine.length>1?'YA SUBIERON TODOS':'YA SUBIÓ '+nameUp(c),2);return}if(Array.isArray(at)&&i>=0&&Math.abs(b.v)<1.6)go=at;else c.left=true}
  const said=gang.tickMate(c,{go,p,foes:state.foes,solids:state.data.solids,dt,hot,n,mates:mine,fire:mateFire});
  if(said==='fell'){warn('CAYÓ '+nameUp(c)+' · LEVANTALO',3.5);sfx('hit',c)}else if(said==='up')speak(c,'Gracias. Ya puedo seguir.');else if(said==='home'){speak(c,'No doy más. Me vuelvo a casa.');sendHome(c,true);store()}
 });
 for(const c of state.friends)if(c.leaving)walkOff(c,p,state.data.solids,dt);
 state.friends=state.friends.filter(c=>!(c.leaving&&Math.hypot(c.x-p.x,c.z-p.z)>40));
 const l=state.lift;if(l){const far=Math.hypot(l.who.x-p.x,l.who.z-p.z)>gang.REACH+.5;if(far||!(l.who.hurt>1)||p.health<l.hp||p.attack){if(p.health<l.hp)note('TE CORTARON',1.2);state.lift=null}else if((l.t+=dt)>=gang.LIFT){gang.lift(l.who);state.lift=null;sfx('loot')}}
}
// Those aboard ride along; when he steps out they follow, one after the other.
function crewBoat(mine,dt,hot){
 const p=state.p,b=p.boat;mine.forEach((c,n)=>{
  if(!c.boat)return;const hull=Object.getPrototypeOf(c.boat),here=b===hull;c.ashore=here?0:(c.ashore||0)+dt;
  if(here||c.ashore<.35+.45*n&&Math.hypot(p.x-hull.x,p.z-hull.z)<12){if(gang.sail(c,hull,dt,{foes:state.foes,solids:state.data.solids,hot,fire:mateFire})==='fell'){warn('HIRIERON A '+nameUp(c)+' · LLEVALO A LA ORILLA',4);sfx('hit',c)}return}
  const spot=boat.landing(state.data.solids,hull,[p,...mine.filter(o=>o!==c&&!o.boat)]);gang.climbOut(c,spot||{x:p.x,z:p.z,y:p.y});c.ai.path=[];resetPose(c);sfx('step',c)});
}
// He falls, and the one beside him runs over. Not every time.
function crewSaves(p){
 const c=gang.rescuer(save,myCrew(),p);if(!c)return false;gang.spend(save);p.health=1;getDown(p);p.ladder=null;host.letGo(p);deed.drop(p);p.drag=null;p.prone=false;p.cover=null;cancelGuard(p);Object.assign(p,{down:{age:0},vx:0,vz:0,attack:'',aiming:false,reload:0,inv:1,crouched:false});
 state.knock={t:0,by:c,up:false};warn('CAÍSTE · '+nameUp(c)+' VIENE A LEVANTARTE',3.5);speak(c,'¡Aguantá, que voy!');store();return true;
}
function tickKnock(p,dt){
 const k=state.knock,c=k.by;k.t+=dt;p.inv=.5;p.stun=Math.max(p.stun||0,.15);queue.clear();p.fireBuffer=0;
 if(!k.up){p.down.age=Math.min(1.1,p.down.age+dt);const d=Math.hypot(c.x-p.x,c.z-p.z);if(gang.standing(c)&&d>1.3){const [x,z]=steerTo(c,[p.x,p.z],state.data.solids,dt);c.crouched=false;if(x||z)c.yaw=Math.atan2(x,-z);tickActor(c,dt,state.data.solids,{x,z})}else c.crouched=true;
  if(!gang.standing(c)&&k.t>1){state.knock=null;p.down=null;p.inv=0;p.health=0;return}
  k.near=(k.near||0)+(d<1.5?dt:0);if(k.near>1.4||k.t>9){k.up=true;p.down.age=1.12}}
 else{p.down.age+=dt;if(p.down.age>1.95){p.down=null;state.knock=null;p.health=Math.round(p.maxHP*.35);p.inv=1.2;note('ARRIBA · '+nameUp(c)+' TE LEVANTÓ',2.5);sfx('loot')}}
}
const wardLine=()=>{const j=state.jail,c=j?.who;return c&&j.loose&&!j.off?nameUp(c)+' '+(c.hurt>0?'CAÍDO · '+Math.ceil(c.hurt)+' s':Math.ceil(c.health/c.maxHP*100)+' % · '+(j.chase?.on?'LO PERSIGUEN':'TE SIGUE')):''};
const crewLine=()=>myCrew().map(c=>c.crew.name+' '+(c.hurt>0?'CAÍDO':c.horse?'EN ANCAS':c.boat?'EN LA CANOA':Math.ceil(c.health/c.maxHP*100)+' % · '+{seguir:'TE SIGUE',esperar:'ESPERA',cubrir:'TE CUBRE'}[c.crew.order])).join('\n');
// ---- His own dog ----
// A stray by the pier. Food and patience first; it only comes when told to.
const dogHome=[baseSys.campFire.x-2.1,baseSys.campFire.z-1.7],dogName=()=>pup.nameOf(save.dog).toUpperCase(),dogTarget=()=>state.dog&&(pup.busy(state.dog)||state.dog.sore>0)&&!pup.down(state.dog)?[state.dog]:[];
const nearCamp=p=>Math.hypot(p.x-baseSys.refugeGate.x,p.z-baseSys.refugeGate.z)<75,dogFood=p=>bond.hasRation(state.run?.cargo||[])||nearCamp(p)&&save.stock.supplies>0;
function dogStep(up){
 const d=save.dog;if(!up)return;if(state.dog)pup.dress(state.dog,d);sound.bark?.(settings.volume*.6,state.dog||state.p,state.p);
 warn(['','YA NO TE ESCAPA · CUANDO PUEDAS, ACERCALE LA MANO','EL PERRO TE ELIGIÓ · ACERCATE Y PONELE NOMBRE',dogName()+' YA ES TU COMPAÑERO · APUNTÁ Y '+(padHUD?buttonName(settings.padBindings,'grab'):'V')+' PARA MANDARLO',dogName()+' TE ES LEAL · TAMBIÉN BUSCA LO QUE QUEDÓ TIRADO'][pup.rankOf(d)],5);
}
function dogDown(p){const e=state.dog;return e&&pup.down(e)&&p.grounded&&!state.petting&&Math.hypot(e.x-p.x,e.z-p.z)<2.1&&Math.abs(e.y-p.y)<1.2?{type:'dog',act:'mend',name:'CURAR A '+dogName()}:null}
function dogNear(p){
 const e=state.dog,d=save.dog;if(!e||!p.grounded||p.drag||p.holding||state.petting||state.alert>1||pup.down(e)||pup.busy(e)||e.aboard||Math.abs(e.y-p.y)>1.2)return null;const gap=Math.hypot(e.x-p.x,e.z-p.z),n=pup.rankOf(d);
 if(n>=2)return gap<1.9&&facing(p,e)?{type:'dog',act:'talk',name:d.name?'LLAMAR A '+dogName():'PONERLE NOMBRE'}:null;
 if(gap<1.9&&pup.wantsHand(d,save.world.clock))return {type:'dog',act:'pat',name:'ACERCARLE LA MANO'};
 return gap<15&&!state.bowl&&pup.hungry(d,save.world.clock)&&dogFood(p)?{type:'dog',act:'feed',name:'DEJARLE COMIDA · 1 SUMINISTRO'}:null;
}
function dogServe(p){
 if(state.bowl||!pup.hungry(save.dog,save.world.clock))return false;const x=p.x+Math.sin(p.yaw)*.8,z=p.z-Math.cos(p.yaw)*.8,ok=!blocked(state.data.solids,x,z,p.y+.1,.25);
 if(!bond.ration(state.run?.cargo||[])){if(!nearCamp(p)||!(save.stock.supplies>0))return false;save.stock.supplies--}
 state.bowl={x:ok?x:p.x,z:ok?z:p.z,k:0,t:0};state.bowl.y=floorAt(state.data.solids,state.bowl.x,state.bowl.z,p.y+.3);state.bag=state.run?inv.totals(state.run):state.bag;sfx('step');store();
 if(pup.rankOf(save.dog)<2)note(pup.rankOf(save.dog)?'DEJASTE COMIDA · HACETE UN PASO ATRÁS':'DEJASTE COMIDA · ALEJATE DESPACIO Y ESPERÁ',3.5);return true;
}
function dogPet(p,kind){releaseMouseAim();endAim(p,true);cancelGuard(p);p.reload=0;state.petting={kind,t:0,hp:p.health,low:p.crouched};p.crouched=true;p.prone=false}
function tickPetting(p,dt){
 const c=state.petting,e=state.dog;if(!c)return;const stop=()=>{state.petting=null;p.tend=null;p.crouched=c.low;if(e){e.mutt.held=false;e.mutt.tended=false}};
 if(!e||p.health<c.hp||p.down||!p.grounded||p.attack||p.aiming||p.speed>1.2&&c.t>.3||Math.hypot(e.x-p.x,e.z-p.z)>2.4){stop();return}
 c.t+=dt;if(c.kind==='mend')e.mutt.tended=true;else{e.mutt.held=true;if(!e.mutt.near&&c.t<2)c.t=Math.min(c.t,.25)}c.wait=(c.wait||0)+dt;if(c.wait>6){stop();return}const s=Math.sin(e.yaw),q=-Math.cos(e.yaw),lying=c.kind==='mend',f=lying?0:.20,want=Math.atan2(e.x-p.x,p.z-e.z);p.yaw+=Math.atan2(Math.sin(want-p.yaw),Math.cos(want-p.yaw))*(1-Math.exp(-dt*7));
 if(lying){const X=e.x-p.x,Z=e.z-p.z,d=Math.hypot(X,Z);if(d>.72){const n=Math.min(d-.72,dt*.9)/d;if(!blocked(state.data.solids,p.x+X*n,p.z+Z*n,p.y+.1,.3)){p.x+=X*n;p.z+=Z*n}}}
 p.tend={k:clamp((c.t-.25)/.4,0,1),at:[e.x+s*(f+.05*Math.sin(c.t*4)),e.y+(lying?.42:.93),e.z+q*(f+.05*Math.sin(c.t*4))]};
 if(c.t<(lying?pup.TEND:pup.STROKE))return;stop();
 if(lying){pup.mend(e);note(dogName()+' YA PUEDE ANDAR',2.2);dogStep(pup.gain(save.dog,1))}
 else{const r=pup.pet(save.dog,save.world.clock);if(r?.up)dogStep(true);else note(r?.again?'LE GUSTA · PERO YA TUVO BASTANTE POR AHORA':pup.rankOf(save.dog)<2?'SE DEJÓ TOCAR · DE A POCO':dogName()+' TE TIENE MÁS CONFIANZA',2.2)}
 store();
}
function dogMenu(){
 const d=save.dog,e=state.dog,p=state.p;
 talkPanel(d.name||'El perro',()=>{
  if(!d.name)return {hint:'Te sigue con la mirada y no se va. ¿Cómo se llama?',rows:pup.names.map(n=>({name:n,text:'',label:'ESE',ok:true,go:()=>{d.name=n;pup.dress(e,d);store()}}))};
  const n=pup.rankOf(d),hurt=d.rest>save.world.clock,next=pup.ranks[n+1],hungry=pup.hungry(d,save.world.clock);
  return {hint:pup.rankName(d).toLowerCase()+' · vida '+Math.ceil(e.health)+'/'+e.maxHP+(hungry?' · tiene hambre':'')+'. '+['','','Te avisa cuando huele a alguien.','Huele de más lejos y podés mandarlo: apuntale a uno y tocá '+(padHUD?buttonName(settings.padBindings,'grab'):'V')+'.','Aguanta más, y te lleva hasta lo que quedó tirado.'][n],rows:[
   d.with?{name:'Quedate en casa',text:'Se vuelve al campamento y te espera al lado del fogón.',label:'A CASA',ok:true,go:()=>{d.with=false;e.mutt.t=0;pup.heel(e);store();play();note(dogName()+' VUELVE AL CAMPAMENTO',2)}}
    :{name:'Vení conmigo',text:hurt?'Está lastimado. Tiene que descansar.':'Te sigue a pie, al lado del caballo o en la canoa.',label:'VAMOS',ok:!hurt,go:()=>{d.with=true;pup.heel(e);store();play();note(dogName()+' VA CON VOS',2)}},
   {name:'Acariciarlo',text:d.pat>save.world.clock?'Ya tuvo sus mimos, pero no se va a quejar.':'Te toma confianza.',label:'MIMOS',ok:true,go:()=>{play();dogPet(p,'pat')}},
   {name:'Darle de comer',text:!hungry?'Todavía no tiene hambre.':dogFood(p)?'Un suministro.':'Te falta un suministro.',label:'COMÉ',ok:hungry&&!state.bowl&&dogFood(p),go:()=>{play();dogServe(p)}}],foot:next?'Se gana con comida, mimos y andar juntos.':'No se le puede pedir más.'};
 });
}
// Pointed at somebody: the dog goes. False when there is nobody to send him at.
function sendDog(p){
 const e=state.dog,d=save.dog;if(!p.aiming||!e||!d.with||pup.rankOf(d)<2||e.aboard)return false;
 const foe=pup.rankOf(d)>2&&state.foes.filter(f=>f.health>0&&!f.held&&!f.lurk&&Math.hypot(f.x-p.x,f.z-p.z)<pup.SEND+6&&Math.cos(Math.atan2(f.x-p.x,p.z-f.z)-p.yaw)>.96&&lineClear(state.data.solids,p.x,p.y+1.4,p.z,f.x,f.y+1,f.z)).sort((a,b)=>Math.cos(Math.atan2(b.x-p.x,p.z-b.z)-p.yaw)-Math.cos(Math.atan2(a.x-p.x,p.z-a.z)-p.yaw))[0];
 if(!foe){const a=(state.fauna||[]).filter(a=>a.state!=='dead'&&a.kind!=='yacare'&&Math.hypot(a.x-p.x,a.z-p.z)<48&&Math.cos(Math.atan2(a.x-p.x,p.z-a.z)-p.yaw)>.94).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];if(!a)return false;
  if(!pup.canFlush(e,d,a)){note(pup.down(e)?dogName()+' ESTÁ CAÍDO':dogName()+' ESTÁ RECUPERANDO EL AIRE',1.4);return true}pup.flush(e,a,p);shout(e,'¡Levantala, '+pup.nameOf(d)+'!');return true}
 if(!pup.canSic(e,d,foe)){note(pup.down(e)?dogName()+' ESTÁ CAÍDO':e.mutt.cd>0?dogName()+' ESTÁ RECUPERANDO EL AIRE':dogName()+' NO LLEGA HASTA AHÍ',1.4);return true}
 pup.sic(e,foe);shout(e,'¡Chúmbale, '+pup.nameOf(d)+'!');sound.bark?.(settings.volume,e,p);return true;
}
// Free ground near a point, inside the camp too.
function dogRoom(x,z){for(const r of [0,.8,1.6,2.6,4])for(let i=0;i<(r?9:1);i++){const a=i*2.399+r,X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r;if(waterAt(X,Z)<.3&&!blocked(state.data.solids,X,Z,.1,.4))return [X,Z]}return null}
function placeDog(p){
 const d=save.dog,own=pup.own(d),at=own?dogHome:pup.HAUNT;let e=state.dog;const far=e?Math.hypot(e.x-p.x,e.z-p.z):1e9;
 if(d.with){
  if(e&&(far<55||pup.down(e)||(state.alert||0)>1)||p.y>1.6||p.y<-.4)return;const back=e?17:3,[x,z]=dogRoom(p.x-Math.sin(p.yaw)*back,p.z+Math.cos(p.yaw)*back)||[];if(x===undefined)return;
  if(e){Object.assign(e,{x,z,y:0,vx:0,vz:0,vy:0});e.ai.path=[];resetPose(e)}else state.dog=pup.freshMutt(actor(x,z),d,dogHome);return;
 }
 const seen=Math.hypot(at[0]-p.x,at[1]-p.z);if(e){if(far>62)state.dog=null;return}if(seen>58)return;
 const [x,z]=dogRoom(...at)||at;state.dog=pup.freshMutt(actor(x,z),d,at);
}
function dogBite(e,f){const before=hitSnapshot(f),b=[f.x,f.y+.7,f.z];damage(f,7+2*pup.rankOf(save.dog),e,true);folkImpact(e,f,before,b,true);sfx('hit',f);f.quarry=e;f.quarryAt=.9;e.sore=3}
function updateDogs(dt){
 const p=state.p,d=save.dog;if(!d||state.waking)return;if((state.dogAt=(state.dogAt||0)-dt)<=0){state.dogAt=1;placeDog(p)}
 const e=state.dog;if(!e){state.petting=null;return}
 e.sore=Math.max(0,(e.sore||0)-dt);tickPetting(p,dt);
 if(!d.met&&state.mode==='base'&&!state.heardDog&&state.time>25){state.heardDog=true;sound.bark?.(settings.volume,{x:p.x+6,z:p.z+8},p);note('SE OYE UN PERRO DEL LADO DEL MUELLE',3)}
 const gap=Math.hypot(e.x-p.x,e.z-p.z);if(!d.met&&state.mode==='raid'&&gap<24&&!(state.alert>0)){d.met=true;store();note('UN PERRO SUELTO · DEJALE COMIDA Y ALEJATE DESPACIO',4.5)}
 // In the canoe he takes the bow.
 if(p.boat&&d.with&&!pup.down(e)&&(e.aboard||gap<12)){if(!e.aboard){e.aboard=true;pup.heel(e)}const b=p.boat,bow=myCrew().some(c=>c.boat)?1.58:1.05;Object.assign(e,{x:b.x+Math.sin(b.yaw)*bow,z:b.z-Math.cos(b.yaw)*bow,y:pup.BOW,yaw:b.yaw,vx:0,vz:0,vy:0,speed:0,pose:'sit',grounded:true});e.hit=0;return}
 if(e.aboard){e.aboard=false;const [x,z]=dogRoom(p.x+.9,p.z)||[p.x,p.z];Object.assign(e,{x,z,y:floorAt(state.data.solids,x,z,p.y+.4)});resetPose(e)}
 const b=state.bowl;if(b){b.t+=dt;if(b.done?b.t>12:b.t>90)state.bowl=null}
 const was=[e.x,e.z],hot=state.mode==='raid'&&!p.guise&&(state.alert||0)>=3,said=pup.tickMutt(e,d,{p,solids:state.data.solids,dt,foes:state.foes.filter(f=>!f.held),food:b&&!b.done?b:null,loot:state.mode==='raid'?state.caches.filter(c=>!c.pack&&!c.stash):[],hot,home:pup.own(d)?dogHome:null,bite:dogBite,prey:state.mode==='raid'&&!p.horse&&!p.boat?state.fauna||[]:[],scare:(a,x,z)=>{for(const o of state.fauna)if(o.herd===a.herd)wild.scare(o,x,z)}});
 if(d.with&&gap<9&&!p.horse&&pup.walked(d,Math.min(.4,Math.hypot(e.x-was[0],e.z-was[1]))))dogStep(true);
 if(said==='ate'){b.t=0;const r=pup.feed(d,save.world.clock);if(r?.up)dogStep(true);else note(pup.own(d)?dogName()+' COMIÓ':'EL PERRO COMIÓ · VOLVÉ CUANDO TENGA HAMBRE',2.4);store()}
 if(said==='smells'){for(const f of e.mutt.smells)f.spotted=Math.max(f.spotted||0,7);const n=e.mutt.smells.length;note(dogName()+' HUELE A '+(n>1?n+' · MIRÁ PARA DÓNDE APUNTA':'ALGUIEN · MIRÁ PARA DÓNDE APUNTA'),2.6)}
 if(said==='tracks')note(dogName()+' AGARRÓ UN RASTRO · SEGUILO DESPACIO',3);
 if(said==='marks')note(dogName()+' MARCA: '+wild.kinds[e.mutt.prey.kind].name.toUpperCase()+' · APUNTÁ Y '+(padHUD?buttonName(settings.padBindings,'grab'):'V')+' PARA QUE LO LEVANTE',4.2);
 if(said==='flushes')sound.bark?.(settings.volume,e,p);if(said==='pins')note(dogName()+' LO TIENE AGARRADO',1.8);
 if(said==='finds')note(dogName()+' ENCONTRÓ ALGO · SEGUILO',2.4);
 if(said==='grabbed'){sound.bark?.(settings.volume,e,p);hearAt(state.foes,e.x,e.z,14)}
 if(said==='fell'){sound.bark?.(settings.volume,e,p,true);warn(dogName()+' CAYÓ · ACERCATE Y CURALO',3.5)}
 if(said==='home'){d.with=false;d.rest=save.world.clock+pup.HEAL;state.dog=null;note(dogName()+' SE VOLVIÓ RENGUEANDO AL CAMPAMENTO',3.5);store()}
}
function dogAction(c){const p=state.p;if(c.act==='talk'){dogMenu();return true}if(c.act==='feed')dogServe(p);else dogPet(p,c.act);return false}
const dogLine=()=>{const d=save.dog,e=state.dog;return d?.with&&e?dogName()+' '+(pup.down(e)?'CAÍDO':Math.ceil(e.health/e.maxHP*100)+' % · '+(pup.busy(e)?'AL ATAQUE':e.aboard?'EN LA PROA':e.mutt.mode==='track'?e.mutt.marked?'MARCA UNA PRESA':'SIGUE UN RASTRO':e.mutt.mode==='flush'?'LEVANTA LA PRESA':e.mutt.mode==='point'?'HUELE A ALGUIEN':e.mutt.mode==='find'?'ENCONTRÓ ALGO':'TE SIGUE')):''};
// ---- Under the ground, and the shed that can be left in the dark ----
const underNear=p=>{
 if(state.mode!=='raid'||p.horse||p.boat||!p.grounded||state.job)return null;const c=cellar.at(p,save.world,state.jail,state.fuel);if(c)return {type:'job',...c};const s=under.shaftOf('tunel'),b=under.SHED.board.stand;
 if(!s.open&&Math.abs(p.x-s.x)<1.7&&(p.y>-.5?Math.abs(p.z-s.top)<1.5:p.z>s.z0-1.6&&p.z<s.z1))return {type:'job',id:'tablas',name:p.y<-.5?'EMPUJAR LAS TABLAS':'CORRER LAS TABLAS'};
 if(p.y<1&&p.y>-1&&Math.hypot(p.x-b[0],p.z-b[1])<1.4)return {type:'job',id:'luz',name:state.power?.on===false?'SUBIR LA LLAVE DE LUZ':'BAJAR LA LLAVE DE LUZ'};return null;
};
function lampOut(p,l){
 sound.play('hit',settings.volume*.35,{x:l[0],y:l[1],z:l[2]},p,{rate:2.2});note('UN FAROL MENOS',1.6);
 const e=state.foes.find(e=>e.health>0&&!e.ai?.seen&&e.y<-1===l[1]<0&&Math.hypot(e.x-l[0],e.z-l[2])<16);if(e){rouse(e);shout(e,'¡El farol! ¡Hay alguien!')}
}
const runaway=()=>{const c=chase.wanted(state.jail);return c?[c]:[]};
// ---- The lock-up of the estate and the fuel of the shipyard ----
function setCell(open){const j=state.jail??=cellar.freshJail();j.open=open;setPlug('celda',!open);forget(state.data.solids)}
function resetCellars(){const c=state.jail?.who;if(c)state.friends=(state.friends||[]).filter(o=>o!==c);state.jail=cellar.freshJail();state.fuel=cellar.freshFuel();setCell(false)}
function cellarAction(id){
 const p=state.p,j=state.jail;
 if(id==='llave'){j.key=true;sfx('loot');note('TENÉS LA LLAVE DE LA CELDA',2.5)}
 else if(id==='celda'){if(!j.key){note('LA LLAVE LA TIENE EL CARCELERO · O VOLÁ EL CANDADO DE UN TIRO',3.5);sfx('ui');return false}setCell(true);sfx('loot');hearAt(state.foes,p.x,p.z,3)}
 else if(id==='preso'){const c=j.who;j.loose=true;c.rest='';c.rising=.7;speak(c,cellar.prisoners.find(v=>v.title===c.title).say+' Vamos, voy atrás tuyo.');sfx('loot');note('SACALO DEL CASCO',3)}
 else if(id==='nafta'){state.job={id,t:0,need:cellar.FUEL.work,x:p.x,z:p.z,hp:p.health};note('ABRIENDO LAS CANILLAS · QUEDATE QUIETO',1.6);sfx('ui')}
 return false;
}
function dryFuel(loud){
 const w=save.world;cellar.drain(w);if(state.launch)state.launch.dry=true;save.xp+=cellar.FUEL.xp;endRumor('nafta','');state.folkAt=0;sfx('loot');favour('mission');
 note((loud?'VOLÓ LA NAFTA':'SE FUE TODA POR EL DESAGÜE')+' · LA LANCHA NO SALE POR UN BUEN RATO · +'+cellar.FUEL.xp+' XP',5);store();
}
function lightFuel(){const f=state.fuel??=cellar.freshFuel();if(f.fuse||cellar.fuelOut(save.world,f))return;f.fuse=cellar.FUEL.fuse;if(state.job?.id==='nafta')state.job=null;warn('¡SE PRENDIÓ LA NAFTA! · SALÍ DE AHÍ',2.2);hearAt(state.foes,cellar.FUEL.x,cellar.FUEL.z,14)}
function shotBelow(p,a,b){
 const hit=cellar.struck(a,b,save.world,state.jail,state.fuel);if(hit==='fuel')lightFuel();
 if(hit==='lock'){setCell(true);sound.play('hit',settings.volume*.5,{x:b[0],y:b[1],z:b[2]},p,{rate:1.7});note('SALTÓ EL CANDADO · LO OYERON ARRIBA',2.6);hearAt(state.foes,p.x,p.z,30)}
}
function updateCellars(dt){
 const p=state.p,w=save.world,j=state.jail??=cellar.freshJail(),f=state.fuel??=cellar.freshFuel(),J=cellar.JAIL,d=Math.hypot(p.x-J.x,p.z-J.z);
 if(f.fuse>0&&(f.fuse-=dt)<=0){f.fuse=0;f.burnt=true;for(const i of [0,2,3]){const [x,z]=cellar.FUEL.drums[i];explode({x:x+.6,y:-2.1,z,fuel:true})}dryFuel(true)}
 if(f.burnt&&!((w.under?.nafta||0)>w.clock))f.burnt=false;
 const jailer=state.fallen.find(e=>e.jailer);if(jailer&&!j.key){if(!j.keyAt&&!j.open)note('EL CARCELERO TENÍA LA LLAVE DE LA CELDA',3);j.keyAt={x:jailer.x,y:jailer.y,z:jailer.z}}
 let c=j.who;
 if(!c){if(d<J.near&&cellar.held(w)&&!(j.wait>state.time)){const v=cellar.next(w);c=makeTraveller(null,{x:J.spot[0],z:J.spot[1],yaw:Math.PI/2,rest:'sit',title:v.title,slim:v.slim},actor,v.i);Object.assign(c,{y:-under.DOWN,preso:true,maxHP:chase.CHASE.life,health:chase.CHASE.life});state.friends.push(c);Object.assign(j,{who:c,loose:false});if(j.open)setCell(false)}return}
 if(!state.friends.includes(c)){j.who=null;return}
 if(!j.loose){c.vx=c.vz=0;c.speed=0;tickActor(c,dt,state.data.solids,{x:0,z:0});if(w.places[J.place].free&&!j.open)setCell(true);if(d>110){state.friends=state.friends.filter(o=>o!==c);j.who=null}return}
 if(j.off){walkOff(c,p,state.data.solids,dt);if(Math.hypot(c.x-p.x,c.z-p.z)>45){state.friends=state.friends.filter(o=>o!==c);j.who=null}return}
 // Hunted: seen by somebody, shot at, and down if nobody covers him.
 const h=j.chase??=chase.fresh(),name=nameUp(c),lose=t=>{chase.stop(state.foes,c);state.friends=state.friends.filter(o=>o!==c);Object.assign(j,{who:null,loose:false,chase:null,wait:state.time+60});if(state.lift?.who===c)state.lift=null;warn(name+t,4);cue()};
 if(c.health<=0&&!(c.hurt>0)){gang.drop(c);c.fell=true;c.hurt=chase.CHASE.down;c.stair=null;chase.stop(state.foes,c);warn('CAYÓ '+name+' · LEVANTALO ANTES DE QUE SE LO LLEVEN',4);sfx('hit',c)}
 if(c.hurt>0){
  c.hurt-=dt;c.down.age=c.hurt>1?Math.min(1.1,c.down.age+dt):c.down.age+dt;tickActor(c,dt,state.data.solids,{});if(c.hurt>0)return;
  if(!c.lifted){lose(' VOLVIÓ A LA CELDA · PODÉS VOLVER A BUSCARLO');return}c.hurt=0;c.down=null;c.lifted=false;c.health=Math.round(c.maxHP*.6);c.easy=0;speak(c,'Estoy. No me sueltes ahora.');
 }
 c.hiddenInGrass=!!c.crouched&&!!p.hiddenInGrass&&Math.hypot(c.x-p.x,c.z-p.z)<3.5;c.easy=h.on?0:(c.easy||0)+dt;if(c.easy>8)c.health=Math.min(c.maxHP,c.health+3*dt);
 for(const [k,e] of chase.tick(h,c,state.foes,state.data.solids,dt,Math.max(1-sky.day,state.gloom||0))){
  if(k==='seen'){shout(e,'¡Se escapa el preso! ¡Agárrenlo!');warn('VIERON A '+name+' · CUBRILO',3.5);cue()}
  else if(k==='more')shout(e,'¡Allá va! ¡No lo pierdan!');
  else note('LE PERDIERON EL RASTRO A '+name,3);
 }
 c.rising=Math.max(0,(c.rising||0)-dt);const den=h.on&&!c.rising&&chase.refuge(h,c,p,state.foes,state.data.solids,dt),go=c.rising?null:den?chase.toDen(c,den,state.data.solids,dt):trail(c,p,state.data.solids,dt),gap=Math.hypot(p.x-c.x,p.z-c.z);c.walking=!!go;c.crouched=(p.duck||0)>.5&&gap<9||h.on&&!go;const k=go?Math.min(1,(h.on?.72:.34)+Math.max(0,gap-2.4)*.16):0,face=go&&(go[0]||go[1])?Math.atan2(go[0],-go[1]):Math.atan2(p.x-c.x,c.z-p.z);
 c.yaw+=clamp(angleTo(c.yaw,face),-dt*7,dt*7);tickActor(c,dt,state.data.solids,go?{x:go[0]*k,z:go[1]*k}:{x:0,z:0});
 if(gap>70){lose(' QUEDÓ ATRÁS · LO VOLVIERON A ENCERRAR');return}
 if(!under.below(c)&&!under.below(p)&&Math.hypot(c.x-J.x,c.z-J.z)>J.free&&gap<9&&state.alert<3&&!h.on){
  cellar.release(w);const lives=home.free(w,c.title,c.fell);j.off=true;chase.stop(state.foes,c);save.xp+=J.xp;endRumor('preso','');const at={x:p.x,z:p.z},told=w.rumor.active?null:gossip.reveal(w,c.title,'nafta',{from:at});
  speak(c,told?'Gracias. Oíme: '+told.say.charAt(0).toLowerCase()+told.say.slice(1):'Gracias. De acá sigo solo por el monte.'.replace('solo',c.slim?'sola':'solo')+(lives?' Nos vemos en tu campamento.':' Me vuelvo con los míos.'));state.folkAt=0;favour('mission');sfx('loot');note(c.title.toUpperCase()+' QUEDÓ LIBRE · +'+J.xp+' XP'+(told?' · TE MARCÓ LA BODEGA':''),5);store();
 }
}
function setHatch(open){const s=under.shaftOf('tunel');s.open=open;setPlug('tunel',!open);if(state.fort)state.fort.tunel=open}
function underAction(id){
 const p=state.p;
 if(id==='tablas'){setHatch(true);sfx('loot');hearAt(state.foes,p.x,p.z,5);note(p.y<-.5?'SALÍS AFUERA DEL FUERTE':'UN TÚNEL · VA PARA EL LADO DEL FUERTE',3);return false}
 const on=under.cutPower(state.power??=under.freshPower());sfx('ui');sound.play('hit',settings.volume*.3,p,p,{rate:1.9});hearAt(state.foes,p.x,p.z,3);
 note(on?'VOLVIÓ LA LUZ AL GALPÓN':'EL GALPÓN QUEDÓ A OSCURAS · DE LEJOS NO TE VEN · ALGUIEN VA A VENIR A LA LLAVE',4);return false;
}
// Whoever is posted down there, or in the shed, while the place is theirs.
function postCrews(){
 const p=state.p,w=save.world,gone=w.under??={};
 for(const c of under.crews){
  const d=Math.hypot(c.x-p.x,c.z-p.z),mine=state.foes.filter(e=>e.crewOf===c.id);
  if(mine.length){if(d>c.near+45&&!mine.some(e=>e.ai.seen||e.ai.memory>0))state.foes=state.foes.filter(e=>e.crewOf!==c.id);continue}
  if(d>c.near||w.places[c.place].free||gone[c.id]>w.clock||state.crewed?.[c.id]>state.time)continue;(state.crewed??={})[c.id]=state.time+240;
  c.posts.forEach((q,i)=>{const e=recruit({id:c.id+'-'+i,role:i?'elite':'patrol',weapon:'rifle',gun:i?'carbine':'smg',outfit:'regular',...q},i);Object.assign(e,{x:q.x,z:q.z,y:q.y,yaw:q.yaw,crewOf:c.id,jailer:!!q.key,...(q.title&&{title:q.title}),rest:q.act==='sit'?'sit':''});e.ai.post={...q,phase:i};e.ai.home=[q.x,q.z];e.ai.settled=true;state.foes.push(e)});
 }
}
function updateUnder(dt){
 const p=state.p,q=state.power??=under.freshPower();
 if((state.underAt=(state.underAt||0)-dt)<=0){state.underAt=.5;postCrews();
  for(const c of under.crews)if(state.fallen.some(e=>e.crewOf===c.id)&&!state.foes.some(e=>e.crewOf===c.id))(save.world.under??={})[c.id]=save.world.clock+1800;
  const here=under.below(p)&&under.placeUnder(p.x,p.z);if(here&&state.underIn!==here.id){state.underIn=here.id;note(here.name,2.6)}else if(!here&&p.y>-.1)state.underIn='';
 }
 updateCellars(dt);
 for(const e of state.foes){const c=e.ai?.climb;if(c?.s.deep&&!c.up&&e.ai.memory>0&&!e.ai.heardOnly&&!(state.wentDown>state.time)){state.wentDown=state.time+12;shout(e,'¡Bajó por acá! ¡Voy!')}}
 for(const [kind,e] of under.tickPower(q,state.foes,dt,e=>mate(e)&&!e.crewOf?.startsWith('tunel'))){
  const close=Math.hypot(e.x-p.x,e.z-p.z)<48;
  if(kind==='goes'){if(close)shout(e,'¿Quién apagó la luz? Voy a ver la llave.')}
  else{sfx('ui');if(close)shout(e,'La llave estaba baja. Ojo, que hay alguien.');for(const o of state.foes)if(o.health>0&&under.inShed(o.x,o.z))o.wary=true}
 }
 const g=under.gloomAt(p,q);state.gloom=(state.gloom||0)+(g-(state.gloom||0))*(1-Math.exp(-dt*4.5));state.lamps=under.lampsOn(q);
}
// ---- The job at the fort ----
const plugs=()=>state.data.solids.filter(b=>b.plug),plugOf=k=>plugs().find(b=>b.plug===k);
function setPlug(k,shut){const b=plugOf(k);if(!b)return;b.home??=b.y;const y=shut?b.home:-50;if(b.y===y)return;b.y=y;paths.retouch(state.data.solids,[b])}
function resetHeist(){state.fort={reja:false,muro:false,armas:false,empty:false,fuse:null};state.job=null;if(state.p?.guise)takeOff();setPlug('reja',true);setPlug('muro',true);setHatch(false);resetCellars();state.power=under.freshPower();state.crewed={};state.gloom=0}
function takeOff(){state.p.guise=null}
function putOn(){for(const c of myCrew())if(!c.horse)gang.order(c,'esperar');if(myCrew().length)note('ELLOS TE ESPERAN ACÁ · SILBÁ PARA QUE VUELVAN',3.5);const p=state.p;const own=save.look;p.guise={look:{...own,...enemyLook({id:'guardia-prestada',role:'patrol',outfit:'regular'}),body:own.body,cara:own.cara,piel:own.piel,hair:own.hair,hairColor:own.hairColor,beard:own.beard,beardColor:own.beardColor,vestColor:'oliva',face:'panuelo'}}}
const heistNear=p=>{
 const f=state.fort,h=save.heist;if(!f||state.job||state.mode!=='raid'||!job.open(save)||p.horse||p.boat||!p.grounded||p.y>1)return null;const at=(k,x,z,r)=>Math.hypot(x-p.x,z-p.z)<r;
 if(!f.reja&&h.have.includes('cizalla')&&Math.abs(p.z-job.spots.reja.z)<1.1&&Math.abs(p.x-job.spots.reja.x)<2.2)return {type:'job',id:'reja',name:'CORTAR LA REJA'};
 if(!f.muro&&!f.fuse&&h.have.includes('carga')&&p.x<job.spots.muro.x&&Math.abs(p.z-job.spots.muro.z)<1.7&&Math.abs(p.x-job.spots.muro.out)<1.7)return {type:'job',id:'muro',name:'PONER LA CARGA'};
 if(!f.armas&&at('armas',job.spots.armas.x,job.spots.armas.z,2))return {type:'job',id:'armas',name:'ABRIR EL DEPÓSITO'};
 if(f.armas&&h.stage==='in'&&at('armas',job.spots.armas.x,job.spots.armas.z,2))return {type:'job',id:'elegir',name:'DECIDIR QUÉ HACER CON LAS ARMAS'};return null;
};
function heistAction(id){
 const p=state.p;if(id==='tablas'||id==='luz')return underAction(id);if(cellar.ids.includes(id))return cellarAction(id);if(id==='elegir'){heistChoice();return true}
 state.job={id,t:0,need:job.work[id],x:p.x,z:p.z,hp:p.health};note({reja:'CORTANDO LA REJA · QUEDATE QUIETO',muro:'PONIENDO LA CARGA · QUEDATE QUIETO',armas:'FORZANDO EL DEPÓSITO · QUEDATE QUIETO'}[id],1.6);sfx('ui');return false;
}
const jobText=()=>state.job?{reja:'CORTANDO',muro:'PREPARANDO LA CARGA',armas:'FORZANDO',nafta:'VACIANDO'}[state.job.id]+' · '+Math.floor(100*state.job.t/state.job.need)+' %':'';
function breakIn(way){if(job.enter(save,way)){state.folkAt=0;aims.add(save,'golpe',state.targets||[]);saveSortie()}}
function heistChoice(){
 talkPanel('EL ARSENAL DEL FUERTE',()=>({hint:'Fusiles engrasados, sin una marca de uso. Alcanzan para medio estero.',rows:Object.entries(job.choices).map(([id,c])=>({name:c.name,text:c.text+(id==='volar'&&!save.heist.have.includes('carga')?' Te falta la carga.':''),label:c.label,ok:id!=='volar'||save.heist.have.includes('carga'),go(){
  if(!job.choose(save,id))return;const f=state.fort;f.empty=id!=='volar';if(id==='volar')f.fuse={...job.spots.armas,y:.95,z:job.spots.armas.z,t:job.BLAST,big:true};state.out={t:state.alert>=3||!save.heist.clean?3:job.GUARD,waves:0};state.folkAt=0;aims.add(save,'golpe',state.targets||[]);play();sfx('loot');
  note(id==='volar'?'MEDIO MINUTO · SALÍ DEL FUERTE':'LO TENÉS · SALÍ DEL FUERTE',4);saveSortie()}}))}));
}
function detonate(g,big){
 const p=state.p;for(let i=0;i<(big?4:2);i++)explode({x:g.x+(i%2?1:-1)*(big?1.2:.6),y:.6,z:g.z+(i>1?1.4:-.6)});
 for(const e of state.foes){const d=Math.hypot(e.x-g.x,e.z-g.z);if(e.health<=0||d>(big?13:15))continue;if(big&&d<7&&!e.rival)damage(e,200,g);else{knockdown(e,Math.atan2(e.x-g.x,g.z-e.z));e.stun=Math.max(e.stun||0,2.4)}}
 if(big&&Math.hypot(p.x-g.x,p.z-g.z)<9)damage(p,90,g);hearAt(state.foes,g.x,g.z,70);heat.addHeat(state.pressure,'blast');
}
function updateHeist(dt){
 const p=state.p,h=save.heist,f=state.fort??={reja:false,muro:false,armas:false,empty:false,fuse:null},w=save.world,d=Math.hypot(p.x,p.z+253);
 if((state.heistAt=(state.heistAt??0)-dt)<=0){state.heistAt=1;
  if(state.time>15&&job.due(save)&&pace.room(state.pace)&&(state.alert||0)<1&&!w.attack&&!state.siege&&!state.coming&&!state.scene&&!save.rival.mark){h.known=true;pace.tell(state.pace);radio.say(state.radio??=radio.freshRadio(),tale.folk[0].name,'En el Fuerte del Paso llenaron un depósito de fusiles. No es para ir a lo loco. Cuando puedas pasá por la radio del campamento y lo pensamos.',{urgent:true});store()}
  if(job.open(save)&&h.stage==='prep')for(const k of Object.keys(job.tools)){const s=(state.toolSpots??={})[k]??=job.tools[k].spot||quest.freeSpots(state.data.solids,...(v=>[v.x,v.z])(job.placeAt(k)),1,[4,5.5,7,9])[0];const id='golpe-'+k,has=h.have.includes(k),i=state.caches.findIndex(c=>c.id===id);if(has&&i>=0)state.caches.splice(i,1);if(has||i>=0)continue;if(s)state.caches.push({id,heist:k,quest:'golpe',name:job.tools[k].name,x:s[0],z:s[1],y:s[2]||0,size:0,rarity:'intel',ammo:0,loot:inv.blank()})}
  if(!job.open(save)&&state.caches.some(c=>c.heist))state.caches=state.caches.filter(c=>!c.heist);
 }
 if(p.guise){
  if(d>78){takeOff();note('TE SACASTE EL UNIFORME · LO GUARDÁS PARA DESPUÉS',2.5)}
  else if((state.alert||0)>=3){takeOff();job.lose(save,'uniforme');state.folkAt=0;warn('TE RECONOCIERON · EL UNIFORME YA NO SIRVE',3);cue()}
  else{const e=state.foes.find(e=>e.health>0&&e.ai?.guess>.35&&Math.hypot(e.x-p.x,e.z-p.z)<12);if(e&&state.time-(state.stared||-9)>5){state.stared=state.time;warn('TE ESTÁN MIRANDO · ALEJATE CAMINANDO',2)}}
 }else if(h.have.includes('uniforme')&&job.open(save)&&d<72&&(state.alert||0)<1&&!state.guiseTold){state.guiseTold=true;note('TENÉS EL UNIFORME EN LA MOCHILA · PONÉTELO ANTES DE ENTRAR',4)}
 if(d>120)state.guiseTold=false;
 const j=state.job;if(j){
  if(p.health<j.hp||p.attack||p.down||Math.hypot(p.x-j.x,p.z-j.z)>.5){state.job=null;note('LO DEJASTE A MEDIAS',1.4)}
  else{const was=Math.floor(j.t/1.1);j.t+=dt;if(Math.floor(j.t/1.1)>was){sound.play('hit',settings.volume*.28,p,p,{rate:j.id==='armas'?1.5:2});hearAt(state.foes,p.x,p.z,j.id==='armas'?5:3)}
   if(j.t>=j.need){state.job=null;
    if(j.id==='reja'){f.reja=true;setPlug('reja',false);note('LA REJA CEDIÓ · ADENTRO, SIN RUIDO',3);sfx('loot');breakIn('reja')}
    if(j.id==='muro'){f.fuse={x:-22.4,z:job.spots.muro.z,y:0,t:9};job.lose(save,'carga');warn('MECHA PRENDIDA · ALEJATE',3);cue()}
    if(j.id==='nafta')dryFuel(false);
    if(j.id==='armas'){f.armas=true;sfx('loot');breakIn(p.guise?'puerta':h.way||'puerta');if(h.stage==='in'){heistChoice();return}}
   }}}
 if(f.fuse&&(f.fuse.t-=dt)<=0){const g=f.fuse;f.fuse=null;if(g.big){f.empty=true;detonate(g,true);if(h.stage==='out')state.out.t=Math.min(state.out.t,2)}else{f.muro=true;setPlug('muro',false);detonate(g,false);breakIn('muro');h.clean=false;warn('EL MURO SE ABRIÓ · ENTRÁ AHORA',3)}}
 if(h.stage==='prep'&&job.open(save)&&h.have.length&&job.inside(p.x,p.z))breakIn(p.y<-.3?'tunel':p.guise?'puerta':'frente');
 if(h.stage==='in'||h.stage==='out')if(state.alert>=3)h.clean=false;
 if(h.stage==='in'&&d>job.FAR){job.fail(save);state.folkAt=0;note('EL DEPÓSITO SIGUE AHÍ · PODÉS VOLVER CUANDO QUIERAS',3.5)}
 if(h.stage==='out'){
  const o=state.out??={t:5,waves:0};if((o.t-=dt)<=0&&o.waves<job.WAVES){const v=quest.squadEntry({squad:0},p,[],state.data.solids,1);if(!v)o.t=3;else{o.t=32;if(!o.waves++){warn('VIERON EL DEPÓSITO · TE BUSCAN',3.5);cue();hearAt(state.foes,p.x,p.z,45)}for(const e of missionWorld.squad(v.spots,['elite','scout','patrol'],undefined,2)){e.march=true;e.ai.home=[p.x,p.z];e.ai.memory=9;e.ai.last=[p.x,p.z]}}}
  if(d>job.FAR&&!f.fuse){const r=job.finish(save);state.out=null;state.folkAt=0;if(save.follow==='golpe')save.follow='';if(r.choice==='mejores')engrave('vanguard',excel.roll('rifle',8));pace.tell(state.pace);sfx('loot');favour('mission');foe.hear(save,'golpe');
   note('GOLPE COMPLETO'+(r.clean?' · NADIE TE VIO':'')+' · +'+r.xp+' XP · '+materials(r.got),6);radio.say(state.radio??=radio.freshRadio(),tale.folk[0].name,job.after[r.choice],{urgent:true});saveSortie()}
 }
}
function heistCard(){
 const h=save.heist;if(!h.known)return null;const box=el('div','operationCard heistCard'),shut=!job.open(save);box.append(el('small','','EL GOLPE'),el('strong','','El arsenal del fuerte'));
 if(shut){box.append(el('p','invSub',h.stage==='done'?'Hecho. '+job.after[h.choice||'mejores']:'El fuerte ya es nuestro, y lo que había adentro también.'));return box}
 box.append(el('p','invSub','Tres maneras de entrar. Con una alcanza; con más, elegís en el momento. No hay apuro.'));
 for(const [k,t] of Object.entries(job.tools)){const has=h.have.includes(k),row=el('div','inventoryRow'),info=el('div'),b=el('button','',has?'LISTO':h.aim===k?'EN EL MAPA':'IR A BUSCARLO');info.append(el('strong',has?'rare-intel':'',(has?'✓ ':'')+t.way),el('small','',t.how),el('small','',has?t.fact:'Hace falta: '+t.name.toLowerCase()+'. '+t.where));b.disabled=has||h.aim===k;b.onclick=()=>{job.aimAt(save,k);aims.pick(save,'golpe');planChanged()};row.append(info,b);box.append(row)}
 if(h.have.length){const row=el('div','travelRow'),b=el('button','secondary',h.aim===job.FORT&&save.follow==='golpe'?'EL FUERTE ESTÁ EN EL MAPA':'MARCAR EL FUERTE');b.onclick=()=>{job.aimAt(save,job.FORT);aims.pick(save,'golpe');planChanged()};row.append(b);box.append(row)}return box;
}
// The uniform travels in the pack, and is put on by hand.
function guiseRow(){
 if(!save.heist.have.includes('uniforme')||!job.open(save))return null;const p=state.p,on=!!p.guise,far=Math.hypot(p.x,p.z+253)>72,row=el('div','inventoryRow'),info=el('div'),b=el('button','',on?'SACÁRTELO':'PONÉRTELO');
 info.append(el('strong','rare-intel','Uniforme de la guardia'),el('small','',far?'Sólo sirve cerca del fuerte: ahí conocen a esa gente.':'Caminá, no apuntes y no te arrimes a oficiales ni perros.'));b.disabled=!on&&(far||state.alert>0||!!p.horse||!!p.boat);b.onclick=()=>{if(on)takeOff();else putOn();cue();refreshInventory()};row.append(info,b);return row;
}
// ---- The commander ----
function rivalSquad(at,kind){
 const list=foe.guard[kind],spots=quest.freeSpots(state.data.solids,at[0],at[1],list.length+1,[2.4,3.6,4.8,6,7.4]);if(spots.length<list.length)return null;
 const crew=missionWorld.squad(spots,['elite','patrol','elite','patrol','scout','patrol'],undefined,2,'');crew.forEach((e,i)=>{if(i&&list[i-1])spec.specialize(e,list[i-1]);e.escort=true;e.ai.home=[e.x,e.z];e.yaw=Math.atan2(e.x-at[0],at[1]-e.z)});return foe.arm(crew[0],save);
}
function rivalPlace(kind){
 const p=state.p,w=save.world,solids=state.data.solids,fit=(x,z)=>{const d=Math.hypot(x-p.x,z-p.z);return d>85&&d<420};
 if(kind==='cerco'){const v=land.places.filter(v=>!w.places[v.id].free&&w.attack?.id!==v.id&&fit(v.x,v.z)).sort((a,b)=>(b.id==='fuerte')-(a.id==='fuerte')||Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];if(v)return {at:[v.x,v.z],name:asks.nice(v.name)}}
 const c=state.camps.filter(c=>c.occupied&&!c.cleared&&!(w.camps[c.id]>w.clock)).map(c=>campSites.find(s=>s.id===c.id)).filter(s=>s&&!s.water&&fit(s.x,s.z)).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];
 return c?{at:[c.x,c.z],name:asks.nice(c.name)}:null;
}
function dropRival(){const r=state.foes.find(e=>e.rival);if(r)state.foes=state.foes.filter(e=>!e.rival&&!(e.escort&&Math.hypot(e.x-state.p.x,e.z-state.p.z)>45))}
function updateRival(dt){
 const p=state.p,r=save.rival,m=r.mark,e=state.foes.find(e=>e.rival&&e.health>0);
 if(e?.leaving!==undefined){e.health=1;e.stun=1;e.rooted=.2;e.attack='';if((e.leaving-=dt)<=0)state.foes=state.foes.filter(o=>o!==e);return}
 const quiet=pace.room(state.pace)&&(state.alert||0)<1&&!save.world.attack&&!state.siege&&!state.holdout&&!save.camp.raid.until;
 if(state.captive){const c=state.captive,d=Math.hypot(c.x-p.x,c.z-p.z);if(d>110){state.friends=state.friends.filter(o=>o!==c);state.captive=null;foe.slips(save);radio.say(state.radio??=radio.freshRadio(),tale.folk[0].name,foe.titleOf(r)+' se soltó. Nadie se quedó a cuidarlo.',{urgent:true})}return}
 if(r.held){foe.slips(save);return}
 if(e){
  const d=Math.hypot(e.x-p.x,e.z-p.z);if(d<36&&!e.met&&lineClear(state.data.solids,p.x,p.y+1.5,p.z,e.x,e.y+1.4,e.z)){e.met=true;pace.tell(state.pace);warn(e.title.toUpperCase()+' · ACÁ ESTÁ',3.5);cue();shout(e,foe.words[e.meeting][0])}
  if(d>(e.meeting==='caza'?105:120)){dropRival();if(e.meeting==='caza'){foe.wait(save,600);note('LE PERDISTE EL RASTRO A '+e.title.toUpperCase(),3)}}
  return;
 }
 if(m){
  if(foe.expire(save)){if(save.follow==='rival')save.follow='';state.folkAt=0;note(foe.titleOf(r).toUpperCase()+' YA SE FUE',3);saveSortie();return}
  const d=Math.hypot(m.x-p.x,m.z-p.z);if(d<92&&d>42){const who=rivalSquad([m.x,m.z],m.kind);if(who)who.meeting=m.kind}
  // Already on the spot, with nobody there: he walks in with his escort.
  else if(d<=42&&(state.lateAt=(state.lateAt??3)-dt)<=0){state.lateAt=3;const v=quest.squadEntry({squad:0},p,[],state.data.solids,1),who=v&&rivalSquad(v.spots[0],m.kind);if(who){who.meeting=m.kind;for(const o of state.foes)if(o.rival||o.escort){o.march=true;o.ai.home=[m.x,m.z];o.ai.rest=0}}}return;
 }
 if((state.rivalAt=(state.rivalAt??20)-dt)>0)return;state.rivalAt=4;
 if(state.coming){// He said that he was coming: now he arrives, unless there is nowhere to come from.
  if((state.coming-=4)>0)return;if(p.boat||sheltered(p.x,p.z)||(state.alert||0)>2){state.coming=8;return}
  const v=quest.squadEntry({squad:0},p,[],state.data.solids,1),who=v&&rivalSquad(v.spots[0],'caza');if(!who){state.coming=4;return}
  state.coming=0;who.meeting='caza';for(const o of state.foes)if(o.rival||o.escort){o.march=true;o.marching=true;o.ai.home=[p.x,p.z];o.ai.memory=12;o.ai.last=[p.x,p.z];o.ai.rest=0}return;
 }
 if(!quiet||p.boat||state.scene&&state.scene.stage!=='leave'||state.missions?.active)return;
 const line=foe.voice(save);if(line){radio.say(state.radio??=radio.freshRadio(),line.who,line.text,{urgent:true});pace.tell(state.pace);store();return}
 const kind=foe.due(save,land.freed(save.world).length);if(!kind)return;
 if(kind==='caza'){if(sheltered(p.x,p.z)||homes().some(h=>Math.hypot(h[0]-p.x,h[1]-p.z)<70))return;radio.say(state.radio??=radio.freshRadio(),foe.titleOf(r),foe.hunt[r.lost%2],{urgent:true});warn(foe.titleOf(r).toUpperCase()+' VIENE POR VOS · BUSCÁ DÓNDE CUBRIRTE',5);cue();pace.tell(state.pace);state.coming=36;return}
 const at=rivalPlace(kind);if(!at){foe.wait(save,60);return}
 foe.announce(save,kind,at.at,at.name);radio.say(state.radio??=radio.freshRadio(),tale.folk[0].name,foe.radioNews[kind](r,at.name),{urgent:true});aims.add(save,'rival',state.targets||[]);state.folkAt=0;pace.tell(state.pace);saveSortie();
}
// Down, but not dead: smoke and his own people, or nobody at all.
function rivalFalls(){
 const e=state.foes.find(e=>e.rival&&e.health<=0);if(!e)return;if(e.leaving!==undefined){e.health=1;return}
 // No single blow skips an act: he is always fought through to the end.
 const act=e.boss?.act||1;if(act<3){e.health=Math.round(e.maxHP*(act===1?.6:.3));return}
 const step=save.rival.beaten,end=foe.fall(save),p=state.p;e.health=1;e.attack='';if(save.follow==='rival')save.follow='';state.folkAt=0;state.zones=[];
 const id='rival-'+Math.round(save.world.clock);state.caches.push({...spoils(e,{id,name:inv.gear[foe.trophy[step]].name,gear:foe.trophy[step],size:2,rarity:'epic',ammo:24,grenades:1,loot:{...foe.pay[step]}},peril.dangerAt(e.x,e.z)+2),dropped:true,x:e.x+Math.cos(e.yaw)*1.7,z:e.z+Math.sin(e.yaw)*1.7,y:e.y});
 save.xp=(save.xp||0)+foe.xp[step];tellHabits(habit.forget(save.world.habits));favour('chief');heat.addHeat(state.pressure,'chief');pace.tell(state.pace);shout(e,foe.words[['visita','caza','cerco'][step]][1]);sfx('loot');
 if(end==='escape'){e.leaving=.9;for(let i=0;i<5;i++)state.blasts.push({x:e.x+Math.cos(i*1.26)*1.1,y:e.y-.1,z:e.z+Math.sin(i*1.26)*1.1,age:.2,life:5+i*.3,max:5+i*.3,cloud:true});note(e.title.toUpperCase()+' ESCAPÓ HERIDO · DEJÓ SU EQUIPO · +'+foe.xp[step]+' XP',5)}
 else{state.foes=state.foes.filter(o=>o!==e);const c=makeTraveller(null,{x:e.x,z:e.z,yaw:e.yaw,rest:'sit',title:e.title},actor,1,{...enemyLook(e),vest:'sin',kit:'sin',head:'pelo',face:'sin'});c.y=e.y;c.prisoner=true;state.captive=c;state.friends.push(c);note(e.title.toUpperCase()+' SE RINDIÓ · VOS DECIDÍS · +'+foe.xp[step]+' XP',6)}
 saveSortie();
}
function rivalMenu(){
 const v=foe.talk(save);talkPanel(v.title,()=>({...v,rows:v.rows.map(r=>({...r,ok:true,go(){
  if(!r.id){play();return}const c=state.captive,say=foe.decide(save,r.id);state.captive=null;state.folkAt=0;
  if(r.id==='ir'){c.rest='';c.rising=.7;c.freeAt=0;c.walking=true}else state.friends=state.friends.filter(o=>o!==c);
  play();radio.say(state.radio??=radio.freshRadio(),tale.folk[0].name,say,{urgent:true});note(r.id==='pueblo'?'LO LLEVAN LOS VECINOS · POR UN BUEN TIEMPO NADIE ORDENA ATAQUES':'SE VA CAMINANDO, SIN ARMA',5);pace.tell(state.pace);saveSortie()}}))}));
}
function tickPrisoner(dt){for(const c of state.friends)if(c.prisoner){if(c.walking){walkOff(c,state.p,state.data.solids,dt);if(Math.hypot(c.x-state.p.x,c.z-state.p.z)>45)c.gone=true}else{c.vx=c.vz=0;tickActor(c,dt,state.data.solids,{x:0,z:0})}}state.friends=state.friends.filter(c=>!(c.prisoner&&c.gone===true))}
function folkMenu(id){
 state.panel=null;state.folkOpen=id;state.firstTalk=tale.meet(save,id);store();menu('',true);const f=tale.folkOf(id);$('panelTitle').textContent=f.name.toUpperCase()+' · '+f.trade.toUpperCase();$('baseTabs').hidden=true;$('raidReport').hidden=true;showPane('folkPane');$('overlay').classList.add('talking');refreshFolk();
}
function serveFolk(id){
 const p=state.p,b=tale.bond(save,id),got=tale.serve(save,id,p);if(!got)return;const s=tale.folkOf(id).service;
 if(s==='heal'){p.health=p.maxHP;state.meds=Math.max(state.meds,3+b)}
 if(s==='ammo'){arms.stow(p,30+20*b);state.grenades=nade.CARRY;state.c4=toss.CHARGES}
 if(s==='pass'){state.pressure=heat.freshPressure();state.pace=pace.freshPace()}
 if(s==='meal'&&state.mode==='raid')p.maxHP=Math.max(p.maxHP,100+baseSys.baseBonus(save).hp+tale.mealBonus(save)),p.health=p.maxHP;
 state.folkSaid={marks:'Mirá el mapa: '+got+'. Los marqué en violeta.',heal:'Listo. Tratá de no volver tan pronto.',ammo:'Cargado. Contá los tiros, no los errores.',wall:got+' quedó con barricadas nuevas.',pass:'Con esto pasás. No levantes la vista y no corras.',train:'Otra vez. Bien. Mañana seguimos.',meal:'Comé tranquilo, que está caliente.',meeting:'Hablamos todos. La próxima los va a encontrar juntos.',lookout:'Desde arriba la veo. Mirá el mapa: te la marco mientras ande.',mill:'Ahí tenés. Las bolsas van para el campamento.',hull:'Le agregué cuadernas. Ahora carga más y sigue sin hacer ruido.'}[s]||'';sfx('loot');saveSortie();
}
function crossBy(l){
 if(!postOpen()||state.mode!=='raid'||tale.bond(save,'juana')<1||!tale.pay(save,tale.services.boat.cost))return;boat.leave(state.p);getDown(state.p);const p=state.p,[x,z]=quest.freeSpots(state.data.solids,l.x,l.z,1,[.6,1.6,2.6])[0]||[l.x,l.z];
 Object.assign(p,{x,z,y:0,vx:0,vy:0,vz:0});resetPose(p);state.camera=null;state.friends=state.friends.filter(c=>!c.villager);state.worldAt=state.folkAt=0;saveSortie();play();note(l.name.toUpperCase(),2.5);
}
// What can be paid with: the pack goes first, the camp's store covers the rest.
const fundsText=()=>(state.run?'En la mochila: '+materials(inv.totals(state.run))+' · ':'')+'En el campamento: '+materials(save.stock);
function stowLine(line,open){
 const r=state.run,n=inv.used(r);if(state.mode!=='raid'||!r)return;
 line('Dejar la carga',n?'Tu mochila: '+n+' de '+r.capacity+' espacios. Lo que entregues acá llega al campamento y te libera el lugar.':'Tu mochila está vacía.','DEJAR TODO',open&&n>0,()=>{const got=inv.stow(save);if(got){state.folkSaid='Dejá, que yo me encargo de que llegue.';sfx('loot');saveSortie()}});
}
function refreshFolk(){
 if(state.panel&&!state.folkOpen){refreshTalk();return}const id=state.folkOpen,box=$('folkPane');box.replaceChildren();if(!id)return;const f=tale.folkOf(id),q=tale.questOf(save,id),s=tale.status(save,id),b=tale.bond(save,id),open=postOpen();
 const act=fn=>()=>{fn();if(state.run)state.bag=inv.totals(state.run);store();padMenu.reset();refreshBase();refreshFolk()},say=t=>box.append(el('p','folkSays','“'+t+'”')),line=(name,text,label,ok,fn)=>{const row=el('div','inventoryRow'),info=el('div'),btn=el('button','',label);info.append(el('strong','',name),el('small','',text));btn.disabled=!ok;btn.onclick=act(fn);row.append(info,btn);box.append(row)};
 const told=!state.folkSaid&&!state.firstTalk&&b>0&&s==='offer';say(state.folkSaid||(state.firstTalk||!b&&s==='offer'?f.story:s==='none'?f.bye:s==='ready'?'¿Ya está? Sabía que podía contar con vos.':s==='active'?'¿Cómo venís con lo que te pedí?':q.text));state.folkSaid='';state.firstTalk=false;
 if(q){const pays=[materials(q.reward),q.gear?inv.gear[q.gear].name:'',(60+40*b)+' XP'].filter(t=>t&&t!=='Sin materiales').join(' · ');
  if(s==='offer')line(q.title,[told?'':q.text,q.cost?'Hacen falta '+materials(q.cost)+'.':'','Recompensa: '+pays].filter(Boolean).join(' '),'ACEPTAR',true,()=>{tale.accept(save,id);state.folkSaid=joined(id,'Cuidate, y volvé.');cue()});
  else line(q.title,tale.taskText(save,id)+(q.cost?' · '+materials(q.cost):'')+' · Recompensa: '+pays,s==='ready'?'ENTREGAR':save.follow===id?'MARCADO EN EL MAPA':'SEGUIR EN EL MAPA',s==='ready'||save.follow!==id,()=>{if(s!=='ready'){aims.pick(save,id);state.folkAt=0;cue();return}const done=tale.complete(save,id);if(done){state.folkSaid=done.last?f.bye:'Gracias. Esto no me lo olvido.';state.folkAt=0;refreshInventory();sfx('loot')}});
 }
 if(!b)box.append(el('p','invSub','Oficio: '+tale.services[f.service].name+'. '+tale.serviceText(save,id)+'. Se abre con el primer favor.'));
 else if(f.service==='forge')for(const slot of ['blade','rifle','side']){const gun=save.loadout[slot]&&state.run?.equipped[slot]||save.loadout[slot],now=up.enhanced(save,gun),c=tale.forgePrice(save,gun);line(now.name,c?'Daño '+now.damage+' → '+up.plusDamage(inv.gear[gun].damage,now.plus+1)+' · '+materials(c)+(up.workshopFor(now.plus+1)>Math.max(b-1,save.levels.workshop||0)?' · Pide más favores o un taller mejor':''):'No se puede mejorar más',c?'MEJORAR A +'+(now.plus+1)+oddsText(gun):'MÁXIMO',open&&tale.canForge(save,gun),()=>{const done=tale.forge(save,gun);if(done){forged(gun,done);train('herreria',45);if(state.mode==='raid'){state.run.rifle=up.enhanced(save,state.run.equipped.rifle);state.run.blade=up.enhanced(save,state.run.equipped.blade);state.p.bladePlus=state.run.blade.plus;state.p.bladeDamage=state.run.blade.damage;armUp()}else armUp();sfx('clash')}})}
 else if(f.service==='boat'){box.append(el('small','rare-intel','CRUZAR A · '+materials(tale.services.boat.cost)));const row=el('div','travelRow');for(const l of tale.landings.slice(0,1+b)){const btn=el('button','secondary',l.name);btn.disabled=!open||state.mode!=='raid'||!inv.afford(save,tale.services.boat.cost);btn.onclick=()=>crossBy(l);row.append(btn)}box.append(row)}
 else{const v=tale.services[f.service],afford=inv.afford(save,v.cost),away=v.field&&state.mode!=='raid',spent=f.service==='train'&&save.help.train>=tale.today(save.world)||f.service==='wall'&&!tale.weakest(save.world)||f.service==='meeting'&&!save.world.tide||f.service==='marks'&&!tale.nearestTaken(save.world,state.p)||f.service==='hull'&&(save.help.hull||0)>=b;
  line(v.name,tale.serviceText(save,id)+' · '+materials(v.cost)+(away?' · Cuando estés afuera del campamento':spent?' · Por hoy no hace falta':''),'PEDIR',open&&afford&&!away&&!spent,()=>serveFolk(id))}
 errandLine(id,line);stowLine(line,open);box.append(el('p','invSub','Confianza '+'●'.repeat(b)+'○'.repeat(3-b)+' · '+fundsText()));
}
function folkCard(){
 const box=el('div','operationCard'),list=el('ul'),known=tale.folk.filter(f=>save.folk[f.id].met);box.append(el('small','','VECINOS · '+known.length+' DE '+tale.folk.length),el('strong','','Gente que conocés'));
 for(const f of known){const q=tale.questOf(save,f.id),s=tale.status(save,f.id),at=tale.whereIs(save,f.id);list.append(el('li',s==='none'?'done':'',f.name+', '+f.trade.toLowerCase()+' · '+(at==='campamento'?'en el campamento':land.placeOf(at)?.name||'')+(s==='none'?' · amigo de la casa'.replace('amigo',f.slim?'amiga':'amigo'):s==='offer'?' · tiene algo para pedirte':' · '+q.title+': '+tale.taskText(save,f.id))))}
 for(const id of home.ids){const at=home.where(save.world,id),v=home.people[id];if(at&&save.world.saved[id].met)list.append(el('li',home.ready(save.world,id)?'':'done',v.name+', '+v.trade.toLowerCase()+' · '+(at===home.CAMP?'en el campamento':land.placeOf(at).name)+' · '+(v.slim?'la':'lo')+' sacaste del Casco'+(home.ready(save.world,id)?' · te guardó algo':'')))}
 if(!known.length)list.append(el('li','','Hablá con Silvio, junto al fogón del campamento'));box.append(list);return box;
}
function updateRaise(dt){
 const w=save.world,p=state.p,here=land.places.find(v=>{const z=v.zone;return p.x>z.minX&&p.x<z.maxX&&p.z>z.minZ&&p.z<z.maxZ});state.here=here||null;state.siegeInfo=null;
 if(!here||w.places[here.id].free){state.raise=null;return}
 const q=state.siegeInfo=land.siege(w,here.id,state.foes,headcount(here.id));if(state.raise?.id!==here.id)state.raise={id:here.id,time:(state.raised||={})[here.id]||0};const r=state.raise;r.ready=q.ready;
 const near=q.ready&&p.health>0&&p.y<1.2&&Math.hypot(p.x-here.x,p.z-here.z)<land.MAST;
 // What is already hoisted stays hoisted: walking off only pauses it.
 r.near=near;if(near)state.raised[here.id]=r.time+=dt;
 if(r.time<land.RAISE)return;
 const ev=land.liberate(w,here.id);state.folkAt=0;state.raise=null;delete state.raised[here.id];save.xp+=150;for(const [k,n] of Object.entries({metal:6,circuits:4,supplies:6}))save.stock[k]+=n;
 hearAt(state.foes,p.x,p.z,40);worldEvent(ev);sfx('loot');saveSortie();
}
// Bodies come and go out of sight only.
function repopulate(){
 const w=save.world,p=state.p,far=(v,d)=>Math.hypot(v.x-p.x,v.z-p.z)>d,here=new Set(state.foes.map(e=>e.spawnKey));
 for(const v of people)if(!here.has(v.key)&&!land.absent(w,v.key,v.zone)&&far(v.key.startsWith('j:')&&gossip.chiefAway(w,v.key.slice(2))||v,75)){delete w.dead[v.key];state.foes.push(enlist(v))}
 state.foes=state.foes.filter(e=>e.spawnKey||e.camp||e.vow&&state.missions?.active?.crew?.includes(e)||e.siege||e.marching||e.afloat&&state.launch?.crew.includes(e)||!far(e,125));
 for(const c of state.camps)if(c.cleared&&!(w.camps[c.id]>w.clock)&&far(campSites.find(s=>s.id===c.id),90)){c.cleared=false;if(state.campSeen===c.id)state.campSeen='';state.foes.push(...campCrews([c]))}
 for(const c of state.caches)if(c.dropped)c.age=(c.age||0)+1;state.caches=state.caches.filter(c=>!(c.age>480&&far(c,45)));
 const have=new Set([...state.caches,...state.run.cargo].map(c=>c.id));for(const c of boxes())if(!have.has(c.id)&&far(c,60))state.caches.push(c);
 for(const v of land.places){
  const d=Math.hypot(v.x-p.x,v.z-p.z),mine=state.friends.some(c=>c.villager===v.id);
  if(!w.places[v.id].free||d>110){if(mine)state.friends=state.friends.filter(c=>c.villager!==v.id)}
  else if(!mine&&d<85)state.friends.push(...makeNeighbors({...v,level:w.places[v.id].level},Math.min(7,3+w.places[v.id].level),state.data.solids,actor));
 }
}
// Two neighbours talking near the player are overheard, from time to time.
function updateTalk(){
 if((state.townTalk||0)>state.time||state.bark?.life>0||(state.alert||0)>=1)return;const c=state.friends.find(c=>c.daily?.on&&c.daily.to?.act==='chat'&&c.daily.at>1&&Math.hypot(c.x-state.p.x,c.z-state.p.z)<9);if(!c)return;
 state.townTalk=state.time+45;speak(c,daily.words[state.townLine=((state.townLine??-1)+1)%daily.words.length]);
}
function updateWorld(dt){
 if(!state.run)return;const w=save.world;
 updateRoads(dt);updateSiege(dt);worldEvent(land.tickWorld(w,dt,{fighting:!!state.siege||state.trek?.kind==='column'&&state.trek.held,room:pace.room(state.pace)&&!save.camp.raid.until,warning:240+baseSys.baseBonus(save).seconds}));updateRaise(dt);
 updateCampRaid(dt);const tense=state.alert>1||!!state.siege?.left||!!state.holdout?.left;village.grow(save,dt);updateFolk(dt,tense);updateScene(dt);updateRival(dt);updateMarsh(dt);tickPrisoner(dt);updateHeist(dt);if(!running)return;const p=state.p;for(const c of state.friends)if(c.daily&&(c.armed||c.hurt>0||c.crew||c.leaving||c.guest||c.met||c.preso||state.prep&&state.works?.id===c.villager))daily.drop(c);for(const c of state.friends)if(c.villager&&!c.folk&&!c.settler&&!c.asker&&!c.saved&&!c.pub&&!c.keeper&&!c.met&&!c.prisoner&&!c.preso&&!c.crew&&!c.leaving&&!c.guest){
  if(state.prep&&!tense&&state.works?.id===c.villager){const mates=state.friends.filter(m=>m.villager===c.villager&&!m.armed&&!(m.hurt>0)&&!m.guest),was=c.duty,r=bul.help(c,state.works.list,mates,state.data.solids,dt,builders());if(r){if(r==='done')workDone(c.duty||was);continue}}
  if(daily.tick(c,land.placeOf(c.villager),state.data,state.friends.filter(m=>m.villager===c.villager),dt,{danger:tense,hour:hourAt(w.clock),rain:sky.rain,p}))continue;tickNeighbor(c,state.data.solids,dt,tense)}updateTalk();updateWorks(dt);updateTown(dt,tense||state.prep);
 if(state.radio&&radio.tickRadio(state.radio,dt,state.alert>1))sound.radio?.(settings.volume);{const far=t=>t?Math.hypot(t.x-state.p.x,t.z-state.p.z):Infinity,t=far((state.trucks||[]).find(t=>!t.halted)),l=state.launch&&!state.launch.adrift?far(state.launch):Infinity;t<48||t<l?sound.motor?.(settings.volume,t):sound.motor?.(settings.volume,l,true)}
 updateTrail(dt);if((state.worldAt=(state.worldAt||0)-dt)<=0){state.worldAt=1;syncTowns();repopulate();kitUp();warnDanger();introduce()}
 if((state.saveAt=(state.saveAt||0)-dt)<=0){state.saveAt=6;saveSortie()}
}
function placeLabel(){
 const w=save.world,p=state.p,a=w.attack,h=state.here,s=state.siege;
{const c=state.holdout;if(c)return c.calm?'RECHAZADOS · REVISÁ LO QUE DEJARON · '+Math.ceil(c.calm):state.prep?prepText(c):'DEFENDÉ EL CAMPAMENTO'+(c.wave&&c.waves>1?' · '+c.wave+'/'+c.waves:'')+(c.left?' · QUEDAN '+c.left+lastOne(c):'')+(g=>g?.used&&g.closed?' · TRANQUERA '+Math.ceil(100*g.hp/g.max)+' %':'')(fort.gateOf(state.data.barriers));if(save.camp.raid.until)return 'VAN AL CAMPAMENTO · '+clockText(raids.left(save))+' · '+Math.round(Math.hypot(baseSys.CAMP.x-p.x,baseSys.CAMP.z-p.z))+' m'}
 if(s&&state.prep)return prepText(s);
 if(s)return 'DEFENDÉ '+land.placeOf(s.id).name+' · OLEADA '+Math.max(1,s.wave)+'/'+s.waves+(s.left?' · QUEDAN '+s.left+lastOne(s):'');
 if(a&&state.prep&&state.trek?.kind!=='column')return prepText()+' · LLEGAN EN '+clockText(Math.max(0,a.until-w.clock));
 if(a){const v=land.placeOf(a.id);return 'VAN A '+v.name+' · '+clockText(a.until-w.clock)+' · '+Math.round(Math.hypot(v.x-p.x,v.z-p.z))+' m'}
 if(!h)return '';if(w.places[h.id].free)return h.name+' LIBRE · NIVEL '+w.places[h.id].level;
 const q=state.siegeInfo,r=state.raise;if(!q)return '';if(!q.ready)return h.name+' · '+[q.chief?'FALTA EL JEFE':'',q.left?'QUEDAN '+q.left:''].filter(Boolean).join(' · ');
 return r?.near?'IZANDO LA BANDERA · '+Math.round(r.time/land.RAISE*100)+' %':r?.time>0?'BANDERA A MEDIO IZAR · VOLVÉ AL MÁSTIL · '+Math.round(Math.hypot(h.x-p.x,h.z-p.z))+' m':'IZÁ LA BANDERA · '+Math.round(Math.hypot(h.x-p.x,h.z-p.z))+' m';
}
const postOpen=()=>state.alert<2&&!state.siege&&!state.holdout?.left;
// Banking closes the outing and opens the next one on the spot.
function bankHere(){
 if(!postOpen())return;const p=state.p,bonus=baseSys.baseBonus(save),perks=rpg.perks(save),hand=state.run?.hand;closeRun(true);
 state.run=inv.begin(save);if(hand)state.run.hand=hand;state.run.before=plans.before(save.world);outfitRun();armUp();state.trail=road.freshTrail();state.bag=empty();state.pressure=heat.freshPressure();state.pace=pace.freshPace();state.coach=coach.freshCoach();state.opGoals=camp.pending(save,state.run);
 p.health=p.maxHP;p.armor=Math.max(p.armor,bonus.armor+perks.armor+state.run.armor);p.moreAmmo=bonus.ammo+p.kit.reserve;p.reserve=arms.carryOf(p);state.run.spare=undefined;state.meds=Math.max(2,state.meds);state.grenades=Math.max(2,state.grenades);state.c4=Math.max(2,state.c4||0);
 saveSortie();sfx('loot');
}
function travel(id){
 if(state.mode==='raid'&&!postOpen())return;state.folkAt=0;if(id==='refugio'){finish(true,'');return}
 if(!save.world.places[id]?.free)return;if(state.mode==='base')startRaid()
 const v=land.placeOf(id),p=state.p,[x,z]=quest.freeSpots(state.data.solids,v.x,v.z+2,1,[.8,1.6,2.4])[0]||[v.x,v.z+2];Object.assign(p,{x,z,y:0,vx:0,vy:0,vz:0,yaw:0});resetPose(p);state.camera=null;state.friends=state.friends.filter(c=>!c.villager);state.worldAt=0;state.saveAt=0;play();note(v.name,2);
}
function travelButtons(box,from){
 const row=el('div','travelRow');if(from)row.append(Object.assign(el('button','secondary','CAMPAMENTO'),{onclick:()=>travel('refugio')}));
 for(const v of land.freed(save.world))if(v.id!==from)row.append(Object.assign(el('button','secondary',v.name),{onclick:()=>travel(v.id)}));
 if(row.childNodes.length)box.append(el('small','rare-intel','VIAJAR A'),row);
}
function refreshPost(){
 const id=state.post,box=$('postPane'),p=save.world.places[id];box.replaceChildren();if(!p)return;const open=postOpen(),up1=land.upkeep(p),got=land.income(p),again=f=>()=>{f();if(state.run)state.bag=inv.totals(state.run);store();refreshPost()};
 const line=(name,text,label,ok,act)=>{const row=el('div','inventoryRow'),info=el('div'),b=el('button','',label);info.append(el('strong','',name),el('small','',text));b.disabled=!ok;b.onclick=again(act);row.append(info,b);box.append(row)};
 if(!open)box.append(el('p','invSub','Hay enemigos cerca: despejá la zona para usar el puesto.'));
 line('Guardar y descansar','Asegura '+(state.run?.cargo.length||0)+' objetos, cura y repone. La alerta baja.','GUARDAR',open,bankHere);
 stowLine(line,open);
 line('Aporte de los vecinos',Math.floor(p.store)?materials(got):'Todavía están juntando','RECIBIR',open&&Math.floor(p.store)>0,()=>land.collect(save,id)&&sfx('loot'));
 line('Reconstruir · nivel '+p.level+' de '+land.TOP,up1?town.steps[p.level+1]+'. Más aporte y mejor defensa · '+materials(up1):'Está en su mejor momento','MEJORAR',open&&!!up1&&inv.afford(save,up1),()=>{if(land.rebuild(save,id)){syncTowns();state.friends=state.friends.filter(c=>c.villager!==id);sfx('loot')}});
 land.deals.forEach((d,i)=>line('Trueque',materials(d.give)+' por '+materials(d.get),'CAMBIAR',open&&inv.afford(save,d.give),()=>land.trade(save,i)&&sfx('loot')));
 box.append(el('p','invSub',fundsText()+' · Si los atacan y no estás, aguantan '+Math.round(land.militia(save.world,id)*100)+' de cada 100 veces.'));
 if(open)travelButtons(box,id);
}
function postMenu(id){state.post=id;menu();$('panelTitle').textContent=land.placeOf(id).name+' · PUESTO VECINAL';showPane('postPane');refreshPost()}
// ---- What this outing is for
function planCard(){
 const box=el('div','operationCard planCard'),p=save.plan,k=p&&plans.kinds[p.kind];
 if(p){
  box.append(el('small','','PLAN DE SALIDA'),el('strong','',k.name+' · '+p.label),el('p','invSub',k.how+' '+k.risk),el('small','rare-intel','Al volver: '+materials(plans.wage(p))+' · '+k.effect));
  const row=el('div','travelRow'),b=el('button','secondary','DEJAR ESTE PLAN');b.onclick=()=>{plans.drop(save);planChanged()};row.append(b);box.append(row);return box;
 }
 box.append(el('small','','PLAN DE SALIDA'),el('strong','','¿A qué salís hoy?'),el('p','invSub','Elegí uno, o cruzá la tranquera sin plan y andá por donde quieras.'));
 for(const o of plans.offers(save,baseSys.refugeGate)){
  const k=plans.kinds[o.kind],row=el('div','inventoryRow'),info=el('div'),b=el('button','','ELEGIR');
  info.append(el('strong','',k.name+' · '+o.label),el('small','',k.how),el('small','planRisk','Peligro '+o.danger+' · '+k.risk),el('small','rare-intel','Al volver: '+materials(o.pay)+' · '+k.effect));
  b.onclick=()=>{plans.choose(save,o);joined('plan');planChanged()};row.append(info,b);box.append(row);
 }
 return box;
}
function planChanged(){state.folkAt=0;store();refreshInventory();sfx('ui')}
// Three ways of starting: quiet, loud, or after somebody who is waiting.
function beginPlan(fresh){
 const p=state.p,q=save.plan;state.planGuard=false;state.home=null;if(!q)return;
 if(!q.done&&!plans.possible(save.world,q)){plans.drop(save);note('EL PLAN YA NO VA · ELEGÍ OTRO EN LA RADIO',4);return}
 if(q.kind==='asalto'&&fresh&&!q.done){heat.addHeat(state.pressure,'extraction');state.pressure.heat=Math.max(state.pressure.heat,heat.steps[1]);state.pressure.level=state.pressure.max=heat.levelOf(state.pressure.heat);state.grenades=Math.min(nade.CARRY,state.grenades+1);state.meds++}
 note('PLAN · '+plans.kinds[q.kind].name.toUpperCase()+' · '+plans.headline(q).toUpperCase(),4.5);
}
function updatePlan(dt){
 const p=state.p,q=save.plan;if(!q)return;
 if(q.kind==='caceria'&&!q.done){
  const boss=state.foes.find(e=>e.chief===q.id&&e.health>0);if(boss){q.x=boss.x;q.z=boss.z}
  if(boss&&!state.planGuard&&Math.hypot(boss.x-p.x,boss.z-p.z)<85){
   const spots=quest.freeSpots(state.data.solids,boss.x,boss.z,plans.GUARDS,[2.2,3.2,4.4]);state.planGuard=true;
   for(const e of missionWorld.squad(spots,['elite','elite'],undefined,boss.level>5?2:1,'')){e.ai.home=[e.x,e.z]}
  }
 }
 const ev=plans.tickPlan(save,dt,{alert:state.alert||0,x:p.x,z:p.z,camps:state.camps,fell:state.run.chiefs});if(!ev)return;
 if(ev==='loud')warn('TE DESCUBRIERON · EL PLAN PAGA LA MITAD',3);
 else{state.folkAt=0;note('PLAN CUMPLIDO · VOLVÉ AL CAMPAMENTO O A UN PUESTO PARA COBRAR',5);sfx('loot');saveSortie()}
}
// The outing told in a few lines, without stopping the game.
function tellHome(dt=0){
 const h=state.home,box=$('homeHud');if(h)h.left-=dt;const on=!!h&&h.left>0;if(box.hidden===on)box.hidden=!on;
 if(on&&box.dataset.key!==h.key){box.dataset.key=h.key;box.replaceChildren(el('small','','QUÉ CAMBIÓ CON ESTA SALIDA'),...h.lines.map(t=>el('div','',t)))}
}
function homecoming(plan,list,r){
 const lines=[];
 if(plan?.got)lines.push('✓ '+plan.name+': '+materials(plan.got)+' · +'+plan.xp+' XP',plan.effect);
 else if(plan?.open)lines.push('Tu plan sigue en pie: '+plan.name.toLowerCase()+' en '+plan.label);
 lines.push(...list);if(!list.length&&!plan?.got)return null;
 return {lines:lines.slice(0,6),left:11,key:String(state.time)+lines.length};
}
function provinceCard(){
 const w=save.world,box=el('div','operationCard'),list=el('ul');box.append(el('small','','LA PROVINCIA · DÍA '+land.day(w)+(w.tide?' · OFENSIVA '+w.tide:'')),el('strong','',land.freed(w).length+' de '+land.places.length+' lugares libres'));
 for(const v of land.places){const p=w.places[v.id];list.append(el('li',p.free?'done':'',(p.free?'⚑ ':'○ ')+v.name+(w.attack?.id===v.id?' · BAJO ATAQUE':p.free?' · nivel '+p.level:' · ocupada')))}
 box.append(list);if(save.rival.known===true)box.append(el('p','invSub',foe.titleOf(save.rival).toUpperCase()+' · '+(save.rival.beaten?'lo venciste '+save.rival.beaten+(save.rival.beaten>1?' veces':' vez')+' y se escapó':'manda la ocupación y ya sabe que existís')));travelButtons(box,'');return box;
}
// The map changes between versions: whatever was saved inside a wall, or on a
// roof that is gone, comes back to the nearest free ground.
function onGround(o){
 const {solids}=state.data;if(blocked(solids,o.x,o.z,o.y,.34)||o.y-floorAt(solids,o.x,o.z,o.y)>.6){const [x,z]=quest.freeSpots(solids,o.x,o.z,1,[.8,1.6,2.6,4,6,9])[0]||district.spawn;Object.assign(o,{x,z,y:0})}
 o.y=Math.min(o.y,floorAt(solids,o.x,o.z,o.y));
}
function startRaid(keepPosition=false,alarm=false){state.toss=null;state.charges=[];state.absent=[];state.hideAt=null;fort.ready(state.data.barriers,save);clearRoads();state.radio=radio.freshRadio();doors.resetDoors(state.data.doors,state.data.solids);state.fishing=null;state.rods??=rod.rods(state.data.solids);const back=save.world.sortie;save.world.watch=save.levels.mangrullo||0;state.scene=null;state.panel=null;state.captive=null;state.coming=0;resetHeist();job.fail(save);state.rivalAt=20;state.debtAt=30;save.wayside.next=Math.max(save.wayside.next,save.world.clock+60);state.siege=null;state.holdout=null;state.raise=null;state.here=null;state.worldAt=0;state.saveAt=1;context=null;hush();state.mode='raid';state.alert=0;state.combo=combo.freshCombo();state.p.styleBonus=0;if(!keepPosition)state.camera=null;state.fallen=[];state.friends=keepPosition?state.friends.filter(c=>c.folk||c.settler||c.crew):[];state.folkAt=0;state.report=null;state.run=back?.run||inv.begin(save);let run=state.run;inv.sortGuns(run.equipped);run.hand??=back?'rifle':state.hand||'rifle';run.before??=plans.before(save.world);outfitRun();let bonus=baseSys.baseBonus(save),perks=rpg.perks(save);if(!keepPosition)state.p=actor(...district.spawn);let p=state.p;p.maxHP=p.health=100+bonus.hp+tale.mealBonus(save);p.armor=bonus.armor+perks.armor+run.armor;p.maxEnergy=p.energy=100+bonus.energy+perks.energy;kitUp();p.energy=p.maxEnergy;p.mag=p.ammo=run.rifle.mag;p.rifleDamage=run.rifle.damage;p.rifleName=run.rifle.name;p.gun=run.rifle.gun||'carbine';p.fireGap=0;p.shotWait=0;p.rifleId=inv.gunOf(run.equipped,run.hand);p.gunSpread=run.rifle.spread;p.gunKick=run.rifle.kick;p.falloff=run.rifle.falloff;p.agile=!!run.rifle.agile;p.muzzleSide=undefined;refit();p.ammo=p.mag;p.reserve=arms.carryOf(p);p.look=save.look;state.grenades=2;state.grenadesOut=[];state.blasts=[];state.campSeen='';state.missions=quest.freshMissions();state.pressure=heat.freshPressure();state.pace=pace.freshPace();state.coach=coach.freshCoach();state.opGoals=camp.pending(save,run);state.camps=openCamps(land.epoch(save.world));for(const c of state.camps)c.cleared=save.world.camps[c.id]>save.world.clock;p.bladeName=run.blade.name;p.bladeId=run.equipped.blade;p.bladePlus=run.blade.plus;p.bladeDamage=run.blade.damage;p.moreAmmo=bonus.ammo+p.kit.reserve;state.trail=road.freshTrail();state.warned=new Map();state.streak=0;state.bag=empty();state.meds=2;state.shots=[];state.impacts=[];state.stains=[];state.marks=[];state.foes=people.filter(v=>!land.absent(save.world,v.key,v.zone)).map(enlist);{const b=save.world.boats.find(b=>b.id==='refugio'),m=boat.berths[0];if(b&&!back&&!b.items.length&&Math.hypot(b.x-m.x,b.z-m.z)>6)Object.assign(b,{x:m.x,z:m.z,yaw:m.yaw,moored:true})}state.boats=boat.moor(state.data.solids,save.world.boats);state.reeds=boat.reedMap(state.data.decor);{const crews=campCrews(state.camps.filter(c=>!c.cleared));for(const e of crews)camp.reinforce(e,save.campaign.cycle+save.world.tide);state.foes.push(...crews)}state.chiefSeen=new Set();state.caches=boxes().filter(c=>!run.cargo.some(v=>v.id===c.id));{if(save.world.pack)onGround(save.world.pack);const k=packBox();if(k)state.caches.push(k)}for(const s of save.world.stash)onGround(s);stashBoxes();{armUp();if(back){Object.assign(p,{x:back.x,y:back.y,z:back.z,yaw:back.yaw||0,health:Math.min(p.maxHP,back.health),armor:back.armor||0,ammo:Math.min(p.mag,back.ammo||0),reserve:Math.min(arms.carryOf(p),back.reserve||0),weapon:back.weapon==='katana'?'katana':'rifle'});state.meds=back.meds||0;state.grenades=back.grenades||0;state.c4=Math.min(toss.CHARGES,back.c4??2);if(back.heat)Object.assign(state.pressure,back.heat);state.bag=inv.totals(run);const b=back.boat&&state.boats.find(v=>v.id===back.boat);if(b){getAboard(p,b,true)}else onGround(p);resetPose(p)}store()}if(!keepPosition)play();else if(!alarm)note('SALISTE AL MONTE · DÍA '+land.day(save.world));beginPlan(!back)}
function base(result,keepPosition=false){closeScene();getDown(state.p);homeward();const bodies=keepPosition&&state.holdout?state.fallen:[];state.holdout=null;state.cans=null;fort.mend(state.data.barriers,state.data.solids);clearRoads();state.radio=null;state.fishing=null;context=null;hush();state.mode='base';state.missions=null;state.camps=[];state.grenadesOut=[];state.toss=null;if(keepPosition)state.c4=Math.min(toss.CHARGES,(state.c4||0)+(state.charges?.length||0));state.charges=[];state.blasts=[];state.zones=[];state.combo=combo.freshCombo();if(!keepPosition)state.camera=null;state.hand=state.run?.hand||state.hand;state.run=null;if(!keepPosition)state.p=refugeSpawn();else{state.p.health=state.p.maxHP;cancelGuard(state.p);state.p.attack='';state.p.reload=0;}state.foes=[];state.fallen=bodies;state.friends=keepPosition?state.friends.filter(c=>c.folk||c.settler||c.crew):[];state.folkAt=0;state.caches=[];state.shots=[];state.impacts=[];state.stains=[];state.marks=[];state.bag=empty();if(keepPosition){note(result);refreshBase();refreshInventory()}else menu(result,true)}
// Pays or loses what this outing carried. Whoever falls leaves his pack there.
function closeRun(success){if(success)unloadBoats();const haul=road.tierOf(road.worth(state.run));for(const e of state.foes){if(e.hunter&&e.health>0&&!e.settled){e.settled=true;road.settleHunter(save.world,e.hunter,false)}e.tracking=e.trail=null}const pack=success?null:land.leavePack(save.world,state.p,state.run,inv.gear);if(pack)excel.letGo(save,pack.items,inv.gear);const newMods=success?mod.keepMods(save,state.run):[];const operation=camp.settleCampaign(save,state.run,success),risk=state.pressure,plan=state.run&&!state.run.closed?plans.settlePlan(save,success):null,was=state.run?.before;state.report=inv.settle(save,state.run,success);if(state.report){state.report.operation=operation;state.report.risk=risk?.max||0;state.report.riskXP=success&&risk&&inv.productive(state.report)?heat.riskXP(risk):0;if(success&&risk?.max&&inv.productive(state.report))for(const [k,n] of Object.entries(heat.riskReward(risk)))save.stock[k]+=n;else state.report.risk=0;if(success&&haul&&inv.productive(state.report)){state.report.haul=haul;state.report.riskXP+=road.haulXP(haul)}}if(state.report){state.report.newMods=newMods;state.report.plan=plan;if(plan?.xp)state.report.riskXP+=plan.xp;state.report.changes=plans.changes(save.world,was,state.report);const crop=success?village.harvest(save):0;state.home=success?homecoming(plan,crop?['La huerta dio '+crop+' suministros',...state.report.changes]:state.report.changes):null}up.dropLost(save,state.run,success||!!pack);delete save.fielded;if(state.report){state.report.xp=rpg.earnXP(save,state.report)}if(state.report)state.report.left=!!pack;return pack}
// What falling costs is settled and saved at the very moment of the blow, so
// that neither closing the page nor skipping the scene changes it.
function settleRun(success){if(!success&&state.siege)land.settleAttack(save.world,Math.random()<land.militia(save.world,state.siege.id));const held=state.holdout;if(!success&&held&&!held.calm)tellRaid(raids.settleRaid(save,false));if(success&&held)gatherLeft();else if(success&&state.alert>=3&&raids.followed(save))note('OJO · PUDIERON SEGUIRTE HASTA ACÁ',4);const left=closeRun(success),k=save.world.pack;if(!success&&k&&baseSys.insideRefuge(k.x,k.z,-1))Object.assign(k,{...raids.fallback,y:0});save.world.sortie=null;store();return left}
function startDying(p){
 state.lift=state.knock=null;for(const c of myCrew())sendHome(c,true);save.crew.with=[];
 if(job.fail(save))state.folkAt=0;if(p.guise)takeOff();state.job=null;
 foe.hear(save,'caido');if(state.foes.some(e=>e.rival&&e.leaving===undefined&&Math.hypot(e.x-p.x,e.z-p.z)<70))foe.wins(save);
 const drowned=!!p.boat;boat.leave(p);getDown(p);p.ladder=null;state.care=null;p.tend=null;if(!state.holdout&&state.run&&save.world.horse){bond.pour(state.run.cargo,save.world.horse.items);save.world.horse.items=[]}const taken=!state.holdout?barn.lose(save.world):'';p.passing=null;host.letGo(p);deed.drop(p);p.drag=null;state.stance=null;p.prone=false;p.cover=null;p.side=1;const d=state.dying=mortal.beginDeath(p,state.camera),wet=d.afloat=drowned,name=placeName(p),r=(d.left=settleRun(false),state.report);
 resetInput();state.radio=null;state.bark=null;context=null;state.fishing=null;
 const goods=r?[materials(r.loot),...(r.found||[]).map(f=>f.name||'')].filter(t=>t&&t!=='Sin materiales'):[];
 const box=$('deathScene');box.querySelector('h2').textContent='Caíste en '+name;box.querySelector('.cause').textContent=d.cause;
 box.querySelector('.lost').textContent=d.left?'Tu mochila quedó ahí. Está marcada en el mapa: podés volver a buscarla.':goods.length?'Perdiste: '+goods.join(' · '):'';if(taken)box.querySelector('.lost').textContent+=(box.querySelector('.lost').textContent?' ':'')+'Se llevaron a '+taken+': vas a tener que robar otro caballo.';
 box.querySelector('small').textContent=padHUD?'A · Saltear':'Espacio · Saltear';
 p.fallPace=.45;beginFall(p,(x,z,y,r)=>blocked(state.data.solids,x,z,y,r));for(const e of state.foes){e.attack='';e.aiming=false}
}
function placeName(p){const n=sectorName(p)||'el estero';return n.toLowerCase().replace(/(^|\s)(\p{L})(?=\p{L}{3,})/gu,(m,a,b)=>a+b.toUpperCase())}
// The world goes on, slower, around the body; nobody shoots at it any more.
function tickDying(dt){
 const d=state.dying,p=state.p,solids=state.data.solids,floor=(x,z,y)=>Math.max(d.afloat?-.42:-9,floorAt(solids,x,z,y)),wall=(x,z,y,r)=>blocked(solids,x,z,y,r);state.time+=dt;
 tickCorpse(p,dt,floor,wall);for(const e of state.fallen)tickCorpse(e,dt,floor,wall);
 if(p.corpseGrounded&&!d.pool&&p.fallAge>=p.deathProfile.duration*.8){d.pool=true;const a=p.deathProfile.direction??p.yaw;sfx('step');addStain(state,p.x+Math.sin(a)*.19,p.y+.035,p.z-Math.cos(a)*.19,Math.random,{pool:true})}
 for(const e of state.foes){if(e.health<=0||Math.hypot(e.x-p.x,e.z-p.z)>72)continue;if(e.ai){e.ai.seen=false;e.ai.memory=0;e.ai.windup=0}if(e.down)tickDown(e,dt,solids);else tickActor(e,dt,e.afloat?DECK:solids,{})}
 state.shots=state.shots.filter(s=>(s.life-=dt)>0);updateFeedback(state,dt);
 if(d.age>mortal.SCENE.skip&&d.age<mortal.SCENE.fade&&(queue.has('jump')||queue.has('loot')||queue.has('fire')))d.age=mortal.SCENE.fade;queue.clear();
}
// Back at the camp: getting up from the ground, not from a menu.
function wakeUp(){
 finish(false,'');play();state.waking={age:0};state.wound=mortal.freshWounds();state.p.reaction=null;state.p.down={age:DOWN.lie,unarmed:true};note(state.report?.left?'UN VECINO TE TRAJO · TU MOCHILA SIGUE DONDE CAÍSTE':'UN VECINO TE TRAJO AL CAMPAMENTO',5);
}
function tickWaking(dt){
 const w=state.waking,p=state.p;state.time+=dt;tickActor(p,dt,state.data.solids,{});if(w.age>.9)p.down.age+=dt*.62;p.low=0;queue.clear();voice.tickVoice(talk,dt);updateFolk(dt,false);
 if(p.down.age>=DOWN.end){p.down=null;state.waking=null}
}
// The black tube round the picture, and the mark of that scope.
function showLens(){
 const g=running&&!state.dying&&state.camera?.glass||'',box=$('scope');if(box.dataset.kind!==g){box.dataset.kind=g;box.hidden=!g;document.body.classList.toggle('peering',!!g)}
 if(!g)return;const p=state.p,s=p.sway||[0,0];box.classList.toggle('flat',!renderer.portrait);box.style.setProperty('--r',(renderer.portrait?lens.RIM.r*100:43)+'vmin');box.style.setProperty('--air',(p.air??1).toFixed(3));box.dataset.air=p.airHeld?'held':p.gasp>0?'gasp':p.air<.999?'back':'';box.querySelector('small').textContent=(padHUD?buttonName(settings.padBindings,'torch'):'SHIFT')+' · CONTENER EL AIRE';box.style.setProperty('--dx',(s[0]*900).toFixed(1)+'px');box.style.setProperty('--dy',(-s[1]*900-(p.recoil||0)*16).toFixed(1)+'px');box.dataset.held=p.still>lens.BREATH.wait&&p.shake<.0022?1:0;
}
let woundSeen='';
function showMortality(){
 const d=state.dying,w=state.wound,box=$('deathScene'),wake=state.waking;document.body.classList.toggle('dying',!!d);box.hidden=!d&&!wake;
 if(d){const s=mortal.sceneAt(d.age);for(const k of ['title','detail','dark','bars'])box.style.setProperty('--'+k,s[k].toFixed(3))}
 else if(wake){box.style.setProperty('--dark',Math.max(0,1-wake.age/1.5).toFixed(3));box.style.setProperty('--bars',Math.max(0,1-Math.max(0,wake.age-1.2)/1.2).toFixed(3));box.style.setProperty('--title','0');box.style.setProperty('--detail','0')}
 const level=d||!w||!running?0:w.level;$('wound').style.opacity=level<.01?0:(.22+.56*level+.16*level*w.pulse).toFixed(3);
 {const near=!d&&running&&state.mode==='raid'?state.foes.filter(e=>e.health>0&&e.ai?.notice>.05&&!e.ai.seen).sort((a,b)=>b.ai.notice-a.ai.notice):[],q=$('noticeMarks').children;for(let i=0;i<q.length;i++){const e=near[i];q[i].style.opacity=e?(.35+.65*e.ai.notice).toFixed(2):0;if(e){q[i].dataset.hot=e.ai.notice>.65?1:0;q[i].style.transform='rotate('+(Math.atan2(e.x-state.p.x,state.p.z-e.z)-state.p.yaw).toFixed(3)+'rad) scale('+(1.12-.12*e.ai.notice).toFixed(3)+')'}}}
 const marks=$('hurtMarks').children;for(let i=0;i<marks.length;i++){const m=!d&&running&&w?.marks[i];marks[i].style.opacity=m?Math.min(1,m.life/.8).toFixed(2):0;if(m)marks[i].style.transform='rotate('+(m.angle-state.p.yaw).toFixed(3)+'rad)'}
 const c=d||!w?'entero':w.condition,ride=state.p.horse?state.p.horse.name+' '+Math.ceil(state.p.horse.hp/state.p.horse.life*20)*5+'%':'',key=c+padHUD+(state.meds>0)+ride;if(key!==woundSeen){woundSeen=key;const v=$('vitalState');v.dataset.state=$('hpBar').dataset.state=c;v.textContent=c==='entero'?ride||'OPERADOR':(c==='grave'?'GRAVE':'HERIDO')+(state.meds>0?' · '+(padHUD?buttonName(settings.padBindings,'med'):'M')+' CURA':'')}
 sound.muffle?.(d?Math.min(1,d.age*1.6):wake?Math.max(0,1-wake.age/1.8):level*.42);
}
function finish(success,reason,keepPosition=false){const left=state.dying?state.dying.left:settleRun(success);state.dying=null;base(success?(inv.productive(state.report)||state.report.operation?'BOTÍN GUARDADO':'DE VUELTA EN EL CAMPAMENTO'):reason+(left?' · TU MOCHILA QUEDÓ EN EL LUGAR':''),keepPosition)}
$('raid').onclick=()=>save.world.sortie?startRaid():play();$('outfit').onclick=()=>{pane='gunPane';menu('',true);$('baseTabs').scrollIntoView({block:'nearest'})};$('resume').onclick=play;$('pause').onclick=()=>menu();$('abandon').onclick=()=>finish(false,'VOLVISTE AL CAMPAMENTO');
$('sensitivity').value=settings.sensitivity;$('invert').checked=settings.invert;
$('senseValue').textContent=Math.round(settings.sensitivity*100)+'%';
$('sensitivity').oninput=e=>{settings.sensitivity=Number(e.target.value);$('senseValue').textContent=Math.round(settings.sensitivity*100)+'%';saveSettings()};
$('invert').onchange=e=>{settings.invert=e.target.checked;saveSettings()};
$('aimAssist').checked=settings.aimAssist!==false;$('aimAssist').onchange=e=>{settings.aimAssist=e.target.checked;saveSettings()};
$('graphicsMode').value=settings.graphics;$('volume').value=settings.volume;$('volumeValue').textContent=Math.round(settings.volume*100)+'%';$('showPerf').checked=settings.showPerf;$('perf').hidden=!settings.showPerf;
$('graphicsMode').onchange=e=>{settings.graphics=e.target.value;renderer.configure(settings);saveSettings()};
$('tips').checked=settings.tips!==false;$('tips').onchange=e=>{settings.tips=e.target.checked;if(settings.tips){coach.restart(save);store()}saveSettings()};$('torchMode').value=settings.torch;$('torchMode').onchange=e=>{settings.torch=e.target.value;renderer.configure(settings);saveSettings()};
$('ambient').value=settings.ambient;$('ambientValue').textContent=Math.round(settings.ambient*100)+'%';$('ambient').oninput=e=>{settings.ambient=Number(e.target.value);$('ambientValue').textContent=Math.round(settings.ambient*100)+'%';saveSettings()};
// Browsers keep the sound off until a key, a click or a touch: a gamepad does
// not count. Any of them wakes it, at any time, and until then we say so.
for(const type of ['keydown','pointerdown','pointerup','touchend'])addEventListener(type,()=>{if(state.entered&&sound.context?.state!=='running')audio()},true);
setInterval(()=>{const off=running&&sound.context?.state!=='running';if(off&&navigator.userActivation?.hasBeenActive)audio();$('soundHint').hidden=!off},700);
$('volume').oninput=e=>{settings.volume=Number(e.target.value);$('volumeValue').textContent=Math.round(settings.volume*100)+'%';saveSettings()};
$('showPerf').onchange=e=>{settings.showPerf=e.target.checked;$('perf').hidden=!settings.showPerf;saveSettings()};
$('settingsOpen').onclick=()=>{$('controlSettings').hidden=!$('controlSettings').hidden};
const layoutEditor=createLayoutEditor({load:()=>settings.layout,save:v=>{settings.layout=v;saveSettings()},onOpen:()=>{running=false;resetInput();hud();$('overlay').classList.add('hidden');$('hud').classList.add('on');$('controls').classList.add('on')},onClose:()=>{running=false;$('hud').classList.remove('on');$('controls').classList.remove('on');$('overlay').classList.remove('hidden')}});
const queue=new Set(),keys=new Set();let joy={x:0,y:0,id:null,sx:0,sy:0,r:44},aimId=null,aimX=0,aimY=0;
function resetJoyVisual(){let j=$('joy');if(!layoutEditor.customJoy()){j.style.left=j.style.top=j.style.bottom=''}}
import {controller,bindButtons,buttonName,actionMap,migrateBindings,evades} from './gamepad.js?v=165';
import {chooseAction,canReload} from './action.js?v=165';
import * as heat from './pressure.js?v=165';
import * as camp from './campaign.js?v=165';
import * as land from './territory.js?v=165';
import * as militia from './militia.js?v=165';
import * as bare from './bare.js?v=165';
import * as chores from './chores.js?v=165';
import * as daily from './daily.js?v=165';
import * as gang from './crew.js?v=165';
import {steer as steerTo} from './enemies.js?v=165';
import {hourAt,skyAt,senses,air,hourText,torchOn,shadeOf} from './weather.js?v=165';
import {freshAwareness,tickAwareness,hear} from './awareness.js?v=165';
import {createAmbience} from './ambience.js?v=165';
import {treadOf,groundUnder,roofed} from './ground.js?v=165';
import {makeNeighbors,tickNeighbor,makeFolk,makeAsker,makeTraveller,makeSaved,walkOff,makeSettler,walkBack,tickFolk,folkSpot,campSpot} from './neighbors.js?v=165';
import * as tale from './folk.js?v=165';
import * as craft from './skills.js?v=165';
import * as rod from './fishing.js?v=165';
import * as bench from './mate.js?v=165';
import * as gossip from './rumor.js?v=165';
import {invite,tickGuest} from './neighbors.js?v=165';
import {outerLoot} from './expanse.js?v=165';
import {zoneAt} from './expanse.js?v=165';
import {depthAt} from './relief.js?v=165';
import * as barn from './stables.js?v=165';import * as post from './watch.js?v=165';import * as chore from './errands.js?v=165';import * as bond from './bond.js?v=165';import * as blackbox from './blackbox.js?v=165';
import * as stud from './horse.js?v=165';
import * as boat from './canoe.js?v=165';
import * as motor from './launch.js?v=165';
import * as pup from './mutt.js?v=165';
import {depthAt as waterAt} from './relief.js?v=165';
import {SLAM} from './moves.js?v=165';
import {createPadMenu,padNav,backPressed} from './pad-menu.js?v=165';
import * as voice from './voice.js?v=165';
import * as pace from './pacing.js?v=165';
import * as over from './overwatch.js?v=165';
import * as way from './wayside.js?v=165';import * as faith from './chapels.js?v=165';import * as ember from './hearth.js?v=165';import * as hide from './leather.js?v=165';import * as asks from './asks.js?v=165';import * as foe from './rival.js?v=165';import * as job from './heist.js?v=165';import {sheltered} from './expanse.js?v=165';import {enemyLook} from './uniforms.js?v=165';
import * as coach from './coach.js?v=165';
import * as plans from './plan.js?v=165';
import * as gunSound from './gunsound.js?v=165';
import {RUSH,rose} from './breacher.js?v=165';
import {usePadHUD} from './pad-hud.js?v=165';
const samplePad=controller();let swapHold=-1,torchHold=-1,diveHold=-1,holdAt=0;
const padDown=id=>pad.heldButtons.some(i=>actionMap(settings.padBindings)[i]===id);
let padLearning=null,lastPadButtons=[];
$('padLearn').onclick=()=>{
 padLearning={action:$('padAction').value,ready:false};
 $('padLearnStatus').textContent='Soltá todos los botones y presioná el que querés asignar.';
 $('padCancelLearn').hidden=false;
};
function cancelPadLearning(message='Asignación cancelada.'){
 padLearning=null;$('padCancelLearn').hidden=true;$('padLearnStatus').textContent=message;
}
$('padCancelLearn').onclick=()=>cancelPadLearning();
$('padReset').onclick=()=>{
 settings.padBindings={};saveSettings();cancelPadLearning('Asignación original restaurada.');
};
let padHUD=false;
function changeHUD(next){
 if(next===padHUD)return;
 padHUD=next;
 document.body.classList.toggle('pad-mode',next);
}
addEventListener('pointerdown',()=>{changeHUD(false);padMenu.hide()},true);
addEventListener('keydown',()=>changeHUD(false),true);
let pad=samplePad([],false),padAim='',padUsed=false;
function releasePad(){
 if(padAim==='rifle'){endAim(state.p,true);state.p.aiming=false}
 if(padAim==='katana')cancelGuard(state.p);
 padAim='';
}
function openBag(){if(state.mode==='raid'){menu();return}menu('',true);showPane('gearPane');refreshBase();refreshInventory()}
function pollPad(){
 let pads;
 try{pads=navigator.getGamepads?.()}catch{}
 const prev=pad;
 pad=samplePad(pads,running&&!document.hidden&&!padLearning,settings.padBindings);
 if(!pad.connected)changeHUD(false);
 if(pad.changed){
  releasePad();
  $('padInfo').textContent=pad.connected?'MANDO CONECTADO · Cruceta mover · A elegir · B volver':'MANDO · Presioná un botón para conectar';
  if(prev.connected&&running&&padUsed){menu('MANDO DESCONECTADO');padUsed=false;return}
  padUsed=false;
  if(pad.connected&&running)note('MANDO CONECTADO');
 }
 if(pad.pressedButtons.length)lastPadButtons=pad.pressedButtons;
 $('padDiagnostics').textContent=pad.connected?
  pad.id+' · '+(pad.mapping==='standard'?'Estándar':'Sin perfil estándar')+' · '+
  (pad.heldButtons.length?'Botones '+pad.heldButtons.join(', '):lastPadButtons.length?'Últimos botones '+lastPadButtons.join(', '):'Sin botones presionados'):'Conectá el mando y presioná un botón.';
 if(padLearning){
  if(!pad.connected){cancelPadLearning('Mando desconectado. Volvé a conectar para asignar.');return}
  if(document.hidden)return;
  if(!pad.heldButtons.length)padLearning.ready=true;
  if(padLearning.ready&&pad.pressedButtons.length){
   settings.padBindings=bindButtons(settings.padBindings,padLearning.action,pad.pressedButtons);
   saveSettings();cancelPadLearning('Botón asignado. Soltalo antes de continuar.');
  }
  return;
 }
 if(!pad.connected||document.hidden||layoutEditor.editing())return;
 const hit=pad.pressed;
 if(!$('mapPanel').hidden){if(hit.has('map')||hit.has('pause')||backPressed(pad,settings.padBindings)){$('closeMap').click();return}const now=performance.now(),go=mapNav(pad,settings.padBindings,Math.min(.1,(now-menuAt)/1000));menuAt=now;if(go.dir==='up')moveMark(-1);if(go.dir==='down')moveMark(1);if(go.confirm)followMark(mapPick);if(pad.pressedButtons.some(i=>actionMap(settings.padBindings)[i]==='swap'))$('mapAll').click();return}
 if(!running){const now=performance.now(),dt=Math.min(.1,(now-menuAt)/1000);menuAt=now;padMenu.update(pad,settings.padBindings,dt);return}
 if(hit.has('pause')){menu('PAUSA DEL MANDO');return}
 if(hit.has('bag')){openBag();return}
 changeHUD(usePadHUD(padHUD,pad,joy.id!==null||aimId!==null||fireHeld));
 if(hit.has('map')){$('mapButton').click();return}
 if(pad.x||pad.z||pad.h||pad.v||hit.size)padUsed=true;
 if(padAim&&(!pad.aim||padAim!==state.p.weapon))releasePad();
 const now=performance.now(),step=Math.min(.05,(now-holdAt)/1000||0);holdAt=now;
 // Tapped, Y changes weapon on release; held, it heals.
 if(state.toss){if(hit.has('swap'))queue.add('swap');if(hit.has('crouch'))queue.add('crouch');for(const k of ['swap','crouch','aim'])hit.delete(k)}
 if(hit.has('swap')){hit.delete('swap');swapHold=0}
 if(swapHold>=0){swapHold+=step;if(!padDown('swap')){releasePad();queue.add('swap');swapHold=-1}else if(swapHold>.38){queue.add('med');swapHold=-1}}
 // Up: tapped, the torch; held, whatever is in the hands goes back to its place.
 if(lens.through(state.p)){hit.delete('torch');torchHold=-1}
 if(hit.has('torch')){hit.delete('torch');torchHold=0}
 if(torchHold>=0){torchHold+=step;if(!padDown('torch')){queue.add('torch');torchHold=-1}else if(torchHold>.38){queue.add('bare');torchHold=-1}}
 // Running, B rolls; still held when the roll ends, the player stays down.
 if(hit.has('crouch')&&evades(state.p,pad)){hit.delete('crouch');hit.add('dash');diveHold=state.p.boat||state.p.horse?-1:0}
 if(diveHold>=0){diveHold+=step;if(!padDown('crouch'))diveHold=-1;else if(diveHold>.38&&!state.p.dash&&state.p.grounded){queue.add('dive');diveHold=-1}}
 for(const key of hit){
  if(key==='aim'){
   drawArm(state.p);padAim=state.p.weapon;
   if(padAim==='rifle'){if(state.p.crouched)beginAim(state.p);state.p.aiming=true}
   else if(!state.p.guard)queue.add('guard');
  }else queue.add(key);
 }
}
function resetInput(){sound.motor?.(0,Infinity);swapHold=diveHold=torchHold=-1;stepsAudio.reset();mouse.reset();releasePad();pad.fire=false;pad.x=pad.z=pad.h=pad.v=0;endAim(state.p,true);keys.clear();queue.clear();state.p.fireBuffer=state.p.jumpBuffer=state.p.dashBuffer=0;fireHeld=false;cancelGuard(state.p);state.p.aiming=false;joy.id=aimId=null;joy.x=joy.y=0;$('knob').style.transform='';resetJoyVisual();for(let b of document.querySelectorAll('.held'))b.classList.remove('held')}
function setJoy(x,y){
 const r=joy.r,d=Math.hypot(x,y);
 if(d>r){x*=r/d;y*=r/d}
 [joy.x,joy.y]=joystick(x,y,r);
 $('knob').style.transform='translate('+x+'px,'+y+'px)';
}
function moveStick(e){
 const j=$('joy'),z=joy.zone,r=joy.half;
 if(!joy.fixed){
  // Keep the neutral point within one throw of the finger, including
  // after a long swipe. A reversal never needs to retrace the whole drag.
  followThumb(joy,e.clientX,e.clientY);
  j.style.left=(joy.sx-z.left-r)+'px';j.style.top=(joy.sy-z.top-r)+'px';j.style.bottom='auto';
 }
 setJoy(e.clientX-joy.sx,e.clientY-joy.sy);
}
$('leftZone').onpointerdown=e=>{
 if(!running||joy.id!==null)return;
 e.preventDefault();joy.id=e.pointerId;e.currentTarget.setPointerCapture(e.pointerId);
 const j=$('joy'),rect=j.getBoundingClientRect();
 joy.zone=e.currentTarget.getBoundingClientRect();joy.fixed=layoutEditor.customJoy();
 joy.half=j.offsetWidth/2;joy.r=Math.max(30,rect.width*.44);
 joy.sx=joy.fixed?rect.left+rect.width/2:e.clientX;
 joy.sy=joy.fixed?rect.top+rect.height/2:e.clientY;
 moveStick(e);
};
$('leftZone').onpointermove=e=>{if(e.pointerId===joy.id)moveStick(e)};
$('leftZone').onpointerup=$('leftZone').onpointercancel=$('leftZone').onlostpointercapture=e=>{if(e.pointerId===joy.id){joy.id=null;setJoy(0,0);resetJoyVisual()}};
function aim(dx,dy,mouse=false,analog=false){if(!running)return;let k=settings.sensitivity*(state.p.aiming?lens.turnRate(state.p)||(state.p.scoped?.34:.55):1);if(!mouse&&settings.aimAssist!==false&&state.mode==='raid'&&state.p.aiming)k*=aimFriction(state.p,state.camera,state.data.solids,state.foes);let scale=mouse||analog?1:Math.max(.7,Math.min(1.35,390/innerHeight));state.p.yaw+=dx*(mouse?.0035:.005)*k*scale;state.p.pitch=clamp(state.p.pitch-dy*.0038*k*scale*(settings.invert?-1:1),-.59,.68)}
let canvas=$('game'),mouseAim='';
function releaseMouseAim(){
 if(mouseAim==='rifle'){endAim(state.p,true);state.p.aiming=false}
 if(mouseAim==='katana'){queue.delete('guard');cancelGuard(state.p)}
 mouseAim='';
}
const mouse=mouseControls({canvas,active:()=>running,
 look:(dx,dy)=>aim(dx,dy,true),
 fire:held=>{fireHeld=held;if(held){audio();queue.add('fire')}},
 aim:held=>{
  if(!held){releaseMouseAim();return}
  drawArm(state.p);mouseAim=state.p.weapon;
  if(mouseAim==='rifle'){if(state.p.crouched)beginAim(state.p);state.p.aiming=true}
  else if(!state.p.guard)queue.add('guard');
 },
 pause:()=>menu(),
 status:mode=>{document.body.classList.toggle('mouse-locked',mode==='locked')}
});
canvas.onpointerdown=e=>{if(e.pointerType==='mouse'||!running||aimId!==null)return;e.preventDefault();audio();aimId=e.pointerId;aimX=e.clientX;aimY=e.clientY;canvas.setPointerCapture(e.pointerId)};canvas.onpointermove=e=>{if(e.pointerId===aimId){aim(e.clientX-aimX,e.clientY-aimY);aimX=e.clientX;aimY=e.clientY}};canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(e.pointerId===aimId){aimId=null}};
$('spareHud').onclick=()=>{if(running)queue.add('other')};
for(let id of ['crouch','med','grenade','loot','grab','swap','guard','fire','dash','jump','aimToggle']){let b=$(id),x=0,y=0,owner=null;b.onpointerdown=e=>{if(!running||owner!==null&&b.hasPointerCapture(owner))return;owner=e.pointerId;e.preventDefault();audio();b.setPointerCapture(e.pointerId);b.classList.add('held');x=e.clientX;y=e.clientY;if(id==='fire'){fireHeld=true;queue.add('fire')}else if(id==='guard')queue.add('guard');else if(id==='aimToggle'){drawArm(state.p);beginAim(state.p)}else queue.add(id)};b.onpointermove=e=>{
 if(e.pointerId!==owner||!running)return;
 if(id==='aimToggle'&&state.p.aimPress){
  slideTrigger(state.p,e.clientX,e.clientY,$('fire').getBoundingClientRect());
 }else if(id==='fire'&&fireHeld&&aimId===null){
  aim(e.clientX-x,e.clientY-y);x=e.clientX;y=e.clientY;
 }
};b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{if(e.pointerId!==owner)return;owner=null;b.classList.remove('held');if(id==='aimToggle')endAim(state.p,e.type!=='pointerup');if(id==='fire')fireHeld=false}}
$('instinctHud').onclick=()=>{if(running)queue.add('instinct')};
$('torchHud').onclick=()=>{if(running)queue.add('torch')};
let binds={KeyZ:'crouch',Space:'jump',ShiftLeft:'dash',ShiftRight:'dash',KeyE:'slash',KeyF:'loot',KeyV:'grab',KeyT:'instinct',KeyH:'whistle',KeyX:'swap',KeyR:'reload',KeyM:'med',KeyG:'grenade',Digit5:'lethal',Digit1:'gun1',Digit2:'gun2',Digit3:'gun3',Digit4:'bare'};
addEventListener('keydown',e=>{
 if(e.code==='Escape'){
  if(e.repeat)return;
  if(padLearning){cancelPadLearning();return;}
  if(layoutEditor.editing()){layoutEditor.close();return}
  if(!$('mapPanel').hidden){$('closeMap').click();return}
  if(running)menu();
  return;
 }
 if(!$('mapPanel').hidden){const n=/^(?:Digit|Numpad)([1-9])$/.exec(e.code);if(n){followMark(n[1]-1);return}if(e.code==='ArrowDown'||e.code==='KeyS'){e.preventDefault();moveMark(1);return}if(e.code==='ArrowUp'||e.code==='KeyW'){e.preventDefault();moveMark(-1);return}if(e.code==='Enter'){e.preventDefault();followMark(mapPick);return}if(e.code==='KeyV'&&!e.repeat){$('mapAll').click();return}}
 if(e.code==='KeyB'&&!e.repeat&&!$('mapPanel').hidden){$('closeMap').click();return}
 if(e.code==='Tab'&&!layoutEditor.editing()&&(running||!$('mapPanel').hidden)){
  e.preventDefault();if(!e.repeat)$(running?'mapButton':'closeMap').click();return;
 }
 if(!running)return;
 keys.add(e.code);
 if(binds[e.code]&&!e.repeat){e.preventDefault();queue.add(binds[e.code])}
 if(e.code==='KeyC'&&!e.repeat)queue.add('guard');
 if(e.code==='KeyL'&&!e.repeat)queue.add('torch');
 if(e.code==='KeyQ'&&!e.repeat){drawArm(state.p);beginAim(state.p)}
});
addEventListener('keyup',e=>{if(e.code==='KeyQ'&&keys.has(e.code))endAim(state.p);keys.delete(e.code)});
addEventListener('blur',()=>{if(running)menu('PAUSA · VENTANA SIN FOCO')});
// A map or layout editor can also own held inputs when focus is lost.
addEventListener('blur',resetInput);
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(running)menu('PAUSA · JUEGO EN SEGUNDO PLANO');else resetInput()}});

function tellDry(p){if(p.weapon!=='rifle'||p.reserve||p.ammo>=(p.mag||18)||state.dryTold>state.time)return;state.dryTold=state.time+4;warn('SIN MUNICIÓN DE RESERVA · '+(p.ammo?'TE QUEDA LO CARGADO':'MACHETE O BUSCÁ BALAS'),2.2)}
function take(k){let v=queue.has(k);queue.delete(k);return v}
// What the troops shout, as a subtitle: it tells what they are about to do.
function shout(e,text){state.bark={text,life:2.4}}
// "note" answers the player or tells news; "warn" cannot wait. See voice.js.
const talk=voice.freshVoice();
function note(t,time=1.5){voice.say(talk,t,time)}
function warn(t,time=2){voice.say(talk,t,time,true)}
function hush(){talk.queue.length=0;talk.now=null;talk.echoTime=0}
// Blows between neighbours and occupiers: seen and heard, but not the player's.
function folkImpact(attacker,target,before,point,melee){
 const kind=hitResult(before,target);if(kind==='none')return;
 addImpact(state,{kind,point,origin:[attacker.x,attacker.y+1.25,attacker.z],melee});sfx('hit',target);
 if(kind!=='armor'){const ground=floorAt(state.data.solids,target.x,target.z,target.y),d=Math.atan2(target.x-attacker.x,attacker.z-target.z);if(target.y-ground<1.5)addStain(state,target.x+Math.sin(d)*.1,ground+.035,target.z-Math.cos(d)*.1,Math.random,{direction:d,melee})}
 if(target.villager&&!target.crew&&!target.preso){if(target.health<=0){militia.fall(target);note('HIRIERON A UN VECINO',2)}}
 else if(target.health>0&&melee&&!target.crew)target.stun=Math.max(target.stun,.14);
}
function folkStrike(e){e.attack='';e.guard=false;slash(e)}
function resolveFolk(e){
 if(e.attack!=='slash')return;const near=state.foes.filter(f=>f.health>0&&Math.hypot(f.x-e.x,f.z-e.z)<4),before=new Map(near.map(f=>[f,hitSnapshot(f)]));
 for(const h of strike(e,near,state.data.solids)){const f=h.actor;if(f.ai&&f.health>0){f.quarry=e;f.quarryAt=1.2}folkImpact(e,f,before.get(f),[f.x,f.y+1.2,f.z],true)}
}
// What the equipment does with a blow that landed.
function kitHit(p,e,kind,melee){
 const k=p.kit;if(!k)return;
 if(melee)p.energy=Math.min(p.maxEnergy||100,p.energy+k.cutEnergy);else if(k.ring&&e.health>0)e.stun=Math.max(e.stun||0,k.ring*(e.chief||e.hunter?.4:1));
 if(kind!=='kill')return;if(melee&&k.killHeal&&p.health<p.maxHP){p.health=Math.min(p.maxHP,p.health+k.killHeal);note('SED · +'+k.killHeal+' VIDA',1.2)}
 const x=p.ex;if(x?.heal&&p.health<p.maxHP){p.health=Math.min(p.maxHP,p.health+x.heal);if(!(melee&&k.killHeal))note('SEGUNDO AIRE · +'+x.heal+' VIDA',1)}
 const rounds=k.killLoad+(x?.load||0);if(!melee&&rounds&&trait.load(p,rounds))sfx('reload');
}
// What the specialists need from the game.
function bite(e,q){
 const before=hitSnapshot(q);damage(q,e.biteDamage||10,e,true);confirmedImpact(e,q,before,[q.x,q.y+.75,q.z],true);
 if((q.blockSerial||0)!==before.blockSerial){e.stun=.6;spec.scareDog(e,q.blockPerfect?6:2.5);if(q.blockPerfect)bark(e,true)}
 else if(q===state.p&&q.health<before.health){q.snag=.9;warn('EL PERRO TE AGARRÓ · ESQUIVÁ PARA SOLTARTE',1.6)}
}
function bark(e,yelp=false){sound.bark?.(settings.volume,e,state.p,yelp);if(!yelp&&state.aware)hear(state.aware,e.x,e.z,'step')}
function raise(c){
 const i=state.fallen.indexOf(c);if(i<0||!spec.canRaise(c))return;state.fallen.splice(i,1);c.revived=true;const e=spec.risen(c);state.foes.push(e);
 if(Math.hypot(e.x-state.p.x,e.z-state.p.z)<30)note('EL MÉDICO LEVANTÓ A UNO',2.2);
}
function opened(e,text='ESCUDO ABIERTO · AHORA'){if(openUp(e)){note(text,1.3);sfx('clash',e)}}
// The first time one of them is seen, a word about how to deal with him.
function introduce(){
 const known=save.known??={};for(const e of state.foes)if(e.craft&&e.spotted>0&&e.health>0&&!known[e.craft]){known[e.craft]=true;if(!spec.crafts[e.craft]?.hint)continue;warn(spec.crafts[e.craft].hint,5);return}
}
function confirmedImpact(attacker,target,before,point,melee=false){
 if(target.enemy)target.hurtFrom=attacker;
 if(attacker.villager||target.villager)return folkImpact(attacker,target,before,point,melee);
 let kind=hitResult(before,target);if(target.craft==='mortar'&&kind!=='none')kind='armor';
 if((target.blockSerial||0)!==before.blockSerial){
  addImpact(state,{kind:'armor',point,origin:[attacker.x,attacker.y+1.25,attacker.z],melee});
  sfx(melee||target.craft==='shield'?'clash':'hit',target);if(target.broke){target.broke=false;note('SE LE ROMPIÓ EL ESCUDO',2)}if(!target.enemy){if(target.blockPerfect){if(attacker.craft==='shield')opened(attacker);combo.landParry(state.combo,state.time);const k=target.kit;if(k){target.energy=Math.min(target.maxEnergy||100,target.energy+k.parryEnergy);if(k.counter)target.counter=2.6}}target.blockPulse=.45;weigh(state.jolt,{hold:target.blockPerfect?.09:.03,power:target.blockPerfect?.9:.5,side:-(attacker.slashSide||1)});note(target.blockPerfect?'PARADA PERFECTA':'GOLPE BLOQUEADO · −'+Math.round(target.blockPrevented)+' DAÑO')}else if(!attacker.enemy){hitTime=.19;hitKind='armor'}return;
 }
 if(kind==='none'){if(target.guard)addImpact(state,{kind:'armor',point,origin:[attacker.x,attacker.y+1.25,attacker.z],melee});return}
 if(!target.enemy)combo.takeHit(state.combo);
 else if(!attacker.enemy){
  const c=state.combo,up=combo.landHit(c,attacker,{kill:kind==='kill',melee,time:state.time});
  attacker.energy=Math.min(attacker.maxEnergy||100,attacker.energy+combo.energyRefund(c));kitHit(attacker,target,kind,melee);
  if(state.run)state.run.bestRank=Math.max(state.run.bestRank||0,c.rank);if(up)sfx('loot');
 }
 // The part of the body that takes it, and what the blow weighs.
 const away=Math.atan2(target.x-attacker.x,attacker.z-target.z),flank=Math.cos(target.yaw)*(point[0]-target.x)+Math.sin(target.yaw)*(point[2]-target.z);
 if(!melee&&target.enemy)hitPart(target,point[1]-target.y,-flank);
 if(!attacker.enemy){if(melee)weigh(state.jolt,{hold:kind==='kill'?.085:.05,power:kind==='kill'?1:.7,side:attacker.slashSide||1,up:attacker.plunge?1.3:.6});else if(kind==='kill')weigh(state.jolt,{hold:.03,power:.28})}
 else if(!target.enemy)weigh(state.jolt,{hold:melee?.045:0,power:melee?1:.55,side:Math.sin(away-target.yaw),up:-Math.cos(away-target.yaw)});
 let origin=[attacker.x,attacker.y+1.25,attacker.z];addImpact(state,{kind,point,origin,melee});
 if(melee&&!target.eased&&before.health>target.health){
  target.cutMarks??=[];target.cutMarks.push({id:(target.cutSerial=(target.cutSerial||0)+1),direction:Math.atan2(attacker.x-target.x,target.z-attacker.z),height:clamp(point[1]-target.y,1.05,1.34),side:attacker.slashSide||1});if(target.cutMarks.length>3)target.cutMarks.shift();
 }
 if(kind==='flesh'||kind==='kill'){let ground=floorAt(state.data.solids,target.x,target.z,target.y);if(target.y-ground<1.5){let d=Math.atan2(target.x-attacker.x,attacker.z-target.z);addStain(state,target.x+Math.sin(d)*.10,ground+.035,target.z-Math.cos(d)*.10,Math.random,{direction:d,melee})}}
 if(!attacker.enemy){hitTime=kind==='kill'?.25:.19;hitKind=kind;sfx('hit',target)}
 else sfx('hit',target);
 if(target.enemy&&target.health>0)target.stun=Math.max(target.stun,melee?.14:.065);
}
// What one shot does to one body, whatever the number of pellets.
function landShot(p,foe,{n,ray,worth=n,head=0},{full,last}){
 const before=hitSnapshot(foe),ambush=unaware(foe),far=Math.hypot(foe.x-p.x,foe.z-p.z),still=(p.duck>.7||p.prone)&&(p.speed||0)<.3,extra=trait.shotBonus(p.kit,{full,last,still,unseen:ambush,streak:state.streak||0});state.streak=(state.streak||0)+1;
 if(foe.craft==='shield')foe.bare=ray.b[1]-foe.y<SHIELD.shin;if(ambush)note('IMPACTO SORPRESA');
 const skull=head>0&&head>=n*.4,shell=skull&&foe.visor&&!p.pierce,lucky=p.ex?.crit>0&&Math.random()<p.ex.crit;if(skull&&foe.visor)foe.visor=false;if(shell){worth-=head*(ZONES.head-1);foe.visor=false}foe.last={head:skull,far:far>26};
 const legs=ray.zone==='leg'&&worth/n<.8;
 damage(foe,Math.round((p.rifleDamage||24)*worth*(lucky?2:1)*(ambush?1.8:1)*(1+(p.styleBonus||0))*(1+extra)*rangeDamage(p,far)),p);confirmedImpact(p,foe,before,ray.b);
 const hurt=foe.health<before.health||foe.armor<before.armor;
 if(shell&&hurt&&foe.health>0){hitKind='armor';hitTime=.3;foe.stun=Math.max(foe.stun||0,.3);sfx('clash',foe);note('LE VOLASTE LA CARETA',1.2)}
 else if(skull&&hurt){hitKind=foe.health<=0?'headkill':'head';hitTime=.3;if(foe.health<=0)note('A LA CABEZA',1.1);else foe.stun=Math.max(foe.stun||0,.16)}
 // A leg that fails: whoever ran comes to a halt.
 else if(legs&&hurt&&foe.health>0&&!foe.chief&&!foe.afloat){foe.stun=Math.max(foe.stun||0,.22);foe.vx=foe.vz=0}
 if(foe.bare){foe.bare=false;opened(foe,'A LOS PIES · BAJÓ EL ESCUDO')}
 if(foe.health<before.health||foe.armor<before.armor)train('punteria',foe.health<=0?12:2);
}
// Shells going in and the action being worked are heard, and pulling the
// trigger leaves the loading half way.
function workAction(p){
 // Whoever reloads close by can be heard doing it: that is the moment.
 if(state.mode==='raid')for(const e of state.foes)if(e.health>0&&e.weapon==='rifle'&&Math.abs(e.x-p.x)<18&&Math.abs(e.z-p.z)<18)for(const name of gunSound.working(e))sound.work(name,settings.volume*.9,e,p);
 const a=arms.armOf(p);if(p.weapon!=='rifle')return;
 for(const name of gunSound.working(p))sound.work(name,settings.volume,p,p);
}
function shoot(p){
 if(!canAct(p,'shot')||p.reload||p.guard||p.weapon!=='rifle'||p.ammo<=0||!arms.mayFire(p,p.enemy||p.fireBuffer>0))return false;
 if(p.enemy&&host.hesitates(p,state.p)){p.combatLock=.3;p.cd=.5+Math.random()*.5;return false}
 arms.fired(p);p.ammo--;p.combatLock=arms.armOf(p).cycle?Math.max(.48,arms.gapOf(arms.armOf(p))+.10):.48;p.attack='shot';p.attackAge=0;p.hitDone=true;const gunFeel=feelOf(p);
 if(!p.enemy){
  if(p.gun==='twins')p.muzzleSide=(p.muzzleSide||.2)>0?-.2:.2;
  const pose=cameraPose(p,state.data.solids,state.camera,1/60),foes=state.foes.filter(e=>!e.held),full=p.ammo+1>=p.mag,last=p.ammo===0,n=p.pellets||1,centre=spreadPose(p,pose),struck=new Map(),bitten=new Map(),holes=[];
  let first=null,dust=0;
  // Every pellet flies on its own; what reaches one body counts as one blow.
  for(let i=0;i<n;i++){
   const ray=traceShot(p,i?scatter(centre,p.yaw,p.cone*(p.aiming?.75:1)):centre,state.data.solids,foes,{assist:n>1?.02:p.aiming?.035:.07,range:lens.reach(p)});first??=ray;{const l=state.mode==='raid'&&under.shootLamp(state.power??=under.freshPower(),centre.eye,ray.b);if(l)lampOut(p,l);if(p.y<-1.2&&state.mode==='raid')shotBelow(p,centre.eye,ray.b)}
   if(!ray.actor&&state.launch){const h=motor.hitBoat(state.launch,ray.a,ray.b);if(h){ray.b=h.point;ray.blocked=false;holes.push(h);if(holes.length<4)addImpact(state,{kind:'armor',point:h.point,origin:ray.a})}}
   if(ray.actor){const s=struck.get(ray.actor);const m=ZONES[ray.zone];if(s){s.n++;s.worth+=m;if(ray.zone==='head')s.head++}else struck.set(ray.actor,{n:1,ray,worth:m,head:ray.zone==='head'?1:0})}
   else{const h=state.mode==='raid'&&state.fauna&&wild.animalOnRay(state.fauna,ray.a,ray.b);if(h){ray.b=h.point;const b=bitten.get(h.animal);if(b)b.n++;else bitten.set(h.animal,{n:1,point:h.point})}else if(ray.blocked&&dust++<4)addImpact(state,{kind:'dust',point:ray.b,origin:ray.a,normal:ray.normal})}
   if(i<4)state.shots.push({a:ray.a,b:ray.b,kind:0,life:i?.05:.09,by:p,off:p.gun==='twins'&&p.muzzleSide>0?.384:0,extra:i>0,shell:i>0});
  }
  kick(p.rk??=freshRecoil(),p);climb(p);p.recoil=Math.min(1,(p.recoil||0)+(p.gunKick||.42));
  for(const [foe,hit] of struck)landShot(p,foe,hit,{full,last});if(!struck.size)state.streak=0;
  for(const [animal,b] of bitten)woundAnimal(animal,Math.round((p.rifleDamage||24)*b.n*(1+(p.styleBonus||0))),b.point,'punteria');
  for(const h of holes)hurtLaunch((p.rifleDamage||24)*(1+(p.styleBonus||0)),h.part);if(holes.length){hitKind='armor';hitTime=.2}
  for(const c of laid())if(!c.boom&&toss.grazed(c,first.a,first.b))c.boom=.01;
  underFire(state.foes,first.a,first.b);if(lens.lensOf(p)&&state.mode==='raid')shotFrom(state.foes,p,first.b,state.data.solids,lens.nestShots(p),p.silenced);
  if(p.silenced||!sound.gunshot(gunSound.voiceOf(p),settings.volume,p,p,{roof:roofed(state.data.items,p)}))sound.play(p.silenced?'quiet':gunFeel.sound,settings.volume*(p.silenced?.55:gunFeel.gain),p,p,{rate:p.silenced?(p.gun==='carbine'?1:p.gun==='shotgun'||p.gun==='bolt'?.85:1.12):gunFeel.rate||1});
  if(last&&!arms.armOf(p).cycle)sound.work('lock',settings.volume*.8,p,p,{late:.05});const spent=gunSound.caseOf(p,groundUnder(state.data.items,p,sky.rain));if(spent)sound.work(spent,settings.volume*.6,p,p,{late:arms.armOf(p).cycle?.85:.48});return true
 }
 if(p.craft==='breacher')return blast(p,gunFeel);
 const aimed=p.yaw+(p.aimError||0);let fx=Math.sin(aimed),fz=-Math.cos(aimed),sy=p.y+1.38-lowerBy(p),pitch=p.pitch||0,range=p.range||24,es=[state.p,...militia.fighters(state.friends),...dogTarget(),...runaway()],best=null,dist=range,blocked=false;
 for(let e of es){if(e.health<=0)continue;let dx=e.x-p.x,dz=e.z-p.z,d=dx*fx+dz*fz,lateral=Math.abs(dx*fz-dz*fx);if(d<.3||d>dist||lateral>.40+d*.025||sy+pitch*d>e.y+1.77-lowerBy(e)||Math.abs(e.y+1.1-lowerBy(e)-(sy+pitch*d))>1.6||!lineClear(state.data.solids,p.x,sy,p.z,e.x,e.y+1.1+(e.aloft||0)-lowerBy(e),e.z))continue;dist=d;best=e}
 let a=[p.x,sy,p.z],b;
 if(best){b=[best.x,best.y+1.1+(best.aloft||0)-lowerBy(best),best.z];let before=hitSnapshot(best);damage(best,(p.rifleDamage||7)*militia.frail(best),p);confirmedImpact(p,best,before,b)}
 else{for(let d=1;d<range;d+=.8){if(!lineClear(state.data.solids,p.x,sy,p.z,p.x+fx*d,sy+pitch*d,p.z+fz*d)){dist=d;blocked=true;break}}b=[p.x+fx*dist,sy+pitch*dist,p.z+fz*dist];if(blocked)addImpact(state,{kind:'dust',point:b,origin:a})}
 if(state.aware)hear(state.aware,p.x,p.z,'shot');kick(p.rk??=freshRecoil(),p);state.shots.push({a,b,kind:1,life:.09,by:p,off:0});enemyShot(p,gunFeel);return true
}
// A load of shot from an enemy: every pellet flies on its own and distance
// thins them out. Taken close it throws the player off his cover.
function blast(p,gunFeel){
 const sy=p.y+1.38-lowerBy(p),es=[state.p,...militia.fighters(state.friends),...dogTarget(),...runaway()].filter(e=>e.health>0),struck=new Map(),a=[p.x,sy,p.z];let dust=0;
 rose.forEach(([side,up],i)=>{
  const yaw=p.yaw+(p.aimError||0)+side,pitch=(p.pitch||0)+up,fx=Math.sin(yaw),fz=-Math.cos(yaw);let best=null,far=RUSH.range,stopped=false;
  for(const e of es){const dx=e.x-p.x,dz=e.z-p.z,d=dx*fx+dz*fz,y=sy+pitch*d;if(d<.3||d>far||Math.abs(dx*fz-dz*fx)>.30||y>e.y+1.77-lowerBy(e)||y<e.y+.05||!lineClear(state.data.solids,p.x,sy,p.z,p.x+fx*d,y,p.z+fz*d))continue;far=d;best=e}
  if(!best)for(let d=1;d<far;d+=.8)if(!lineClear(state.data.solids,p.x,sy,p.z,p.x+fx*d,sy+pitch*d,p.z+fz*d)){far=d;stopped=true;break}
  const b=[p.x+fx*far,sy+pitch*far,p.z+fz*far];if(best){const s=struck.get(best);if(s)s.n++;else struck.set(best,{n:1,b,far})}else if(stopped&&dust++<4)addImpact(state,{kind:'dust',point:b,origin:a});
  if(i<4)state.shots.push({a,b,kind:1,life:i?.05:.09,by:p,off:0,extra:i>0,shell:i>0});
 });
 for(const [e,s] of struck){
  const before=hitSnapshot(e);damage(e,p.rifleDamage*s.n*militia.frail(e),p);confirmedImpact(p,e,before,s.b);
  if(e===state.p&&s.n>=RUSH.shove&&s.far<RUSH.near&&!(e.inv>0)&&!e.holding&&e.health>0){const [x,z]=norm(e.x-p.x,e.z-p.z);if(e.cover)wall.leave(e);e.shoved=.45;e.thrown=[x,z];e.vx+=x*7;e.vz+=z*7}
 }
 if(state.aware)hear(state.aware,p.x,p.z,'shot');kick(p.rk??=freshRecoil(),p);enemyShot(p,gunFeel);return true;
}
const enemyShot=(p,g)=>sound.gunshot(gunSound.voiceOf(p),settings.volume,p,state.p,{roof:roofed(state.data.items,p)})||sound.play(g.sound,settings.volume,p,state.p,{rate:g.rate||1});
// Is the button (key, pad or screen) that does this still down?
const holding=id=>[...keys].some(k=>binds[k]===id)||!!pad.heldButtons?.some(i=>actionMap(settings.padBindings)[i]===id)||$(id).classList.contains('held');
function updateHold(p,dt){
 if(!p.holding)return;const e=p.holding.foe,end=host.tickHold(p,dt,state.data.solids);
 if(end==='dead')note('SE TE QUEDÓ SIN ESCUDO',1.6);else if(end==='loose'){note('SE SOLTÓ',1.6);sfx('clash',e)}
}
// Whom, living or fallen, the hand could take now.
function grabbable(p){
 if(state.mode!=='raid'||p.holding||p.drag)return null;
 const foe=deed.ready(p)?[deed.finishTarget(p,state.foes,state.data.solids),host.stealthTarget(p,state.foes,state.data.solids),host.ambushTarget(p,state.foes,state.data.solids)].find(e=>e&&host.canGrab(p,e)):null;if(foe)return {foe};
 const body=state.alert<3?corpse.bodyNear(p,state.fallen,state.data.solids):null;return body?{body}:null;
}
function pressGrab(p){
 if(state.mode!=='raid')return;if(p.drag){dropBody(p);return}if(p.holding){pushAway(p);return}
 const c=grabbable(p);if(!c&&sendDog(p))return;if(!c&&stud.near(state.horse,p)&&p.grounded&&!p.deed&&!state.theft){startCare(p);return}if(!c){if(p.cover&&state.alert<3)pressWhistle();else if(state.horse||state.alert<3)pressWhistle();return}
 releaseMouseAim();endAim(p,true);cancelGuard(p);
 if(c.foe){host.grab(p,c.foe);p.soak=host.soak;combo.addMove(state.combo,'shield',state.time);sfx('dash');note('LO TENÉS · TE CUBRE DE FRENTE',2)}
 else{corpse.take(p,c.body);sfx('step');state.hideIn=0;note('LLEVALO A DONDE NO SE VEA · SEGUÍ LA MARCA',2.4)}
}
function pressWhistle(){
 const p=state.p;if(sendDog(p))return;if(p.horse)return;if(state.mode!=='raid'||p.deed||p.holding||p.drag||state.time<(state.whistleAt||0))return;
 state.whistleAt=state.time+host.WHISTLE.rest;sound.whistle?.(settings.volume);if(state.aware)hear(state.aware,p.x,p.z,'step');
 for(const c of myCrew())if(gang.standing(c)&&Math.hypot(c.x-p.x,c.z-p.z)<70)gang.order(c,'seguir');if(save.dog.with&&state.dog)pup.heel(state.dog);const mine=stud.call(state.horse,p);if(mine)setTimeout(()=>sound.work('nicker',settings.volume*.8,state.horse||p,p,{reach:70}),450);const e=host.lured(p,state.foes);if(!e){note(mine?state.horse.name+' VIENE':myCrew().length?'VUELVEN CON VOS':'SILBASTE · NADIE TE ESCUCHÓ',1.4);return}
 hearAt([e],p.x,p.z,99);e.ai.memory=4.5+Math.hypot(e.x-p.x,e.z-p.z)*.6;shout(e,'¿Quién anda ahí?');note(mine?'VIENE '+state.horse.name+' · Y TAMBIÉN UNO DE ELLOS':'SILBASTE · VIENE UNO',1.8);
}
function pressInstinct(){
 if(state.mode!=='raid')return;const was=sense.press(state.instinct??=sense.freshInstinct());
 if(was==='empty')note('EL INSTINTO SE RECARGA',1.2);else sfx('ui');
}
function updateTow(p,dt){
 updateAbsent(p,dt);updateUnder(dt);
 // Where he could be left, looked up twice a second.
 if(!p.drag)state.hideAt=null;else if((state.hideIn=(state.hideIn||0)-dt)<=0){state.hideIn=.5;state.hideAt=hideaway(p,state.data.decor,state.data.solids);state.hideOk=corpse.covered(p.drag.body,state.data.decor)}
 corpse.settleBodies(p,state.fallen,dt);
 if(p.drag&&corpse.tickDrag(p,dt,state.data.solids))dropBody(p);
}
function lieDown(p){if(p.wet>sense.PRONE.wade){note('ACÁ HAY AGUA · NO TE PODÉS TIRAR',1.4);return}releaseMouseAim();endAim(p,true);cancelGuard(p);p.crouched=p.prone=true;p.peeking=false}
// Crouch tapped or held, whatever the player was doing.
function updateStance(p,dt,pressed){
 if(take('dive')&&p.grounded&&!p.deed&&!p.holding&&!p.drag&&!p.boat&&!p.horse&&!p.seat&&!p.stun){state.stance=null;lieDown(p);return false}
 if(pressed){if(!p.grounded||p.dash||p.kick||p.wall||p.stun)return true;state.stance=sense.stancePress(p);return state.stance.now==='crouch'}
 const s=state.stance;if(!s)return false;if(!p.grounded||p.deed||p.holding||p.drag){state.stance=null;return false}
 const to=sense.stanceHold(s,dt,holding('crouch'));if(!to)return false;state.stance=null;
 if(to==='prone')lieDown(p);
 else if(to==='stand')p.crouched=p.prone=false;else if(to==='crouch')p.prone=false;
 return false;
}
function dropBody(p){const e=corpse.leave(p,state.data.decor);if(!e)return;sfx('step');if(e.hidden){state.hidCount=(state.hidCount||0)+1;note('CUERPO ESCONDIDO',1.8);if(!e.hidOnce){e.hidOnce=true;train('sigilo',10)}}}
function pushAway(p){const hit=host.shove(p,state.foes);p.energy=Math.max(0,p.energy-8);sfx('dash');if(hit.length>1)note('SE LLEVÓ PUESTO A '+(hit.length-1),1.6)}
function startDeed(p,c){
 if(c.type==='finish'){
  const e=c.foe,low=!!e.down||e.exposed>0,at=deed.chestOf(e),throat=deed.turned(p,e);
  if(throat){deed.begin(p,'finish',{foe:e,throat,low:false,yaw:Math.atan2(at[0]-p.x,p.z-at[1]),spot:deed.behindOf(p,e)});sound.play('draw',settings.volume*.4,p,p);return}
  deed.begin(p,'finish',{foe:e,low,yaw:Math.atan2(at[0]-p.x,p.z-at[1]),spot:deed.standFor(p,e)});sfx('draw');return;
 }
 const b=c.leaf,yaw=doors.pushYaw(b,p),quiet=p.crouched;
 deed.begin(p,quiet?'ease':'boot',{leaf:b,yaw,spot:quiet?null:b.leaf.hor?[p.x,b.z+Math.cos(yaw)*.92]:[b.x-Math.sin(yaw)*.92,p.z]});if(!quiet)sfx('dash');
}
function landDeed(p,d){
 if(d.kind==='finish'){
  const e=d.foe,before=hitSnapshot(e),[cx,cz]=deed.chestOf(e),[nx,nz]=norm(p.x-cx,p.z-cz),y=e.y+(e.down?.45:d.low?.95:1.2);
  combo.addMove(state.combo,'finish',state.time);if(d.throat){e.held=e.choked=false;e.eased=true}deed.finishBlow(p,e);
  if(d.throat){sound.play('slash',settings.volume*.35,p,p);confirmedImpact(p,e,before,[cx-nx*.1,e.y+1.46,cz-nz*.1],true);p.energy=Math.min(p.maxEnergy||100,p.energy+deed.FINISH.energy);train('machete',16);train('sigilo',6);note('ELIMINACIÓN SILENCIOSA',1.4);return}
  sfx('slash');confirmedImpact(p,e,before,[cx+nx*.2,y,cz+nz*.2],true);
  p.energy=Math.min(p.maxEnergy||100,p.energy+deed.FINISH.energy);train('machete',e.health<=0?16:6);note(e.health<=0?'REMATE':'REMATE · EL JEFE SIGUE EN PIE',1.4);return;
 }
 const b=d.leaf;if(!doors.shut(b))return;
 const hit=d.kind==='boot'?doors.behind(b,p,state.foes,state.data.solids):[];doors.openDoor(b,p,state.data.solids,d.kind==='boot');
 if(d.kind!=='boot')return;
 combo.addMove(state.combo,'breach',state.time);p.noise=Math.max(p.noise||0,doors.DOOR.noise);sound.play('hit',settings.volume,p,p,{rate:.5});sfx('clash',p);weigh(state.jolt,{hold:.02,power:.8});
 let down=0;for(const e of hit){if(knockdown(e,d.yaw,1.1))down++;else if(e.role!=='machine')e.stun=Math.max(e.stun||0,.5)}
 if(down)note(down>1?'PUERTAZO A '+down:'PUERTAZO · REMATALO',1.6);
}
function resolveSlam(p){
 if(state.mode==='raid'){
  combo.addMove(state.combo,'slam',state.time);
  const before=new Map(state.foes.map(e=>[e,hitSnapshot(e)]));
  for(const {actor:e} of shock(p,state.foes,state.data.solids,SLAM.radius)){confirmedImpact(p,e,before.get(e),[e.x,e.y+.9,e.z],true);launch(e,p,.62)}
 }
 for(let i=0;i<7;i++){const a=i*Math.PI*2/7;addImpact(state,{kind:'dust',point:[p.x+Math.sin(a)*.9,p.y+.06,p.z+Math.cos(a)*.9],origin:[p.x,p.y+.5,p.z],normal:[0,1,0]})}
 p.noise=Math.max(p.noise||0,12);p.slammed=0;sfx('clash',p);
}
function slash(p){if(!canAct(p,'slash')||p.guard)return;p.linkSlash=!p.enemy&&!p.villager&&p.attack==='slash'?swordPose(p,true):null;p.followThrough=0;
 p.plunge=!p.enemy&&!p.villager&&!p.grounded&&p.vy<-.5&&!p.wall;p.combatLock=.4;p.ambush=p.enemy||p.villager?null:new Set(state.foes.filter(unaware));p.rising=!p.enemy&&!p.villager&&p.riseBuffer>0&&p.grounded&&p.energy>=14;if(p.rising){p.energy-=14;p.riseBuffer=0;p.plunge=false}p.attack='slash';p.attackAge=0;p.hitDone=false;p.slashHits=new Set();p.lastSlashAge=SLASH.windup;p.slashSerial=(p.slashSerial||0)+1;p.reload=0;p.slashSide=-(p.slashSide||-1);sfx('slash',p)}
function resolveSlash(p){
 if(p.attack!=='slash'||p.attackAge<SLASH.windup||p.attackAge>SLASH.activeEnd+.017)return;
 let foes=p.enemy?[state.p,...militia.fighters(state.friends),...dogTarget(),...runaway()]:state.foes,before=new Map(foes.map(e=>[e,hitSnapshot(e)])),lucky=!p.enemy&&!p.villager&&p.ex?.crit>0&&Math.random()<p.ex.crit;const plain=p.styleBonus||0;if(lucky)p.styleBonus=plain*2+1;const hits=strike(p,foes,state.data.solids);if(lucky){p.styleBonus=plain;if(hits.length)note('GOLPE CERTERO',1)}if(!p.enemy&&!p.villager&&hits.length)p.counter=0;
 for(let h of hits){let e=h.actor;if(!p.enemy&&!p.villager){e.last={blade:true};if(e.bracerOff){e.bracerOff=false;note('LO ATAJÓ CON EL BRAZAL · SE LE ROMPIÓ',1.4)}}let [nx,nz]=norm(p.x-e.x,p.z-e.z),height=1.19+(p.slashSide||1)*.065;if(p.ambush?.has(e))note(e.health<=0?'ELIMINACIÓN SILENCIOSA':'GOLPE SORPRESA');const parried=(e.blockSerial||0)!==before.get(e).blockSerial;confirmedImpact(p,e,before.get(e),[e.x+nx*.29,e.y+height,e.z+nz*.29],true);if(!p.enemy&&!parried)train('machete',e.health<=0?14:3);if(!p.enemy&&!parried){if(p.rising){if(launch(e,p))combo.addMove(state.combo,'lift',state.time)}else juggle(e)}else if(!p.enemy&&e.craft==='shield'&&(p.rising||p.plunge))opened(e)}
}
const folkNear=p=>state.friends.filter(c=>c.folk&&Math.hypot(c.x-p.x,c.z-p.z)<2.1&&Math.abs(c.y-p.y)<1).map(c=>({type:'folk',id:c.folk,name:tale.folkOf(c.folk).name.toUpperCase()}))[0]||null;
// A practised eye finds something else: it goes straight to the stock.
function findMore(c){if(c.pack||c.stash||Math.random()>=craft.luck(craft.level(save,'rebusque')))return '';const k=['metal','circuits','supplies'][Math.floor(Math.random()*3)];save.stock[k]++;return materials({[k]:1})}
// What something is, in words: equipment by its name, the rest by its contents.
function lootText(c){return c.quest||c.pack||c.gear||c.mod?c.name:Object.values(c.loot||{}).some(n=>n>0)?materials(c.loot):c.name}
// Rounds and grenades go to the vest just by walking over them, full pack or not.
function takeRounds(c,tell=true){
 const p=state.p,own=arms.stow(p,c.ammo||0),n=own+stowSpare((c.ammo||0)-own),g=Math.min(c.grenades||0,nade.CARRY-state.grenades);if(!n&&g<=0){if(c.ammo&&!c.toldFull){c.toldFull=true;note('CARGADORES LLENOS · '+p.reserve+' BALAS DE RESERVA',1.6)}return false}
 c.ammo-=n;if(g>0){state.grenades+=g;c.grenades-=g}
 if(tell){note([n?'+'+n+' BALAS':'',g>0?'+'+g+' GRANADA'+(g>1?'S':''):''].filter(Boolean).join(' · '),1.4);sfx('reload')}return true;
}
// Seats are read from the map once, and again if the map changes.
function freeSeat(p){
 if(state.seatsOf!==state.data){state.seatsOf=state.data;state.seats=bench.seats(state.data.solids,[...state.data.decor,...land.places.flatMap(v=>town.built(state.data,v.id).filter(q=>q.kind==='fogon').flatMap(town.logs))])}
 if(p.drag||p.holding||p.deed||!p.grounded||p.attack||state.mode==='raid'&&(state.alert>1||state.siege||state.holdout?.left))return null;
 const spot=bench.seatAt(state.seats,p,[...state.foes,...state.friends]);return spot?{type:'seat',spot,name:'SENTARSE'}:null;
}
function seatAction(p,spot){
 if(!p.seat){wall.leave(p);bench.sit(p,spot);resetInput();return}
 if(p.seat.k<1||p.seat.up)return;
 if(p.seat.mate){bench.putAway(p);return}p.seat.mate=.001;if(!state.toldMate){state.toldMate=true;note('UNOS MATES · MOVETE PARA LEVANTARTE',2.6)}
}
// ---- On the water
function getAboard(p,b,at=false){
 wall.leave(p);p.kick=p.wall=p.hang=0;if(p.rifleId&&p.weapon!=='rifle')p.weapon='rifle';boat.board(p,b);b.gun=b.ready=0;if(at){b.k=1;b.from=null}resetInput();sfx('step');
 const coming=at?[]:myCrew().filter(c=>gang.standing(c)&&c.crew.order==='seguir'&&!c.boat&&Math.hypot(c.x-b.x,c.z-b.z)<gang.CALL);if(coming.length)warn('ESPERÁ QUE '+(coming.length>1?'SUBAN ':'SUBA ')+coming.map(nameUp).join(', '),3);
 if(!at&&!state.toldBoat){state.toldBoat=true;note(padHUD?'REMÁ CON LA PALANCA · B REMANDO: FUERTE · B QUIETO: SIN RUIDO · L2: TIRAR':'WASD REMAR · SHIFT FUERTE · Z SIN RUIDO · APUNTÁ PARA TIRAR',4.5)}
}
function updateBoat(p,dt,wx,wz){
 const b=p.boat;if(p.tooDeep){p.tooDeep=false;if(!b&&!((state.deepHint||0)>state.time)){state.deepHint=state.time+12;warn('ES HONDO · HACE FALTA UNA CANOA',2.4)}}
 if(!b)return;const near=[...(state.boats||[])];b.was={x:b.x,z:b.z,yaw:b.yaw};
 if(take('dash'))b.burst=2.4;b.burst=Math.max(0,(b.burst||0)-dt);const hard=(b.burst>0||keys.has('ShiftLeft')||keys.has('ShiftRight'))&&p.energy>1;
 if(take('crouch')){b.pace=b.pace==='quiet'?'normal':'quiet';note(b.pace==='quiet'?'REMÁS SIN SALPICAR · CASI NO TE OYEN':'RITMO NORMAL',1.6)}
 for(const k of [...queue])if(!['loot','reload','torch','light','instinct','map','pause','med','whistle'].includes(k))queue.delete(k);
 // Aiming, firing or loading he lays the paddle down and lets her drift.
 if(b.k>=1&&p.weapon==='rifle'&&(p.aiming||(fireHeld||pad.fire)||p.fireBuffer>0||p.reload>0||p.combatLock>0))b.ready=.55;else b.ready=Math.max(0,(b.ready||0)-dt);
 b.gun=clamp((b.gun||0)+(b.ready>0?dt/.38:-dt/.32),0,1);if(b.ready>0){wx=wz=0}
 const swing=Math.atan2(Math.sin(p.yaw-b.yaw),Math.cos(p.yaw-b.yaw));b.reach=Math.abs(swing)<boat.TWIST;
 if(b.gun>=1&&!b.reach&&((fireHeld||pad.fire)||p.fireBuffer>0)&&!((state.boatHint||0)>state.time)){state.boatHint=state.time+4;warn('A TUS ESPALDAS NO LLEGÁS · GIRÁ LA CANOA',2)}
 if(b.k>=1){const at=[p.x,p.y,p.z];tickActor(p,dt,boat.PLANKS,{x:0,z:0});[p.x,p.y,p.z]=at}else{p.fireBuffer=0;p.aiming=false}
 const said=boat.tickBoat(p,{x:wx,z:wz,hard},dt,state.data.solids,near),on=b.row>.5;
 if(on&&hard)p.energy=Math.max(0,p.energy-9*dt);else p.energy=Math.min(p.maxEnergy||100,p.energy+16*dt);
 if(said==='stroke'){const soft=b.pace==='quiet'&&!hard,n=soft?5+Math.floor(Math.random()*3):(b.stroke=((b.stroke||0)+1+Math.floor(Math.random()*4))%5);sound.work('paddle'+n,settings.volume*(hard?1:soft?.34:.7),p,p,{rate:hard?1.14:.97+.06*Math.random()})};if(said==='bump')sfx('step');
 if((b.look=(b.look||0)-dt)<=0){b.look=.2;const was=b.reeds;b.reeds=boat.inReeds(state.reeds,b.x,b.z);if(b.reeds&&!was&&!state.toldReeds){state.toldReeds=true;note('ENTRE LOS JUNCOS, DESPACIO, NO TE VEN',2.6)}}
}
// What the canoe carries goes home with him if she lies near the dock.
function unloadBoats(){
 if(!state.run)return;for(const b of save.world.boats){if(!b.items.length||Math.hypot(b.x-boat.berths[0].x,b.z-boat.berths[0].z)>30)continue;
  bond.pour(state.run.cargo,b.items);b.items=[];note('LA CARGA DE LA CANOA QUEDÓ EN EL CAMPAMENTO',3)}
 // So do the saddlebags, if the horse came along.
 const o=save.world.horse,h=state.horse;if(o?.items.length&&h&&(mineNear(60)||Math.hypot(h.x-stud.post.x,h.z-stud.post.z)<60)){bond.pour(state.run.cargo,o.items);o.items=[];note('DESCARGASTE LAS ALFORJAS DE '+h.name,3)}
}
const mineNear=(d=6)=>{const h=state.horse,p=state.p;return state.mode==='raid'&&!!h&&!!save.world.horse&&h.mode!=='dead'&&h.mode!=='flee'&&(p.horse===h||Math.hypot(h.x-p.x,h.z-p.z)<d&&Math.abs(h.y-p.y)<1.5)};
// Where a load can be passed to from here: the canoe, the saddlebags.
function holdsNear(){
 const p=state.p,l=[];if(state.mode!=='raid')return l;const b=p.boat||boat.boatAt(state.boats||[],p);
 if(b)l.push({src:b,get items(){return b.items},cap:boat.holdSize(save),title:'La canoa',into:'LA CANOA',tip:'Si la dejás en el muelle del refugio, la carga llega sola al volver.'});
 if(mineNear()){const o=save.world.horse,n=bond.toNext(o);l.push({src:o,get items(){return o.items},cap:bond.bagSize(o),title:'Alforjas de '+state.horse.name+' · '+bond.rankName(o).toLowerCase(),into:'LAS ALFORJAS',tip:(n?'Montalo, dale de comer y cepillalo: con más confianza carga más. ':'Es leal: carga todo lo que puede. ')+'Si lo matan, quedan ahí tiradas.'})}
 return l}
function loadHold(hold,id=null){
 const b=hold.src,r=state.run;if(!r)return false;const cap=hold.cap,chosen=r.cargo.filter(c=>!id||c.id===id);let n=0;
 for(const c of chosen){if(inv.used({cargo:[...b.items,c]})>cap)continue;const heap=c.id==='materiales'&&b.items.find(i=>i.id==='materiales');if(heap)for(const k in c.loot)heap.loot[k]=(heap.loot[k]||0)+c.loot[k];else b.items.push(c);r.cargo.splice(r.cargo.indexOf(c),1);n++}
 state.bag=inv.totals(r);refit();saveSortie();sfx('loot');note(n?n<chosen.length?'NO ENTRÓ TODO EN '+hold.into:'CARGADO EN '+hold.into:'NO ENTRA MÁS EN '+hold.into,2);return n>0;
}
function unloadHold(hold){
 const b=hold.src;if(!state.run)return;const shelf={stash:[{id:'canoa',items:b.items}]},got=road.unhide(shelf,'canoa',state.run,inv.room);b.items=shelf.stash[0]?.items||[];state.bag=inv.totals(state.run);refit();saveSortie();sfx('loot');note(got?.n?'PASASTE LO QUE ENTRA A LA MOCHILA':'NO ENTRA NADA MÁS',2);
}
// ---- On horseback
const fitsSomewhere=c=>!!inv.room(state.run,c)||mineNear()&&bond.bagRoom(save.world.horse,c);
function dropBags(h){const s=bond.spill(save.world,h);if(s)stashBoxes();return !!s}
function closer(h){const o=save.world.horse;stud.raise(h,o);sound.work('nicker',settings.volume,h,state.p,{reach:70});note(h.name+' YA ES '+bond.rankName(o)+' · MÁS AGUANTE Y '+bond.bagSize(o)+' ESPACIOS EN LAS ALFORJAS',4.5);store()}
// Where the free hand goes: muzzle, coat or halter, as seen from his side.
const sideOf=(h,p)=>(p.x-h.x)*Math.cos(h.yaw)+(p.z-h.z)*Math.sin(h.yaw)<0?-1:1,onHorse=(h,side,ahead,y)=>[h.x+Math.cos(h.yaw)*side+Math.sin(h.yaw)*ahead,h.y+y,h.z+Math.sin(h.yaw)*side-Math.cos(h.yaw)*ahead];
function handOn(h,p,t,kind){
 const s=sideOf(h,p),k=clamp(t/.3,0,1),w=Math.sin(t*(kind==='brush'?6.5:3.4));
 return {k,at:kind==='brush'?onHorse(h,s*.34,.30+.17*w,1.28+.06*Math.cos(t*6.5)):kind==='pat'?onHorse(h,s*.24,.62+.08*w,1.42):onHorse(h,s*.10,1.22,kind==='feed'?1.46+.02*w:1.52+.02*w)}}
function startCare(p){
 const h=state.horse,kind=bond.needs(save.world.horse,save.world.clock,state.run);if(state.care)return;releaseMouseAim();endAim(p,true);cancelGuard(p);p.reload=0;if(p.rifleId&&p.weapon!=='rifle')p.weapon='rifle';
 const s=sideOf(h,p);state.care={kind,t:0,go:0,spot:onHorse(h,s*(kind==='feed'?.62:.86),kind==='feed'?1.30:.34,0),hp:p.health};h.mode='idle';h.w=0;sound.work('snort',settings.volume*.5,h,p)}
function updateCare(p,h,dt,wx,wz){
 const c=state.care,stop=()=>{state.care=null;p.tend=null;h.tended=false};if(p.horse||p.deed||p.down||!p.grounded||p.health<c.hp||Math.hypot(wx,wz)>.4||h.mode!=='idle'||p.aiming||fireHeld||pad.fire||p.shotAge<.1){stop();return}
 h.tended=true;const dx=c.spot[0]-p.x,dz=c.spot[2]-p.z,d=Math.hypot(dx,dz);
 // A couple of steps to stand beside him, then the hand.
 if(!c.near&&d>.07&&(c.go+=dt)<1.6){c.step={x:dx/d*Math.min(.45,.12+d),z:dz/d*Math.min(.45,.12+d)};return}c.near=true;c.step={x:0,z:0};
 const to=handOn(h,p,c.t,c.kind).at,want=Math.atan2(to[0]-p.x,-(to[2]-p.z));p.yaw+=Math.atan2(Math.sin(want-p.yaw),Math.cos(want-p.yaw))*(1-Math.exp(-dt*7));if(p.crouched)p.crouched=false;
 c.t+=dt;p.tend=handOn(h,p,c.t,c.kind);if(c.t<bond.CARE[c.kind].time)return;
 const got=bond.care(save.world.horse,c.kind,save.world.clock,state.run);stop();if(!got)return;h.fear=0;h.hp=Math.min(h.life,h.hp+got.heal);state.bag=inv.totals(state.run);sound.work('nicker',settings.volume*.7,h,p,{reach:40});
 if(got.up)closer(h);else note(c.kind==='feed'?h.name+' COMIÓ · SE REPONE Y TE TIENE MÁS CONFIANZA':c.kind==='brush'?'CEPILLASTE A '+h.name+' · TE TIENE MÁS CONFIANZA':h.name+' ESTÁ TRANQUILO',2.2);saveSortie()}
const downTo=p=>stud.dismount(p,stud.beside(state.data.solids,p.horse));
function getDown(p){if(!p?.horse)return;downTo(p);resetPose(p);p.combatLock=.2}
function getUp(p){
 const h=state.horse;if(!stud.near(h,p))return;wall.leave(p);p.kick=p.wall=p.hang=0;if(p.rifleId&&p.weapon!=='rifle')p.weapon='rifle';stud.mount(p,h);resetInput();sfx('step');
 if(!state.toldHorse){state.toldHorse=true;note(padHUD?'B: GALOPE · A: SALTAR · B QUIETO: AL PASO · L2: TIRAR':'SHIFT GALOPE · ESPACIO SALTAR · Z AL PASO · APUNTÁ PARA TIRAR',4.5)}
}
function hoof(h,p,loud){const g=groundUnder(state.data.items,h,sky.rain),own=g==='grass'||g==='mud'||h.wet>.1?'turf':'hoof';sound.steps?.(settings.volume*loud*.66,h,p,{ground:own,run:h.v>5});if(h.wet>.1||g==='wet')sound.steps?.(settings.volume*loud*.42,h,p,{ground:'wet',run:h.v>5})}
// Back in the camp he waits at the rail, fed and looked after.
function homeward(){
 const w=save.world;state.theft=state.care=null;state.p.tend=null;state.studs=[];if(!w.horse){state.horse=null;return}
 if(Math.hypot(w.horse.x-stud.post.x,w.horse.z-stud.post.z)>45||state.horse?.mode==='flee')Object.assign(w.horse,stud.post);w.horse.hp=barn.stableOf(w.horse.from).life;state.horse=null;
}
// He is gone: dead, or left behind. The stable he came from gets another later.
function loseHorse(h,p){
 const ridden=p.horse===h;if(ridden){getDown(p);p.stun=.6;p.crouched=true}state.care=null;p.tend=null;const left=dropBags(h);barn.lose(save.world);stud.kill(h);h.until=state.time+240;state.horse=null;(state.studs||=[]).push(h);sound.work('whinny',settings.volume,h,p,{reach:80,rate:.86});sfx('hit');warn('MATARON A '+h.name+(left?' · LAS ALFORJAS QUEDARON AHÍ':' · HAY OTROS EN LAS CABALLERIZAS'),4);saveSortie();
}
const soakFor=(h,p)=>(n)=>{if(h.k<1||Math.random()>stud.SHARE)return false;const x=n*(p.kit?.blast&&n>40?.8:1);addImpact(state,{kind:'dust',point:[h.x,h.y+1.1,h.z],origin:[h.x,h.y+.5,h.z],normal:[0,1,0]});h.hits=(h.hits||0)+x;if(!((h.cried||0)>state.time)){h.cried=state.time+2.2;sound.work('whinny',settings.volume*.8,h,p,{reach:60})}return true};
// Horses in the enemy's stalls: come up walking, or they give him away.
function updateStables(p,dt){
 const w=save.world,l=state.studs||=[];if(!((state.stallsAt||0)>state.time)){state.stallsAt=state.time+.5;
  for(const s of barn.waiting(w)){const d=Math.hypot(s.x-p.x,s.z-p.z);if(d<110&&!l.some(h=>h.stall===s.id))l.push(Object.assign(stud.stalled(s,w.studs[s.id].n)))}
  state.studs=l.filter(h=>h.mode==='dead'?h.until>state.time&&Math.hypot(h.x-p.x,h.z-p.z)<160:Math.hypot(h.x-p.x,h.z-p.z)<130);
  if(!w.horse&&!state.toldStud&&state.time>14&&!state.holdout&&!state.siege&&pace.room(state.pace)&&!state.foes.some(e=>e.ai?.seen)){state.toldStud=true;note('EN LA ESTANCIA GUARDAN CABALLOS · HERRADURA ROJA EN EL MAPA',5)}}
 for(const h of state.studs){
  if(h.mode==='dead'){h.fall=Math.min(1,h.fall+dt/.75);continue}const d=Math.hypot(h.x-p.x,h.z-p.z);if(d>barn.HUSH||save.world.places[barn.placeOf(h.stall)]?.free||(h.wary||0)>state.time)continue;
  if(p.speed>barn.LOUD||p.dash>0||p.shotAge<.2){h.wary=state.time+11;h.fear=30;sound.work('neigh',settings.volume,h,p,{reach:90});const heard=state.foes.filter(e=>e.health>0&&Math.hypot(e.x-h.x,e.z-h.z)<barn.EAR);hearAt(state.foes,h.x,h.z,barn.EAR);warn(heard.length?'RELINCHÓ · TE ESCUCHARON':'RELINCHÓ · ACERCATE CAMINANDO',2.4)}
 }
 const t=state.theft;if(!t)return;t.t+=dt;p.tend=handOn(t.h,p,t.t,'halter');if(p.health<t.hp||Math.hypot(p.x-t.x,p.z-t.z)>.5||!stud.near(t.h,p)||p.down){state.theft=null;note('SOLTASTE EL CABESTRO',1.4);return}
 if(t.t<barn.LOOSEN)return;state.theft=null;p.tend=null;const id=t.h.stall;if(state.horse)dropBags(state.horse);const own=barn.claim(w,id,{x:t.h.x,z:t.h.z,yaw:t.h.yaw});if(!own)return;
 state.studs=state.studs.filter(h=>h!==t.h);state.horse=stud.steed(own);getUp(p);sfx('loot');note(state.horse.name+' ES TUYO · SACALO DE ACÁ',3);store();saveSortie();
}
function updateHorse(p,dt,wx,wz){
 p.tend=null;updateStables(p,dt);if(!save.world.horse)return;const h=state.horse??=stud.stable(state.data.solids,stud.steed(save.world.horse));h.soak??=soakFor(h,p);Object.assign(save.world.horse,{x:h.x,z:h.z,yaw:h.yaw,hp:h.hp});stud.mend(h,dt);
 if(h.hits){const n=h.hits;h.hits=0;if(stud.wound(h,n)){loseHorse(h,p);return}}
 h.load=bond.bagUsed(save.world.horse)/bond.bagSize(save.world.horse);h.was={x:h.x,y:h.y,z:h.z,yaw:h.yaw};if(state.care)updateCare(p,h,dt,wx,wz);
 if(p.horse!==h){if(h.mode==='idle'&&!h.air&&h.v<.02&&(h.wait=(h.wait||0)+dt)>1)return;const said=stud.tickLoose(h,p,dt,state.data.solids);if(said==='hoof')hoof(h,p,.8);if(h.mode!=='idle')h.wait=0;return}
 if(take('dash'))h.burst=6;if(h.v<1&&!(wx||wz))h.burst=0;h.burst=Math.max(0,(h.burst||0)-dt);const hard=h.burst>0||keys.has('ShiftLeft')||keys.has('ShiftRight')||padDown('crouch')&&Math.hypot(wx,wz)>.5,jump=take('jump');
 if(take('crouch')){h.pace=h.pace==='walk'?'trot':'walk';note(h.pace==='walk'?'AL PASO · CASI NO SE OYEN LOS CASCOS':'AL TROTE',1.6)}
 if(take('grab')){getDown(p);return}
 if(take('swap'))queue.add('other');for(const k of [...queue])if(!['loot','reload','torch','light','instinct','map','pause','med','gun1','gun2','other'].includes(k))queue.delete(k);
 // Reins in one hand and gun up: he keeps the pace he had.
 if(h.k>=1&&p.weapon==='rifle'&&(p.aiming||(fireHeld||pad.fire)||p.fireBuffer>0||p.reload>0||p.combatLock>0))h.ready=.55;else h.ready=Math.max(0,(h.ready||0)-dt);
 h.gun=clamp((h.gun||0)+(h.ready>0?dt/.32:-dt/.32),0,1);h.reach=Math.abs(Math.atan2(Math.sin(p.yaw-h.yaw),Math.cos(p.yaw-h.yaw)))<stud.TWIST;
 if(h.gun>=1&&!h.reach&&((fireHeld||pad.fire)||p.fireBuffer>0)&&!((state.boatHint||0)>state.time)){state.boatHint=state.time+4;warn('A TUS ESPALDAS NO LLEGÁS · GIRÁ EL CABALLO',2)}
 if(h.k>=1){const at=[p.x,p.y,p.z];saddle.deck=p.y;tickActor(p,dt,saddle,{x:0,z:0});[p.x,p.y,p.z]=at}else{p.fireBuffer=0;p.aiming=false}
 // Shots that find the rider scare the horse.
 const hurt=(h.rider??p.health)-p.health;h.rider=p.health;if(p.down||p.launched||hurt>0&&stud.spook(h,hurt)||h.fear>=h.nerve){const from=p.hurtBy||p;p.down=null;p.launched=false;getDown(p);p.stun=.45;p.crouched=true;stud.flee(h,from.x??p.x,from.z??p.z);sound.work('whinny',settings.volume,h,p,{reach:70});warn(h.name+' SE ASUSTÓ · SILBALE CUANDO PASE',3);sfx('hit');return}
 const said=stud.tickRide(p,{x:wx,z:wz,hard,jump},dt,state.data.solids);
 if(said==='hoof')hoof(h,p,1);if(said==='land'){hoof(h,p,1);sfx('step')}if(said==='bump'&&!((h.bumped||0)>state.time)){h.bumped=state.time+1;sfx('step')}
 if(h.v>.5&&bond.ride(save.world.horse,h.v*dt))closer(h);
 if(h.v>6.4&&h.k>=1)trample(p,h);
}
const saddle=Object.assign([],{deck:0});
// At a canter or faster, whoever is in front goes down.
function trample(p,h){
 const s=Math.sin(h.yaw),c=-Math.cos(h.yaw);for(const e of state.foes){if(e.health<=0||e.down||e.afloat||Math.abs(e.y-h.y)>1||(e.trod||0)>state.time)continue;const dx=e.x-h.x,dz=e.z-h.z,a=dx*s+dz*c,q=Math.abs(dx*c-dz*s);if(a<-.2||a>1.7||q>.72)continue;
  e.trod=state.time+1.5;const before=hitSnapshot(e);damage(e,Math.round(16+h.v*2.4),p);confirmedImpact(p,e,before,[e.x,e.y+1,e.z]);if(e.health>0&&!knockdown(e,h.yaw,1.5))e.stun=Math.max(e.stun||0,.6);h.v*=e.craft==='dog'?.95:.80;sfx('hit')}
}
// ---- The motor launch
function dropLaunch(){const l=state.launch;if(l){save.world.launch={...save.world.launch,s:l.s,dir:l.dir};state.foes=(state.foes||[]).filter(e=>!l.crew.includes(e))}state.launch=null}
// She can be broken: rounds in the fuel drum or the motors, or grenades.
function hurtLaunch(n,part){
 const l=state.launch,said=l&&motor.wound(l,n,part);if(said==='smoke')note('LA LANCHA ECHA HUMO · DALE AL TAMBOR DE NAFTA',2.6);if(said!=='boom')return;
 const p=state.p,s=Math.sin(l.yaw),c=-Math.cos(l.yaw),d=Math.hypot(l.x-p.x,l.z-p.z),w=save.world.launch,had=l.looted;
 for(const [t,y] of [[-2,.6],[-.3,.9],[1.4,.5]])state.blasts.push({x:l.x+s*t,y,z:l.z+c*t,age:0,life:1.5,max:1.5});
 for(const e of l.crew)if(e.health>0){e.inv=0;e.armor=0;damage(e,9999,p)}
 if(d<7.5)damage(p,Math.round(48*(1-d/7.5)),l);weigh(state.jolt,{power:Math.max(0,1.5-d/22),side:.6});sound.boom(settings.volume,l,p)||sound.play('shot',settings.volume,l,p,{rate:.4});
 hearAt(state.foes,l.x,l.z,60);if(state.pressure)heat.addHeat(state.pressure,'blast');w.next=Math.max(w.next,save.world.clock+motor.LAUNCH.back);save.xp+=80;if(!had)launchCargo(l,true);warn('LA LANCHA VOLÓ · +80 XP'+(had?'':' · LA CARGA FLOTÓ HASTA LA ORILLA'),4);store();
}
// What she carried: on board if the crew fell, washed ashore if she blew up.
function launchCargo(l,ashore){
 l.looted=true;let x=l.x,z=l.z,y=-.05;
 if(ashore)search:for(let r=3;r<26;r+=1.5)for(let i=0;i<16;i++){const a=i*.393+r,X=l.x+Math.cos(a)*r,Z=l.z+Math.sin(a)*r;if(waterAt(X,Z)<.25&&!blocked(state.data.solids,X,Z,.1,.5)){x=X;z=Z;y=floorAt(state.data.solids,X,Z,.4);break search}}
 state.caches.push({id:'lancha-'+Math.round(save.world.clock),name:'Carga de la lancha',x,z,y,size:2,rarity:'rare',ammo:24,grenades:1,loot:{metal:4,circuits:4,supplies:3}});
}
function updateLaunch(p,dt){
 const w=save.world.launch;let l=state.launch;
 if(!l){if(save.world.clock<w.next||state.mode!=='raid')return;l=motor.freshLaunch(w);if(Math.hypot(l.x-p.x,l.z-p.z)<95)return;state.launch=l;
  l.crew=motor.crewSeats.map((s,i)=>{const [x,z]=motor.seatAt(l,s),e=recruit({x,z,role:i?'patrol':'elite',weapon:'rifle',gun:i===1?'smg':'carbine',level:1,title:['Artillero de la lancha','Timonel'][i]},i),hp=e.health,rank=e.rank;placeSentry(e,[x,z,motor.deck,l.yaw,1.25],i);Object.assign(e,{health:hp,maxHP:hp,rank,title:['Artillero de la lancha','Timonel'][i],afloat:true});e.ai.oldHP=hp;state.foes.push(e);return e});return}
 const said=motor.tickLaunch(l,p,dt,{block:p.boat}),d=Math.hypot(l.x-p.x,l.z-p.z),seen=l.crew.some(e=>e.health>0&&e.ai?.seen);
 {const e=l.crew[1];if(e)e.helm=e.health>0&&!e.ai.seen&&!(e.ai.memory>0)}
 w.s=l.s;w.dir=l.dir;if(said==='gone'){state.launch=null;state.foes=state.foes.filter(e=>!l.crew.includes(e));return}
 if(said==='adrift'){w.next=Math.max(w.next,save.world.clock+motor.LAUNCH.back);launchCargo(l,false);note('LA LANCHA QUEDÓ A LA DERIVA · TIENE CARGA',3.5);favour('kill',0)}
 if(l.adrift&&d>110){state.launch=null;state.foes=state.foes.filter(e=>!l.crew.includes(e));return}
 const heard=!l.adrift&&d<78;if(heard&&!l.told&&(p.boat||p.wet>.1||d<45)){l.told=true;warn('MOTOR EN EL RIACHO · ESCONDETE, O TIRALE AL TAMBOR DE NAFTA',3.5)}if(l.dry&&d>110){dropLaunch();return}if(d>150)l.told=false;l.heard=!l.adrift&&(d<motor.LAUNCH.hear||save.help.lookout>save.world.clock);l.sees=seen;
}
function updateSeat(p,dt,x,z,firing){
 if(!p.seat)return;const move=Math.hypot(x,z)>.35||firing||[...queue].some(k=>!['loot','instinct','torch','light','map','pause'].includes(k));
 for(const k of [...queue])if(k!=='loot'&&k!=='torch'&&k!=='light')queue.delete(k);p.fireBuffer=0;
 const now=bench.tickSeat(p,dt,{move});p.energy=Math.min(p.maxEnergy||100,p.energy+20*dt);
 if(now==='pour'||now==='sip')sound.mate?.(settings.volume,now);
 if(now==='round'){const n=bench.warm(p,state.mode==='raid');if(n)note('UN AMARGO · +'+n+' DE VIDA',1.6);
  if(!p.seat?.guest)chatter(p,true)}
 if(now==='shared'){const e=p.seat?.last;if(!e||!spreadRumor(p,e))chatter(p)}
 if(state.mode==='base'&&p.seat?.mate&&!p.seat.with)callRound(p);
}
function chatter(p,alone=false){
 const who=state.friends.filter(c=>c.health>0&&(!c.captive||c.freed)&&Math.hypot(c.x-p.x,c.z-p.z)<6).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];
 if(who&&(!alone||p.seat?.rounds%2===1))speak(who,save.world.rumor.active&&!alone?'¿Y? ¿Fuiste a ver lo que te conté?':bench.words[state.mateLine=((state.mateLine??-1)+1)%bench.words.length]);
}
function speak(e,text){shout(e,(e.title&&e.folk?e.title.split(' ')[0]+': ':'')+text);state.bark.life=2.2+text.length*.055}
// Whoever is around the camp comes to sit beside him, up to two.
function callRound(p){
 p.seat.with=[];const far=c=>Math.hypot(c.x-p.x,c.z-p.z),free=state.friends.filter(c=>c.folk&&!c.guest&&c.health>0&&far(c)<18).sort((a,b)=>far(a)-far(b));
 for(const spot of bench.beside(state.seats,{...p.seat},[...state.friends.filter(c=>c.seat||c.guest)])){const e=free.shift();if(!e)break;invite(e,spot,p.seat.with.length*1.8);p.seat.with.push({e,side:spot.side})}
 if(p.seat.with.length)speak(p.seat.with[0].e,'¿Hay lugar para uno más?');
}
function spreadRumor(p,e){
 const w=save.world;if(!gossip.ready(w))return false;
 const told=gossip.tell(w,e.title||'Un vecino',rumorCtx());
 if(!told)return false;speak(e,told.say);joined('rumor');note('RUMOR · '+told.label.toUpperCase()+' · MARCADO EN EL MAPA',4.5);sfx('loot');store();return true;
}
function rumorCtx(){
 state.rods??=rod.rods(state.data.solids);const w=save.world,solids=state.data.solids,open=openCamps(land.epoch(w)).map(c=>({...c,cleared:w.camps[c.id]>w.clock}));
 return {from:{x:baseSys.refugeGate.x,z:baseSys.refugeGate.z},shores:state.rods,camps:open,spot:(x,z)=>quest.freeSpots(solids,x,z,1,[3.4,4.6,2.8,5.6])[0]||null,route:(a,b)=>{const from=land.placeOf(a),to=land.placeOf(b),v=convoy.way(solids,[from.x,from.z],[to.x,to.z]);if(!v||v.len<150||v.len>560)return null;const [x,z]=convoy.along(v,v.len*.55);return {x,z}}};
}
function endRumor(kind,text){const a=save.world.rumor.active;if(a?.kind!==kind)return;gossip.settle(save.world);if(save.follow==='rumor')save.follow='';state.caches=state.caches.filter(c=>c.id!=='rumor');state.folkAt=0;if(text)note(text,3.5)}
function refreshRumor(){
 const w=save.world,old=gossip.expire(w);if(old){if(save.follow==='rumor')save.follow='';state.caches=state.caches.filter(c=>c.id!=='rumor');note('EL RUMOR YA ES VIEJO · PREGUNTÁ DE NUEVO EN EL FOGÓN',3)}
 if(state.mode==='raid'&&w.rumor.active?.kind==='jefe'){
  const p=state.p,solids=state.data.solids,a=w.rumor.active,name=(chiefs.find(c=>c.id===a.id)?.title||'').toUpperCase(),v=people.find(v=>v.key==='j:'+a.id);
  const got=gossip.bring(w,state.foes,p,{make:()=>{if(!v)return null;delete w.dead[v.key];const e=enlist(v);state.foes.push(e);return e},way:(q,s)=>convoy.way(solids,[q.x,q.z],[s.x,s.z]),free:(x,z)=>!blocked(solids,x,z,.1,.5)&&depthAt(x,z)<.1,seen:(x,z)=>lineClear(solids,p.x,p.y+1.6,p.z,x,1.2,z)&&Math.cos(Math.atan2(x-p.x,-(z-p.z))-p.yaw)>.3});
  if(got==='free'||got==='dead')endRumor('jefe',got==='free'?'ESE RUMOR YA NO CORRE · '+land.placeOf(a.id).name+' ES NUESTRO':name+' YA CAYÓ · EL RUMOR QUEDÓ VIEJO');
  else if(got==='comes')note(name+' VIENE LLEGANDO · LA MARCA LO SIGUE',4);else if(got==='home')note(name+' VOLVIÓ A SU CUARTEL · LA MARCA LO SIGUE',4)}
 const box=state.mode==='raid'&&gossip.box(w.rumor.active);if(box&&!state.caches.some(c=>c.id==='rumor'))state.caches.push(box);
}
const gateHere=p=>{const b=fort.gateOf(state.data.barriers);return fort.nearGate(p,b)?{type:'gate',gate:b,name:b.closed?'ABRIR LA TRANQUERA':'CERRAR LA TRANQUERA'}:null};
function moveGate(b,closed){
 if(closed&&!fort.gateClear(b,[state.p,...state.friends,...state.foes])){note('HAY ALGUIEN EN EL PASO',1.5);return false}
 if(!fort.shutGate(b,state.data.solids,closed))return false;sound.play('hit',settings.volume*.7,b,state.p,{rate:.62});return true;
}
function nearby(){let p=state.p;if(state.pray)return null;if(p.horse){if(p.horse.k<1)return null;const c=state.caches.filter(c=>!c.stash&&Math.hypot(c.x-p.x,c.z-p.z)<1.8&&Math.abs(c.y-p.horse.y)<1).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];return p.horse.v<2.6&&!p.horse.air?c||crewRide(p)||{type:'offhorse',name:'BAJAR DEL CABALLO'}:null}if(p.boat){if(p.boat.k<1)return null;const c=state.caches.filter(c=>!c.stash&&Math.hypot(c.x-p.x,c.z-p.z)<2.6&&Math.abs(c.y-p.y)<1.6).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];if(c)return c;const spot=boat.landing(state.data.solids,p.boat);return spot?{type:'land',spot,name:'BAJAR A TIERRA'}:null}if(p.seat)return p.seat.k<1||p.seat.up?null:{type:'seat',name:p.seat.mate?'GUARDAR EL MATE':'TOMAR MATE'};if(state.mode==='base'){const seat=talkNear(p)||prayNear(p)||freeSeat(p);if(seat)return seat}if(state.mode==='base'){let station=baseSys.refugeStationAt(p.x,p.z,p.y);if(station)return {type:'station',name:station.name,pane:station.pane};return folkNear(p)||talkNear(p)||crewNear(p)||dogDown(p)||dogNear(p)||gateHere(p)}{const g=crewDown(p)||dogDown(p)||gateHere(p);if(g&&!p.holding&&!p.drag)return g}if(p.grounded&&!p.holding&&!p.drag&&!p.deed){if(stud.near(state.horse,p))return {type:'horse',name:'MONTAR A '+state.horse.name+(state.care?'':' · '+(padHUD?buttonName(settings.padBindings,'grab'):'V')+' '+{feed:'DARLE DE COMER',brush:'CEPILLARLO',pat:'ACARICIARLO'}[bond.needs(save.world.horse,save.world.clock,state.run)])};const h=state.theft?null:(state.studs||[]).filter(h=>stud.near(h,p)).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];if(h)return {type:'steal',horse:h,name:(save.world.places[barn.placeOf(h.stall)]?.free?'LLEVARTE A ':'ROBAR A ')+h.name+' · '+h.trait+(state.horse?' · DEJÁS A '+state.horse.name:'')}}if(deed.ready(p)){const foe=deed.finishTarget(p,state.foes,state.data.solids);if(foe)return {type:'finish',foe,name:(deed.turned(p,foe)?'DEGOLLAR':'REMATAR')+''};const back=host.stealthTarget(p,state.foes,state.data.solids);if(back)return {type:'finish',foe:back,name:'DEGOLLAR'};const amb=host.ambushTarget(p,state.foes,state.data.solids);if(amb)return {type:'finish',foe:amb,name:'EMBOSCAR'}}if(p.holding)return {type:'held',name:'DEGOLLAR'};{const w=workNear(p);if(w)return w}{const f=douseNear(p);if(f)return f}const mine=state.caches.find(c=>(c.pack||c.stash)&&Math.hypot(c.x-p.x,c.z-p.z)<2.2&&Math.abs(c.y-p.y)<1.5);if(mine)return mine;const talk=folkNear(p)||talkNear(p)||underNear(p)||heistNear(p);if(talk)return talk;const post=land.places.find(v=>save.world.places[v.id].free&&Math.hypot(v.x-p.x,v.z-p.z)<land.REACH);if(post){const c=crewNear(p);if(c&&Math.hypot(c.who.x-p.x,c.who.z-p.z)<Math.hypot(post.x-p.x,post.z-p.z))return c}if(post&&p.y<1.4)return {type:'post',id:post.id,name:post.name};if(state.fishing)return {type:'fish',spot:state.fishing.spot};const held=state.friends.find(c=>!c.freed&&Math.hypot(c.x-p.x,c.z-p.z)<FREE_REACH&&Math.abs(c.y-p.y)<1);if(held)return {type:'captive',name:'VECINO RETENIDO',held};let best=null,d=2.2;for(let c of state.caches){const away=Math.hypot(c.x-p.x,c.z-p.z);let dist=away-(c.mod||c.gear?1:0);if(away<2.2&&dist<d&&Math.abs(c.y-p.y)<1.15&&lineClear(state.data.solids,p.x,p.y+.65,p.z,c.x,c.y+.3,c.z)){best=c;d=dist}}if(best)return best;{const c=laid().find(c=>!c.boom&&Math.hypot(c.x-p.x,c.z-p.z)<1.5&&Math.abs(c.y-p.y)<1.9);if(c&&(state.c4||0)<toss.CHARGES)return {type:'charge',charge:c,name:'LEVANTAR LA CARGA'}}const hull=p.grounded&&!p.drag&&!p.attack&&state.mode==='raid'&&boat.boatAt(state.boats||[],p);if(hull)return {type:'boat',hull,name:'SUBIR A LA CANOA'+(hull.items.length?' · '+boat.holdUsed(hull,inv.used)+' DE CARGA':'')};const prey=wild.carcass(state.fauna||[],p);if(prey)return {type:'prey',prey,name:'FAENAR '+wild.kinds[prey.kind].name.toUpperCase()};if(deed.ready(p)){const leaf=doors.doorAhead(p,state.data.doors);if(leaf)return {type:'door',leaf,name:p.crouched?'ABRIR DESPACIO':'PATEAR LA PUERTA'}}const spot=state.alert<2&&!state.siege&&rod.rodAt(state.rods||[],p);return spot?{type:'fish',spot}:fireNear(p)||prayNear(p)||crewNear(p)||dogNear(p)||freeSeat(p)}
const actionNow=()=>chooseAction(state.p,context,{room:!context||!!context.type||!state.run||fitsSomewhere(context),busy:!!state.fishing||!!state.p.seat||!!state.p.boat||!!state.p.horse});
// The hour and the weather, and what they do to eyes and ears.
// One press puts it out or lights it. Out, the night hides whoever keeps his distance.
function switchTorch(){
 const p=state.p,dark=Math.max(1-sky.day,state.gloom||0),on=torchOn(p,dark,settings.torch);settings.torch=on||settings.torch==='on'?'off':'on';$('torchMode').value=settings.torch;renderer.configure(settings);saveSettings();sfx('ui');
 note(settings.torch==='off'?dark>.5?'LINTERNA APAGADA · DE LEJOS NO TE VEN':'LINTERNA APAGADA':dark>.25?'LINTERNA ENCENDIDA · TE VEN DE LEJOS':'LINTERNA LISTA PARA LA NOCHE',2);
}
function updateSky(){
 const p=state.p;skyAt(save.world.clock,sky);
 const dim=Math.max(1-sky.day,state.mode==='raid'?state.gloom||0:0),beam=p.beam=state.mode==='raid'&&torchOn(p,dim,settings.torch),lit=state.mode==='raid'&&(beam||under.litHere(p,state.power)||state.camps.some(c=>{const s=(c.burning??(c.occupied||c.cleared))&&campSites.find(v=>v.id===c.id);return s&&Math.hypot(s.x-p.x,s.z-p.z)<7}));
 senses(sky,lit);p.shade=state.mode==='raid'?shadeOf(p,dim,lit):0;
}
// Enemies nobody sees may still be heard: the step sounds where he is.
function stepHeard(e,d,muffled){sound.steps(settings.volume,e,state.p,{ground:treadOf(groundUnder(state.data.items,e,sky.rain),e),run:e.speed>3,muffled})}
function tickMilitia(dt){
 if((state.musterAt=(state.musterAt||0)-dt)<=0){state.musterAt=.5;state.defence=null;
  for(const v of land.places){if(!save.world.places[v.id].free)continue;const people=state.friends.filter(c=>c.villager===v.id);if(!people.length)continue;
   const q=militia.muster(people,state.foes,v,save.world.places[v.id]);if(q.near)state.defence={id:v.id,...q};
   if(q.started)note(v.name+' · LOS VECINOS SALEN A PELEAR',3);else if(q.hid&&q.near)note(v.name+' · SON DEMASIADOS: LOS VECINOS SE REPLIEGAN',3)}}
 {const people=state.friends.filter(c=>c.settler);if(people.length&&state.musterAt===.5){const q=militia.muster(people,state.foes.filter(e=>baseSys.insideRefuge(e.x,e.z,-5)),raids.place,{level:1+2*(save.levels.bunker||0)});if(q.near)state.defence={id:raids.ID,...q};if(q.started)note('LOS VECINOS SALEN A DEFENDER',3);else if(q.hid&&q.near)note('SON DEMASIADOS: LOS VECINOS SE REPLIEGAN',3)}}
 for(const c of state.friends)if(c.villager&&!c.crew&&!c.preso&&!c.leaving&&!c.folk&&(c.armed||c.hurt>0)){militia.tickFighter(c,state.foes,state.data.solids,dt,folkStrike,Math.random,state.friends);resolveFolk(c)}
}
function updateWounds(p,dt){
 const w=mortal.tickWounds(state.wound??=mortal.freshWounds(),p,dt);
 if(w.beat&&state.mode==='raid')sound.heart?.(settings.volume,.45+.55*w.level);
 if(w.news&&state.mode==='raid')warn(w.news==='grave'?(state.meds>0?'ESTÁS GRAVE · CURATE YA':'ESTÁS GRAVE · BUSCÁ CUBIERTA'):'ESTÁS HERIDO',2.2);
 if(w.drip)addStain(state,p.x,floorAt(state.data.solids,p.x,p.z,p.y)+.035,p.z);
}
function tick(dt){let p=state.p;updateSky();if(state.knock)tickKnock(p,dt);if(state.dying){tickDying(dt);return}if(state.waking){tickWaking(dt);return}if(pad.h||pad.v)aim(pad.h*620*dt,pad.v*480*dt,false,true);const firing=fireHeld||pad.fire;state.time+=dt;hitTime=Math.max(0,hitTime-dt);voice.tickVoice(talk,dt,{busy:state.mode==='raid'&&(state.alert||0)>=3,taken:!!state.radio?.now});if(state.bark)state.bark.life-=dt;let x=pad.x+joy.x+(keys.has('KeyD')?1:0)-(keys.has('KeyA')?1:0),z=pad.z+joy.y+(keys.has('KeyS')?1:0)-(keys.has('KeyW')?1:0),wx=x*Math.cos(p.yaw)-z*Math.sin(p.yaw),wz=x*Math.sin(p.yaw)+z*Math.cos(p.yaw);updateSeat(p,dt,x,z,firing);updateBoat(p,dt,wx,wz);updateHorse(p,dt,wx,wz);bare.hold(p);
 if(take('bare'))putAway(p);else{const to=bare.wants(p,queue,firing,state.mode==='raid');if(to==='gun'){p.bare='';p.unarmed=false}else if(to){drawArm(p,to);for(const k of ['swap','other','gun3','blade','slash','guard','fire'])queue.delete(k)}}
 tossKeys();maintainGuard(p);const guardPress=take('guard');let hang=false;if(guardPress&&state.mode==='raid'&&!p.grounded&&p.weapon==='katana'){if(p.hang>0)p.hang=0;else hang=true}else if(guardPress&&state.mode==='raid'){let status=toggleGuard(p,canAct(p,'guard')&&(!p.attack||p.attack==='slash'&&(phase(p)==='recovery'||hitConfirmed(p)))&&(!firing||p.attack==='slash'));if(status==='on')p.attack='';if(status==='energy')note('ENERGÍA INSUFICIENTE');else if(status==='unavailable'&&p.weapon==='katana')note('BLOQUEO NO DISPONIBLE');}if(p.prone&&(queue.has('slash')||p.weapon==='katana'&&queue.has('fire')))p.prone=p.crouched=false;if(p.drag&&['swap','fire','slash','grenade','med'].some(k=>queue.has(k)))dropBody(p);let blade=false;{const g=['gun1','gun2','gun3','other','blade'].filter(k=>take(k))[0];if(g&&!p.holding&&!p.drag){state.swapAt=-9;if(g==='blade'||g==='gun3'){blade=g==='blade'||p.weapon==='rifle'}else changeGun(p,g==='gun1'?'rifle':g==='gun2'?'side':gunHand()==='side'?'rifle':'side')}}
 // Y: the other gun. Twice, quickly: the machete. With the machete out, back to the gun.
 if(take('swap')&&!p.holding){const quick=state.time-(state.swapAt??-9)<.45;if(p.weapon==='rifle'&&!quick&&p.spareGun){state.swapFrom=gunHand();state.swapAt=state.time;changeGun(p,gunHand()==='side'?'rifle':'side')}else{if(p.weapon==='rifle'){if(state.swapFrom)toGun(p,state.swapFrom);state.swapAt=-9}else state.swapAt=state.time;state.swapFrom=null;blade=true}}
 if(blade){const link=p.attack==='slash'&&(phase(p)==='recovery'||hitConfirmed(p));releaseMouseAim();endAim(p,true);cancelGuard(p);p.weapon=p.weapon==='rifle'?'katana':'rifle';p.aiming=false;p.reload=0;p.swapTime=p.grounded&&!link?.15:.095;if(link){p.attack='';if(state.mode==='raid')combo.addMove(state.combo,'swap',state.time)}unsling(p)}if(take('torch')&&state.mode==='raid')switchTorch();if(take('med'))useMed();if(take('lethal')&&state.mode==='raid'&&!state.toss&&pickLethal(toss.other(lethal())))note(toss.LETHAL[lethal()].name.toUpperCase()+' EN LA MANO',1.2);if(take('grenade'))startToss();updateToss(dt);if(take('slash')&&p.weapon==='katana'&&state.mode==='raid'){if(p.guard&&p.grounded)p.riseBuffer=.18;cancelGuard(p);slash(p)}if(take('fire')){p.riseBuffer=p.guard&&p.grounded?.18:0;cancelGuard(p);p.fireBuffer=.18}p.riseBuffer=Math.max(0,(p.riseBuffer||0)-dt);p.fireBuffer=Math.max(0,(p.fireBuffer||0)-dt);
 const continuing=p.weapon==='katana'&&(firing||p.fireBuffer>0);
 p.followThrough=(p.followThrough||0)+((continuing?1:0)-(p.followThrough||0))*(1-Math.exp(-dt*16));workAction(p);p.breath=lens.through(p)&&(keys.has('ShiftLeft')||keys.has('ShiftRight')||padDown('torch'));if(p.breath)queue.delete('dash');lens.peer(p,dt);if((p.fireBuffer>0||firing||peekFire(p))&&state.mode==='raid'&&!p.seat&&(under=>!under||under.gun>=1&&under.reach||!p.ammo&&under.k>=1)(p.boat||p.horse)){if(p.weapon==='katana'){if(canAct(p,'slash')){slash(p);p.fireBuffer=0}}else if(!p.ammo&&!p.reload&&p.reserve){p.reload=p.reloadSpan=arms.reloadTime(p)}else if(!p.ammo&&!p.reload&&p.fireBuffer>0){p.fireBuffer=0;sound.work('dry',settings.volume,p,p);tellDry(p)}else if(wall.hidden(p))p.fireBuffer=Math.max(p.fireBuffer,.03);else if(shoot(p))p.fireBuffer=0}
 let oldDash=p.dash,oldKick=p.kick,oldWall=p.wall,before={dash:p.dash,kick:p.kick,wall:p.wall,jumps:p.jumps,hang:p.hang},oldSlam=p.slam,jump=take('jump'),dash=take('dash');if(jump||dash)cancelGuard(p);if(p.reload>0&&p.kit?.reload)p.reload=Math.max(.001,p.reload-dt*p.kit.reload/(1-Math.min(.6,p.kit.reload)));if(p.ladder){const L=p.ladder,n=L.beats;tickActor(p,dt,state.data.solids,{x:wx,z:wz,jump,slide:dash||!!take('crouch')||!!L.slide&&L.v<-1&&(padDown('crouch')||holding('crouch')||keys.has('ShiftLeft'))});if(L.beats!==n&&!(L.slide&&L.beats%3))sound.steps?.(settings.volume*.55,p,p,{ground:'wood',run:false});jump=dash=false;take('dive')}else{const busy=p.deed,crouch=updateStance(p,dt,take('crouch')&&!p.holding&&!p.drag);const had=!!p.cover,leaned=state.mode==='raid'&&!jump&&!dash&&!((p.shoved=Math.max(0,(p.shoved||0)-dt))>0)?wall.lean(p,{x:wx,z:wz},p.weapon==='rifle'&&(p.aiming||firing||p.fireBuffer>0),state.data.solids,dt):(p.cover&&wall.leave(p),{x:wx,z:wz});if(!had&&p.cover&&!state.toldLean){state.toldLean=true;note(p.cover.low?'A CUBIERTO · APUNTÁ PARA ASOMARTE POR ARRIBA':'APOYADO EN LA PARED · APUNTÁ PARA ASOMARTE',3)}if(p.prone&&jump){p.prone=p.crouched=false;jump=false}if(p.drag&&(jump||dash)){dropBody(p);jump=false}if(p.holding&&(jump||dash)){pushAway(p);jump=dash=false}if(!p.seat&&!p.boat&&!p.horse)tickActor(p,dt,state.data.solids,state.care?.step&&!busy?{...state.care.step,dash:false}:p.shoved>.22&&!busy?{x:p.thrown[0],z:p.thrown[1],dash}:busy?{x:0,z:0,dash:dash&&busy.done}:{...leaned,jump,dash,hang,crouch});if(p.ladder&&!state.toldLadder){state.toldLadder=true;note(padHUD?'ADELANTE SUBE · ATRÁS BAJA · B: DESLIZARSE · A: SOLTARSE':'W SUBE · S BAJA · SHIFT DESLIZARSE · ESPACIO SOLTARSE',3.5)}}{const d=deed.tickDeed(p,dt,state.data.solids);if(d)landDeed(p,d)}for(const b of state.data.doors)if(b.leaf.open)b.leaf.age+=dt;if(p.hang>0&&!before.hang)sfx('clash');if(p.slam&&!oldSlam)sfx('slash');if(p.slammed)resolveSlam(p);maintainGuard(p);if(!oldDash&&p.dash&&p.kit?.dodgeLoad&&state.mode==='raid'&&trait.load(p,p.kit.dodgeLoad))sfx('reload');if((!oldDash&&p.dash)||(!oldKick&&p.kick)||(!oldWall&&p.wall)){sfx('dash')}if(state.mode==='raid')combo.observe(state.combo,p,before,state.time);combo.tickCombo(state.combo,dt);resolveSlash(p);applySkills(p);
 if(state.mode==='base'){if(!baseSys.insideRefuge(p.x,p.z,-.5)){startRaid(true);return}updateFolk(dt,false);updateCrew(dt);updateDogs(dt);updateCampRaid(dt);if(state.mode!=='base')return;
  for(const e of state.fallen)tickCorpse(e,dt,(x,z,y)=>floorAt(state.data.solids,x,z,y),(x,z,y,r)=>blocked(state.data.solids,x,z,y,r));state.fallen=state.fallen.filter(e=>e.deathAge<corpseLife(e));
  const g=Math.hypot(p.x-baseSys.refugeGate.x,p.z-baseSys.refugeGate.z);if(g>13)state.askedPlan=false;else if(g<8&&!state.askedPlan){state.askedPlan=true;if(!save.plan)note('SIN PLAN · ELEGÍ UNO EN LA RADIO, O SALÍ LIBRE',3.5)}}
 tellHome(dt);
 if(state.mode==='raid'&&(!state.holdout||state.holdout.done)&&baseSys.insideRefuge(p.x,p.z,.6)&&p.grounded){finish(true,'',true);return}
 if(state.mode==='raid')for(const c of state.caches)if((c.ammo>0||c.grenades>0)&&Math.hypot(c.x-p.x,c.z-p.z)<1.7&&Math.abs(c.y-p.y)<1.2)takeRounds(c);
 updateHold(p,dt);updateTow(p,dt);if(take('grab'))pressGrab(p);if(take('instinct'))pressInstinct();if(take('whistle'))pressWhistle();if(sense.tickInstinct(state.instinct??=sense.freshInstinct(),dt)==='spent')sfx('ui');
 if((state.bushAt=(state.bushAt||0)-dt)<=0){state.bushAt=.25;p.inBush=p.low>.5&&corpse.inThicket(p,state.data.decor)}
 context=p.drag?{type:'tow',name:state.hideOk?'DEJARLO ACÁ · NO SE VE':state.hideAt?state.hideAt.d<1.3?'SOLTAR · METELO UN POCO MÁS':'SOLTAR · ESCONDITE A '+Math.max(1,Math.round(state.hideAt.d))+' M':'SOLTAR · ACÁ SE VE'}:nearby();state.grabbable=grabbable(p);const wants=take('reload'),byKey=wants&&canReload(p)&&!p.drag&&!p.seat&&!state.fishing;let acted=take('loot')||wants;if(acted&&p.drag){dropBody(p);acted=false;context=null}const act=byKey?'reload':actionNow();
 // An empty gun loads itself after a moment; without rounds it says so.
 state.dry=p.weapon==='rifle'&&!p.ammo&&!p.reload&&state.mode==='raid'&&!p.seat?(state.dry||0)+dt:0;
 if(state.dry>.45&&p.reserve>0&&canAct(p,'reload')){p.reload=p.reloadSpan=arms.reloadTime(p);p.attack=''}
 if(wants&&!context)tellDry(p);
 if(acted&&act==='use'&&context?.type==='pray'){prayAction(context);acted=false;context=null}
 if(acted&&act==='use'&&context?.type==='charge'){state.charges=state.charges.filter(c=>c!==context.charge);state.c4=(state.c4||0)+1;sound.work('grab',settings.volume,p,p);acted=false;context=null}if(acted&&act==='use'&&context?.type==='fire'){const f=context.fire;acted=false;context=null;if(fireAction(f))return}if(acted&&act==='use'&&context?.type==='seat'){seatAction(p,context.spot);acted=false;context=null}if(acted&&act==='reload'){if(canAct(p,'reload')){p.reload=p.reloadSpan=arms.reloadTime(p);p.attack=''}}else if(act==='use'&&acted){if(context.type==='horse'){state.care=null;p.tend=null;getUp(p);context=null}else if(context.type==='steal'){state.theft={h:context.horse,t:0,x:p.x,z:p.z,hp:p.health};note('SOLTANDO EL CABESTRO · QUEDATE QUIETO',1.4);sound.work('snort',settings.volume*.7,context.horse,p);context=null}else if(context.type==='offhorse'){getDown(p);sfx('step');context=null;saveSortie()}else if(context.type==='boat'){getAboard(p,context.hull);context=null}else if(context.type==='land'){boat.leave(p,context.spot);resetPose(p);sfx('step');context=null;saveSortie()}else if(context.type==='work'){readyAction(context);context=null}else if(context.type==='held'){const e=host.letGo(p);startDeed(p,{type:'finish',foe:e});context=null}else if(context.type==='finish'||context.type==='door'){startDeed(p,context);context=null}else if(context.type==='gate'){moveGate(context.gate,!context.gate.closed);context=null}else if(context.type==='fish')fishAction();else if(context.type==='prey'){carveAnimal(context.prey);context=null}else if(context.type==='folk'){folkMenu(context.id);return}else if(context.type==='talk'){talkTo(context.who);return}else if(context.type==='crew'){if(crewAction(context))return;context=null}else if(context.type==='dog'){if(dogAction(context))return;context=null}else if(context.type==='job'){if(heistAction(context.id))return;context=null}else if(context.type==='captive'){free(context.held);context=null;sfx('loot')}else if(context.type==='post'){postMenu(context.id);return}else if(context.stash){const got=road.unhide(save.world,context.id,state.run,inv.room);stashBoxes();state.bag=inv.totals(state.run);refit();sfx('loot');note(!got?.n?'NO ENTRA NADA MÁS · HACÉ LUGAR':got.left?'RECUPERASTE UNA PARTE · EL RESTO SIGUE ESCONDIDO':'RECUPERASTE LO QUE ESCONDISTE',3);saveSortie()}else if(context.pack){const n=land.takePack(save.world,state.run,inv.room);state.bag=inv.totals(state.run);if(!save.world.pack)state.caches.splice(state.caches.indexOf(context),1);sfx('loot');note(save.world.pack?'RECUPERASTE '+n+' OBJETOS · NO ENTRA MÁS':'RECUPERASTE TU MOCHILA',3);saveSortie()}else if(context.type==='station'&&context.pane==='cookPane'){cookMenu();return}else if(context.type==='station'){pane=context.pane;menu('',true);if(pane==='missionPane')document.querySelector('.planCard')?.scrollIntoView({block:'start'});return}else if(context.heist){const k=context.heist;job.find(save,k);state.caches=state.caches.filter(c=>c!==context);state.folkAt=0;note(context.name.toUpperCase()+' · '+job.tools[k].way.toUpperCase(),4);radio.say(state.radio??=radio.freshRadio(),tale.folk[0].name,job.tools[k].fact,{urgent:true});sfx('loot');context=null;saveSortie()}else if(context.quest){state.caches.splice(state.caches.indexOf(context),1);note(context.name.toUpperCase()+' · RECUPERADO',3);favour('find',1,context.quest);state.folkAt=0;store();sfx('loot')}else{const bagged=!inv.room(state.run,context)&&mineNear()&&bond.bagIt(save.world.horse,state.run,context);if(bagged||inv.collect(state.run,context)){const extra=findMore(context);state.bag=inv.totals(state.run);takeRounds(context,false);if(context.mod)refit();state.caches.splice(state.caches.indexOf(context),1);if(context.id==='rumor')endRumor('entierro','');if(/^cache-/.test(context.id))save.world.taken[context.id]=save.world.clock+land.BACK.cache;sfx('loot');if(!train('rebusque',/^cache-/.test(context.id)?12:6))note(lootText(context).toUpperCase()+(context.mod&&!bagged?' · INSTALADO':extra?' · Y ALGO MÁS: '+extra.toUpperCase():bagged?' · A LAS ALFORJAS':context.gear?' · EN LA MOCHILA':' · '+inv.used(state.run)+'/'+state.run.capacity),context.mod||extra?2.5:1.5)}else note(context.gear?'NO ENTRA '+context.name.toUpperCase()+' · ABRÍ LA PAUSA PARA HACER LUGAR':'MOCHILA LLENA · DEJÁ LA CARGA CON UN VECINO',3)}}
 updatePrayer(p,dt);descend(p,dt);if(state.mode==='raid'){updateFishing(dt);updateLaunch(p,dt);updateNoise(p,dt);if(p.guise&&p.noise<=10)p.noise=0;updateFauna(dt);updateGrenades(dt);updateMissions(dt);updateOperation(dt);updatePlan(dt);updateWorld(dt);gossip.walkIn(state.foes,dt,convoy.along);chores.employ(state.foes,state.data,p);chores.tickChores(state.foes,dt);updateWatch(p,dt);{const c=campAt(p.x,p.z),here=c&&state.camps.find(v=>v.id===c.id);if(here?.occupied&&!here.cleared&&state.campSeen!==c.id){state.campSeen=c.id;note(c.name+' · '+c.scene.toUpperCase(),3)}}const around=state.foes.filter(e=>e.health>0&&!e.lurk&&Math.hypot(e.x-p.x,e.z-p.z)<(e.marching||e.stirred>0?150:72));command(state.squad??=freshSquad(),around.filter(e=>Math.hypot(e.x-p.x,e.z-p.z)<39),p,dt,{solids:state.data.solids,nav:paths,fallen:state.fallen,say:shout,rouse});tickMilitia(dt);updateCrew(dt);updateDogs(dt);const defenders=[...militia.fighters(state.friends).filter(c=>!c.crew||(state.alert||0)>=3||c.foe),...dogTarget(),...(state.jail?.chase?.on?runaway():[])];for(let e of state.foes){if(e.health<=0||e.held)continue;if(e.stirred>0)e.stirred-=dt;if(e.lurk){e.crouched=true;e.vx=e.vz=0;tickActor(e,dt,state.data.solids,{x:0,z:0});continue}if(e.job&&fort.work(e,p,state.data.solids,dt,tickActor,(e,b)=>batter(e,b,dt)))continue;if(Math.hypot(e.x-p.x,e.z-p.z)<(e.perch||e.craft==='sniper'?ACTIVE+4:e.stirred>0||lens.watched(p,e)?150:e.marching?140:e.tracking?115:e.march||e.quarry?64:39)){updateEnemy(e,e.perch||e.craft==='sniper'?p:militia.quarry(e,p,defenders,state.data.solids,dt),state.data.solids,around,dt,{shoot,slash,grenade:enemyGrenade,grenades:dangers(),warn:sentryWarning,say:shout,bite,bark,raise,fallen:state.fallen});resolveSlash(e)}else{e.vx=e.vz=e.speed=0;e.ai.memory=0;e.ai.seen=false;e.ai.last=e.ai.flank=e.ai.coverGoal=null;e.ai.windup=e.ai.coverTimer=0;e.crouched=false;e.duck=e.low=0;e.ai.tac=e.ai.hunt=e.ai.climb=null;e.ai.storm=e.ai.engaged=e.ai.ring=false;if(e.perch)calmSentry(e)}}updateChiefs();state.alert=alertLevel(p,state.foes.filter(e=>!e.quarry));tickAwareness(state.aware??=freshAwareness(),p,around,state.data.solids,dt,stepHeard);
 rivalFalls();brokenMachines();for(let e of state.foes.filter(e=>e.health<=0)){beginFall(e,(x,z,y,r)=>blocked(state.data.solids,x,z,y,r));state.fallen.push(e);if(!e.revived){state.run.kills++;witnessed(e,p);favour('kill');if(state.alert<2){e.quiet=true;favour('silent');train('sigilo',16);if(miss(state.absent??=[],e,state.foes)&&!p.hiddenInGrass)note('LO VAN A EXTRAÑAR · ESCONDÉ EL CUERPO',3)}if(e.chief){favour('chief');if(gossip.chiefAway(save.world,e.chief))endRumor('jefe','EL RUMOR ERA CIERTO · '+land.placeOf(e.chief).name+' QUEDÓ SIN JEFE')}if(e.hunter){road.settleHunter(save.world,e.hunter,true);note(e.title.toUpperCase()+' NO TE SIGUE MÁS · DEJÓ SU EQUIPO',4);sfx('loot')}if(e.spawnKey)save.world.dead[e.spawnKey]=save.world.clock+(e.chief?land.BACK.chief:land.BACK.foe);heat.addHeat(state.pressure,e.chief?'chief':state.alert<2?'silent':'kill');if(e.chief){foe.hear(save,'jefe',e.title);state.run.chiefs.push(e.chief);note(e.title.toUpperCase()+' DERROTADO · RECOGÉ SU EQUIPO',4);sfx('loot')}const drop='enemy-'+Math.round(save.world.clock*60)+'-'+(state.dropSerial=(state.dropSerial||0)+1);if(e.craft==='dog')continue;const danger=peril.dangerAt(e.x,e.z),extra=e.chief||e.hunter?null:peril.spoil(danger);state.caches.push({...spoils(e,e.chief?chiefReward(e,drop,inv.gear):e.hunter?road.hunterReward(e,drop):peril.enrich(rewardFor(e,drop),danger),danger),dropped:true,x:e.x,z:e.z,y:e.y});if(extra)state.caches.push({...extra,id:drop+'-b',ammo:0,dropped:true,x:e.x+.5,z:e.z+.3,y:e.y});if(e.role==='boss')note('GUARDIÁN DERROTADO · RECOGÉ SU RELIQUIA')}}clearedCamps();for(let e of state.fallen){tickCorpse(e,dt,(x,z,y)=>floorAt(state.data.solids,x,z,y),(x,z,y,r)=>blocked(state.data.solids,x,z,y,r));if(e.corpseGrounded&&!e.bloodPool&&e.fallAge>=e.deathProfile.duration*.8){e.bloodPool=true;let d=e.deathProfile.direction??e.hitDirection??e.yaw;addStain(state,e.x+Math.sin(d)*.19,e.y+.035,e.z-Math.cos(d)*.19,Math.random,{pool:true})}}state.fallen=state.fallen.filter(e=>e.deathAge<corpseLife(e)||p.drag?.body===e).slice(-16);state.foes=state.foes.filter(e=>e.health>0);if(!p.health&&!crewSaves(p)){startDying(p);return}}
 updateWounds(p,dt);if(state.mode==='raid')updateCoach(p,dt);
 state.shots=state.shots.filter(s=>(s.life-=dt)>0);updateFeedback(state,dt);
}
const atlas=createTacticalMap();
// Build the navigation grid while loading, not at the first encounter.
route(state.data.solids,0,0,2,2);convoy.ground(state.data.solids);
let shownAction=null;
function showAction(){
 const act=actionNow(),b=$('loot');b.classList.toggle('context',act==='use');b.classList.toggle('unneeded',!act);
 if(act===shownAction)return;shownAction=act;
 b.querySelector('img').src='./extraction/hud/'+(act==='reload'?'reload':'loot')+'.png?v=81';b.setAttribute('aria-label',act==='reload'?'Recargar arma':'Interactuar');
}
function radar(){atlas.radar($('radar'),state,district.exits,inv.rarity);strip($('compassStrip'),state.p,state.targets?.[0])}
function drawWorldMap(){kitUp();atlas.full($('frontierMap'),state,regions,district.exits,mapAll);$('mapLegend').dataset.all=mapAll?1:0;$('mapAll').textContent=(mapAll?'VER MENOS':'VER TODO')+' · '+(pad.connected?buttonName(settings.padBindings,'swap'):'V');if(!mapAll)$('mapHabits').hidden=true;else showHabits()}
// Everything pending, beside the map: a click, a number or the pad picks one.
let mapPick=0,mapAll=false;const mapNav=padNav();
function followMark(i){const o=state.targets?.[i];if(!o)return;aims.pick(save,o.id);state.targets=aims.front(save,state.targets);store();mapPick=0;cue();drawWorldMap();showMissions()}
function showMissions(){
 const box=$('mapMissions'),list=state.targets||[];box.replaceChildren();box.append(el('b','',list.length?'TUS MISIONES · '+list.length:'SIN MISIONES'));
 list.forEach((o,i)=>{const b=el('button',i===mapPick?'on':''),t=el('span');b.type='button';b.style.setProperty('--c',o.color);b.setAttribute('aria-pressed',String(!i));t.append(el('strong','',o.who),el('small','',o.label+(/^\d+ de /.test(o.text)?' · '+o.text:'')+' · '+Math.round(Math.hypot(o.x-state.p.x,o.z-state.p.z))+' m'+(i?'':' · SIGUIENDO')));b.append(el('i','',String(i+1)),t);b.onclick=()=>followMark(i);box.append(b)});
 box.querySelector('.on')?.scrollIntoView({block:'nearest'});
}
function moveMark(d){const n=state.targets?.length||0;if(n){mapPick=(mapPick+d+n)%n;showMissions()}}
function showHabits(){const list=habit.known(save.world.habits),box=$('mapHabits');box.hidden=!list.length;box.textContent='';if(!list.length)return;const b=document.createElement('b');b.textContent='LO QUE SABEN DE VOS';box.append(b);for(const k of list){const s=document.createElement('span');s.textContent=k.name+' → '+k.gear+(k.level>1?' (muchos)':'');box.append(s)}}
$('mapButton').onclick=()=>{if(running){running=false;resetInput();mapPick=0;drawWorldMap();showMissions();$('mapPanel').hidden=false}};
$('mapAll').onclick=()=>{mapAll=!mapAll;drawWorldMap()};
$('closeMap').onclick=()=>{$('mapPanel').hidden=true;running=true;resetInput()};
function sectorName(p){const u=under.below(p)&&under.placeUnder(p.x,p.z);if(u)return u.name;
 const camp=state.mode==='raid'&&campAt(p.x,p.z);if(camp)return camp.name;
 return districtSector(p.x,p.z);
}
function comboHUD(){
 const c=state.combo,box=$('combo');box.hidden=state.mode!=='raid'||!c.hits;if(box.hidden)return;
 const next=combo.RANKS[c.rank+1],from=combo.RANKS[c.rank].at;
 box.dataset.rank=combo.RANKS[c.rank].name;box.classList.toggle('pulse',c.pulse>0);
 $('comboRank').textContent=combo.RANKS[c.rank].name;$('comboHits').textContent=c.hits+(c.hits===1?' GOLPE':' GOLPES')+(c.rank?' · +'+4*c.rank+'%':'');
 $('comboMove').textContent=c.label;$('comboStyle').style.width=(next?Math.min(1,(c.style-from)/(next.at-from))*100:100)+'%';$('comboTime').style.width=c.time/combo.HOLD*100+'%';
}
// Buttons as printed on the pad, or keys.
const keysOf={med:'M',loot:'F',swap:'X',blade:'3',guard:'C',dash:'SHIFT',aim:'CLIC DERECHO',grenade:'G',crouch:'Z',torch:'L',instinct:'T',grab:'V'};
const pressOf=(act,hold)=>{const b=padHUD?buttonName(settings.padBindings,act==='guard'?'aim':act):keysOf[act];return b&&(hold?b+' SOSTENIDO':b)};
const blindNear=p=>state.foes.reduce((n,e)=>e.health>0&&unaware(e)?Math.min(n,Math.hypot(e.x-p.x,e.z-p.z)):n,99);
function updateCoach(p,dt){
 const k=state.coach??=coach.freshCoach(),d=p.deed;
 const learnt=coach.practised(k,save,{heal:state.meds<(k.meds??state.meds),finish:d?.kind==='finish'&&!d.throat,throat:!!d?.throat,machete:p.weapon==='katana',guns:!!k.hand&&k.hand!==gunHand(),guard:(p.blockSerial||0)!==(k.block??(p.blockSerial||0)),cancel:p.dash>0&&!!p.dashCancel,roll:p.dash>0&&!!p.dashGround&&!p.dashCancel,cover:!!p.cover,grenade:p.throwTime>0,torch:!p.beam&&sky.day<.45&&settings.torch==='off',instinct:!!state.instinct?.on,prone:!!p.prone,scope:p.still>2,hide:(state.hidCount||0)>(k.hid||0),grass:!!p.hiddenInGrass&&blindNear(p)<26});
 k.hid=state.hidCount||0;k.hand=gunHand();k.meds=state.meds;k.block=p.blockSerial||0;if(learnt.length&&k.now?.ok)sfx('ui');k.hurt=p.hit>0?2:Math.max(0,(k.hurt||0)-dt);
 if((k.at=(k.at||0)-dt)>0)return;k.at=.2;
 let near=99,blind=99,open=99,cutter=99;const ahead=[];
 for(const e of state.foes){
  if(e.health<=0||e.role==='machine')continue;const r=Math.hypot(e.x-p.x,e.z-p.z);if(r>45||Math.abs(e.y-p.y)>4)continue;near=Math.min(near,r);
  if(unaware(e)&&e.craft!=='dog')blind=Math.min(blind,r);if(r<8&&deed.helpless(e))open=Math.min(open,r);if(e.weapon==='katana'&&!e.craft)cutter=Math.min(cutter,r);if(r>8&&r<22&&e.ai?.seen)ahead.push(e);
 }
 const bunch=ahead.some(a=>ahead.some(b=>a!==b&&Math.hypot(a.x-b.x,a.z-b.z)<4.5)),wall=[[1,0],[-1,0],[0,1],[0,-1]].some(([x,z])=>blocked(state.data.solids,p.x+x*2,p.z+z*2,p.y+.2,.3));
 coach.tickCoach(k,save,{health:p.health/p.maxHP,meds:state.meds,alert:state.alert||0,near,blind,open,cutter,bunch,wall,gun:p.weapon==='rifle',spare:!!p.spareGun,ammo:p.ammo,hits:state.combo.hits,hit:k.hurt>0&&!state.overwatch?.on,energy:p.energy,cover:!!p.cover,grenades:state.grenades,crouched:!!p.crouched,prone:!!p.prone,night:sky.day<.45,beam:!!p.beam,charge:state.instinct?.charge??1,body:!!state.grabbable?.body&&!state.grabbable.body.hidden,bed:beds.some(([x,z,w,d])=>Math.hypot(Math.max(0,Math.abs(p.x-x)-w),Math.max(0,Math.abs(p.z-z)-d))<9),grass:!!p.hiddenInGrass,glass:lens.through(p)},.2,settings.tips!==false&&!p.seat&&!state.fishing);
}
function tell(){
 const n=talk.now,box=$('newsHud');if(box.hidden===!!n)box.hidden=!n;
 if(n&&box.dataset.text!==n.text){box.dataset.text=n.text;box.dataset.urgent=n.urgent?1:0;const [a,b]=voice.split(n.text);box.firstElementChild.textContent=a;box.lastElementChild.textContent=b}
 const t=state.mode==='raid'?state.coach?.now:null,c=$('coachHud');if(c.hidden===!!t)c.hidden=!t;
 if(t){const key=t.id+padHUD+t.ok;if(c.dataset.key!==key){c.dataset.key=key;c.dataset.ok=t.ok?1:0;c.querySelector('kbd').textContent=t.ok?'✓':pressOf(t.act,t.hold);c.querySelector('strong').textContent=t.ok?'¡Eso es!':t.title;c.querySelector('span').textContent=t.ok?'':t.text}}
 document.body.classList.toggle('fighting',state.mode==='raid'&&(state.alert||0)>=3);
}
function hud(){let p=state.p;comboHUD();tell();
 $('mouseHint').hidden=padHUD||mouse.locked;
 $('mouseHint').textContent=mouse.mode==='drag'?'Arrastrá para mirar · Izq. atacar · Der. apuntar / bloquear':'Clic para controlar la cámara · Esc pausa · Tab mapa';
 {const q=state.radio,on=state.mode==='raid'&&q?.now,box=$('radioHud');if(on)box.dataset.urgent=on.urgent?1:0;if(box.hidden===!!on)box.hidden=!on;if(on&&$('radioText').textContent!==on.text){$('radioWho').textContent='RADIO · '+on.who.toUpperCase();$('radioText').textContent=on.text}}
 {const b=state.bark,on=(state.mode==='raid'||state.p.seat)&&b&&b.life>0;$('bark').hidden=!on;if(on&&$('bark').textContent!==b.text)$('bark').textContent=b.text}
 const stealth=$('stealth'),level=state.mode==='raid'?state.alert||0:0;
 stealth.hidden=state.mode!=='raid'||(!level&&!p.hiddenInGrass);
 stealth.dataset.level=level;
 stealth.textContent=['OCULTO','SOSPECHA','BÚSQUEDA','DETECTADO'][level]+(p.hiddenInGrass&&level>0&&level<3?' · OCULTO':'');
 const duck=$('crouch');
 if(duck.getAttribute('aria-pressed')!==String(p.crouched)){
  duck.setAttribute('aria-pressed',String(p.crouched));duck.setAttribute('aria-label',p.crouched?'Levantarse':'Agacharse');
 }
 const evade=$('dash'),action=!p.grounded?'Aéreo':p.aiming?'Desliz':'Rodar';
 evade.dataset.action=action;
 evade.setAttribute('aria-label',action==='Aéreo'?'Impulso aéreo':action==='Desliz'?'Deslizar':'Rodar');
 evade.classList.toggle('recovering',p.energy<16||p.dashCooldown>0||(!p.grounded&&p.airDashed));
 document.body.classList.toggle('safe-zone',state.mode==='base');$('health').textContent=Math.ceil(p.health);$('health').setAttribute('aria-label','Vida '+Math.ceil(p.health)+' de '+p.maxHP);$('hpBar').style.width=p.health/p.maxHP*100+'%';$('energyBar').style.width=(p.horse?p.horse.wind/p.horse.lungs*100:p.energy/(p.maxEnergy||100)*100)+'%';$('armor').textContent=Math.ceil(p.armor);$('armor').setAttribute('aria-label','Armadura '+Math.ceil(p.armor));$('sector').textContent=state.mode==='raid'?(sectorName(p)):'CAMPAMENTO';$('raidTime').textContent=state.mode==='raid'?'DÍA '+land.day(save.world)+' · '+hourText(sky.hour)+' · '+sky.name+' · ⚑ '+land.freed(save.world).length+'/'+land.places.length:'SEGURO';$('weapon').textContent=p.weapon==='none'?'MANOS LIBRES':p.weapon==='katana'?(p.bladeName||'MACHETE').toUpperCase():p.reload?'RECARGANDO':(p.rifleName||'CARABINA').toUpperCase();let blade=p.weapon==='katana'||p.weapon==='none'&&p.bare==='katana',gunIcon=['smg','twins','shotgun','bolt','revolver'].includes(p.gun)?p.gun:'rifle',active=blade?'blade':gunIcon,secondary=blade?gunIcon:'blade';
if($('weaponIcon').dataset.weapon!==active+secondary){$('weaponIcon').src='./extraction/hud/'+active+'.png?v=145';$('weaponIcon').dataset.weapon=active+secondary;$('swapIcon').src='./extraction/hud/'+secondary+'.png?v=145';$('fire').querySelector('img').src='./extraction/hud/'+(blade?'blade':'bullet')+'.png?v=81';$('fire').setAttribute('aria-label',blade?'Cortar con machete':'Disparar');}
{const o=p.spareGun,b=$('spareHud');b.hidden=!o;if(o){const icon=['smg','twins','shotgun','bolt','revolver'].includes(o.gun)?o.gun:'rifle';if(b.dataset.icon!==icon){b.dataset.icon=icon;b.querySelector('img').src='./extraction/hud/'+icon+'.png?v=145'}b.querySelector('b').textContent=(state.mode==='raid'&&state.run?.spare?.ammo)??inv.gear[o.rifleId].mag;b.dataset.key=padHUD?buttonName(settings.padBindings,'swap'):gunHand()==='side'?'1':'2'}$('swap').dataset.key=blade?padHUD?buttonName(settings.padBindings,'swap'):gunHand()==='side'?'2':'1':padHUD?buttonName(settings.padBindings,'blade'):'3'}$('ammoCount').textContent=p.weapon==='none'?'—':blade?(p.attack==='slash'&&p.plunge?'CAÍDA':'LISTA'):p.ammo;$('reserveCount').textContent='/ '+p.reserve;$('reserveCount').title=Math.ceil(p.reserve/p.mag)+' cargadores';$('ammo').dataset.blade=blade||p.weapon==='none';$('ammo').dataset.bare=p.weapon==='none'?1:0;$('ammo').dataset.low=!blade&&p.ammo<=3;
let h=heading(p.yaw);$('bearing').textContent=h.label+'  '+String(h.deg).padStart(3,'0')+'°';{const night=state.mode==='raid'&&(sky.day<.5||(state.gloom||0)>.5),t=$('torchHud');t.hidden=!night;if(night){t.dataset.on=p.beam?1:0;t.textContent=(p.beam?'LINTERNA ENCENDIDA · TE VEN DE LEJOS':p.shade>.5?'A OSCURAS · DE LEJOS NO TE VEN':'LINTERNA APAGADA · ESTÁS A LA VISTA')+' · '+(padHUD?buttonName(settings.padBindings,'torch'):'L')}}$('medCount').textContent=state.meds;$('grenadeCount').textContent=stockOf(lethal());$('nadeHud').dataset.kind=lethal();$('nadeHud').dataset.laid=laid().length||'';showToss();for(const [id,n,act,key] of [['nadeHud',stockOf(lethal()),'grenade','G'],['medHud',state.meds,'swap','M']]){const e=$(id);e.dataset.none=n?0:1;e.children[1].textContent=n;e.children[2].textContent=padHUD?buttonName(settings.padBindings,act):key}$('grenade').classList.toggle('unneeded',!state.grenades&&!state.c4&&!laid().length||state.mode==='base');$('bag').textContent='MET '+state.bag.metal+'   CIR '+state.bag.circuits+'   SUM '+state.bag.supplies+(state.run?' · '+inv.used(state.run)+'/'+state.run.capacity:'');$('perf').textContent=renderer.backend+' · '+fps+' FPS · '+renderer.stats().scale+'%';$('hitmark').style.opacity=hitTime>0?'1':'0';$('hitmark').dataset.kind=hitKind;$('flash').style.opacity=p.hit*2;$('flash').classList.toggle('blockedHit',(p.blockPulse||0)>0);showAction();$('med').classList.toggle('unneeded',state.meds===0&&!craft.portions(save)||p.health>=p.maxHP||state.mode==='base');$('aimToggle').classList.toggle('unneeded',p.weapon!=='rifle'||state.mode==='base');$('fire').classList.toggle('unneeded',state.mode==='base');$('guard').classList.toggle('unneeded',state.mode==='base'||p.weapon!=='katana');$('guard').classList.toggle('guardActive',!!p.guard);$('guard').setAttribute('aria-pressed',String(!!p.guard));$('guard').setAttribute('aria-label',p.guard?'Desactivar bloqueo':'Activar bloqueo con machete');$('guardText').textContent=p.guard?'ACTIVO':'BLOQUEO';$('guardStatus').hidden=!p.guard&&!(p.blockPulse>0);$('guardStatus').textContent=p.blockPulse>0?(p.blockPerfect?'PARADA PERFECTA':'IMPACTO BLOQUEADO'):p.guard?'BLOQUEO ACTIVO · '+Math.ceil(p.energy/(p.maxEnergy||100)*100)+'%':'';$('attackLabel').textContent=p.weapon==='katana'?'CORTAR':'FUEGO';$('swapLabel').textContent=p.weapon==='katana'?(p.gun==='smg'?'SMG':p.gun==='twins'?'PISTOLAS':'RIFLE'):'MACHETE';$('aimToggle').classList.toggle('activeAim',!!p.aiming);$('crosshair').classList.toggle('aimed',!!p.aiming);$('aimToggle').classList.toggle('peeking',!!p.peeking);$('fire').classList.toggle('peek-fire',peekFire(p));
 $('aimToggle').setAttribute('aria-pressed',String(!!p.aiming));
 const ray=state.mode==='raid'&&p.weapon==='rifle'&&state.sight;
 let target=ray?.actor||state.foes.find(e=>(e.role==='boss'||e.chief||e.hunter)&&Math.hypot(e.x-p.x,e.z-p.z)<(e.chief||e.hunter?22:12)&&lineClear(state.data.solids,p.x,p.y+1.1,p.z,e.x,e.y+1.1-lowerBy(e),e.z));$('enemyInfo').hidden=!target;if(target){const rank=target.rank||target.level||1;{const box=$('enemyInfo'),acts=!!act3.fightOf(target);box.dataset.gap=peril.verdict(rank,p.rank||1);box.dataset.acts=acts?1:0;box.dataset.state=target.exposed>0?'open':target.turning>0?'set':'';$('enemyTitle').textContent=(target.title||'Hostil')+' · NV '+rank+(target.exposed>0?' · ABIERTO':target.turning>0?' · SE REPONE':'')}$('enemyBar').style.width=(target.health/target.maxHP*100)+'%'}const lead=state.targets?.[0],radioing=quest.missionLabel(state.missions,p),more=(state.targets?.length||0)-1,task=!lead||state.mode!=='raid'?(state.mode==='raid'?radioing:''):lead.id==='radio'?radioing||aims.line(lead,p):lead.who==='OPERACIÓN'&&save.loose||lead.id==='camp'&&state.holdout?'':aims.line(lead,p),mission=task&&lead&&state.mode==='raid'?aims.arrow(lead,p)+' '+task:task;{const extra=state.mode==='raid'?[radioing&&lead?.id!=='radio'?radioing:'',more>0?'+'+more+' EN EL MAPA':''].filter(Boolean).join(' · '):'';$('moreHud').hidden=!extra;$('moreHud').textContent=extra}$('missionHud').hidden=!mission;$('missionHud').textContent=mission;{const live=state.mode==='raid'&&state.run,op=$('operationHud'),al=$('pressureHud');op.hidden=al.hidden=!live;if(live){{const place=placeLabel();op.classList.toggle('danger',!!save.world.attack);op.textContent=place?'⚑ '+place:'◆ '+camp.campaignLabel(save,state.run,p)}const h=state.pressure;al.dataset.level=h.level;al.textContent='ALERTA '+'▮'.repeat(h.level)+'▯'.repeat(4-h.level)+' '+heat.names[h.level]}}{const t=state.trail,c=$('cargoHud'),d=$('dangerHud'),on=state.mode==='raid'&&!!t;c.hidden=!on||!t.tier&&!t.chase;d.hidden=!on;if(on){c.dataset.level=t.tier;c.dataset.chase=t.chase?1:0;c.textContent='CARGA '+road.names[t.tier]+(t.chase?t.found?' · TE ALCANZARON':' · TE SIGUEN EL RASTRO · '+Math.round(t.chase)+' m':'');const v=peril.verdict(state.danger||1,p.rank||1);d.dataset.level=v;d.textContent='PELIGRO '+(state.danger||1)+' · TU FUERZA '+(p.rank||1)}}$('objectiveHud').hidden=state.mode!=='base';$('objectiveHud').textContent='TRANQUERA · '+Math.round(Math.hypot(p.x-baseSys.refugeGate.x,p.z-baseSys.refugeGate.z))+' m';{const b=$('crewHud'),t=[wardLine(),crewLine(),dogLine()].filter(Boolean).join('\n');b.hidden=!t;if(b.textContent!==t)b.textContent=t}$('extractDistance').textContent=state.mode==='raid'?'CAMPAMENTO '+Math.round(Math.hypot(p.x-baseSys.refugeGate.x,p.z-baseSys.refugeGate.z))+' m':'';let msg=state.kindle?'PRENDIENDO EL FUEGO · '+Math.round(100*state.kindle.t/state.kindle.time)+' %':state.lift?'LEVANTANDO A '+nameUp(state.lift.who)+' · '+Math.round(100*state.lift.t/gang.LIFT)+' %':state.job?jobText():context?.type==='job'||context?.type==='crew'?context.name:context?.type==='fish'?(state.fishing?state.fishing.biting?'¡PICÓ! · TIRÁ AHORA':'ESPERANDO EL PIQUE…':'PESCAR'):context?.type==='folk'?'HABLAR CON '+context.name:context?.type==='talk'?context.who?.keeper?context.who.pub?'HABLAR CON EL PULPERO':context.who.keeper.startsWith('huerta')?'VER EL PUESTO DE LA HUERTA':'VER EL ALMACÉN':'HABLAR'+(context.name&&' CON '+context.name):context?.quest?'RECOGER '+context.name.toUpperCase():context?.type==='captive'?context.name+' · LIBERAR':context?.type==='boat'||context?.type==='land'||context?.type==='seat'||context?.type==='prey'||context?.type==='finish'||context?.type==='held'||context?.type==='tow'||context?.type==='door'?context.name:context?.type==='post'?context.name+' · PUESTO VECINAL':context?.stash?bond.isBag(context)?'JUNTAR LO DE LAS ALFORJAS':'DESENTERRAR LO QUE ESCONDISTE':context?.pack?'RECUPERAR TU MOCHILA':context?.type==='station'?context.name+' · INTERACTUAR':['gate','horse','offhorse','steal','dog','fire','pray','work'].includes(context?.type)?context.name:context?(fitsSomewhere(context)?context.name.toUpperCase()+' · '+context.size+' ESP.':'MOCHILA LLENA · '+context.name.toUpperCase()):talk.echoTime?talk.echo:'';if(!msg&&state.mode==='raid'&&p.grounded&&!p.passing&&!p.aiming){const w=windowFor(p,state.data.solids);if(w)msg=w.bars?'VENTANA CON REJAS · BUSCÁ OTRA ENTRADA':(padHUD?buttonName(settings.padBindings,'jump'):'ESPACIO')+'  ·  '+(floorAt(state.data.solids,w.cx-w.ux*.5,w.cz-w.uz*.5,p.y+.2)>w.y1+1.2?'SALTAR':'PASAR')+' POR LA VENTANA'}$('prompt').textContent=context?(padHUD?buttonName(settings.padBindings,'loot')+'  ·  ':matchMedia('(pointer:fine)').matches?'F  ·  ':'')+msg:msg;{const key=padHUD?buttonName(settings.padBindings,'grab'):matchMedia('(pointer:fine)').matches?'V':'',c=state.grabbable,b=$('prompt'),also=p.holding?'EMPUJAR':c?.foe?'AGARRAR':c?.body?'ARRASTRAR':p.cover&&!p.cover.out&&state.alert<2&&!context?'SILBAR':'';if(also&&key)b.textContent+=(b.textContent?'     ':'')+key+'  ·  '+also;if(also&&!msg)msg=also;$('grab').classList.toggle('unneeded',!also&&!p.drag);
  const s=state.instinct,h=$('instinctHud');h.hidden=state.mode!=='raid';if(s&&!h.hidden){h.dataset.on=s.on?1:0;h.style.setProperty('--charge',s.charge.toFixed(3));h.firstChild.textContent='INSTINTO'+(s.on?' ACTIVO':s.charge<sense.INSTINCT.least?' · RECARGANDO':'')+' · '+(padHUD?buttonName(settings.padBindings,'instinct'):'T')}$('instinctVeil').style.opacity=state.mode==='raid'?(s?.shown||0).toFixed(2):0}
 $('padEvade').dataset.key=buttonName(settings.padBindings,'dash');$('padEvade').textContent=p.horse?p.horse.tired?'SIN ALIENTO':p.horse.v>.5?'GALOPE':p.horse.pace==='walk'?'AL TROTE':'AL PASO':p.energy<16?'SIN ENERGÍA':evade.classList.contains('recovering')?'RECUPERANDO':p.weapon==='rifle'&&p.grounded&&!evades(p,{x:1,z:0})?p.crouched?'PARARSE':'AGACHARSE':action.toUpperCase();
 $('padEvade').classList.toggle('cooling',evade.classList.contains('recovering'));$('prompt').classList.toggle('show',!!msg)}
menu();let last=performance.now(),acc=0,hudAt=0;// One bad frame must never stop the game: the next one is already booked.
blackbox.watch();document.addEventListener('webglcontextlost',()=>{saveSortie();setTimeout(()=>{if(!running)return;warn('SE CORTÓ EL VIDEO · TU PARTIDA ESTÁ GUARDADA: RECARGÁ LA PÁGINA',30)},2500)},true);let warned=0;function frame(now){requestAnimationFrame(frame);try{step(now);if(!document.hidden)blackbox.pulse(now,state.mode+' '+Math.round(state.p.x)+','+Math.round(state.p.z)+(state.p.horse?' a caballo':state.p.boat?' en canoa':state.p.ladder?' en escalera':'')+(running?'':' en pausa')+' '+fps+' fps')}catch(err){if(warned++<5){console.error(err);blackbox.report('cuadro',err)}}}
// How close the water is, from 0 to 1: that is where the frogs are.
function depthNear(x,z){let n=0;for(let i=0;i<8;i++){const a=i*.785;for(const r of [7,18])if(depthAt(x+Math.cos(a)*r,z+Math.sin(a)*r)>.12)n++}return Math.min(1,n/5)}
function step(now){let dt=Math.min(.125,(now-last)/1000);last=now;pollPad();if(running){if(state.dying&&(state.dying.age+=dt)>=mortal.SCENE.end)wakeUp();if(state.waking)state.waking.age+=dt;acc+=dt*tickWeight(state.jolt,dt)*(state.dying?mortal.deathPace(state.dying.age):1)*sense.worldPace(state.instinct,state.alert||0);while(acc>=1/60&&running){rememberPose(state.p);if(state.dog)rememberPose(state.dog);for(let e of state.foes)rememberPose(e);for(let e of state.friends)rememberPose(e);for(let e of state.fallen)rememberPose(e);tick(1/60);acc-=1/60}}else{acc=0;state.time+=dt*.35}state.alpha=running?acc*60:1;state.p.look=save.look;const fitting=fittingRoom();state.camera=fitting||(state.dying?mortal.deathCamera(state.dying,visualPose(state.p,state.alpha),state.data.solids):null)||cameraPose(visualPose(state.p,state.alpha),state.data.solids,state.camera?.fitting?null:state.camera,Math.min(dt,.055));if(running){
 const p=state.p,canSight=state.mode==='raid'&&renderer.backend.startsWith('WebGL')&&p.weapon==='rifle';
 if(!canSight||now-hudAt>85||p.aiming||p.crouched||p.duck>0){
  state.sight=canSight?traceShot(p,state.camera,state.data.solids,state.foes.filter(e=>!e.held),{assist:p.aiming?.035:.07,range:lens.reach(p),preview:true}):null;
  $('crosshair').classList.toggle('targeted',!!state.sight?.actor);
  $('crosshair').classList.toggle('obstructed',!!state.sight?.obstructed);
 }
 if(now-hudAt>85){hud();hudAt=now}radar();
 $('crosshair').style.setProperty('--gap',reticleGap(state.p,innerHeight,state.camera.fov).toFixed(1)+'px');$('crosshair').classList.toggle('blade',state.p.weapon==='katana');$('crosshair').classList.toggle('bare',state.p.weapon==='none');showLens()}showMortality();state.playerFootContacts=0;state.renderStamp=now;state.world=save.world;fps=renderer.render(state);if(running){const foot=stepsAudio.sample(state.p,state.time,renderer.backend.startsWith('WebGL')?state.playerFootContacts:null);if(foot)sound.play('step',settings.volume,state.p,state.p,{...foot,ground:treadOf(groundUnder(state.data.items,state.p,sky.rain),state.p)})}
 if(sound.context){ambience.begin(sound.context,sound.output);const q=state.p;ambience.update(sky,settings.volume*settings.ambient*(state.mode==='raid'?1-.88*(state.trail?.hush||0):1),{wet:depthNear(q.x,q.z),inside:roofed(state.data.items,q)?1:0,fire:state.mode==='raid'?crackle(q):0},running);
  const raid=state.mode==='raid'&&running,near=(a,b)=>Math.hypot(a.x-q.x,a.z-q.z)-Math.hypot(b.x-q.x,b.z-q.z),hand=raid&&state.friends.filter(c=>c.strum&&c.seat?.k>=1).sort(near)[0]||null,kid=raid&&state.play&&!state.play.home&&!state.play.rest&&state.kids[0]||null,on=ambience.around({music:hand,kids:kid,laugh:state.play?.laugh},q,settings.volume*settings.ambient*1.3);if(kid&&state.play)state.play.laugh=false;for(const c of state.friends)if(c.strum)c.strum=on&&c===hand?'play':'rest'}}requestAnimationFrame(frame);
