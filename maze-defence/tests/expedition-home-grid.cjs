// Verify the medium home and small expansions with the shipped terrain and beacon route engine.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const header="const location={search:'?map=expedition'},localStorage={getItem:()=>null};let C=121,R=121,mapId='expedition',grid=Array(C*R).fill(null),lanes=[],endpoints=new Set(),mapLayouts={};const S=48,defs={wall:{}};function enemyPathLength(){}function enemyPosition(){}";
const checks=new Function(header+read('maps/registry.js')+'\n'+read('expedition/expedition-map-runes.js')+'\n'+read('js/pathfinding.js')+'\n'+read('expedition/expedition-beacons.js')+`
neighbors=expNeighbors;
routePassable=i=>i>=0&&i<C*R&&expedition.owned.has(i)&&!mapLayouts[mapId].blocked.has(i)&&(!grid[i]||!!defs[grid[i].type]?.trap);
function refresh(){const layout=expLayout();mapLayouts[mapId]=layout;lanes=layout.lanes;endpoints=layout.reserved;return findRoutes()}
let count=0,errors=[];
for(const type of expTypes)for(const d of expDirs){
 expedition.modules=[expCore()];expedition.links.clear();
 const home=expedition.modules[0];
 if(home.w!==21||home.h!==21||home.owned.size!==441||!refresh())errors.push('Home grid or route');
 const choices=expCompatibleSizes();if(choices.length!==1||choices[0].w!==17||choices[0].h!==17)errors.push('Expansion sizes');
 const p=expPlacements(17,17).find(q=>q.m.id==='core'&&q.d===d);if(!p){errors.push('No '+d+' placement');continue}
 const m=expLinkModule(p,{type,w:17,h:17,rotation:0,biome:'highland',biomeSeed:.2,discoveryRoll:1,runicRoll:1});
 const contact=expSharedEdges(home,m);
 if(m.w!==17||m.h!==17||m.owned.size!==289||contact.length!==17||expedition.links.size!==17)errors.push(type.id+' '+d+' seam');
 const route=refresh();
 if(expedition.owned.size!==730||!route||route.length!==lanes.length||route.some((r,i)=>!lanes[i].beacons.every(b=>r.includes(b))))errors.push(type.id+' '+d+' route');
 count++;
}
return {count,errors};`)();
assert.deepEqual(checks.errors,[]);
console.log(JSON.stringify({home:'21×21',expansion:'17×17',configurations:checks.count},null,2));
