// Shared map API. Maps register their own layout factories before js/data.js.
const mapFactories=Object.create(null);
function registerMap(id,size,factory){mapFactories[id]={size,factory}}
function mapLane(entry,exit,color,spawn,keep,shortSpawn,shortKeep,direction,rotation){return {entry,exit,color,spawn,keep,shortSpawn,shortKeep,direction,rotation}}
function centralTiles(n){const m=Math.floor(n/2);return new Set(Array.from({length:9},(_,i)=>(m-1+Math.floor(i/3))*n+m-1+i%3))}
const mapParams=new URLSearchParams(location.search);

const optionDirections=['N','E','S','W'];
function optionPercent(v){const n=Number(v);return Number.isInteger(n)&&n>=20&&n<=300&&n%20===0?n:100}
const difficultyPercent={easy:50,normal:100,hard:150,nightmare:250};
function difficultyDefaultPercent(key=mapParams.get('difficulty')){return Object.hasOwn(difficultyPercent,key)?difficultyPercent[key]:100}
function enemyOptionPercent(v,fallback=100){const n=Number(v);return v!=null&&Number.isInteger(n)&&n>=20&&n<=300&&n%10===0?n:fallback}
const gameOptions={enemyPercent:enemyOptionPercent(mapParams.get('enemies'),difficultyDefaultPercent()),resourcePercent:optionPercent(mapParams.get('resources')),randomTrials:mapParams.get('trials')!=='0'};
function resourceGold(n){return Math.floor(n*gameOptions.resourcePercent/100)}
function scaleEnemyCounts(counts,percent=gameOptions.enemyPercent,bossCheck=k=>!!species[k]?.boss){if(percent===100)return counts;const keys=Object.keys(counts).filter(k=>!bossCheck(k)),result={};let total=0,assigned=0;const fractions=keys.map(k=>{const exact=counts[k]*percent/100,whole=Math.floor(exact);total+=counts[k];assigned+=whole;result[k]=whole;return [k,exact-whole]});const goal=total?Math.max(1,Math.round(total*percent/100)):0;fractions.sort((a,b)=>b[1]-a[1]);for(let j=0;j<goal-assigned;j++)result[fractions[j%fractions.length][0]]++;for(const k of Object.keys(counts))if(bossCheck(k))result[k]=counts[k];return Object.fromEntries(Object.entries(result).filter(([,v])=>v>0))}

function chooseKeepDirection(value,rng=Math.random){return optionDirections.includes(value)?value:optionDirections[Math.min(3,Math.floor(rng()*4))]}
function keepPreference(){return mapParams.get('random')==='0'?(optionDirections.includes(mapParams.get('base'))?mapParams.get('base'):'N'):'random'}
function battleDirection(fallback){const d=mapParams.get('base');return optionDirections.includes(d)?d:mapParams.get('random')==='0'?fallback:optionDirections[Math.floor(Math.random()*4)]}
function directionalLane(n,d,color){const m=Math.floor(n/2),tiles={N:m,E:m*n+n-1,S:(n-1)*n+m,W:m*n},names={N:'NORTH',E:'EAST',S:'SOUTH',W:'WEST'},rot={N:Math.PI,E:Math.PI/2,S:0,W:-Math.PI/2},op=optionDirections[(optionDirections.indexOf(d)+2)%4];return mapLane(tiles[d],tiles[op],color,names[d]+' SPAWN',names[op]+' KEEP',d+' SPAWN',op+' KEEP',d,rot[d])}

 // A fixed set of four compass locations. The player owns one; other sides are caves.
 function edgeKeepLayout(n,baseDirection,count){
  const m=Math.floor(n/2),tiles={N:m,E:m*n+n-1,S:(n-1)*n+m,W:m*n},names={N:'NORTH',E:'EAST',S:'SOUTH',W:'WEST'},rot={N:Math.PI,E:Math.PI/2,S:0,W:-Math.PI/2},colors=['#edb765','#8ed5f4','#ec9b92'];
  const opposite=optionDirections[(optionDirections.indexOf(baseDirection)+2)%4],next=optionDirections[(optionDirections.indexOf(baseDirection)+1)%4],prev=optionDirections[(optionDirections.indexOf(baseDirection)+3)%4];
  const ordered=[opposite,next,prev],keep=tiles[baseDirection];
  const caves=ordered.map((d,i)=>({...mapLane(tiles[d],keep,i<count?colors[i]:'#81877b',names[d]+' SPAWN',names[baseDirection]+' KEEP',d+' SPAWN',baseDirection+' KEEP',d,rot[d]),active:i<count}));
  const lanes=caves.filter(l=>l.active);
  return {name:['','The Frontier','The Crossroads','The Triad'][count],size:n,central:false,baseDirection,edgeKeep:true,caves,keepTile:keep,keepRotation:rot[baseDirection],keepLabel:names[baseDirection]+' KEEP',lanes,reserved:new Set(lanes.map(l=>l.entry)),ruins:new Set(),description:n+' × '+n+' battlefield. Defend the '+names[baseDirection].toLowerCase()+' keep against '+count+' invading '+(count===1?'army.':'armies.'),routeHeading:lanes.map(l=>l.direction).join(' / ')+' → '+baseDirection+' keep',hint:'Defend the '+names[baseDirection].toLowerCase()+' keep. '+count+' active '+(count===1?'cave':'caves')+'; other caves remain dormant.'};
 }
