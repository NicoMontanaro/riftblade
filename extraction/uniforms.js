// What the occupiers wear: one fictional faction, two kinds of people. Regulars
// share an olive uniform with a helmet; irregulars dress as they can, with a
// woollen cap and the same webbing. Every body keeps its own face for life.
const pick=(list,n)=>list[n%list.length];
const hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}h^=h>>>13;return h>>>0};
const faces=['criollo','ancho','flaco','duro','pibe','viejo','agente'],skins=['curtido','joven','moreno','curtido'],hairs=['negro','oscuro','castano','negro','canoso'],beards=['dias','sin','corta','bigote','candado','completa','sin'];
const looks=new WeakMap();let serial=0;
export function enemyLook(p){
 if(looks.has(p))return looks.get(p);
 const n=hash(p.spawnKey||p.id||'e'+serial++),r=k=>(n>>>k)>>>0,cara=pick(faces,r(3)),old=cara==='viejo';
 const base={cara,piel:old?'mayor':pick(skins,r(6)),hair:pick(['rapado','corto','clasico'],r(9)),hairColor:old?'canoso':pick(hairs,r(11)),beard:pick(beards,r(14)),beardColor:'igual',shoes:'trekking'};
 const look=p.rival?{...base,cara:'duro',piel:'curtido',hair:'corto',hairColor:'canoso',beard:p.rival>1?'dias':'bigote',top:'camisa',topColor:'negro',bottom:'cargo',bottomColor:'caqui',vest:'chaleco',vestColor:p.rival>1?'negro':'coyote',kit:p.rival>1?'completo':'cinto',head:p.rival>2?'casco':'gorra',face:'sin'}
  :p.role==='boss'?{...base,cara:'duro',piel:'curtido',top:'camisa',topColor:'negro',bottom:'cargo',bottomColor:'negro',vest:'chaleco',vestColor:'negro',kit:'completo',head:'casco',face:'sin',beard:'completa'}
  :p.chief?{...base,top:'camisa',topColor:'arena',bottom:'cargo',bottomColor:'caqui',vest:'chaleco',vestColor:'coyote',kit:'cinto',head:'gorra',face:'sin',beard:pick(['bigote','completa','candado'],r(14))}
  :p.role==='elite'?{...base,top:'camisa',topColor:'negro',bottom:'cargo',bottomColor:'gris',vest:'chaleco',vestColor:'negro',kit:'completo',head:'casco',face:r(17)%3?'pasamontanas':'sin'}
  :p.outfit==='irregular'?{...base,top:pick(['camisa','buzo','remera','camisa'],r(17)),topColor:pick(['hueso','gris','marron','azul','negro'],r(19)),bottom:pick(['jean','cargo'],r(21)),bottomColor:pick(['caqui','negro','gastado','gris'],r(22)),vest:'chaleco',vestColor:pick(['coyote','negro'],r(24)),kit:'cinto',head:pick(['gorro','gorro','pelo','gorra'],r(25)),face:r(27)%4?'sin':'panuelo',shoes:pick(['trekking','running'],r(26))}
  :{...base,top:'camisa',topColor:'oliva',bottom:'cargo',bottomColor:'oliva',vest:'chaleco',vestColor:pick(['oliva','oliva','camo'],r(24)),kit:pick(['completo','cinto'],r(25)),head:'casco',face:pick(['sin','sin','panuelo','sin','pasamontanas'],r(27))};
 looks.set(p,look);return look;
}
