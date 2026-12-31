/* Wide realm workspaces. Existing drawers stay mounted, preserving setup and save handlers. */
function initRealmWorkspaces(){
 if(!lobbyVisible)return;
 const definitions=[
 ['gameLobby',[['quickLobby','Quick Play'],['expeditionLobby','Expedition'],['customLobby','Skirmish'],['challengeMenu','Challenges'],['savedRunMenu','Continue'],['leaderboardMenu','Leaderboard']]],
 ['aeternumHub',[['skirmishLobby','Create Room'],['aeternumJoinRoom','Join Room'],['aeternumRuneMenu','Runes & Runewords'],['coopMedalMenu','Co-op Medals'],['coopResumeMenu','Continue Session'],['aeternumDailyWorkspace','Daily Descent'],['aeternumWeeklyWorkspace','Weekly Descent']]]
 ];
 for(const [id,items] of definitions){
 const hub=document.getElementById(id),header=hub.querySelector('.lobby-brand'),intro=hub.querySelector('.menu-intro');
 const scheduled=id==='aeternumHub'?document.getElementById('aeternumScheduledMenu'):null;
 const scheduledKeys=['aeternumDailyWorkspace','aeternumWeeklyWorkspace'];
 const bindScheduled=()=>{if(!scheduled)return;[...scheduled.querySelectorAll(':scope > details')].forEach((d,i)=>{if(scheduledKeys[i])d.id=scheduledKeys[i]})};
 bindScheduled();
 const close=document.createElement('button');close.type='button';close.className='realm-workspace-close';close.textContent='×';close.setAttribute('aria-label','Return to realm menu');header.append(close);
 const nav=document.createElement('nav');nav.className='realm-workspace-nav';nav.setAttribute('aria-label',id==='gameLobby'?'Aetheris destinations':'Aeternum destinations');intro.after(nav);
 const entries=items.map(([key,label])=>{
   const b=document.createElement('button');b.type='button';b.className='realm-workspace-tab';
   const icon=document.getElementById(key)?.querySelector('.menu-symbol');
   if(icon){const copy=icon.cloneNode(true);copy.setAttribute('aria-hidden','true');b.append(copy)}
   else if(scheduledKeys.includes(key)){const symbol=document.createElement('span');symbol.className='menu-symbol';symbol.setAttribute('aria-hidden','true');const img=document.createElement('img');img.alt='';img.src='assets/branding/menu/aeternum-'+(key===scheduledKeys[0]?'daily':'weekly')+'-descent.svg?v=1';symbol.append(img);b.append(symbol)}
   const name=document.createElement('span');name.textContent=label;b.append(name);b.setAttribute('aria-controls',key);nav.append(b);
   return {get el(){return document.getElementById(key)},b,key};
 });
 const drawers=()=>entries.filter(x=>x.el?.tagName==='DETAILS');
 let selected=null;
 function refresh(){
  for(const {el,b} of entries){b.hidden=!el||el.hidden;b.setAttribute('aria-pressed',String(el?.tagName==='DETAILS'&&el.open));if(el?.tagName==='DETAILS')el.classList.toggle('workspace-current',el.open)}
  const open=drawers().find(x=>x.el.open&&!x.el.hidden);
  selected=open?.key||null;hub.classList.toggle('workspace-selected',!!selected);hub.classList.toggle('realm-workspace',!!selected);hub.classList.toggle('aeternum-scheduled-active',!!scheduled&&scheduledKeys.includes(selected));nav.hidden=!selected;close.hidden=!selected;
 }
 function choose(entry){
  if(!entry.el||entry.el.hidden)return;
  if(entry.el.tagName!=='DETAILS'){entry.el.click();return}
  for(const x of drawers())if(x!==entry)x.el.open=false;
  entry.el.open=true;refresh();window.scrollTo(0,0);
 }
 close.onclick=()=>{const previous=drawers().find(x=>x.el.open);for(const x of drawers())x.el.open=false;refresh();window.scrollTo(0,0);previous?.el?.querySelector('summary')?.focus()};
 for(const entry of entries){
  entry.b.onclick=()=>choose(entry);
  if(entry.el&&!scheduledKeys.includes(entry.key))new MutationObserver(refresh).observe(entry.el,{attributes:true,attributeFilter:['hidden']});
 }
 // Toggle is not bubbling; capture it at the hub, including dynamically rebuilt Daily/Weekly cards.
 hub.addEventListener('toggle',e=>{
  const entry=drawers().find(x=>x.el===e.target);
  if(!entry)return;
  if(entry.el.open)for(const x of drawers())if(x!==entry)x.el.open=false;
  refresh();
 },true);
 if(scheduled)new MutationObserver(()=>{
  const previous=selected;bindScheduled();
  if(!hub.hidden&&scheduledKeys.includes(previous)){
   const entry=entries.find(x=>x.key===previous);
   if(entry?.el){for(const x of drawers())if(x!==entry)x.el.open=false;entry.el.open=true}
  }
  refresh();
 }).observe(scheduled,{childList:true});
 new MutationObserver(()=>{if(hub.hidden)for(const x of drawers())x.el.open=false;refresh()}).observe(hub,{attributes:true,attributeFilter:['hidden']});
 for(const x of drawers())x.el.open=false;refresh();
 }
}
initRealmWorkspaces();
