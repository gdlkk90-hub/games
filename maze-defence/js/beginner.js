// A separate onboarding path; normal custom battles are unchanged.
const beginnerBattle=mapParams.get('beginner')==='1'&&!mapParams.has('mp')&&mapParams.get('lobby')!=='1';
let beginnerEnabled=beginnerBattle,beginnerAllTowers=false,beginnerTips=true;
function initQuickPlay(){
 const draft={difficulty:'easy',map:'frontier',enemies:50,hp:50,gold:100,trials:false,random:true,tips:false};
 const get=id=>$(id),groups=[['quickDifficulty','data-quick-diff','difficulty'],['quickSides','data-quick-map','map']];
 function renderQuick(){for(const [id,attr,k] of groups)for(const b of get(id).querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.getAttribute(attr)===draft[k]));for(const [id,k] of [['quickEnemies','enemies'],['quickHP','hp'],['quickGold','gold']]){get(id).value=draft[k];get(id+'Value').textContent=draft[k]+'%'}get('quickTrials').checked=draft.trials;get('quickRandom').checked=draft.random;get('quickTips').checked=draft.tips;get('quickRandomRow').hidden=draft.map==='citadel';get('quickSummary').textContent=({frontier:'1 entrance · 1 keep',crossroads:'2 entrances · 2 keeps',triad:'3 entrances · 1 edge fortress',citadel:'4 entrances · central castle'})[draft.map]+' · '+({easy:'Easy',normal:'Medium',hard:'Hard',nightmare:'Veteran'})[draft.difficulty]+' · 50 waves'}
 for(const [id,attr,k] of groups)for(const b of get(id).querySelectorAll('button'))b.onclick=()=>{draft[k]=b.getAttribute(attr);if(k==='difficulty'){draft.enemies=draft.hp=difficultyDefaultPercent(draft.difficulty);draft.trials=draft.difficulty!=='easy'}renderQuick()};
 for(const [id,k] of [['quickEnemies','enemies'],['quickHP','hp'],['quickGold','gold']])get(id).oninput=()=>{draft[k]=Number(get(id).value);renderQuick()};
 for(const [id,k] of [['quickTrials','trials'],['quickRandom','random'],['quickTips','tips']])get(id).onchange=()=>{draft[k]=get(id).checked;renderQuick()};
 get('quickStart').onclick=()=>{const u=new URL(location.pathname,location.href);const base=draft.random?optionDirections[Math.floor(Math.random()*4)]:'N';for(const [k,v] of Object.entries({battle:'1',beginner:draft.tips?'1':'0',map:draft.map,mode:'campaign',difficulty:draft.difficulty,enemies:draft.enemies,resources:draft.gold,random:draft.random?'1':'0',base,trials:draft.trials?'1':'0',adv_mobHP:draft.hp}))u.searchParams.set(k,v);location.assign(u.href)};
 renderQuick();
}
function beginnerGuide(){ $('beginnerGuide').showModal() }
function initBeginner(){
 initQuickPlay();$('quickGuide').onclick=beginnerGuide;$('beginnerGuideClose').onclick=()=>$('beginnerGuide').close();
 if(!beginnerBattle)return;
 const root=$('gameShell'),dock=$('buildDock'),board=$('battlefield'),controls=$('battleActions'),extra=$('beginnerExtras'),extraContent=$('beginnerExtraActions');
 const originalButtons=[...controls.children];const basic=['start','speed','rush'];
 $('beginnerBar').hidden=false;$('beginnerHelp').onclick=beginnerGuide;
 function layout(){
  root.classList.toggle('beginner-mode',beginnerEnabled);
  $('beginnerFull').textContent=beginnerEnabled?'Full controls':'Beginner controls';
  $('beginnerTip').hidden=!beginnerEnabled||!beginnerTips;
  $('beginnerTowerFilter').hidden=!beginnerEnabled;
  if(beginnerEnabled){$('beginnerDockSlot').append(dock);for(const b of originalButtons)if(!basic.includes(b.id))extraContent.append(b);extra.hidden=false;}
  else{board.insertBefore(dock,$('inspect'));for(const b of originalButtons)controls.append(b);extra.hidden=true;}
  beginnerUpdate();
 }
 $('beginnerFull').onclick=()=>{beginnerEnabled=!beginnerEnabled;layout()};
 $('beginnerDismiss').onclick=()=>{beginnerTips=false;$('beginnerTip').hidden=true};
 $('beginnerTowerFilter').onclick=()=>{beginnerAllTowers=!beginnerAllTowers;root.classList.toggle('beginner-all-towers',beginnerAllTowers);$('beginnerTowerFilter').textContent=beginnerAllTowers?'Show starter towers':'Show all towers'};
 if(view!=='flat')$('view').click();
 layout();
}
function beginnerUpdate(){
 if(!beginnerEnabled||!beginnerTips||!$('beginnerTip')||!Array.isArray(grid))return;
 const count=grid.filter(t=>t&&t.type!=='wall'&&(defs[t.type]?.damage||defs[t.type]?.auraDps)).length;
 let title,detail,step;
 if(over){step=4;title=lives?'Battle complete!':'Try again';detail=lives?'You finished the battle. Try the War Room for more maps and settings.':'Use Reset in More controls to try again, or return to the main menu.'}
 else if(active){step=3;title='Watch your defence';detail='Towers attack automatically. Enemies reaching the keep cost lives. You can build again after this wave.'}
 else if(wave===0&&count===0){step=1;title='Build your first tower';detail='Tap Build, select Arrow Tower, then tap a grass tile beside the enemy route. Keep the route open.'}
 else if(wave===0){step=2;title='Create a longer maze';detail='Add a few walls or towers beside the route to force enemies past your defences. When ready, press Start wave 1.'}
 else{step=4;title='Improve your defence';detail='Use your new gold to add towers. Tap an existing tower to upgrade it, then start the next wave when ready.'}
 const key=step+'|'+title+'|'+detail;if($('beginnerTip').dataset.key===key)return;$('beginnerTip').dataset.key=key;
 $('beginnerStep').textContent='STEP '+step+' / 4';$('beginnerTipTitle').textContent=title;$('beginnerTipText').textContent=detail;
}
