// Verify the medium home and varied square expansions with the shipped terrain and beacon route engine.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const header="const location={search:'?map=expedition'},localStorage={getItem:()=>null};let C=121,R=121,mapId='expedition',grid=Array(C*R).fill(null),lanes=[],endpoints=new Set(),mapLayouts={};const S=48,defs={wall:{}};function enemyPathLength(){}function enemyPosition(){}";
const checks=new Function(header+read('maps/registry.js')+'\n'+read('expedition/expedition-map-runes.js')+'\n'+read('js/pathfinding.js')+'\n'+read('expedition/expedition-beacons.js')+`
neighbors=expNeighbors;
routePassable=i=>i>=0&&i<C*R&&expedition.owned.has(i)&&!mapLayouts[mapId].blocked.has(i)&&(!grid[i]||!!defs[grid[i].type]?.trap);
function refresh(){const layout=expLayout();mapLayouts[mapId]=layout;lanes=layout.lanes;endpoints=layout.reserved;return findRoutes()}
let count=0,errors=[];
for(const type of expTypes)for(const d of expDirs)for(const size of [17,21,25]){
 expedition.modules=[expCore()];expedition.links.clear();
 const home=expedition.modules[0];
 if(home.w!==21||home.h!==21||home.owned.size!==441||home.reserved.has(expIndex(2,0))||!home.reserved.has(expIndex(1,1))||!refresh())errors.push('Home grid or route');
 const choices=expCompatibleSizes();if(choices.length!==3||!choices.every(o=>o.w===o.h&&[17,21,25].includes(o.w)))errors.push('Expansion sizes');
 const p=expPlacements(size,size).find(q=>q.m.id==='core'&&q.d===d);if(!p){errors.push('No '+d+' placement');continue}
 const m=expLinkModule(p,{type,w:size,h:size,rotation:0,biome:'highland',biomeSeed:.2,discoveryRoll:1,runicRoll:1});
 const contact=expSharedEdges(home,m);
 if(m.w!==size||m.h!==size||m.owned.size!==size*size||contact.length!==Math.min(21,size)||expedition.links.size!==Math.min(21,size))errors.push(type.id+' '+d+' seam');
 const route=refresh();
 if(!m.chokes.length||m.chokes.length>2||m.chokes.some(c=>c.gap.length<2||c.gap.length>4||c.gap.some(i=>m.blocked.has(i)||mapLayouts[mapId].blocked.has(i))||c.tiles.some(i=>!m.blocked.has(i)||!m.natural.has(i)))||m.natural.size>Math.floor(m.naturalBudget*.07))errors.push(type.id+' '+d+' '+size+' choke '+m.chokes.length);
 if(expedition.owned.size!==441+size*size||!route||route.length!==lanes.length||route.some((r,i)=>!lanes[i].beacons.every(b=>r.includes(b))))errors.push(type.id+' '+d+' route');
 count++;
}
for(const first of [17,21,25])for(const second of [17,21,25]){
 expedition.modules=[expCore()];expedition.links.clear();
 const a=expLinkModule(expPlacements(first,first).find(q=>q.d==='N'),{type:expTypes[0],w:first,h:first,rotation:0,biomeSeed:0,discoveryRoll:1,runicRoll:1});
 const spot=expPlacements(second,second).find(q=>q.m.id===a.id&&q.d==='N');if(!spot){errors.push('Mixed size placement '+first+' '+second);continue}
 const b=expLinkModule(spot,{type:expTypes[1],w:second,h:second,rotation:0,biomeSeed:0,discoveryRoll:1,runicRoll:1});
 if(expSharedEdges(a,b).length!==Math.min(first,second)||!refresh()||expedition.owned.size!==441+first*first+second*second)errors.push('Mixed size routes '+first+' '+second);
 count++;
}
return {count,errors};`)();
assert.deepEqual(checks.errors,[]);
console.log(JSON.stringify({home:'21×21',expansion:'17×17 / 21×21 / 25×25',configurations:checks.count},null,2));
