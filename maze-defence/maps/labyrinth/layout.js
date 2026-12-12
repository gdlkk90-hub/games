registerMap('labyrinth',31,n=>{const m=Math.floor(n/2),c=m*n+m,ruins=new Set(),reserved=centralTiles(n);
// Fixed fragmented ancient walls; gaps leave room to design new routes.
for(const [x,y,w,h] of [[4,6,6,1],[6,9,1,4],[11,3,1,5],[20,4,1,5],[23,10,5,1],[9,20,5,1],[4,24,5,1],[24,19,1,5],[18,25,5,1],[12,11,3,1],[17,19,3,1]])for(let a=x;a<x+w;a++)for(let b=y;b<y+h;b++){const i=b*n+a;ruins.add(i);reserved.add(i)}
return {name:'The Labyrinth',size:n,central:true,objective:'THE SANCTUARY',shortObjective:'SANCTUARY',lanes:[
mapLane(0,c-n,'#edb765','NORTHWEST SPAWN','NORTH GATE','NW SPAWN','N GATE','NW',-3*Math.PI/4),
mapLane(n-1,c+1,'#8ed5f4','NORTHEAST SPAWN','EAST GATE','NE SPAWN','E GATE','NE',3*Math.PI/4),
mapLane(n*n-1,c+n,'#ec9b92','SOUTHEAST SPAWN','SOUTH GATE','SE SPAWN','S GATE','SE',Math.PI/4),
mapLane((n-1)*n,c-1,'#a7d89e','SOUTHWEST SPAWN','WEST GATE','SW SPAWN','W GATE','SW',-Math.PI/4)
],reserved,ruins,description:'31 × 31 ancient maze. Enchanted tiles are newly scattered in every campaign.',routeHeading:'NW / NE / SE / SW routes',hint:'Use the random enchanted tiles to strengthen your towers. Ancient ruins cannot be built on.'}});
