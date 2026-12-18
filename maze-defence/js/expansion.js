// Gameplay extension: independent of geometry and targeting priority.
const blessingPool=[
 ['precision','Marksman’s Instinct','+10 percentage points critical chance',.10],['poison','Alchemist’s Secret','+25% poison damage',.25],['winter','Endless Winter','+15% slow duration',.15],['wealth','Royal Wealth','+15% bounty income',.15],['splash','Siege Engineering','+25% splash radius',.25],['ward','Reinforced Defences','50% less tower stun duration',.5],['arcane','Arcane Overload','+15 percentage points magic penetration',.15],['architect','Master Architect','15% cheaper construction and upgrades',.15]
];
function buildCost(k){if(advanced.unlimitedGold&&!versus)return 0;return Math.ceil(defs[k].cost*challengeCost(k)*advScale('buildPrice')*(1-(blessings.architect||0))*(1-Math.min(.45,abyssEconomy('buildDiscount')+(k==='wall'?abyssEconomy('wallDiscount'):defs[k].trap?abyssEconomy('trapDiscount'):k==='market'?abyssEconomy('marketDiscount'):0))))}
function canBuildKind(k){if(!challengeCanBuild(k))return false;const economy=['market','bank','casino'].includes(k);if(economy&&(!advanced.economy||!modeAllowsMarket()))return false;if(advanced.towerLimit!=='Unlimited'&&grid.filter(Boolean).length>=Number(advanced.towerLimit))return false;return !economy||grid.filter(t=>t?.type===k).length<(k==='market'?4:1)}
function bountyMultiplier(trialKind=currentTrial?.[0],n=wave){return (abyssCombatActive()?abyssBattleFloor().bounty:1)*(abyssCombatActive()?Math.max(.2,1-abyssWaveCurse('bounty',n)):1)*gameOptions.resourcePercent/100*advScale('killGold')*(trialKind==='golden'?2:1)*(1+abyssEconomy('goldBounty',true))*(1+(blessings.wealth||0)+(grid.some(t=>t?.type==='market')&&economyEnabled()?abyssEconomy('marketBounty',true):0)+grid.reduce((n,t)=>n+(t?stats(t).bounty||0:0),0))}
// One shared wager counter per battlefield, preserved even if the hall is sold/rebuilt.
let casinoRound={wave:-1,count:0,last:''};
const casinoOdds=[[10,.5],[5,2.5],[3,8],[2,19],[1,20],[0,50]];
function casinoPayoutBands(){const boost=Math.min(.20,Math.max(0,abyssEconomy('casinoOdds',true)));return casinoOdds.map(([mult,weight])=>[mult,weight*(mult>1?1+boost:1)])}
function economyEnabled(){return advanced.economy&&modeAllowsMarket()&&!versus}
function economyWallet(slot=coopActive()?(coop.actor??coop.slot):0){return !coopActive()?gold:coop.settings.economy==='shared'?coop.treasury:(coopPlayer(slot)?.wallet||0)}
function economyAdjust(delta,slot=coopActive()?(coop.actor??coop.slot):0){
 if(!coopActive()){gold+=delta;return}
 if(coop.settings.economy==='shared')coop.treasury+=delta;
 else{const p=coopPlayer(slot);if(p)p.wallet+=delta;else coop.treasury+=delta}
 coopRefreshGold();
}
function bankPrincipal(t){return Math.max(0,Math.floor(Number(t?.bankDeposit)||0))}
function economyClearUndo(){undoHistory.length=0;if(coopActive())coop.undo={}}
function economyChanged(){economyClearUndo();if(coopActive()){coopCheckpoint(true);mpBroadcast(true)}}
function economyCanUse(t){if(!t||!economyEnabled()||advanced.unlimitedGold||active||over||pendingBlessing||!challengeCanEdit()||!mpCanAct())return false;if(!coopActive())return true;const slot=coop.actor??coop.slot;return coopCanBuild(slot)&&(coop.settings.economy==='shared'||(t.owner??0)===slot)}
function casinoUsed(){return casinoRound.wave===wave?casinoRound.count:0}
function weightedChoice(bands,weightIndex,random=Math.random){let roll=random()*bands.reduce((n,b)=>n+b[weightIndex],0);for(const b of bands){roll-=b[weightIndex];if(roll<0)return b}return bands.at(-1)}
function economyAction(i,action,amount){
 if(mpGuest()||!Number.isSafeInteger(amount)||amount<=0||!Number.isInteger(i)||i<0||i>=grid.length)return false;
 const t=grid[i];if(!economyCanUse(t))return false;const d=stats(t),wallet=economyWallet();
 if(action==='deposit'&&d.bankInterest){if(amount>wallet||bankPrincipal(t)+amount>d.bankCapacity)return false;t.bankDeposit=bankPrincipal(t)+amount;economyAdjust(-amount)}
 else if(action==='withdraw'&&d.bankInterest){if(amount>bankPrincipal(t))return false;t.bankDeposit=bankPrincipal(t)-amount;economyAdjust(amount)}
 else if(action==='wager'&&d.casinoWager){if(amount>wallet||amount>d.casinoWager||casinoUsed()>=d.casinoBets)return false;const used=casinoUsed(),[mult]=weightedChoice(casinoPayoutBands(),1);const payout=amount*mult+(mult===0?Math.floor(amount*Math.min(.15,Math.max(0,abyssEconomy('casinoLossGuard',true)))):0);casinoRound={wave,count:used+1,last:mult+'× payout · '+(payout-amount>=0?'+':'')+(payout-amount)+'G'};economyAdjust(payout-amount)}
 else return false;
 economyChanged();return true;
}
function bankRate(d,random=Math.random){
 // Bank-specialized Prosperity boosts positive interest weight only.
 const boost=Math.max(0,Math.min(.5,abyssEconomy('bankOdds',true)));
 const bands=d.bankBands.map(b=>[b[0],b[1],b[2]*(b[0]>0?1+boost:1)]);
 const [lo,hi]=weightedChoice(bands,2,random);return lo+Math.floor(random()*(hi-lo+1));
}
function settleBankInterest(trial=currentTrial){
 if(!economyEnabled()||advanced.unlimitedGold)return;
 for(const t of grid){if(t?.type!=='bank'||!bankPrincipal(t))continue;const d=stats(t),rate=bankRate(d),principal=bankPrincipal(t);
 const delta=Math.trunc(Math.min(principal,d.bankCapacity)*rate/100*(rate<0?1-Math.min(.25,Math.max(0,abyssEconomy('bankLossGuard',true))):trial?.[0]==='famine'?.5:1));
 t.bankDeposit=Math.max(0,principal+delta);t.bankLastRate=rate;t.bankLastDelta=delta;
 }
}
function incomeReward(trial=currentTrial,pending=0){
 if(versus)return resourceGold(vsIncome());
 const multiplier=(abyssCombatActive()?1+(abyssBoons.income||0):1)*advScale('incomeGold')*(1+abyssEconomy('goldIncome',true))*(trial?.[0]==='famine'?.5:1);
 let fixed=0;for(const t of grid){if(!t)continue;const d=stats(t);if(['bank','casino'].includes(t.type)&&!economyEnabled())continue;fixed+=(d.income||0)*(t.type==='market'?1+abyssEconomy('marketIncome',true):1)}
 return resourceGold(fixed*multiplier);
}
function towerBuff(i,k){const [x,y]=center(i);let best=0;grid.forEach((t,j)=>{if(!t||t.disabledUntil>fxTime)return;const d=stats(t);if(d.buff!==k)return;const [a,b]=center(j);if(Math.hypot(a-x,b-y)<=d.range)best=Math.max(best,d.value)});return best}
const veteranRanks=[{name:'Recruit',xp:0,damage:0,haste:0},{name:'Veteran',xp:600,damage:.05,haste:0},{name:'Elite',xp:3000,damage:.10,haste:.05}];
function veteranEligible(t){const d=stats(t);return !d.trap&&!!(d.damage||d.auraDps)}
function towerRank(t){return veteranRanks[veteranEligible(t)?(t.damageDone>=3000?2:t.damageDone>=600?1:0):0]}
function veteranLabel(t){if(!veteranEligible(t))return '';const r=towerRank(t),next=veteranRanks[veteranRanks.indexOf(r)+1];return r.name+' · '+(next?Math.floor(t.damageDone||0).toLocaleString()+' / '+next.xp.toLocaleString()+' damage':'Maximum rank')+' · +'+Math.round(r.damage*100)+'% damage'+(r.haste?' · +5% attack speed':'')}
function airborne(e){return !!e.flying&&!(e.groundedUntil>fxTime)}
function canHitLayer(t,d,e){if(d.airOnly)return airborne(e);if(!airborne(e))return true;return ['arrow','shock','flame','ice'].includes(t.type)&&!d.auraSlow&&!d.auraDps}
function bindFlyer(e,d){if(!airborne(e)||e.bindImmuneUntil>fxTime)return false;const duration=d.groundTime*(species[e.kind].boss?.5*(1+(d.bossBindDuration||0)):1);e.groundedUntil=fxTime+duration;e.bindImmuneUntil=e.groundedUntil+2;e.runeBinding={until:e.groundedUntil,weakness:d.groundVulnerability||0,slow:d.postBindSlow||0,duration:d.postBindDuration||2};e.pulseAt=fxTime;e.pulseRadius=.5;return true}
function buffedStats(t,i){
 const d=stats(t);if(!d.damage&&!d.auraSlow&&!d.auraDps&&!d.groundTime)return d;
 const b=t._buff||{},rank=towerRank(t),mult=1+rank.damage;return {...d,physicalDamage:d.physicalDamage*(1+(b.physical||0))*mult,magicDamage:d.magicDamage*(1+(b.magic||0))*mult,range:d.range+(d.fixedRange?0:(b.range||0)*S),rangeTiles:d.rangeTiles+(d.fixedRange?0:(b.range||0)),splash:d.splash*(1+(blessings.splash||0)),rate:d.rate/((1+(b.haste||0)+rank.haste)*(t.frostSlow?.5:1)*(currentTrial?.[0]==='spell'||rushSpell?.85:1)),criticalRate:Math.min(1,d.criticalRate+(b.crit||0)+(blessings.precision||0)),magicPierce:Math.min(1,d.magicPierce+(blessings.arcane||0)),poison:d.poison?[d.poison[0]*(1+(blessings.poison||0))*mult,d.poison[1]]:undefined,burn:d.burn?[d.burn[0]*mult,d.burn[1]]:undefined,auraDps:d.auraDps*(1+(blessings.poison||0))*mult,slow:d.slow?[d.slow[0],d.slow[1]*(1+(blessings.winter||0))]:undefined}
}
function recalcSupport(){const sources=[];grid.forEach((t,i)=>{if(!t)return;t._buff={};const d=stats(t);if(d.buff&&!(t.disabledUntil>fxTime))sources.push({i,d})});for(const {i,d} of sources){const [x,y]=center(i),r=Math.ceil(d.rangeTiles);for(let a=Math.max(0,i%C-r);a<=Math.min(C-1,i%C+r);a++)for(let b=Math.max(0,Math.floor(i/C)-r);b<=Math.min(R-1,Math.floor(i/C)+r);b++){const j=b*C+a,t=grid[j];if(!t)continue;const [u,v]=center(j);if(Math.hypot(u-x,v-y)<=d.range)t._buff[d.buff]=Math.max(t._buff[d.buff]||0,d.value)}}}
function nearby(e,r){return enemies.filter(a=>a!==e&&a.hp>0&&Math.hypot(a.x-e.x,a.y-e.y)<=r*S)}
function disableTowers(e,r,seconds){grid.forEach((t,i)=>{if(!t||defs[t.type].trap)return;const [x,y]=center(i);if(Math.hypot(x-e.x,y-e.y)<=r*S){const resist=Math.max(t._buff?.ward||0,blessings.ward||0);t.disabledUntil=Math.max(t.disabledUntil||0,fxTime+seconds*(1-resist));}});e.pulseAt=fxTime;e.pulseRadius=r}
function summon(parent,k,count){if(enemies.length>=180)return;for(let j=0;j<count&&enemies.length<180;j++){const e=createEnemy(k,parent.lane,parent.waveOrigin??wave,parent.trialKind??null);siegeInheritPath(e,parent);e.progress=Math.max(0,parent.progress-j*.16);e.summoned=true;enemyPosition(e);enemies.push(e)}}
function shieldAll(e,r,fraction=.25,duration=0){for(const a of new Set([...nearby(e,r),e])){const amount=a.max*fraction,prior=a.shield||0;if(amount>=prior){a.shield=amount;a.shieldUntil=duration?fxTime+duration:0}else if(duration&&a.shieldUntil){a.shieldUntil=Math.max(a.shieldUntil,fxTime+duration)}}}
function enemyAbilities(dt){
 for(const e of enemies){e.speedBuff=1;e.hiddenTarget=false}for(const t of grid)if(t)t.frostSlow=false;
 for(const e of [...enemies]){if(e.hp<=0)continue;const k=e.kind;e.abilityAge=(e.abilityAge||0)+dt;const age=e.abilityAge;
 if(k==='shadow')e.hiddenTarget=age%6>=4.5;if(k==='berserker'&&e.hp/e.max<.3)e.speedBuff=Math.max(e.speedBuff,1.75);
 if(k==='drummer')for(const a of nearby(e,3))a.speedBuff=Math.max(a.speedBuff,1.25);
 if(k==='archlich')e.phaseArmor=Math.floor(age/8)%2===0;
 // Flyers always follow their direct route; binding temporarily stops movement.
 if(k==='titan')grid.forEach((t,i)=>{if(t){const [x,y]=center(i);if(Math.hypot(x-e.x,y-e.y)<=4*S)t.frostSlow=true}});
 const earlyGuardian=k==='guardian'&&(e.waveOrigin??wave)===15;
 let period={electro:4,cleric:3,necromancer:6,guardian:earlyGuardian?7:4,queen:8,brood:5,breaker:5,dragon:7,fallenking:6}[k];if(!period)continue;
 e.abilityTimer=(e.abilityTimer??period)-dt;if(e.abilityTimer>0)continue;e.abilityTimer+=period;
 if(k==='electro')disableTowers(e,3,.5);
 if(k==='cleric'){for(const a of nearby(e,4))a.hp=Math.min(a.max,a.hp+a.max*.05);e.pulseAt=fxTime;e.pulseRadius=4}
 if(k==='necromancer'){summon(e,'skeleton',4);let corpses=fallen.filter(a=>!a.revived&&!a.summoned&&Math.hypot(a.x-e.x,a.y-e.y)<4*S).slice(0,2);for(const c of corpses){c.revived=true;const a=createEnemy(c.kind,c.lane,c.waveOrigin??wave,c.trialKind??null);siegeInheritPath(a,c);a.progress=c.progress;a.hp=a.max*.4;a.summoned=true;enemyPosition(a);enemies.push(a)}}
 if(k==='guardian')shieldAll(e,4,earlyGuardian?.10:.25,earlyGuardian?10:0);
 if(k==='queen'){disableTowers(e,5,2);summon(e,'electro',2)}
 if(k==='brood')summon(e,'venom',3);
 if(k==='breaker')disableTowers(e,2,2);
 if(k==='dragon')disableTowers(e,4,1.5);
 if(k==='fallenking'){if(e.hp/e.max>.66)summon(e,'skeleton',5);else if(e.hp/e.max>.33)shieldAll(e,5);else{disableTowers(e,5,1.5);summon(e,'electro',2)}}
 }
}
function switchFlight(e,flying){ // Project onto the new route while preserving the closest position, rather than restarting.
 const points=flying?[lanes[e.lane].entry,lanes[e.lane].exit]:routes[e.lane];let best=Infinity,progress=0;for(let j=0;j<points.length-1;j++){let a=center(points[j]),b=center(points[j+1]),dx=b[0]-a[0],dy=b[1]-a[1],f=Math.max(0,Math.min(1,((e.x-a[0])*dx+(e.y-a[1])*dy)/(dx*dx+dy*dy||1))),dist=Math.hypot(e.x-a[0]-f*dx,e.y-a[1]-f*dy);if(dist<best){best=dist;progress=flying?f*Math.hypot(dx,dy)/S:j+f}}e.flying=flying;e.progress=progress;enemyPosition(e)
}
function enemyPathLength(e){return e.flying?Math.hypot(...center(lanes[e.lane].entry).map((v,i)=>v-center(lanes[e.lane].exit)[i]))/S:(e.path||routes[e.lane]).length-1}
function onEnemyDeath(e){if(e.kind==='slime')summon(e,'slimelet',3);if(e.kind==='brood')summon(e,'swarm',8)}
function offerNextBlessing(){if(!advanced.divine||versus||gameMode==='sandbox'||over){blessingBacklog=[];return}if(blessingBacklog.length)offerBlessing(blessingBacklog.shift())}
function offerBlessing(n=wave){if(versus)return;if(abyssCombatActive())return abyssOffer(n);
 if(!advanced.divine||gameMode==='sandbox'||!isBossWave(n)||over)return;
 pendingBlessing=true;const root=$('blessingChoices');root.innerHTML='';const choices=blessingPool.filter(a=>!blessings[a[0]]).sort(()=>Math.random()-.5).slice(0,3);
 if(!choices.length){pendingBlessing=false;blessingBacklog=[];return}
 for(const [key,name,desc,value] of choices){let b=document.createElement('button');b.className='action blessing-option';b.innerHTML='<b>'+name+'</b><small>'+desc+'</small>';b.onclick=()=>{blessings[key]=value;pendingBlessing=false;$('blessingDialog').close();hud();say(name+' unlocked!');offerNextBlessing()};root.appendChild(b)}
 $('blessingDialog').showModal();hud()
}
function expansionHUD(){if(!$('modeSelect'))return;$('mapSelect').disabled=abyssActive()||challengeActive()||active||wave>0;$('modeSelect').disabled=abyssActive()||challengeActive()||active||wave>0;$('difficultySelect').disabled=abyssActive()||challengeActive()||active||wave>0;$('sandboxControls').hidden=gameMode!=='sandbox';$('freeplayNotice').hidden=gameMode!=='freeplay';$('freeplayLeaks').textContent=freeplayLeaks;updateGameOptions();$('incomeReadout').textContent='Income +'+incomeReward()+'G / wave';$('blessReadout').textContent='Blessings '+Object.keys(blessings).length;const out=$('damageReadout');out.textContent='Tower damage '+Math.floor(Object.values(damageTotals).reduce((a,b)=>a+b,0)).toLocaleString();}
function initExpansionUI(){
 // Reload dimension-dependent grid and GPU scenery while retaining setup preferences.
 const requestedMode=mapParams.get('mode'),requestedDifficulty=mapParams.get('difficulty');
 if(Object.hasOwn(gameModeRegistry,requestedMode))gameMode=requestedMode;
 if(Object.hasOwn(difficultySettings,requestedDifficulty))difficulty=requestedDifficulty;
 $('modeSelect').value=gameMode;$('difficultySelect').value=difficulty;initGameOptions();
 $('mapSelect').onchange=()=>{if(challengeActive()||mpSession()){ $('mapSelect').value=mapId;return}if(active||wave>0){$('mapSelect').value=mapId;return}const next=$('mapSelect').value;if(next===mapId||!Object.hasOwn(mapLayouts,next))return;const url=new URL(location.href);url.searchParams.set('map',next);url.searchParams.delete('base');url.searchParams.set('mode',gameMode);url.searchParams.set('difficulty',difficulty);location.assign(url.href)};
 $('modeSelect').onchange=()=>{if(abyssActive()||challengeActive()||mpSession())return;gameMode=$('modeSelect').value;reset()};$('difficultySelect').onchange=()=>{if(challengeActive()||mpSession())return;const u=new URL(location.href),d=$('difficultySelect').value,p=difficultyDefaultPercent(d);u.searchParams.set('difficulty',d);u.searchParams.set('mode',gameMode);u.searchParams.set('map',mapId);u.searchParams.set('enemies',p);u.searchParams.set('adv_mobHP',p);u.searchParams.set('battle','1');if(mapLayouts[mapId].baseDirection)u.searchParams.set('base',mapLayouts[mapId].baseDirection);location.assign(u.href)};
 $('blessingDialog').addEventListener('cancel',e=>e.preventDefault());
 for(const [k,d] of Object.entries(species)){if(d.siegeOnly&&mapId!=='siege')continue;const o=document.createElement('option');o.value=k;o.textContent=d.name;$('sandboxEnemy').appendChild(o)}
 $('sandboxSpawn').onclick=()=>{if(gameMode!=='sandbox'||active)return;sandboxKind=$('sandboxEnemy').value;sandboxCount=Math.max(1,Math.min(100,Number($('sandboxCount').value)||1));startWave()};
 $('sandboxGold').onclick=()=>{if(gameMode==='sandbox'){gold+=10000;hud()}};
}
 // Reuse existing rig layouts and animations, tinting each variant for visual distinction.
function initExpansionModels(){
 for(const k of [...Object.keys(expansionEnemies),'fire','storm','venom','infantry','runner']){
  const d=enemyModels[k],base=expansionEnemies[k]?.[1]||k,original=enemyAnimations[base];if(!d)throw Error('Missing model '+k);
  if(d.style==='human'){enemyAnimations[k]={...original,human:true,shield:k==='guardian'||k==='infantry',staff:false,arm:k==='drummer'?.12:original.arm};continue}
  if(d.style){enemyAnimations[k]={...original,human:false,style:d.style,legs:d.legs||0,phase:d.style==='slime'?15:d.style==='insect'?20:d.style==='flyer'?12:d.style==='hound'?18:13,turn:.24};continue}
  enemyAnimations[k]={...original,shield:false,staff:true,stride:6.5,arm:.12,lift:1.25};
 }
}

// Use compatible procedural rigs while authored GLBs load.
const initLegacyExpansionModels=initExpansionModels;
initExpansionModels=function(){initLegacyExpansionModels();for(const [k,d] of Object.entries(foundryEnemyStats)){const legacy=foundryLegacy[d.family];enemyModels[k]=enemyModels[legacy];enemyAnimations[k]=enemyAnimations[legacy];}};
function updateMapUI(){const m=mapLayouts[mapId];$('mapSelect').value=mapId;$('mapDescription').textContent=m.description.replace(/\d+\s*×\s*\d+/,C+' × '+R);$('routeHeading').textContent=m.routeHeading;const legend=$('mapLegend');legend.replaceChildren();for(let i=0;i<lanes.length;i++){const l=lanes[i],span=document.createElement('span');span.style.color=l.color;span.textContent='● '+(mapLayouts[mapId].central?l.direction+' → '+(mapId==='labyrinth'?'Sanctuary':mapId==='siege'?'Ironhold':mapId==='triad'?'Bastion':'Castle'):l.shortSpawn.replace(' SPAWN','')+' → '+l.shortKeep.replace(' KEEP',''));if(i)legend.append(' · ');legend.append(span)}const runes=$('runeLegend');runes.hidden=mapId!=='labyrinth';runes.replaceChildren();if(mapId==='labyrinth')for(const r of Object.values(runeTypes)){const span=document.createElement('span');span.style.color=r.color;span.textContent=r.icon+' · '+r.name+' ('+r.desc+')';span.style.marginRight='14px';runes.append(span)}legend.append(' · Floor traps are single-use · All '+lanes.length+' routes must remain open · Tap empty tiles to build · Tap towers to manage · Drag to move · Pinch or scroll to zoom')}
