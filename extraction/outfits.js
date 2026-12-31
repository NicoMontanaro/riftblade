// Player wardrobe. Looks only: every piece is free and combinable. Pieces are
// separate meshes of agent.glb fitted to one body (art/agent/build_agent.py).
const cloth={azul:['Azul marino',0x2b3f5c],gris:['Gris',0x70757a],negro:['Negro',0x2a2b2d],hueso:['Blanco hueso',0xd9d4c6],oliva:['Verde oliva',0x565c40],arena:['Arena',0x9c8a66],bordo:['Bordó',0x6a2f31],marron:['Marrón',0x6d5a4c]};
const legs={indigo:['Azul',0x66788c],gastado:['Celeste gastado',0x97a6b2],negro:['Negro',0x303134],caqui:['Caqui',0x8f7f5c],oliva:['Verde oliva',0x5d6146],gris:['Gris',0x6b6e70]};
const field={camo:['Camuflado',0xcfc9ba],coyote:['Coyote',0x8a7550],oliva:['Verde oliva',0x5f6546],negro:['Negro',0x37383a]};
// Tints for grey strands: the texture keeps the light and dark of each hair.
const hair={negro:['Negro',0x2b2622],oscuro:['Castaño oscuro',0x513a2a],castano:['Castaño',0x80583a],rubio:['Rubio',0xcfa566],colorado:['Colorado',0xa8532a],canoso:['Canoso',0x9b978f],blanco:['Blanco',0xe6e2d8]};
const names=o=>Object.fromEntries(Object.entries(o).map(([k,[n]])=>[k,n]));
const caras={agente:'Firme',criollo:'Criolla',flaco:'Flaca',ancho:'Ancha',pibe:'Joven',duro:'Dura',viejo:'Mayor'},pieles={curtido:'Curtida',joven:'Clara',moreno:'Morena',mayor:'Mayor'};
export const wardrobe={
 cara:{label:'Cara',options:caras},
 piel:{label:'Piel',options:pieles},
 top:{label:'Torso',options:{remera:'Remera',chomba:'Chomba',camisa:'Camisa',buzo:'Pulóver'}},
 topColor:{label:'Color del torso',options:names(cloth)},
 bottom:{label:'Piernas',options:{jean:'Jean',cargo:'Pantalón de trabajo',bermuda:'Bermudas'}},
 bottomColor:{label:'Color de las piernas',options:names(legs)},
 vest:{label:'Chaleco',options:{chaleco:'Chaleco táctico',sin:'Sin chaleco'}},
 vestColor:{label:'Color del equipo',options:names(field)},
 kit:{label:'Accesorios',options:{completo:'Cinturón y rodilleras',cinto:'Cinturón',sin:'Ninguno'}},
 head:{label:'Cabeza',options:{pelo:'Descubierta',gorra:'Gorra',gorro:'Gorro de lana',casco:'Casco militar'}},
 hair:{label:'Corte de pelo',options:{clasico:'Clásico',corto:'Corto',rapado:'Rapado',costado:'Al costado',peinado:'Peinado hacia atrás',colita:'Cola larga',sin:'Pelado'}},
 hairColor:{label:'Color del pelo',options:names(hair)},
 beard:{label:'Barba',options:{sin:'Afeitado',dias:'De unos días',bigote:'Bigote',candado:'Candado',corta:'Corta',completa:'Completa',larga:'Larga'}},
 beardColor:{label:'Color de la barba',options:{igual:'Igual que el pelo',...names(hair)}},
 face:{label:'Rostro',options:{sin:'Descubierto',panuelo:'Pañuelo',pasamontanas:'Pasamontañas'}},
 shoes:{label:'Calzado',options:{running:'Zapatillas negras',tenis:'Zapatillas blancas',trekking:'Zapatillas de trekking'}}
};
export const defaultLook={cara:'agente',piel:'curtido',top:'buzo',topColor:'marron',bottom:'jean',bottomColor:'indigo',vest:'chaleco',vestColor:'camo',kit:'completo',head:'pelo',hair:'clasico',hairColor:'oscuro',beard:'sin',beardColor:'igual',face:'panuelo',shoes:'trekking'};
// Why a choice cannot be seen at the moment, for the wardrobe menu.
export function hiddenBy(look,slot){
 const l={...defaultLook,...look};
 if((slot==='beard'||slot==='beardColor')&&l.face!=='sin')return 'Tapada por '+(l.face==='panuelo'?'el pañuelo':'el pasamontañas')+' · cambiá Rostro';
 if((slot==='hair'||slot==='hairColor')&&(l.head!=='pelo'||l.face==='pasamontanas'))return l.face==='pasamontanas'?'Tapado por el pasamontañas · cambiá Rostro':'Tapado por '+{gorra:'la gorra',gorro:'el gorro',casco:'el casco'}[l.head]+' · cambiá Cabeza';
 return '';
}
// Choices saved by earlier versions.
const former={top:{larga:'camisa',corta:'remera'},bottom:{largo:'cargo'}};
export function normalizeLook(s){
 const out={},old=s.look&&typeof s.look==='object'?s.look:{};
 for(const [slot,{options}] of Object.entries(wardrobe)){const v=former[slot]?.[old[slot]]??old[slot]??'';out[slot]=Object.hasOwn(options,v)?v:defaultLook[slot]}
 s.look=out;return s;
}
export function wear(s,slot,id){if(!Object.hasOwn(wardrobe,slot)||!Object.hasOwn(wardrobe[slot].options,id))return false;s.look={...defaultLook,...s.look,[slot]:id};return true}
export const lookKey=l=>Object.keys(wardrobe).map(k=>(l||defaultLook)[k]).join('|')+'|'+(l?.body||'');
// Meshes to show, with the texture and tint of each. Hidden skin is not drawn.
export function dress(look){
 const l={...defaultLook,...look},top=cloth[l.topColor][1],bottom=legs[l.bottomColor][1],kit=field[l.vestColor][1],plain=l.vestColor==='camo'?field.coyote[1]:kit,out=[];
 const add=(mesh,map,color=0xffffff,extra={})=>out.push({mesh,map,color,...extra}),ella=l.body==='mujer',piel=ella||l.body==='chico'?({joven:'ella-joven',madura:'ella-madura',mayor:'ella-mayor',morena:'ella-morena'}[l.piel]||'ella-joven'):Object.hasOwn(pieles,l.piel)?l.piel:'curtido',skin=n=>add('body_'+n,(n==='head'||n==='face'?'cara-':'piel-')+piel,0xffffff,{rough:.66});
 const hood=l.face==='pasamontanas',hairTint=hair[l.hairColor][1],beardTint=l.beardColor==='igual'?hairTint:hair[l.beardColor][1];
 const shaved=()=>{add('hair_base','rapado',hairTint,{blend:true,rough:.9});add('hair_rapado','rapado',hairTint,{alpha:.5,rough:.85})};
 skin(hood?'face':'head');add('eyes','ojos',0xffffff,{rough:.28});add('brows','cejas',hairTint,{alpha:.55,shade:.8});skin('hands');
 const bare=l.top==='remera'||l.top==='chomba';if(bare)skin('arms');if(l.bottom==='bermuda')skin('legs');
 add('top_'+l.top,l.top,top,{normal:l.top==='buzo'||l.top==='chomba'});
 add('bottom_'+l.bottom,l.bottom==='jean'?'jean':'cargo',bottom,{normal:true});
 add('shoes_'+l.shoes,l.shoes,0xffffff,{normal:l.shoes==='tenis',rough:.8});
 if(l.vest!=='sin')add('vest_chaleco',l.vestColor==='camo'?'chaleco-camo':'chaleco',kit,{normal:'chaleco'});
 if(l.kit!=='sin')add('kit_cinto','panuelo',plain);if(l.kit==='completo')add('kit_rodilleras','panuelo',plain,{shade:.62});
 if(hood)add('mask_balaclava','panuelo',plain);else if(l.face==='panuelo')add('mask_panuelo','panuelo',plain);
 if(l.head==='casco'){add('head_casco','panuelo',plain,{rough:.78});add('head_correa',null,0x24231f)}
 else if(l.head==='gorra')add('head_gorra','gorra',plain);
 else if(l.head==='gorro')add('head_gorro','gorro',plain,{normal:true,shade:.6});
 if(!hood&&l.hair!=='sin'){
  // Under a hat only the short hair of the sides and nape shows.
  if(l.body==='mujer'&&l.head!=='pelo'){add('hair_base','rapado',hairTint,{blend:true,rough:.9});if(l.hair==='colita'||l.hair==='trenza')add('hair_'+l.hair+'-baja','pelo-'+l.hair,hairTint,{alpha:.45,rough:.72})}
  else if(l.head!=='pelo'||l.hair==='rapado')shaved();
  else{add('hair_'+l.hair,'pelo-'+l.hair,hairTint,{alpha:.45,rough:.72});add('hair_base','rapado',hairTint,{blend:true,rough:.9})}
 }
 if(l.face==='sin'&&l.beard!=='sin'){
  const mask={bigote:'bigote',candado:'candado'}[l.beard]||'barba';
  add('beard_base',mask,beardTint,{blend:true,rough:.9});
  if(l.beard==='completa'||l.beard==='larga')add('beard_'+l.beard,'barba-'+l.beard,beardTint,{alpha:.4,rough:.82});
  if(l.beard!=='dias')add('beard_corta',mask,beardTint,{alpha:.5,rough:.85});
 }
 return out;
}
