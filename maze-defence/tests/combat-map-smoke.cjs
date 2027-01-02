// Run from anywhere: node maze-defence/tests/combat-map-smoke.cjs [--verbose]
// Uses the shipped classic scripts, with headless substitutes for rendering,
// persistence, cards, support bonuses, networking and wave orchestration.
// The combat benchmark is stationary, with every target within range.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const take=(p,n)=>{const m=read(p).match(new RegExp('function '+n+'[^\\n]+'));assert(m,'Missing '+p+':'+n);return m[0]};
const statsSource=[...read('index.html').matchAll(/<script[^>]*src=["']([^"']+)/g)].map(m=>m[1].split('?')[0]).filter(p=>p.startsWith('assets/stats/')).map(read).join('\n');
const execute=source=>new Function(source)();
const maps=execute("\nlet mapId,C,R,grid,endpoints,lanes;const S=48,defs={wall:{},trap:{trap:true}};const mapLayouts={};\nconst location={search:''},localStorage={getItem:()=>null};const URLSearchParams=class{get(){return null}has(){return false}};\n" + 
(read('maps/registry.js')) + 
"\n" + 
(read('js/pathfinding.js')) + 
"\n" + 
(read('maps/labyrinth/runes.js')) + 
"\nlet report=[],errors=[];function testMap(id,m,label){mapId=id;C=R=m.size;grid=Array(C*R).fill(null);mapLayouts[id]=m;endpoints=new Set(m.reserved);lanes=m.lanes;let routes=findRoutes();if(!routes)errors.push(label+' unreachable'); const buildable=[...m.buildable];if(buildable.some(i=>m.blocked.has(i)||m.reserved.has(i)||!canBuildTile(i)))errors.push(label+' invalid buildable');if([...m.reserved].some(i=>!buildTileRestriction(i)))errors.push(label+' missing restriction feedback');if(routes?.some(r=>r.some((i,j)=>j>0&&!neighbors(r[j-1]).includes(i))))errors.push(label+' invalid route step');report.push({label,size:C,lanes:lanes.length,lengths:routes?.map(r=>r.length-1),buildable:buildable.length});if(id==='labyrinth')for(let seed=1;seed<=100;seed++){let state=seed;rollMapRunes(()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296));if(mapRunes.size!==24||[...mapRunes.keys()].some(i=>!canBuildTile(i))||Object.keys(runeTypes).some(k=>[...mapRunes.values()].filter(x=>x===k).length!==4))errors.push(label+' rune seed '+seed);}}\nfor(const id of Object.keys(mapFactories)){const n=authoredMapSize(id),choices=defenderChoices(id);if(choices.length)for(const spot of choices)testMap(id,battlefieldLayout(id,n).edgeKeep?selectableLayout(id,n,spot):battlefieldLayout(id,n),id+' '+spot);else testMap(id,battlefieldLayout(id,n),id)}\nfor(const id of Object.keys(mapFactories).filter(id=>!['bastions','crossing','convergence'].includes(id)))testMap(id,abyssReferenceLayout(id),id+' abyss');\nreturn {report,errors};\n");
assert.deepEqual(maps.errors,[]);
const expectedSizes={frontier:17,crossroads:21,triad:21,citadel:25,labyrinth:25,siege:21,bastions:25,crossing:21,convergence:25};
assert(maps.report.every(m=>m.size===expectedSizes[m.label.split(' ')[0]]),'New battles must use the assigned V6 S/M/L grid');
// Old saved layouts and cooperative rooms keep their original dimensions.
for(const [query,save,revision,size] of [['?map=labyrinth&resume=slot&saveId=old',{slot:{id:'old',map:'labyrinth',layoutRevision:2}},2,61],['?map=labyrinth&resume=slot&saveId=old',{slot:{id:'old',map:'labyrinth'}},1,31],['?map=frontier&mp=join&layoutRevision=2',{},2,31],['?map=frontier',{},4,17],['?map=citadel&mp=join&layoutRevision=3',{},3,17],['?map=citadel&resume=slot&saveId=old',{slot:{id:'old',map:'citadel',layoutRevision:3}},3,17],['?map=citadel',{},4,25],['?map=crossroads',{},4,21]]){const result=new Function('location','localStorage',read('maps/registry.js')+'\nreturn [mapLayoutRevision,authoredMapSize(mapParams.get("map"))]')({search:query},{getItem:()=>JSON.stringify(save)});assert.deepEqual(result,[revision,size]);}
const runes=execute("let fxTime=0;const S=48;" + 
(statsSource) + 
"\n" + 
(take('js/data.js','profile')) + 
"\n" + 
(read('maps/labyrinth/runes.js')) + 
"\nconst errors=[];let checks=0;for(const [key,raw] of Object.entries(towerStats)){const [type,tier,branch]=key.split(':');const d=profile(type,+tier,+branch);for(const k of Object.keys(runeTypes)){mapRunes=new Map([[42,k]]);const out=applyRune(d,{tileIndex:42,type});const compatible=runeApplies(k,d);checks++;if(compatible===(out===d))errors.push(key+' '+k+' compatibility mismatch');if(!Object.values(out).filter(x=>typeof x==='number').every(Number.isFinite))errors.push(key+' '+k+' invalid stat');if(k==='fortune'&&d.income&&out.income!==d.income*1.3)errors.push(key+' fortune');if(k==='reach'&&d.fixedRange&&out.range!==d.range)errors.push(key+' fixed range');}}\nreturn {checks,errors};");
assert.deepEqual(runes.errors,[]);
const combat=execute("let fxTime=1;const document={documentElement:{classList:{contains:()=>false}}},localStorage={getItem:()=>null};const species={boss:{hitbox:{height:20},boss:true}};const airborne=()=>false,enemyScale=()=>1;\nconst abyssPactActive=()=>false,runeTargetMultiplier=()=>1,damageMultiplier=()=>1,coopActive=()=>false;" + 
(read('js/combat-polish.js')) + 
"\n" + 
(read('js/combat.js')) + 
"\nconst e={kind:'boss',x:0,y:0,hp:100,max:100,shield:20,shieldUntil:5,boss:true};\ndamage(e,7,'physical',0,null,null,{critical:true});if(e.shield!==13||e.hp!==100||e.shieldBreakAt!=null)throw Error('partial shield');\ndamage(e,20,'physical',0,null);if(e.shield!==0||e.hp!==93||e.shieldBreakAt!==1)throw Error('shield break');\nflushDamage(e,true);if(floatingNotices.filter(n=>n.kind==='damage').length!==1||floatingNotices.find(n=>n.kind==='damage').label!=='✦ 27')throw Error('critical aggregation');\nif(floatingNotices.filter(n=>n.kind==='shield').length!==1)throw Error('shield event');\nfxTime=7;e.shield=10;e.shieldUntil=6;damage(e,1,'physical',0,null);if(e.shieldBreakAt!==1)throw Error('false expiry break');\ndamageNumbersEnabled=false;damage(e,5,'physical',0,null,null,{critical:true});flushDamage(e,true);if(e.floatDamage||e.floatCritical||floatingNotices.filter(n=>n.kind==='damage').length!==1)throw Error('disabled number');\nreturn 'shield absorption, expiry, critical aggregation and damage toggle passed';");
const balance=execute("\nlet fxTime=0, enemies=[], grid=[],seed=1;const S=48,damageBreakdown={},damageTotals={};\nconst abyssPactActive=()=>false,abyssCombatActive=()=>false,runeTargetMultiplier=()=>1,coopActive=()=>false,towerRank=()=>0,recordDamage=()=>{},rankPromotion=()=>{},runeOnHit=()=>{},runeThaw=()=>{},challengeRule=()=>false,siegeAttack=()=>false,enemyPosition=()=>{},abyssRunePulse=()=>{},noticeDamage=()=>{},floatNotice=()=>{},enemyPathLength=()=>100,center=()=>[0,0];\nconst abyssRandom=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);\n" + 
(statsSource) + 
"\nconst species=enemyStats;\n" + 
(take('js/data.js','profile')) + 
"\n" + 
(['airborne','canHitLayer','bindFlyer'].map(n=>take('js/expansion.js',n)).join('\n')) + 
"\nfunction buffedStats(t){return profile(t.type,t.tier,t.branch)}\n" + 
(read('js/combat.js')) + 
"\nattackVisual=()=>{};\n\nconst rows=[], errors=[];const targets=['skeleton-base','iron','arcane','harpy-base','guardian'];\nconst profiles=Object.entries(towerStats).filter(([k,d])=>!d.trap&&(d.physicalDamage||d.magicDamage||d.auraDps||d.auraSlow||d.groundTime));\nfor(const [key,d] of profiles){\n const [type,ts,bs]=key.split(':'),tier=+ts,branch=+bs,cost=towerStats[statKey(type)].cost+(tier>1?towerStats[statKey(type)].upgradeCost:0)+(tier>2?towerStats[statKey(type,2)].upgradeCost:0);\n if(!Number.isFinite(cost)||cost<=0||!Number.isFinite(d.attackInterval)||d.attackInterval<=0)errors.push('invalid '+key);\n const row={key,name:d.name,cost,range:d.rangeTiles,values:[]};\n for(const [kind,count] of [...targets.map(k=>[k,1]),['skeleton-base',4]]){\n  fxTime=0;seed=31;const t={type,tier,branch,cool:0,angle:0},health=1e7;grid=[t];enemies=Array.from({length:count},(_,i)=>({kind,x:40,y:i*3,hp:health,max:health,progress:i,velocity:0,stun:0,flying:!!species[kind].flying,boss:!!species[kind].boss}));\n  let inflicted=0,control=0;\n  for(let tick=0;tick<1200;tick++){const dt=.025;fxTime+=dt;for(const e of enemies){e.plagueDps=0;e.auraSlow=0}fireTower(t,0,dt);for(const e of enemies){let before=t.damageDone||0;updateEnemy(e,dt);if(e.plagueDps)damage(e,e.plagueDps*dt,'poison',0,e.plagueSource,'dot');if(e.groundedUntil>fxTime||e.rootUntil>fxTime||e.stun>0||e.auraSlow||e.slow)control+=dt;}}\n  const val=(t.damageDone||0)/30; if(!Number.isFinite(val))errors.push(key+' '+kind+' NaN');row.values.push(+val.toFixed(1));\n }\n rows.push(row)\n}\nreturn {rows,errors,scenarios:profiles.length*6,targets};\n");
assert.deepEqual(balance.errors,[]);
console.log(JSON.stringify({mapConfigurations:maps.report.length,labyrinthSeeds:200,runeChecks:runes.checks,combat,balanceScenarios:balance.scenarios},null,2));
if(process.argv.includes('--verbose'))console.log(JSON.stringify({maps:maps.report,balance:balance.rows},null,2));
