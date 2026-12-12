registerMap('siege',31,n=>{const m=Math.floor(n/2),c=m*n+m;return {name:'The Siege',size:n,central:true,objective:'IRONHOLD',shortObjective:'IRONHOLD',lanes:[
mapLane(m,c-n,'#edb765','NORTH SPAWN','NORTH GATE','N SPAWN','N GATE','N',Math.PI),
mapLane(m*n+n-1,c+1,'#8ed5f4','EAST SPAWN','EAST GATE','E SPAWN','E GATE','E',Math.PI/2),
mapLane(m*n,c-1,'#ec9b92','WEST SPAWN','WEST GATE','W SPAWN','W GATE','W',-Math.PI/2)
],reserved:centralTiles(n),ruins:new Set(),description:'31 × 31 siege battlefield. Structures can be destroyed by siege units; repair between waves.',routeHeading:'N / E / W routes',hint:'Siege units attack your defences. Repair damaged structures between waves; destroyed walls open shortcuts.'}});