// Battle records are stored locally; no server or global ranking is implied.
const recordKey='maze-battle-records-v1';
let battleRecord=null,lastBattleResult=null;
const recordMaps={frontier:'Frontier',crossroads:'Crossroads',triad:'Triad',citadel:'Citadel',labyrinth:'Labyrinth',siege:'Siege'};
const recordDiff={easy:'Easy',normal:'Medium',hard:'Hard',nightmare:'Veteran'};
function recordsRead(){try{const a=JSON.parse(localStorage.getItem(recordKey)||'[]');return Array.isArray(a)?a.filter(x=>x&&typeof x==='object'):[]}catch{return []}}
function recordReset(){battleRecord={snapshotId:globalThis.crypto?.randomUUID?.(),started:performance.now(),combat:0,kills:0,bossKills:0,enemyKills:{},leaks:0,killGold:0,waveGold:0,income:0,spent:0,refunds:0,built:0,upgraded:0,bestDamage:0,bestTower:'—',cleared:0,milestones:{},finished:false,initialGold:0,initialLives:0};lastBattleResult=null;if($('battleResultsOpen'))$('battleResultsOpen').hidden=true;if($('battleResults')?.open)$('battleResults').close()}
function recordInitial(){if(battleRecord){battleRecord.initialGold=gold;battleRecord.initialLives=lives}}
function recordSolo(){return !!battleRecord&&!mapParams.has('mp')&&!lobbyVisible}
function recordDamage(source){if(!recordSolo()||!source||!(source.damageDone>battleRecord.bestDamage))return;battleRecord.bestDamage=source.damageDone;battleRecord.bestTower=stats(source).name||defs[source.type].name}
function recordKill(e,reward){if(typeof wordTrackBounty==='function')wordTrackBounty(e,reward);if(!recordSolo())return;economyJournalEntry("bounties",e.waveOrigin||wave,reward);if(typeof analyticsKill==='function')analyticsKill(e);battleRecord.kills++;battleRecord.enemyKills??={};battleRecord.enemyKills[e.kind]=(battleRecord.enemyKills[e.kind]||0)+1;if(species[e.kind].boss){battleRecord.bossKills++;if(abyssVariant.kind==='hunt'&&e.kind===abyssVariant.boss&&e.waveOrigin===30)battleRecord.huntKill=true}battleRecord.killGold+=reward}
function recordLeak(){if(recordSolo())battleRecord.leaks++}
function recordRewards(total,income){if(!recordSolo())return;battleRecord.waveGold+=total-income;battleRecord.income+=income;const previous=battleRecord.cleared||0;const times=battleRecord.milestones||(battleRecord.milestones={});for(const target of [30,50,100,150,300])if(previous<target&&wave>=target&&!Object.hasOwn(times,target))times[target]=Math.max(1,Math.ceil(performance.now()-battleRecord.started));battleRecord.cleared=wave}
function recordConstruction(kind,amount){if(!recordSolo())return;economyJournalEntry(kind==="sell"?"refunds":"spent",wave,amount);const r=battleRecord;if(kind==='build'){r.built++;r.spent+=amount}if(kind==='upgrade'||kind==='convert'){r.upgraded++;r.spent+=amount}if(kind==='sell')r.refunds+=amount}
function recordUndo(a){if(!recordSolo())return;economyJournalEntry(a.label.startsWith("Sell ")?"refunds":"spent",wave,a.label.startsWith("Sell ")?-a.goldDelta:a.goldDelta);const r=battleRecord;if(a.label.startsWith('Build ')){r.built--;r.spent+=a.goldDelta}else if(a.label.startsWith('Upgrade ')||a.label.startsWith('Convert ')){r.upgraded--;r.spent+=a.goldDelta}else if(a.label.startsWith('Sell '))r.refunds-=a.goldDelta}
function recordGroup(){
 const key=challengeKey,c=challengeResolve(key),d=advancedDefaults();
 const same=(expected,except)=>Object.keys(d).every(k=>except.includes(k)||advanced[k]===expected[k]);
 if(c&&mapId===c.map&&difficulty===c.difficulty&&gameMode==='campaign'&&gameOptions.enemyPercent===c.enemy&&advanced.mobHP===c.hp&&gameOptions.resourcePercent===c.gold&&campaignLimit()===c.waves&&!gameOptions.randomTrials&&same(sanitizeAdvanced({...d,...c.adv,mobHP:c.hp,waveLimit:String(c.waves)}),[]))return {group:'challenge',challenge:key};
 if(!key&&gameMode==='campaign'&&gameOptions.enemyPercent===difficultyDefaultPercent(difficulty)&&advanced.mobHP===difficultyDefaultPercent(difficulty)&&gameOptions.resourcePercent===100&&gameOptions.randomTrials===(difficulty!=='easy')&&campaignLimit()===50&&same(d,['mobHP']))return {group:'standard',challenge:''};
 return {group:'custom',challenge:''};
}
function recordDuration(n){n=Math.max(0,Math.floor(Number(n)||0));const h=Math.floor(n/3600),m=Math.floor(n/60)%60,s=n%60;return (h?h+':':'')+String(m).padStart(2,'0')+':'+String(s).padStart(2,'0')}
function recordNumber(n){return Math.floor(Number(n)||0).toLocaleString()}
function recordFinish(){
 const r=battleRecord;if(!recordSolo()||r.finished||wave<1||gameMode==='sandbox'||(typeof isMapTestBattle==='function'&&isMapTestBattle()))return;r.finished=true;runForgetCompleted();
 const group=recordGroup(),types=Object.entries(damageTotals).sort((a,b)=>b[1]-a[1]);const won=lives>0&&over&&wave>=campaignLimit()&&challengeGoalMet();
 const result={...group,tactical:typeof tacticalRecap==='function'?tacticalRecap(r.tactical):null,analytics:r.analytics||null,wordTracking:typeof wordTrackSnapshot==='function'?wordTrackSnapshot():null,analyticsSeconds:r.analyticsSeconds||0,rankFloor:abyssActive()?abyssTier:0,milestones:{...r.milestones},accountRankEligible:accountRankEligible(group),date:new Date().toISOString(),map:mapId,difficulty,mode:gameMode,won,wave:r.cleared,launched:wave,seconds:(performance.now()-r.started)/1000,combat:r.combat,damageBreakdown:{...damageBreakdown},damage:types.reduce((n,x)=>n+x[1],0),earned:r.killGold+r.waveGold+r.income,killGold:r.killGold,waveGold:r.waveGold,income:r.income,gold,lives,initialLives:r.initialLives,initialGold:r.initialGold,kills:r.kills,bossKills:r.bossKills,leaks:r.leaks,spent:r.spent,refunds:r.refunds,built:r.built,upgraded:r.upgraded,bestTower:r.bestTower,bestDamage:r.bestDamage,topType:types[0]?defs[types[0][0]]?.name||types[0][0]:'—',topTypeDamage:types[0]?.[1]||0,variant:abyssActive()?abyssVariant.kind:'standard',huntKill:!!r.huntKill,enemyKills:r.enemyKills||{},types:types.map(([k,v])=>({key:k,name:defs[k]?.name||k,value:v}))};
 if(abyssActive()){lastBattleResult=result;const note=abyssReward(result);profileRecordLocal(result);$('battleResultsOpen').hidden=false;showBattleResult(result,note);if(casualQueue(result))$('resultNote').textContent+=' · Casual cloud sync queued.';accountRankAuto(result);return}
 lastBattleResult=result;profileRecordLocal(result);let saved=true;try{localStorage.setItem(recordKey,JSON.stringify([result,...recordsRead()].slice(0,500)))}catch{saved=false}
 $('battleResultsOpen').hidden=false;showBattleResult(result,saved?'Saved as a personal, unverified record on this browser.':'Result could not be saved in this browser.');if(casualQueue(result))$('resultNote').textContent+=' · Casual cloud sync queued.';accountRankAuto(result);
}
function recordStep(dt){if(!recordSolo()||battleRecord.finished)return;if(active)battleRecord.combat+=dt;if(over)recordFinish()}
function recordCell(parent,tag,value){const el=document.createElement(tag);el.textContent=value;parent.append(el);return el}
// Battle report presentation uses the existing recorded values; it doesn't alter rewards or ranking.
function reportValue(n,suffix=''){return Number.isFinite(n)?recordNumber(n)+suffix:'—'}
function reportMetric(root,label,value){const box=document.createElement('div');box.className='report-metric';recordCell(box,'small',label);recordCell(box,'strong',value);root.append(box);return box}
function reportMetrics(root,rows){const g=document.createElement('div');g.className='report-metric-grid';for(const [name,value] of rows)reportMetric(g,name,value);root.append(g);return g}
function reportDetails(root,label,rows){
 const d=document.createElement('details');d.className='report-section';recordCell(d,'summary',label);reportMetrics(d,rows);root.append(d);return d;
}
function reportBar(root,label,value,max,color,extra=''){
 const row=document.createElement('div');row.className='report-bar-row';const line=document.createElement('div');line.className='report-bar-label';recordCell(line,'span',label);recordCell(line,'b',reportValue(value)+extra);const track=document.createElement('div');track.className='report-bar-track';track.setAttribute('aria-hidden','true');const fill=document.createElement('i');fill.style.width=(max>0&&Number.isFinite(value)?Math.min(100,Math.max(0,value/max*100)):0)+'%';fill.style.background=color;track.append(fill);row.append(line,track);root.append(row);
}
function renderBattleSummary(root,r){
 root.replaceChildren();const total=reportMetrics(root,[['Waves cleared',reportValue(r.wave)],['Lives remaining',reportValue(r.lives)],['Enemies defeated',reportValue(r.kills)],['Total damage',reportValue(r.damage)]]);
 total.classList.add('report-key-metrics');
 const combat=reportDetails(root,'Combat performance',[['Time taken',Number.isFinite(r.seconds)?recordDuration(r.seconds):'—'],['Combat time',Number.isFinite(r.combat)?recordDuration(r.combat):'—'],['Bosses defeated',reportValue(r.bossKills)],['Enemies leaked',reportValue(r.leaks)],['Structures built',reportValue(r.built)],['Upgrades',reportValue(r.upgraded)]]);
 const killed=Number(r.kills),leaked=Number(r.leaks);if(Number.isFinite(killed)&&Number.isFinite(leaked)&&killed+leaked>0){const metric=reportMetrics(combat,[['Defeated / resolved',Math.round(killed/(killed+leaked)*100)+'%']]);metric.title='Defeated divided by defeated plus leaked enemies.';}
 const parts=r.damageBreakdown;
 if(parts&&Object.values(parts).some(Number.isFinite)){
  const bars=document.createElement('div');bars.className='report-bars';const max=Math.max(0,...['physical','magic','dot'].map(k=>Number(parts[k])||0));for(const [label,k,c] of [['Physical','physical','#d4bc83'],['Magic','magic','#aa8de6'],['Damage over time','dot','#78bb93']])reportBar(bars,label,parts[k],max,c);combat.append(bars);
 }
 reportDetails(root,'Gold & construction',[['Gold earned',reportValue(r.earned,' G')],['Gold remaining',reportValue(r.gold,' G')],['Spent building/upgrading',reportValue(r.spent,' G')],['Kill rewards',reportValue(r.killGold,' G')],['Wave rewards',reportValue(r.waveGold,' G')],['Passive income',reportValue(r.income,' G')],['Sell refunds',reportValue(r.refunds,' G')]]);
}
function renderResultTowerBars(list,types){
 list.replaceChildren();const rows=types.filter(x=>x&&Number.isFinite(x.value)).slice().sort((a,b)=>b.value-a.value).slice(0,12);
 if(!rows.length){const li=document.createElement('li');recordCell(li,'span','No damage breakdown available');list.append(li);return}
 const total=types.reduce((n,x)=>n+(Number.isFinite(x?.value)?Math.max(0,x.value):0),0);
 for(const row of rows){const li=document.createElement('li');li.className='report-type-row';reportBar(li,row.name||row.key||'Tower',row.value,total,defs[row.key]?.color||'#d0b47d',total?' · '+Math.round(row.value/total*100)+'%':'');list.append(li)}
}
let coopReportShown=false;
function coopBattleReportSync(){
 const root=$('coopPanel');if(!root)return;let button=$('coopBattleReportOpen');
 if(!button){button=document.createElement('button');button.id='coopBattleReportOpen';button.className='action primary';button.type='button';button.textContent='Battle report';button.onclick=showCoopBattleReport;$('coopReturnRoom').before(button)}
 const finished=coopActive()&&coop.started&&over;button.hidden=!finished;
 if(!finished){coopReportShown=false;const dialog=$('coopBattleReport');if(dialog?.open)dialog.close();return}
 // On a host and guests, show the same authoritative per-player totals after the battle ends.
 if(!coopReportShown&&!document.querySelector('dialog[open]')){coopReportShown=true;showCoopBattleReport()}
}
function showCoopBattleReport(){
 if(!coopActive()||!coop.started||!over)return;
 let dialog=$('coopBattleReport');
 if(!dialog){dialog=document.createElement('dialog');dialog.id='coopBattleReport';dialog.className='polished-battle-report';dialog.dataset.realm='aeternum';dialog.setAttribute('aria-labelledby','coopReportTitle');dialog.innerHTML='<header class="gallery-head"><div><h2 id="coopReportTitle">Team battle report</h2><p id="coopReportSubtitle"></p></div><button class="action" data-close type="button">Close</button></header><div id="coopReportBody"></div><footer class="actions"><button class="action primary" data-return type="button">Return to room</button><button class="action" data-close type="button">Close report</button></footer>';document.body.append(dialog);for(const b of dialog.querySelectorAll('[data-close]'))b.onclick=()=>dialog.close();dialog.querySelector('[data-return]').onclick=()=>{dialog.close();$('coopReturnRoom').click()}}
 const players=coop.players.slice().sort((a,b)=>(b.damage||0)-(a.damage||0)),damage=players.reduce((n,p)=>n+(p.damage||0),0),kills=players.reduce((n,p)=>n+(p.kills||0),0),root=$('coopReportBody');root.replaceChildren();
 $('coopReportSubtitle').textContent=(lives<=0?'Defeat':'Battle ended')+' · '+(coop.cleared||0)+' waves cleared';
 dialog.dataset.outcome=lives<=0?'defeat':'complete';
 const totals=reportMetrics(root,[['Waves cleared',reportValue(coop.cleared||0)],['Lives remaining',reportValue(lives)],['Team damage',reportValue(damage)],['Team kills',reportValue(kills)]]);totals.classList.add('report-key-metrics');
 const title=recordCell(root,'h3','Allied commanders');title.className='report-section-title';
 for(const p of players){const card=document.createElement('div');card.className='report-player';const head=document.createElement('div');head.className='report-player-head';const name=recordCell(head,'strong',coopName(p.slot)+(p.slot===coop.slot?' · You':''));recordCell(head,'small',p.connected?'Connected':'Disconnected');card.append(head);reportBar(card,'Damage dealt',p.damage||0,damage,'#77bbd9',damage?' · '+Math.round((p.damage||0)/damage*100)+'%':'');reportMetrics(card,[['Enemies defeated',reportValue(p.kills||0)],['Boss kills',reportValue(p.bossKills||0)],['Structures remaining',reportValue(grid.filter(t=>t&&(t.owner??0)===p.slot).length)]]);root.append(card)}
 dialog.querySelector('[data-return]').hidden=mpGuest()||$('coopReturnRoom').hidden;
 if(!dialog.open)dialog.showModal();
}
function showBattleResult(r,note='Saved battle record.'){
 $('battleResults').dataset.outcome=r.won?'victory':r.lives<=0?'defeat':'complete';$('battleResults').dataset.realm=r.mode==='abyss'?'abyss':'aetheris';$('resultTitle').textContent=r.won?'Victory!':r.lives<=0?'Defeat':'Battle ended';$('resultSubtitle').textContent=r.mode==='abyss'?'B'+(r.rankFloor||abyssTier)+' · '+r.wave+' waves cleared':(challengeResolve(r.challenge)?.name||recordMaps[r.map])+' · '+recordDiff[r.difficulty]+' · '+r.wave+' waves cleared';
 const medal=challengeMedal(r);$('resultMedal').hidden=!medal;$('resultMedal').textContent=medal?medal+' medal earned':'';$('resultMedal').dataset.medal=medal.toLowerCase();const root=$('resultStats');renderBattleSummary(root,r);
 $('resultBest').textContent=r.bestTower+' · '+recordNumber(r.bestDamage)+' damage';$('resultType').textContent=r.topType+' · '+recordNumber(r.topTypeDamage)+' combined damage';const list=$('resultDamageList');renderResultTowerBars(list,r.types||[]);if(typeof analyticsResult==='function')analyticsResult(r);if(typeof renderDeathRecap==='function')renderDeathRecap($('resultStats'),r.tactical,r.lives<=0);$('resultNote').textContent=note;rankReportDisplayed=r;renderRankPublication(r);if(!$('battleResults').open)$('battleResults').showModal();
}
// Signed-in account boards: client-reported, not server-verified.
let globalLeaderRequest=0,globalRealm='normal',rankPublishing=false,rankReportDisplayed=null;
const rankPublication=new WeakMap();
function renderRankPublication(r){
 const button=$('resultPublishScore'),status=$('resultPublishStatus'),uid=accountUser?.id;
 const eligible=!!(r&&r===lastBattleResult&&r.accountRankEligible&&r.wave>0);
 const state=eligible&&uid?rankPublication.get(r):null;
 const own=state?.uid===uid?state:null;
 button.hidden=!eligible||!uid||own?.phase==='done'||own?.phase==='pending'||(!own&&accountRankAutoEnabled(uid));
 button.disabled=own?.phase==='pending'||rankPublishing;
 button.textContent=own?.phase==='error'?'Retry leaderboard sync':'Publish global score';
 status.textContent=own?.message||(eligible&&uid&&accountRankAutoEnabled(uid)?'Global leaderboard sync pending…':'');
}
function rankSetPublication(r,uid,phase,message){rankPublication.set(r,{uid,phase,message});if(rankReportDisplayed===r)renderRankPublication(r)}
function accountRankEligible(group){if(advanced.unlimitedGold)return false;
 if(abyssActive())return abyssVariant.kind==='standard'&&abyssAscension===0&&!grid.some(t=>t?.masteryStyle);
 if(challengeKey||!['campaign','endless','hardcore'].includes(gameMode))return false;
 if(gameMode==='campaign')return group.group==='standard';
 const defaults={...advancedDefaults(),mobHP:difficultyDefaultPercent(difficulty)};
 return gameOptions.enemyPercent===difficultyDefaultPercent(difficulty)&&gameOptions.resourcePercent===100&&gameOptions.randomTrials===(difficulty!=='easy')&&Object.keys(defaults).every(k=>advanced[k]===defaults[k]);
}
// Default on for signed-in players; respect any explicit opt-out stored on this device.
function accountRankAutoEnabled(uid=accountUser?.id){try{return !!uid&&localStorage.getItem('aetheris-public-score-opt-in:'+uid)!=='0'}catch{return false}}
function accountRankAuto(r){if(!r.accountRankEligible||r.wave<1)return;if(accountRankAutoEnabled())void publishAccountBest(r,true);else if(!accountUser&&accountBoot)accountBoot.then(()=>{if(r===lastBattleResult&&accountRankAutoEnabled())void publishAccountBest(r,true)}).catch(()=>{})}
function accountMetricReport(r){
 const n=x=>Math.max(0,Math.min(Number.MAX_SAFE_INTEGER,Math.floor(Number(x)||0)));
 const elapsed=Math.max(1,Math.ceil(r.seconds*1000));
 const report={mode:r.mode,map:r.map,difficulty:r.difficulty,rankFloor:r.rankFloor||0,wave:r.wave,won:!!r.won,elapsed_ms:elapsed,bestTower:r.bestTower||'—',topType:r.topType||'—',milestones:{}};
 for(const key of ['damage','bestDamage','kills','bossKills','built','upgraded','earned','gold','topTypeDamage','spent','income','lives','leaks','launched','initialGold','initialLives','killGold','waveGold','refunds'])report[key]=n(r[key]);
 report.combat=n(r.combat*1000);report.types=(r.types||[]).slice(0,40).map(t=>({name:String(t.name||'—').slice(0,100),value:n(t.value)}));
 for(const target of [30,50,100,150,300]){const time=r.milestones?.[target];if(Number.isSafeInteger(time)&&time>0&&time<=elapsed&&target<=r.wave)report.milestones[target]=time}
 return report;
}
async function publishAccountBest(r,automatic=false){
 const status=$('resultPublishStatus'),button=$('resultPublishScore');
 if(!r||r!==lastBattleResult||!r.accountRankEligible||r.wave<1||rankPublishing)return;
 const previous=rankPublication.get(r);if(previous?.uid===accountUser?.id&&previous.phase==='done')return;
 if(!accountUser||!accountClient){status.textContent='Sign in before publishing a score.';return}
 if(!automatic&&!accountRankAutoEnabled()&&!confirm('Publish your player name and battle statistics to the account leaderboard? This result is not server-verified.'))return;
 const uid=accountUser.id;rankPublishing=true;rankSetPublication(r,uid,'pending','Syncing with global leaderboard…');
 try{
  const {data,error}=await accountClient.rpc('aetheris_publish_account_metrics',{p_report:accountMetricReport(r)});
  if(error)throw error;if(accountUser?.id!==uid||lastBattleResult!==r)return;
  rankSetPublication(r,uid,'done',data?'✓ Global leaderboard synced · '+data+' category personal bests updated.':'✓ Global leaderboard synced · Your existing personal bests are higher or equal.');
 }catch(e){if(accountUser?.id===uid&&lastBattleResult===r)rankSetPublication(r,uid,'error','Leaderboard sync failed: '+(e.message||'Network error'))}
 finally{rankPublishing=false;if(rankReportDisplayed===r)renderRankPublication(r)}
}
const accountTimeMetrics=new Set(['victory','wave30','wave50','wave100','wave150','wave300','combat']);
function accountRankFilters(){
 const metric=$('leaderRankMetric'),abyss=globalRealm==='abyss';
 for(const option of metric.options){const disabled=abyss?option.value==='victory':['floor','wave30'].includes(option.value);option.hidden=disabled;option.disabled=disabled}
 if(metric.selectedOptions[0]?.disabled)metric.value='wave';
 $('leaderFloorLabel').hidden=!abyss;
 const map=$('leaderRankMap');for(const option of map.options){option.disabled=abyss&&['labyrinth','siege'].includes(option.value);option.hidden=option.disabled}
 if(map.selectedOptions[0]?.disabled)map.value='all';
 const difficulty=$('leaderRankDifficulty');for(const option of difficulty.options){option.disabled=abyss&&!['all','normal'].includes(option.value);option.hidden=option.disabled}
 if(difficulty.selectedOptions[0]?.disabled)difficulty.value='all';
 return {p_realm:globalRealm,p_metric:metric.value,p_map:map.value,p_difficulty:difficulty.value,p_floor:abyss?Number($('leaderRankFloor').value):0};
}
function accountRankValue(value,metric){if(accountTimeMetrics.has(metric))return recordDuration(value/1000)+'.'+String(value%1000).padStart(3,'0');if(metric==='floor')return 'B'+value;return recordNumber(value)}
function showAccountRankReport(row){
 const q=row.report;if(!q)return;
 const r={...q,seconds:q.elapsed_ms/1000,combat:q.combat/1000,bestTower:q.bestTower||'—',topType:q.topType||'—',types:Array.isArray(q.types)?q.types:[],challenge:'',accountRankEligible:false};
 $('globalLeaderboardDialog').close();
 showBattleResult(r,'Published account battle report · '+row.player_name+' · Unverified.');
 if(!r.types.length){const list=$('resultDamageList');list.replaceChildren();const li=document.createElement('li');recordCell(li,'span','No damage breakdown available');list.append(li);}
 if(Object.keys(q.milestones||{}).length){const root=$('resultStats');for(const [target,time] of Object.entries(q.milestones)){const el=document.createElement('div');recordCell(el,'small','Wave '+target+' time');recordCell(el,'strong',accountRankValue(time,'wave'+target));root.append(el)}}
}
async function renderGlobalLeaderboard(){
 const request=++globalLeaderRequest,uid=accountUser?.id,rows=$('leaderGlobalRows'),status=$('leaderGlobalStatus');
 rows.replaceChildren();$('leaderNormalRealm').setAttribute('aria-pressed',String(globalRealm==='normal'));$('leaderAbyssRealm').setAttribute('aria-pressed',String(globalRealm==='abyss'));
 $('globalLeaderboardDialog').dataset.realm=globalRealm;const filters=accountRankFilters(),metric=filters.p_metric;$('leaderRankValueHeading').textContent=accountTimeMetrics.has(metric)?'Time':'Record';$('leaderAccountTools').hidden=!uid;$('leaderGlobalLogin').hidden=!!uid;$('leaderAutoPublish').checked=accountRankAutoEnabled(uid);
 if(!uid||!accountClient){status.textContent='Sign in to view and participate in the global leaderboard.';return}
 status.textContent='Loading account rankings…';
 try{const {data,error}=await accountClient.rpc('aetheris_account_metric_board',filters);if(error)throw error;if(request!==globalLeaderRequest||accountUser?.id!==uid)return;
 for(const r of data||[]){const tr=document.createElement('tr');if(r.is_you)tr.className='rank-you';recordCell(tr,'td',r.rank_no);const name=recordCell(tr,'td','');if(r.report){const link=recordCell(name,'button',r.player_name+(r.is_you?' · You':''));link.type='button';link.className='rank-report-link';link.title='View published battle report';link.onclick=()=>showAccountRankReport(r)}else name.textContent=r.player_name+(r.is_you?' · You':'');if(metric==='bestDamage'&&r.report)recordCell(name,'small',r.report.bestTower);if(metric==='topTypeDamage'&&r.report)recordCell(name,'small',r.report.topType);recordCell(tr,'td',accountRankValue(r.value,metric));const context=recordCell(tr,'td',globalRealm==='abyss'?'B'+r.floor+' · '+(recordMaps[r.map]||r.map):(recordMaps[r.map]||r.map)+' · '+(recordDiff[r.difficulty]||r.difficulty));recordCell(context,'small','Wave '+r.waves+(r.report?.mode?' · '+r.report.mode:''));rows.append(tr)}
 status.textContent=data?.length?data.length+' players · '+(['victory','wave30','wave50','wave100','wave150','wave300'].includes(metric)?'fastest first':'highest first'):'No published scores yet. Finish an eligible battle or claim Descent loot to submit your results.';
 }catch(e){if(request===globalLeaderRequest)status.textContent='Rankings unavailable: '+(e.message||'Network error')}
}
function openGlobalLeaderboard(realm){globalRealm=realm==='abyss'?'abyss':'normal';const d=$('globalLeaderboardDialog');if(!d.open)d.showModal();void renderGlobalLeaderboard();if(!accountUser&&accountBoot)accountBoot.then(()=>{if(d.open)void renderGlobalLeaderboard()}).catch(()=>{})}
function initRecords(){
 const cards=$('challengeCards'),all={['daily-'+challengePeriod('daily')]:challengeResolve('daily-'+challengePeriod('daily')),['weekly-'+challengePeriod('weekly')]:challengeResolve('weekly-'+challengePeriod('weekly')),...fixedChallenges};
 const rank={Bronze:1,Silver:2,Gold:3,Platinum:4},records=recordsRead();
 function drawChallenges(){cards.replaceChildren();const filter=$('challengeCategory').value,folders={};for(const [category,label] of [['Featured','Daily & weekly'],['Combat','Combat challenges'],['Strategy','Strategy challenges'],['Fun','Fun challenges'],['Chaos','Chaotic challenges']]){if(filter!=='all'&&filter!==category)continue;const folder=document.createElement('details');folder.className='challenge-folder';folder.open=filter!=='all';const summary=recordCell(folder,'summary',label+' · '+Object.values(all).filter(c=>c.category===category).length);const grid=document.createElement('div');grid.className='challenge-grid';folder.append(grid);cards.append(folder);folders[category]=grid}for(const [key,c] of Object.entries(all)){if(filter!=='all'&&c.category!==filter)continue;const card=document.createElement('article');card.dataset.category=c.category;recordCell(card,'small',c.category+' · '+c.waves+' waves');recordCell(card,'b',c.name);recordCell(card,'p',c.description);const best=records.filter(r=>r.challenge===key).sort((a,b)=>(rank[challengeMedal(b)]||0)-(rank[challengeMedal(a)]||0)||b.wave-a.wave)[0],medal=best?challengeMedal(best):'';const badge=recordCell(card,'span',medal?medal+' medal · '+best.wave+' waves':best?'Best: '+best.wave+' waves':'Not yet completed');badge.className='challenge-medal';badge.dataset.medal=medal.toLowerCase();const btn=document.createElement('button');btn.type='button';btn.className='action primary';btn.textContent='Play challenge';btn.onclick=()=>challengeLaunch(key);card.append(btn);folders[c.category]?.append(card)}}
 $('challengeCategory').onchange=drawChallenges;drawChallenges();
 $('leaderboardMenu').onclick=()=>openGlobalLeaderboard('normal');
 $('abyssGlobalLeaderboardOpen').onclick=()=>openGlobalLeaderboard('abyss');
 $('leaderNormalRealm').onclick=()=>openGlobalLeaderboard('normal');$('leaderAbyssRealm').onclick=()=>openGlobalLeaderboard('abyss');
 $('leaderGlobalClose').onclick=()=>$('globalLeaderboardDialog').close();
 $('globalLeaderboardDialog').addEventListener('close',()=>{globalLeaderRequest++});
 $('leaderGlobalLogin').onclick=()=>{$('globalLeaderboardDialog').close();window.openAetherisAccount?.('login')};
 $('leaderAutoPublish').onchange=()=>{if(!accountUser)return;try{localStorage.setItem('aetheris-public-score-opt-in:'+accountUser.id,$('leaderAutoPublish').checked?'1':'0')}catch{$('leaderAutoPublish').checked=false;$('leaderGlobalStatus').textContent='Could not save your preference.'}};
 $('leaderGlobalRefresh').onclick=renderGlobalLeaderboard;for(const id of ['leaderRankMetric','leaderRankMap','leaderRankDifficulty','leaderRankFloor'])$(id).onchange=renderGlobalLeaderboard;
 $('resultPublishScore').onclick=()=>publishAccountBest(lastBattleResult);
 $('resultGlobalLeaderboard').onclick=()=>{$('battleResults').close();openGlobalLeaderboard(lastBattleResult?.mode==='abyss'?'abyss':'normal')};
 $('resultClose').onclick=()=>$('battleResults').close();$('battleResultsOpen').onclick=()=>{if(lastBattleResult)showBattleResult(lastBattleResult)};$('resultLeaderboard').onclick=()=>{$('battleResults').close();$('progressOpen').click();$('playerProfileDialog').querySelector('[data-profile-tab="history"]').click()};
 if(lobbyVisible&&mapParams.get('leaderboard')==='1')queueMicrotask(()=>{if(mapParams.get('localRecords')==='1'){$('progressOpen').click();$('playerProfileDialog').querySelector('[data-profile-tab="history"]').click()}else openGlobalLeaderboard('normal')});
}

