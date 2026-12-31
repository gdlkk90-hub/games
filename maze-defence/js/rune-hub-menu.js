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
  playerProgressNormalize(p);set('pdIdentity','Level '+level+' · '+p.title);set('pdXP',level>=60?fmt(xp)+' XP · Max level':fmt(xp)+' / '+fmt(high)+' XP · Next level');if(get('pdSkills'))get('pdSkills').querySelector('small').textContent=Math.max(0,level-(typeof ascendant!=='undefined'?ascendant.spent(ascendant.clean(p.ascendant,level).nodes):0))+' skill points available';const bar=get('pdXPBar');bar.firstElementChild.style.width=percent+'%';bar.setAttribute('aria-valuenow',String(Math.round(percent)));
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
// Only actionable reminders: spare skill points, fillable rune slots, unclaimed Masterwork rewards.
function progressionNoticeModel(points,runes,equipped,masteryReady,rarityLimit){
 const eqIds=new Set(equipped.map(r=>r.id)),counts=new Map();
 for(const r of equipped)counts.set(r.rarity,(counts.get(r.rarity)||0)+1);
 let fill=0;
 for(const r of runes){
  if(equipped.length+fill>=6)break;
  if(eqIds.has(r.id)||(counts.get(r.rarity)||0)>=rarityLimit(r.rarity))continue;
  eqIds.add(r.id);counts.set(r.rarity,(counts.get(r.rarity)||0)+1);fill++;
 }
 return [
  {kind:'skills',count:Math.max(0,points),title:points===1?'1 unspent skill point':points+' unspent skill points',desc:'Allocate points in the Ascendant Tree.',action:'Open skill tree'},
  {kind:'runes',count:fill,title:fill===1?'1 rune slot can be filled':fill+' rune slots can be filled',desc:'You have eligible unequipped runes.',action:'Open owned runes'},
  {kind:'mastery',count:masteryReady,title:masteryReady===1?'1 Mastery reward ready':masteryReady+' Mastery rewards ready',desc:'Claim two tower-family runes per completed Masterwork.',action:'Open Mastery'}
 ].filter(x=>x.count>0);
}
document.addEventListener('DOMContentLoaded',()=>{
 if(!lobbyVisible||typeof ascendant==='undefined')return;
 const account=document.getElementById('accountOpen');if(!account)return;
 const button=document.createElement('button');button.type='button';button.id='progressionNotice';button.className='action progression-notice';button.hidden=true;button.setAttribute('aria-haspopup','dialog');
 const mark=document.createElement('span');mark.className='progression-notice-mark';mark.setAttribute('aria-hidden','true');mark.textContent='!';const label=document.createElement('span');label.className='progression-notice-label';const badge=document.createElement('span');badge.className='progression-notice-count';badge.setAttribute('aria-hidden','true');button.append(mark,label,badge);account.before(button);
 const dialog=document.createElement('dialog');dialog.id='progressionNoticeDialog';dialog.className='progression-notice-dialog';dialog.setAttribute('aria-labelledby','progressionNoticeTitle');
 const head=document.createElement('header'),title=document.createElement('h2');title.id='progressionNoticeTitle';title.textContent='Progression';const close=document.createElement('button');close.type='button';close.className='action';close.textContent='Close';close.onclick=()=>dialog.close();head.append(title,close);const list=document.createElement('div');list.className='progression-notice-list';dialog.append(head,list);document.body.append(dialog);
 let items=[],queued=false,signature='';
 function openDestination(kind){
  dialog.close();
  if(kind==='runes'){document.getElementById('pdReliquary')?.click();document.querySelector('#runeReliquaryHub .rune-dash-tab[data-page="owned"]')?.click();return}
  document.getElementById('progressOpen')?.click();
  if(document.getElementById('playerProfileDialog')?.open)profileGo(kind==='skills'?'ascendant':'mastery');
 }
 function renderList(){
  list.replaceChildren();if(!items.length){const p=document.createElement('p');p.textContent='You’re all caught up.';list.append(p);return}
  for(const item of items){const row=document.createElement('button');row.type='button';row.className='progression-notice-row';row.dataset.kind=item.kind;const count=document.createElement('span');count.className='progression-notice-row-count';count.textContent=item.count;const copy=document.createElement('span');const h=document.createElement('strong'),desc=document.createElement('small');h.textContent=item.title;desc.textContent=item.desc;copy.append(h,desc);const arrow=document.createElement('span');arrow.className='progression-notice-arrow';arrow.textContent='›';arrow.setAttribute('aria-hidden','true');row.append(count,copy,arrow);row.title=item.action;row.onclick=()=>openDestination(item.kind);list.append(row)}
 }
 function refresh(){
  queued=false;
  const p=profileLocalRead(),level=playerLevel(p),skills=ascendant.clean(p.ascendant,level);
  const points=level-ascendant.spent(skills.nodes),equipped=abyssEquipped(abyssProfile.equipped);
  const mastery=masteryFamilies.filter(k=>playerMasteryLevel(p,k)>=10&&!masteryRewardClaimed(k)).length;
  items=progressionNoticeModel(points,abyssProfile.runes,equipped,mastery,abyssRarityLimit);
  button.hidden=items.length===0;
  const text=items.map(x=>x.title).join(' · ');button.title=text||'No progression reminders';button.setAttribute('aria-label',items.length?'Progression: '+text:'No progression reminders');
  label.textContent=items.length===1?items[0].kind==='skills'?'Skill points':items[0].kind==='runes'?'Runes':'Mastery':'Progress';
  badge.textContent=String(items.length===1?items[0].count:items.length);
  const next=items.map(x=>x.kind+':'+x.count).join('|');if(next!==signature){signature=next;if(dialog.open)renderList()}
  if(document.getElementById('pdSkills'))document.getElementById('pdSkills').querySelector('small').textContent=points+' skill points available';
 }
 function schedule(){if(queued)return;queued=true;requestAnimationFrame(refresh)}
 button.onclick=()=>{refresh();renderList();dialog.showModal()};
 // Refresh immediately after same-tab mutations and also after another tab changes storage.
 const priorProfileSave=profileLocalSave;profileLocalSave=function(p){const value=priorProfileSave(p);schedule();return value};
 const priorRuneSave=abyssSave;abyssSave=function(){const ok=priorRuneSave();if(ok)schedule();return ok};
 document.addEventListener('aetheris-progress-changed',schedule);
 for(const id of ['playerProfileDialog','accountDialog','abyssRuneDialog'])document.getElementById(id)?.addEventListener('close',schedule);
 window.addEventListener('storage',schedule);window.addEventListener('focus',schedule);
 const status=document.getElementById('accountBarStatus');if(status)new MutationObserver(schedule).observe(status,{childList:true,characterData:true,subtree:true});
 schedule();
});
