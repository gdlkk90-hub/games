// Battle records are stored locally; no server or global ranking is implied.
const recordKey='maze-battle-records-v1';
const fixedChallenges={
 frontier25:{name:'Frontier Trial',map:'frontier',difficulty:'normal',enemy:100,hp:100,gold:100,waves:25,description:'One entrance, 25 standard waves.'},
 horde25:{name:'Horde Defence',map:'crossroads',difficulty:'normal',enemy:300,hp:75,gold:160,waves:25,description:'Two fronts, triple the enemies, weaker mobs.'},
 citadel50:{name:'Citadel Veteran',map:'citadel',difficulty:'nightmare',enemy:250,hp:250,gold:100,waves:50,description:'Four entrances, 50 waves, veteran difficulty.'}
};
let battleRecord=null,lastBattleResult=null;
const recordMaps={frontier:'Frontier',crossroads:'Crossroads',triad:'Triad',citadel:'Citadel',labyrinth:'Labyrinth',siege:'Siege'};
const recordDiff={easy:'Easy',normal:'Medium',hard:'Hard',nightmare:'Veteran'};
function recordsRead(){try{const a=JSON.parse(localStorage.getItem(recordKey)||'[]');return Array.isArray(a)?a.filter(x=>x&&typeof x==='object'):[]}catch{return []}}
function recordReset(){battleRecord={started:performance.now(),combat:0,kills:0,bossKills:0,leaks:0,killGold:0,waveGold:0,income:0,spent:0,refunds:0,built:0,upgraded:0,bestDamage:0,bestTower:'—',cleared:0,finished:false,initialGold:0,initialLives:0};lastBattleResult=null;if($('battleResultsOpen'))$('battleResultsOpen').hidden=true;if($('battleResults')?.open)$('battleResults').close()}
function recordInitial(){if(battleRecord){battleRecord.initialGold=gold;battleRecord.initialLives=lives}}
function recordSolo(){return !!battleRecord&&!mapParams.has('mp')&&!lobbyVisible}
function recordDamage(source){if(!recordSolo()||!source||!(source.damageDone>battleRecord.bestDamage))return;battleRecord.bestDamage=source.damageDone;battleRecord.bestTower=stats(source).name||defs[source.type].name}
function recordKill(e,reward){if(!recordSolo())return;battleRecord.kills++;if(species[e.kind].boss)battleRecord.bossKills++;battleRecord.killGold+=reward}
function recordLeak(){if(recordSolo())battleRecord.leaks++}
function recordRewards(total,income){if(!recordSolo())return;battleRecord.waveGold+=total-income;battleRecord.income+=income;battleRecord.cleared=wave}
function recordConstruction(kind,amount){if(!recordSolo())return;const r=battleRecord;if(kind==='build'){r.built++;r.spent+=amount}if(kind==='upgrade'){r.upgraded++;r.spent+=amount}if(kind==='sell')r.refunds+=amount}
function recordUndo(a){if(!recordSolo())return;const r=battleRecord;if(a.label.startsWith('Build ')){r.built--;r.spent+=a.goldDelta}else if(a.label.startsWith('Upgrade ')){r.upgraded--;r.spent+=a.goldDelta}else if(a.label.startsWith('Sell '))r.refunds-=a.goldDelta}
function recordGroup(){
 const key=mapParams.get('challenge'),c=fixedChallenges[key],d=advancedDefaults();
 const same=(expected,except)=>Object.keys(d).every(k=>except.includes(k)||advanced[k]===expected[k]);
 if(c&&mapId===c.map&&difficulty===c.difficulty&&gameMode==='campaign'&&gameOptions.enemyPercent===c.enemy&&advanced.mobHP===c.hp&&gameOptions.resourcePercent===c.gold&&campaignLimit()===c.waves&&!gameOptions.randomTrials&&same(d,['mobHP','waveLimit']))return {group:'challenge',challenge:key};
 if(gameMode==='campaign'&&gameOptions.enemyPercent===difficultyDefaultPercent(difficulty)&&advanced.mobHP===difficultyDefaultPercent(difficulty)&&gameOptions.resourcePercent===100&&gameOptions.randomTrials===(difficulty!=='easy')&&campaignLimit()===50&&same(d,['mobHP']))return {group:'standard',challenge:''};
 return {group:'custom',challenge:''};
}
function recordDuration(n){n=Math.max(0,Math.floor(Number(n)||0));const h=Math.floor(n/3600),m=Math.floor(n/60)%60,s=n%60;return (h?h+':':'')+String(m).padStart(2,'0')+':'+String(s).padStart(2,'0')}
function recordNumber(n){return Math.floor(Number(n)||0).toLocaleString()}
function recordFinish(){
 const r=battleRecord;if(!recordSolo()||r.finished||wave<1||gameMode==='sandbox')return;r.finished=true;
 const group=recordGroup(),types=Object.entries(damageTotals).sort((a,b)=>b[1]-a[1]);const won=lives>0&&over&&wave>=campaignLimit();
 const result={...group,date:new Date().toISOString(),map:mapId,difficulty,mode:gameMode,won,wave:r.cleared,launched:wave,seconds:(performance.now()-r.started)/1000,combat:r.combat,damage:types.reduce((n,x)=>n+x[1],0),earned:r.killGold+r.waveGold+r.income,killGold:r.killGold,waveGold:r.waveGold,income:r.income,gold,lives,initialLives:r.initialLives,initialGold:r.initialGold,kills:r.kills,bossKills:r.bossKills,leaks:r.leaks,spent:r.spent,refunds:r.refunds,built:r.built,upgraded:r.upgraded,bestTower:r.bestTower,bestDamage:r.bestDamage,topType:types[0]?defs[types[0][0]]?.name||types[0][0]:'—',topTypeDamage:types[0]?.[1]||0,types:types.map(([k,v])=>({name:defs[k]?.name||k,value:v}))};
 lastBattleResult=result;let saved=true;try{localStorage.setItem(recordKey,JSON.stringify([result,...recordsRead()].slice(0,500)))}catch{saved=false}
 $('battleResultsOpen').hidden=false;showBattleResult(result,saved?'Saved to this browser’s leaderboard.':'Result could not be saved in this browser.');
}
function recordStep(dt){if(!recordSolo()||battleRecord.finished)return;if(active)battleRecord.combat+=dt;if(over)recordFinish()}
function recordCell(parent,tag,value){const el=document.createElement(tag);el.textContent=value;parent.append(el);return el}
function showBattleResult(r,note='Saved battle record.'){
 $('resultTitle').textContent=r.won?'Victory!':'Battle ended';$('resultSubtitle').textContent=(fixedChallenges[r.challenge]?.name||recordMaps[r.map])+' · '+recordDiff[r.difficulty]+' · '+r.wave+' waves cleared';
 const root=$('resultStats');root.replaceChildren();for(const [label,v] of [['Time taken',recordDuration(r.seconds)],['Combat time',recordDuration(r.combat)],['Waves cleared',r.wave],['Lives left',r.lives],['Enemies defeated',recordNumber(r.kills)],['Bosses defeated',r.bossKills],['Enemies leaked',r.leaks],['Total damage',recordNumber(r.damage)],['Gold earned',recordNumber(r.earned)+' G'],['Gold remaining',recordNumber(r.gold)+' G'],['Gold spent (build/upgrade)',recordNumber(r.spent)+' G'],['Kill rewards',recordNumber(r.killGold)+' G'],['Wave rewards',recordNumber(r.waveGold)+' G'],['Passive income',recordNumber(r.income)+' G'],['Sell refunds',recordNumber(r.refunds)+' G'],['Structures built',r.built],['Upgrades',r.upgraded]]){const el=document.createElement('div');recordCell(el,'small',label);recordCell(el,'strong',v);root.append(el)}
 $('resultBest').textContent=r.bestTower+' · '+recordNumber(r.bestDamage)+' damage';$('resultType').textContent=r.topType+' · '+recordNumber(r.topTypeDamage)+' combined damage';const list=$('resultDamageList');list.replaceChildren();for(const row of (r.types||[]).slice(0,8)){const el=document.createElement('li');recordCell(el,'span',row.name);recordCell(el,'b',recordNumber(row.value));list.append(el)}$('resultNote').textContent=note;if(!$('battleResults').open)$('battleResults').showModal();
}
function renderLeaderboard(){
 const scope=$('leaderScope').value,map=$('leaderMap').value,diff=$('leaderDifficulty').value,metric=$('leaderMetric').value;let a=recordsRead().filter(r=>(scope==='all'||r.group===scope||r.challenge===scope)&&(map==='all'||r.map===map)&&(diff==='all'||r.difficulty===diff));
 if(metric==='seconds')a=a.filter(r=>r.won);a.sort((x,y)=>metric==='seconds'?x.seconds-y.seconds:(Number(y[metric])||0)-(Number(x[metric])||0)||y.wave-x.wave||x.seconds-y.seconds);
 const rows=$('leaderRows');rows.replaceChildren();for(const [i,r] of a.slice(0,30).entries()){const tr=document.createElement('tr');recordCell(tr,'td',i+1);const cell=recordCell(tr,'td',fixedChallenges[r.challenge]?.name||recordMaps[r.map]||r.map);recordCell(cell,'small',(recordDiff[r.difficulty]||r.difficulty)+' · '+r.group+' · '+(r.won?'Victory':'Ended')+' · '+r.wave+' waves');recordCell(tr,'td',metric==='seconds'?recordDuration(r.seconds):recordNumber(r[metric]));const td=document.createElement('td'),btn=document.createElement('button');btn.className='action';btn.type='button';btn.textContent='View';btn.onclick=()=>showBattleResult(r);td.append(btn);tr.append(td);rows.append(tr)}$('leaderEmpty').hidden=a.length>0;$('leaderCount').textContent=a.length+' recorded battles'+(metric==='seconds'?' · victories only':'');
}
function initRecords(){
 const cards=$('challengeCards');for(const [key,c] of Object.entries(fixedChallenges)){const card=document.createElement('article');recordCell(card,'b',c.name);recordCell(card,'p',c.description);const btn=document.createElement('button');btn.type='button';btn.className='action primary';btn.textContent='Play challenge';btn.onclick=()=>{const u=new URL(location.pathname,location.href);for(const [k,v] of Object.entries({battle:'1',challenge:key,map:c.map,mode:'campaign',difficulty:c.difficulty,enemies:c.enemy,resources:c.gold,random:'0',base:'N',trials:'0',adv_mobHP:c.hp,adv_waveLimit:c.waves}))u.searchParams.set(k,v);location.assign(u.href)};card.append(btn);cards.append(card)}
 for(const id of ['leaderScope','leaderMap','leaderDifficulty','leaderMetric'])$(id).onchange=renderLeaderboard;
 $('leaderboardMenu').addEventListener('toggle',()=>{if($('leaderboardMenu').open)renderLeaderboard()});
 $('resultClose').onclick=()=>$('battleResults').close();$('battleResultsOpen').onclick=()=>{if(lastBattleResult)showBattleResult(lastBattleResult)};$('resultLeaderboard').onclick=()=>{const u=new URL(location.pathname,location.href);u.searchParams.set('leaderboard','1');location.assign(u.href)};
 if(lobbyVisible&&mapParams.get('leaderboard')==='1')$('leaderboardMenu').open=true;
 renderLeaderboard();
}
