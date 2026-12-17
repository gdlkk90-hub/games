const mapParams=new URLSearchParams(location.search);

const optionDirections=['N','E','S','W'];
function optionPercent(v){const n=Number(v);return Number.isInteger(n)&&n>=20&&n<=300&&n%20===0?n:100}
const difficultyPercent={easy:50,normal:100,hard:150,nightmare:250};
function difficultyDefaultPercent(key=mapParams.get('difficulty')){return Object.hasOwn(difficultyPercent,key)?difficultyPercent[key]:100}
function enemyOptionPercent(v,fallback=100){const n=Number(v);return v!=null&&Number.isInteger(n)&&n>=20&&n<=300&&n%10===0?n:fallback}
const gameOptions={enemyPercent:enemyOptionPercent(mapParams.get('enemies'),difficultyDefaultPercent()),resourcePercent:optionPercent(mapParams.get('resources')),randomTrials:mapParams.get('trials')!=='0'};
function resourceGold(n){return Math.floor(n*gameOptions.resourcePercent/100)}
function scaleEnemyCounts(counts,percent=gameOptions.enemyPercent,bossCheck=k=>!!species[k]?.boss){if(percent===100)return counts;const keys=Object.keys(counts).filter(k=>!bossCheck(k)),result={};let total=0,assigned=0;const fractions=keys.map(k=>{const exact=counts[k]*percent/100,whole=Math.floor(exact);total+=counts[k];assigned+=whole;result[k]=whole;return [k,exact-whole]});const goal=total?Math.max(1,Math.round(total*percent/100)):0;fractions.sort((a,b)=>b[1]-a[1]);for(let j=0;j<goal-assigned;j++)result[fractions[j%fractions.length][0]]++;for(const k of Object.keys(counts))if(bossCheck(k))result[k]=counts[k];return Object.fromEntries(Object.entries(result).filter(([,v])=>v>0))}

