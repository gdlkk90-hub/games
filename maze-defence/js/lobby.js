// Main lobby: draft settings are separate from the live battlefield.
const lobbyVisible=!mapParams.has('mp')&&!mapParams.has('battle')&&(!mapParams.has('map')||mapParams.get('lobby')==='1');
function initLobby(){
 const l=$('gameLobby'),game=$('gameShell');l.hidden=!lobbyVisible;game.hidden=lobbyVisible;
 document.body.classList.toggle('in-lobby',lobbyVisible);
 $('mainMenu').onclick=()=>{if(wave>0&&!over&&!confirm('Return to main menu? Your current battle will end.'))return;const u=new URL(location.href);for(const k of ['mp','room','battle','base','beginner','challenge','resume','saveId','abyss','abyssTier','ascension','leaderboard','localRecords'])u.searchParams.delete(k);u.searchParams.delete('realm');u.searchParams.set('realm',mpSession()?'aeternum':'aetheris');u.searchParams.set('lobby','1');u.searchParams.set('mode',gameMode);u.searchParams.set('difficulty',difficulty);location.assign(u.href)};
 if(!lobbyVisible)return;
 // Keep the main menu focused: one expanded section at a time, without moving its controls.
 const menuDrawers=[...l.querySelectorAll('.main-menu-grid>details')];for(const drawer of menuDrawers)drawer.addEventListener('toggle',()=>{if(drawer.open)for(const other of menuDrawers)if(other!==drawer)other.open=false});
 const draft={map:mapId,mode:gameMode,difficulty,enemyPercent:gameOptions.enemyPercent,resourcePercent:gameOptions.resourcePercent,random:mapParams.get('random')!=='0',basePreference:keepPreference(),randomTrials:gameOptions.randomTrials,kind:'solo'};
 const names={frontier:'The Frontier',crossroads:'The Crossroads',triad:'The Triad',citadel:'The Citadel',labyrinth:'The Labyrinth',siege:'The Siege'};
 const modes=Object.fromEntries(Object.entries(gameModeRegistry).map(([k,v])=>[k,v.label]));
 const select=(id,attr,val)=>{for(const b of $(id).querySelectorAll('button['+attr+']'))b.setAttribute('aria-pressed',String(b.getAttribute(attr)===val))};
 const refreshAdvanced=initAdvancedLobby(draft,render);
 // One shared form, two independent entry points. Moving existing nodes preserves handlers.
 const customDrawer=$('customLobby'),skirmishDrawer=$('skirmishLobby'),setupForm=$('battleSetupForm');
 let lastSkirmishKind='coop';
 function openSetup(drawer){
  if(!drawer.open)return;
  const online=drawer===skirmishDrawer,other=online?customDrawer:skirmishDrawer;
  if(draft.kind!=='solo')lastSkirmishKind=draft.kind;
  other.open=false;
  if(setupForm.parentNode!==drawer)drawer.append(setupForm);
  draft.kind=online?lastSkirmishKind:'solo';
  render();
 }
 customDrawer.addEventListener('toggle',()=>openSetup(customDrawer));
 skirmishDrawer.addEventListener('toggle',()=>openSetup(skirmishDrawer));

 for(const folder of $('lobbyModes').querySelectorAll('details'))if(folder.querySelector('[data-mode="'+draft.mode+'"]'))folder.open=true;
 function render(){
  const online=draft.kind!=='solo';
  $('lobbyKinds').hidden=!online;
  $('lobbyPlayLabel').hidden=!online;
  $('lobbyOnlineNote').hidden=!online;
  $('lobbyKinds').querySelector('[data-kind="solo"]').hidden=true;
  $('lobbyLoadSettings').hidden=online;$('lobbyAdvanced').hidden=!['solo','coop'].includes(draft.kind);$('lobbyBasicHP').hidden=!['solo','coop'].includes(draft.kind);$('coopSettings').hidden=draft.kind!=='coop';refreshAdvanced();
  select('lobbyModes','data-mode',draft.mode);select('lobbyMaps','data-map',draft.map);select('lobbyDifficulty','data-difficulty',draft.difficulty);select('lobbyKinds','data-kind',draft.kind);
  $('lobbyModes').hidden=draft.kind!=='solo';$('lobbySetup').hidden=draft.kind==='join';$('lobbyJoinPanel').hidden=draft.kind!=='join';
  $('lobbyRandomRow').hidden=!['frontier','crossroads','triad'].includes(draft.map);$('lobbyRandom').value=draft.random?'random':draft.basePreference||'N';
  $('lobbyTrials').checked=draft.randomTrials;$('lobbyEnemies').value=draft.enemyPercent;$('lobbyResources').value=draft.resourcePercent;
  $('lobbyEnemyValue').textContent=draft.enemyPercent+'%';$('lobbyResourceValue').textContent=draft.resourcePercent+'%';
  $('lobbySummary').textContent=names[draft.map]+' · '+(draft.kind==='solo'?modes[draft.mode]:draft.kind==='coop'?'Co-op campaign':'1v1 versus')+' · '+(draft.difficulty==='nightmare'?'Veteran':draft.difficulty==='normal'?'Medium':draft.difficulty[0].toUpperCase()+draft.difficulty.slice(1))+' · '+draft.enemyPercent+'% mobs';
  $('lobbyStart').textContent=draft.kind==='coop'?'Create co-op room':draft.kind==='versus'?'Create 1v1 room':'Enter battlefield';
  $('lobbyModeNote').textContent=draft.kind==='coop'?'2–4 players share one battlefield and team gold.':draft.kind==='versus'?'Two separate battlefields. Build barracks to send enemies to your opponent.':'Choose your preferred solo game mode.';
 }
 for(const [id,attr,key] of [['lobbyKinds','data-kind','kind'],['lobbyModes','data-mode','mode'],['lobbyMaps','data-map','map'],['lobbyDifficulty','data-difficulty','difficulty']])for(const b of $(id).querySelectorAll('button['+attr+']'))b.onclick=()=>{draft[key]=b.getAttribute(attr);if(key==='difficulty'){draft.enemyPercent=difficultyDefaultPercent(draft.difficulty);draft.advanced.mobHP=draft.enemyPercent}render()};
 $('lobbyTrials').onchange=e=>{draft.randomTrials=e.target.checked;render()};
 $('lobbyRandom').onchange=e=>{draft.basePreference=e.target.value;draft.random=draft.basePreference==='random';render()};
 for(const [id,k] of [['lobbyEnemies','enemyPercent'],['lobbyResources','resourcePercent']])$(id).oninput=e=>{draft[k]=Number(e.target.value);render()};
 $('lobbyDefaults').onclick=()=>{Object.assign(draft,{map:'crossroads',mode:'campaign',difficulty:'normal',enemyPercent:100,resourcePercent:100,random:true,basePreference:'random',randomTrials:true,advanced:advancedDefaults()});render()};
 function launch(){
  const baseDirection=chooseKeepDirection(draft.random?'random':draft.basePreference||'N');
  if(draft.kind!=='solo'){
   const room=mpDecodeRoom(mpRoomCode(draft.map,draft.difficulty,undefined,draft.kind,{enemyPercent:draft.enemyPercent,resourcePercent:draft.resourcePercent,randomTrials:draft.randomTrials,baseDirection}));
   const u=new URL(mpUrl('host',room));u.searchParams.delete('lobby');u.searchParams.delete('realm');u.searchParams.set('battle','1');if(draft.kind==='coop'){writeAdvanced(u,draft.advanced);u.searchParams.set('mode',$('coopMode').value);u.searchParams.set('coopEconomy',$('coopEconomy').value);u.searchParams.set('coopOwnership',$('coopOwnership').value);u.searchParams.set('coopReady',$('coopReadyRule').checked?'1':'0');u.searchParams.set('coopSave',$('coopSaveRule').checked?'1':'0')}else{for(const k of [...u.searchParams.keys()])if(k.startsWith('adv_')||k.startsWith('coop'))u.searchParams.delete(k)}location.assign(u.href);return;
  }
  const u=new URL(location.href);for(const k of ['mp','room','lobby','base','beginner','challenge','realm'])u.searchParams.delete(k);
  for(const [k,v] of Object.entries({battle:'1',map:draft.map,mode:draft.mode,difficulty:draft.difficulty,enemies:draft.enemyPercent,resources:draft.resourcePercent,random:draft.random?'1':'0',trials:draft.randomTrials?'1':'0'}))u.searchParams.set(k,v);
  writeAdvanced(u,draft.advanced);if(['frontier','crossroads','triad'].includes(draft.map))u.searchParams.set('base',baseDirection);location.assign(u.href);
 }
 $('lobbyStart').onclick=launch;
 function join(){const room=mpDecodeRoom($('lobbyRoomCode').value);if(!room){$('lobbyJoinStatus').textContent='Enter a valid room code.';return}const u=new URL(mpUrl('join',room));u.searchParams.delete('lobby');u.searchParams.set('battle','1');location.assign(u.href)}
 $('lobbyJoin').onclick=join;$('lobbyRoomCode').onkeydown=e=>{if(e.key==='Enter')join()};
 $('lobbyTowerGallery').onclick=()=>$('galleryOpen').click();$('lobbyEnemyGallery').onclick=()=>$('enemyGalleryOpen').click();
 for(const input of l.querySelectorAll('input[type=range]')){const row=document.createElement('div');row.className='range-stepper';input.before(row);const step=delta=>{input.value=Math.max(Number(input.min),Math.min(Number(input.max),Number(input.value)+delta*Number(input.step)));input.dispatchEvent(new Event('input',{bubbles:true}))};for(const [symbol,delta] of [['−',-1],['+',1]]){const b=document.createElement('button');b.type='button';b.className='range-nudge';b.textContent=symbol;b.setAttribute('aria-label',(delta<0?'Decrease ':'Increase ')+(input.labels?.[0]?.textContent||'value'));b.onclick=()=>step(delta);if(delta<0)row.append(b,input);else row.append(b)}}
 render();coopResumeMenu();progressRenderMedals();
}
