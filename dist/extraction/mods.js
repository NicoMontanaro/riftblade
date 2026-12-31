// Weapon attachments. A found one works at once for that raid; extracting it
// makes it yours for good. Each firearm keeps its own choice (save.fitted).
export const mods={
 silencer:{name:'Silenciador',slot:'Boca',desc:'El disparo se oye a 7 m en vez de 22 · −8 % daño',cost:{metal:6,circuits:2},workshop:1},
 scope:{name:'Mira 3×',slot:'Riel',desc:'Más aumento al apuntar y mejor alcance',cost:{metal:3,circuits:5},workshop:1},
 extmag:{name:'Cargador ampliado',slot:'Cargador',desc:'+40 % de cartuchos',cost:{metal:7,supplies:2},workshop:0},
 grip:{name:'Empuñadura táctica',slot:'Guardamanos',desc:'−35 % retroceso y −25 % dispersión',cost:{metal:4,supplies:3},workshop:0}
};
// Old iron: nowhere to screw anything on.
export const bare=rifle=>['revolver','shotgun'].includes(rifle?.gun);
export const modIds=Object.keys(mods);
// What each weapon has room for.
export const fitsOn=(rifle,id)=>!!mods[id]&&!bare(rifle)&&(id==='scope'?!rifle?.glass&&rifle?.gun!=='twins':id==='grip'?!rifle?.gun&&rifle?.rail!==false:id==='extmag'?rifle?.gun!=='bolt':true);
export const wears=(s,gun,id)=>!!s.mods?.[id]&&(s.fitted?.[gun]?.[id]??!s.modsOff?.[id]);
export const keyOf=(s,rifle)=>modIds.filter(id=>fitsOn(rifle,id)&&wears(s,rifle.id,id)).join('+');
export function normalizeMods(s){
 const own={},off={};for(const id of modIds){if(s.mods?.[id])own[id]=true;if(own[id]&&s.modsOff?.[id])off[id]=true}
 const fitted={};for(const [gun,v] of Object.entries(s.fitted||{}))if(v&&typeof v==='object'){const f=Object.fromEntries(modIds.filter(id=>typeof v[id]==='boolean').map(id=>[id,v[id]]));if(Object.keys(f).length)fitted[gun]=f}
 s.mods=own;s.modsOff=off;s.fitted=fitted;return s;
}
export function activeMods(s,run,gun=''){
 const out=new Set(modIds.filter(id=>wears(s,gun,id)));
 for(const c of run?.cargo||[])if(mods[c.mod])out.add(c.mod);return out;
}
export function toggleMod(s,id,gun=''){if(!s.mods?.[id])return false;if(gun){s.fitted={...s.fitted,[gun]:{...s.fitted?.[gun],[id]:!wears(s,gun,id)}};return true}s.modsOff={...s.modsOff};if(s.modsOff[id])delete s.modsOff[id];else s.modsOff[id]=true;return true}
export const canBuildMod=(s,id)=>!!mods[id]&&!s.mods?.[id]&&(s.levels?.workshop||0)>=mods[id].workshop&&Object.entries(mods[id].cost).every(([k,n])=>(s.stock[k]||0)>=n);
export function buildMod(s,id){if(!canBuildMod(s,id))return false;for(const [k,n] of Object.entries(mods[id].cost))s.stock[k]-=n;s.mods={...s.mods,[id]:true};return true}
export function keepMods(s,run){const got=[...new Set((run?.cargo||[]).map(c=>c.mod).filter(id=>mods[id]&&!s.mods?.[id]))];for(const id of got)s.mods={...s.mods,[id]:true};return got}
// Always derived from the untouched weapon, so fitting twice never stacks.
export function fitWeapon(p,rifle,active){
 const has=id=>fitsOn(rifle,id)&&active.has(id);
 p.mag=Math.round(rifle.mag*(has('extmag')?1.4:1));p.rifleDamage=Math.max(1,Math.round(rifle.damage*(has('silencer')?.92:1)));
 p.gunSpread=(rifle.spread||1)*(has('grip')?.75:1);p.gunKick=(rifle.kick||.42)*(has('grip')?.65:1);
 p.falloff=rifle.falloff?rifle.falloff*(has('scope')?1.5:1):undefined;p.silenced=has('silencer');p.scoped=has('scope')||!!rifle.optic;p.glass=rifle.glass||'';p.pellets=rifle.pellets||1;p.cone=rifle.cone||0;
 p.modKey=modIds.filter(has).join('+');
 if(p.ammo>p.mag){p.reserve+=p.ammo-p.mag;p.ammo=p.mag}
}
export function nextMod(s,run,turn=0){
 const left=modIds.filter(id=>!s.mods?.[id]&&!run?.cargo.some(c=>c.mod===id));return left.length?left[turn%left.length]:null;
}
