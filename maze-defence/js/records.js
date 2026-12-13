// Battle records are stored locally; no server or global ranking is implied.
const recordKey='maze-battle-records-v1';
let battleRecord=null,lastBattleResult=null;
const recordMaps={frontier:'Frontier',crossroads:'Crossroads',triad:'Triad',citadel:'Citadel',labyrinth:'Labyrinth',siege:'Siege'};
const recordDiff={easy:'Easy',normal:'Medium',hard:'Hard',nightmare:'Veteran'};
function recordsRead(){try{const a=JSON.parse(localStorage.getItem(recordKey)||'[]');return Array.isArray(a)?a.filter(x=>x&&typeof x==='object'):[]}catch{return []}}
function recordReset(){battleRecord={snapshotId:globalThis.crypto?.randomUUID?.(),started:performance.now(),combat:0,kills:0,bossKills:0,leaks:0,killGold:0,waveGold:0,income:0,spent:0,refunds:0,built:0,upgraded:0,bestDamage:0,bestTower:'—',cleared:0,finished:false,initialGold:0,initialLives:0};lastBattleResult=null;if($('battleResultsOpen'))$('battleResultsOpen').hidden=true;if($('battleResults')?.open)$('battleResults').close()}
function recordInitial(){if(battleRecord){battleRecord.initialGold=gold;battleRecord.initialLives=lives}}
function recordSolo(){return !!battleRecord&&!mapParams.has('mp')&&!lobbyVisible}
function recordDamage(source){if(!recordSolo()||!source||!(source.damageDone>battleRecord.bestDamage))return;battleRecord.bestDamage=source.damageDone;battleRecord.bestTower=stats(source).name||defs[source.type].name}
function recordKill(e,reward){if(!recordSolo())return;battleRecord.kills++;if(species[e.kind].boss)battleRecord.bossKills++;battleRecord.killGold+=reward}
function recordLeak(){if(recordSolo())battleRecord.leaks++}
function recordRewards(total,income){if(!recordSolo())return;battleRecord.waveGold+=total-income;battleRecord.income+=income;battleRecord.cleared=wave}
function recordConstruction(kind,amount){if(!recordSolo())return;const r=battleRecord;if(kind==='build'){r.built++;r.spent+=amount}if(kind==='upgrade'){r.upgraded++;r.spent+=amount}if(kind==='sell')r.refunds+=amount}
function recordUndo(a){if(!recordSolo())return;const r=battleRecord;if(a.label.startsWith('Build ')){r.built--;r.spent+=a.goldDelta}else if(a.label.startsWith('Upgrade ')){r.upgraded--;r.spent+=a.goldDelta}else if(a.label.startsWith('Sell '))r.refunds-=a.goldDelta}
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
 const r=battleRecord;if(!recordSolo()||r.finished||wave<1||gameMode==='sandbox')return;r.finished=true;runForgetCompleted();
 const group=recordGroup(),types=Object.entries(damageTotals).sort((a,b)=>b[1]-a[1]);const won=lives>0&&over&&wave>=campaignLimit()&&challengeGoalMet();
 const result={...group,rankFloor:abyssActive()?abyssTier:0,accountRankEligible:accountRankEligible(group),date:new Date().toISOString(),map:mapId,difficulty,mode:gameMode,won,wave:r.cleared,launched:wave,seconds:(performance.now()-r.started)/1000,combat:r.combat,damage:types.reduce((n,x)=>n+x[1],0),earned:r.killGold+r.waveGold+r.income,killGold:r.killGold,waveGold:r.waveGold,income:r.income,gold,lives,initialLives:r.initialLives,initialGold:r.initialGold,kills:r.kills,bossKills:r.bossKills,leaks:r.leaks,spent:r.spent,refunds:r.refunds,built:r.built,upgraded:r.upgraded,bestTower:r.bestTower,bestDamage:r.bestDamage,topType:types[0]?defs[types[0][0]]?.name||types[0][0]:'—',topTypeDamage:types[0]?.[1]||0,types:types.map(([k,v])=>({name:defs[k]?.name||k,value:v}))};
 if(abyssActive()){lastBattleResult=result;const note=abyssReward(result);profileRecordLocal(result);$('battleResultsOpen').hidden=false;showBattleResult(result,note);if(casualQueue(result))$('resultNote').textContent+=' · Casual cloud sync queued.';accountRankAuto(result);return}
 lastBattleResult=result;profileRecordLocal(result);let saved=true;try{localStorage.setItem(recordKey,JSON.stringify([result,...recordsRead()].slice(0,500)))}catch{saved=false}
 $('battleResultsOpen').hidden=false;showBattleResult(result,saved?'Saved as a personal, unverified record on this browser.':'Result could not be saved in this browser.');if(casualQueue(result))$('resultNote').textContent+=' · Casual cloud sync queued.';accountRankAuto(result);
}
function recordStep(dt){if(!recordSolo()||battleRecord.finished)return;if(active)battleRecord.combat+=dt;if(over)recordFinish()}
function recordCell(parent,tag,value){const el=document.createElement(tag);el.textContent=value;parent.append(el);return el}
function showBattleResult(r,note='Saved battle record.'){
 $('resultTitle').textContent=r.won?'Victory!':'Battle ended';$('resultSubtitle').textContent=abyssActive()?'B'+abyssTier+' · '+abyssFloor.name+' · '+r.wave+' waves cleared':(challengeResolve(r.challenge)?.name||recordMaps[r.map])+' · '+recordDiff[r.difficulty]+' · '+r.wave+' waves cleared';
 const medal=challengeMedal(r);$('resultMedal').hidden=!medal;$('resultMedal').textContent=medal?medal+' medal earned':'';$('resultMedal').dataset.medal=medal.toLowerCase();const root=$('resultStats');root.replaceChildren();for(const [label,v] of [['Time taken',recordDuration(r.seconds)],['Combat time',recordDuration(r.combat)],['Waves cleared',r.wave],['Lives left',r.lives],['Enemies defeated',recordNumber(r.kills)],['Bosses defeated',r.bossKills],['Enemies leaked',r.leaks],['Total damage',recordNumber(r.damage)],['Gold earned',recordNumber(r.earned)+' G'],['Gold remaining',recordNumber(r.gold)+' G'],['Gold spent (build/upgrade)',recordNumber(r.spent)+' G'],['Kill rewards',recordNumber(r.killGold)+' G'],['Wave rewards',recordNumber(r.waveGold)+' G'],['Passive income',recordNumber(r.income)+' G'],['Sell refunds',recordNumber(r.refunds)+' G'],['Structures built',r.built],['Upgrades',r.upgraded]]){const el=document.createElement('div');recordCell(el,'small',label);recordCell(el,'strong',v);root.append(el)}
 $('resultBest').textContent=r.bestTower+' · '+recordNumber(r.bestDamage)+' damage';$('resultType').textContent=r.topType+' · '+recordNumber(r.topTypeDamage)+' combined damage';const list=$('resultDamageList');list.replaceChildren();for(const row of (r.types||[]).slice(0,8)){const el=document.createElement('li');recordCell(el,'span',row.name);recordCell(el,'b',recordNumber(row.value));list.append(el)}$('resultNote').textContent=note;const publish=$('resultPublishScore');publish.hidden=!(r===lastBattleResult&&r.accountRankEligible&&r.wave>0);publish.disabled=false;$('resultPublishStatus').textContent='';if(!$('battleResults').open)$('battleResults').showModal();
}
function renderLeaderboard(){
 const scope=$('leaderScope').value,map=$('leaderMap').value,diff=$('leaderDifficulty').value,metric=$('leaderMetric').value;let a=recordsRead().filter(r=>(scope==='all'||r.group===scope||r.challenge===scope)&&(map==='all'||r.map===map)&&(diff==='all'||r.difficulty===diff));
 if(metric==='seconds')a=a.filter(r=>r.won);a.sort((x,y)=>metric==='seconds'?x.seconds-y.seconds:(Number(y[metric])||0)-(Number(x[metric])||0)||y.wave-x.wave||x.seconds-y.seconds);
 const rows=$('leaderRows');rows.replaceChildren();for(const [i,r] of a.slice(0,30).entries()){const tr=document.createElement('tr');recordCell(tr,'td',i+1);const cell=recordCell(tr,'td',challengeResolve(r.challenge)?.name||recordMaps[r.map]||r.map);recordCell(cell,'small',(recordDiff[r.difficulty]||r.difficulty)+' · '+r.group+' · '+(r.won?'Victory':'Ended')+' · '+r.wave+' waves');recordCell(tr,'td',metric==='seconds'?recordDuration(r.seconds):recordNumber(r[metric]));const td=document.createElement('td'),btn=document.createElement('button');btn.className='action';btn.type='button';btn.textContent='View';btn.onclick=()=>showBattleResult(r);td.append(btn);tr.append(td);rows.append(tr)}$('leaderEmpty').hidden=a.length>0;$('leaderCount').textContent=a.length+' recorded battles'+(metric==='seconds'?' · victories only':'');
}
// Public global board: read-only verified server output. No browser submission endpoint.
let globalLeaderRequest=0,globalRealm='normal',rankPublishing=false;
function accountRankEligible(group){
 if(abyssActive())return true;
 if(challengeKey||!['campaign','endless','hardcore'].includes(gameMode))return false;
 if(gameMode==='campaign')return group.group==='standard';
 const defaults={...advancedDefaults(),mobHP:difficultyDefaultPercent(difficulty)};
 return gameOptions.enemyPercent===difficultyDefaultPercent(difficulty)&&gameOptions.resourcePercent===100&&gameOptions.randomTrials===(difficulty!=='easy')&&Object.keys(defaults).every(k=>advanced[k]===defaults[k]);
}
function accountRankAutoEnabled(uid=accountUser?.id){try{return !!uid&&localStorage.getItem('aetheris-public-score-opt-in:'+uid)==='1'}catch{return false}}
function accountRankAuto(r){if(accountRankAutoEnabled()&&r.accountRankEligible&&r.wave>0)void publishAccountBest(r,true)}
async function publishAccountBest(r,automatic=false){
 const status=$('resultPublishStatus'),button=$('resultPublishScore');
 if(!r||r!==lastBattleResult||!r.accountRankEligible||r.wave<1||rankPublishing)return;
 if(!accountUser||!accountClient){status.textContent='Sign in before publishing a score.';return}
 if(!automatic&&!accountRankAutoEnabled()&&!confirm('Publish your player name and best wave score to the account leaderboard? This result is not server-verified.'))return;
 const uid=accountUser.id;rankPublishing=true;button.disabled=true;status.textContent='Publishing account score…';
 try{
  const {data,error}=await accountClient.rpc('aetheris_publish_account_best',{p_realm:r.mode==='abyss'?'abyss':'normal',p_waves:r.wave,p_floor:r.rankFloor||0,p_map:r.map,p_difficulty:r.difficulty});
  if(error)throw error;if(accountUser?.id!==uid||lastBattleResult!==r)return;
  status.textContent=data?'New global personal best published.':'Your existing global best is higher or equal.';
 }catch(e){if(accountUser?.id===uid&&lastBattleResult===r)status.textContent='Could not publish score. Retry: '+(e.message||'Network error')}
 finally{rankPublishing=false;if(lastBattleResult===r)button.disabled=false}
}
async function renderGlobalLeaderboard(){
 const request=++globalLeaderRequest,uid=accountUser?.id,rows=$('leaderGlobalRows'),status=$('leaderGlobalStatus');
 rows.replaceChildren();$('leaderNormalRealm').setAttribute('aria-pressed',String(globalRealm==='normal'));$('leaderAbyssRealm').setAttribute('aria-pressed',String(globalRealm==='abyss'));
 $('globalLeaderboardDialog').dataset.realm=globalRealm;$('leaderAccountTools').hidden=!uid;$('leaderGlobalLogin').hidden=!!uid;$('leaderAutoPublish').checked=accountRankAutoEnabled(uid);
 if(!uid||!accountClient){status.textContent='Sign in to view and participate in the global leaderboard.';return}
 status.textContent='Loading account rankings…';
 try{const {data,error}=await accountClient.rpc('aetheris_account_leaderboard',{p_realm:globalRealm});if(error)throw error;if(request!==globalLeaderRequest||accountUser?.id!==uid)return;
 for(const r of data||[]){const tr=document.createElement('tr');if(r.is_you)tr.className='rank-you';recordCell(tr,'td',r.rank_no);recordCell(tr,'td',r.player_name+(r.is_you?' · You':''));recordCell(tr,'td',recordNumber(r.waves));recordCell(tr,'td',globalRealm==='abyss'?'B'+r.floor+' · '+(recordMaps[r.map]||r.map):(recordMaps[r.map]||r.map)+' · '+(recordDiff[r.difficulty]||r.difficulty));rows.append(tr)}
 status.textContent=data?.length?data.length+' players · highest wave first':'No published scores yet. Finish a battle or descent and publish your result.';
 }catch(e){if(request===globalLeaderRequest)status.textContent='Rankings unavailable: '+(e.message||'Network error')}
}
function openGlobalLeaderboard(realm){globalRealm=realm==='abyss'?'abyss':'normal';const d=$('globalLeaderboardDialog');if(!d.open)d.showModal();void renderGlobalLeaderboard();if(!accountUser&&accountBoot)accountBoot.then(()=>{if(d.open)void renderGlobalLeaderboard()}).catch(()=>{})}
function initRecords(){
 const cards=$('challengeCards'),all={['daily-'+challengePeriod('daily')]:challengeResolve('daily-'+challengePeriod('daily')),['weekly-'+challengePeriod('weekly')]:challengeResolve('weekly-'+challengePeriod('weekly')),...fixedChallenges};
 const rank={Bronze:1,Silver:2,Gold:3,Platinum:4},records=recordsRead(),select=$('leaderScope');
 for(const key of new Set([...Object.keys(all),...records.map(r=>r.challenge).filter(Boolean)])){const c=challengeResolve(key);if(c&&![...select.options].some(o=>o.value===key)){const o=document.createElement('option');o.value=key;o.textContent=c.name+(key.startsWith('daily-')||key.startsWith('weekly-')?' · '+key.slice(key.indexOf('-')+1):'');select.append(o)}}
 function drawChallenges(){cards.replaceChildren();const filter=$('challengeCategory').value,folders={};for(const [category,label] of [['Featured','Daily & weekly'],['Combat','Combat challenges'],['Strategy','Strategy challenges'],['Fun','Fun challenges'],['Chaos','Chaotic challenges']]){if(filter!=='all'&&filter!==category)continue;const folder=document.createElement('details');folder.className='challenge-folder';folder.open=filter!=='all';const summary=recordCell(folder,'summary',label+' · '+Object.values(all).filter(c=>c.category===category).length);const grid=document.createElement('div');grid.className='challenge-grid';folder.append(grid);cards.append(folder);folders[category]=grid}for(const [key,c] of Object.entries(all)){if(filter!=='all'&&c.category!==filter)continue;const card=document.createElement('article');card.dataset.category=c.category;recordCell(card,'small',c.category+' · '+c.waves+' waves');recordCell(card,'b',c.name);recordCell(card,'p',c.description);const best=records.filter(r=>r.challenge===key).sort((a,b)=>(rank[challengeMedal(b)]||0)-(rank[challengeMedal(a)]||0)||b.wave-a.wave)[0],medal=best?challengeMedal(best):'';const badge=recordCell(card,'span',medal?medal+' medal · '+best.wave+' waves':best?'Best: '+best.wave+' waves':'Not yet completed');badge.className='challenge-medal';badge.dataset.medal=medal.toLowerCase();const btn=document.createElement('button');btn.type='button';btn.className='action primary';btn.textContent='Play challenge';btn.onclick=()=>challengeLaunch(key);card.append(btn);folders[c.category]?.append(card)}}
 $('challengeCategory').onchange=drawChallenges;drawChallenges();
 for(const id of ['leaderScope','leaderMap','leaderDifficulty','leaderMetric'])$(id).onchange=renderLeaderboard;
 $('leaderGlobalTab').onclick=()=>openGlobalLeaderboard('normal');$('leaderLocalTab').onclick=renderLeaderboard;
 $('abyssGlobalLeaderboardOpen').onclick=()=>openGlobalLeaderboard('abyss');
 $('leaderNormalRealm').onclick=()=>openGlobalLeaderboard('normal');$('leaderAbyssRealm').onclick=()=>openGlobalLeaderboard('abyss');
 $('leaderGlobalClose').onclick=()=>$('globalLeaderboardDialog').close();
 $('globalLeaderboardDialog').addEventListener('close',()=>{globalLeaderRequest++});
 $('leaderGlobalLogin').onclick=()=>{$('globalLeaderboardDialog').close();window.openAetherisAccount?.('login')};
 $('leaderAutoPublish').onchange=()=>{if(!accountUser)return;try{localStorage.setItem('aetheris-public-score-opt-in:'+accountUser.id,$('leaderAutoPublish').checked?'1':'0')}catch{$('leaderAutoPublish').checked=false;$('leaderGlobalStatus').textContent='Could not save your preference.'}};
 $('leaderGlobalRefresh').onclick=renderGlobalLeaderboard;
 $('resultPublishScore').onclick=()=>publishAccountBest(lastBattleResult);
 $('resultGlobalLeaderboard').onclick=()=>{$('battleResults').close();openGlobalLeaderboard(lastBattleResult?.mode==='abyss'?'abyss':'normal')};
 $('leaderboardMenu').addEventListener('toggle',()=>{if($('leaderboardMenu').open)renderLeaderboard()});
 $('resultClose').onclick=()=>$('battleResults').close();$('battleResultsOpen').onclick=()=>{if(lastBattleResult)showBattleResult(lastBattleResult)};$('resultLeaderboard').onclick=()=>{const u=new URL(location.pathname,location.href);u.searchParams.set(abyssActive()?'abyss':'leaderboard','1');if(!abyssActive())u.searchParams.set('localRecords','1');location.assign(u.href)};
 if(lobbyVisible&&mapParams.get('leaderboard')==='1'){$('leaderboardMenu').open=true}
 renderLeaderboard();
}
