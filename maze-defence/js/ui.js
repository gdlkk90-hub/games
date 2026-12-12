let noticeTimer=null,buildTab='towers';
function say(s,bad=false){if(vsSilent())return;$('message').textContent=s;$('message').className=bad?'bad':'';const notice=$('fieldNotice');notice.textContent=s;notice.className='field-notice'+(bad?' bad':'');notice.hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>{notice.hidden=true},bad?3200:1700)}
function clearFieldSelection(){selected=-1;choice=null;hover=-1;$('inspect').hidden=true;$('buildDock').hidden=true;$('fieldClose').hidden=true;$('buildToggle').setAttribute('aria-expanded','false');$('fieldHint').textContent='Tap a tile or tower';syncBuildButtons()}
function selectBuildTab(tab){buildTab=tab;$('towers').hidden=tab!=='towers';$('traps').hidden=tab!=='traps';$('economy').hidden=tab!=='economy';for(const [id,on] of [['towerTab',tab==='towers'],['trapTab',tab==='traps'],['economyTab',tab==='economy']]){$(id).classList.toggle('active',on);$(id).setAttribute('aria-pressed',String(on))}}
function syncBuildButtons(){for(const b of document.querySelectorAll('#buildDock button[data-type]')){const k=b.dataset.type;b.disabled=active||over||pendingBlessing||gold<buildCost(k)||!canBuildKind(k);const price=b.querySelector('small');if(price)price.textContent=buildCost(k)+'G';b.classList.toggle('active',choice===k);b.setAttribute('aria-pressed',String(choice===k))}}
function showBuildDock(){if(vsViewingOpponent())return;
 if(active||over){clearFieldSelection();say('Construction is available between waves.',true);return}
 $('inspect').hidden=true;$('buildDock').hidden=false;$('buildToggle').setAttribute('aria-expanded','true');$('fieldClose').hidden=false;
 $('buildTitle').textContent=choice?defs[choice].name:'Build a structure';
 $('buildTarget').textContent=selected>=0&&!grid[selected]?'Selected tile '+(selected%C+1)+', '+(Math.floor(selected/C)+1)+(runeText(selected)?' · '+runeText(selected):''):'Choose a structure, then tap a tile';
 $('fieldHint').textContent=choice?'Tap empty tiles to build':'Choose a structure';syncBuildButtons()
}
function chooseBuild(k){if(vsViewingOpponent()||!vsPrep()||!mpCanAct())return;
 if(active||over||!defs[k])return;
 if(gold<buildCost(k)||!canBuildKind(k)){say('Not enough gold.',true);return}
 const i=selected;choice=k;if(i>=0&&!grid[i]){placeSelected(i,k);return}
 selected=-1;showBuildDock()
}
function initFieldUI(){
 for(const [k,d] of Object.entries(defs)){const b=document.createElement('button');b.type='button';b.className='tower';b.dataset.type=k;b.style.setProperty('--accent',d.color);b.title=d.desc+' · '+statSummary(d);b.innerHTML=`<span class="build-icon">${d.icon}</span><b>${d.name}</b><small>${d.cost}G</small>`;b.onclick=()=>chooseBuild(k);$(d.trap?'traps':d.income||d.buff?'economy':'towers').appendChild(b)}
 $('buildToggle').onclick=()=>{if(!$('buildDock').hidden){clearFieldSelection();return}selected=-1;choice=null;showBuildDock()};
 $('fieldClose').onclick=clearFieldSelection;$('towerTab').onclick=()=>selectBuildTab('towers');$('trapTab').onclick=()=>selectBuildTab('traps');$('economyTab').onclick=()=>selectBuildTab('economy');selectBuildTab('towers');
}
function hud(){if(vsSilent())return;updateUndoButton();$('gold').textContent=gold;$('lives').textContent=lives;$('wave').textContent=wave+' / '+(Number.isFinite(campaignLimit())?campaignLimit():'∞');$('route').textContent=routeLabel();$('start').disabled=active||over||pendingBlessing;$('start').textContent=over?(lives?'Victory!':'Game over'):active?'Wave in progress…':'Start wave '+(wave+1);$('speed').textContent='Speed ×'+speed;syncBuildButtons();$('buildToggle').disabled=active||over;if((active||over)&&!$('buildDock').hidden)clearFieldSelection();const t=grid[selected];if(!$('inspect').hidden&&!t)clearFieldSelection();for(const b of $('inspect').querySelectorAll('button[data-branch]'))b.disabled=active||over||!t||gold<upgradeCost(t);const sell=$('inspect').querySelector('button[data-sell]');if(sell){sell.disabled=active||over||!t;if(t)sell.textContent='Sell · +'+sellRefund(t)+'G ('+Math.round(refundRate(t)*100)+'%)'}const hp=$('structureHP'),repair=$('inspect').querySelector('[data-repair]');if(hp&&t)hp.textContent=structureHPText(t);if(repair){const cost=repairCost(t);repair.disabled=active||over||pendingBlessing||!cost||gold<cost;repair.textContent=cost?'Repair · '+cost+'G':'Fully repaired'}const lock=$('inspect').querySelector('.locked-note');if(lock)lock.hidden=!active&&!over;const rank=$('towerRank');if(rank&&t)rank.textContent=veteranLabel(t);const dmg=$('towerDamage');if(dmg&&t)dmg.textContent='Damage dealt: '+Math.floor(t.damageDone||0).toLocaleString();expansionHUD();mpHUD()}
function preview(){if(vsSilent())return;let n=active?wave:wave+1;trialHUD(n);$('previewTitle').textContent=over?'Campaign complete':(active?'Current':'Next')+' wave · '+n;$('preview').innerHTML=over?'':Object.entries(gameMode==='sandbox'?{[sandboxKind]:sandboxCount}:trialCounts(n)).map(([k,v])=>`<span class="chip" title="${species[k].desc} · ${enemyStatSummary(k,n)}"><i style="background:${species[k].color}"></i>${species[k].name} ×${v}</span>`).join('')}
function reset(){resetSiege();undoHistory.length=0;rollMapRunes();floatingNotices=[];trialRolls.clear();currentTrial=null;selected=-1;$('inspect').hidden=true;grid=Array(C*R).fill(null);blessings={};pendingBlessing=false;damageTotals={};gold=gameMode==='sandbox'?100000:difficultySettings[difficulty].gold;lives=gameMode==='sandbox'?999:gameMode==='hardcore'?1:difficultySettings[difficulty].lives;wave=0;active=false;over=false;enemies=[];shots=[];fallen=[];fxTime=0;fxSerial=0;queue=[];spawned=0;spawnClock=0;speed=1;routes=findRoutes();clearFieldSelection();hud();preview();updateMapUI();say(mapLayouts[mapId].hint)}
function pct(n){return Math.round((n||0)*100)+'%'}
function fmt(n){return Number(n.toFixed(2)).toString()}
function statSummary(d){if(d.income)return 'Income '+d.income+'G / wave'+(d.bounty?' · Bounty +'+pct(d.bounty):'');if(d.buff)return d.desc+' · Radius '+d.rangeTiles+' tiles';
 let a=[...(d.airOnly?['Airborne targets only']:[]),...(d.groundTime?['Grounds for '+d.groundTime+'s']:[]),`Physical damage ${d.physicalDamage||0}`,`Magic damage ${d.magicDamage||0}`,`Range ${fmt(d.rangeTiles||0)} tiles`];
 if(d.auraSlow)a.push(`Continuous ${pct(d.auraSlow)} slow`);
 else if(d.auraDps)a.push(`${d.auraDps} poison DPS aura`);
 else if(d.attackSpeed)a.push(`${fmt(d.attackSpeed)} attacks/s (${fmt(d.attackInterval)}s reload)`,`Critical rate ${pct(d.criticalRate)} · Critical strike ×${d.criticalStrike}`);
 if(d.splashTiles)a.push(`Splash radius ${fmt(d.splashTiles)} tiles`);
 if(d.armorPierce)a.push(`Armor pierce ${pct(d.armorPierce)}`);
 if(d.magicPierce)a.push(`Magic pierce ${pct(d.magicPierce)}`);
 if(d.burn)a.push(`Burn ${d.burn[0]}/s × ${d.burn[1]}s`);
 if(d.poison)a.push(`Poison ${d.poison[0]}/s × ${d.poison[1]}s`);
 if(d.slow)a.push(`Slow ${pct(d.slow[0])} × ${d.slow[1]}s`);
 if(d.corrode)a.push(`Armor reduction ${pct(d.corrode[0])} × ${d.corrode[1]}s`);
 if(d.element==='shock')a.push(`${d.areaPulse?'All in range':(d.chains||3)+' targets'} · ${d.stun}s stun`);
 return a.join(' · ')
}
function enemyStatSummary(k,w=Math.max(1,wave||1)){const d=species[k];let a=[`HP ${Math.round(enemyHealth(k,w))} (wave ${w})`,`Speed ${fmt(enemySpeed(k,w))} tiles/s`,`Armor ${pct(d.armor)}`,`Magic resistance ${pct(d.magicResistance)}`];for(const [element,v] of Object.entries(d.elementResistance))a.push(element+' resistance '+pct(v));if(d.regen)a.push('Regen '+fmt(d.regen*100)+'%/s');return a.join(' · ')}
function inspect(i){if(vsViewingOpponent())return;
 const t=grid[i];if(!t){clearFieldSelection();return}
 selected=i;choice=null;$('buildDock').hidden=true;$('buildToggle').setAttribute('aria-expanded','false');$('fieldClose').hidden=false;$('fieldHint').textContent='Selected structure';syncBuildButtons();
 const p=$('inspect'),d=stats(t),tier=t.tier||1,up=upgrades[t.type],choices=up&&tier<3?(tier===1?[up[0]]:up[1]):[],refund=sellRefund(t);
 const entries=d.income||d.buff||d.trap||!up?[]:[['Physical',d.physicalDamage],['Magic',d.magicDamage],['Range',fmt(d.rangeTiles)+' tiles'],['Attacks/s',fmt(d.attackSpeed)],['Crit chance',pct(d.criticalRate)],['Crit strike','×'+d.criticalStrike],['Armor pierce',pct(d.armorPierce)],['Magic pierce',pct(d.magicPierce)]];
 p.innerHTML=`<div class="selection-head"><b style="color:${d.color}">${d.name}</b><small>${up?'Tier '+['','I','II','III'][tier]:d.trap?'Trap':d.buff?'Support':'Wall'}</small></div><div class="detail">${d.desc||''}</div>`+(runeAt(i)?`<div class="detail" style="color:${runeAt(i).color}">${runeText(i)}</div>`:'')+
 (entries.length?`<div class="selection-stats">${entries.map(([k,v])=>`<div><small>${k}</small><strong>${v}</strong></div>`).join('')}</div>`:'')+
 (d.income||d.buff?`<div class="detail">${statSummary(d)}</div>`:up?`<details><summary>Full combat stats</summary><div class="detail">${statSummary(d)}</div></details>`:'')+
 (choices.length?(tier===2?'<div class="branch-note">Choose one permanent specialisation</div>':'')+choices.map((next,j)=>`<div class="branch-option"><b>${next.name}</b><div class="detail">${next.desc||''}</div><details><summary>Upgrade stats</summary><div class="detail">${statSummary(next)}</div></details><button class="action primary" data-branch="${j}">${tier===2?'Choose':'Upgrade'} · ${upgradeCost(t)}G</button></div>`).join(''):up?'<div class="detail">Maximum tier reached.</div>':'')+
 (t.structureMax?`<div class="detail" id="structureHP">${structureHPText(t)}</div><button class="action" data-repair>Repair · ${repairCost(t)}G</button>`:'')+
 `<div class="detail" id="towerRank">${veteranLabel(t)}</div><div class="detail" id="towerDamage">Damage dealt: ${Math.floor(t.damageDone||0).toLocaleString()}</div><button class="action sell" data-sell>Sell · +${refund}G (${Math.round(refundRate(t)*100)}%)</button><div class="locked-note" hidden>Upgrades and selling are available between waves.</div>`;
 p.hidden=false;
 for(const b of p.querySelectorAll('button[data-branch]'))b.onclick=()=>{if(mpGuest()){mpCommand('upgrade',i,{branch:Number(b.dataset.branch)});return}if(upgrade(i,Number(b.dataset.branch))){inspect(i);say(stats(grid[i]).name+' upgraded!')}else say('Cannot upgrade now.',true)};
 const repair=p.querySelector('button[data-repair]');if(repair)repair.onclick=()=>{if(mpGuest()){mpCommand('repair',i);return}if(repairStructure(i)){inspect(i);say('Structure repaired.')}else say('Cannot repair now.',true)};
 const sell=p.querySelector('button[data-sell]');sell.onclick=()=>{if(mpGuest()){mpCommand('sell',i);return}const amount=sellRefund(t);if(sellStructure(i)){clearFieldSelection();hud();say(d.name+' sold. +'+amount+'G')}else say('Cannot sell now.',true)};
 hud()
}
function thumbnail(t,w=150,h=130){if(web3D?.preview&&(Object.prototype.hasOwnProperty.call(upgrades,t.type)||supportBuildings[t.type])){try{return web3D.preview(t,w,h)}catch(err){console.warn('Asset preview fallback',err)}}let c=document.createElement('canvas');c.width=w;c.height=h;c.className='model-preview';let g=c.getContext('2d'),yaw=Math.PI/4,pitch=.55,scale=Math.min(w/78,h/(modelHeight(t)+38)),pr=(x,y,z)=>[w/2+scale*(x*Math.cos(yaw)-y*Math.sin(yaw)),h-20+scale*((x*Math.sin(yaw)+y*Math.cos(yaw))*Math.sin(pitch)-z*Math.cos(pitch))];g.fillStyle='#182621';g.fillRect(0,0,w,h);g.beginPath();g.ellipse(w/2,h-18,scale*25,scale*10,0,0,Math.PI*2);g.fillStyle='#0e1916';g.fill();paintTower(g,{...t,angle:-.35},pr,yaw,pitch,.4);return c}
let galleryCategory='economy';
function gallerySelect(category){galleryCategory=category;for(const b of $('galleryTabs').querySelectorAll('button')){b.classList.toggle('active',b.dataset.category===category);b.setAttribute('aria-pressed',String(b.dataset.category===category))}$('galleryGrid').textContent='';$('galleryDetail').hidden=true;buildGallery()}
function galleryInspect(t){const d=stats(t),root=$('galleryDetail');root.replaceChildren();const pic=thumbnail(t,300,240),info=document.createElement('div'),h=document.createElement('h3'),desc=document.createElement('p'),statsText=document.createElement('p'),close=document.createElement('button');h.textContent=d.name;desc.textContent=d.desc;statsText.textContent=statSummary(d);close.className='action';close.textContent='Close preview';close.onclick=()=>root.hidden=true;info.append(h,desc,statsText,close);root.append(pic,info);root.hidden=false;root.scrollIntoView({block:'nearest'})}
function buildGallery(){let root=$('galleryGrid');if(root.childElementCount)return;const cardFor=t=>{const d=stats(t),card=document.createElement('button');card.type='button';card.className='gallery-card gallery-pick';card.append(thumbnail(t));let label=document.createElement('strong'),sub=document.createElement('small'),detail=document.createElement('small');label.textContent=d.name;sub.textContent=d.buff?'Support':t.tier===1?'Tier I':t.tier===2?'Tier II':('Tier III · '+(t.branch?'B':'A'));detail.textContent=statSummary(d);card.append(label,sub,detail);card.onclick=()=>galleryInspect(t);return card};
const groups=galleryCategory==='combat'?Object.keys(upgrades).filter(k=>k!=='market'):galleryCategory==='economy'?['market']:Object.keys(supportBuildings);
for(const type of groups){let row=document.createElement('div');row.className='gallery-row';for(let [tier,branch] of upgrades[type]?[[1,0],[2,0],[3,0],[3,1]]:[[1,0]])row.append(cardFor({type,tier,branch}));if(galleryCategory==='support'){if(!root.firstChild){row.classList.add('support-gallery');root.append(row)}else root.firstChild.append(...row.children)}else root.append(row)}}
