// Expedition route chains: entrance -> own beacon -> upstream beacons -> Home Keep.
const expDirectRoute=findRoute;
function expLaneBeacons(lane){return Array.isArray(lane?.beacons)?lane.beacons:Number.isInteger(lane?.beacon)?[lane.beacon]:[]}
function expBeaconSegment(entry,exit,avoid,preferAvoid=[]){
 if(entry===avoid||exit===avoid||!routePassable(entry,exit,entry)||!routePassable(exit,exit,entry))return null;
 const run=extra=>{
  const forbidden=new Set(extra);forbidden.delete(entry);forbidden.delete(exit);
  const prev=new Int32Array(C*R).fill(-1),q=new Int32Array(C*R);let read=0,write=0;prev[entry]=entry;q[write++]=entry;
  while(read<write){const i=q[read++];if(i===exit){const a=[i];while(a.at(-1)!==entry)a.push(prev[a.at(-1)]);return a.reverse()}
   for(const n of neighbors(i)){if(n===avoid||forbidden.has(n)||prev[n]!==-1||!routePassable(n,exit,entry))continue;prev[n]=i;q[write++]=n}}
  return null;
 };
 return run(preferAvoid)||(preferAvoid.length?run([]):null);
}
function expRouteChain(entry,exit,beacons){
 const path=[entry],marks=[];let at=entry;
 for(let i=0;i<beacons.length;i++){const b=beacons[i],leg=expBeaconSegment(at,b,exit,beacons.slice(i+1));if(!leg)return null;path.push(...leg.slice(1));marks.push(path.length-1);at=b}
 const last=expDirectRoute({entry:at,exit});if(!last)return null;path.push(...last.slice(1));path.expMarks=marks;return path;
}
findRoute=function(lane){const chain=expLaneBeacons(lane);return chain.length?expRouteChain(lane.entry,lane.exit,chain):expDirectRoute(lane)};
function expRouteMarks(path,lane){if(path.expMarks)return path.expMarks;const marks=[];let j=0;for(const p of expLaneBeacons(lane)){const i=path.indexOf(p,j);marks.push(i<0?Infinity:i);if(i>=0)j=i+1}return marks}
function expStage(e,route,lane){
 const marks=expRouteMarks(route,lane);let stage=e.expBeaconStage||0;
 while(stage<marks.length&&e.progress>=marks[stage])stage++;
 return stage;
}
planLiveRoutes=function(tile){
 lastRouteFailure='';
 const next=lanes.map(findRoute),blocked=lanes.filter((l,i)=>!next[i]);
 if(blocked.length){lastRouteFailure='This would cut the beacon chain from '+(blocked[0].spawn||'an entrance')+' to Home Keep.';return null}
 const changes=[];
 if(active)for(const e of enemies){
  if(e.flying||e.hp<=0||e.leaked)continue;
  const old=e.path||routes[e.lane],lane=lanes[e.lane];
  if(!old||old.length<2){lastRouteFailure='An active enemy route is unavailable. Try again shortly.';return null}
  const j=Math.min(old.length-2,Math.max(0,Math.floor(e.progress))),a=old[j],b=old[j+1],fraction=Math.max(0,Math.min(1,e.progress-j));
  if(tile===a||tile===b){lastRouteFailure='Wait for the enemy to leave this tile before building.';return null}
  const stage=expStage(e,old,lane),chain=expLaneBeacons(lane),tail=expRouteChain(b,lane.exit,chain.slice(stage));
  if(!tail){lastRouteFailure='Blocked: an enemy already on the battlefield would be trapped.';return null}
  const path=old.slice(0,j+1).concat(tail);path.expMarks=[...expRouteMarks(old,lane).slice(0,stage),...tail.expMarks.map(n=>j+1+n)];
  changes.push({e,path,progress:j+fraction,stage});
 }
 return {next,changes};
};
const expApplyRoutes=applyLiveRoutes;applyLiveRoutes=function(plan){expApplyRoutes(plan);for(const c of plan.changes)c.e.expBeaconStage=c.stage??c.e.expBeaconStage??0};
const expDirectLength=enemyPathLength,expDirectPosition=enemyPosition,expAirCache=new WeakMap();
function expAirLegs(lane){
 if(expAirCache.has(lane))return expAirCache.get(lane);
 const points=[lane.entry,...expLaneBeacons(lane),lane.exit].map(center),lengths=[],ends=[];let total=0;
 for(let i=0;i<points.length-1;i++){const a=points[i],b=points[i+1],length=Math.hypot(b[0]-a[0],b[1]-a[1])/S;lengths.push(length);total+=length;ends.push(total)}
 const result={points,lengths,ends,total,a:points[0],b:points[1],c:points.at(-1),first:lengths[0],second:lengths[1]};expAirCache.set(lane,result);return result;
}
enemyPathLength=function(e){const lane=lanes[e.lane];return e.flying&&expLaneBeacons(lane).length?expAirLegs(lane).total:expDirectLength(e)};
enemyPosition=function(e){
 const lane=lanes[e.lane],chain=expLaneBeacons(lane);if(!chain.length)return expDirectPosition(e);
 if(e.flying){
  const {points,lengths,ends}=expAirLegs(lane);let leg=0;while(leg<lengths.length-1&&e.progress>=ends[leg])leg++;
  const p=points[leg],q=points[leg+1],f=Math.max(0,Math.min(1,(e.progress-(leg?ends[leg-1]:0))/Math.max(.001,lengths[leg])));
  e.x=p[0]+(q[0]-p[0])*f;e.y=p[1]+(q[1]-p[1])*f;e.heading=Math.atan2(q[1]-p[1],q[0]-p[0]);e.expBeaconStage=Math.max(e.expBeaconStage||0,leg);
 }else{expDirectPosition(e);e.expBeaconStage=expStage(e,e.path||routes[e.lane],lane)}
 e.expBeaconReached=e.expBeaconStage>0;
};
