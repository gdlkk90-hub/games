// Advanced singleplayer settings. Multiplayer keeps its existing shared room rules.
const advancedSliders=[
 ['mobHP','Mob HP',20,500,20,100],['mobSpeed','Mob movement speed',50,200,10,100],['bossHP','Boss HP',50,500,25,100],['spawnRate','Enemy spawn rate',20,300,20,100],
 ['startGold','Starting gold',20,500,20,100],['killGold','Kill rewards',0,300,20,100],['waveGold','Wave rewards',0,300,20,100],['incomeGold','Passive income',0,300,20,100],['buildPrice','Building cost',20,200,20,100],
 ['towerDamage','Tower damage',20,300,20,100],['towerSpeed','Tower attack speed',20,300,20,100],['towerRange','Tower range',50,200,10,100],['refund','Sell refund (older buildings)',0,100,5,70]];
const advancedChoices=[
 ['lives','Starting lives',['Default','1','10','20','50','100','Unlimited'],'Default'],
 ['waveLimit','Total waves',['Default','25','50','75','100','150','Endless'],'Default'],
 ['bossEvery','Boss frequency',['5','10','15'],'5'],
 ['towerLimit','Structure limit',['Unlimited','25','50','100','200'],'Unlimited'],
 ['mapSize','Map size',['Default','Small','Medium','Large'],'Default']];
const advancedChecks=[['bosses','Boss waves',true],['autoWave','Automatically launch next wave',false],['randomMobs','Random enemy composition',false],['randomBoss','Random bosses',false],['flying','Flying enemies',true],['siegeMobs','Siege enemies (Siege map)',true],['divine','Divine blessings',true],['fog','Fog of war (hide wave preview)',false],['economy','Economy buildings',true]];
function advancedDefaults(){return Object.fromEntries([...advancedSliders.map(([k,l,min,max,step,d])=>[k,d]),...advancedChoices.map(([k,l,v,d])=>[k,d]),...advancedChecks.map(([k,l,d])=>[k,d])])}
function sanitizeAdvanced(raw={}){const out=advancedDefaults();for(const [k,l,min,max,step,d] of advancedSliders){const v=Number(raw[k]);if(raw[k]!=null&&Number.isFinite(v))out[k]=Math.min(max,Math.max(min,min+Math.round((v-min)/step)*step))}for(const [k,l,values] of advancedChoices)if(values.includes(String(raw[k])))out[k]=String(raw[k]);for(const [k] of advancedChecks)if(raw[k]===true||raw[k]==='1'||raw[k]===false||raw[k]==='0')out[k]=raw[k]===true||raw[k]==='1';return out}
function advancedFromURL(){return sanitizeAdvanced(mapParams.has('mp')?{}:Object.fromEntries( [...mapParams].filter(([k])=>k.startsWith('adv_')).map(([k,v])=>[k.slice(4),v])))}
const advanced=advancedFromURL();
function advScale(k){return advanced[k]/100}
function isBossWave(n){return advanced.bosses&&n>=Number(advanced.bossEvery)&&n%Number(advanced.bossEvery)===0}
function advancedMapSize(id,normal){return ['frontier','crossroads','triad','citadel'].includes(id)?({Small:21,Medium:27,Large:31}[advanced.mapSize]||normal):normal}
function unlimitedLives(){return gameMode==='freeplay'||(gameMode!=='hardcore'&&advanced.lives==='Unlimited')}
function startingLives(){return gameMode==='sandbox'?999:gameMode==='hardcore'?1:advanced.lives==='Default'||advanced.lives==='Unlimited'?difficultySettings[difficulty].lives:Number(advanced.lives)}
function startingGold(){return resourceGold(difficultySettings[difficulty].gold*advScale('startGold'))}
let advancedSeed=Math.floor(Math.random()*2147483647);
function advRoll(n,salt=0){let x=(advancedSeed^Math.imul(n+1,2654435761)^Math.imul(salt+1,1597334677))|0;x=Math.imul(x^(x>>>16),2246822507);x=Math.imul(x^(x>>>13),3266489909);return ((x^(x>>>16))>>>0)/4294967296}
function advancedCounts(c,n){let out={...c};if(advanced.randomMobs&&n>1){const keys=Object.keys(out).filter(k=>!enemyStats[k].boss&&!enemyStats[k].siegeOnly&&(advanced.flying||!enemyStats[k].flying));let total=keys.reduce((a,k)=>a+out[k],0);for(const k of keys)delete out[k];for(let i=0;i<total;i++){const k=keys[Math.floor(advRoll(n,i)*keys.length)];if(k)out[k]=(out[k]||0)+1}}
 for(const k of Object.keys(out))if((!advanced.flying&&enemyStats[k].flying)||(!advanced.siegeMobs&&enemyStats[k].siegeOnly)){const amount=out[k];delete out[k];if(enemyStats[k].boss){if(isBossWave(n))out.titan=(out.titan||0)+amount}else out.infantry=(out.infantry||0)+amount}return out}
function writeAdvanced(url,a){for(const k of [...url.searchParams.keys()])if(k.startsWith('adv_'))url.searchParams.delete(k);const d=advancedDefaults();for(const [k,v] of Object.entries(a))if(v!==d[k])url.searchParams.set('adv_'+k,typeof v==='boolean'?(v?'1':'0'):v)}
function applyAdvancedStats(d){const m=advScale('towerDamage'),r=d.fixedRange?1:advScale('towerRange'),speed=advScale('towerSpeed');return {...d,physicalDamage:d.physicalDamage*m,magicDamage:d.magicDamage*m,damage:d.damage*m,range:d.range*r,rangeTiles:d.rangeTiles*r,rate:d.rate/speed,attackSpeed:d.attackSpeed*speed,burn:d.burn?[d.burn[0]*m,d.burn[1]]:undefined,poison:d.poison?[d.poison[0]*m,d.poison[1]]:undefined,auraDps:d.auraDps*m}}
let autoWaveTimer=0;
function advancedAutoStep(dt){if(!advanced.autoWave||mpSession()||active||over||pendingBlessing||gameMode==='sandbox'||wave>=campaignLimit()){autoWaveTimer=0;return}autoWaveTimer+=dt;if(autoWaveTimer>=5){autoWaveTimer=0;startWave()}}
