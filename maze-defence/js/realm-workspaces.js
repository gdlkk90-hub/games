/* Wide realm workspaces. Existing drawers stay mounted so setup and save handlers are retained. */
function initRealmWorkspaces(){
 if(!lobbyVisible)return;
 const definitions=[
 ['gameLobby',[['quickLobby','Quick Play'],['customLobby','Skirmish'],['challengeMenu','Challenges'],['savedRunMenu','Continue'],['leaderboardMenu','Leaderboard']]],
 ['aeternumHub',[['skirmishLobby','Create Room'],['aeternumJoinRoom','Join Room'],['aeternumRuneMenu','Runes & Runewords'],['coopMedalMenu','Co-op Medals'],['coopResumeMenu','Continue Session']]]
 ];
 for(const [id,items] of definitions){
 const hub=document.getElementById(id),header=hub.querySelector('.lobby-brand'),intro=hub.querySelector('.menu-intro');
 hub.classList.add('realm-workspace');const nav=document.createElement('nav');nav.className='realm-workspace-nav';nav.setAttribute('aria-label',id==='gameLobby'?'Aetheris destinations':'Aeternum destinations');intro.after(nav);
 const entries=items.map(([key,label])=>{const el=document.getElementById(key),b=document.createElement('button');b.type='button';b.className='realm-workspace-tab';const icon=el.querySelector('.menu-symbol');if(icon){const copy=icon.cloneNode(true);copy.setAttribute('aria-hidden','true');b.append(copy)}const name=document.createElement('span');name.textContent=label;b.append(name);b.setAttribute('aria-controls',key);nav.append(b);return {el,b,key}});
 const drawers=entries.filter(x=>x.el.tagName==='DETAILS');let selected=null;
 function refresh(){
 for(const {el,b} of entries){b.hidden=el.hidden;b.setAttribute('aria-pressed',String(el.tagName==='DETAILS'&&el.open));if(el.tagName==='DETAILS')el.classList.toggle('workspace-current',el.open)}
 const open=drawers.find(x=>x.el.open&&!x.el.hidden);selected=open?.key||null;hub.classList.toggle('workspace-selected',!!selected);
 }
 function choose(entry){if(entry.el.hidden)return;if(entry.el.tagName!=='DETAILS'){entry.el.click();return}for(const x of drawers)if(x!==entry)x.el.open=false;entry.el.open=true;refresh();window.scrollTo(0,0)}
 for(const entry of entries){entry.b.onclick=()=>choose(entry);if(entry.el.tagName==='DETAILS')entry.el.addEventListener('toggle',refresh);new MutationObserver(refresh).observe(entry.el,{attributes:true,attributeFilter:['hidden']})}
 new MutationObserver(()=>{if(!hub.hidden&&!drawers.some(x=>x.el.open&&!x.el.hidden)){const entry=drawers.find(x=>!x.el.hidden);if(entry)choose(entry)}else refresh()}).observe(hub,{attributes:true,attributeFilter:['hidden']});
 if(!hub.hidden&&!drawers.some(x=>x.el.open&&!x.el.hidden)){const entry=drawers.find(x=>!x.el.hidden);if(entry)choose(entry)}refresh();
 }
}
initRealmWorkspaces();
