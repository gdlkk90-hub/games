function xy(i){return [i%C,Math.floor(i/C)]}function center(i){const [x,y]=xy(i);return [(x+.5)*S,(y+.5)*S]}function neighbors(i){const [x,y]=xy(i);let n=[];if(x<C-1)n.push(i+1);if(y<R-1)n.push(i+C);if(y>0)n.push(i-C);if(x>0)n.push(i-1);return n}
function findRoute(lane){const {entry,exit}=lane;let prev=Array(C*R).fill(-1),q=[entry];prev[entry]=entry;for(let j=0;j<q.length;j++){let a=q[j];if(a===exit){let p=[a];while(a!==entry){a=prev[a];p.push(a)}return p.reverse()}for(const b of neighbors(a))if(prev[b]===-1&&(!endpoints.has(b)||b===exit)&&(!grid[b]||defs[grid[b].type].trap)){prev[b]=a;q.push(b)}}return null}
function findRoutes(){const p=lanes.map(findRoute);return p.every(Boolean)?p:null}
function routeLabel(){return routes.map(r=>r.length-1).join(' / ')}
