// Target choice changes only the order of already eligible targets.
const targetPriorities={first:'First · closest to keep',last:'Last · furthest from keep',strongest:'Strongest · highest current HP',weakest:'Weakest · lowest current HP',closest:'Closest · to tower',boss:'Boss first',flying:'Flying first',smart:'Smart · tower-specific',highArmor:'Highest armour',lowArmor:'Lowest armour',highMagic:'Highest magic resistance',lowMagic:'Lowest magic resistance',unpoisoned:'Unpoisoned first',unburned:'Unburned first',unslowed:'Unslowed first',unbound:'Unbound flyers first',cluster:'Largest enemy cluster'};
function targetPriorityValid(v){return typeof v==='string'&&Object.hasOwn(targetPriorities,v)}
function towerTargetPriority(t){return targetPriorityValid(t?.targetPriority)?t.targetPriority:'first'}
function priorityArmor(e){const s=species[e.kind]||{};return Math.min(.95,(e.kind==='archlich'&&e.phaseArmor?.85:(typeof earlyIronGuardian==='function'&&earlyIronGuardian(e)?.30:s.armor||0))+(e.trialArmor||0))*(1-(e.corrode?.value||0))}
function priorityMagic(e){const s=species[e.kind]||{};return Math.min(.95,(e.kind==='archlich'&&!e.phaseArmor?.85:s.magicResistance||0)+(e.trialMagic||0))}
function priorityPoisoned(e){return !!(e.poison?.value||e.plagueDps)}
function priorityBurned(e){return !!e.burn?.value}
function prioritySlowed(e){return !!(e.auraSlow||e.slow?.value||e.prisonSlow?.value||e.shatterSlow?.value||e.bindingSlow?.value||e.stun>0||e.freezeUntil>(typeof fxTime==='number'?fxTime:0)||e.rootUntil>(typeof fxTime==='number'?fxTime:0))}
function priorityFresh(e,key,value=0){const old=e[key]||(key==='poison'&&e.plagueDps?{value:e.plagueDps,ttl:1}:null);return !old?.value?2:old.value<value?1:old.ttl<.5?.5:0}
function priorityClusterScores(t,d,x,y,targets){
 const scores=new Map();if(!targets?.length)return scores;const radius=d?.splash||d?.chainRange||((typeof S==='number'?S:48)*1.5);
 for(const e of targets){let n=0;for(const q of targets){if(t.type==='flamejet'&&d?.cone){const a=Math.atan2(e.y-y,e.x-x),b=Math.atan2(q.y-y,q.x-x);if(Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)))<=d.cone)n++}else if(Math.hypot(e.x-q.x,e.y-q.y)<=radius)n++}scores.set(e,n)}
 return scores;
}
function priorityComparator(t,x,y,d=null,targets=[]){
 const mode=towerTargetPriority(t),remaining=e=>enemyPathLength(e)-e.progress,hp=e=>Math.max(0,e.hp)+(e.shield||0),boss=e=>!!(e.boss||species[e.kind]?.boss),fly=e=>!!airborne(e);
 const useCluster=mode==='cluster'||mode==='smart'&&(d?.splash||t.type==='flamejet'||t.type==='shock'&&d?.chains),clusters=useCluster?priorityClusterScores(t,d,x,y,targets):null;
 const smart=e=>{
  if(!d)return 0;const s=species[e.kind]||{},now=typeof fxTime==='number'?fxTime:0;
  if(d.groundTime)return airborne(e)?1:0;
  if(d.solarRamp&&t.solarTarget===e)return 8;
  let score=0;if(d.poison)score+=priorityFresh(e,'poison',d.poison[0])*(1-(s.elementResistance?.poison||0));if(d.burn)score+=priorityFresh(e,'burn',d.burn[0])*(1-(s.elementResistance?.fire||0));if(d.bleedDps)score+=priorityFresh(e,'bleed',d.bleedDps);
  if(d.slow)score+=(!prioritySlowed(e)?2:priorityFresh(e,'slow',d.slow[0]))*(1-(s.slowRes||0));
  if(d.rootTime&&!(e.rootUntil>now)&&!(e.rootImmuneUntil>now))score+=1.5;
  if(d.stun&&!(e.stun>0))score+=(1-(s.stunRes||0));
  if(clusters)score+=Math.min(6,clusters.get(e)||0)*.8;
  return score;
 };
 return (a,b)=>{let n=0;switch(mode){case 'last':n=remaining(b)-remaining(a);break;case 'strongest':n=hp(b)-hp(a);break;case 'weakest':n=hp(a)-hp(b);break;case 'closest':n=Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y);break;case 'boss':n=Number(boss(b))-Number(boss(a));break;case 'flying':n=Number(fly(b))-Number(fly(a));break;case 'highArmor':n=priorityArmor(b)-priorityArmor(a);break;case 'lowArmor':n=priorityArmor(a)-priorityArmor(b);break;case 'highMagic':n=priorityMagic(b)-priorityMagic(a);break;case 'lowMagic':n=priorityMagic(a)-priorityMagic(b);break;case 'unpoisoned':n=Number(priorityPoisoned(a))-Number(priorityPoisoned(b));break;case 'unburned':n=Number(priorityBurned(a))-Number(priorityBurned(b));break;case 'unslowed':n=Number(prioritySlowed(a))-Number(prioritySlowed(b));break;case 'unbound':n=Number(fly(b))-Number(fly(a));break;case 'cluster':n=(clusters?.get(b)||0)-(clusters?.get(a)||0);break;case 'smart':n=smart(b)-smart(a);break}return n||remaining(a)-remaining(b)};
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
 const label=document.createElement('label');label.className='detail';label.style.cssText='display:grid;gap:4px;margin:8px 0;';label.textContent='Target priority';label.title='Smart prioritizes fresh status effects, damage clusters, or an existing solar beam. All modes preserve range and target eligibility.';
 const select=makePrioritySelect(towerTargetPriority(t),s=>{const v=s.value;if(mpGuest()){if(!mpCommand('priority',i,{priority:v}))s.value=towerTargetPriority(grid[i]);return}if(setTargetPriority(i,v)){say('Target priority: '+targetPriorities[v]);if(mpSession())mpBroadcast(true)}else{s.value=towerTargetPriority(grid[i]);say('Cannot change target priority now.',true)}});select.id='towerTargetPriority';select.disabled=!targetPriorityEditable(i);label.append(select);panel.querySelector('.selection-head').after(label);
}
function refreshTargetPriority(){const select=$('towerTargetPriority');if(!select||!grid[selected])return;select.disabled=!targetPriorityEditable(selected);if(document.activeElement!==select||mpGuest())select.value=towerTargetPriority(grid[selected])}
function initMultiPriority(panel){
 const label=document.createElement('label');label.className='detail';label.textContent='Target priority for selected towers';label.style.cssText='display:grid;gap:4px;margin:8px 0';
 const select=makePrioritySelect('first',()=>{});select.id='multiPriority';const b=document.createElement('button');b.type='button';b.className='action';b.id='multiPriorityApply';b.textContent='Apply priority';b.onclick=()=>{if(mpGuest())return;let count=0;for(const i of multiTargets())if(setTargetPriority(i,select.value))count++;if(count&&mpSession())mpBroadcast(true);say('Target priority updated for '+count+' towers.',!count)};label.append(select,b);panel.append(label);
}
function refreshMultiPriority(tiles){const b=$('multiPriorityApply'),select=$('multiPriority');if(!b||!select)return;b.disabled=select.disabled=mpGuest()||!tiles.some(targetPriorityEditable)}
