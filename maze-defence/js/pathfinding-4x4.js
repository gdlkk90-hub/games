// Grid navigation follows the test-map restrictions.
function xy(i){return [i%C,Math.floor(i/C)]}
function center(i){const [x,y]=xy(i);return [(x+.5)*S,(y+.5)*S]}
function neighbors(i){const x=i%C,y=Math.floor(i/C),a=[];if(x+1<C)a.push(i+1);if(y+1<R)a.push(i+C);if(x>0)a.push(i-1);if(y>0)a.push(i-C);return a}
function baseBuildTile(i){return Number.isInteger(i)&&i>=0&&i<C*R&&mapLayouts[mapId].buildable.has(i)&&!endpoints.has(i)}
function buildTileRestriction(i){
 if(!Number.isInteger(i)||i<0||i>=C*R)return 'Select a tile on the battlefield.';
 if(canBuildTile(i))return '';
 const m=mapLayouts[mapId];
 if(m.lanes.some(l=>l.entry===i))return 'Enemy entrance — keep this tile clear.';
 if(m.lanes.some(l=>l.exit===i))return 'Keep gate — construction is not allowed.';
 if(m.bridges?.has(i))return 'Bridge crossing — keep this route open.';
 if(m.stairs?.has(i))return 'Stairway — keep this route open.';
 if(m.ruins?.has(i))return 'Ancient ruin — permanent obstacle.';
 if(m.water?.has(i)||m.canyon?.has(i))return 'Water or canyon — cannot build here.';
 if(m.cliffs?.has(i)||m.outcrops?.has(i)||m.voidTiles?.has(i))return 'Impassable terrain — cannot build here.';
 return 'Protected objective or terrain — cannot build here.';
}
// Cave entry tiles are protected from construction, but enemies may travel across another entrance.
function routePassable(i,goal,start){const m=mapLayouts[mapId];if(i<0||i>=C*R||m.blocked.has(i))return false;if(i!==goal&&i!==start&&endpoints.has(i)&&!m.bridges?.has(i)&&!m.stairs?.has(i)&&!m.lanes.some(l=>l.entry===i))return false;const t=blockOccupant(i);return !t||!!defs[t.type]?.trap}
function findRoute(lane){if(!lane||!Number.isInteger(lane.entry)||!Number.isInteger(lane.exit))return null;const {entry,exit}=lane;if(!routePassable(entry,exit,entry)||!routePassable(exit,exit,entry))return null;const count=C*R,prev=new Int32Array(count).fill(-1),queue=new Int32Array(count);let read=0,write=0;prev[entry]=entry;queue[write++]=entry;while(read<write){const at=queue[read++];if(at===exit){const result=[at];while(result.at(-1)!==entry)result.push(prev[result.at(-1)]);return result.reverse()}for(const next of neighbors(at)){if(prev[next]!==-1||!routePassable(next,exit,entry))continue;prev[next]=at;queue[write++]=next}}return null}
function findRoutes(){const found=lanes.map(findRoute);return found.every(Boolean)?found:null}
function routeLabel(){return (routes||[]).map(r=>r.length-1).join(' / ')}

 // Preserve the current segment and fractional progress of every live ground enemy.
function liveConstructionAllowed(){return !active||advanced.liveBuild!==false&&!versus&&!(typeof challengeLocked==='function'&&challengeLocked())}
let lastRouteFailure='';
function planLiveRoutes(tile){
 lastRouteFailure='';
 const next=lanes.map(findRoute),blocked=lanes.filter((l,i)=>!next[i]);
 if(blocked.length){lastRouteFailure='Blocked: '+blocked.map(l=>l.spawn||l.shortSpawn||'enemy entrance').join(', ')+' cannot reach the keep. Leave a continuous edge-connected path; diagonal gaps do not count.';return null}
 const changes=[];
 if(active)for(const e of enemies){
  if(e.flying||e.hp<=0||e.leaked)continue;
  const old=e.path||routes[e.lane];if(!old||old.length<2){lastRouteFailure='An active enemy route is unavailable. Try again shortly.';return null}
  const j=Math.min(old.length-2,Math.max(0,Math.floor(e.progress))),a=old[j],b=old[j+1],fraction=Math.max(0,Math.min(1,e.progress-j));
  if(tile!==undefined&&(blockCells(tile).includes(a)||blockCells(tile).includes(b))){lastRouteFailure='Wait for the enemy to leave this tile before building.';return null}
  const goal=lanes[e.lane].exit,tail=findRoute({entry:b,exit:goal});
  if(!tail){lastRouteFailure='Blocked: an enemy already on the battlefield would be trapped.';return null}
  changes.push({e,path:old.slice(0,j+1).concat(tail),progress:j+fraction});
 }
 return {next,changes};
}
function applyLiveRoutes(plan){routes=plan.next;for(const {e,path,progress} of plan.changes){e.path=path;e.progress=progress}}

function blockAnchor(i){if(!Number.isInteger(i)||i<0||i>=C*R)return -1;return (Math.floor(Math.floor(i/C)/4)*4+1)*C+Math.floor((i%C)/4)*4+1}
function blockCells(i){if(i<0||i>=C*R||blockAnchor(i)!==i)return [];const x=i%C-1,y=Math.floor(i/C)-1;if(x+4>C||y+4>R)return [];return Array.from({length:16},(_,j)=>(y+Math.floor(j/4))*C+x+j%4)}
function canBuildTile(i){const cells=blockCells(i);return cells.length===16&&cells.every(baseBuildTile)}
function blockOccupant(i){const a=blockAnchor(i);return grid[i]||((a>=0&&blockCells(a).length===16)?grid[a]:null)}
function structureCenter(i){const [x,y]=center(i);return [x+S/2,y+S/2]}
