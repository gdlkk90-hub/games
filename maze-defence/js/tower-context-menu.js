// Click-to-select actions anchored to the battlefield, independent of the build picker.
let towerContextTile=-1,towerContextSignature='',towerContextPrevious=null,towerContextLastUpgrade=null;
function towerContextDocked(){return typeof fortressDirectPicker==='function'&&fortressDirectPicker()&&!!$('liveBattleLayout')}
let towerUpgradeTip=null,towerUpgradeTipAnchor=null,towerUpgradeTipPinned=false;
function towerContextMenu(){return $('towerContextMenu')}
function hideTowerContext(){towerContextTile=-1;towerContextSignature='';towerContextPrevious=null;towerContextLastUpgrade=null;hideTowerUpgradeTip();const menu=towerContextMenu();if(menu){menu.hidden=true;}}
function selectTowerContext(i){
 if(!grid[i]||vsViewingOpponent()||!mpCanAct())return false;
 clearFieldSelection();selected=i;lastParcel=i;towerContextTile=i;
 // clearFieldSelection may restore the direct build picker. Hide it after establishing selection.
 $('buildDock').hidden=true;$('buildStats').hidden=true;$('buildToggle').setAttribute('aria-expanded','false');
 $('inspect').textContent='';$('fieldClose').hidden=false;$('fieldHint').textContent='Selected structure';
 const read=$('parcelReadout');if(read){read.hidden=false;read.textContent='Tile '+(i%C+1)+', '+(Math.floor(i/C)+1)}
 if(coopActive()&&coop.started)coopPointAt(i);
 updateTowerContext();return true
}
function towerContextChoices(t){const tier=t.tier||1,up=upgrades[t.type];return up&&tier<3?(tier===1?[up[0]]:up[1]):[]}
function towerContextEditable(t){return fieldToolAllowed()&&fieldToolTarget(t)&&(!mpGuest()||!mp.pending)}
function towerContextUpgrade(branch){
 const i=towerContextTile,t=grid[i];if(!t||!towerContextEditable(t))return;
 if(t.type==='wall'){beginWallConversion(i);return}
 const choices=towerContextChoices(t);if(!choices.length||gold<upgradeCost(t))return;
 const b=branch===undefined&&choices.length===1?0:branch;if(b===undefined||!choices[b])return;
 hideTowerUpgradeTip();
 if(mpGuest()){mpCommand('upgrade',i,{branch:b});return}
 if(upgrade(i,b)){recalcSupport();hud();say(stats(grid[i]).name+' upgraded!');updateTowerContext()}
 else say('Cannot upgrade now.',true)
}
function towerContextSell(){
 const i=towerContextTile,t=grid[i];if(!t||!towerContextEditable(t))return;
 if(mpGuest()){mpCommand('sell',i);return}
 const refund=sellRefund(t),current=stats(t),name=current.name;
 if(sellStructure(i)){clearFieldSelection();recalcSupport();hud();say(name+' sold. +'+refund+'G')}
 else say('Cannot sell now.',true)
}
function towerContextPosition(x,y,w,h,fieldW,fieldH,gap=10){
 const margin=5,left=x+gap+w<=fieldW-margin?x+gap:x-gap-w;
 return [Math.max(margin,Math.min(left,fieldW-w-margin)),Math.max(margin,Math.min(y-h/2,fieldH-h-margin))]
}
// Project the actual upgrade without changing the placed tower or spending gold.
function towerContextPreview(t,branch=0){
 const next={...t,tier:(t.tier||1)+1,branch:0};
 if(next.tier===3){next.branch=branch;if(typeof masterySelected==='function'){const style=masterySelected(t.type,t.owner);if(style)next.masteryStyle=style}}
 return stats(next)
}
function towerContextStatRows(profiles){
 const n=v=>Number.isFinite(v)?Number(v.toFixed(2)).toString():'—';
 const pct=v=>Number.isFinite(v)?n(v*100)+'%':'—';
 const value=(v,suffix='')=>Number.isFinite(v)?n(v)+suffix:'—';
 const rows=[],add=(label,fn)=>{const vals=profiles.map(fn);if(vals.some(v=>v!=='—'))rows.push([label,...vals])};
 const has=k=>profiles.some(d=>!!d[k]),num=(label,k,suffix='')=>{if(has(k))add(label,d=>value(d[k]||0,suffix))};
 const percent=(label,k)=>{if(has(k))add(label,d=>pct(d[k]||0))};
 if(profiles.some(d=>d.physicalDamage||d.magicDamage)){
  num('Physical / hit','physicalDamage');num('Magic / hit','magicDamage');
  add('Attacks / s',d=>value(d.rate>0?1/d.rate:d.attackSpeed));
  add('Raw DPS / target',d=>value(((d.physicalDamage||0)+(d.magicDamage||0))*(d.rate>0?1/d.rate:d.attackSpeed||0)));
  num('Range','rangeTiles',' tiles');
  percent('Crit chance','criticalRate');if(has('criticalRate'))add('Crit multiplier',d=>d.criticalStrike?'×'+n(d.criticalStrike):'—');
  percent('Armor pierce','armorPierce');percent('Magic pierce','magicPierce')
 }
 if(!profiles.some(d=>d.physicalDamage||d.magicDamage))num('Range','rangeTiles',' tiles');
 percent('Armor reduction','armorReduction');
 if(has('splash'))add('Splash radius',d=>value((d.splash||0)/S,' tiles'));else num('Splash radius','splashTiles',' tiles');
 for(const [key,label] of [['burn','Burn'],['poison','Poison'],['slow','Slow'],['corrode','Corrosion']])if(has(key))add(label,d=>d[key]?(key==='slow'||key==='corrode'?pct(d[key][0]):value(d[key][0],'/s'))+' · '+value(d[key][1],'s'):'—');
 num('Aura damage / s','auraDps');percent('Aura slow','auraSlow');num('Chain targets','chains');if(has('chainRange'))add('Chain range',d=>value((d.chainRange||0)/S,' tiles'));
 if(has('bleed'))add('Bleed',d=>d.bleed?value(d.bleed[0],'/s')+' · '+value(d.bleed[1],'s'):'—');
 num('Stun','stun','s');num('Bind duration','groundTime','s');num('Bind targets','bindCount');percent('Freeze chance','freezeChance');
 if(has('cone'))add('Cone width',d=>value((d.cone||0)*180/Math.PI,'°'));
 num('Income / wave','income','G');percent('Bounty bonus','bounty');num('Deposit capacity','bankCapacity','G');
 if(has('bankBands'))add('Interest / wave',d=>d.bankBands?d.bankBands[0][0]+'% to +'+d.bankBands.at(-1)[1]+'%':'—');
 num('Max wager','casinoWager','G');num('Bets / wave','casinoBets');
 if(has('buff'))add('Support bonus',d=>d.buff==='range'?value(d.value,' tiles'):pct(d.value));
 return rows
}
function towerCompareDelta(before,after,label=''){
 const pattern=/^([−-]?\d+(?:\.\d+)?)(%| tiles|G|s|°)?$/;
 const a=String(before).match(pattern),b=String(after).match(pattern);
 if(!a||!b||(a[2]||'')!==(b[2]||''))return null;
 const old=Number(a[1].replace('−','-')),delta=Number(b[1].replace('−','-'))-old;
 if(Math.abs(delta)<.009)return null;
 const relative=old>0&&/^(Physical \/ hit|Magic \/ hit|Raw DPS \/ target|Aura damage \/ s|Attacks \/ s|Income \/ wave)$/.test(label);
 return {positive:delta>0,label:(delta>0?'+':'−')+Number(Math.abs(relative?delta/old*100:delta).toFixed(relative?1:2))+(relative?'%':a[2]==='%'?' pp':(a[2]||''))};
}
function towerContextStatsTable(profiles,rows){
 const section=document.createElement('div');section.className='tower-context-stats tower-context-cols-'+profiles.length;
 const scroller=document.createElement('div');scroller.className='tower-comparison-scroll';
 const table=document.createElement('table'),head=document.createElement('thead'),tr=document.createElement('tr');
 for(let j=0;j<=profiles.length;j++){const th=document.createElement('th');th.scope='col';th.textContent=j===0?'Stat':j===1?'Current':profiles[j-1].name;tr.append(th)}
 head.append(tr);table.append(head);const body=document.createElement('tbody');
 for(const row of rows){const tr=document.createElement('tr');row.forEach((v,j)=>{const cell=document.createElement(j?'td':'th');if(!j)cell.scope='row';cell.textContent=v;if(j>1&&v!==row[1]){
  cell.className='tower-context-changed';const delta=towerCompareDelta(row[1],v,row[0]);
  if(delta){const b=document.createElement('small');b.className='tower-stat-delta '+(delta.positive?'stat-up':'stat-down');b.textContent=delta.label;cell.append(b)}
 }tr.append(cell)});body.append(tr)}
 table.append(body);scroller.append(table);section.append(scroller);
 const note=document.createElement('small');note.className='tower-comparison-note';note.textContent='Upgrade projections include your permanent modifiers. Raw DPS excludes critical hits, enemy resistance, temporary support and conditional effects.';if(rows.length&&profiles.length>1) section.append(note);
 return section;
}
function hideTowerUpgradeTip(){
 if(towerUpgradeTip)towerUpgradeTip.remove();
 if(towerUpgradeTipAnchor)towerUpgradeTipAnchor.removeAttribute('aria-describedby');
 towerUpgradeTip=null;towerUpgradeTipAnchor=null;towerUpgradeTipPinned=false;
}
function positionTowerUpgradeTip(){
 if(!towerUpgradeTip||!towerUpgradeTipAnchor)return;
 if(!towerUpgradeTipAnchor.isConnected){hideTowerUpgradeTip();return}
 const r=towerUpgradeTipAnchor.getBoundingClientRect(),w=towerUpgradeTip.offsetWidth,h=towerUpgradeTip.offsetHeight,vw=window.innerWidth,vh=window.innerHeight,gap=8;
 let x=r.right+gap,y=r.top;
 if(x+w>vw-gap)x=r.left-gap-w;
 if(x<gap){x=Math.max(gap,Math.min(r.left,vw-w-gap));y=r.top-h-gap;if(y<gap)y=r.bottom+gap}
 towerUpgradeTip.style.left=Math.max(gap,Math.min(x,vw-w-gap))+'px';
 towerUpgradeTip.style.top=Math.max(gap,Math.min(y,vh-h-gap))+'px';
}
function showTowerUpgradeTip(anchor,current,next,pinned=false){
 if(towerUpgradeTipPinned&&!pinned)return;
 if(towerUpgradeTipAnchor===anchor&&towerUpgradeTipPinned&&pinned){hideTowerUpgradeTip();return}
 hideTowerUpgradeTip();
 const tip=document.createElement('div');tip.id='towerUpgradeTip';tip.className='tower-upgrade-tip'+(pinned?' pinned':'');tip.setAttribute('role',pinned?'dialog':'tooltip');tip.setAttribute('aria-label','Upgrade stats for '+next.name);
 const header=document.createElement('div');header.className='tower-upgrade-tip-head';const title=document.createElement('strong');title.textContent=next.name;header.append(title);
 if(pinned){const close=document.createElement('button');close.type='button';close.textContent='×';close.setAttribute('aria-label','Close upgrade stats');close.onclick=hideTowerUpgradeTip;header.append(close)}
 tip.append(header);
 const hint=document.createElement('div');hint.className='tower-upgrade-tip-sub';hint.textContent='Compared with '+current.name;tip.append(hint);
 if(next.desc){const desc=document.createElement('div');desc.className='tower-upgrade-tip-desc';desc.textContent=next.desc;tip.append(desc)}
 const profiles=[current,next],rows=towerContextStatRows(profiles);if(rows.length)tip.append(towerContextStatsTable(profiles,rows));
 (document.fullscreenElement||document.body).append(tip);towerUpgradeTip=tip;towerUpgradeTipAnchor=anchor;towerUpgradeTipPinned=pinned;anchor.setAttribute('aria-describedby',tip.id);positionTowerUpgradeTip();
}
function showTowerComparisonTip(anchor,profiles,rows){
 if(towerUpgradeTipAnchor===anchor&&towerUpgradeTipPinned){hideTowerUpgradeTip();return}
 hideTowerUpgradeTip();
 const tip=document.createElement('div');tip.id='towerUpgradeTip';tip.className='tower-upgrade-tip pinned tower-comparison-popup';tip.setAttribute('role','dialog');tip.setAttribute('aria-label',profiles[0].name+' stats');
 const header=document.createElement('div');header.className='tower-upgrade-tip-head';
 const title=document.createElement('strong');title.textContent=profiles.length>1?'Upgrade comparison':'Tower stats';
 const close=document.createElement('button');close.type='button';close.textContent='×';close.setAttribute('aria-label','Close tower stats');close.onclick=hideTowerUpgradeTip;
 header.append(title,close);tip.append(header,towerContextStatsTable(profiles,rows));
 (document.fullscreenElement||document.body).append(tip);towerUpgradeTip=tip;towerUpgradeTipAnchor=anchor;towerUpgradeTipPinned=true;anchor.setAttribute('aria-describedby',tip.id);positionTowerUpgradeTip();
}
function towerUpgradeChoice(button,current,next){
 const wrap=document.createElement('div');wrap.className='tower-upgrade-choice';
 const info=document.createElement('button');info.type='button';info.className='tower-upgrade-info';info.textContent='ⓘ';info.setAttribute('aria-label','View '+next.name+' upgrade stats');
 const profiles=[current,next],rows=towerContextStatRows(profiles);
 const dps=rows.find(r=>r[0]==='Raw DPS / target')||rows.find(r=>r[0]==='Aura damage / s')||rows.find(r=>r[0]==='Income / wave');
 if(dps){const delta=towerCompareDelta(dps[1],dps[2],dps[0]);if(delta){const text=document.createElement('small');text.className='tower-upgrade-gain '+(delta.positive?'stat-up':'stat-down');text.textContent=delta.label+' '+(dps[0]==='Income / wave'?'income':'DPS');button.append(text)}}
 button.classList.add('tower-upgrade-buy');wrap.append(button,info);
 wrap.onpointerenter=e=>{if(e.pointerType!=='touch')showTowerUpgradeTip(button,current,next)};
 wrap.onpointerleave=()=>{if(!towerUpgradeTipPinned&&towerUpgradeTipAnchor===button)hideTowerUpgradeTip()};
 button.onfocus=()=>{if(button.matches(':focus-visible'))showTowerUpgradeTip(button,current,next)};
 button.onblur=()=>{if(!towerUpgradeTipPinned&&towerUpgradeTipAnchor===button)hideTowerUpgradeTip()};
 info.onclick=e=>{e.preventDefault();e.stopPropagation();showTowerUpgradeTip(button,current,next,true)};
 return wrap;
}
window.addEventListener('resize',positionTowerUpgradeTip);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&towerUpgradeTip){hideTowerUpgradeTip();e.stopPropagation()}},true);
document.addEventListener('pointerdown',e=>{if(towerUpgradeTipPinned&&!towerUpgradeTip.contains(e.target)&&!towerUpgradeTipAnchor?.parentNode?.contains(e.target))hideTowerUpgradeTip()},true);
function towerQuickMetrics(t,d,compact=false){
 const root=document.createElement('div');root.className='tower-quick-metrics';const num=n=>Number.isFinite(n)?Number(n.toFixed(1)).toLocaleString():'—';
 const add=(label,value,cls)=>{const card=document.createElement('div'),a=document.createElement('small'),b=document.createElement('strong');a.textContent=label;b.textContent=value;if(cls)b.className=cls;card.append(a,b);root.append(card)};
 const rate=d.rate>0?1/d.rate:d.attackSpeed||0,damage=(d.physicalDamage||0)+(d.magicDamage||0);
 if(damage&&rate)add(compact?'DPS':'Raw DPS',num(damage*rate));
 else if(d.auraDps)add('Aura DPS',num(d.auraDps));
 else if(d.income)add('Income / wave',num(d.income)+'G');
 else if(d.bankCapacity)add('Capacity',num(d.bankCapacity)+'G');
 else if(d.casinoWager)add('Max wager',num(d.casinoWager)+'G');
 else if(d.auraSlow)add('Aura slow',num(d.auraSlow*100)+'%');
 if(d.rangeTiles)add('Range',num(d.rangeTiles)+(compact?'':' tiles'));
 add(compact?'Dealt':'Damage dealt',num(t.damageDone||0),'tower-live-damage');
 return root;
}
function refineTowerInspector(root,t){
 if(!root||!t)return;
 const head=root.querySelector('.selection-head');if(!head)return;
 const current=stats(t),choices=towerContextChoices(t);
 const metric=towerQuickMetrics(t,current);const metricDamage=metric.querySelector('.tower-live-damage');if(metricDamage)metricDamage.parentNode.remove();if(metric.children.length)head.after(metric);
 // Upgrade buttons remain immediate; their optional stats appear on hover or info tap.
 for(const button of root.querySelectorAll('button[data-branch]')){
  const b=Number(button.dataset.branch);if(!choices[b])continue;
  const holder=button.parentNode,details=holder.querySelector('details');if(details)details.remove();
  const marker=document.createElement('span');button.replaceWith(marker);
  const wrap=towerUpgradeChoice(button,current,towerContextPreview(t,b));marker.replaceWith(wrap);
 }
}
function updateTowerContext(){
 if(towerContextTile<0)return;
 const i=towerContextTile,t=grid[i],menu=towerContextMenu();
 if(!menu)return;
 if(!t||selected!==i||!$('buildDock').hidden||!$('inspect').hidden||fieldMultiMode||wallConvertTile>=0||over||lobbyVisible||vsViewingOpponent()){hideTowerContext();return}
 const docked=towerContextDocked(),choices=towerContextChoices(t),editable=towerContextEditable(t),wall=t.type==='wall',cost=choices.length?upgradeCost(t):0,refund=sellRefund(t),current=stats(t),name=current.name;
 // The construction slot is display:none when buildDock and inspect are both hidden.
 // Keep the selected structure panel in its own overlay, independent of that slot.
 const parent=docked?$('liveBattleLayout'):$('battlefield');
 if(menu.parentNode!==parent)parent.append(menu);
 menu.classList.toggle('v6-tower-inspector',docked);
 if(towerContextPrevious&&towerContextPrevious.tier<(t.tier||1))towerContextLastUpgrade=towerContextPrevious.profile;
 towerContextPrevious={tier:t.tier||1,profile:current};
 const previews=choices.map((_,b)=>towerContextPreview(t,b)),profiles=[current,...previews],rows=towerContextStatRows(profiles);
 const signature=JSON.stringify([docked,name,t.tier,choices.map(c=>c.name),cost,refund,editable,gold>=cost,rows,profiles.map(d=>d.desc),towerContextLastUpgrade?.name]);
 if(signature!==towerContextSignature){
  towerContextSignature=signature;if(towerUpgradeTipAnchor&&menu.contains(towerUpgradeTipAnchor))hideTowerUpgradeTip();menu.replaceChildren();
  const button=(label,fn,disabled=false,cls='')=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.disabled=disabled;b.className=cls;b.onclick=fn;return b};
  const head=document.createElement('div');head.className='tower-context-head';const label=document.createElement('strong');label.textContent=name;const tier=document.createElement('small');tier.className='tower-context-tier';tier.textContent=upgrades[t.type]?'Tier '+(t.tier||1)+(t.tier===3?' · Final':''):'Structure';const heading=document.createElement('div');heading.append(label,tier);head.append(heading,button('×',()=>clearFieldSelection(),false,'tower-context-close'));head.lastChild.setAttribute('aria-label','Close tower actions');menu.append(head);
  const desc=document.createElement('div');desc.className='tower-context-desc';desc.textContent=current.desc||'';if(desc.textContent)menu.append(desc);
  menu.append(towerQuickMetrics(t,current,docked));
  if(towerContextLastUpgrade){const change=document.createElement('div');change.className='tower-context-upgraded';change.setAttribute('role','status');const changes=towerContextStatRows([towerContextLastUpgrade,current]).filter(r=>r[1]!==r[2]);const primary=changes.find(r=>r[0]==='Raw DPS / target')||changes.find(r=>r[0]==='Aura damage / s')||changes.find(r=>r[0]==='Income / wave')||changes[0];change.textContent=docked?('Upgraded · '+(primary?(primary[0]==='Raw DPS / target'?'DPS':primary[0])+' '+primary[1]+' → '+primary[2]:name)):('Upgraded · '+(changes.slice(0,3).map(r=>r[0]+': '+r[1]+' → '+r[2]).join(' · ')||name));menu.append(change)}
  if(choices.length){
   const options=document.createElement('div');options.className='tower-upgrade-options';
   if(choices.length>1&&!docked){const note=document.createElement('small');note.className='tower-upgrade-options-label';note.textContent='Choose a specialisation';options.append(note)}
   for(let b=0;b<choices.length;b++){
    const branchName=docked?choices[b].name.replace(/ Tower$/,''):choices[b].name;
    const label=choices.length===1?'↑ Upgrade · '+cost+'G':'↑ '+branchName+' · '+cost+'G';
    const buy=button(label,()=>towerContextUpgrade(b),!editable||gold<cost,'tower-context-up');
    if(docked){
     buy.setAttribute('aria-label','Upgrade to '+choices[b].name+' · '+cost+' gold');
     const keyRows=towerContextStatRows([current,previews[b]]),key=keyRows.find(r=>r[0]==='Raw DPS / target')||keyRows.find(r=>r[0]==='Aura damage / s')||keyRows.find(r=>r[0]==='Income / wave');
     if(key){const delta=towerCompareDelta(key[1],key[2],key[0]);if(delta){const gain=document.createElement('small');gain.className='tower-context-gain '+(delta.positive?'stat-up':'stat-down');gain.textContent=delta.label+' '+(key[0]==='Income / wave'?'income':'DPS');buy.append(gain)}}
     options.append(buy);
    }else options.append(towerUpgradeChoice(buy,current,previews[b]));
   }
   menu.append(options);
  }
  const row=document.createElement('div');row.className='tower-context-actions';
  if(wall)row.append(button('↑ Upgrade wall',()=>towerContextUpgrade(),!editable,'tower-context-up'));
  row.append(button((docked?'Sell · +':'− Sell · +')+refund+'G',towerContextSell,!editable,'tower-context-sell'));
  if(docked&&rows.length){const compare=button('Stats',()=>showTowerComparisonTip(compare,profiles,rows),false,'tower-context-compare');compare.setAttribute('aria-label',choices.length?'Compare upgrade stats':'Current tower stats');row.append(compare)}
  const more=button(docked?'⋯':'Details',()=>{hideTowerContext();inspect(i)},false,'tower-context-details');more.setAttribute('aria-label','Details and advanced tower controls');row.append(more);
  menu.append(row);
  if(docked){
   if(!choices.length&&upgrades[t.type]){const max=document.createElement('div');max.className='tower-context-comparison-label';max.textContent='Maximum tier reached';menu.append(max)}
   if(t.structureMax&&typeof structureHPText==='function'){const hp=document.createElement('div');hp.className='tower-context-hp';hp.textContent=structureHPText(t);menu.append(hp)}
  }
 }
 const damageDisplay=menu.querySelector('.tower-live-damage');if(damageDisplay){const value=Math.round(t.damageDone||0).toLocaleString();if(damageDisplay.textContent!==value)damageDisplay.textContent=value;}
 if(docked||document.documentElement.classList.contains('aetheris-mobile')){menu.hidden=false;menu.style.removeProperty('left');menu.style.removeProperty('top');positionTowerUpgradeTip();return}
 const rect=canvas.getBoundingClientRect(),field=$('battlefield').getBoundingClientRect();
 const [wx,wy]=center(i),[px,py]=view==='iso'?P(wx,wy,0):[FX+wx*FS,FY+wy*FS];
 const x=rect.left-field.left+(IW/2+cam.x+(px-IW/2)*cam.zoom)*rect.width/IW;
 const y=rect.top-field.top+(IH/2+cam.y+(py-IH/2)*cam.zoom)*rect.height/IH;
 if(!rect.width||!rect.height||x<0||x>field.width||y<0||y>field.height){menu.hidden=true;if(towerUpgradeTipAnchor&&menu.contains(towerUpgradeTipAnchor))hideTowerUpgradeTip();return}
 menu.hidden=false;
 const gap=Math.max(10,Math.min(50,S*(view==='iso'?SX:FS)*cam.zoom*rect.width/IW*.7));
 const [left,top]=towerContextPosition(x,y,menu.offsetWidth,menu.offsetHeight,field.width,field.height,gap);
 menu.style.left=left+'px';menu.style.top=top+'px';positionTowerUpgradeTip();
}



