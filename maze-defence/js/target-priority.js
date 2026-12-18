// Target choice changes only the order of already eligible targets.
const targetPriorities={first:'First · closest to keep',last:'Last · furthest from keep',strongest:'Strongest · highest current HP',weakest:'Weakest · lowest current HP',closest:'Closest · to tower',boss:'Boss first',flying:'Flying first'};
function targetPriorityValid(v){return typeof v==='string'&&Object.hasOwn(targetPriorities,v)}
function towerTargetPriority(t){return targetPriorityValid(t?.targetPriority)?t.targetPriority:'first'}
function priorityComparator(t,x,y){
 const mode=towerTargetPriority(t),remaining=e=>enemyPathLength(e)-e.progress,hp=e=>Math.max(0,e.hp)+(e.shield||0),boss=e=>!!(e.boss||species[e.kind]?.boss),fly=e=>!!airborne(e);
 return (a,b)=>{let n=0;switch(mode){case 'last':n=remaining(b)-remaining(a);break;case 'strongest':n=hp(b)-hp(a);break;case 'weakest':n=hp(a)-hp(b);break;case 'closest':n=Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y);break;case 'boss':n=Number(boss(b))-Number(boss(a));break;case 'flying':n=Number(fly(b))-Number(fly(a));break}return n||remaining(a)-remaining(b)};
}
function canPrioritize(t,d= t?stats(t):null){return !!(t&&d&&(d.damage||d.groundTime)&&!d.auraSlow&&!d.auraDps&&!d.trap&&!d.areaPulse)}
function targetPriorityEditable(i){
 const t=grid[i];if(!canPrioritize(t)||over||pendingBlessing||!mpCanAct()||vsViewingOpponent()||!challengeCanEdit()||versus&&!vsPrep())return false;
 if(coopActive()){const slot=coop.actor??coop.slot,p=coopPlayer(slot);return coop.started&&!!p?.connected&&coopCanEdit(slot,t)&&(!coop.settings.ready||!p.ready)}
 return true;
}
function setTargetPriority(i,priority){if(mpGuest()||!targetPriorityValid(priority)||!targetPriorityEditable(i))return false;grid[i].targetPriority=priority;return true}
function makePrioritySelect(value,onChange){
 const select=document.createElement('select');select.className='action';select.style.cssText='width:100%;min-width:0;';select.setAttribute('aria-label','Target priority');
 for(const [k,name] of Object.entries(targetPriorities)){const option=document.createElement('option');option.value=k;option.textContent=name;select.append(option)}
 select.value=value;select.onchange=()=>onChange(select);return select;
}
function showTargetPriority(panel,t,i,d){
 if(!canPrioritize(t,d))return;
 const label=document.createElement('label');label.className='detail';label.style.cssText='display:grid;gap:4px;margin:8px 0;';label.textContent='Target priority';
 const select=makePrioritySelect(towerTargetPriority(t),s=>{const v=s.value;if(mpGuest()){if(!mpCommand('priority',i,{priority:v}))s.value=towerTargetPriority(grid[i]);return}if(setTargetPriority(i,v)){say('Target priority: '+targetPriorities[v]);if(mpSession())mpBroadcast(true)}else{s.value=towerTargetPriority(grid[i]);say('Cannot change target priority now.',true)}});select.id='towerTargetPriority';select.disabled=!targetPriorityEditable(i);label.append(select);panel.querySelector('.selection-head').after(label);
}
function refreshTargetPriority(){const select=$('towerTargetPriority');if(!select||!grid[selected])return;select.disabled=!targetPriorityEditable(selected);if(document.activeElement!==select||mpGuest())select.value=towerTargetPriority(grid[selected])}
function initMultiPriority(panel){
 const label=document.createElement('label');label.className='detail';label.textContent='Target priority for selected towers';label.style.cssText='display:grid;gap:4px;margin:8px 0';
 const select=makePrioritySelect('first',()=>{});select.id='multiPriority';const b=document.createElement('button');b.type='button';b.className='action';b.id='multiPriorityApply';b.textContent='Apply priority';b.onclick=()=>{if(mpGuest())return;let count=0;for(const i of multiTargets())if(setTargetPriority(i,select.value))count++;if(count&&mpSession())mpBroadcast(true);say('Target priority updated for '+count+' towers.',!count)};label.append(select,b);panel.append(label);
}
function refreshMultiPriority(tiles){const b=$('multiPriorityApply'),select=$('multiPriority');if(!b||!select)return;b.disabled=select.disabled=mpGuest()||!tiles.some(targetPriorityEditable)}
