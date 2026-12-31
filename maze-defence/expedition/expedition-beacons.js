// Expedition-only two-leg paths, preserving the original battle simulation.
const expDirectRoute=findRoute;
function expBeaconSegment(entry,exit,avoid){
 if(entry===avoid||exit===avoid||!routePassable(entry,exit,entry)||!routePassable(exit,exit,entry))return null;
 const prev=new Int32Array(C*R).fill(-1),q=new Int32Array(C*R);let read=0,write=0;prev[entry]=entry;q[write++]=entry;
 while(read<write){const i=q[read++];if(i===exit){const a=[i];while(a.at(-1)!==entry)a.push(prev[a.at(-1)]);return a.reverse()}
 for(const n of neighbors(i)){if(n===avoid||prev[n]!==-1||!routePassable(n,exit,entry))continue;prev[n]=i;q[write++]=n}}
 return null;
}
findRoute=function(lane){
 if(!Number.isInteger(lane?.beacon))return expDirectRoute(lane);
 const a=expBeaconSegment(lane.entry,lane.beacon,lane.exit),b=expDirectRoute({entry:lane.beacon,exit:lane.exit});
 return a&&b?a.concat(b.slice(1)):null;
};
planLiveRoutes=function(tile){
 lastRouteFailure='';
 const next=lanes.map(findRoute),blocked=lanes.filter((l,i)=>!next[i]);
 if(blocked.length){lastRouteFailure='Blocked: leave a route from each entrance through its beacon to Home Keep.';return null}
 if(!expeditionPortsReachable()){lastRouteFailure='Keep all expansion connectors linked to Home Keep.';return null}
 const changes=[];
 if(active)for(const e of enemies){
  if(e.flying||e.hp<=0||e.leaked)continue;
  const old=e.path||routes[e.lane],lane=lanes[e.lane];
  if(!old||old.length<2){lastRouteFailure='An active enemy route is unavailable. Try again shortly.';return null}
  const j=Math.min(old.length-2,Math.max(0,Math.floor(e.progress))),a=old[j],b=old[j+1],fraction=Math.max(0,Math.min(1,e.progress-j));
  if(tile===a||tile===b){lastRouteFailure='Wait for the enemy to leave this tile before building.';return null}
  const mark=old.indexOf(lane.beacon),reached=e.expBeaconReached||(mark>=0&&e.progress>=mark);
  const tail=findRoute({entry:b,exit:lane.exit,beacon:reached?null:lane.beacon});
  if(!tail){lastRouteFailure='Blocked: an enemy already on the battlefield would be trapped.';return null}
  changes.push({e,path:old.slice(0,j+1).concat(tail.slice(b===a?1:0)),progress:j+fraction});
 }
 return {next,changes};
};
const expDirectLength=enemyPathLength,expDirectPosition=enemyPosition;
function expAirLegs(lane){
 const a=center(lane.entry),b=center(lane.beacon),c=center(lane.exit);
 const first=Math.hypot(b[0]-a[0],b[1]-a[1])/S,second=Math.hypot(c[0]-b[0],c[1]-b[1])/S;
 return {a,b,c,first,second};
}
enemyPathLength=function(e){
 const lane=lanes[e.lane];if(e.flying&&Number.isInteger(lane?.beacon)){const leg=expAirLegs(lane);return leg.first+leg.second}
 return expDirectLength(e);
};
enemyPosition=function(e){
 const lane=lanes[e.lane];if(!Number.isInteger(lane?.beacon))return expDirectPosition(e);
 if(e.flying){
  const {a,b,c,first,second}=expAirLegs(lane),passed=e.progress>=first,p=passed?b:a,q=passed?c:b;
  const f=Math.max(0,Math.min(1,(e.progress-(passed?first:0))/Math.max(.001,passed?second:first)));
  e.x=p[0]+(q[0]-p[0])*f;e.y=p[1]+(q[1]-p[1])*f;e.heading=Math.atan2(q[1]-p[1],q[0]-p[0]);if(passed)e.expBeaconReached=true;return;
 }
 expDirectPosition(e);
 const mark=(e.path||routes[e.lane]).indexOf(lane.beacon);if(mark>=0&&e.progress>=mark)e.expBeaconReached=true;
};
