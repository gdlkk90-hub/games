// Fixed challenge rules. Every challenge uses an ordinary campaign with a locked ruleset.
const challengeBase={map:'frontier',difficulty:'normal',enemy:100,hp:100,gold:100,waves:25,category:'Combat',adv:{},rule:''};
const challengeSpec=(name,description,opts={})=>({...challengeBase,name,description,...opts});
const fixedChallenges={
 frontier25:challengeSpec('Frontier Trial','One entrance, 25 standard waves.'),
 horde25:challengeSpec('Horde Defence','Two fronts, 300% enemies, 75% mob HP and 160% gold.',{map:'crossroads',enemy:300,hp:75,gold:160}),
 citadel50:challengeSpec('Citadel Veteran','Four fronts, 250% mobs and HP. Survive 50 waves.',{map:'citadel',difficulty:'nightmare',enemy:250,hp:250,waves:50}),
 endlesshorde:challengeSpec('The Endless Horde','300% enemy count and 75% mob HP for 50 waves.',{enemy:300,hp:75,gold:160,waves:50}),
 bossrush:challengeSpec('Boss Rush','A boss joins every wave, including the first. Prepare for 25 waves.',{gold:200,rule:'bossrush',adv:{bossEvery:'1',divine:false}}),
 fast:challengeSpec('Too Fast, Too Furious','Enemies move at 200% speed.',{adv:{mobSpeed:200}}),
 immortal:challengeSpec('The Immortal Legion','300% mob HP and 2% HP regeneration per second.',{hp:300,gold:160,rule:'regen'}),
 skies:challengeSpec('Death from Above','Non-boss enemies are flying units. Build anti-air defences.',{gold:160,rule:'skies'}),
 onelife:challengeSpec('One Life to Live','Only one life. Survive all 50 waves.',{category:'Strategy',waves:50,adv:{lives:'1'}}),
 depression:challengeSpec('The Great Depression','50% starting gold, 60% kill rewards and no passive income.',{category:'Strategy',adv:{startGold:50,killGold:60,incomeGold:0,economy:false}}),
 fortress:challengeSpec('The Last Fortress','Defend the Citadel with at most 20 structures.',{category:'Strategy',map:'citadel',adv:{towerLimit:'20'},gold:160}),
 nochances:challengeSpec('No Second Chances','No upgrades, selling or undo.',{category:'Strategy',rule:'nochances',gold:140}),
 clock:challengeSpec('Against the Clock','After you start wave 1, the next wave launches every 30 seconds, even if enemies remain.',{category:'Strategy',rule:'clock',adv:{divine:false},gold:140}),
 maze:challengeSpec('The Maze Master','Up to 8 offensive towers at a time. Walls cost half price.',{category:'Strategy',rule:'maze',adv:{flying:false}}),
 finalstand:challengeSpec('The Final Stand','Build and upgrade before wave 1. No construction, selling or upgrades after that.',{category:'Strategy',rule:'finalstand',adv:{startGold:500,divine:false},enemy:60,hp:60}),
 power:challengeSpec('Unlimited Power','500% starting gold, 300% tower damage and 300% enemy count.',{category:'Chaos',enemy:300,adv:{startGold:500,towerDamage:300}}),
 jack:challengeSpec('Jack of All Trades','One of each structure type, except unlimited walls.',{category:'Chaos',rule:'jack',gold:160}),
 fire:challengeSpec('Fire Nation','Only fire offensive towers and fire traps; walls and support allowed. No flying enemies.',{category:'Chaos',rule:'fire',adv:{flying:false}}),
 iceage:challengeSpec('Ice Age','Only ice towers and ice traps; walls and support allowed. No flying enemies.',{category:'Chaos',rule:'ice',adv:{flying:false}}),
 lottery:challengeSpec('Tower Lottery','Start with Arrow and Anti-air. A random new offensive tower unlocks after each wave.',{category:'Chaos',rule:'lottery',gold:140}),
 chaos:challengeSpec('Chaos Theory','Every wave has a random modifier, including bosses.',{category:'Chaos',rule:'chaos'}),
 inflation:challengeSpec('Inflation','Construction and upgrade costs rise by 5% for each launched wave.',{category:'Chaos',rule:'inflation',gold:140}),
 glass:challengeSpec('Glass Cannon','300% tower damage, but only one life.',{category:'Chaos',adv:{towerDamage:300,lives:'1'}}),
 millionaire:challengeSpec('The Millionaire','Finish 50 waves with at least 100,000 gold in the bank.',{category:'Chaos',rule:'millionaire',waves:50,adv:{incomeGold:300,killGold:300,waveGold:300},gold:200})
};
const challengeRotation=['frontier25','fast','fortress','lottery','glass','horde25','maze','bossrush','power','finalstand','inflation','chaos'];
function challengePeriod(kind,date=new Date()){const d=new Date(Date.UTC(date.getUTCFullYear(),date.getUTCMonth(),date.getUTCDate()));if(kind==='weekly')d.setUTCDate(d.getUTCDate()-((d.getUTCDay()+6)%7));return d.toISOString().slice(0,10)}
function challengeResolve(key){if(Object.hasOwn(fixedChallenges,key))return fixedChallenges[key];const m=/^(daily|weekly)-(\d{4}-\d{2}-\d{2})$/.exec(key||'');if(!m)return null;const t=Date.parse(m[2]+'T00:00:00Z');if(!Number.isFinite(t)||new Date(t).toISOString().slice(0,10)!==m[2])return null;const days=Math.floor(t/86400000),i=((m[1]==='weekly'?Math.floor(days/7)+5:days)%challengeRotation.length+challengeRotation.length)%challengeRotation.length;const c=fixedChallenges[challengeRotation[i]];return {...c,name:(m[1]==='daily'?'Daily':'Weekly')+' · '+c.name,category:'Featured',description:c.description+' · '+m[2]+' UTC'}}
const challengeKey=mapParams.has('mp')||mapParams.has('lobby')?'':mapParams.get('challenge')||'';
const challengeRules=challengeResolve(challengeKey);
function challengeActive(){return !!challengeRules&&mapId===challengeRules.map&&difficulty===challengeRules.difficulty&&gameMode==='campaign'}
function challengeRule(k){return challengeActive()&&challengeRules.rule===k}
function challengeLocked(){return challengeRule('finalstand')&&wave>0}
function challengeCanEdit(){return !challengeLocked()&&!challengeRule('nochances')}
function challengeOffensive(k){return !!defs[k]&&!defs[k].buff&&!defs[k].income&&k!=='wall'}
const lotteryPool=['flamejet','flame','cannon','ice','poison','shock','shackle','blade','burning','flameTrap','poisonTrap','iceTrap','shockTrap'];
function lotteryUnlocked(){const pool=lotteryPool.slice(),out=['arrow','antiair'];let seed=123456789;for(const c of challengeKey)seed=(Math.imul(seed,31)+c.charCodeAt(0))>>>0;for(let i=0,limit=Math.min(wave,pool.length);i<limit;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;out.push(pool.splice(seed%pool.length,1)[0])}return out}
function challengeCanBuild(k){if(challengeLocked())return false;if(!challengeActive())return true;if(challengeRule('jack')&&k!=='wall'&&grid.some(t=>t?.type===k))return false;if(!challengeOffensive(k))return true;if(challengeRule('maze'))return grid.filter(t=>t&&challengeOffensive(t.type)).length<8;if(challengeRule('fire'))return ['flame','flamejet','burning','flameTrap'].includes(k);if(challengeRule('ice'))return ['ice','iceTrap'].includes(k);if(challengeRule('lottery'))return lotteryUnlocked().includes(k);return true}
function challengeCost(k){return challengeRule('maze')&&k==='wall'?.5:challengeRule('inflation')?1+wave*.05:1}
function challengeCounts(c,n){if(challengeRule('bossrush')&&!Object.keys(c).some(k=>species[k].boss))c[bossOrder[(n-1)%bossOrder.length]]=1;if(challengeRule('skies')){let count=0;for(const k of Object.keys(c))if(!species[k].boss){count+=c[k];delete c[k]}for(let i=0;i<count;i++){const pool=n<8?['duskbat']:n<15?['duskbat','harpy']:['duskbat','harpy','wyvern','gargoyle'],k=pool[(i+n)%pool.length];c[k]=(c[k]||0)+1}}return c}
let challengeClock=0,challengeSending=false;
function challengeClockReset(){challengeClock=0;challengeSending=false}
function challengeStep(dt){if(!challengeRule('clock')||over||wave===0||wave>=campaignLimit())return;challengeClock+=dt;const el=$('challengeClock');if(el)el.textContent='Next wave in '+Math.max(0,Math.ceil(30-challengeClock))+'s';if(challengeClock>=30){challengeSending=true;const before=wave;try{if(active)rushWave();else startWave()}finally{challengeSending=false}if(wave>before)challengeClock=0}}
function challengeCanSend(){return !challengeRule('clock')||wave===0||challengeSending}
function challengeGoalMet(){return !challengeRule('millionaire')||gold>=100000}
function challengeHUD(){const el=$('challengeBanner');if(!el)return;el.hidden=!challengeActive();if(!challengeActive())return;$('challengeTitle').textContent=challengeRules.name;$('challengeRuleText').textContent=challengeRules.description;const detail=$('challengeClock');if(challengeRule('clock'))detail.textContent=wave===0?'Start wave 1 when ready.':wave>=campaignLimit()?'All waves launched.':'Next wave in '+Math.max(0,Math.ceil(30-challengeClock))+'s';else if(challengeRule('lottery'))detail.textContent='Unlocked: '+lotteryUnlocked().map(k=>defs[k].name).join(', ');else if(challengeRule('millionaire'))detail.textContent=recordNumber(gold)+' / 100,000 G';else detail.textContent='';if(challengeRule('clock')&&wave>0&&!over){$('start').disabled=true;$('start').textContent=active?'Wave in progress…':'Waiting for next wave…';$('rush').disabled=true}}
function challengeMedal(r){const c=challengeResolve(r.challenge);if(!c)return '';if(r.won)return r.seconds<=1800?'Platinum':'Gold';return r.wave>=Math.ceil(c.waves*.6)?'Silver':r.wave>=Math.ceil(c.waves*.3)?'Bronze':''}
function challengeLaunch(key){const c=challengeResolve(key);if(!c)return;const u=new URL(location.pathname,location.href);for(const [k,v] of Object.entries({battle:'1',challenge:key,map:c.map,mode:'campaign',difficulty:c.difficulty,enemies:c.enemy,resources:c.gold,random:'0',base:'N',trials:'0'}))u.searchParams.set(k,v);writeAdvanced(u,{...advancedDefaults(),...c.adv,mobHP:c.hp,waveLimit:String(c.waves)});location.assign(u.href)}
