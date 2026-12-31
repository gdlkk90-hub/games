// Expedition playtest only. A sparse, bounded atlas keeps the original engine's
// tile indices stable as land is attached. No existing battle file is modified.
const EXP_ATLAS=121, EXP_MID=(EXP_ATLAS-1)/2;
const expDirs=['N','E','S','W'],expDelta={N:[0,-1],E:[1,0],S:[0,1],W:[-1,0]},expOpp={N:'S',E:'W',S:'N',W:'E'},expNames={N:'North',E:'East',S:'South',W:'West'};
const expTypes=[{id:'frontier',name:'Frontier',n:1,price:500},{id:'crossroads',name:'Crossroads',n:2,price:750},{id:'triad',name:'Triad',n:3,price:1000},{id:'citadel',name:'Citadel',n:4,price:1250},{id:'water',name:'Water Crossing',n:2,price:800},{id:'bastion',name:'Bastion',n:2,price:1000},{id:'labyrinth',name:'Labyrinth',n:4,price:1500}];
const expLandmarks=[{id:'mine',name:'Gold Mine',desc:'+50 G each wave'},{id:'crystal',name:'Crystal Deposit',desc:'+10% Nature damage here'},{id:'shrine',name:'Ancient Shrine',desc:'+10% attack speed here'},{id:'forest',name:'Enchanted Forest',desc:'+15% Nature damage here'},{id:'quarry',name:'Stone Quarry',desc:'20% cheaper construction here'},{id:'fountain',name:'Sacred Fountain',desc:'+1 life every 5 waves'},{id:'obelisk',name:'Arcane Obelisk',desc:'+10% tower range here'},{id:'treasury',name:'Forgotten Treasury',desc:'Immediate 150–300 G'},{id:'altar',name:'Corrupted Altar',desc:'Extra entrance · +20% bounty from its enemies'}];
const expSizes=[11,13,15,17,19,21],expIndex=(x,z)=>(z+EXP_MID)*EXP_ATLAS+(x+EXP_MID),expXY=i=>[i%EXP_ATLAS-EXP_MID,Math.floor(i/EXP_ATLAS)-EXP_MID],expKey=(a,b)=>a<b?a+':'+b:b+':'+a;
const expRand=(x,z,s=0)=>{let q=Math.sin(x*127.1+z*311.7+s*91.3)*43758.5453;return q-Math.floor(q)},expClamp=(x,a,b)=>Math.max(a,Math.min(b,x)),expPick=(a,r=Math.random)=>a[Math.min(a.length-1,Math.floor(r()*a.length))];
const expCenter=m=>[m.x+(m.w-1)/2,m.z+(m.h-1)/2];
function expPort(m,d){const [x,z]=expCenter(m);return [d==='E'?m.x+m.w-1:d==='W'?m.x:x,d==='S'?m.z+m.h-1:d==='N'?m.z:z]}
function expGates(m,d){const [x,z]=expPort(m,d);return [-1,0,1].map(k=>expIndex(x+(d==='N'||d==='S'?k:0),z+(d==='E'||d==='W'?k:0)))}
const expHorizontalEdge=d=>d==='N'||d==='S';
const expEdgeLength=(m,d)=>expHorizontalEdge(d)?m.w:m.h;
function expEdgeTiles(m,d){const [x,z]=expPort(m,d),half=(expEdgeLength(m,d)-1)/2;return Array.from({length:expEdgeLength(m,d)},(_,j)=>expIndex(x+(expHorizontalEdge(d)?j-half:0),z+(expHorizontalEdge(d)?0:j-half)))}
// New land must match the complete connecting face, not just its middle three tiles.
function expCandidate(m,d,w,h){
 if(expHorizontalEdge(d)?w!==m.w:h!==m.h)return null;
 return d==='N'?{x:m.x,z:m.z-h,w,h}:d==='S'?{x:m.x,z:m.z+m.h,w,h}:d==='E'?{x:m.x+m.w,z:m.z,w,h}:{x:m.x-w,z:m.z,w,h};
}
function expIntersects(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.z<b.z+b.h&&a.z+a.h>b.z}
function expFits(p,modules){return !!p&&p.x>=-EXP_MID&&p.z>=-EXP_MID&&p.x+p.w-1<=EXP_MID&&p.z+p.h-1<=EXP_MID&&!modules.some(n=>expIntersects(p,n))}
function expPlacements(w,h,modules=expedition.modules){const out=[],seen=new Set();for(const m of modules)for(const d of expDirs){if(m.used.has(d))continue;const p=expCandidate(m,d,w,h);if(!expFits(p,modules))continue;const footprint=p.x+','+p.z;if(seen.has(footprint))continue;seen.add(footprint);out.push({...p,m,d,id:m.id+':'+d})}return out}
// Draw from viable dimensions so every shop offer has a complete matching edge.
function expCompatibleSizes(modules=expedition.modules){
 const choices=new Map();
 for(const m of modules)for(const d of expDirs){
  if(m.used.has(d))continue;
  for(const depth of expSizes){const w=expHorizontalEdge(d)?m.w:depth,h=expHorizontalEdge(d)?depth:m.h;if(expFits(expCandidate(m,d,w,h),modules))choices.set(w+'×'+h,{w,h})}
 }
 return [...choices.values()];
}
// Layout and biome are independent: all ordinary acquisitions belong to the same highland.
const expBiomeChance=.06;
function expAdjacent(i){const [x,z]=expXY(i);return expDirs.map(d=>{const [dx,dz]=expDelta[d];return Math.abs(x+dx)<=EXP_MID&&Math.abs(z+dz)<=EXP_MID?expIndex(x+dx,z+dz):-1})}
// Short concave notches are landscaped, never annexed as free playable land.
function expScenicFill(owned){
 const scenic=new Set(),visualOwned=new Set(owned);if(owned.size<=441)return {scenic,visualOwned};
 const pts=[...owned].map(expXY),minX=Math.min(...pts.map(p=>p[0])),maxX=Math.max(...pts.map(p=>p[0])),minZ=Math.min(...pts.map(p=>p[1])),maxZ=Math.max(...pts.map(p=>p[1]));
 const valid=(x,z)=>Math.abs(x)<=EXP_MID&&Math.abs(z)<=EXP_MID,search=(x,z,dx,dz)=>{for(let k=1;k<=6;k++){const a=x+k*dx,b=z+k*dz;if(!valid(a,b))break;if(owned.has(expIndex(a,b)))return k}return 99};
 for(let z=minZ;z<=maxZ;z++)for(let x=minX;x<=maxX;x++){
  const i=expIndex(x,z);if(owned.has(i))continue;
  const [n,e,t,w]=expDirs.map(d=>search(x,z,...expDelta[d]));
  // Bridge narrow bites in the coastline, but retain large bays and open sky.
  const ns=n+t<=7&&(Math.min(e,w)<=4||n+t<=4),ew=e+w<=7&&(Math.min(n,t)<=4||e+w<=4);
  if(ns||ew)scenic.add(i);
 }
 for(const i of scenic)visualOwned.add(i);
 // A limited corner bevel softens the L-shaped joins without creating a giant rectangle.
 for(let pass=0;pass<2;pass++){const add=[];for(let z=minZ;z<=maxZ;z++)for(let x=minX;x<=maxX;x++){
  const i=expIndex(x,z);if(visualOwned.has(i))continue;
  const ns=expAdjacent(i),a=ns.map(n=>visualOwned.has(n));
  if(a.some((v,j)=>v&&a[(j+1)%4])&&ns.some(n=>owned.has(n)))add.push(i);
 }for(const i of add){scenic.add(i);visualOwned.add(i)}}
 return {scenic,visualOwned};
}
function expCreateModule(m){
 const [cx,cz]=expCenter(m),core=m.id==='core',wet=['water','bastion'].includes(m.type.id),lab=m.type.id==='labyrinth',royal=m.type.id==='citadel',owned=new Set(),reserved=new Set(),blocked=new Set(),water=new Set(),bridges=new Set(),ruins=new Set(),spawns=[];
 const reserve=(x,z,obstacle=false)=>{const i=expIndex(x,z);if(!owned.has(i))return;reserved.add(i);if(obstacle)blocked.add(i)};
 const riverAxis=m.rotation%2?'x':'z',span=riverAxis==='z'?(m.w-1)/2:(m.h-1)/2,bridgeCenters=span>=9?[-Math.floor(span*.48),Math.floor(span*.48)]:[0];
 // A wider, gently tapered stream with at most two well-separated crossings.
 for(let z=m.z;z<m.z+m.h;z++)for(let x=m.x;x<m.x+m.w;x++){
  const i=expIndex(x,z);owned.add(i);const along=riverAxis==='z'?x-cx:z-cz,across=riverAxis==='z'?z-cz:x-cx,tip=span-2;
  if(wet&&Math.abs(along)<=tip&&Math.abs(across)<=(Math.abs(along)===tip?0:1)){water.add(i);const b=bridgeCenters.includes(along);if(b)bridges.add(i);reserve(x,z,!b)}
 }
 // Expansion edges are not construction exclusions. A join opens the entire shared face.
 const spawnDirs=core?['N']:expDirs.slice(0,m.type.n).map(d=>expDirs[(expDirs.indexOf(d)+(m.rotation||0))%4]);
 for(const d of spawnDirs){let [x,z]=expPort(m,d),[dx,dz]=expDelta[d],offset=Math.max(3,Math.floor((dz?m.w:m.h)/4));x+=dz?offset:0;z+=dx?offset:0;x-=dx;z-=dz;spawns.push({i:expIndex(x,z),d})}
 if(core)for(let z=-2;z<=2;z++)for(let x=-2;x<=2;x++)reserve(x,z);
 let landmarkAt=null;if(m.landmark){const x=cx-Math.max(wet&&riverAxis==='x'?3:2,Math.floor(m.w/4)),z=cz-Math.max(wet&&riverAxis==='z'?3:2,Math.floor(m.h/4));landmarkAt=[x,z];for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const i=expIndex(x+a,z+b);if(!water.has(i))reserve(x+a,z+b,true)}if(m.landmark.id==='altar'){const i=expIndex(cx+Math.floor(m.w/4),cz-Math.floor(m.h/4));spawns.push({i,d:'N',altar:true})}}
 for(let z=m.z;z<m.z+m.h;z++)for(let x=m.x;x<m.x+m.w;x++){const i=expIndex(x,z);if(reserved.has(i)||blocked.has(i)||Math.min(x-m.x,m.x+m.w-1-x,z-m.z,m.z+m.h-1-z)<2)continue;const cross=Math.abs(x-cx)<=1||Math.abs(z-cz)<=1;if((lab||royal)&&!cross&&Math.abs(x-cx)>2&&Math.abs(z-cz)>2&&Math.abs(x-cx)===Math.floor(m.w/4)&&expRand(x,z,7)>.25){reserve(x,z,true);ruins.add(i)}}
 // Each acquired territory has its own protected, walk-through rally beacon.
 let beacon=null;
 if(!core){
  const choices=[...owned].filter(i=>!reserved.has(i)&&!water.has(i)&&!blocked.has(i)&&spawns.every(s=>{const [x,z]=expXY(i),[a,b]=expXY(s.i);return Math.abs(x-a)>1||Math.abs(z-b)>1})&&(()=>{const [x,z]=expXY(i);return Math.min(x-m.x,m.x+m.w-1-x,z-m.z,m.z+m.h-1-z)>=2})());
  const score=i=>{const [x,z]=expXY(i);return Math.abs(x-cx)+Math.abs(z-cz)+expRand(x,z,82)*.5};
  beacon=choices.sort((a,b)=>score(a)-score(b))[0]??null;if(beacon!==null)reserved.add(beacon);
 }
 // The local entry anchors are preferences; combined-island layout moves caves off internal borders.
 return {...m,biome:m.biome||'highland',owned,reserved,blocked,water,bridges,ruins,spawns,riverAxis,bridgeCenters,landmarkAt,beacon};
}
function expCore(){return expCreateModule({id:'core',type:{id:'frontier',name:'Home Keep',n:1},x:-10,z:-10,w:21,h:21,rotation:0,landmark:null,used:new Set()})}
const expedition={modules:[expCore()],links:new Set(),cells:new Map(),owned:new Set(),offer:null,pending:null,selected:null,slot:-1,purchases:0,revision:0,sandbox:false};
function expLayout(occupied=null){
 const owned=new Set(),blocked=new Set(),reserved=new Set(),water=new Set(),bridges=new Set(),ruins=new Set(),cells=new Map(),beacons=new Map(),lanes=[],rim=new Map(),caveTiles=new Set(),spawns=[],keep=expIndex(0,0),colors=['#edb765','#8ed5f4','#ec9b92','#a7d89e','#b99ae9'];
 for(const m of expedition.modules){if(Number.isInteger(m.beacon))beacons.set(m.beacon,m);for(const i of m.owned){owned.add(i);cells.set(i,m)}for(const i of m.blocked)blocked.add(i);for(const i of m.reserved)reserved.add(i);for(const i of m.water)water.add(i);for(const i of m.bridges)bridges.add(i);for(const i of m.ruins)ruins.add(i)}
 const {scenic,visualOwned}=expScenicFill(owned),actualOuter=new Set([...owned].filter(i=>expAdjacent(i).some(n=>!owned.has(n)))),outer=new Set([...owned].filter(i=>expAdjacent(i).some(n=>!visualOwned.has(n))));
 const visualOuter=new Set([...visualOwned].filter(i=>expAdjacent(i).some(n=>!visualOwned.has(n))));
 const near=new Set([...visualOuter].flatMap(i=>expAdjacent(i)).filter(i=>owned.has(i)&&!outer.has(i))),caveRim=new Map();
 // Choose caves on the current external rim, never in an already-built seam.
 const candidates=[],taken=new Set(),gatePreferences=new Set();
 // Keep cave models away from edge midpoints where possible, without reserving the grass.
 for(const m of expedition.modules)for(const d of expDirs)for(const i of expGates(m,d)){gatePreferences.add(i);const [x,z]=expXY(i),[dx,dz]=expDelta[d];gatePreferences.add(expIndex(x-dx,z-dz))}
 function footprint(i){const [x,z]=expXY(i),arr=[];for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)arr.push(Math.abs(x+a)<=EXP_MID&&Math.abs(z+b)<=EXP_MID?expIndex(x+a,z+b):-1);return arr}
 for(const edge of actualOuter){const [x,z]=expXY(edge);for(const d of expDirs){const [dx,dz]=expDelta[d];if(owned.has(expAdjacent(edge)[expDirs.indexOf(d)]))continue;const i=expIndex(x-dx,z-dz),foot=footprint(i);if(!owned.has(i)||foot.some(n=>!owned.has(n)||water.has(n)||blocked.has(n)||gatePreferences.has(n)||beacons.has(n)||occupied?.[n]||n===keep))continue;candidates.push({i,d,foot,m:cells.get(i),exposed:!visualOwned.has(expAdjacent(edge)[expDirs.indexOf(d)])})}}
 for(const m of expedition.modules)for(const [j,s] of m.spawns.entries()){
  const [sx,sz]=expXY(s.i),rank=c=>{const [x,z]=expXY(c.i);return (c.exposed?0:80)+(c.m===m?0:30)+(c.d===s.d?0:7)+Math.abs(x-sx)+Math.abs(z-sz)};
  let c;
  if(s.altar&&!water.has(s.i)&&!blocked.has(s.i)&&!beacons.has(s.i)&&!occupied?.[s.i])c={...s,foot:footprint(s.i).filter(i=>owned.has(i)&&!water.has(i)&&!blocked.has(i)&&!beacons.has(i)&&!occupied?.[i]),m};
  else c=candidates.filter(q=>q.foot.every(n=>!taken.has(n))).sort((a,b)=>rank(a)-rank(b))[0];
  if(!c){const safe=[...m.owned].find(i=>!blocked.has(i)&&!reserved.has(i)&&!taken.has(i)&&!occupied?.[i]);if(safe===undefined)continue;c={i:safe,d:s.d,foot:[safe],m}}
  for(const n of c.foot){reserved.add(n);taken.add(n);caveTiles.add(n)}
  const entry=c.i,d=c.d,embedded=candidates.includes(c)&&!s.altar;
  // Reserve and block the back of the entrance hill, leaving the centre and inward mouth free.
  if(embedded){const [x,z]=expXY(entry),[dx,dz]=expDelta[d];for(let a=-1;a<=1;a++){const n=expIndex(x+dx+a*dz,z+dz+a*dx);if(c.foot.includes(n)&&!occupied?.[n]){caveRim.set(n,a===0?4:3);blocked.add(n);reserved.add(n)}}}
  spawns.push({i:entry,d,owner:m.id,module:c.m.id,altar:!!s.altar,embedded});
  lanes.push({...mapLane(entry,keep,colors[lanes.length%colors.length],m.type.name+' '+expNames[d]+' entrance','Home Keep',m.id+' '+j,'KEEP',d,{N:Math.PI,E:Math.PI/2,S:0,W:-Math.PI/2}[d]),moduleId:m.id,beacon:m.beacon,expAltar:!!s.altar});
 }
 for(const i of owned){if(reserved.has(i)||blocked.has(i)||occupied?.[i])continue;const [x,z]=expXY(i),r=expRand(x,z,3),ridge=.5+.33*Math.sin(x*.42+z*.31)+.19*Math.cos(z*.57-x*.18);let levels=0;if(outer.has(i))levels=1+Math.floor(expClamp(ridge,0,1)*3.1);else if(near.has(i)&&ridge>.71&&r>.42)levels=1;if(levels){rim.set(i,levels);blocked.add(i);reserved.add(i)}}
 // Scenery is never allowed to strand an actual entrance or beacon. A narrow
 // cave shoulder can be omitted if a player-built maze needs that space.
 const goals=[...beacons.keys(),...spawns.map(s=>s.i)];
 const isOpen=i=>owned.has(i)&&!blocked.has(i)&&!occupied?.[i];
 function allLinked(){const q=[keep],seen=new Set(q);for(let j=0;j<q.length;j++)for(const n of expAdjacent(q[j]))if(isOpen(n)&&!seen.has(n)){seen.add(n);q.push(n)}return goals.every(n=>seen.has(n))}
 if(!allLinked()){
  // Flatten only decorative cave back tiles; keep them reserved, not buildable.
  for(const i of caveRim.keys())blocked.delete(i);caveRim.clear();
  if(!allLinked()){
   // A newly selected entrance may need a little more shoulder room.
   // This affects only the decorative perimeter, never rivers, ruins or existing towers.
   for(const i of rim.keys())if(near.has(i)){blocked.delete(i);rim.delete(i);reserved.delete(i)}
  }
 }
 const voidTiles=new Set();for(let i=0;i<EXP_ATLAS**2;i++)if(!owned.has(i)){voidTiles.add(i);blocked.add(i);reserved.add(i)}
 const buildable=new Set([...owned].filter(i=>!reserved.has(i)&&!blocked.has(i)));
 expedition.owned=owned;expedition.cells=cells;expedition.landscape={rim,outer,actualOuter,near,scenic,visualOwned,visualOuter,caveRim,caveTiles,spawns,water,bridges,ruins,blocked,reserved,buildable,beacons};
 return {name:'Expedition',size:EXP_ATLAS,central:true,objective:'Home Keep',shortObjective:'KEEP',objectiveTile:keep,lanes,reserved,blocked,buildable,water,bridges,voidTiles,ruins,beacons,hint:'Defend the manor. Blessings every 5 waves; territory shop opens after wave 30.',description:'Expanding island · '+owned.size+' tiles',routeHeading:'Entrances'};
}
registerMap('expedition',EXP_ATLAS,expLayout);
// Every shared edge is genuine connected land, not a hidden module barrier.
function expNeighbors(i){return expedition.owned.has(i)?expAdjacent(i).filter(n=>expedition.owned.has(n)):[]}
// Rare desert discovery fades into grass along the module's edges; layout is independent.
function expDesertBlend(x,z,m){if(m?.biome!=='desert')return 0;const edge=Math.min(x-m.x,m.x+m.w-1-x,z-m.z,m.z+m.h-1-z);return expClamp((edge-.4+expRand(x,z,68)*.45)/3.7,0,1)}
function expLinkModule(p,offer){if(!p||!expPlacements(p.w,p.h).some(q=>q.id===p.id&&q.x===p.x&&q.z===p.z))throw new Error('Territory needs a complete matching edge.');const m=expCreateModule({...offer,id:'M'+expedition.modules.length,x:p.x,z:p.z,w:p.w,h:p.h,used:new Set([expOpp[p.d]])});p.m.used.add(p.d);const a=expEdgeTiles(p.m,p.d),b=expEdgeTiles(m,expOpp[p.d]);for(let j=0;j<a.length;j++)expedition.links.add(expKey(a[j],b[j]));expedition.modules.push(m);return m}
