// Shared map API. Maps register their own layout factories before js/data.js.
const mapFactories=Object.create(null);
function registerMap(id,size,factory){mapFactories[id]={size,factory}}
function mapLane(entry,exit,color,spawn,keep,shortSpawn,shortKeep,direction,rotation){return {entry,exit,color,spawn,keep,shortSpawn,shortKeep,direction,rotation}}
function centralTiles(n){const m=Math.floor(n/2);return new Set(Array.from({length:9},(_,i)=>(m-1+Math.floor(i/3))*n+m-1+i%3))}
const mapParams=new URLSearchParams(location.search);

const optionDirections=['N','E','S','W'];
function optionPercent(v){const n=Number(v);return Number.isInteger(n)&&n>=20&&n<=300&&n%20===0?n:100}
const gameOptions={enemyPercent:optionPercent(mapParams.get('enemies')),resourcePercent:optionPercent(mapParams.get('resources'))};
function resourceGold(n){return Math.floor(n*gameOptions.resourcePercent/100)}
function scaleEnemyCounts(counts,percent=gameOptions.enemyPercent,bossCheck=k=>!!species[k]?.boss){if(percent===100)return counts;const keys=Object.keys(counts).filter(k=>!bossCheck(k)),result={};let total=0,assigned=0;const fractions=keys.map(k=>{const exact=counts[k]*percent/100,whole=Math.floor(exact);total+=counts[k];assigned+=whole;result[k]=whole;return [k,exact-whole]});const goal=total?Math.max(1,Math.round(total*percent/100)):0;fractions.sort((a,b)=>b[1]-a[1]);for(let j=0;j<goal-assigned;j++)result[fractions[j%fractions.length][0]]++;for(const k of Object.keys(counts))if(bossCheck(k))result[k]=counts[k];return Object.fromEntries(Object.entries(result).filter(([,v])=>v>0))}
