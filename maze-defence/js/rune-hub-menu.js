document.addEventListener('DOMContentLoaded',()=>{
 const d=document,menu=d.getElementById('realmMainMenu'),grid=menu?.querySelector('.realm-entry-grid'),title=d.getElementById('realmMainTitle'),kicker=menu.querySelector('.realm-main-kicker');if(!menu||!grid)return;
 const gates=d.createElement('nav');gates.className='rune-hub-gates';gates.setAttribute('aria-label','Choose how to play');
 const back=d.createElement('button');back.type='button';back.id='runeHubBack';back.className='action';back.textContent='‹ Back';back.hidden=true;
 function select(key){if(key)menu.dataset.category=key;else delete menu.dataset.category;title.textContent=key==='solo'?'Singleplayer':key==='multi'?'Multiplayer':'AETHERIS';kicker.textContent='TOWER DEFENCE';back.hidden=!key;gates.hidden=!!key}
 for(const [key,name,desc] of [['solo','Singleplayer','Aetheris · Abyssal · Expedition'],['multi','Multiplayer','Aeternum · Versus']]){const b=d.createElement('button');b.type='button';b.className='rune-gateway';b.dataset.kind=key;const label=d.createElement('strong'),sub=d.createElement('small');label.textContent=name;sub.textContent=desc;b.append(label,sub);b.onclick=()=>select(key);gates.append(b)}
 grid.before(gates,back);back.onclick=()=>select('');select('');d.getElementById('realmHome')?.addEventListener('click',()=>select(''));new MutationObserver(()=>{if(!menu.hidden)select('')}).observe(menu,{attributes:true,attributeFilter:['hidden']});
 d.getElementById('hubLeaderboardOpen').onclick=()=>d.getElementById('leaderboardMenu').click();
 const settings=d.createElement('dialog');settings.id='hubSettingsDialog';settings.innerHTML='<header><h2>Graphics settings</h2><button class="action" type="button">Close</button></header>';d.body.append(settings);const graphics=d.getElementById('graphicsOptions'),marker=d.createComment('graphics settings home');let prior=false;settings.querySelector('button').onclick=()=>settings.close();d.getElementById('hubSettingsOpen').onclick=()=>{graphics.before(marker);prior=graphics.open;graphics.open=true;settings.append(graphics);settings.showModal()};settings.addEventListener('close',()=>{marker.replaceWith(graphics);graphics.open=prior});
});
document.addEventListener('DOMContentLoaded',()=>{
 const d=document, get=id=>d.getElementById(id), hub=get('playerDashboardHub');if(!hub)return;
 const set=(id,val)=>{get(id).textContent=String(val)}, num=n=>Math.max(0,Number(n)||0), fmt=n=>num(n).toLocaleString();
 function expeditionBest(){try{const records=JSON.parse(localStorage.getItem('expedition-live:maze-battle-records-v1')||'[]');return Array.isArray(records)?Math.max(0,...records.filter(r=>r&&r.map==='expedition'&&r.mode!=='sandbox').map(r=>num(r.wave))):0}catch{return 0}}
 function refresh(){if(hub.hidden)return;
  if(typeof profileLocalInit!=='function'||typeof abyssProfile==='undefined')return;
  const p=profileLocalInit(), ach=profileLocalProgress(p), level=playerLevel(p), xp=playerXP(p), low=100*(level-1)**2, high=100*level**2, percent=level>=60?100:Math.min(100,Math.max(0,100*(xp-low)/(high-low)));
  playerProgressNormalize(p);set('pdIdentity','Level '+level+' · '+p.title);set('pdXP',level>=60?fmt(xp)+' XP · Max level':fmt(xp)+' / '+fmt(high)+' XP · Next level');if(get('pdSkills'))get('pdSkills').querySelector('small').textContent=Math.max(0,level-(p.ascendant?.nodes?.length||0))+' skill points available';const bar=get('pdXPBar');bar.firstElementChild.style.width=percent+'%';bar.setAttribute('aria-valuenow',String(Math.round(percent)));
  set('pdRunes',new Set([...(p.types||[]),...abyssProfile.runes.map(runeTypeKey)]).size+' / '+abyssTypeCount());
  set('pdWords',new Set(p.words||[]).size);set('pdAchievements',ach.filter(a=>a.unlocked_at).length+' / '+profileCatalog.length);
  set('pdExpedition',fmt(expeditionBest()));set('pdAbyss',fmt(Math.max(num(p.stats.deepest_wave),...(abyssProfile.runs||[]).map(r=>num(r.depth)))));
  set('pdCoop',fmt(Object.entries(abyssProfile.coopMedals||{}).filter(([k])=>k.split(':').length===3).reduce((n,[,v])=>n+Math.min(4,num(v)),0)));set('pdWins',fmt(p.stats.wins));
  set('pdStatus',get('accountBarStatus').textContent+' · Local progression');
 }
 function journal(tab='overview',heading){get('progressOpen').click();const dialog=get('playerProfileDialog');if(!dialog.open)return;dialog.querySelector('[data-profile-tab="'+tab+'"]')?.click();if(heading)requestAnimationFrame(()=>{const h=[...get('playerProfileBody').querySelectorAll('h2,h3')].find(x=>x.textContent.startsWith(heading));h?.scrollIntoView({block:'start'})})}
 get('pdAccount').onclick=()=>accountUser?journal('account'):get('accountOpen').click();get('pdProfile').onclick=()=>journal('overview');get('pdMastery').onclick=()=>journal('mastery');if(typeof ascRender==='function'){const skills=get('pdMastery').cloneNode(true);skills.id='pdSkills';skills.querySelector('.pd-symbol').textContent='✧';skills.querySelector('strong').textContent='Ascendant Tree';skills.querySelector('small').textContent='Passive skills & active abilities';skills.onclick=()=>journal('ascendant');get('pdProfile').after(skills)}get('pdAchievementOpen').onclick=()=>journal('achievements');get('pdRecords').onclick=()=>journal('history');
 for(const id of ['playerProfileDialog','accountDialog'])get(id).addEventListener('close',refresh);
 new MutationObserver(refresh).observe(hub,{attributes:true,attributeFilter:['hidden']});new MutationObserver(refresh).observe(get('accountBarStatus'),{childList:true,characterData:true,subtree:true});window.addEventListener('focus',refresh);refresh();
});