// Run from the repository: node map-development/divide-smoke.cjs
'use strict';
const fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,p),'utf8');
const navigation=read('play.js').split('\n').filter(line=>/^function (neighbors|pass|route)\(/.test(line)).join('\n');
const source=`const location={search:''};
${read('registry.js')}
const id='divide',C=authoredMapSize(id),layout=battlefieldLayout(id,C),grid=Array(C*C).fill(null),lanes=layout.lanes;
${navigation}
function check(ok,message){if(!ok)throw Error(message)}
check(C===81&&lanes.length===2&&layout.keeps.length===2,'Unexpected battlefield dimensions or objectives');
check(layout.ruins.size===layout.ridgeHeight.size,'Ridge art does not match obstacle footprint');
check([...layout.ruins].every(i=>layout.blocked.has(i)&&!layout.buildable.has(i)),'A ridge is buildable/passable');
const visited=new Set(),clusters=[];
for(const i of layout.ruins){if(visited.has(i))continue;const q=[i];visited.add(i);for(let j=0;j<q.length;j++)for(const n of neighbors(q[j]))if(layout.ruins.has(n)&&!visited.has(n)){visited.add(n);q.push(n)}clusters.push(q.length)}
check(clusters.length===4,'Expected four disconnected ridges');
const original=lanes.map(l=>route(l));check(original.every(Boolean),'A keep is unreachable');
for(let j=0;j<lanes.length;j++){const cell=original[j].find((i,k)=>k>12&&k<original[j].length-12&&layout.buildable.has(i));grid[cell]={stat:{trap:false}};const next=lanes.map(l=>route(l));check(next.every(Boolean)&&!next[j].includes(cell),'Building did not reroute the army');grid[cell]=null}
for(const i of neighbors(lanes[0].entry))if(layout.buildable.has(i))grid[i]={stat:{trap:false}};
check(route(lanes[0])===null&&route(lanes[1])!==null,'Closing one entrance must be rejected');
return {size:C,tiles:C*C,blocked:layout.blocked.size,buildable:layout.buildable.size,percent:Math.round(layout.buildable.size/C/C*1000)/10,clusters,initialRouteSteps:original.map(r=>r.length-1),wallRerouting:'passed',closedEntrance:'rejected'};
`;
console.log(JSON.stringify(new Function(source)(),null,2));
