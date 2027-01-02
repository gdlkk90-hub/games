/* Fortress V6 shared simulation core.
 * The 17x17 prototype and the live, variable-size maps use this same grid,
 * clock and spawn implementation. Realm policies stay in their callers.
 * Loaded here because every battle entry point already loads pathfinding.js.
 */
const AetherisFortressEngine=globalThis.AetherisFortressEngine=Object.freeze({
 version:6,
 shortestRoute(count,entry,exit,adjacent,passable){
  if(!Number.isInteger(count)||count<1||!Number.isInteger(entry)||!Number.isInteger(exit)||entry<0||exit<0||entry>=count||exit>=count||!passable(entry)||!passable(exit))return null;
  const prev=new Int32Array(count).fill(-1),queue=new Int32Array(count);let read=0,write=0;
  prev[entry]=entry;queue[write++]=entry;
  while(read<write){
   const at=queue[read++];
   if(at===exit){const result=[at];while(result.at(-1)!==entry)result.push(prev[result.at(-1)]);return result.reverse()}
   for(const next of adjacent(at)){if(next<0||next>=count||prev[next]!==-1||!passable(next))continue;prev[next]=at;queue[write++]=next}
  }
  return null;
 },
 // Stage a single tile, validate every route, and restore on rejection or error.
 editTile(board,index,next,validate){
  const isMap=board instanceof Map,had=isMap&&board.has(index),before=isMap?board.get(index):board[index];
  const restore=()=>{if(isMap){if(had)board.set(index,before);else board.delete(index)}else board[index]=before};
  if(isMap){if(next==null)board.delete(index);else board.set(index,next)}else board[index]=next;
  try{const plan=validate();if(!plan){restore();return null}return plan}catch(error){restore();throw error}
 },
 sampleRoute(route,progress,positionOf){
  if(!route?.length)return null;
  if(route.length===1){const [x,y]=positionOf(route[0]);return {x,y,heading:0}}
  const p=Math.max(0,Math.min(route.length-1,Number.isFinite(progress)?progress:0));
  const j=Math.min(route.length-2,Math.floor(p)),f=p-j,a=positionOf(route[j]),b=positionOf(route[j+1]);
  return {x:a[0]+(b[0]-a[0])*f,y:a[1]+(b[1]-a[1])*f,heading:Math.atan2(b[1]-a[1],b[0]-a[0])};
 },
 // Fixed 60 Hz simulation, independent of rendering and device speed.
 // Limit wall-clock catch-up to V6's original 50 ms per rendered frame.
 createClock(){
  const tick=1/60;let remainder=0;
  return Object.freeze({
   reset(){remainder=0},
   advance(elapsed,speed,step){
    const dt=Math.max(0,Math.min(.05,Number.isFinite(elapsed)?elapsed:0)),rate=Math.max(1,Math.min(5,Math.floor(Number(speed)||1)));
    remainder+=dt*rate;
    let count=0;
    while(remainder+1e-9>=tick&&count<15){remainder=Math.max(0,remainder-tick);step(tick);count++}
    return count;
   }
  });
 },
 // Preserve fractional spawn time and never burst accumulated time after a cap.
 drainQueue(index,total,clock,dt,canSpawn,spawn){
  let remaining=(Number.isFinite(clock)?clock:0)-dt;
  while(index<total&&remaining<=0&&canSpawn()){
   const interval=spawn(index++);remaining+=Math.max(.001,Number.isFinite(interval)?interval:.42)
  }
  if(index>=total||!canSpawn())remaining=Math.max(0,remaining);
  return {index,clock:remaining};
 },
 cooldownReady(t,dt){t.cool=Math.max(-dt,(Number.isFinite(t.cool)?t.cool:0)-dt);return t.cool<=0},
 reload(t,interval){t.cool=Math.max(0,interval+Math.min(0,t.cool||0))}
});
const fortressLiveClock=AetherisFortressEngine.createClock();
// Grid navigation follows the test-map restrictions.
function xy(i){return [i%C,Math.floor(i/C)]}
function center(i){const [x,y]=xy(i);return [(x+.5)*S,(y+.5)*S]}
function neighbors(i){const x=i%C,y=Math.floor(i/C),a=[];if(x+1<C)a.push(i+1);if(y+1<R)a.push(i+C);if(x>0)a.push(i-1);if(y>0)a.push(i-C);return a}
function canBuildTile(i){return Number.isInteger(i)&&i>=0&&i<C*R&&mapLayouts[mapId].buildable.has(i)&&!endpoints.has(i)}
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
function routePassable(i,goal,start){const m=mapLayouts[mapId];if(i<0||i>=C*R||m.blocked.has(i))return false;if(i!==goal&&i!==start&&endpoints.has(i)&&!m.bridges?.has(i)&&!m.stairs?.has(i)&&!m.lanes.some(l=>l.entry===i))return false;return !grid[i]||!!defs[grid[i].type]?.trap}
function findRoute(lane){if(!lane)return null;const {entry,exit}=lane;return AetherisFortressEngine.shortestRoute(C*R,entry,exit,neighbors,i=>routePassable(i,exit,entry))}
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
  if(tile===a||tile===b){lastRouteFailure='Wait for the enemy to leave this tile before building.';return null}
  const goal=lanes[e.lane].exit,tail=findRoute({entry:b,exit:goal});
  if(!tail){lastRouteFailure='Blocked: an enemy already on the battlefield would be trapped.';return null}
  changes.push({e,path:old.slice(0,j+1).concat(tail),progress:j+fraction});
 }
 return {next,changes};
}
function applyLiveRoutes(plan){routes=plan.next;for(const {e,path,progress} of plan.changes){e.path=path;e.progress=progress}}
