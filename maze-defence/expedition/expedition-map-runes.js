// Expedition playtest only. A sparse, bounded atlas keeps the original engine's
// tile indices stable as land is attached. No existing battle file is modified.
const EXP_ATLAS=121, EXP_MID=(EXP_ATLAS-1)/2, EXP_HOME_SIZE=21;
const expDirs=['N','E','S','W'],expDelta={N:[0,-1],E:[1,0],S:[0,1],W:[-1,0]},expOpp={N:'S',E:'W',S:'N',W:'E'},expNames={N:'North',E:'East',S:'South',W:'West'};
const expTypes=[{id:'frontier',name:'Frontier',n:1,price:500},{id:'crossroads',name:'Crossroads',n:2,price:750},{id:'triad',name:'Triad',n:3,price:1000},{id:'citadel',name:'Citadel',n:4,price:1250},{id:'water',name:'Water Crossing',n:2,price:800},{id:'bastion',name:'Bastion',n:2,price:1000},{id:'labyrinth',name:'Labyrinth',n:4,price:1500}];
const EXP_DISCOVERY_CHANCE=.05;
const expLandmarks=[
 {id:'mine',name:'Gold Mine',desc:'+50 G each completed wave',biomes:['highland','mountain','desert']},
 {id:'crystal',name:'Crystal Mine',desc:'+10% magic damage here',biomes:['mountain','alpine','ice']},
 {id:'shrine',name:'Ancient Grove',desc:'+10% attack speed here',biomes:['highland','valley','mountain']},
 {id:'forest',name:'Enchanted Forest',desc:'+15% Nature damage here',biomes:['highland','valley']},
 {id:'quarry',name:'Stone Quarry',desc:'25% cheaper stone walls here',biomes:['mountain','dryland','desert']},
 {id:'fountain',name:'Sacred Spring',desc:'+1 life every 5 waves',biomes:['highland','valley','mountain']},
 {id:'obelisk',name:'Ancient Obelisk',desc:'+10% tower range here',biomes:['desert','dryland','highland']},
 {id:'treasury',name:'Forgotten Treasury',desc:'Immediate 150–300 G',biomes:['highland','desert','ice']},
 {id:'altar',name:'Corrupted Altar',desc:'Extra entrance · +20% bounty from its enemies',biomes:['mountain','desert','ice']},
 {id:'iron',name:'Iron Mine',desc:'10% cheaper tower upgrades here',biomes:['highland','mountain','alpine']},
 {id:'logging',name:'Logging Camp',desc:'15% cheaper tower construction here',biomes:['highland','valley','mountain']},
 {id:'ember',name:'Ember Deposit',desc:'+15% fire damage here',biomes:['dryland','desert']},
 {id:'frost',name:'Frost Crystal Mine',desc:'+15% ice damage here',biomes:['mountain','alpine','ice']},
 {id:'fertile',name:'Fertile Valley',desc:'+15% Market income here',biomes:['highland','valley']},
 {id:'oasis',name:'Desert Oasis',desc:'+1 life every 5 waves',biomes:['dryland','desert']},
 {id:'frozen',name:'Frozen Lake',desc:'+10% ice damage here',biomes:['alpine','ice']},
 {id:'fortress',name:'Abandoned Fortress',desc:'Up to 4 free stone walls',biomes:['highland','mountain','alpine']},
 {id:'forge',name:'Ancient Forge',desc:'20% cheaper tower upgrades here',biomes:['mountain','dryland','desert']},
 {id:'nexus',name:'Arcane Nexus',desc:'+15% magic damage and +5% attack speed here',biomes:['valley','alpine','ice']}
];
const expRunicSites=[
 {id:'runeRuins',name:'Ancient Rune Ruins',desc:'Clear the next wave to earn a rune.',chance:.05},
 {id:'runeShrine',name:'Forgotten Shrine',desc:'Defend the territory for 3 completed waves to gain 12 Rune Dust.',chance:.03},
 {id:'runeDungeon',name:'Sealed Dungeon',desc:'Accept an elite encounter; defeat it and clear the wave to claim a rune.',chance:.015},
 {id:'runeDeposit',name:'Runic Deposit',desc:'Produces 1 Rune Dust every 5 completed waves after discovery.',chance:.005}
];
function expRunicDiscovery(roll){if(!Number.isFinite(roll)||roll<0)return null;let r=roll;for(const site of expRunicSites){if(r<site.chance)return site;r-=site.chance}return null}
function expDiscoveryPool(biome){return expLandmarks.filter(l=>l.biomes.includes(biome))}
function expDiscovery(offer,biome){
 // The two independent seeds belong to the purchase, not its preview position.
 // A placement/rotation/refund cannot get another roll.
 if(offer.landmark)return offer.landmark;
 if(!(offer.discoveryRoll>=0&&offer.discoveryRoll<EXP_DISCOVERY_CHANCE))return null;
 const pool=expDiscoveryPool(biome),r=expClamp(offer.discoverySeed||0,0,.999999999);
 return pool[Math.floor(r*pool.length)]||null;
}
const expSizes=[17,21,25],expIndex=(x,z)=>(z+EXP_MID)*EXP_ATLAS+(x+EXP_MID),expXY=i=>[i%EXP_ATLAS-EXP_MID,Math.floor(i/EXP_ATLAS)-EXP_MID],expKey=(a,b)=>a<b?a+':'+b:b+':'+a;
const expRand=(x,z,s=0)=>{let q=Math.sin(x*127.1+z*311.7+s*91.3)*43758.5453;return q-Math.floor(q)},expClamp=(x,a,b)=>Math.max(a,Math.min(b,x)),expPick=(a,r=Math.random)=>a[Math.min(a.length-1,Math.floor(r()*a.length))];
const expCenter=m=>[m.x+(m.w-1)/2,m.z+(m.h-1)/2];
function expPort(m,d){const [x,z]=expCenter(m);return [d==='E'?m.x+m.w-1:d==='W'?m.x:x,d==='S'?m.z+m.h-1:d==='N'?m.z:z]}
function expGates(m,d){const [x,z]=expPort(m,d);return [-1,0,1].map(k=>expIndex(x+(d==='N'||d==='S'?k:0),z+(d==='E'||d==='W'?k:0)))}
const expHorizontalEdge=d=>d==='N'||d==='S';
const expEdgeLength=(m,d)=>expHorizontalEdge(d)?m.w:m.h;
function expEdgeTiles(m,d){const [x,z]=expPort(m,d),half=(expEdgeLength(m,d)-1)/2;return Array.from({length:expEdgeLength(m,d)},(_,j)=>expIndex(x+(expHorizontalEdge(d)?j-half:0),z+(expHorizontalEdge(d)?0:j-half)))}
// Center unequal square territories; the entire shorter edge becomes a traversable seam.
function expCandidate(m,d,w,h){
 const along=expHorizontalEdge(d),span=along?w:h,parent=expEdgeLength(m,d);
 if((parent-span)%2!==0)return null;
 const offset=(parent-span)/2;
 return d==='N'?{x:m.x+offset,z:m.z-h,w,h}:d==='S'?{x:m.x+offset,z:m.z+m.h,w,h}:d==='E'?{x:m.x+m.w,z:m.z+offset,w,h}:{x:m.x-w,z:m.z+offset,w,h};
}
function expIntersects(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.z<b.z+b.h&&a.z+a.h>b.z}
function expFits(p,modules){return !!p&&p.x>=-EXP_MID&&p.z>=-EXP_MID&&p.x+p.w-1<=EXP_MID&&p.z+p.h-1<=EXP_MID&&!modules.some(n=>expIntersects(p,n))}
// A footprint can be reached from multiple parents. Keep each parent as a separate
// placement choice; only the selected parent is part of the permanent beacon tree.
function expFootprint(p){return [p.x,p.z,p.w,p.h].join(':')}
function expPlacementGroups(opts){const groups=new Map();for(const q of opts){const k=expFootprint(q);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(q)}return [...groups.values()]}
function expMarkerCenter(q,opts){const [x,z]=expCenter(q);if(!opts.some(p=>p.id!==q.id&&expFootprint(p)===expFootprint(q)))return [x,z];const [dx,dz]=expDelta[q.d];return [x-dx*q.w*.34,z-dz*q.h*.34]}
function expPlacements(w,h,modules=expedition.modules){const out=[];for(const m of modules)for(const d of expDirs){if(m.used.has(d))continue;const p=expCandidate(m,d,w,h);if(!expFits(p,modules))continue;const biomes=expBiomeChoices(p,modules);if(!biomes.length)continue;out.push({...p,m,d,biomes,id:m.id+':'+d})}return out}
// Every tile pair across every shared side is connected, including partial
// overlaps created when rectangular modules meet along a second edge.
function expSharedEdges(a,b){
 const out=[];
 for(const d of expDirs){const [dx,dz]=expDelta[d];for(const i of expEdgeTiles(a,d)){
  const [x,z]=expXY(i),nx=x+dx,nz=z+dz;
  if(nx>=b.x&&nx<b.x+b.w&&nz>=b.z&&nz<b.z+b.h)out.push({a:i,b:expIndex(nx,nz),d});
 }}return out;
}
function expRebuildConnections(modules=expedition.modules){
 const links=new Set(),seamTiles=new Set(),contacts=[];
 for(const m of modules)m.used.clear();
 for(let i=0;i<modules.length;i++)for(let j=i+1;j<modules.length;j++){
  const a=modules[i],b=modules[j];if(!expTouches(a,b))continue;
  const edge=expSharedEdges(a,b);if(!edge.length)continue;
  for(const q of edge){links.add(expKey(q.a,q.b));seamTiles.add(q.a);seamTiles.add(q.b);a.used.add(q.d);b.used.add(expOpp[q.d])}
  contacts.push({a:a.id,b:b.id,tiles:edge.length});
 }
 expedition.links=links;expedition.contacts=contacts;return seamTiles;
}
// Draw from viable dimensions so every shop offer has a complete matching edge.
function expCompatibleSizes(modules=expedition.modules){
 const choices=new Map();
 for(const m of modules)for(const d of expDirs){
  if(m.used.has(d))continue;
  for(const depth of expSizes){const w=depth,h=depth;const p=expCandidate(m,d,w,h);if(expFits(p,modules)&&expBiomeChoices(p,modules).length)choices.set(w+'×'+h,{w,h})}
 }
 return [...choices.values()];
}
// Climate follows geography and adjacent regions, not an independent random filter.
const expBiomes={
 highland:{name:'Green Highlands',ground:[0x50813f,0x9dbd62],rim:[0x426e3d,0x91af58],stone:[0x9faeab,0x536e73],soil:0x757354,height:1,color:0x91bd72,neighbors:['highland','valley','dryland','mountain']},
 valley:{name:'River Valley',ground:[0x477d44,0x9bc970],rim:[0x367143,0x82b66c],stone:[0x9cad98,0x647c70],soil:0x77734c,height:.72,color:0x73bd8a,neighbors:['valley','highland','dryland','mountain']},
 dryland:{name:'Golden Foothills',ground:[0x8e8b48,0xc4b56b],rim:[0x888444,0xbdb26a],stone:[0xb3ab88,0x826f53],soil:0x9d8353,height:.85,color:0xc3b36c,neighbors:['dryland','highland','valley','desert']},
 desert:{name:'Sunscorched Dunes',ground:[0xc19a63,0xe4bd7c],rim:[0xb98d50,0xe1b571],stone:[0xc69a68,0x98704e],soil:0xa47549,height:.85,color:0xe2b474,neighbors:['desert','dryland']},
 mountain:{name:'Stonepeak Range',ground:[0x627d55,0x9ba77e],rim:[0x536750,0x87987a],stone:[0xa5ada6,0x596573],soil:0x777c72,height:1.8,color:0x9baaad,neighbors:['mountain','highland','valley','alpine']},
 alpine:{name:'Alpine Snowline',ground:[0xa0bab1,0xdce8e4],rim:[0xa6baba,0xe4f0ee],stone:[0xa8b8c5,0x657987],soil:0x83939e,height:1.55,color:0xc3e0e4,neighbors:['alpine','mountain','ice']},
 ice:{name:'Frozen Expanse',ground:[0xc0dbe4,0xf4fbfa],rim:[0xaed3e3,0xecf9ff],stone:[0xb7d6e6,0x6d8ea6],soil:0x92b6c9,height:1.2,color:0xc2ecfa,neighbors:['ice','alpine']}
};
function expTouches(a,b){return (a.x+a.w===b.x||b.x+b.w===a.x)&&a.z<b.z+b.h&&a.z+a.h>b.z||(a.z+a.h===b.z||b.z+b.h===a.z)&&a.x<b.x+b.w&&a.x+a.w>b.x}
function expBiomeChoices(p,modules=expedition.modules){if(!p)return [];const adjacent=modules.filter(m=>expTouches(p,m));return Object.keys(expBiomes).filter(id=>adjacent.every(m=>expBiomes[m.biome||'highland'].neighbors.includes(id)))}
function expChooseBiome(p,seed=0){
 const choices=p.biomes||expBiomeChoices(p);if(!choices.length)return null;
 const parent=p.m.biome||'highland',cold=['mountain','alpine','ice'],warm=['dryland','desert'];
 const weights=choices.map(b=>(b===parent?3.2:2.0)*(p.d==='N'&&cold.includes(b)?2.5:p.d==='S'&&warm.includes(b)?2.5:1)*(b==='valley'&&(p.d==='E'||p.d==='W')?1.5:1));
 let r=expRand(p.x,p.z,seed*83.3+91)*weights.reduce((a,b)=>a+b,0);
 for(let i=0;i<choices.length;i++){r-=weights[i];if(r<=0)return choices[i]}return choices.at(-1);
}
function expMixColor(a,b,t){const c=k=>Math.round(((a>>k)&255)*(1-t)+((b>>k)&255)*t);return c(16)*65536+c(8)*256+c(0)}
function expClimateAt(x,z,m){
 const i=expIndex(x,z),cache=expedition.landscape?.climate;if(cache?.has(i))return cache.get(i);
 const base=m?.biome||'highland',weights=new Map();let total=0;
 for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++){
  const k=Math.abs(x+a)<=EXP_MID&&Math.abs(z+b)<=EXP_MID?expIndex(x+a,z+b):-1,id=expedition.cells.get(k)?.biome||base,w=(4-Math.abs(a))*(4-Math.abs(b));weights.set(id,(weights.get(id)||0)+w);total+=w;
 }
 const mix=select=>{let r=0,g=0,b=0;for(const [id,w] of weights){const c=select(expBiomes[id]);r+=((c>>16)&255)*w;g+=((c>>8)&255)*w;b+=(c&255)*w}return Math.round(r/total)*65536+Math.round(g/total)*256+Math.round(b/total)};
 const share=ids=>[...weights].reduce((n,[id,w])=>n+(ids.includes(id)?w:0),0)/total,dominant=[...weights].sort((a,b)=>b[1]-a[1])[0][0];
 const q={dominant,ground:[mix(t=>t.ground[0]),mix(t=>t.ground[1])],rim:[mix(t=>t.rim[0]),mix(t=>t.rim[1])],stone:[mix(t=>t.stone[0]),mix(t=>t.stone[1])],soil:mix(t=>t.soil),height:[...weights].reduce((n,[id,w])=>n+expBiomes[id].height*w,0)/total,cold:share(['alpine','ice']),dry:share(['dryland','desert']),arid:share(['desert']),mountain:share(['mountain','alpine'])};
 cache?.set(i,q);return q;
}
function expGroundColor(x,z,m){const q=expClimateAt(x,z,m),p=expClamp(.52+.22*Math.sin(x*.43+z*.19)+.17*Math.cos(z*.41-x*.23)+.06*Math.sin(x*1.2-z*1.1),0,1);return expMixColor(q.ground[0],q.ground[1],p)}
const EXP_FORM_MS=1450;
function expRiseProgress(m,x,z,start,now){const dist=m.parentDir==='N'?m.z+m.h-1-z:m.parentDir==='S'?z-m.z:m.parentDir==='E'?x-m.x:m.x+m.w-1-x,span=Math.max(1,(expHorizontalEdge(m.parentDir)?m.h:m.w)-1),delay=dist/span*780+expRand(x,z,135)*110;return expClamp((now-start-delay)/520,0,1)}
function expForming(){return !!expedition.forming&&performance.now()-expedition.forming.start<EXP_FORM_MS}
function expBeaconChain(m,modules=expedition.modules){const chain=[],seen=new Set();for(let p=m;p&&p.id!=='core'&&!seen.has(p.id);p=modules.find(q=>q.id===p.parentId)){seen.add(p.id);if(Number.isInteger(p.beacon))chain.push({i:p.beacon,id:p.id})}return chain}

function expAdjacent(i){const [x,z]=expXY(i);return expDirs.map(d=>{const [dx,dz]=expDelta[d];return Math.abs(x+dx)<=EXP_MID&&Math.abs(z+dz)<=EXP_MID?expIndex(x+dx,z+dz):-1})}
// Short concave notches are landscaped, never annexed as free playable land.
function expScenicFill(owned){
 const scenic=new Set(),visualOwned=new Set(owned);if(owned.size<=EXP_HOME_SIZE**2)return {scenic,visualOwned};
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
// Small, geographically coherent pockets of natural terrain. The budget applies
// to ordinary land only; coastline, rivers, landmarks and map-specific ruins
// have separate footprints. Never put a patch on a connection or a goal.
const expNaturalKinds={
 highland:['forest','forest','boulder'],valley:['forest','forest','pond'],
 dryland:['scrub','boulder','scrub'],desert:['boulder','palms','boulder'],
 mountain:['crag','forest','crag'],alpine:['snowforest','snowcrag','snowforest'],
 ice:['ice','frozenpond','ice']
};
const expNaturalNames={forest:'Forest',boulder:'Rock formation',pond:'Pond',scrub:'Dry woodland',palms:'Palm grove',crag:'Mountain rocks',snowforest:'Snow-covered forest',snowcrag:'Snow-covered rocks',ice:'Ice formation',frozenpond:'Frozen pond'};
function expNaturalTerrain(m,owned,reserved,blocked,spawns,beacon){
 const natural=new Map(),eligible=[...owned].filter(i=>!reserved.has(i)&&!blocked.has(i)),count=eligible.length;
 const ratio=.03+.04*expRand(m.x,m.z,188),target=Math.max(0,Math.min(Math.floor(count*.07),Math.max(Math.ceil(count*.03),Math.round(count*ratio))));
 const close=(i,j,d=1)=>{const [x,z]=expXY(i),[a,b]=expXY(j);return Math.abs(x-a)<=d&&Math.abs(z-b)<=d};
 const choices=eligible.filter(i=>{const [x,z]=expXY(i);return Math.min(x-m.x,m.x+m.w-1-x,z-m.z,m.z+m.h-1-z)>=2&&spawns.every(s=>!close(i,s.i))&&(!Number.isInteger(beacon)||!close(i,beacon))&&(m.id!=='core'||Math.max(Math.abs(x),Math.abs(z))>=3)});
 const possible=new Set(choices),first=eligible[0];
 // Local reachability must not deteriorate: all previously connected open tiles
 // (including future borders) must remain connected after each obstacle.
 function reachable(){const start=owned.has(first)&&!blocked.has(first)?first:[...owned].find(i=>!blocked.has(i));if(start===undefined)return new Set();const q=[start],seen=new Set(q);for(let k=0;k<q.length;k++)for(const n of expAdjacent(q[k]))if(owned.has(n)&&!blocked.has(n)&&!seen.has(n)){seen.add(n);q.push(n)}return seen}
 let open=reachable(),patch=0;const kinds=expNaturalKinds[m.biome||'highland']||expNaturalKinds.highland,chokes=[];
 // A natural pair of obstacle arms frames a clear 2–4 tile passage. These
 // formations share the original natural terrain budget and never close an existing route.
 if(m.id!=='core'){
  const desired=m.w>=25?2:m.w>=21&&expRand(m.x,m.z,301)>.45?2:1;
  const primary=m.parentDir==='N'||m.parentDir==='S',biome=m.biome||'highland',kind=({highland:'forest',valley:'forest',dryland:'boulder',desert:'boulder',mountain:'crag',alpine:'snowcrag',ice:'ice'})[biome]||'boulder';
  for(let attempt=0;attempt<desired;attempt++){
   const budget=Math.floor((target-natural.size)/(desired-attempt));if(budget<4)break;
   let accepted=false;
   for(const horizontal of [primary,!primary]){
    if(accepted)break;
    const length=horizontal?m.w:m.h,depth=horizontal?m.h:m.w,cross0=horizontal?m.x:m.z,row0=horizontal?m.z:m.x;
    const preferred=row0+Math.round((depth-1)*(attempt===0?.32:.66)),rows=Array.from({length:depth-4},(_,j)=>row0+j+2).sort((a,b)=>Math.abs(a-preferred)-Math.abs(b-preferred));
    for(const row of rows){
     if(accepted)break;
     if(chokes.some(c=>c.horizontal===horizontal&&Math.abs(c.row-row)<4))continue;
     for(const shift of [0,-1,1,-2,2,-3,3]){
      if(accepted)break;
      const gapWidth=2+Math.floor(expRand(row,cross0,304+attempt)*3),gapStart=cross0+Math.floor((length-gapWidth)/2)+shift;
      const at=(along,across)=>horizontal?expIndex(across,along):expIndex(along,across);
      for(let arm=Math.min(5,Math.floor(budget/2),2+Math.floor(expRand(row,cross0,308+attempt)*4));arm>=2;arm--){
       const left=Array.from({length:arm},(_,i)=>at(row,gapStart-1-i)),right=Array.from({length:arm},(_,i)=>at(row,gapStart+gapWidth+i)),tiles=[...left,...right];
       const gap=Array.from({length:gapWidth},(_,i)=>at(row,gapStart+i)),approach=[...gap,...gap.flatMap(i=>{const [x,z]=expXY(i);return horizontal?[expIndex(x,z-1),expIndex(x,z+1)]:[expIndex(x-1,z),expIndex(x+1,z)]})];
       if(tiles.some(i=>!possible.has(i)||!open.has(i))||approach.some(i=>!owned.has(i)||blocked.has(i)))continue;
       for(const i of tiles)blocked.add(i);const next=reachable(),cut=new Set(tiles);
       if([...open].some(i=>!cut.has(i)&&!next.has(i))){for(const i of tiles)blocked.delete(i);continue}
       open=next;for(const i of tiles){possible.delete(i);reserved.add(i);natural.set(i,{kind,patch,choke:true})}
       for(const i of approach)possible.delete(i);
       chokes.push({horizontal,row,gap,tiles,approach:[...new Set(approach)]});patch++;accepted=true;break;
      }
     }
    }
   }
  }
 }
 while(natural.size<target&&possible.size){
  const order=[...possible].sort((a,b)=>{const [x,z]=expXY(a),[u,v]=expXY(b);return expRand(x,z,199+patch)-expRand(u,v,199+patch)});
  const seed=order[0],[sx,sz]=expXY(seed),kind=kinds[Math.floor(expRand(sx,sz,210)*kinds.length)],size=Math.min(target-natural.size,3+Math.floor(expRand(sx,sz,211)*5));
  const queue=[seed],visited=new Set(queue);let added=0;
  while(queue.length&&added<size){const i=queue.shift();if(!possible.delete(i))continue;
   if(!open.has(i))continue;
   blocked.add(i);const next=reachable();
   if([...open].some(n=>n!==i&&!next.has(n))){blocked.delete(i);continue}
   open=next;reserved.add(i);natural.set(i,{kind,patch});added++;
   for(const n of expAdjacent(i))if(possible.has(n)&&!visited.has(n)){visited.add(n);queue.push(n)}
  }patch++;
 }
 return {natural,chokes,naturalBudget:count,naturalTarget:target};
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
 if(core)for(let z=-1;z<=1;z++)for(let x=-1;x<=1;x++)reserve(x,z);
 let landmarkAt=null;
 if(m.landmark){
  const tx=cx-Math.floor(m.w/4),tz=cz-Math.floor(m.h/4),candidates=[];
  for(let z=m.z+2;z<m.z+m.h-2;z++)for(let x=m.x+2;x<m.x+m.w-2;x++){
   const foot=[];for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)foot.push(expIndex(x+a,z+b));
   if(foot.some(i=>!owned.has(i)||reserved.has(i)||blocked.has(i)||spawns.some(s=>s.i===i)))continue;
   candidates.push({x,z,foot,score:Math.abs(x-tx)+Math.abs(z-tz)+expRand(x,z,96)*.3});
  }
  const site=candidates.sort((a,b)=>a.score-b.score)[0];
  if(site){landmarkAt=[site.x,site.z];for(const i of site.foot){reserved.add(i);blocked.add(i)}
   if(m.landmark.id==='altar'){const i=[...owned].filter(i=>!blocked.has(i)&&!reserved.has(i)&&spawns.every(s=>s.i!==i)).sort((a,b)=>{const [x,z]=expXY(a),[u,v]=expXY(b);return Math.abs(x-(cx+Math.floor(m.w/4)))+Math.abs(z-(cz-Math.floor(m.h/4)))-Math.abs(u-(cx+Math.floor(m.w/4)))-Math.abs(v-(cz-Math.floor(m.h/4)))}).find(i=>{const [x,z]=expXY(i);return Math.min(x-m.x,m.x+m.w-1-x,z-m.z,m.z+m.h-1-z)>=2});if(Number.isInteger(i))spawns.push({i,d:'N',altar:true})}
  }else m={...m,landmark:null};
 }

 for(let z=m.z;z<m.z+m.h;z++)for(let x=m.x;x<m.x+m.w;x++){const i=expIndex(x,z);if(reserved.has(i)||blocked.has(i)||Math.min(x-m.x,m.x+m.w-1-x,z-m.z,m.z+m.h-1-z)<2)continue;const cross=Math.abs(x-cx)<=1||Math.abs(z-cz)<=1;if((lab||royal)&&!cross&&Math.abs(x-cx)>2&&Math.abs(z-cz)>2&&Math.abs(x-cx)===Math.floor(m.w/4)&&expRand(x,z,7)>.25){reserve(x,z,true);ruins.add(i)}}
 // A second independent roll; reserve its own footprint without consuming the resource discovery.
 let runicAt=null;
 if(m.runic){
  const candidates=[];
  for(let z=m.z+2;z<m.z+m.h-2;z++)for(let x=m.x+2;x<m.x+m.w-2;x++){
   const foot=[];for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)foot.push(expIndex(x+a,z+b));
   if(foot.some(i=>!owned.has(i)||reserved.has(i)||blocked.has(i)||spawns.some(s=>s.i===i)))continue;
   candidates.push({x,z,foot,score:Math.abs(x-(cx+Math.floor(m.w/4)))+Math.abs(z-(cz+Math.floor(m.h/4)))+expRand(x,z,98)*.3});
  }
  const site=candidates.sort((a,b)=>a.score-b.score)[0];
  if(site){runicAt=[site.x,site.z];for(const i of site.foot){reserved.add(i);blocked.add(i)}}else m={...m,runic:null};
 }
 // Each acquired territory has its own protected, walk-through rally beacon.
 let beacon=null;
 if(!core){
  const choices=[...owned].filter(i=>!reserved.has(i)&&!water.has(i)&&!blocked.has(i)&&spawns.every(s=>{const [x,z]=expXY(i),[a,b]=expXY(s.i);return Math.abs(x-a)>1||Math.abs(z-b)>1})&&(()=>{const [x,z]=expXY(i);return Math.min(x-m.x,m.x+m.w-1-x,z-m.z,m.z+m.h-1-z)>=2})());
  const score=i=>{const [x,z]=expXY(i);return Math.abs(x-cx)+Math.abs(z-cz)+expRand(x,z,82)*.5};
  beacon=choices.sort((a,b)=>score(a)-score(b))[0]??null;if(beacon!==null)reserved.add(beacon);
 }
 // The local entry anchors are preferences; combined-island layout moves caves off internal borders.
 const naturalData=expNaturalTerrain(m,owned,reserved,blocked,spawns,beacon);
 return {...m,biome:m.biome||'highland',owned,reserved,blocked,water,bridges,ruins,spawns,riverAxis,bridgeCenters,landmarkAt,runicAt,beacon,...naturalData};
}
function expCore(){return expCreateModule({id:'core',type:{id:'frontier',name:'Home Keep',n:1},x:-(EXP_HOME_SIZE-1)/2,z:-(EXP_HOME_SIZE-1)/2,w:EXP_HOME_SIZE,h:EXP_HOME_SIZE,rotation:0,landmark:null,used:new Set()})}
const expedition={forming:null,modules:[expCore()],links:new Set(),cells:new Map(),owned:new Set(),offer:null,pending:null,selected:null,slot:-1,purchases:0,revision:0,sandbox:false};
function expLayout(occupied=null){
 const owned=new Set(),blocked=new Set(),reserved=new Set(),water=new Set(),bridges=new Set(),ruins=new Set(),natural=new Map(),cells=new Map(),beacons=new Map(),lanes=[],rim=new Map(),caveTiles=new Set(),spawns=[],protectedPassages=new Set(),keep=expIndex(0,0),colors=['#edb765','#8ed5f4','#ec9b92','#a7d89e','#b99ae9'];
 for(const m of expedition.modules){if(Number.isInteger(m.beacon))beacons.set(m.beacon,m);for(const i of m.owned){owned.add(i);cells.set(i,m)}for(const i of m.blocked)blocked.add(i);for(const i of m.reserved)reserved.add(i);for(const i of m.water)water.add(i);for(const i of m.bridges)bridges.add(i);for(const i of m.ruins)ruins.add(i);for(const [i,n] of m.natural||[])natural.set(i,n);for(const choke of m.chokes||[])for(const i of choke.approach)protectedPassages.add(i)}
 const seamTiles=expRebuildConnections();
 const {scenic,visualOwned}=expScenicFill(owned),actualOuter=new Set([...owned].filter(i=>expAdjacent(i).some(n=>!owned.has(n)))),outer=new Set([...owned].filter(i=>expAdjacent(i).some(n=>!visualOwned.has(n))));
 const visualOuter=new Set([...visualOwned].filter(i=>expAdjacent(i).some(n=>!visualOwned.has(n))));
 const near=new Set([...visualOuter].flatMap(i=>expAdjacent(i)).filter(i=>owned.has(i)&&!outer.has(i))),caveRim=new Map();
 // Choose caves on the current external rim, never in an already-built seam.
 const candidates=[],taken=new Set(),gatePreferences=new Set();
 // Keep cave models away from edge midpoints where possible, without reserving the grass.
 for(const m of expedition.modules)for(const d of expDirs)for(const i of expGates(m,d)){gatePreferences.add(i);const [x,z]=expXY(i),[dx,dz]=expDelta[d];gatePreferences.add(expIndex(x-dx,z-dz))}
 function footprint(i){const [x,z]=expXY(i),arr=[];for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)arr.push(Math.abs(x+a)<=EXP_MID&&Math.abs(z+b)<=EXP_MID?expIndex(x+a,z+b):-1);return arr}
 for(const edge of actualOuter){const [x,z]=expXY(edge);for(const d of expDirs){const [dx,dz]=expDelta[d];if(owned.has(expAdjacent(edge)[expDirs.indexOf(d)]))continue;const i=expIndex(x-dx,z-dz),foot=footprint(i);if(!owned.has(i)||foot.some(n=>!owned.has(n)||water.has(n)||blocked.has(n)||gatePreferences.has(n)||protectedPassages.has(n)||seamTiles.has(n)||beacons.has(n)||occupied?.[n]||n===keep))continue;candidates.push({i,d,foot,m:cells.get(i),exposed:!visualOwned.has(expAdjacent(edge)[expDirs.indexOf(d)])})}}
 for(const m of expedition.modules)for(const [j,s] of m.spawns.entries()){
  const [sx,sz]=expXY(s.i),rank=c=>{const [x,z]=expXY(c.i);return (c.exposed?0:80)+(c.m===m?0:30)+(c.d===s.d?0:7)+Math.abs(x-sx)+Math.abs(z-sz)};
  let c;
  if(s.altar&&!water.has(s.i)&&!blocked.has(s.i)&&!beacons.has(s.i)&&!occupied?.[s.i])c={...s,foot:footprint(s.i).filter(i=>owned.has(i)&&!water.has(i)&&!blocked.has(i)&&!beacons.has(i)&&!occupied?.[i]),m};
  else c=candidates.filter(q=>q.foot.every(n=>!taken.has(n))).sort((a,b)=>rank(a)-rank(b))[0];
  if(!c){const safe=[...m.owned].find(i=>!blocked.has(i)&&!reserved.has(i)&&!taken.has(i)&&!protectedPassages.has(i)&&!occupied?.[i]);if(safe===undefined)continue;c={i:safe,d:s.d,foot:[safe],m}}
  for(const n of c.foot){reserved.add(n);taken.add(n);caveTiles.add(n)}
  const entry=c.i,d=c.d,embedded=candidates.includes(c)&&!s.altar;
  // Reserve and block the back of the entrance hill, leaving the centre and inward mouth free.
  if(embedded){const [x,z]=expXY(entry),[dx,dz]=expDelta[d];for(let a=-1;a<=1;a++){const n=expIndex(x+dx+a*dz,z+dz+a*dx);if(c.foot.includes(n)&&!occupied?.[n]){caveRim.set(n,a===0?4:3);blocked.add(n);reserved.add(n)}}}
  spawns.push({i:entry,d,owner:m.id,module:c.m.id,altar:!!s.altar,embedded});
  lanes.push({...mapLane(entry,keep,colors[lanes.length%colors.length],m.type.name+' '+expNames[d]+' entrance','Home Keep',m.id+' '+j,'KEEP',d,{N:Math.PI,E:Math.PI/2,S:0,W:-Math.PI/2}[d]),moduleId:m.id,beacon:m.beacon,beacons:expBeaconChain(m).map(q=>q.i),beaconIds:expBeaconChain(m).map(q=>q.id),expAltar:!!s.altar});
 }
 for(const i of owned){if(reserved.has(i)||blocked.has(i)||seamTiles.has(i)||protectedPassages.has(i)||occupied?.[i])continue;const [x,z]=expXY(i),r=expRand(x,z,3),ridge=.5+.33*Math.sin(x*.42+z*.31)+.19*Math.cos(z*.57-x*.18);let levels=0;if(outer.has(i))levels=1+Math.floor(expClamp(ridge,0,1)*3.1);else if(near.has(i)&&ridge>.71&&r>.42)levels=1;if(levels){rim.set(i,levels);blocked.add(i);reserved.add(i)}}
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
 expedition.owned=owned;expedition.cells=cells;expedition.landscape={seamTiles,rim,outer,actualOuter,near,scenic,visualOwned,visualOuter,caveRim,caveTiles,spawns,water,bridges,ruins,natural,blocked,reserved,buildable,beacons,climate:new Map()};
 return {name:'Aventara',size:EXP_ATLAS,central:true,objective:'Home Keep',shortObjective:'KEEP',objectiveTile:keep,lanes,reserved,blocked,buildable,water,bridges,voidTiles,ruins,natural,beacons,hint:'Defend the manor. Blessings every 5 waves; territory shop opens after wave 30.',description:'Expanding island · '+owned.size+' tiles',routeHeading:'Entrances'};
}
registerMap('expedition',EXP_ATLAS,expLayout);
// Every shared edge is genuine connected land, not a hidden module barrier.
function expNeighbors(i){return expedition.owned.has(i)?expAdjacent(i).filter(n=>expedition.owned.has(n)):[]}
// Assign climate and the upstream beacon link when the chosen edge is committed.
function expLinkModule(p,offer){
 const q=p&&expPlacements(p.w,p.h).find(q=>q.id===p.id&&q.x===p.x&&q.z===p.z);if(!q)throw new Error('Territory needs a complete matching edge and compatible climate.');
 const biome=q.biomes.includes(offer.biome)?offer.biome:expChooseBiome(q,offer.biomeSeed||0);
 const landmark=expDiscovery(offer,biome),runic=expRunicDiscovery(offer.runicRoll);
 const m=expCreateModule({...offer,biome,landmark,runic,parentId:q.m.id,parentDir:q.d,id:'M'+expedition.modules.length,x:q.x,z:q.z,w:q.w,h:q.h,used:new Set([expOpp[q.d]])});
 expedition.modules.push(m);expRebuildConnections();return m;
}
