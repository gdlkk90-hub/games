// Click-to-select actions anchored to the battlefield, independent of the build picker.
let towerContextTile=-1,towerContextBranch=false,towerContextSignature='';
function towerContextMenu(){return $('towerContextMenu')}
function hideTowerContext(){towerContextTile=-1;towerContextBranch=false;towerContextSignature='';const menu=towerContextMenu();if(menu)menu.hidden=true}
function selectTowerContext(i){
 if(!grid[i]||vsViewingOpponent()||!mpCanAct())return false;
 clearFieldSelection();selected=i;lastParcel=i;towerContextTile=i;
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
 if(choices.length>1&&branch===undefined){towerContextBranch=true;updateTowerContext();return}
 const b=branch??0;if(!choices[b])return;
 if(mpGuest()){mpCommand('upgrade',i,{branch:b});return}
 if(upgrade(i,b)){towerContextBranch=false;recalcSupport();hud();say(stats(grid[i]).name+' upgraded!');updateTowerContext()}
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
  percent('Crit chance','criticalRate');if(has('criticalRate'))add('Crit multiplier',d=>d.criticalStrike?'×'+n(d.criticalStrike):'—');
  percent('Armor pierce','armorPierce');percent('Magic pierce','magicPierce')
 }
 num('Range','rangeTiles',' tiles');
 if(has('splash'))add('Splash radius',d=>value((d.splash||0)/S,' tiles'));else num('Splash radius','splashTiles',' tiles');
 for(const [key,label] of [['burn','Burn'],['poison','Poison'],['slow','Slow'],['corrode','Corrosion']])if(has(key))add(label,d=>d[key]?(key==='slow'||key==='corrode'?pct(d[key][0]):value(d[key][0],'/s'))+' · '+value(d[key][1],'s'):'—');
 num('Aura damage / s','auraDps');percent('Aura slow','auraSlow');num('Chain targets','chains');if(has('chainRange'))add('Chain range',d=>value((d.chainRange||0)/S,' tiles'));
 num('Stun','stun','s');num('Bind duration','groundTime','s');num('Bind targets','bindCount');percent('Freeze chance','freezeChance');
 if(has('cone'))add('Cone width',d=>value((d.cone||0)*180/Math.PI,'°'));
 num('Income / wave','income','G');percent('Bounty bonus','bounty');num('Deposit capacity','bankCapacity','G');
 if(has('bankBands'))add('Interest / wave',d=>d.bankBands?d.bankBands[0][0]+'% to +'+d.bankBands.at(-1)[1]+'%':'—');
 num('Max wager','casinoWager','G');num('Bets / wave','casinoBets');
 if(has('buff'))add('Support bonus',d=>d.buff==='range'?value(d.value,' tiles'):pct(d.value));
 return rows
}
function towerContextStatsTable(profiles,rows){
 const section=document.createElement('div');section.className='tower-context-stats tower-context-cols-'+profiles.length;
 const table=document.createElement('table'),head=document.createElement('thead'),tr=document.createElement('tr');
 for(let j=0;j<=profiles.length;j++){const th=document.createElement('th');th.textContent=j===0?'Stat':j===1?'Current':profiles[j-1].name;tr.append(th)}
 head.append(tr);table.append(head);const body=document.createElement('tbody');
 for(const row of rows){const tr=document.createElement('tr');row.forEach((v,j)=>{const cell=document.createElement(j?'td':'th');cell.textContent=v;if(j>1&&v!==row[1])cell.className='tower-context-changed';tr.append(cell)});body.append(tr)}
 table.append(body);section.append(table);
 const note=document.createElement('small');note.textContent='DPS before critical hits, enemy resistance and conditional effects.';if(rows.some(r=>r[0]==='Raw DPS / target'))section.append(note);
 return section
}
function updateTowerContext(){
 if(towerContextTile<0)return;
 const i=towerContextTile,t=grid[i],menu=towerContextMenu();
 if(!menu)return;
 if(!t||selected!==i||!$('buildDock').hidden||!$('inspect').hidden||fieldMultiMode||wallConvertTile>=0||over||lobbyVisible||vsViewingOpponent()){hideTowerContext();return}
 const choices=towerContextChoices(t),editable=towerContextEditable(t),wall=t.type==='wall',cost=choices.length?upgradeCost(t):0,refund=sellRefund(t),current=stats(t),name=current.name;
 if(choices.length!==2)towerContextBranch=false;
 const previews=towerContextBranch||choices.length===1?choices.map((_,b)=>towerContextPreview(t,b)):[],profiles=[current,...previews],rows=towerContextStatRows(profiles);
 const signature=JSON.stringify([name,t.tier,choices.map(c=>c.name),cost,refund,editable,gold>=cost,towerContextBranch,rows,profiles.map(d=>d.desc)]);
 if(signature!==towerContextSignature){
  towerContextSignature=signature;menu.replaceChildren();
  const button=(label,fn,disabled=false,cls='')=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.disabled=disabled;b.className=cls;b.onclick=fn;return b};
  const head=document.createElement('div');head.className='tower-context-head';const label=document.createElement('strong');label.textContent=name;head.append(label,button('×',()=>clearFieldSelection(),false,'tower-context-close'));head.lastChild.setAttribute('aria-label','Close tower actions');menu.append(head);
  const desc=document.createElement('div');desc.className='tower-context-desc';desc.textContent=current.desc||'';if(desc.textContent)menu.append(desc);
  if(rows.length)menu.append(towerContextStatsTable(profiles,rows));
  if(previews.length){const notes=document.createElement('div');notes.className='tower-context-preview-notes';for(const d of previews){if(!d.desc||d.desc===current.desc)continue;const note=document.createElement('div');note.textContent=d.name+': '+d.desc;notes.append(note)}if(notes.children.length)menu.append(notes)}
  const row=document.createElement('div');row.className='tower-context-actions';
  if(towerContextBranch){
   for(let b=0;b<choices.length;b++)row.append(button(choices[b].name+' · '+cost+'G',()=>towerContextUpgrade(b),!editable||gold<cost,'tower-context-up'));
   row.append(button('Back',()=>{towerContextBranch=false;updateTowerContext()}));
  }else{
   if(wall||choices.length)row.append(button(wall?'↑ Upgrade':('↑ Upgrade · '+cost+'G'),()=>towerContextUpgrade(),!editable||(!wall&&gold<cost),'tower-context-up'));
   row.append(button('− Sell · +'+refund+'G',towerContextSell,!editable,'tower-context-sell'));
   row.append(button('Details',()=>{hideTowerContext();inspect(i)},false,'tower-context-details'));
  }
  menu.append(row)
 }
 const rect=canvas.getBoundingClientRect(),field=$('battlefield').getBoundingClientRect();
 const [wx,wy]=center(i),[px,py]=view==='iso'?P(wx,wy,0):[FX+wx*FS,FY+wy*FS];
 const x=rect.left-field.left+(IW/2+cam.x+(px-IW/2)*cam.zoom)*rect.width/IW;
 const y=rect.top-field.top+(IH/2+cam.y+(py-IH/2)*cam.zoom)*rect.height/IH;
 if(!rect.width||!rect.height||x<0||x>field.width||y<0||y>field.height){menu.hidden=true;return}
 menu.hidden=false;
 const gap=Math.max(10,Math.min(50,S*(view==='iso'?SX:FS)*cam.zoom*rect.width/IW*.7));
 const [left,top]=towerContextPosition(x,y,menu.offsetWidth,menu.offsetHeight,field.width,field.height,gap);
 menu.style.left=left+'px';menu.style.top=top+'px';
}
