// Main lobby: draft settings are separate from the live battlefield.
const lobbyVisible=!mapParams.has('mp')&&!mapParams.has('battle')&&(!mapParams.has('map')||mapParams.get('lobby')==='1');
function initLobby(){
 const l=$('gameLobby'),game=$('gameShell');l.hidden=!lobbyVisible||mapParams.get('realm')!=='aetheris';game.hidden=lobbyVisible;
 if(lobbyVisible&&!mapParams.get('realm')&&mapParams.get('abyss')!=='1'){ $('realmMainMenu').hidden=false;document.body.classList.add('in-realm-home'); }
 document.body.classList.toggle('in-lobby',lobbyVisible);
 $('mainMenu').onclick=()=>{if(wave>0&&!over&&!confirm('Return to main menu? Your current battle will end.'))return;const u=new URL(location.href);for(const k of ['mp','room','battle','base','beginner','challenge','resume','saveId','abyss','abyssTier','ascension','coopFloor','coopAsc','leaderboard','localRecords'])u.searchParams.delete(k);u.searchParams.delete('realm');u.searchParams.set('realm',mpSession()?'aeternum':'aetheris');u.searchParams.set('lobby','1');u.searchParams.set('mode',gameMode);u.searchParams.set('difficulty',difficulty);location.assign(u.href)};
 if(!lobbyVisible)return;
 // Keep the main menu focused: one expanded section at a time, without moving its controls.
 const menuDrawers=[...l.querySelectorAll('.main-menu-grid>details')];for(const drawer of menuDrawers)drawer.addEventListener('toggle',()=>{if(drawer.open)for(const other of menuDrawers)if(other!==drawer)other.open=false});
 const draft={map:mapId==='siege'?'crossroads':mapId,mode:gameMode,difficulty,enemyPercent:gameOptions.enemyPercent,resourcePercent:gameOptions.resourcePercent,random:mapParams.get('random')!=='0',basePreference:keepPreference(),randomTrials:gameOptions.randomTrials,kind:'solo'};
 for(const [id,v] of Object.entries(mapFactories))if(id!=='siege')$('mainSetupMap').add(new Option(v.factory(v.size).name,id));$('mainSetupMap').onchange=()=>{draft.map=$('mainSetupMap').value;render()};const names={frontier:'The Frontier',crossroads:'The Crossroads',triad:'The Triad',citadel:'The Citadel',labyrinth:'The Labyrinth',siege:'The Siege',bastions:'Twin Bastions',crossing:'Shattered Crossing',convergence:'The Convergence'};
 const modes=Object.fromEntries(Object.entries(gameModeRegistry).map(([k,v])=>[k,v.label]));
 const select=(id,attr,val)=>{for(const b of $(id).querySelectorAll('button['+attr+']'))b.setAttribute('aria-pressed',String(b.getAttribute(attr)===val))};
 const refreshAdvanced=initAdvancedLobby(draft,render);
 // One shared form, two independent entry points. Moving existing nodes preserves handlers.
 const customDrawer=$('customLobby'),skirmishDrawer=$('skirmishLobby'),setupForm=$('battleSetupForm');
 let lastSkirmishKind='coop';const coopModes={campaign:'Allied Defence · Campaign',endless:'Eternal Defence · Endless',descent:'Co-op Descent',cursed:'Cursed Descent',ascension:'Co-op Ascension'};for(let i=1;i<=abyssFloors.length;i++){const o=document.createElement('option');o.value=i;o.textContent='B'+i+' · '+abyssFloors[i-1].name;$('coopFloor').append(o)}
 function openSetup(drawer){
  if(!drawer.open)return;
  const online=drawer===skirmishDrawer,other=online?customDrawer:skirmishDrawer;
  if(draft.kind!=='solo')lastSkirmishKind=draft.kind;
  other.open=false;
  if(setupForm.parentNode!==drawer)drawer.append(setupForm);
  draft.kind=online?'coop':'solo';
  render();
 }
 customDrawer.addEventListener('toggle',()=>openSetup(customDrawer));
 skirmishDrawer.addEventListener('toggle',()=>openSetup(skirmishDrawer));

 for(const folder of $('lobbyModes').querySelectorAll('details'))if(folder.querySelector('[data-mode="'+draft.mode+'"]'))folder.open=true;
 function render(){
  const online=draft.kind!=='solo';
  $('lobbyKinds').hidden=true;
  $('lobbyPlayLabel').hidden=true;
  $('lobbyOnlineNote').hidden=!online;$('coopCategoryNav').hidden=draft.kind!=='coop';$('coopModeSetup').hidden=draft.kind!=='coop';if(draft.kind==='coop')renderCoopMode();else $('lobbyStart').disabled=false;
  $('lobbyKinds').querySelector('[data-kind="solo"]').hidden=true;
  $('lobbyLoadSettings').hidden=online;$('lobbyAdvanced').hidden=!['solo','coop'].includes(draft.kind);$('lobbyBasicHP').hidden=!['solo','coop'].includes(draft.kind);$('coopSettings').hidden=draft.kind!=='coop';refreshAdvanced();
  select('lobbyModes','data-mode',draft.mode);select('lobbyMaps','data-map',draft.map);select('lobbyDifficulty','data-difficulty',draft.difficulty);select('lobbyKinds','data-kind',draft.kind);
  $('lobbyModes').hidden=draft.kind!=='solo';$('lobbySetup').hidden=draft.kind==='join';$('lobbyJoinPanel').hidden=draft.kind!=='join';
  $('lobbyRandomRow').hidden=!defenderChoices(draft.map).length;draft.basePreference=defenderChoices(draft.map).includes(draft.basePreference)?draft.basePreference:'random';positionButtons($('lobbyRandom'),draft.map,draft.random?'random':draft.basePreference);$('mainSetupMap').value=draft.map;$('mainSetupMapInfo').textContent=setupMapPreview($('mainSetupPreview'),draft.map,draft.random?'random':draft.basePreference);
  $('lobbyTrials').checked=draft.randomTrials;$('lobbyEnemies').value=draft.enemyPercent;$('lobbyResources').value=draft.resourcePercent;
  $('lobbyEnemyValue').textContent=draft.enemyPercent+'%';$('lobbyResourceValue').textContent=draft.resourcePercent+'%';
  $('lobbySummary').textContent=names[draft.map]+' · '+(draft.kind==='solo'?modes[draft.mode]:draft.kind==='coop'?coopModes[$('coopMode').value]:'1v1 versus')+' · '+(draft.difficulty==='nightmare'?'Veteran':draft.difficulty==='normal'?'Medium':draft.difficulty[0].toUpperCase()+draft.difficulty.slice(1))+' · '+draft.enemyPercent+'% mobs';
  $('lobbyStart').textContent=draft.kind==='coop'?'Create co-op room':draft.kind==='versus'?'Create 1v1 room':'Enter battlefield';
  $('lobbyModeNote').textContent=draft.kind==='coop'?'2–4 players defend one shared battlefield. Choose a mode and create a private room.':draft.kind==='versus'?'Two separate battlefields. Build barracks to send enemies to your opponent.':'Choose your preferred solo game mode.';
 }
 for(const [id,attr,key] of [['lobbyKinds','data-kind','kind'],['lobbyModes','data-mode','mode'],['lobbyMaps','data-map','map'],['lobbyDifficulty','data-difficulty','difficulty']])for(const b of $(id).querySelectorAll('button['+attr+']'))b.onclick=()=>{draft[key]=b.getAttribute(attr);if(key==='difficulty'){draft.enemyPercent=difficultyDefaultPercent(draft.difficulty);draft.advanced.mobHP=draft.enemyPercent}render()};
 $('lobbyTrials').onchange=e=>{draft.randomTrials=e.target.checked;render()};
 $('lobbyRandom').onchange=e=>{draft.basePreference=e.target.value;draft.random=draft.basePreference==='random';render()};
 for(const [id,k] of [['lobbyEnemies','enemyPercent'],['lobbyResources','resourcePercent']])$(id).oninput=e=>{draft[k]=Number(e.target.value);render()};
 $('lobbyDefaults').onclick=()=>{Object.assign(draft,{map:'crossroads',mode:'campaign',difficulty:'normal',enemyPercent:100,resourcePercent:100,random:true,basePreference:'random',randomTrials:true,advanced:advancedDefaults()});render()};
 function renderCoopMode(){const cap=Math.min(abyssProfile.unlocked,Number($('coopPartyFloor').value)||abyssProfile.unlocked);const mode=$('coopMode').value,trial=['descent','ascension','cursed'].includes(mode),asc=mode==='ascension',floor=asc?10:Number($('coopFloor').value)||1,max=abyssProfile.ascension||0;$('coopFloorRow').hidden=!['descent','cursed'].includes(mode);$('coopAscRow').hidden=!asc;for(const o of $('coopFloor').options)o.disabled=Number(o.value)>cap||(mode==='cursed'&&Number(o.value)<3);if(mode==='cursed'&&floor<3&&cap>=3)$('coopFloor').value='3';if(!asc&&floor>cap)$('coopFloor').value=String(cap);$('coopAsc').max=Math.max(1,max);$('coopAsc').value=Math.min(Math.max(1,Math.floor(Number($('coopAsc').value)||1)),Math.max(1,max));$('coopModeDescription').textContent=({campaign:'Defend together for 50 waves. Earn medals and runes.',endless:'Survive as long as possible. Earn milestone rewards.',descent:'Fight randomized waves with equipped runes, boss blessings and stacking curses.',cursed:'Choose one of three Abyssal Pacts every five waves. Unlock B3.',ascension:'B10 endgame with escalating HP, personal runes and increased shard rewards.'})[mode];$('coopAccessNote').textContent=asc?(max?'Ascension '+max+' unlocked · every player must unlock the selected level.':'Locked · clear B10 wave 30 first.'):trial?'Party floor limit: B'+cap+'. Every player must unlock the selected floor. Set the lowest unlocked floor in your party before creating the room.':'';$('lobbyStart').disabled=(asc&&(!max||cap<10))||(mode==='cursed'&&cap<3);for(const b of document.querySelectorAll('[data-coop-category]'))b.setAttribute('aria-pressed',String(b.dataset.coopCategory===(trial?'descent':'skirmish')));for(const o of $('coopMode').options)o.hidden=trial?!['descent','ascension','cursed'].includes(o.value):!['campaign','endless'].includes(o.value);$('coopPartyFloorRow').hidden=!trial}
 for(const id of ['coopMode','coopFloor','coopAsc','coopPartyFloor'])$(id).onchange=()=>render();for(const b of document.querySelectorAll('[data-coop-category]'))b.onclick=()=>{$('coopMode').value=b.dataset.coopCategory==='descent'?'descent':'campaign';render()};
 function launch(){
  const baseDirection=chooseDefender(draft.map,draft.random?'random':draft.basePreference);if(draft.kind==='versus')return;
  if(draft.kind!=='solo'){
   const room=mpDecodeRoom(mpRoomCode(draft.map,draft.difficulty,undefined,draft.kind,{enemyPercent:draft.enemyPercent,resourcePercent:draft.resourcePercent,randomTrials:draft.randomTrials,baseDirection}));
   const u=new URL(mpUrl('host',room));u.searchParams.delete('lobby');u.searchParams.delete('realm');u.searchParams.set('battle','1');if(draft.kind==='coop'){const mode=$('coopMode').value,trial=['descent','ascension','cursed'].includes(mode),floor=mode==='ascension'?10:Number($('coopFloor').value)||1,asc=mode==='ascension'?Number($('coopAsc').value)||1:0;if(mode==='cursed'&&floor<3)return;if(trial&&(floor>Math.min(abyssProfile.unlocked,Number($('coopPartyFloor').value)||abyssProfile.unlocked)||asc>(abyssProfile.ascension||0)))return;writeAdvanced(u,trial?{...draft.advanced,randomMobs:true,randomBoss:true}:draft.advanced);u.searchParams.set('mode',mode==='campaign'?'campaign':'endless');u.searchParams.delete('coopFloor');u.searchParams.delete('coopAsc');if(trial){u.searchParams.set('coopFloor',floor);if(mode==='cursed')u.searchParams.set('coopVariant','cursed');else u.searchParams.delete('coopVariant');u.searchParams.set('coopAsc',asc)}u.searchParams.set('coopEconomy',$('coopEconomy').value);u.searchParams.set('coopOwnership',$('coopOwnership').value);u.searchParams.set('coopReady',$('coopReadyRule').checked?'1':'0');u.searchParams.set('coopSave',$('coopSaveRule').checked?'1':'0')}else{for(const k of [...u.searchParams.keys()])if(k.startsWith('adv_')||k.startsWith('coop'))u.searchParams.delete(k)}location.assign(u.href);return;
  }
  const u=new URL(location.href);for(const k of ['mp','room','lobby','base','beginner','challenge','realm'])u.searchParams.delete(k);
  for(const [k,v] of Object.entries({battle:'1',map:draft.map,mode:draft.mode,difficulty:draft.difficulty,enemies:draft.enemyPercent,resources:draft.resourcePercent,random:draft.random?'1':'0',trials:draft.randomTrials?'1':'0'}))u.searchParams.set(k,v);
  writeAdvanced(u,draft.advanced);if(['frontier','crossroads','triad'].includes(draft.map))u.searchParams.set('base',baseDirection);location.assign(u.href);
 }
 $('lobbyStart').onclick=launch;
 function join(input='lobbyRoomCode',status='lobbyJoinStatus'){const room=mpDecodeRoom($(input).value);if(!room||room.mode!=='coop'){$(status).textContent='Enter a valid Co-op room code.';return}const u=new URL(mpUrl('join',room));for(const k of ['lobby','realm','coopFloor','coopAsc','ascension','abyssTier','abyss'])u.searchParams.delete(k);u.searchParams.set('battle','1');location.assign(u.href)}
 $('lobbyJoin').onclick=()=>join();$('aeternumJoin').onclick=()=>join('aeternumRoomCode','aeternumJoinStatus');$('aeternumRoomCode').onkeydown=e=>{if(e.key==='Enter')join('aeternumRoomCode','aeternumJoinStatus')};$('lobbyRoomCode').onkeydown=e=>{if(e.key==='Enter')join()};
 $('lobbyTowerGallery').onclick=()=>$('galleryOpen').click();$('lobbyEnemyGallery').onclick=()=>$('enemyGalleryOpen').click();
 for(const input of l.querySelectorAll('input[type=range]')){const row=document.createElement('div');row.className='range-stepper';input.before(row);const step=delta=>{input.value=Math.max(Number(input.min),Math.min(Number(input.max),Number(input.value)+delta*Number(input.step)));input.dispatchEvent(new Event('input',{bubbles:true}))};for(const [symbol,delta] of [['−',-1],['+',1]]){const b=document.createElement('button');b.type='button';b.className='range-nudge';b.textContent=symbol;b.setAttribute('aria-label',(delta<0?'Decrease ':'Increase ')+(input.labels?.[0]?.textContent||'value'));b.onclick=()=>step(delta);if(delta<0)row.append(b,input);else row.append(b)}}
 render();if(mapParams.get('setup')==='1'){customDrawer.open=true;openSetup(customDrawer)}coopResumeMenu();progressRenderMedals();
}
