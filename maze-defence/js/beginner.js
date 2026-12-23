// A separate onboarding path; normal custom battles are unchanged.
const beginnerBattle=mapParams.get('beginner')==='1'&&!mapParams.has('mp')&&mapParams.get('lobby')!=='1';
let beginnerEnabled=beginnerBattle,beginnerAllTowers=false,beginnerTips=true;
function initQuickPlay(){
 const draft={difficulty:'easy',map:'frontier',enemies:50,hp:50,gold:100,trials:false,random:true,tips:false,infiniteGold:false,infiniteLives:false};
 const get=id=>$(id);for(const [id,v] of Object.entries(mapFactories))get('mainQuickMap').add(new Option(v.factory(v.size).name,id));get('mainQuickMap').onchange=()=>{draft.map=get('mainQuickMap').value;renderQuick()};for(const [id,k] of [['quickInfiniteGold','infiniteGold'],['quickInfiniteLives','infiniteLives']])get(id).onclick=()=>{draft[k]=!draft[k];renderQuick()};const groups=[['quickDifficulty','data-quick-diff','difficulty'],['quickSides','data-quick-map','map']];
 function renderQuick(){for(const [id,attr,k] of groups)for(const b of get(id).querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.getAttribute(attr)===draft[k]));for(const [id,k] of [['quickEnemies','enemies'],['quickHP','hp'],['quickGold','gold']]){get(id).value=draft[k];get(id+'Value').textContent=draft[k]+'%'}get('quickTrials').checked=draft.trials;draft.basePreference=defenderChoices(draft.map).includes(draft.basePreference)?draft.basePreference:'random';positionButtons(get('quickRandom'),draft.map,draft.basePreference);get('mainQuickMap').value=draft.map;get('mainQuickMapInfo').textContent=setupMapPreview(get('mainQuickPreview'),draft.map,draft.basePreference);for(const [id,k,label] of [['quickInfiniteGold','infiniteGold','Unlimited gold'],['quickInfiniteLives','infiniteLives','Unlimited lives']]){get(id).setAttribute('aria-pressed',String(draft[k]));get(id).textContent='∞ '+label+' · '+(draft[k]?'ON':'OFF')}get('quickGold').disabled=draft.infiniteGold;get('quickTips').checked=draft.tips;get('quickRandomRow').hidden=!defenderChoices(draft.map).length;get('quickSummary').textContent=(({frontier:'1 active cave · 1 keep',crossroads:'2 active caves · 1 keep',triad:'2 active caves · 1 keep',citadel:'4 entrances · central castle'})[draft.map]??get('mainQuickMapInfo').textContent)+' · '+({easy:'Easy',normal:'Medium',hard:'Hard',nightmare:'Veteran'})[draft.difficulty]+' · 50 waves'}
 for(const [id,attr,k] of groups)for(const b of get(id).querySelectorAll('button'))b.onclick=()=>{draft[k]=b.getAttribute(attr);if(k==='difficulty'){draft.enemies=draft.hp=difficultyDefaultPercent(draft.difficulty);draft.trials=draft.difficulty!=='easy'}renderQuick()};
 for(const [id,k] of [['quickEnemies','enemies'],['quickHP','hp'],['quickGold','gold']])get(id).oninput=()=>{draft[k]=Number(get(id).value);renderQuick()};
 for(const [id,k] of [['quickTrials','trials'],['quickTips','tips']])get(id).onchange=()=>{draft[k]=get(id).checked;renderQuick()};
 get('quickRandom').onchange=()=>{draft.basePreference=get('quickRandom').value;draft.random=draft.basePreference==='random';renderQuick()};
 get('quickStart').onclick=()=>{const u=new URL(location.pathname,location.href);const base=chooseDefender(draft.map,draft.basePreference);for(const [k,v] of Object.entries({battle:'1',beginner:draft.tips?'1':'0',map:draft.map,mode:'campaign',difficulty:draft.difficulty,enemies:draft.enemies,resources:draft.gold,random:draft.random?'1':'0',base,trials:draft.trials?'1':'0',adv_mobHP:draft.hp,adv_unlimitedGold:draft.infiniteGold?'1':'0',adv_lives:draft.infiniteLives?'Unlimited':'Default'}))u.searchParams.set(k,v);location.assign(u.href)};
 renderQuick();
}
function beginnerGuide(){ $('beginnerGuide').showModal() }
function initBeginner(){
 initQuickPlay();$('quickGuide').onclick=beginnerGuide;$('beginnerGuideClose').onclick=()=>$('beginnerGuide').close();
 if(!beginnerBattle)return;
 const root=$('gameShell');
 $('beginnerBar').hidden=false;$('beginnerHelp').onclick=beginnerGuide;
 function layout(){
  root.classList.toggle('beginner-mode',beginnerEnabled);
  $('beginnerFull').textContent=beginnerEnabled?'Full controls':'Beginner controls';
  $('beginnerTip').hidden=!beginnerEnabled||!beginnerTips;
  $('beginnerTowerFilter').hidden=!beginnerEnabled;
  // Both interfaces use the same unobstructed build panel and expandable controls.
  beginnerUpdate();
 }
 $('beginnerFull').onclick=()=>{beginnerEnabled=!beginnerEnabled;layout()};
 $('beginnerDismiss').onclick=()=>{beginnerTips=false;$('beginnerTip').hidden=true};
 $('beginnerTowerFilter').onclick=()=>{beginnerAllTowers=!beginnerAllTowers;root.classList.toggle('beginner-all-towers',beginnerAllTowers);$('beginnerTowerFilter').textContent=beginnerAllTowers?'Show starter towers':'Show all towers'};
 if(preferredView!=='flat')$('view').click();
 layout();
}
function beginnerUpdate(){
 if(!beginnerEnabled||!beginnerTips||!$('beginnerTip')||!Array.isArray(grid))return;
 const count=grid.filter(t=>t&&t.type!=='wall'&&(defs[t.type]?.damage||defs[t.type]?.auraDps)).length;
 let title,detail,step;
 if(over){step=4;title=lives?'Battle complete!':'Try again';detail=lives?'You finished the battle. Try the War Room for more maps and settings.':'Use Reset in More controls to try again, or return to the main menu.'}
 else if(active){step=3;title='Watch your defence';detail='Towers attack automatically. Enemies reaching the keep cost lives. Flying enemies ignore your maze; prepare anti-air before flying waves.'}
 else if(wave===0&&count===0){step=1;title='Build your first tower';detail='Tap Build, select Arrow Tower, then tap a buildable tile. Your tower blocks that tile and redirects ground enemies.'}
 else if(wave===0){step=2;title='Create a longer maze';detail='Build staggered rows of towers or walls to create a winding maze. Keep an open route from every spawn to its Keep, then start wave 1.'}
 else{step=4;title='Improve your defence';detail='Use your new gold to add towers. Tap an existing tower to upgrade it, then start the next wave when ready.'}
 const key=step+'|'+title+'|'+detail;if($('beginnerTip').dataset.key===key)return;$('beginnerTip').dataset.key=key;
 $('beginnerStep').textContent='STEP '+step+' / 4';$('beginnerTipTitle').textContent=title;$('beginnerTipText').textContent=detail;
}
