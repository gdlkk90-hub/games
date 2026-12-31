// Expedition Rune earning. Profile ownership is shared; territory state remains isolated.
// No test-wave jumps, sandbox or leaderboard submission can earn rune rewards.
const EXP_RUNE_MILESTONES={30:[100,0,0,0,0],50:[55,45,0,0,0],75:[0,65,35,0,0],100:[0,0,100,0,0],150:[0,0,75,25,0],200:[0,0,0,100,0],300:[0,0,0,90,10]};
function expMilestoneOdds(n){return EXP_RUNE_MILESTONES[n]||(n>300&&n%50===0?[0,0,0,Math.max(60,90-(n-300)/50*5),Math.min(40,10+(n-300)/50*5)]:null)}
function expRollRuneRarity(odds,rng=Math.random){let x=rng()*100;for(let i=0;i<odds.length;i++){if(x<odds[i])return abyssRarities[i];x-=odds[i]}return abyssRarities[odds.findLastIndex(n=>n>0)]}
const expBiomeRuneFamilies={highland:['prosperity','artificer','command'],valley:['nature','poison','prosperity'],dryland:['flame','flamejet','arrow'],desert:['flame','burning','tactics'],mountain:['cannon','blade','artificer'],alpine:['ice','shock','antiair'],ice:['ice','water','shackle']};
function expRuneDrop(n,odds,biome=null,rng=Math.random){const rarity=expRollRuneRarity(odds,rng),preferred=(expBiomeRuneFamilies[biome]||[]).filter(k=>abyssFamilies[k]&&runeArchetypes[k]?.length),all=Object.keys(abyssFamilies);const pool=preferred.length&&rng()<.65?preferred:all,f=pool[Math.min(pool.length-1,Math.floor(rng()*pool.length))],ars=runeArchetypes[f],ar=ars[Math.min(ars.length-1,Math.floor(rng()*ars.length))];const r=runeTargeted(f,rarity,ar.id,rng);if(r){r.depth=n;r.source='expedition';r.biome=biome||'milestone'}return r}
let expRuneSites=new Map(),expRunePaid=new Set(),expRunePending=new Map(),expRuneLast='No rune rewards this run.',expRuneDrops=0,expRuneDust=0;
function expResetRuneRun(){expRuneSites=new Map();expRunePaid=new Set();expRunePending=new Map();expRuneLast='No rune rewards this run.';expRuneDrops=0;expRuneDust=0}
function expRegisterRunicSite(m){expRuneSites.set(m.id,{id:m.id,type:m.runic.id,name:m.runic.name,biome:m.biome,discovered:wave,encounter:0,killed:false,done:false});expRuneLast='Discovered '+m.runic.name+' · '+m.id}
function expQueueReward(key,n,odds,biome,dust=0){if(expRunePaid.has(key)||expRunePending.has(key))return;expRunePending.set(key,{key,n,rune:odds?expRuneDrop(n,odds,biome):null,dust})}
function expFlushRuneRewards(){
 if(!expRunePending.size||expedition.sandbox)return;
 // Re-read the shared inventory immediately before the synchronous write, avoiding a stale launch snapshot.
 abyssProfile=abyssRead();
 const rewards=[...expRunePending.values()],drops=rewards.map(x=>x.rune).filter(Boolean),dust=rewards.reduce((n,x)=>n+x.dust,0);
 const ok=progressMutate(()=>{abyssProfile.runes.push(...drops);abyssProfile.runeDust=(abyssProfile.runeDust||0)+dust;runeAutoSalvage()});
 if(!ok){expRuneLast='Unable to save rewards. Retry at the next wave or in the territory shop.';return}
 for(const x of rewards){expRunePaid.add(x.key);expRunePending.delete(x.key)}
 expRuneDrops+=drops.length;expRuneDust+=dust;
 expRuneLast=[drops.length?drops.map(r=>r.rarity+' '+r.name).join(' · '):'',dust?'+'+dust+' Rune Dust':''].filter(Boolean).join(' · ')+' · shared inventory saved';
}
function expRuneClear(first,last){
 if(expedition.sandbox||lives<=0)return;
 for(let n=first;n<=last;n++){
  const odds=expMilestoneOdds(n);if(odds)expQueueReward('milestone:'+n,n,odds,null);
  for(const s of expRuneSites.values()){
   const age=n-s.discovered;if(age<=0)continue;
   if(s.type==='runeRuins'&&age>=1&&!s.done){expQueueReward(s.id+':ruins',n,[35,50,15,0,0],s.biome);s.done=true}
   if(s.type==='runeShrine'&&age>=3&&!s.done){expQueueReward(s.id+':shrine',n,null,s.biome,12);s.done=true}
   if(s.type==='runeDeposit'&&age%5===0)expQueueReward(s.id+':deposit:'+n,n,null,s.biome,1);
   if(s.type==='runeDungeon'&&s.encounter===n&&!s.done){if(s.killed){const odds=n>=200?[0,0,40,50,10]:n>=100?[0,0,75,25,0]:[0,20,80,0,0];expQueueReward(s.id+':dungeon',n,odds,s.biome);s.done=true}else{s.encounter=0;s.killed=false;expRuneLast='Elite escaped. You may challenge this dungeon again.'}}
  }
 }
 expFlushRuneRewards();expRenderRunePanel();
}
function expChallengeDungeon(s){if(active||over||pendingBlessing||expedition.pending||expForming()||s.done||s.encounter)return;s.encounter=wave+1;s.killed=false;expRuneLast='Elite encounter armed for wave '+s.encounter;expRenderRunePanel();preview()}
function expInstallRunePanel(){
 const dialog=$('expeditionDialog'),box=document.createElement('section');box.id='expRunePanel';box.className='expedition-rune-panel';box.innerHTML='<h3>Runic discoveries</h3><p id="expRuneSummary" aria-live="polite"></p><p id="expRuneLast"></p><ul id="expRuneSiteList"></ul><button type="button" id="expRuneRetry" class="action" hidden>Retry saving rewards</button><small>Runes are shared with Abyssal and the Rune Reliquary. Account sync resumes from the main menu.</small>';dialog.insertBefore(box,$('expeditionOffer'));$('expRuneRetry').onclick=()=>{expFlushRuneRewards();expRenderRunePanel()};expRenderRunePanel();
 const status=document.createElement('span');status.id='expRuneHud';status.style.cssText='display:block;color:#d9b7ff;font-size:11px;max-width:230px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';$('expeditionOpen').after(status);
}
function expRenderRunePanel(){
 const list=$('expRuneSiteList');if(!list)return;
 const next=[30,50,75,100,150,200,300].find(n=>n>wave)||Math.max(350,(Math.floor(wave/50)+1)*50);
 const summary=expRuneDrops+' rune drops · '+expRuneDust+' Rune Dust this run · Next milestone: '+next;
 $('expRuneSummary').textContent=summary;$('expRuneLast').textContent=expRuneLast;$('expRuneRetry').hidden=!expRunePending.size;
 const status=$('expRuneHud');if(status){status.textContent=expRuneDrops+' runes · '+expRuneDust+' dust';status.title=expRuneLast}
 const can=!active&&!over&&!pendingBlessing&&!expedition.pending&&!expForming(),sig=[can,wave,...[...expRuneSites.values()].map(s=>[s.id,s.done,s.encounter,s.killed].join(':'))].join('|');if(list.dataset.signature===sig)return;list.dataset.signature=sig;
 list.replaceChildren();if(!expRuneSites.size){const p=document.createElement('li');p.textContent='10% independent chance per purchased territory.';list.append(p)}
 for(const s of expRuneSites.values()){const li=document.createElement('li'),label=document.createElement('strong'),detail=document.createElement('span');label.textContent=s.id+' · '+s.name;const age=Math.max(0,wave-s.discovered);detail.textContent=s.done?([...expRunePending.keys()].some(k=>k.startsWith(s.id+':'))?'Reward waiting to save':'Claimed'):s.type==='runeRuins'?'Clear the next wave':s.type==='runeShrine'?Math.min(3,age)+'/3 waves':s.type==='runeDeposit'?'1 Dust every 5 cleared waves':s.encounter?'Elite armed for wave '+s.encounter:'Optional elite encounter';li.append(label,detail);if(s.type==='runeDungeon'&&!s.done&&!s.encounter){const b=document.createElement('button');b.type='button';b.className='action';b.textContent='Challenge elite';b.disabled=!can;b.onclick=()=>expChallengeDungeon(s);li.append(b)}list.append(li)}
}
// Use the same capped rune and Runeword engine, but only after Abyss-specific setup has completed.
const expPrevCombatActive=abyssCombatActive;abyssCombatActive=()=>mapId==='expedition'||expPrevCombatActive();
const expPrevQueue=makeQueue;makeQueue=function(n){const result=expPrevQueue(n);for(const s of expRuneSites.values())if(s.encounter===n&&!s.done){const kind=Object.keys(species).find(k=>/armou?red|knight/i.test(k)&&!species[k].boss&&!species[k].flying)||Object.keys(species).find(k=>!species[k].boss&&!species[k].flying);if(kind)result.push({kind,expRuneElite:s.id})}return result};
const expPrevSpawn=spawnWaveUnit;spawnWaveUnit=function(entry,...args){const delay=expPrevSpawn(entry,...args);if(entry?.expRuneElite){const e=enemies.at(-1);if(e){e.expRuneElite=entry.expRuneElite;e.hp*=4;e.max*=4;e.velocity*=.75;floatNotice(e.x,e.y,35,'RUNIC ELITE','#d5a5ff')}}return delay};
const expPrevDeath=onEnemyDeath;onEnemyDeath=function(e,...args){if(e.expRuneElite&&expRuneSites.has(e.expRuneElite))expRuneSites.get(e.expRuneElite).killed=true;return expPrevDeath(e,...args)};
