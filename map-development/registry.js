// Battlefield definitions from standalone test-map.html.
 // Shared map API. Maps register their own layout factories before js/data.js.
const mapFactories=Object.create(null);
function registerMap(id,size,factory){mapFactories[id]={size,factory}}
function mapLane(entry,exit,color,spawn,keep,shortSpawn,shortKeep,direction,rotation){return {entry,exit,color,spawn,keep,shortSpawn,shortKeep,direction,rotation}}
function centralTiles(n){const m=Math.floor(n/2);return new Set(Array.from({length:9},(_,i)=>(m-1+Math.floor(i/3))*n+m-1+i%3))}
const mapParams=new URLSearchParams(location.search);

const optionDirections=['N','E','S','W'];
function optionPercent(v){const n=Number(v);return Number.isInteger(n)&&n>=20&&n<=300&&n%20===0?n:100}
const difficultyPercent={easy:50,normal:100,hard:150,nightmare:250};
function difficultyDefaultPercent(key=mapParams.get('difficulty')){return Object.hasOwn(difficultyPercent,key)?difficultyPercent[key]:100}
function enemyOptionPercent(v,fallback=100){const n=Number(v);return v!=null&&Number.isInteger(n)&&n>=20&&n<=300&&n%10===0?n:fallback}
const gameOptions={enemyPercent:enemyOptionPercent(mapParams.get('enemies'),difficultyDefaultPercent()),resourcePercent:optionPercent(mapParams.get('resources')),randomTrials:mapParams.get('trials')!=='0'};
function resourceGold(n){return Math.floor(n*gameOptions.resourcePercent/100)}
function scaleEnemyCounts(counts,percent=gameOptions.enemyPercent,bossCheck=k=>!!species[k]?.boss){if(percent===100)return counts;const keys=Object.keys(counts).filter(k=>!bossCheck(k)),result={};let total=0,assigned=0;const fractions=keys.map(k=>{const exact=counts[k]*percent/100,whole=Math.floor(exact);total+=counts[k];assigned+=whole;result[k]=whole;return [k,exact-whole]});const goal=total?Math.max(1,Math.round(total*percent/100)):0;fractions.sort((a,b)=>b[1]-a[1]);for(let j=0;j<goal-assigned;j++)result[fractions[j%fractions.length][0]]++;for(const k of Object.keys(counts))if(bossCheck(k))result[k]=counts[k];return Object.fromEntries(Object.entries(result).filter(([,v])=>v>0))}

function chooseKeepDirection(value,rng=Math.random){return optionDirections.includes(value)?value:optionDirections[Math.min(3,Math.floor(rng()*4))]}
function keepPreference(){return mapParams.get('random')==='0'?(optionDirections.includes(mapParams.get('base'))?mapParams.get('base'):'N'):'random'}
function battleDirection(fallback){const d=mapParams.get('base');return optionDirections.includes(d)?d:mapParams.get('random')==='0'?fallback:optionDirections[Math.floor(Math.random()*4)]}
function directionalLane(n,d,color){const m=Math.floor(n/2),tiles={N:m,E:m*n+n-1,S:(n-1)*n+m,W:m*n},names={N:'NORTH',E:'EAST',S:'SOUTH',W:'WEST'},rot={N:Math.PI,E:Math.PI/2,S:0,W:-Math.PI/2},op=optionDirections[(optionDirections.indexOf(d)+2)%4];return mapLane(tiles[d],tiles[op],color,names[d]+' SPAWN',names[op]+' KEEP',d+' SPAWN',op+' KEEP',d,rot[d])}

 // A fixed set of four compass locations. The player owns one; other sides are caves.
 function edgeKeepLayout(n,baseDirection,count){
  const m=Math.floor(n/2),tiles={N:m,E:m*n+n-1,S:(n-1)*n+m,W:m*n},names={N:'NORTH',E:'EAST',S:'SOUTH',W:'WEST'},rot={N:Math.PI,E:Math.PI/2,S:0,W:-Math.PI/2},colors=['#edb765','#8ed5f4','#ec9b92'];
  const opposite=optionDirections[(optionDirections.indexOf(baseDirection)+2)%4],next=optionDirections[(optionDirections.indexOf(baseDirection)+1)%4],prev=optionDirections[(optionDirections.indexOf(baseDirection)+3)%4];
  const ordered=[opposite,next,prev],keep=tiles[baseDirection];
  const caves=ordered.map((d,i)=>({...mapLane(tiles[d],keep,i<count?colors[i]:'#81877b',names[d]+' SPAWN',names[baseDirection]+' KEEP',d+' SPAWN',baseDirection+' KEEP',d,rot[d]),active:i<count}));
  const lanes=caves.filter(l=>l.active);
  return {name:['','The Frontier','The Crossroads','The Triad'][count],size:n,central:false,baseDirection,edgeKeep:true,caves,keepTile:keep,keepRotation:rot[baseDirection],keepLabel:names[baseDirection]+' KEEP',lanes,reserved:new Set(lanes.map(l=>l.entry)),ruins:new Set(),description:n+' × '+n+' battlefield. Defend the '+names[baseDirection].toLowerCase()+' keep against '+count+' invading '+(count===1?'army.':'armies.'),routeHeading:lanes.map(l=>l.direction).join(' / ')+' → '+baseDirection+' keep',hint:'Defend the '+names[baseDirection].toLowerCase()+' keep. '+count+' active '+(count===1?'cave':'caves')+'; other caves remain dormant.'};
 }

registerMap('citadel',71,n=>{const m=Math.floor(n/2),c=m*n+m;return {name:'The Citadel',size:n,central:true,objective:'THE CITADEL',shortObjective:'CITADEL',lanes:[
mapLane(m,c-3*n,'#edb765','NORTH SPAWN','NORTH GATE','N SPAWN','N GATE','N',Math.PI),
mapLane(m*n+n-1,c+3,'#8ed5f4','EAST SPAWN','EAST GATE','E SPAWN','E GATE','E',Math.PI/2),
mapLane((n-1)*n+m,c+3*n,'#ec9b92','SOUTH SPAWN','SOUTH GATE','S SPAWN','S GATE','S',0),
mapLane(m*n,c-3,'#a7d89e','WEST SPAWN','WEST GATE','W SPAWN','W GATE','W',-Math.PI/2)
],reserved:new Set(Array.from({length:49},(_,i)=>(m-3+Math.floor(i/7))*n+m-3+i%7)),ruins:new Set(),description:n+' × '+n+' battlefield. Defend one central castle from four invading armies.',routeHeading:'N / E / S / W routes',hint:'Protect the central castle from North, East, South and West. All four ground routes must stay open.'}});

// Crossroads: four compass gates, two opposing routes, two independent keeps.
function crossroadsLayout(n,primary='N'){
 const m=Math.floor(n/2),tiles={N:m,E:m*n+n-1,S:(n-1)*n+m,W:m*n},rot={N:Math.PI,E:Math.PI/2,S:0,W:-Math.PI/2},names={N:'NORTH',E:'EAST',S:'SOUTH',W:'WEST'};
 const start=optionDirections.indexOf(primary),base=start<0?'N':primary,turn=optionDirections.indexOf(base),directions=[base,optionDirections[(turn+1)%4]];
 const keeps=directions.map(d=>({tile:tiles[d],direction:d,rotation:rot[d],label:names[d]+' KEEP'}));
 const lanes=keeps.map((k,i)=>{const d=optionDirections[(optionDirections.indexOf(k.direction)+2)%4];return {...mapLane(tiles[d],k.tile,['#edb765','#8ed5f4'][i],names[d]+' CAVE',k.label,d+' CAVE',k.direction+' KEEP',d,rot[d]),active:true,keepDirection:k.direction}});
 const reserved=new Set(lanes.flatMap(l=>[l.entry,l.exit])),cameraYaw=Math.atan2(keeps.reduce((s,k)=>s+Math.sin(k.rotation),0),keeps.reduce((s,k)=>s+Math.cos(k.rotation),0));
 return {name:'The Crossroads',size:n,central:false,edgeKeep:true,multiKeep:true,baseDirection:base,keepTile:keeps[0].tile,keepRotation:keeps[0].rotation,keepLabel:directions.join(' / ')+' KEEPS',keeps,lanes,caves:lanes,cameraYaw,reserved,blocked:new Set(),ruins:new Set(),buildable:new Set(Array.from({length:n*n},(_,i)=>i).filter(i=>!reserved.has(i))),description:n+' × '+n+' · Two caves, two castles',routeHeading:lanes.map(l=>l.direction+' → '+l.keepDirection).join(' / '),hint:'Protect both castles. Each cave leads across the battlefield to the opposite castle. Both routes must stay open.'};
}
registerMap('crossroads',41,n=>crossroadsLayout(n,battleDirection('N')));

registerMap('frontier',31,n=>edgeKeepLayout(n,'S',1));
function triadLayout(n,baseDirection){
 const m=edgeKeepLayout(n,baseDirection,3);
 // Use precisely the same border tile and outward-facing placement as the regular keep.
 return {...m,bastion:true,objectiveTile:m.keepTile,objective:'THE BASTION',shortObjective:'BASTION',keepLabel:'THE BASTION',description:n+' × '+n+' battlefield. Three armies converge on the '+baseDirectionName(baseDirection)+' edge Bastion.',hint:'Protect the Bastion at the '+baseDirectionName(baseDirection)+' keep location. All three routes must remain open.'};
}
function baseDirectionName(d){return {N:'north',E:'east',S:'south',W:'west'}[d]}
registerMap('triad',71,n=>triadLayout(n,battleDirection('N')));

const labyrinthSize=[41,61,71].includes(Number(mapParams.get('size')))?Number(mapParams.get('size')):61;
registerMap('labyrinth',labyrinthSize,n=>{const m=Math.floor(n/2),c=m*n+m,ruins=new Set(),reserved=centralTiles(n);
// Scale the eleven original fragmented walls with the board, keeping
// their one-tile thickness and the same relative maze arrangement.
const fragments=[[4,6,6,1],[6,9,1,4],[11,3,1,5],[20,4,1,5],[23,10,5,1],[9,20,5,1],[4,24,5,1],[24,19,1,5],[18,25,5,1],[12,11,3,1],[17,19,3,1]];
const scale=(n-1)/30;
for(const [x,y,w,h] of fragments){
 const x0=Math.round(x*scale),y0=Math.round(y*scale),x1=Math.round((x+w-1)*scale),y1=Math.round((y+h-1)*scale);
 for(let a=x0;a<=x1;a++)for(let b=y0;b<=y1;b++){const i=b*n+a;if(!reserved.has(i)){ruins.add(i);reserved.add(i)}}
}
return {name:'The Labyrinth',size:n,central:true,objective:'THE SANCTUARY',shortObjective:'SANCTUARY',lanes:[
mapLane(0,c-n,'#edb765','NORTHWEST SPAWN','NORTH GATE','NW SPAWN','N GATE','NW',-3*Math.PI/4),
mapLane(n-1,c+1,'#8ed5f4','NORTHEAST SPAWN','EAST GATE','NE SPAWN','E GATE','NE',3*Math.PI/4),
mapLane(n*n-1,c+n,'#ec9b92','SOUTHEAST SPAWN','SOUTH GATE','SE SPAWN','S GATE','SE',Math.PI/4),
mapLane((n-1)*n,c-1,'#a7d89e','SOUTHWEST SPAWN','WEST GATE','SW SPAWN','W GATE','SW',-Math.PI/4)
],reserved,ruins,description:n+' × '+n+' ancient maze. Enchanted tiles are newly scattered in every campaign.',routeHeading:'NW / NE / SE / SW routes',hint:'Use the random enchanted tiles to strengthen your towers. Ancient ruins cannot be built on.'}});

registerMap('siege',31,n=>{const m=Math.floor(n/2),c=(n-2)*n+m,footprint=new Set(Array.from({length:9},(_,i)=>(n-3+Math.floor(i/3))*n+m-1+i%3));return {name:'The Siege',size:n,central:true,objectiveTile:c,objective:'IRONHOLD',shortObjective:'IRONHOLD',lanes:[
mapLane(m,c-n,'#edb765','NORTH SPAWN','NORTH GATE','N SPAWN','N GATE','N',Math.PI),
mapLane(m*n+n-1,c+1,'#8ed5f4','EAST SPAWN','EAST GATE','E SPAWN','E GATE','E',Math.PI/2),
mapLane(m*n,c-1,'#ec9b92','WEST SPAWN','WEST GATE','W SPAWN','W GATE','W',-Math.PI/2)
],reserved:footprint,ruins:new Set(),description:'31 × 31 siege battlefield. Protect Ironhold on the southern edge. Structures can be destroyed by siege units; repair between waves.',routeHeading:'N / E / W routes',hint:'Defend Ironhold in the south from three equally long approaches. Siege units attack your defences. Repair damaged structures between waves; destroyed walls open shortcuts.'}});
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
// Exact preview: 31 cells, north caves at x=-23.4,0,23.4; south keep at x=0.
registerMap('crossing',31,n=>{
 const m=15,cols=[6,15,24],water=new Set(),bridges=new Set(),reserved=new Set(),heights=new Map();
 for(let y=14;y<=16;y++)for(let x=0;x<n;x++){const i=y*n+x;(cols.includes(x)?bridges:water).add(i);reserved.add(i);if(cols.includes(x))heights.set(i,24*(1-((y-15)*40/85)**2)*48/40)}
 const exit=30*n+m,lanes=cols.map((x,i)=>mapLane(x,exit,['#edb765','#8ed5f4','#ec9b92'][i],'NORTH CAVE '+(i+1),'SOUTH KEEP','N'+(i+1),'S KEEP','N',Math.PI));
 return {name:'Shattered Crossing',size:31,central:false,multiKeep:true,lanes,reserved,ruins:new Set(),water,bridges,heights,description:'A river with three permanent crossings.',routeHeading:'Three bridge approaches',hint:'Cross the three stone bridges to reach the southern keep.'};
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
// Great Divide: original 81x81 maze, no authored roads or forced choke points.
registerMap('divide',81,n=>{
 const ruins=new Set(),ridgeHeight=new Map(),reserved=new Set(),m=Math.floor(n/2);
 const scale=(n-1)/80,cols=[Math.round(21*scale),Math.round(59*scale)];
 // Four alternating natural escarpments, each independent of the edge.
 // Footprints follow the same integer cells that the art kit renders.
 const spans=[[7,37,18,0.30],[43,73,31,1.80],[8,38,47,3.30],[42,73,62,4.40]];
 for(const [a,b,y,phase] of spans){
  const start=Math.round(a*scale),end=Math.round(b*scale);
  for(let x=start;x<=end;x++){
   const t=(x-start)/Math.max(1,end-start),taper=Math.sin(Math.PI*t)**.48;
   const zc=y*scale+(1.7*Math.sin(t*Math.PI*2+phase)+.75*Math.sin(t*11+phase))*scale;
   const radius=(.9+2.0*taper+.30*Math.sin(t*12+phase))*scale;
   for(let z=Math.ceil(zc-radius);z<=Math.floor(zc+radius);z++){
    if(x<=2||x>=n-3||z<=2||z>=n-3)continue;
    const i=z*n+x,d=Math.abs(z-zc)/Math.max(.8,radius);
    const core=Math.max(0,(1-d)*taper);
    ruins.add(i);reserved.add(i);ridgeHeight.set(i,.26+Math.round(core*5)*.32);
   }
  }
 }
 const keeps=cols.map((x,j)=>({tile:(n-1)*n+x,direction:j===0?'SW':'SE',rotation:0,label:j===0?'WEST KEEP':'EAST KEEP'}));
 const lanes=keeps.map((k,j)=>({...mapLane(cols[j],k.tile,j===0?'#edb765':'#8ed5f4',j===0?'WEST CAVE':'EAST CAVE',k.label,j===0?'WEST CAVE':'EAST CAVE',k.label,'N',Math.PI),active:true,keepDirection:'S'}));
 for(const l of lanes){reserved.add(l.entry);reserved.add(l.exit)}
 return {name:'The Great Divide',size:n,central:false,multiKeep:true,keeps,caves:lanes,lanes,reserved,ruins,ridgeHeight,
  description:n+' × '+n+' · Two caves and two keeps, four fractured ridges.',
  routeHeading:'West & east cave routes',hint:'Ancient stone ridges block building and ground movement. Build freely around either end; both keeps must remain reachable.'};
});

function convergenceActiveLanes(n){const count=isBossWave(n)?4:2+Math.floor(advRoll(n,771)*2);return Array.from({length:6},(_,i)=>i).sort((a,b)=>advRoll(n,800+a)-advRoll(n,800+b)).slice(0,count).sort((a,b)=>a-b)}
// Labyrinth's original six floor enchantments. Four independent quadrants,
 // one of every type in each. Enchantments never affect enemy movement.
const labyrinthRuneTypes=Object.freeze({
 might:{name:'Rune of Might',desc:'+30% physical damage',icon:'M',color:'#e7aa64'},
 sorcery:{name:'Rune of Sorcery',desc:'+30% magic damage (including damage over time)',icon:'S',color:'#c7a3ff'},
 haste:{name:'Rune of Haste',desc:'+25% attack speed',icon:'H',color:'#85dce8'},
 reach:{name:'Rune of Reach',desc:'+1.5 tiles attack range (not fixed-range towers)',icon:'R',color:'#91d8a2'},
 precision:{name:'Rune of Precision',desc:'+15 percentage points critical chance',icon:'P',color:'#f1df83'},
 fortune:{name:'Rune of Fortune',desc:'+30% income from market buildings',icon:'F',color:'#e8b86c'}
});
function rollLabyrinthRunes(layout,rng=Math.random){
 const C=layout.size,m=Math.floor(C/2),out=new Map(),types=Object.keys(labyrinthRuneTypes);
 for(const sx of [-1,1])for(const sy of [-1,1]){
  const candidates=[...layout.buildable].filter(i=>{const x=i%C,y=Math.floor(i/C);return x>=2&&x<=C-3&&y>=2&&y<=C-3&&Math.sign(x-m)===sx&&Math.sign(y-m)===sy;});
  for(const key of types){if(!candidates.length)break;const j=Math.floor(rng()*candidates.length);out.set(candidates.splice(j,1)[0],key);}
 }return out;
}
function applyLabyrinthRune(d,key){
 if(!d||!labyrinthRuneTypes[key]||d.trap)return d;
 const out={...d};
 if(key==='fortune'&&d.income){out.income=d.income*1.3;out.floorRune=key;return out}
 if(!(d.physicalDamage||d.magicDamage||d.burn||d.poison||d.auraDps||d.auraSlow||d.groundTime))return d;
 if(key==='might'&&d.physicalDamage)out.physicalDamage=d.physicalDamage*1.3;
 else if(key==='sorcery'&&(d.magicDamage||d.burn||d.poison||d.auraDps)){
  if(d.magicDamage)out.magicDamage=d.magicDamage*1.3;
  for(const k of ['burn','poison'])if(Array.isArray(d[k]))out[k]=[d[k][0]*1.3,...d[k].slice(1)];
  if(d.auraDps)out.auraDps=d.auraDps*1.3;
 }else if(key==='haste'&&d.attackInterval&&!d.auraDps&&!d.auraSlow)out.attackInterval=d.attackInterval/1.25;
 else if(key==='reach'&&d.rangeTiles&&!d.fixedRange)out.rangeTiles=d.rangeTiles+1.5;
 else if(key==='precision')out.criticalRate=Math.min(1,(d.criticalRate||0)+.15);
 else return d;
 out.floorRune=key;return out;
}
function battlefieldLayout(id,size){const layout=mapFactories[id].factory(size);const blocked=new Set([...(layout.ruins||[]),...(layout.water||[]),...(layout.cliffs||[]),...(layout.canyon||[]),...(layout.outcrops||[]),...(layout.voidTiles||[])]);for(const i of layout.bridges||[])blocked.delete(i);for(const i of layout.stairs||[])blocked.delete(i);layout.blocked=blocked;layout.reserved=new Set([...layout.reserved,...blocked,...(layout.bridges||[]),...(layout.stairs||[]),...layout.lanes.flatMap(l=>[l.entry,l.exit])]);layout.buildable=new Set(Array.from({length:size*size},(_,i)=>i).filter(i=>!layout.reserved.has(i)));if(id==='labyrinth')layout.runes=rollLabyrinthRunes(layout);return layout}

function authoredMapSize(id){return mapFactories[id].size}
function abyssReferenceLayout(){return battlefieldLayout('frontier',41)}

// Fixed candidate locations, shared by the setup preview and deployed battle.
const defenderSpots={frontier:['N','S'],desert:['N','S'],crossroads:['N','E','S','W'],triad:['N','E','S']};
function defenderChoices(id){return defenderSpots[id]||[]}
function selectableLayout(id,n,preference){
 const spots=defenderChoices(id);if(!spots.length)return id==='abyss'?abyssReferenceLayout():battlefieldLayout(id,n);
 const base=spots.includes(preference)?preference:spots[Math.floor(Math.random()*spots.length)];
 if(id==='crossroads')return crossroadsLayout(n,base);
 const m=Math.floor(n/2),tiles={N:m,E:m*n+n-1,S:(n-1)*n+m,W:m*n},rot={N:Math.PI,E:Math.PI/2,S:0,W:-Math.PI/2},names={N:'NORTH',E:'EAST',S:'SOUTH',W:'WEST'},colors=['#edb765','#8ed5f4','#ec9b92'];
 // Triad has three selectable keep sites but three invading armies.
 // Its spawn sides are all four compass edges other than the chosen keep.
 const spawnSides=id==='triad'?optionDirections:spots;
 const keep=tiles[base],lanes=spawnSides.filter(d=>d!==base).map((d,i)=>({...mapLane(tiles[d],keep,colors[i],names[d]+' SPAWN',names[base]+' KEEP',d+' SPAWN',base+' KEEP',d,rot[d]),active:true})),reserved=new Set([keep,...lanes.map(l=>l.entry)]);
 return {name:{frontier:'The Frontier',desert:'Dune Frontier',crossroads:'The Crossroads',triad:'The Triad'}[id],size:n,central:false,edgeKeep:true,baseDirection:base,...(id==='triad'?{cameraYaw:{N:Math.PI/4,E:-3*Math.PI/4,S:3*Math.PI/4}[base]}:{}),keepTile:keep,keepRotation:rot[base],keepLabel:names[base]+' KEEP',lanes,caves:lanes,reserved,blocked:new Set(),ruins:new Set(),buildable:new Set(Array.from({length:n*n},(_,i)=>i).filter(i=>!reserved.has(i))),description:n+' × '+n+' · '+lanes.length+' enemy entrances',routeHeading:lanes.map(l=>l.direction).join(' / ')+' → '+base+' keep'};
}

