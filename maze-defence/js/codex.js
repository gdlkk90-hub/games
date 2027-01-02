// The beginner Codex uses existing registries and the existing guide dialog.
// It is a reference, not a gameplay mode; opening it does not change the battle.
(function initAetherisCodex(){
 const dialog=$('beginnerGuide'),close=$('beginnerGuideClose');
 if(!dialog||!close)return;
 const node=(tag,content,parent,cls)=>{const el=document.createElement(tag);if(content!=null)el.textContent=content;if(cls)el.className=cls;if(parent)parent.append(el);return el};
 const title=$('beginnerGuideTitle');
 title.textContent='Learn How to Play';
 title.nextElementSibling.textContent='Learn. Practise. Defend.';
 dialog.querySelector('.beginner-guide-list')?.remove();
 const nav=node('nav',null,dialog,'codex-tabs');nav.setAttribute('aria-label','Codex sections');
 const sections=[['training','Training'],['learn','Game Guide'],['mechanics','Mechanics']];
 const style=document.createElement('style');style.textContent=`
#beginnerGuide{width:min(720px,96vw);max-height:94dvh;padding:clamp(12px,2vw,22px);background:linear-gradient(150deg,#17232e,#0c141e 65%);color:#e4e8ed;border:1px solid #74613f;border-radius:14px}
#beginnerGuide #beginnerGuideTitle{font-size:clamp(19px,4vw,27px);color:#e8ce98}
#beginnerGuide .codex-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;padding:4px;background:#0b131d;border:1px solid #394451;border-radius:9px;margin:10px 0}
#beginnerGuide .codex-tabs button{min-width:0;min-height:38px;padding:6px 3px;font-size:clamp(11px,2.8vw,14px);border:0;border-radius:6px;background:transparent;color:#cbd3dc;box-shadow:none}
#beginnerGuide .codex-tabs button[aria-pressed=true]{background:#67512f;color:#fff0cd}
#beginnerGuide .codex-body{padding:0 2px;min-height:0}
#beginnerGuide .codex-entry{background:#17232e;border:1px solid #394754;border-radius:8px;margin:6px 0;padding:10px 12px;color:#dce4eb}
#beginnerGuide .codex-entry summary{color:#e8d3a8;font-size:14px;font-weight:600;cursor:pointer}
#beginnerGuide .codex-entry[open]{border-color:#8a744b}
#beginnerGuide .codex-body p,#beginnerGuide .codex-body li{color:#c8d2dc;font-size:13px;line-height:1.55}
#beginnerGuide .codex-body h3{color:#e3c78f;font-size:17px;margin:12px 0 7px}
#beginnerGuide .codex-entry button{min-height:34px;font-size:12px;padding:6px 12px}
#beginnerGuide progress{height:7px;accent-color:#c4a36a}
#beginnerGuide .codex-feature{background:#222a2c;border:1px solid #796644;border-radius:9px;padding:12px}
#beginnerGuideClose{min-height:34px;padding:6px 12px;font-size:13px}
#initiationComplete{box-sizing:border-box;width:min(480px,94vw);max-height:92dvh;overflow:auto;margin:auto;padding:clamp(18px,4vw,30px);border:1px solid #a98b51;border-radius:14px;background:radial-gradient(ellipse at 50% 0,#3c3324 0%,#182631 45%,#0c141e 100%);box-shadow:0 16px 64px #000b;color:#e9e4d8;text-align:center}
#tutorialReminder{box-sizing:border-box;width:min(420px,92vw);max-height:90dvh;overflow:auto;margin:auto;padding:clamp(18px,4vw,26px);border:1px solid #9f8555;border-radius:12px;background:radial-gradient(ellipse at 50% 0,#3b3225 0%,#192631 40%,#0d1721 100%);box-shadow:0 16px 60px #000b;color:#e8e1d1;text-align:center}
#tutorialReminder::backdrop{background:#070d16b8;backdrop-filter:blur(4px)}
#tutorialReminder .tutorial-crest{display:block;width:60px;height:60px;object-fit:contain;margin:0 auto 11px;filter:drop-shadow(0 0 12px #d4af6350)}
#tutorialReminder h2{margin:0 0 7px;color:#f0d6a0;font-size:clamp(21px,5vw,27px);line-height:1.15}
#tutorialReminder p{margin:0 0 12px;color:#cbd4dc;font-size:13px;line-height:1.5}
#tutorialReminder .tutorial-reward{display:flex;align-items:center;justify-content:center;gap:8px;margin:12px 0 16px;padding:10px 8px;background:#131c25b0;border:1px solid #706043;border-radius:8px;color:#e8d6b2;font-size:13px;font-weight:600}
#tutorialReminder .tutorial-reward-mark{color:#c8c8c4;font-size:22px}
#tutorialReminder .tutorial-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#tutorialReminder .action{min-height:42px;padding:7px 10px;white-space:normal;font-size:13px}
#tutorialReminder .tutorial-dismiss{display:flex;align-items:center;justify-content:center;gap:8px;margin-top:14px;color:#c1c8cf;font-size:12px;cursor:pointer}
#tutorialReminder .tutorial-dismiss input{width:16px;height:16px;accent-color:#c3a269;cursor:pointer}
@media(max-width:310px){#tutorialReminder .tutorial-actions{grid-template-columns:1fr}}
#initiationComplete::backdrop{background:#080e17c9;backdrop-filter:blur(5px)}
#initiationComplete .init-crest{width:75px;height:75px;object-fit:contain;margin:0 auto 8px;filter:drop-shadow(0 0 15px #d4af634b)}
#initiationComplete h2{color:#efd7a1;font-size:clamp(23px,5vw,32px);margin:0 0 5px;line-height:1.15}
#initiationComplete p{margin:5px 0 12px;color:#cbd4dc;font-size:13px;line-height:1.5}
#initiationComplete .init-trial{display:flex;justify-content:center;align-items:center;gap:8px;color:#dfc58b;font-size:14px;font-weight:700;margin:12px 0}
#initiationComplete .init-reward{padding:14px;border:1px solid #716149;border-radius:10px;background:#111a23b8;margin:15px 0}
#initiationComplete .init-reward h3{color:#eee4ce;margin:0 0 10px;font-size:17px}
#initiationComplete .init-runes{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;max-width:320px;margin:auto}
#initiationComplete .init-rune{display:grid;justify-items:center;gap:3px;min-width:0;border:1px solid #827d71;background:linear-gradient(160deg,#35383a,#1b242d);border-radius:7px;padding:7px 2px;color:#d5d2c8;font-size:10px}
#initiationComplete .init-rune-mark{display:grid;place-items:center;width:32px;height:32px;border:1px solid #b7b5b2;clip-path:polygon(50% 0,90% 22%,90% 78%,50% 100%,10% 78%,10% 22%);background:linear-gradient(140deg,#aeb4b8,#54616b 55%,#969da2);color:#f6f4ee;font-size:23px;text-shadow:0 1px 5px #1d252e}
#initiationComplete .init-rune small{font-size:10px}
#initiationComplete .init-status{margin:10px 0 0;min-height:20px;color:#c6d4db;font-size:12px;line-height:1.45}
#initiationComplete .init-status[data-state=success]{color:#a4d9a9}
#initiationComplete .init-status[data-state=error]{color:#e9b38c}
#initiationComplete .init-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}
#initiationComplete .action{min-height:42px;white-space:normal;font-size:13px}
#initiationComplete .init-secondary{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:10px}
#initiationComplete .init-secondary .action{min-height:34px;font-size:12px}
#initiationComplete [hidden]{display:none!important}
@media(max-width:350px){#initiationComplete .init-actions{grid-template-columns:1fr}#initiationComplete .init-rune{font-size:9px}#initiationComplete .init-rune-mark{width:26px;height:26px;font-size:18px}}

`;document.head.append(style);
 const search=node('input',null,dialog,'codex-search');search.type='search';search.placeholder='Search…';search.setAttribute('aria-label','Search Codex');
 const body=node('div',null,dialog,'codex-body');body.id='codexBody';body.setAttribute('tabindex','0');body.setAttribute('aria-label','Codex content');
 const tabs=new Map();let selected='learn';

 const training=[
 ['camera','Camera & Controls','Drag the battlefield and use pinch, scroll or the zoom controls.'],
 ['maze','Making a Maze','Build walls or towers to lengthen the highlighted enemy route. Never block every route.'],
 ['build','Building Towers','Choose Arrow Tower and place it on a free tile. Towers attack automatically.'],
 ['upgrade','Upgrading Towers','Build an Arrow Tower, select it, compare stats and upgrade it.'],
 ['undo','Undo & Selling','Build two structures, undo the last build, then sell the remaining structure before sending a wave.'],
 ['waves','Sending Waves','Build a defence, send Wave 1, then send Wave 2 while the first is active.'],
 ['speed','Battle Speed & Pause','Try ×2 and ×5, then pause and resume.'],
 ['combo','Tower Combinations','Build an Ice Tower and a Cannon Tower near the enemy route.'],
 ['enemies','Understanding Enemies','Build a defence, send a wave and observe the enemies. Ground enemies follow the maze; flying enemies ignore it and need anti-air.'],
 ['gold','Gold & Lives','Build a tower and observe the gold cost. Send a wave and observe your gold and lives.'],
 ['air','Anti-Air Defence','Skyward Crossbow directly attacks flying enemies. Binding Totem grounds eligible flyers so ground towers can attack them. Build both.'],
 ['trial','Final Trial — The Initiation','Compulsory: survive 15 waves with at least one life remaining. Bosses arrive every five waves; prepare anti-air for Wave 15.']
 ];
 const trainingKey='aetheris.beginner.training.v2';
 function trainingDone(){try{return JSON.parse(localStorage.getItem(trainingKey)||'{}')||{}}catch(_){return {}}}
 function trainingURL(id){const u=new URL(location.pathname,location.origin);if(id){for(const [k,v] of Object.entries({battle:'1',map:'frontier',base:'S',mode:'freeplay',difficulty:'easy',mapTest:'1',tutorial:id,adv_startGold:'500',adv_mobHP:'40',adv_bosses:'0',adv_divine:'0',adv_autoWave:'0',adv_flying:'0',trials:'0'}))u.searchParams.set(k,v);if(id==='enemies'||id==='air')u.searchParams.set('adv_flying','1');if(id==='trial'){for(const [k,v] of Object.entries({mode:'campaign',adv_lives:'20',adv_bosses:'1',adv_flying:'1',adv_startGold:'100',adv_mobHP:'100'}))u.searchParams.set(k,v)}}else u.searchParams.set('tutorialMenu','1');return u.href}
 // Existing account backup already persists numeric reward receipts in coopClaims.
 // This key is reserved for tutorial initiation, not a co-op run.
 const initiationReceipt='tutorial:initiation:v1';
 const trainingComplete=()=>trainingDone().trial===true;
 const rewardClaimed=()=>Number(abyssProfile?.coopClaims?.[initiationReceipt])===15;
 function completionURL(){const u=new URL(location.pathname,location.origin);u.searchParams.set('tutorialComplete','1');u.searchParams.set('intro','off');return u.href}
 function destinationURL(kind){const u=new URL(location.pathname,location.origin);u.searchParams.set('intro','off');if(kind==='quick'||kind==='skirmish'){u.searchParams.set('realm','aetheris');u.searchParams.set('lobby','1');u.searchParams.set(kind==='quick'?'quick':'setup','1')}return u.href}
 function validTrial(){
  const expected=new URL(trainingURL('trial')).searchParams,actual=new URLSearchParams(location.search);
  return isMapTestBattle()&&gameMode==='campaign'&&mapId==='frontier'&&campaignLimit()===15&&
    training.filter(x=>x[0]!=='trial').every(x=>!!trainingDone()[x[0]])&&
    [...expected].every(([k,v])=>actual.get(k)===v)&&[...actual].every(([k,v])=>expected.get(k)===v);
 }
 function initiationDrops(){
  const drops=Array.from({length:5},()=>abyssDrop(0,1,Math.random,[100,0,0,0,0]));
  if(drops.length!==5||new Set(drops.map(r=>r.id)).size!==5||drops.some(r=>r.rarity!=='Common'||r.level!==1))throw Error('Unable to generate the five Common Runes. Try again.');
  return drops;
 }
 async function claimInitiation(){
  if(!lobbyVisible||isMapTestBattle()||!trainingComplete())throw Error('Complete the compulsory Final Trial first.');
  // Do not award a guest copy if an existing account session is still restoring.
  if(accountBoot)await accountBoot;
  if(!accountUser&&Object.keys(localStorage).some(k=>k==='sb-mdknntielanpgoozwlpm-auth-token'||k.startsWith('sb-mdknntielanpgoozwlpm-auth-token-')))throw Error('Account login could not be restored. Return to the menu, sign in and retry.');
  if(accountUser){
   const uid=accountUser.id;
   if(typeof accountProgressSync!=='function'||!accountClient)throw Error('Account save is not available. Please retry.');
   await accountProgressSync();
   if(accountUser?.id!==uid)throw Error('Your account changed. Please retry.');
   // Account progress may reload the menu to apply a newer cloud save.
   if(accountProgressState!=='ready')throw Error(accountProgressState==='conflict'?'Resolve the cloud/device save conflict in Progress, then reopen this screen.':'Account progress is still syncing. Please retry.');
   const base=casualStorage(accountProgressKey,null);
   if(!base||base.uid!==uid)throw Error('Account progress is not ready. Please retry.');
   if(rewardClaimed())return 'already_claimed';
   const local=accountProgressSnapshot(),hash=await accountProgressHash(local);
   if(base.hash!==hash)throw Error('Account progress changed. Please retry.');
   const {data,error}=await accountClient.rpc('aetheris_claim_tutorial_reward',{p_revision:base.revision,p_runes:initiationDrops()});
   if(error)throw Error('Could not save the account reward. Please retry.');
   if(accountUser?.id!==uid)throw Error('Your account changed. Please sign back in to sync the reward.');
   if(data?.status==='sync_required'){await accountProgressSync();throw Error('Account save changed. Please retry.')}
   if(data?.status!=='claimed'&&data?.status!=='already_claimed')throw Error('Reward not confirmed. Please retry.');
   // A successful account claim is already durable. The normal revision sync
   // imports it to the local Reliquary and reloads this completion page.
   await accountProgressSync();
   return data.status;
  }
  const claimGuest=()=>{
   // Re-read after acquiring the cross-tab lock. Saving the inventory and the
   // receipt together prevents a refresh/replay from granting another bundle.
   abyssProfile=abyssRead();
   if(rewardClaimed())return 'already_claimed';
   const drops=initiationDrops();
   if(!progressMutate(()=>{abyssProfile.coopClaims??={};abyssProfile.coopClaims[initiationReceipt]=15;abyssProfile.runes.push(...drops)}))throw Error('Could not save the reward on this device. Please retry.');
   try{profileObserveLocal()}catch(_){}
   return 'claimed';
  };
  return navigator.locks?.request?navigator.locks.request('aetheris-initiation-reward',claimGuest):claimGuest();
 }
 function openCompletion(){
  if(!lobbyVisible||!trainingComplete())return open('training');
  if($('initiationComplete')){$('initiationComplete').showModal();return}
  if(dialog.open)dialog.close();
  const screen=node('dialog',null,document.body);screen.id='initiationComplete';screen.setAttribute('aria-labelledby','initiationTitle');
  const crest=node('img',null,screen,'init-crest');crest.src='assets/branding/aetheris-crest.webp';crest.alt='';crest.width=75;crest.height=75;
  const h=node('h2','Initiation Complete',screen);h.id='initiationTitle';
  node('p','You have defended the Keep and completed your training.',screen);
  node('div','✓  15 / 15 waves survived',screen,'init-trial');
  const reward=node('section',null,screen,'init-reward');node('h3','5 × Common Runes',reward);
  const runes=node('div',null,reward,'init-runes');runes.setAttribute('aria-label','Five Common Runes');
  for(let i=0;i<5;i++){const tile=node('div',null,runes,'init-rune');node('span','✦',tile,'init-rune-mark').setAttribute('aria-hidden','true');node('small','Common',tile)}
  const status=node('p','Saving your reward…',reward,'init-status');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
  const actions=node('div',null,screen,'init-actions'),secondary=node('div',null,screen,'init-secondary');
  const button=(label,parent,fn,primary=false)=>{const b=node('button',label,parent,'action'+(primary?' primary':''));b.type='button';b.onclick=fn;return b};
  const quick=button('Quick Play',actions,()=>location.assign(destinationURL('quick')),true);
  const skirmish=button('Skirmish',actions,()=>location.assign(destinationURL('skirmish')));
  const reliquary=button('Rune Reliquary',secondary,()=>{screen.close();const u=new URL(location.href);u.searchParams.delete('tutorialComplete');history.replaceState(null,'',u);$('hubReliquaryOpen')?.click();document.querySelector('#runeReliquaryHub .rune-dash-tab[data-page="owned"]')?.click()});
  const home=button('Main Menu',secondary,()=>location.assign(destinationURL('home')));
  const retry=button('Retry reward',reward,claim);retry.hidden=true;
  let busy=false;
  screen.addEventListener('cancel',e=>{e.preventDefault();if(!busy)location.assign(destinationURL('home'))});
  async function claim(){
   if(busy)return;busy=true;retry.hidden=true;status.dataset.state='pending';status.textContent='Saving your reward…';
   for(const b of [quick,skirmish,reliquary,home])b.disabled=true;
   try{
    const state=await claimInitiation();
    status.dataset.state='success';
    status.textContent=state==='claimed'?(rewardClaimed()?'5 Common Runes added to your Rune Reliquary.':'5 Common Runes saved to your account. Your inventory will refresh when sync completes.'):rewardClaimed()?'Your one-time reward has been claimed.':'Your account has already claimed this reward.';
   }catch(e){status.dataset.state='error';status.textContent=e?.message||'Reward could not be saved. Please retry.';retry.hidden=false}
   finally{busy=false;for(const b of [quick,skirmish,reliquary,home])b.disabled=false}
  }
  screen.showModal();void claim();
 }
 function tutorialMenu(){
 heading('Beginner Training');para('Read each lesson, practise it, or select I already know. The Final Trial cannot be skipped.');
 const done=trainingDone(),lessons=training.filter(x=>x[0]!=='trial');
 const progress=lessons.filter(x=>done[x[0]]).length;para(progress+' / '+lessons.length+' lessons acknowledged');
 const bar=node('progress',null,body);bar.max=lessons.length;bar.value=progress;bar.style.width='100%';
 const order=['maze','build','upgrade','undo','waves','speed','camera','combo','air','enemies','gold','trial'];
 for(const [i,id] of order.entries()){const [,name,desc]=training.find(x=>x[0]===id);const trial=id==='trial';
 const box=node('details',null,body,'codex-entry');box.open=trial||(!done[id]&&id===order.find(k=>!done[k]));
 node('summary',(trial?'Compulsory · ':i+1+'. ')+name+(done[id]===true?' · Completed':done[id]==='skipped'?' · Skipped':''),box);para(desc,box);
 const row=node('div',null,box);row.style.cssText='display:flex;gap:8px;flex-wrap:wrap';
 const b=node('button',done[id]===true?'Replay':trial?'Begin Final Trial':'Practice',row,'action');b.type='button';b.onclick=()=>location.assign(trainingURL(id));if(trial&&progress<lessons.length)b.disabled=true;
 if(!trial){const skip=node('button','I already know',row,'action');skip.type='button';skip.onclick=()=>{const d=trainingDone();if(d[id]!==true)d[id]='skipped';try{localStorage.setItem(trainingKey,JSON.stringify(d))}catch(_){}render()}}
 if(trial)para('15 waves · Bosses at 5, 10 and 15 · Flying enemies at 15 · 20 lives',box);
 }
 const reward=node('section',null,body,'codex-feature');heading('Beginner reward',reward);para(rewardClaimed()?'5 × Common Runes — one-time reward claimed.':'5 × Common Runes — awarded once when you survive the Final Trial.',reward);
 if(trainingComplete()){const view=node('button','View completion',reward,'action primary');view.type='button';view.onclick=()=>location.assign(completionURL())}
 }
 function initTraining(){
 const id=new URLSearchParams(location.search).get('tutorial'),lesson=training.find(x=>x[0]===id);if(!lesson)return;
 if(id==='trial'&&!validTrial()){location.replace(trainingURL(null));return}
 const layout=$('liveBattleLayout');if(!layout||!Array.isArray(grid))return;
 const panel=node('aside',null,layout);panel.id='beginnerTrainingPanel';panel.style.cssText='position:absolute;z-index:35;left:8px;top:calc(var(--v6-header-height,80px) + 12px);width:min(220px,43vw);max-height:42dvh;overflow:auto;background:#101c26ed;color:#f1e5c9;border:1px solid #a88b53;border-radius:9px;padding:7px;box-sizing:border-box;font:12px system-ui;pointer-events:auto';
 const title=node('strong',lesson[1],panel),tip=node('p',lesson[2],panel);tip.style.margin='4px 0';const status=node('small','Practice objective',panel);const buttons=node('div',null,panel);buttons.style.cssText='display:flex;gap:4px;flex-wrap:wrap;margin-top:5px';
 const button=(label,fn)=>{const b=node('button',label,buttons,'action');b.type='button';b.style.cssText='font-size:11px;padding:4px 7px;min-height:28px';b.onclick=fn;return b};
 button('Menu',()=>location.assign(trainingURL(null)));button('Restart',()=>location.assign(trainingURL(id)));
 const baseRoute=(routes||[]).reduce((n,r)=>n+(r?.length||0),0),baseLives=lives,baseGold=gold;
 let maxCount=0,undone=false,sold=false,saw2=false,saw5=false,pausedOnce=false,resumed=false,rushed=false,dragged=false,zoomed=false,finished=false,lastCount=0,lastWave=wave,lastActive=active;
 let down=null;const field=$('battlefield');field?.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY];if(e.isPrimary===false)zoomed=true});field?.addEventListener('pointermove',e=>{if(down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])>12)dragged=true});window.addEventListener('pointerup',()=>down=null);field?.addEventListener('wheel',()=>zoomed=true,{passive:true});field?.addEventListener('click',e=>{if(e.target.closest('button')&&/zoom|fit/i.test((e.target.closest('button').title||'')+' '+(e.target.closest('button').getAttribute('aria-label')||'')))zoomed=true});
 let undoPending=false,sellPending=false;
 $('undo')?.addEventListener('click',()=>{undoPending=true},true);
 $('toolSell')?.addEventListener('click',()=>{sellPending=true},true);
 function finish(){if(finished)return;finished=true;clearInterval(timer);const done=trainingDone();done[id]=true;
  try{localStorage.setItem(trainingKey,JSON.stringify(done))}catch(_){status.textContent='Progress could not be saved. Retry saving before leaving.';button('Retry save',()=>{finished=false;finish()});return}
  if(id==='trial'){location.replace(completionURL());return}
  title.textContent='Lesson Complete';tip.textContent=lesson[1];status.textContent='Objective achieved.';button('Return to lessons',()=>location.assign(trainingURL(null)))}
 const timer=setInterval(()=>{if(!Array.isArray(grid))return;const towers=grid.filter(Boolean),count=towers.length;maxCount=Math.max(maxCount,count);if(count<lastCount&&undoPending){undone=true;undoPending=false}else if(count<lastCount&&sellPending){sold=true;sellPending=false}if(speed===2)saw2=true;if(speed===5)saw5=true;if(battlePaused)pausedOnce=true;else if(pausedOnce)resumed=true;if(wave>lastWave&&lastActive)rushed=true;lastCount=count;lastWave=wave;lastActive=active;
 const route=(routes||[]).reduce((n,r)=>n+(r?.length||0),0);
 const tests={camera:[dragged&&zoomed,'Move and zoom'],maze:[count>=3&&route>baseRoute,'Structures: '+count+'/3 · Extend the route'],build:[towers.some(t=>t.type==='arrow'),'Build an Arrow Tower'],upgrade:[towers.some(t=>t.type==='arrow'&&(t.tier||1)>1),'Upgrade an Arrow Tower'],undo:[maxCount>=2&&undone&&sold,'Undo: '+(undone?'done':'pending')+' · Sell: '+(sold?'done':'pending')],waves:[rushed&&wave>=2,'Send another wave during combat'],speed:[saw2&&saw5&&resumed,'×2 '+(saw2?'✓':'○')+' · ×5 '+(saw5?'✓':'○')+' · Pause/resume '+(resumed?'✓':'○')],combo:[towers.some(t=>t.type==='ice')&&towers.some(t=>t.type==='cannon'),'Build Ice and Cannon'],enemies:[wave>=1&&enemies.length>0,'Observe an active wave'],gold:[count>0&&gold<baseGold&&wave>=1,'Build and send a wave'],air:[towers.some(t=>t.type==='antiair')&&towers.some(t=>t.type==='shackle'),'Build Skyward and Binding Totem'],trial:[wave===15&&over&&!active&&lives>0&&battleRecord?.cleared===15,'Survive 15 waves · '+wave+'/15'+(wave>=14?' · Prepare anti-air!':'')]};
 const [ok,msg]=tests[id];status.textContent=msg;if(ok)finish()
 },100);
 }

 const heading=(text,parent=body)=>node('h3',text,parent);
 const para=(text,parent=body)=>node('p',text,parent);
 function detail(parent,label,text,open=false){
  const box=node('details',null,parent,'codex-entry');box.open=open;node('summary',label,box);if(text)para(text,box);return box;
 }
 const list=(items,parent=body)=>{const ul=node('ul',null,parent);for(const item of items)node('li',item,ul);return ul};
 const match=(q,...values)=>!q||values.join(' ').toLowerCase().includes(q);
 function mazePath(cols,rows,from,to,towers){
  const queue=[from],previous=new Map([[from,null]]);
  for(let i=0;i<queue.length;i++){
   const at=queue[i];if(at===to){const path=[];for(let p=at;p!==null;p=previous.get(p))path.push(p);return path.reverse()}
   const x=at%cols,y=Math.floor(at/cols);
   for(const [nx,ny] of [[x+1,y],[x,y+1],[x-1,y],[x,y-1]]){
    if(nx<0||ny<0||nx>=cols||ny>=rows)continue;const next=ny*cols+nx;
    if(!previous.has(next)&&!towers.has(next)){previous.set(next,at);queue.push(next)}
   }
  }
  return [];
 }
 function mazeExample(parent){
  const cols=9,rows=5,spawn=18,keep=26;
  const towers=new Set([11,20,29,38,5,14,23,32]);
  const examples=node('div',null,parent,'codex-mazes');
  for(const [label,blocked] of [['Before building',new Set()],['After building',towers]]){
   const path=mazePath(cols,rows,spawn,keep,blocked),route=new Set(path);
   const fig=node('figure',null,examples);
   node('figcaption',label+' · '+(path.length-1)+' steps',fig);
   const board=node('div',null,fig,'codex-maze');board.setAttribute('role','img');board.setAttribute('aria-label',label+': '+(path.length-1)+' steps from spawn to keep'+(blocked.size?', diverted by eight towers.':', straight route.'));
   for(let i=0;i<cols*rows;i++){
    const kind=i===spawn?'spawn':i===keep?'keep':blocked.has(i)?'tower':route.has(i)?'route':'ground';
    const tile=node('span',kind==='spawn'?'S':kind==='keep'?'K':kind==='tower'?'T':'',board,'codex-tile '+kind);tile.setAttribute('aria-hidden','true');
   }
  }
  const legend=node('div',null,parent,'codex-legend');
  for(const [kind,label] of [['spawn','S · Spawn'],['keep','K · Keep'],['tower','T · Tower'],['route','Enemy route']]){
   const item=node('span',null,legend);node('i',null,item,'codex-key '+kind);item.append(document.createTextNode(label));
  }
  node('small','Illustrative battlefield. The highlighted squares show an open route, not a pre-built road.',parent,'codex-muted');
 }
 function learn(){
  heading('Your objective');
  para('Defend your Keep. Defeat enemies before they reach it. Enemies that get through cost lives; kills and completed waves earn gold.');
  const steps=node('ol',null,body,'codex-steps');
  for(const [a,b] of [
   ['Build','Tap Build, choose a tower, then tap an available tile. Towers attack automatically.'],
   ['Create the maze','Use the towers themselves to redirect enemies and extend their route. Walls can also help.'],
   ['Start the wave','Press the wave button when ready. Watch the enemies and adjust your defence.'],
   ['Upgrade & survive','Use earned gold to upgrade or add towers. Inspect a tower for stats; sell or undo construction when allowed.']
  ]){const li=node('li',null,steps);node('strong',a,li);para(b,li)}
  const maze=node('section',null,body,'codex-feature');
  heading('Maze defence: you create the path',maze);
  para('Aetheris is a maze defence game, not a fixed-path tower defence. Every normal tower occupies a tile and blocks ground movement. The enemy route changes as you build.',maze);
  mazeExample(maze);
  list(['Build staggered rows of towers to make a longer, winding route.','Keep at least one continuous route from every active entrance to its Keep. Diagonal gaps do not count; placements that block a route are rejected.','Watch the highlighted tile trail as you build. Place damage and slowing towers where enemies pass them more than once.','Floor traps are walkable and do not form maze walls. Flying enemies ignore the maze and need anti-air coverage.'],maze);
  const tips=detail(body,'Beginner tips',null,true);
  list(['Start with Quick Play on Easy and enable beginner tips.','Combine damage towers with Ice and other control effects.','Inspect the upcoming wave: mix physical and magic damage to counter resistances.','Bosses normally appear every 5 waves. Flying waves begin from wave 15 in standard play; custom settings and modes can differ.','Save some gold for upgrades and anti-air. Use slower speeds while learning.'],tips);
  const modes=detail(body,'Game modes',null);
  for(const [a,b] of [['Aetheris','Solo battles: learn the basics in Quick Play or customise a Skirmish. Campaign normally lasts 50 waves; Endless, Freeplay, Hardcore and No Markets offer different rules.'],['Abyssal','Descend into the Abyssal Ruins, collect runes and draft Blessings or Abyssal Pacts as available.'],['Aeternum','Play online co-op or versus. Coordinate your defences or compete against another player.']]){
   node('h4',a,modes);para(b,modes);
  }
 }
 function towers(q){
  para('Choose a tower to see what it does and its upgrade branches. Stats and costs below are base values from the game; runes, mastery, blessings and settings can change them.');
  const groups={'Combat towers':[],'Walls & support':[],'Floor traps':[],'Economy':[]};
  for(const [type,d] of Object.entries(defs)){
   if(type==='burning')continue; // Hidden from the current build menu.
   const group=d.trap?'Floor traps':type==='wall'||d.buff?'Walls & support':['market','bank','casino'].includes(type)?'Economy':'Combat towers';
   const levels=(upgrades[type]?[[1,0],[2,0],[3,0],[3,1]]:[[1,0]]).map(([tier,branch])=>({tier,branch,d:profile(type,tier,branch)}));
   if(match(q,type,...levels.flatMap(x=>[x.d.name,x.d.desc])))groups[group].push({type,d,levels});
  }
  let count=0;
  for(const [group,entries] of Object.entries(groups)){
   if(!entries.length)continue;heading(group);count+=entries.length;
   for(const {type,d,levels} of entries){
    const box=detail(body,d.name+' · '+d.cost+'G',d.desc,!!q);
    if(levels.length>1)node('small','Tier 1 → Tier 2 → choose one of two final upgrades.',box,'codex-muted');
    for(const {tier,branch,d:level} of levels){
     const row=node('div',null,box,'codex-stat-row');
     node('strong',(levels.length>1?'Tier '+tier+(tier===3?(branch?'B':'A'):'')+' · ':'')+level.name+' · '+(tier===1?'Build ':'Upgrade ')+level.cost+'G',row);
     if(tier>1)para(level.desc,row);
     if(type!=='wall')para(statSummary(level),row);
     if(type==='wall')para('Blocks ground movement; use it to extend the maze or convert it to a tower when permitted.',row);
    }
   }
  }
  if(!count)para('No towers match your search.');
 }
 function enemies(q){
  para('Ground enemies follow your maze; airborne enemies bypass it. Expand a family to learn its strengths and weaknesses. These are base stats, before wave and difficulty scaling.');
  const counters=detail(body,'Which towers should I build?',null);
  list(['Armoured: magic damage or armour penetration.','Magic resistant: physical damage.','Fast or swarming: slows and splash damage.','Flying: Skyward is dedicated anti-air; other eligible ranged towers also hit air. Binding can temporarily ground flyers.','Bosses: concentrated damage and a long route for ground bosses; inspect special abilities.'],counters);
  const groups=new Map();
  const roster={...foundryEnemyStats,...Object.fromEntries(Object.entries(species).filter(([,d])=>d.siegeOnly))};
  for(const [id,d] of Object.entries(roster)){
   const group=d.siegeOnly?'Siege units':d.boss?'Bosses':d.family?d.family.charAt(0).toUpperCase()+d.family.slice(1):'Other';
   if(!match(q,id,d.name,d.desc,group,d.flying?'flying air':'ground',Object.keys(d.elementResistance||{}),Object.keys(d.elementWeakness||{})))continue;
   if(!groups.has(group))groups.set(group,[]);groups.get(group).push(d);
  }
  for(const [group,entries] of groups){
   const family=detail(body,group+' · '+entries.length,null,!!q);
   for(const d of entries){
    const entry=detail(family,d.name+(d.boss?' · Boss':'')+(d.flying?' · Flying':''),d.desc,!!q);
    const stats=['Base HP '+d.baseHP,'Base speed '+fmt(d.movementSpeed)+' tiles/s','Armour '+pct(d.armor),'Magic resistance '+pct(d.magicResistance)];
    for(const [k,v] of Object.entries(d.elementResistance||{}))stats.push(k+' resistance '+pct(v));
    for(const [k,v] of Object.entries(d.elementWeakness||{}))stats.push(k+' weakness '+pct(v));
    if(d.regen)stats.push('Regeneration '+fmt(d.regen*100)+'%/s');
    if(d.slowRes)stats.push('Slow resistance '+pct(d.slowRes));
    if(d.stunRes)stats.push('Stun resistance '+pct(d.stunRes));
    para(stats.join(' · '),entry);
   }
  }
  if(!groups.size)para('No enemies match your search.');
 }
 function mechanics(){
  heading('Combat basics');
  for(const [name,desc] of [
   ['Physical & magic damage','Physical damage is reduced by armour; magic damage is reduced by magic and elemental resistances. Mix both types.'],
   ['Critical hits & penetration','Critical chance is the probability of a stronger hit. Critical damage is its multiplier. Penetration bypasses a fraction of the corresponding defence.'],
   ['Damage per second & damage over time','DPS measures damage per second. Burning and poison apply damage over time (DOT). Repeated effects usually refresh rather than stack indefinitely.'],
   ['Range, splash & control','Range is how far a tower can reach. Splash hits nearby enemies. Slow, stun, freeze and root delay enemies; resistance and immunity may weaken them.'],
   ['Air versus ground','Skyward attacks airborne enemies; Binding can ground eligible flyers, with immunity after release. Ground traps cannot hit airborne enemies.'],
   ['Elemental reactions','Some effects make others stronger: soaked enemies take extra water, shock and poison damage, and frozen enemies take extra physical damage.']
  ])detail(body,name,desc);
  heading('Progression');
  const runes=detail(body,'Runes & Runewords','Equip runes to customise tower families and other bonuses. Equip up to six total; Legendary and Unique are each capped at two.',true);
  const rarity=node('div',null,runes,'codex-rarities');
  for(const [i,label] of abyssRarities.entries()){
   const item=node('span',label,rarity);item.style.borderColor=abyssColors[i];item.style.color=abyssColors[i];
  }
  para('Merge matching runes to increase their level up to '+ABYSS_MAX_RUNE_LEVEL+'. Matching equipped rune sequences can activate Runewords.',runes);
  const mastery=detail(body,'Mastery & veterancy','Mastery is persistent tower-family progression where supported. Veterancy is earned by eligible damage towers during a battle.');
  list(veteranRanks.map(r=>r.name+' · '+r.xp.toLocaleString()+' damage dealt · +'+pct(r.damage)+' damage'+(r.haste?' · +'+pct(r.haste)+' attack speed':'')),mastery);
  detail(body,'Blessings & Abyssal Pacts','When enabled, Blessings strengthen your current run. In the Abyssal Ruins, Pacts offer a reward alongside a drawback. Read each card before choosing.');
  detail(body,'Gold & economy','Kills and wave rewards pay for construction. Economy buildings can increase or manage your income, but some modes restrict them. Build enough defence before investing.');
 }
 function render(){
  const q=search.value.trim().toLowerCase();body.replaceChildren();
  if(selected==='training')tutorialMenu();else if(selected==='learn')learn();else if(selected==='towers')towers(q);else if(selected==='enemies')enemies(q);else mechanics();
 }
 function select(key){
  selected=key;search.value='';search.hidden=!['towers','enemies'].includes(key);search.placeholder=key==='towers'?'Search towers or effects':'Search enemies or traits';
  for(const [id,b] of tabs)b.setAttribute('aria-pressed',String(id===key));
  render();body.scrollTop=0;
 }
 for(const [key,label] of sections){
  const b=node('button',label,nav,'action');b.type='button';b.setAttribute('aria-controls','codexBody');b.onclick=()=>select(key);tabs.set(key,b);
 }
 search.addEventListener('input',render);
 function open(section='training'){select(typeof section==='string'&&tabs.has(section)?section:'training');if(!dialog.open)dialog.showModal()}
 close.onclick=()=>dialog.close();
 for(const id of ['codexMenuOpen','codexBattleOpen','quickGuide','beginnerHelp']){
  const b=$(id);if(!b)continue;b.textContent=id==='codexBattleOpen'?'? Learn How to Play':id==='quickGuide'?'? Learn How to Play':'Learn How to Play';b.setAttribute('aria-haspopup','dialog');b.onclick=open;
 }
 // Dedicated reference buttons preserve their more descriptive labels.
 for(const button of document.querySelectorAll('[data-codex-open]')){
  button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-controls','beginnerGuide');button.addEventListener('click',()=>open(button.dataset.codexSection||'learn'));
 }
 select('training');
 if(new URLSearchParams(location.search).has('tutorialMenu'))open('training');
 // Optional first-time reminder. Session dismissal is separate from the
 // persistent opt-out; neither changes training progress or unlock eligibility.
 const tutorialReminderKey='aetheris.tutorial.reminder.v1';
 function reminderOwner(){return typeof accountUser!=='undefined'&&accountUser?.id?accountUser.id:'guest'}
 function reminderStorageKey(){return tutorialReminderKey+':'+reminderOwner()}
 function reminderDismissed(){
  const key=reminderStorageKey();
  try{if(localStorage.getItem(key)==='off')return true}catch(_){}
  try{if(sessionStorage.getItem(key)==='later')return true}catch(_){}
  return false;
 }
 function reminderComplete(){return trainingComplete()||rewardClaimed()}
 function rememberReminder(permanent){
  const key=reminderStorageKey();
  try{sessionStorage.setItem(key,'later')}catch(_){}
  if(permanent)try{localStorage.setItem(key,'off')}catch(_){}
 }
 function reminderLaunchEligible(params){
  return lobbyVisible&&!params.get('realm')&&params.get('abyss')!=='1'&&
  !['tutorial','tutorialMenu','tutorialComplete','battle','mp','resume','challenge','leaderboard','localRecords','setup','quick','code','error','error_description'].some(k=>params.has(k))&&
  !/(access_token|refresh_token|type=recovery|error_description)=/.test(location.hash);
 }
 function reminderHomeReady(preview=false){
  const menu=$('realmMainMenu');
  if(!menu||menu.hidden||!document.body.classList.contains('in-realm-home')||document.querySelector('dialog[open]'))return false;
  const frame=$('aetherisCinematicFrame');
  if(frame){
   // Wait for the title gate. Never interrupt the realm selection screen.
   try{const doc=frame.contentDocument;if(!doc||doc.readyState==='loading'||!doc.getElementById('startupIntro')||doc.documentElement.dataset.intro||doc.body?.dataset.screen!=='home')return false}catch(_){return false}
  }
  // Do not show a tutorial to a returning account while its completed
  // progression may still be loading from a different device.
  if(!preview&&typeof accountUser!=='undefined'&&accountUser&&typeof accountProgressState!=='undefined'&&accountProgressState!=='ready')return false;
  return true;
 }
 function showTutorialReminder(preview=false){
  if($('tutorialReminder')||(!preview&&(reminderComplete()||reminderDismissed())))return;
  const prompt=node('dialog',null,document.body);prompt.id='tutorialReminder';prompt.setAttribute('aria-labelledby','tutorialReminderTitle');
  const crest=node('img',null,prompt,'tutorial-crest');crest.src='assets/branding/aetheris-crest.webp';crest.alt='';crest.width=60;crest.height=60;
  const started=!preview&&training.filter(x=>x[0]!=='trial').some(x=>!!trainingDone()[x[0]]);
  const heading=node('h2',started?'Continue your training?':'New to Aetheris?',prompt);heading.id='tutorialReminderTitle';
  node('p',started?'Finish the remaining lessons and take on the Final Trial.':'Learn maze defence, tower upgrades and anti-air in Beginner Training. Skip any lesson you already know.',prompt);
  const prize=node('div',null,prompt,'tutorial-reward');node('span','✦',prize,'tutorial-reward-mark').setAttribute('aria-hidden','true');node('span','Final Trial · 15 waves · 5 Common Runes',prize);
  const actions=node('div',null,prompt,'tutorial-actions');
  const start=node('button',started?'Continue Tutorial':'Start Tutorial',actions,'action primary');start.type='button';
  const later=node('button','Not Now',actions,'action');later.type='button';
  const label=node('label',null,prompt,'tutorial-dismiss'),check=node('input',null,label);check.type='checkbox';check.id='tutorialReminderOptOut';label.append(document.createTextNode("Don't show again"));
  function dismiss(launch){
   if(!preview)rememberReminder(check.checked);prompt.close();prompt.remove();
   if(launch)open('training');
  }
  start.onclick=()=>dismiss(true);later.onclick=()=>dismiss(false);
  prompt.addEventListener('cancel',e=>{e.preventDefault();dismiss(false)});
  prompt.showModal();
 }
 function initTutorialReminder(){
  const params=new URLSearchParams(location.search);
  const preview=params.get('tutorialReminderPreview')==='1';
  if(!reminderLaunchEligible(params)||(!preview&&reminderComplete()))return;
  let accountSettled=preview;
  Promise.resolve(typeof accountBoot!=='undefined'?accountBoot:null).catch(()=>{}).then(()=>{accountSettled=true});
  // The cinematic title screen and login restoration can finish asynchronously.
  // Stop polling as soon as a preference or completion receipt is confirmed.
  const timer=setInterval(()=>{
   if(!accountSettled)return;
   if(!preview&&(reminderComplete()||reminderDismissed())){clearInterval(timer);return}
   if(!reminderHomeReady(preview))return;
   clearInterval(timer);showTutorialReminder(preview);
  },350);
 }
 const launchParams=new URLSearchParams(location.search);
 document.addEventListener('DOMContentLoaded',initTutorialReminder,{once:true});
 if(launchParams.has('tutorial'))document.addEventListener('DOMContentLoaded',initTraining,{once:true});
 if(launchParams.has('tutorialComplete'))document.addEventListener('DOMContentLoaded',openCompletion,{once:true});
 if(launchParams.get('quick')==='1'&&lobbyVisible&&launchParams.get('realm')==='aetheris'){
  document.addEventListener('DOMContentLoaded',()=>{const drawer=$('quickLobby');if(drawer){drawer.open=true;drawer.scrollIntoView({block:'nearest'})}},{once:true});
 }
})();
