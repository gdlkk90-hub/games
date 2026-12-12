registerMap('crossroads',21,n=>{const m=Math.floor(n/2);return {name:'The Crossroads',size:n,central:false,lanes:[
mapLane(m,(n-1)*n+m,'#edb765','NORTH SPAWN','SOUTH KEEP','N SPAWN','S KEEP','N',Math.PI),
mapLane(m*n+n-1,m*n,'#8ed5f4','EAST SPAWN','WEST KEEP','E SPAWN','W KEEP','E',Math.PI/2)
],reserved:new Set(),ruins:new Set(),description:'Build one labyrinth for two invading armies. Defend both keeps.',routeHeading:'N→S / E→W routes',hint:'Build a shared maze. Gold route: North to South. Blue route: East to West.'}});
