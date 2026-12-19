// Modifiers are rolled once per wave, then cached for preview and combat.
const trialDefs=[
 ['blood','Blood Moon','Enemies have 25% more health.',.20],
 ['horde','Relentless Horde','50% more enemies.',.25],
 ['iron','Iron Legion','Enemies gain 20 percentage points armor.',.20],
 ['arcane','Arcane Eclipse','Enemies gain 20 percentage points magic resistance.',.20],
 ['frenzy','Frenzy','Enemies move 30% faster.',.25],
 ['skies','Dark Skies','Extra flying enemies.',.25],
 ['undying','Undying Horde','20% chance to revive once at 40% HP.',.30],
 ['regen','Regeneration','Enemies regenerate 2% max HP per second.',.25],
 ['golden','Golden Horde','Double enemy bounties.',0],
 ['famine','Famine','Income buildings earn half their usual gold.',0],
 ['spell','Spellstorm','Tower attack speed reduced by 15%.',.25],
 ['fragile','Fragile Horde','Enemies have 25% less health.',0]
];
let trialRolls=new Map(),currentTrial=null;
function waveTrial(n){if(challengeRule('chaos')){let i=n;for(const c of challengeKey)i=(Math.imul(i,31)+c.charCodeAt(0))>>>0;return trialDefs[i%trialDefs.length]}if(!gameOptions.randomTrials||gameMode==='sandbox'||n<6||isBossWave(n))return null;if(!trialRolls.has(n)){const roll=abyssScheduled()?advRoll(n,941):Math.random(),pick=abyssScheduled()?advRoll(n,942):Math.random();trialRolls.set(n,roll<(abyssCombatActive()?.55:.30)?trialDefs[Math.floor(pick*trialDefs.length)]:null)}return trialRolls.get(n)}
function trialCounts(n,baseOnly=false){const c=siegeCounts(campaignCounts(n),n),k=waveTrial(n)?.[0];if(k==='horde')for(const e of Object.keys(c))c[e]=Math.ceil(c[e]*1.5);if(k==='skies'&&foundryAirWave(n)){c.duskbat=(c.duskbat||0)+4;if(n>=12)c.harpy=(c.harpy||0)+2;if(n>=21)c.wyvern=(c.wyvern||0)+1}const counts=challengeCounts(advancedCounts(c,n),n);if(!foundryAirWave(n)&&gameMode!=='sandbox'){for(const key of Object.keys(counts)){if(!enemyStats[key]?.flying)continue;const replacement=enemyStats[key].boss?'titan':'skeleton-base';counts[replacement]=(counts[replacement]||0)+counts[key];delete counts[key];}}if(foundryAirWave(n)&&advanced.flying&&gameMode!=='sandbox'&&!Object.keys(counts).some(key=>enemyStats[key]?.flying)){const ground=Object.keys(counts).find(key=>!enemyStats[key].boss&&counts[key]>0);if(ground){counts[ground]--;if(!counts[ground])delete counts[ground];counts['bat-base']=1;}}const scaled=scaleEnemyCounts(counts,gameOptions.enemyPercent*(coopActive()&&coop.started?coopScale('count'):1));return !baseOnly&&typeof adaptiveWave==='function'?adaptiveWave(scaled,n).counts:scaled}
function trialHUD(n){const el=$('waveTrial');if(!el)return;const t=over||advanced.fog&&!active?null:waveTrial(n);el.hidden=!t;el.textContent=t?t[1]+' · '+t[2]+(t[3]?' +'+Math.round(t[3]*100)+'% wave-clear gold.':''):''}
function trialRevive(e){if(e.trialKind!=='undying'||e.summoned||e.revived||species[e.kind].boss||abyssRandom()>=.2*(1-(typeof blessingBonus==='function'?blessingBonus('reviveGuard'):0)))return false;e.revived=true;e.hp=e.max*.4;e.shield=0;e.burn=null;e.poison=null;e.stun=0;return true}
