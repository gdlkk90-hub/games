// Gameplay extension: independent of geometry and targeting priority.
const blessingPool=[
 ['precision','Marksman’s Instinct','+10 percentage points critical chance',.10],['poison','Alchemist’s Secret','+25% poison damage',.25],['winter','Endless Winter','+15% slow duration',.15],['wealth','Royal Wealth','+15% bounty income',.15],['splash','Siege Engineering','+25% splash radius',.25],['ward','Reinforced Defences','50% less tower stun duration',.5],['arcane','Arcane Overload','+15 percentage points magic penetration',.15],['architect','Master Architect','15% cheaper construction and upgrades',.15]
];
function buildCost(k){return Math.ceil(defs[k].cost*(1-(blessings.architect||0)))}
function canBuildKind(k){if(gameMode==='challenge'&&k==='market')return false;return k!=='market'||grid.filter(t=>t?.type==='market').length<4}
function bountyMultiplier(){return 1+(blessings.wealth||0)+grid.reduce((n,t)=>n+(t?stats(t).bounty||0:0),0)}
function incomeReward(){return grid.reduce((n,t)=>n+(t?stats(t).income||0:0),0)}
function towerBuff(i,k){const [x,y]=center(i);let best=0;grid.forEach((t,j)=>{if(!t||t.disabledUntil>fxTime)return;const d=stats(t);if(d.buff!==k)return;const [a,b]=center(j);if(Math.hypot(a-x,b-y)<=d.range)best=Math.max(best,d.value)});return best}
function buffedStats(t,i){
 const d=stats(t);if(!d.damage&&!d.auraSlow&&!d.auraDps)return d;
 const b=t._buff||{};return {...d,physicalDamage:d.physicalDamage*(1+(b.physical||0)),magicDamage:d.magicDamage*(1+(b.magic||0)),range:d.range+(b.range||0)*S,rangeTiles:d.rangeTiles+(b.range||0),splash:d.splash*(1+(blessings.splash||0)),rate:d.rate/((1+(b.haste||0)+(commander.rally>fxTime?.5:0))*(t.frostSlow?.5:1)),criticalRate:Math.min(1,d.criticalRate+(b.crit||0)+(blessings.precision||0)),magicPierce:Math.min(1,d.magicPierce+(blessings.arcane||0)),poison:d.poison?[d.poison[0]*(1+(blessings.poison||0)),d.poison[1]]:undefined,auraDps:d.auraDps*(1+(blessings.poison||0)),slow:d.slow?[d.slow[0],d.slow[1]*(1+(blessings.winter||0))]:undefined}
}
function recalcSupport(){const sources=[];grid.forEach((t,i)=>{if(!t)return;t._buff={};const d=stats(t);if(d.buff&&!(t.disabledUntil>fxTime))sources.push({i,d})});for(const {i,d} of sources){const [x,y]=center(i),r=Math.ceil(d.rangeTiles);for(let a=Math.max(0,i%C-r);a<=Math.min(C-1,i%C+r);a++)for(let b=Math.max(0,Math.floor(i/C)-r);b<=Math.min(R-1,Math.floor(i/C)+r);b++){const j=b*C+a,t=grid[j];if(!t)continue;const [u,v]=center(j);if(Math.hypot(u-x,v-y)<=d.range)t._buff[d.buff]=Math.max(t._buff[d.buff]||0,d.value)}}}
function nearby(e,r){return enemies.filter(a=>a!==e&&a.hp>0&&Math.hypot(a.x-e.x,a.y-e.y)<=r*S)}
function disableTowers(e,r,seconds){grid.forEach((t,i)=>{if(!t||defs[t.type].trap)return;const [x,y]=center(i);if(Math.hypot(x-e.x,y-e.y)<=r*S){const resist=Math.max(t._buff?.ward||0,blessings.ward||0);t.disabledUntil=Math.max(t.disabledUntil||0,fxTime+seconds*(1-resist));}});e.pulseAt=fxTime;e.pulseRadius=r}
function summon(parent,k,count){if(enemies.length>=180)return;for(let j=0;j<count&&enemies.length<180;j++){const e=createEnemy(k,parent.lane);e.progress=Math.max(0,parent.progress-j*.16);e.summoned=true;e.velocity=enemySpeed(k,wave);enemyPosition(e);enemies.push(e)}}
function shieldAll(e,r){for(const a of nearby(e,r))a.shield=Math.max(a.shield||0,a.max*.25);e.shield=Math.max(e.shield||0,e.max*.25)}
function enemyAbilities(dt){
 for(const e of enemies){e.speedBuff=1;e.hiddenTarget=false}for(const t of grid)if(t)t.frostSlow=false;
 for(const e of [...enemies]){if(e.hp<=0)continue;const k=e.kind;e.abilityAge=(e.abilityAge||0)+dt;const age=e.abilityAge;
 if(k==='shadow')e.hiddenTarget=age%6>=4.5;if(k==='berserker'&&e.hp/e.max<.3)e.speedBuff=Math.max(e.speedBuff,1.75);
 if(k==='drummer')for(const a of nearby(e,3))a.speedBuff=Math.max(a.speedBuff,1.25);
 if(k==='archlich')e.phaseArmor=Math.floor(age/8)%2===0;
 if(k==='dragon'){const flying=Math.floor(age/8)%2===0;if(flying!==e.flying)switchFlight(e,flying)}
 if(k==='titan')grid.forEach((t,i)=>{if(t){const [x,y]=center(i);if(Math.hypot(x-e.x,y-e.y)<=4*S)t.frostSlow=true}});
 let period={electro:4,cleric:3,necromancer:6,guardian:4,queen:8,brood:5,breaker:5,dragon:7,fallenking:6}[k];if(!period)continue;
 e.abilityTimer=(e.abilityTimer??period)-dt;if(e.abilityTimer>0)continue;e.abilityTimer+=period;
 if(k==='electro')disableTowers(e,3,.5);
 if(k==='cleric'){for(const a of nearby(e,4))a.hp=Math.min(a.max,a.hp+a.max*.05);e.pulseAt=fxTime;e.pulseRadius=4}
 if(k==='necromancer'){summon(e,'skeleton',4);let corpses=fallen.filter(a=>!a.revived&&!a.summoned&&Math.hypot(a.x-e.x,a.y-e.y)<4*S).slice(0,2);for(const c of corpses){c.revived=true;const a=createEnemy(c.kind,c.lane);a.progress=c.progress;a.hp=a.max*.4;a.summoned=true;enemyPosition(a);enemies.push(a)}}
 if(k==='guardian')shieldAll(e,4);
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
function enemyPathLength(e){return e.flying?Math.hypot(...center(lanes[e.lane].entry).map((v,i)=>v-center(lanes[e.lane].exit)[i]))/S:routes[e.lane].length-1}
function onEnemyDeath(e){if(e.kind==='slime')summon(e,'slimelet',3);if(e.kind==='brood')summon(e,'swarm',8)}
function offerBlessing(){
 if(gameMode==='sandbox'||wave%5!==0||over)return;
 pendingBlessing=true;const root=$('blessingChoices');root.innerHTML='';const choices=blessingPool.filter(a=>!blessings[a[0]]).sort(()=>Math.random()-.5).slice(0,3);
 if(!choices.length){pendingBlessing=false;return}
 for(const [key,name,desc,value] of choices){let b=document.createElement('button');b.className='action blessing-option';b.innerHTML='<b>'+name+'</b><small>'+desc+'</small>';b.onclick=()=>{blessings[key]=value;pendingBlessing=false;$('blessingDialog').close();hud();say(name+' unlocked!')};root.appendChild(b)}
 $('blessingDialog').showModal();hud()
}
const commanderDefs={meteor:['Meteor',90],freeze:['Freeze',60],rally:['Rally',75],protect:['Protect',120]};
function castCommander(k){if(!active||over||commander.cool[k]>fxTime||(k==='meteor'&&!enemies.some(e=>e.hp>0)))return;
 commander.cool[k]=fxTime+commanderDefs[k][1];if(k==='meteor'){const target=enemies.filter(e=>e.hp>0).sort((a,b)=>enemyPathLength(a)-a.progress-(enemyPathLength(b)-b.progress))[0];if(target){for(const e of enemies)if(inEnemyRange(target.x,target.y,e,3*S))damage(e,120+wave*15,'fire',.3);target.pulseAt=fxTime;target.pulseRadius=3}}
 if(k==='freeze')for(const e of enemies)e.stun=Math.max(e.stun,3);if(k==='rally')commander.rally=fxTime+8;if(k==='protect')commander.protect=fxTime+8;say(commanderDefs[k][0]+' activated!');hud()
}
function expansionHUD(){if(!$('modeSelect'))return;$('modeSelect').disabled=active||wave>0;$('difficultySelect').disabled=active||wave>0;$('sandboxControls').hidden=gameMode!=='sandbox';$('incomeReadout').textContent='Income +'+incomeReward()+'G / wave';$('blessReadout').textContent='Blessings '+Object.keys(blessings).length;const out=$('damageReadout');out.textContent='Tower damage '+Math.floor(Object.values(damageTotals).reduce((a,b)=>a+b,0)).toLocaleString();for(const [k,[name]] of Object.entries(commanderDefs)){const b=$('cmd-'+k),seconds=Math.max(0,Math.ceil((commander.cool[k]||0)-fxTime));b.disabled=!active||!!seconds||(k==='meteor'&&!enemies.some(e=>e.hp>0));b.textContent=name+(seconds?' · '+seconds+'s':'')}}
function initExpansionUI(){
 $('modeSelect').onchange=()=>{gameMode=$('modeSelect').value;reset()};$('difficultySelect').onchange=()=>{difficulty=$('difficultySelect').value;reset()};
 for(const [k] of Object.entries(commanderDefs))$('cmd-'+k).onclick=()=>castCommander(k);
 $('blessingDialog').addEventListener('cancel',e=>e.preventDefault());
 for(const [k,d] of Object.entries(species)){const o=document.createElement('option');o.value=k;o.textContent=d.name;$('sandboxEnemy').appendChild(o)}
 $('sandboxSpawn').onclick=()=>{if(gameMode!=='sandbox'||active)return;sandboxKind=$('sandboxEnemy').value;sandboxCount=Math.max(1,Math.min(100,Number($('sandboxCount').value)||1));startWave()};
 $('sandboxGold').onclick=()=>{if(gameMode==='sandbox'){gold+=10000;hud()}};
}
 // Reuse existing rig layouts and animations, tinting each variant for visual distinction.
function initExpansionModels(){for(const [k,info] of Object.entries(expansionEnemies)){const original=info[1],model=JSON.parse(JSON.stringify(enemyModels[original]));const color=info[6];for(const g of model.specs)for(const p of g.parts){if(!p.metal&&p.c!=='#be9677'&&p.c!=='#4d3b30')p.c=color}enemyModels[k]=model;enemyAnimations[k]={...enemyAnimations[original]}}}
