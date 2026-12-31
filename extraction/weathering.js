// Decoration only: place broken masonry along shoulders and facades, leaving
// the center of the roadway and all doors/stairways unaltered.
export const rubbleSites=[
 [-17.9,-53.1,0,1.5], [16.1,-54.0,0,3.0], [-10.3,-65.8,0,1.3]
];
export function populateWeathering(decor){
 for(let i=0;i<rubbleSites.length;i++){let [x,z,y,rot]=rubbleSites[i],scale=.9+(i%3)*.16;decor.push(['Weather_Rubble',x,y+.004,z,rot,scale,.8,scale]);decor.push(['Weather_GravelPatch',x,y+.008,z,rot,scale*1.22,1,scale])}
}
