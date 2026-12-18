// Reproducible headless runeword-only benchmark, not a campaign simulator.
// Uses production tower profiles, damage, target selection, movement, reactions and economy formulas.
// No random rune affixes, signatures, mastery, veteran ranks, map pathfinding or visual rendering.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),ctx=vm.createContext({console,Math,URLSearchParams,crypto:require('crypto').webcrypto});
const run=s=>vm.runInContext(s,ctx);
for(const m of read('index.html').matchAll(/<script[^>]*src="(assets\/stats\/[^"?]+)[^"]*"/g))run(read(m[1]));
run(read('modes/abyss/rune-balance.js'));
const config=read('modes/abyss/config.js');run(config.split('function abyssRead()')[0]);run('function abyssEquipped(){return []} function abyssCombatActive(){return true} function coopTrialActive(){return false} function abyssRuneLevel(r){return r.level||1}');
run(config.slice(config.indexOf('function abyssBonuses('),config.indexOf('const abyssLootTable=')));
const sourceArg=process.argv.indexOf('--word-source');
run(sourceArg>=0?fs.readFileSync(process.argv[sourceArg+1],'utf8'):read('modes/abyss/runewords.js'));
run(read('modes/abyss/engine.js').split('const abyssBoonPool=')[0]);
run(read('modes/abyss/attribute-effects.js'));
run(`
let fxTime=0,S=48,load={},enemies=[],grid=[],positions=[],damageTotals={},damageBreakdown={},blessings={},currentTrial=null,rushSpell=false,seed=1;
const species=enemyStats;
function abyssRandom(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function coopActive(){return false} function abyssPactActive(){return false} function noticeDamage(){} function rankPromotion(){} function recordDamage(){} function challengeRule(){return false} function siegeAttack(){return false}
function towerRank(){return {damage:0,haste:0}} function abyssRunePulse(){} function enemyPathLength(){return 12} function enemyPosition(e){e.x=e.progress*S;e.y=e.lane*15}
function center(i){return positions[i]} function nearby(e,r){return enemies.filter(q=>q!==e&&q.hp>0&&Math.hypot(q.x-e.x,q.y-e.y)<=r*S)}
abyssPlayerLoadout=()=>load;
`);
const data=read('js/data.js');run(data.slice(data.indexOf('function profile('),data.indexOf('const defs=')));
const exp=read('js/expansion.js');run(exp.slice(exp.indexOf('function airborne('),exp.indexOf('function enemyPathLength(')));
const combat=read('js/combat.js');run(combat.slice(0,combat.indexOf('function update(dt)')));run('beam=()=>{};attackVisual=()=>{};');
run(`
function stats(t){return t._stats||(t._stats=abyssStats(profile(t.type,t.tier,t.branch),t))}
const families=['arrow','cannon','flame','flamejet','ice','poison','shock','nature','water','antiair','shackle','blade'];
const general=['prosperity','artificer','command','tactics'];
const scenarios=[
 {id:'mixed',kinds:['infantry','runner','armored','swarm','frost','venom','iron','storm'],count:19,gap:.45,hpScale:105},
 {id:'boss',kinds:['guardian','armored','troll','fallenking','iron'],count:8,gap:1.2,hpScale:35,shield:.25},
 {id:'air',kinds:['gargoyle','harpy','wyvern','duskbat','infantry','runner'],count:17,gap:.5,hpScale:68}
];
function packageRunes(words,fill=false){const codes=words.flatMap(w=>w.seq);if(fill&&codes.length===5)codes.push('arrow:Common');return codes.map((code,i)=>{const [family,rarity]=code.split(':');return {id:i,family,rarity}})}
function mergeWords(words,fill=false){const runes=packageRunes(words,fill);return Object.fromEntries(Object.keys(abyssFamilies).map(f=>[f,abyssWordBonus(f,runes)]))}

function lineup(words,scenario){
 const active=[...new Set(words.flatMap(w=>w.seq.map(c=>c.split(':')[0])).map(f=>f==='burning'?'flamejet':f).filter(f=>families.includes(f)))];
 const preference=scenario.id==='air'?['antiair','shackle','shock','arrow','flame','ice','water','poison','blade','cannon','nature','flamejet']:['arrow','cannon','water','shock','ice','poison','blade','nature','flamejet','flame','antiair','shackle'];
 const out=active.slice();for(const f of preference)if(out.length<6&&!out.includes(f))out.push(f);
 return out.slice(0,6);
}
function sim(words,scenario,tier,seedValue,types,branch=0,fill=false){
 seed=seedValue;fxTime=0;enemies=[];grid=[];damageTotals={};damageBreakdown={};load=mergeWords(words,fill);positions=[];
 for(let i=0;i<types.length;i++){const f=types[i];grid.push({type:f,tier,branch:tier===3?branch:0,cool:0,damageDone:0});positions.push([(3.5+i%3*1.7)*S,((i%2)?1.05:-1.05)*S]);}
 // Three fixed supports, present in both control and test; use actual support strength.
 for(const f of ['banner','shrine','clock']){const d=abyssStats(profile(f,1,0),{type:f});for(const t of grid)(t._buff??={})[d.buff]=d.value}
 let next=0,kills=0,leaked=0,delay=0,totalHP=0;
 // 22s, 100 ms; every recipe receives the same scenario and deterministic seed.
 for(let step=0;step<220;step++){fxTime=step*.1;
  while(next<scenario.count&&fxTime+1e-8>=next*scenario.gap){const kind=scenario.kinds[next%scenario.kinds.length],d=species[kind];if(!d)throw Error(kind);const hp=d.baseHP*scenario.hpScale*(tier===1?.22:1);const shield=scenario.shield?hp*scenario.shield:0;enemies.push({kind,hp,max:hp,flying:!!d.flying,boss:!!d.boss,progress:0,velocity:d.movementSpeed,lane:next%3-1,x:0,y:(next%3-1)*15,stun:0,shield,shieldUntil:999});totalHP+=hp+shield;next++}
  for(const e of enemies){e.plagueDps=0;e.plagueSource=null;e.auraSlow=0}
  for(let i=0;i<grid.length;i++)if(stats(grid[i]).auraSlow)fireTower(grid[i],i,.1);
  for(const e of enemies){const before=e.progress;updateEnemy(e,.1);if(e.hp>0)delay+=Math.max(0,e.velocity*.1-(e.progress-before))}
  for(let i=0;i<grid.length;i++)if(!stats(grid[i]).auraSlow)fireTower(grid[i],i,.1);
  for(const e of enemies)if(e.plagueDps&&e.hp>0)damage(e,e.plagueDps*.1,'poison',0,e.plagueSource,'dot');
  for(const e of enemies)if(e.hp<=0){kills++;runeOnDeath(e)}else if(e.progress>=12)leaked++;
  enemies=enemies.filter(e=>e.hp>0&&e.progress<12)
 }
 return {damage:grid.reduce((n,t)=>n+t.damageDone,0),kills,leaked,delay,totalHP};
}
const economyKeys=['marketIncome','marketBounty','marketDiscount','bankOdds','bankCapacity','bankLossGuard','casinoOdds','casinoWagerLimit','casinoLossGuard','word_bankfloor','word_marketdividend','goldIncome','goldBounty','goldWave','buildDiscount','upgradeDiscount','repairDiscount','sellRefund','structureHP','repairEfficiency','wallDiscount','trapDiscount'];
function economy(words){
 const b=abyssGeneralBonus(mergeWords(words)),bank=profile('bank',3,0),casino=profile('casino',3,0);
 const weights=bank.bankBands.map(([lo,hi,w])=>[lo,hi,w*(lo>0?1+(b.bankOdds||0):1)]),total=weights.reduce((n,r)=>n+r[2],0);
 const rate=weights.reduce((n,[lo,hi,w])=>n+(lo+hi)/2*w*(hi<0?(1-(b.bankLossGuard||0))*(1-Math.min(1,b.word_bankfloor||0)/5):1),0)/total;
 const casinoBands=[[10,.5],[5,2.5],[3,8],[2,19],[1,20],[0,50]].map(([mult,w])=>[mult,w*(mult>1?1+(b.casinoOdds||0):1)]),cw=casinoBands.reduce((n,r)=>n+r[1],0),ev=casinoBands.reduce((n,[m,w])=>n+(m===0?(b.casinoLossGuard||0):m)*w,0)/cw-1;
 return {markets:400*(1+(b.marketIncome||0))*(1+(b.word_marketdividend||0)/5)*(1+(b.goldIncome||0)),bankRate:rate,bankCapacity:bank.bankCapacity*(1+(b.bankCapacity||0)),casinoEV:ev,casinoCap:casino.casinoWager*(1+(b.casinoWagerLimit||0)),upgrade:b.upgradeDiscount||0,build:b.buildDiscount||0,bounty:b.marketBounty||0,economy:economyKeys.some(k=>b[k]>0)};
}
function compare(words,tier=3,fixedTypes=null,seedValue=12345,branch=0,fill=false){
 const runes=packageRunes(words,fill);
 if(runes.length>6||['Legendary','Unique'].some(r=>runes.filter(x=>x.rarity===r).length>2)||abyssMatchWords(runes).map(x=>x.word.id).join('+')!==words.map(w=>w.id).join('+'))throw Error('Invalid comparison package: '+words.map(w=>w.id).join('+'));
 const combat=[];for(const scenario of scenarios){const types=fixedTypes||lineup(words,scenario);
 const base=sim([],scenario,tier,seedValue,types,branch),test=sim(words,scenario,tier,seedValue,types,branch,fill);
 combat.push({scenario:scenario.id,types,damageGain:test.damage/Math.max(1,base.damage)-1,killDelta:test.kills-base.kills,leakDelta:base.leaked-test.leaked,delayGain:(test.delay-base.delay)/Math.max(1,base.delay),baseDamage:base.damage,damage:test.damage});}
 const mean=k=>combat.reduce((n,x)=>n+x[k],0)/combat.length;
 return {id:words.map(w=>w.id).join('+'),slots:runes.length,layout:abyssWordPackage(runes)?.key||words.map(w=>w.seq.length).join('+')||'none',damageGain:mean('damageGain'),delayGain:mean('delayGain'),kills:mean('killDelta'),leaks:mean('leakDelta'),combat,economy:economy(words)};
}
`);
// Reproducible tower audit with production combat functions and Foundry roster.
if(process.argv.includes('--tower-matrix')){
 const result=run(`(()=>{
 const eligible=Object.keys(species).filter(k=>species[k].family&&!species[k].boss);
 const bosses=Object.keys(species).filter(k=>species[k].family&&species[k].boss);
 const scenarios=[
  {id:'ground',kinds:eligible.filter(k=>!species[k].flying),count:40,gap:.40,hpScale:85},
  {id:'air',kinds:eligible.filter(k=>species[k].flying),count:26,gap:.55,hpScale:68},
  {id:'boss',kinds:bosses,count:12,gap:1.25,hpScale:22,shield:.15}
 ];
 const rows=[];
 for(const family of families)for(const [tier,branch] of [[1,0],[2,0],[3,0],[3,1]]){
  const types=Array(6).fill(family),price=profile(family,1,0).cost+(tier>=2?profile(family,1,0).upgradeCost:0)+(tier===3?profile(family,2,0).upgradeCost:0);
  for(const sc of scenarios){const r=sim([],sc,tier,271828,types,branch);rows.push({family,tier,branch,scenario:sc.id,damage:r.damage,damagePerGold:r.damage/Math.max(1,price*6),kills:r.kills,leaks:r.leaked,delay:r.delay,totalHP:r.totalHP});}
 }
 return rows;
 })()`);
 assert(result.length===144&&result.every(r=>Number.isFinite(r.damagePerGold)&&r.damage>=0&&r.damage<=r.totalHP+1e-4));
 for(const scenario of ['ground','air','boss']){const rows=result.filter(r=>r.scenario===scenario&&r.tier===3);console.log('Tower matrix',scenario,'highest damage/G',rows.sort((a,b)=>b.damagePerGold-a.damagePerGold).slice(0,5).map(r=>[r.family,r.branch,+r.damagePerGold.toFixed(2)]));}
 console.log('PASS '+result.length+' deterministic tower/branch/scenario comparisons (single-family lineups, no runes; not full map campaigns)');
 if(process.argv.includes('--json'))fs.writeFileSync(process.argv[process.argv.indexOf('--json')+1],JSON.stringify(result,null,2));
 process.exit(0);
}
// Targeted viability panel: different seeds, both advanced branches, and early boards.
// Exact same tower lineups, scenarios and seeds can be replayed against a prior source file.
if(process.argv.includes('--viability')){
 const panel=run(`(()=>{
 const ids=['marksman','firstvolley','conductiverain','pandemic','thornedpath','skyanchor','rootstorm','riptide','drownedlegion','prismaticarsenal','ragnarok','eventhorizon'];
 return ids.map(id=>{
  const w=abyssRunewords.find(w=>w.id===id),samples=[];
  for(const [tier,branch,seed] of [[3,0,12345],[3,1,67890],...(w.seq.length<=3?[[1,0,24680]]:[])]){
   samples.push({tier,branch,seed,...compare([w],tier,null,seed,branch,w.seq.length===5)});
  }
  const focused=['marksman','firstvolley'].includes(id)?[[1,0,24680],[3,0,12345],[3,1,67890]].map(([tier,branch,seed])=>({tier,branch,seed,...compare([w],tier,['arrow','arrow','arrow','cannon','ice','poison'],seed,branch)})):[];
  return {id,slots:w.seq.length,samples,focused};
 });
 })()`);
 const pct=v=>+(v*100).toFixed(1);
 for(const r of panel){const late=r.samples.filter(s=>s.tier===3),mean=k=>late.reduce((n,s)=>n+s[k],0)/late.length,early=r.samples.find(s=>s.tier===1);console.log(r.id,'late damage',pct(mean('damageGain')),'delay',pct(mean('delayGain')),'leaks prevented',mean('leaks').toFixed(2),'early damage',early?pct(early.damageGain):'n/a');}
 if(process.argv.includes('--json'))fs.writeFileSync(process.argv[process.argv.indexOf('--json')+1],JSON.stringify(panel,null,2));
 process.exit(0);
}
const quick=process.argv.includes('--packages');
const report=quick?[]:run(`abyssRunewords.map(w=>compare([w],3))`);
const groups=Array.from({length:5},(_,i)=>report.filter(r=>r.slots===i+2));
for(const g of groups){if(!g.length)continue;const ranked=[...g].sort((a,b)=>b.damageGain-a.damageGain),median=(ranked[(ranked.length-1)>>1].damageGain+ranked[ranked.length>>1].damageGain)/2;console.log('Slots',g[0].slots,'median damage',(median*100).toFixed(1)+'%', 'high',ranked.slice(0,4).map(x=>[x.id,Math.round(x.damageGain*100),Math.round(x.delayGain*100)]),'low',ranked.slice(-4).map(x=>[x.id,Math.round(x.damageGain*100),Math.round(x.delayGain*100),x.economy.economy]));}
const combos=run(`[['quickdraw','venomfang','bloodletting'],['conductiverain','entanglingflame','frostbite'],['frostfire','toxicdeluge'],['stormwatch','celestialbarrage']].map(ids=>compare(ids.map(id=>abyssRunewords.find(w=>w.id===id))))`);
console.log('Six-slot alternative packages',combos.map(r=>[r.id,Math.round(r.damageGain*100),Math.round(r.delayGain*100)]));
// Same-board comparisons: compare alternative 6-slot packages against capstones, not just curated lineups.
const matchups=run(`(()=>{
 const groups=[
  {name:'physical',types:['arrow','blade','cannon','poison','flame','ice'],packages:[['quickdraw','venomfang','bloodletting'],['executionersoath','siegebreaker'],['deathmarch','firstvolley'],['ironlegion'],['judgementday']]},
  {name:'elemental',types:['flame','flamejet','ice','water','shock','poison'],packages:[['frostfire','toxicdeluge'],['conductiverain','entanglingflame','frostbite'],['glacialcircuit','conductiverain'],['prismaticarsenal'],['abyssalreign'],['eventhorizon'],['ragnarok']]},
  {name:'air',types:['antiair','shackle','shock','arrow','cannon','ice'],packages:[['skyhook','skywarden','watchtower'],['stormwatch','celestialbarrage'],['skybreak','skyhook'],['heavensfall'],['tempestsovereign'],['celestialdominion']]}
 ];
 return groups.map(g=>({name:g.name,results:g.packages.map(ids=>{const words=ids.map(id=>abyssRunewords.find(w=>w.id===id));return compare(words,3,g.types,67890,1,words.length===1&&words[0].seq.length===5)})}));
})()`);
for(const g of matchups)console.log('Same board branch B:',g.name,g.results.map(r=>[r.id,Math.round(r.damageGain*100),Math.round(r.delayGain*100)]));
let early=[];
if(process.argv.includes('--extended')){
 early=run(`abyssRunewords.filter(w=>w.seq.length<=3).map(w=>compare([w],1,null,67890))`);
 for(const size of [2,3]){const a=early.filter(r=>r.slots===size).map(r=>r.damageGain).sort((a,b)=>a-b);console.log('Tier 1',size,'slots median',Math.round(a[Math.floor(a.length/2)]*100)+'%')}
}
const economyMatchups=run(`[
 ['goldenroad','foundations','goldenvault'],['merchantsdominion','gildedthrone'],['guildcharter','goldenvault'],['mercantiledynasty'],['royaltreasury'],['fortunescourt'],['empiresledger']
].map(ids=>{const words=ids.map(id=>abyssRunewords.find(w=>w.id===id)),runes=packageRunes(words,words.length===1&&words[0].seq.length===5);if(abyssMatchWords(runes).map(m=>m.word.id).join('+')!==ids.join('+')||['Legendary','Unique'].some(r=>runes.filter(x=>x.rarity===r).length>2))throw Error('Invalid economy package');return {id:ids.join('+'),...economy(words)}})`);
console.log('Economy alternatives',economyMatchups.map(e=>[e.id,Math.round(e.markets),Math.round(e.bankRate*e.bankCapacity/100),Math.round(e.casinoEV*1000)/10]));
const base=run('economy([])');console.log('Economy baseline:',base);console.log('Economy top',report.filter(r=>r.economy.economy).sort((a,b)=>b.economy.markets-a.economy.markets).slice(0,8).map(r=>[r.id,r.economy]));
const byId=id=>report.find(r=>r.id===id).economy;
if(!quick){assert(byId('mercantiledynasty').markets>byId('empiresledger').markets);
assert(byId('royaltreasury').bankRate*byId('royaltreasury').bankCapacity>byId('empiresledger').bankRate*byId('empiresledger').bankCapacity);
assert(byId('fortunescourt').casinoEV>byId('empiresledger').casinoEV&&byId('fortunescourt').casinoCap>byId('empiresledger').casinoCap);
assert(report.length===100&&report.every(r=>Number.isFinite(r.damageGain)&&Number.isFinite(r.delayGain)));}
if(process.argv.includes('--json'))fs.writeFileSync(process.argv[process.argv.indexOf('--json')+1],JSON.stringify({report,combos,matchups,economyMatchups,early,base},null,2));
