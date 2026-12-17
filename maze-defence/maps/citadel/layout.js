registerMap('citadel',71,n=>{const m=Math.floor(n/2),c=m*n+m;return {name:'The Citadel',size:n,central:true,objective:'THE CITADEL',shortObjective:'CITADEL',lanes:[
mapLane(m,c-n,'#edb765','NORTH SPAWN','NORTH GATE','N SPAWN','N GATE','N',Math.PI),
mapLane(m*n+n-1,c+1,'#8ed5f4','EAST SPAWN','EAST GATE','E SPAWN','E GATE','E',Math.PI/2),
mapLane((n-1)*n+m,c+n,'#ec9b92','SOUTH SPAWN','SOUTH GATE','S SPAWN','S GATE','S',0),
mapLane(m*n,c-1,'#a7d89e','WEST SPAWN','WEST GATE','W SPAWN','W GATE','W',-Math.PI/2)
],reserved:centralTiles(n),ruins:new Set(),description:n+' × '+n+' battlefield. Defend one central castle from four invading armies.',routeHeading:'N / E / S / W routes',hint:'Protect the central castle from North, East, South and West. All four ground routes must stay open.'}});
