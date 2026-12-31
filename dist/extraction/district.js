import {NAME as PULPERIA,inside as atPulperia} from './pulperia.js?v=164';
import {inWoods} from './monte.js?v=164';
import {insideRefuge} from './safehouse.js?v=164';
import {populateParaje,parajeSector,parajeLoot,parajeStreetLoot} from './paraje.js?v=164';
import {bossPoint} from './encounters.js?v=164';
import {frontierSector,frontierFoes,frontierLoot,frontierExits,outerFoes,outerLoot,outerExits,populateFrontier} from './frontier.js?v=164';
// Everything the province holds: who stands where, what can be found, and the
// way each part of the map is called.
export const district={
 spawn:[-32,17], exits:[[0,-21],[21,-2],...frontierExits,...outerExits],
 foes:[[0,-2.6],[-13,8],[13,8],[-13,-13],[13,-13],[-10,-3],[9,-3],...frontierFoes,bossPoint,[4,-31],[-3.8,-34],...outerFoes],
 loot:[...parajeLoot,...frontierLoot,...parajeStreetLoot,...outerLoot],
};
export function districtSector(x,z){
 if(atPulperia(x,z))return PULPERIA;
 if(inWoods(x,z))return insideRefuge(x,z)?'CAMPAMENTO':'MONTE CERRADO';
 return parajeSector(x,z)||frontierSector(x,z)||'PARAJE LA ESTACIÓN';
}
export function populateDistrict(B,cover,decor,signs){
 populateFrontier(B,cover,decor,signs);
 populateParaje(B,cover,decor,signs);
}
