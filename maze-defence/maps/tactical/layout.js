// Three tactical battlefields. Route indices use the active map size.
registerMap('bastions',101,n=>{
 const m=Math.floor(n/2),left=Math.floor(n/4),right=n-1-left,south=(n-1)*n;
 const lanes=[mapLane(left,south+left,'#edb765','NORTHWEST SPAWN','WEST KEEP','NW SPAWN','W KEEP','N',Math.PI),mapLane(Math.floor(n*.26)*n,south+left,'#a7d89e','WEST SPAWN','WEST KEEP','W SPAWN','W KEEP','W',-Math.PI/2),mapLane(right,south+right,'#8ed5f4','NORTHEAST SPAWN','EAST KEEP','NE SPAWN','E KEEP','N',Math.PI),mapLane(Math.floor(n*.26)*n+n-1,south+right,'#ec9b92','EAST SPAWN','EAST KEEP','E SPAWN','E KEEP','E',Math.PI/2)];
 const reserved=new Set(lanes.flatMap(l=>[l.entry,l.exit])),water=new Set(),cliffs=new Set(),canyon=new Set(),outcrops=new Set();
 // A continuous north-south barrier, with irregular cliff edges but no crossings.
 for(let y=0;y<n;y++){
   const half=5+Math.round(1.1*Math.sin(y*.23)+.55*Math.cos(y*.41));
   for(let x=m-half;x<=m+half;x++){const i=y*n+x;reserved.add(i);canyon.add(i);(Math.abs(x-m)<=2?water:cliffs).add(i)}
 }
 for(const sx of [-1,1])for(const [ox,oy] of [[26,35],[15,53]]){
   for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(Math.abs(dx)+Math.abs(dy)>1)continue;const i=(oy+dy)*n+m+sx*(ox+dx);outcrops.add(i);reserved.add(i)}
 }
 return {name:'Twin Bastions',size:n,central:false,multiKeep:true,lanes,reserved,ruins:new Set(),water,cliffs,canyon,outcrops,description:n+' × '+n+' desert canyon. Four entrances, two keeps, no bridges.',routeHeading:'West / East canyon defenses',hint:'Defend both keeps with shared lives and gold. The deep canyon separates the two mazes; all four routes must remain open.'};
});
registerMap('crossing',71,n=>{
 const m=Math.floor(n/2),rows=[Math.floor(n/4),m,n-1-Math.floor(n/4)],water=new Set(),bridges=new Set(),reserved=new Set();
 for(let y=0;y<n;y++)for(let x=m-1;x<=m+1;x++){const i=y*n+x;(rows.includes(y)?bridges:water).add(i);reserved.add(i)}
 const exit=m*n+n-1,lanes=rows.map((y,i)=>mapLane(y*n,exit,['#edb765','#8ed5f4','#ec9b92'][i],['UPPER','MIDDLE','LOWER'][i]+' SPAWN','EAST KEEP','W'+(i+1)+' SPAWN','E KEEP','W',-Math.PI/2));
 return {name:'Shattered Crossing',size:n,central:false,multiKeep:true,lanes,reserved,ruins:new Set(),water,bridges,description:'A river with three permanent crossings.',routeHeading:'Three bridge approaches',hint:'Ground enemies cross the three bridges. Water and bridge tiles cannot be built on; flying enemies bypass the river.'};
});
registerMap('convergence',101,n=>{
 const m=Math.floor(n/2),c=m*n+m,points=[[m,0,c-n,'N',Math.PI],[n-1,m-8,c+1,'E',Math.PI/2],[n-1,m+8,c+1,'E',Math.PI/2],[m,n-1,c+n,'S',0],[0,m+8,c-1,'W',-Math.PI/2],[0,m-8,c-1,'W',-Math.PI/2]];
 const lanes=points.map(([x,y,exit,d,rot],i)=>mapLane(y*n+x,exit,'#b38aff','PORTAL '+(i+1),'SANCTUM','P'+(i+1),'GATE '+d,d,rot));
 const reserved=centralTiles(n),ruins=new Set(),voidTiles=new Set(),cliffs=new Set(),plateau=new Set(),stairs=new Set(),heights=new Map();
 const inside=(x,y,r)=>Math.max(x,y)<=r&&x+y<=r+7;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=y*n+x,dx=Math.abs(x-m),dy=Math.abs(y-m),hi=Math.max(dx,dy),lo=Math.min(dx,dy);
  if(hi>23&&lo>10){voidTiles.add(i);reserved.add(i);continue}
  if(!inside(dx,dy,14))continue;
  if(lo<=1&&hi>=12){stairs.add(i);reserved.add(i);heights.set(i,(15-hi)*8);continue}
  if(!inside(dx,dy,13)){cliffs.add(i);reserved.add(i);continue}
  plateau.add(i);heights.set(i,24);
 }
 const ruinClusters=[];for(const sx of [-1,1])for(const sy of [-1,1]){const cluster=[];for(let dx=17;dx<=20;dx++)for(let dy=17;dy<=20;dy++){const i=(m+sy*dy)*n+m+sx*dx;ruins.add(i);reserved.add(i);cluster.push(i)}ruinClusters.push(cluster)}
 return {name:'The Convergence',size:n,central:true,objective:'CONVERGENCE CORE',shortObjective:'CORE',lanes,reserved,ruins,ruinClusters,voidTiles,cliffs,plateau,stairs,heights,description:n+' × '+n+' arcane plateau. Six portals and four stairways.',routeHeading:'Six portal routes',hint:'Cliffs and ruins block ground enemies. Four permanent stairs lead to the core; flying enemies bypass terrain.'};
});
function convergenceActiveLanes(n){const count=isBossWave(n)?4:2+Math.floor(advRoll(n,771)*2);return Array.from({length:6},(_,i)=>i).sort((a,b)=>advRoll(n,800+a)-advRoll(n,800+b)).slice(0,count).sort((a,b)=>a-b)}
