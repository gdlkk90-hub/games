/* Aetheris TD — classless Ascendant Tree. Account profile data, not tower mastery. */
'use strict';
const ascendant = (() => {
 const domains=[
  ['war','Warfare','#d7a378',[['Might','physical',.02],['Precision','damage',.01],['Momentum','speed',.02],['Keen Edge','physical',.03],['Battle Instinct','boss',.03],['Relentless','speed',.03],['Veteran','physical',.04],['Hunter','boss',.04],['Ferocity','physical',.04],['Unyielding','damage',.025],['Siegebreaker','boss',.07],['Blood of Battle','physical',.06]],['warcry','execution']],
  ['ele','Elemental','#e98460',[['Ember','magic',.02],['Resonance','magic',.02],['Storm Current','speed',.02],['Elemental Force','magic',.03],['Rising Heat','dot',.03],['Conductivity','magic',.03],['Frost Current','control',.04],['Elemental Mastery','magic',.04],['Wildfire','dot',.05],['Thunderheart','magic',.04],['Primal Catalyst','magic',.06],['Tempest','speed',.05]],['storm','overload']],
  ['arc','Arcana','#b5a0f0',[['Aether','damage',.01],['Venomcraft','dot',.03],['Focus','magic',.02],['Mystic Pulse','dot',.04],['Runic Echo','damage',.02],['Cursed Touch','afflicted',.03],['Hex','dot',.04],['Arcane Focus','magic',.04],['Spellbinding','afflicted',.04],['Ethereal Force','dot',.05],['Deep Magic','afflicted',.07],['Rune Conduit','damage',.04]],['surge','awakening']],
  ['dom','Dominion','#83b2ec',[['Vigilance','range',.02],['Grasp','control',.03],['Perimeter','range',.02],['Binding','control',.04],['Watchful Eye','range',.03],['Crippling Field','control',.04],['Bulwark','range',.03],['Lockdown','control',.05],['Zone Control','range',.04],['Oppression','afflicted',.03],['Absolute Order','control',.08],['Stronghold','range',.06]],['barrier','prison']],
  ['eng','Engineering','#75cabc',[['Blueprints','build',.01],['Efficiency','upgrade',.02],['Fine Gears','speed',.02],['Masonry','build',.02],['Calibrated Sight','range',.02],['Workshop','upgrade',.02],['Mechanics','speed',.03],['Economical Design','build',.025],['Precision Tools','upgrade',.03],['Long Reach','range',.04],['Grand Design','build',.04],['Clockwork','speed',.05]],['overdrive','rapid']],
  ['pro','Prosperity','#e4c774',[['Small Fortune','bounty',.02],['Seed Capital','start',.02],['Commerce','income',.03],['Bounty Hunter','bounty',.03],['Investments','income',.04],['Treasury','start',.03],['Trade Routes','bounty',.04],['Compound Wealth','income',.05],['Royal Reserve','start',.05],['Merchant Charter','build',.02],['Golden Empire','bounty',.06],['Abundance','income',.08]],['golden','tribute']]
 ];
 const abilities={
  warcry:['War Cry','Physical damage +30% for 12 combat seconds.',90,12],
  execution:['Execution Order','Damage +40% against enemies below 35% health for 12 combat seconds.',90,12],
  storm:['Elemental Storm','Strike all current enemies for 8% maximum health as fire damage (bosses 2%).',100,0],
  overload:['Elemental Overload','Non-physical damage +35% for 12 combat seconds.',90,12],
  surge:['Arcane Surge','Damage over time +40% for 12 combat seconds.',90,12],
  awakening:['Rune Awakening','All tower damage +25% for 12 combat seconds.',100,12],
  barrier:['Divine Barrier','Restore up to 2 lost lives, never above initial lives.',120,0],
  prison:['Time Prison','Enemies move 60% slower for 8 combat seconds (bosses 30%).',100,8],
  overdrive:['Tower Overdrive','Tower attack speed +35% for 12 combat seconds.',90,12],
  rapid:['Rapid Construction','Next 3 paid builds, conversions or upgrades cost 25% less.',100,0],
  golden:['Golden Age','Kill bounties +50% for 12 combat seconds.',90,12],
  tribute:['Royal Tribute','Gain 80 + 3 gold per current wave, up to 300 gold.',120,0]
 };
 const metric={physical:'physical damage',magic:'non-physical damage',damage:'tower damage',speed:'attack speed',boss:'boss damage',dot:'damage over time',afflicted:'damage to controlled enemies',control:'slow strength / control duration',range:'tower range',build:'construction discount',upgrade:'upgrade discount',bounty:'kill bounty',income:'fixed tower income',start:'starting gold'};
 const nodes=new Map(),edges=[],adj=new Map();
 const add=n=>{nodes.set(n.id,n);adj.set(n.id,[]);return n};
 const link=(a,b)=>{if(!adj.has(a)||!adj.has(b))throw Error('Invalid tree link');edges.push([a,b]);adj.get(a).push(b);adj.get(b).push(a)};
 const polar=(angle,r)=>[480+Math.cos(angle)*r,480+Math.sin(angle)*r];
 const id=(d,r,l)=>domains[d][0]+'-'+r+'-'+l;
 add({id:'root',name:'Origin',type:'root',x:480,y:480,color:'#e8d5a1'});
 domains.forEach(([key,name,color,skills,acts],d)=>{
  const a=-Math.PI/2+d*Math.PI/3;
  for(let r=0;r<7;r++)for(let l=0;l<2;l++){
   const angle=a+(l===0?-.22:.22),[x,y]=polar(angle,75+r*52);
   const active=r===6,entry=active?abilities[acts[l]]:skills[r*2+l];
   add({id:id(d,r,l),name:entry[0],domain:key,domainName:name,color,x,y,type:active?'active':r===5?'keystone':r===2||r===4?'major':'minor',...(active?{ability:acts[l],desc:entry[1]}:{effects:[[entry[1],entry[2]]]})});
   link(r===0?'root':id(d,r-1,l),id(d,r,l));
   if(l===1&&[0,2,4,5].includes(r))link(id(d,r,0),id(d,r,1));
  }
 });
 const hybrids=[
  ['Battle Infusion',[['physical',.02],['magic',.02]]],['Elemental Resonance',[['magic',.02],['dot',.02]]],
  ['Spellbinding',[['afflicted',.03],['control',.03]]],['Fortification',[['range',.025],['control',.025]]],
  ['Industrial Efficiency',[['build',.02],['upgrade',.02]]],['Bounty Hunter',[['boss',.03],['bounty',.03]]]
 ];
 // Six inner bridges, six middle bridges, four deep bridges. Each bridge is a real allocated node.
 for(let tier=0;tier<3;tier++)for(let d=0;d<6;d++){
  if(tier===2&&![0,1,2,3].includes(d))continue;
  const next=(d+1)%6,r=[1,3,5][tier],a=-Math.PI/2+(d+.5)*Math.PI/3,[x,y]=polar(a,75+r*52);
  const [name,ef]=hybrids[d],key='bridge-'+tier+'-'+d;
  add({id:key,name:(tier===0?'Lesser ':tier===2?'Greater ':'')+name,x,y,color:'#b6b1a1',type:'connection',domainName:domains[d][1]+' / '+domains[next][1],effects:ef.map(([m,v])=>[m,v*(tier===0?.5:tier===2?1.5:1)])});
  link(id(d,r,1),key);link(key,id(next,r,0));
 }
 function reachable(ids){
  const all=new Set(['root',...ids]),seen=new Set(['root']),q=['root'];
  for(let i=0;i<q.length;i++)for(const v of adj.get(q[i])||[])if(all.has(v)&&!seen.has(v)){seen.add(v);q.push(v)}
  seen.delete('root');return seen;
 }
 function cost(k){return nodes.get(k)?.type==='active'?7:1}
 function spent(ids){return ids.reduce((sum,k)=>sum+cost(k),0)}
 function valid(ids,budget=60){
  if(spent(ids)>budget||new Set(ids).size!==ids.length||ids.some(k=>k==='root'||!nodes.has(k)))return false;
  if(reachable(ids).size!==ids.length)return false;
  return ids.every(k=>{const n=nodes.get(k);return n.type!=='active'||ids.filter(v=>nodes.get(v)?.domain===n.domain&&nodes.get(v)?.type!=='active').length>=10});
 }
 function clean(raw,budget=60){
  const list=Array.isArray(raw?.nodes)?[...new Set(raw.nodes.filter(k=>k!=='root'&&nodes.has(k)))]:[];
  let ids=list;
  // Repricing existing builds: preserve ordinary passives; refund the latest capstones first.
  while(spent(ids)>budget){const last=ids.findLastIndex(k=>nodes.get(k)?.type==='active');ids.splice(last>=0?last:ids.length-1,1);}
  for(let i=0;i<101;i++){
   const seen=reachable(ids),next=ids.filter(k=>seen.has(k)&&(nodes.get(k).type!=='active'||ids.filter(v=>nodes.get(v)?.domain===nodes.get(k).domain&&nodes.get(v)?.type!=='active').length>=10));
   if(next.length===ids.length)break;ids=next;
  }
  const unlocked=new Set(ids.map(k=>nodes.get(k).ability).filter(Boolean));
  return {nodes:ids,slots:Array.isArray(raw?.slots)?[...new Set(raw.slots.filter(k=>unlocked.has(k)))].slice(0,2):[]};
 }
 function canAdd(ids,key,budget){
  return key!=='root'&&nodes.has(key)&&!ids.includes(key)&&spent(ids)+cost(key)<=budget&&adj.get(key).some(k=>k==='root'||ids.includes(k))&&valid([...ids,key],budget);
 }
 function bonuses(ids){const out={};for(const k of ids)for(const [m,v] of nodes.get(k)?.effects||[])out[m]=(out[m]||0)+v;return out}
 return {domains,abilities,metric,nodes,edges,adj,cost,spent,valid,clean,canAdd,bonuses};
})();
const ascBaseLevel=playerLevel;
playerLevel=function(p){return Math.max(1,Math.min(60,ascBaseLevel(p)))};
const ascOldNormalize=playerProgressNormalize;
playerProgressNormalize=function(p){p=ascOldNormalize(p);p.ascendant=ascendant.clean(p.ascendant,60);return p};
let ascSelected='root',ascZoom=1,ascSyncTimer=0,ascScrollPos=null;
function ascProfile(){const p=playerProgressNormalize(profileLocalInit());p.ascendant=ascendant.clean(p.ascendant,playerLevel(p));return p}
function ascSave(p,raw){
 if(!lobbyVisible||!ascendant.valid(raw.nodes,playerLevel(p)))return false;
 p.ascendant=ascendant.clean(raw,playerLevel(p));
 try{localStorage.setItem(profileLocalKey,JSON.stringify(p))}catch{alert('Unable to save skill points on this device.');return false}
 if(typeof document!=='undefined')document.dispatchEvent(new Event('aetheris-progress-changed'));
 clearTimeout(ascSyncTimer);ascSyncTimer=setTimeout(()=>{if(typeof casualQueue==='function')casualQueue(null)},300);
 return true;
}
function ascMake(tag,txt,parent,cls){return profileNode(tag,txt,parent,cls)}
function ascButton(root,label,fn,disabled=false){const b=profileAction(root,label,fn);b.disabled=!!disabled;return b}
function ascDescription(n){if(n.desc)return n.desc;if(n.id==='root')return 'Free starting point. Allocate connected nodes in any direction.';return (n.effects||[]).map(([k,v])=>'+'+(Math.round(v*1000)/10)+'% '+ascendant.metric[k]).join(' · ')}
function ascRender(root){
 const p=ascProfile(),a=p.ascendant,budget=playerLevel(p),owned=new Set(a.nodes),unspent=budget-ascendant.spent(a.nodes);
 const shell=ascMake('section',null,root,'asc-shell');const top=ascMake('div',null,shell,'asc-top');
 const title=ascMake('div',null,top);ascMake('h3','Ascendant Tree',title);ascMake('p','Level '+budget+' / 60 · '+ascendant.spent(a.nodes)+' / '+budget+' points spent · '+a.nodes.length+' / 100 nodes',title);
 ascMake('strong',unspent+' available',top,'asc-points');
 const xp=playerXP(p),lo=100*(budget-1)**2,hi=100*budget**2;const bar=ascMake('div',null,shell,'asc-xp');ascMake('span',null,bar).style.width=(budget===60?100:Math.max(0,Math.min(100,(xp-lo)/(hi-lo)*100)))+'%';
 ascMake('small',budget===60?'Maximum account level reached':xp.toLocaleString()+' / '+hi.toLocaleString()+' EXP · 1 skill point per level',shell);
 const legend=ascMake('div',null,shell,'asc-legend');for(const [,name,color] of ascendant.domains){const l=ascMake('span',name,legend);l.style.setProperty('--domain',color)}
 const tools=ascMake('div',null,shell,'asc-tools');
 const scroller=ascMake('div',null,shell,'asc-scroll');const ns='http://www.w3.org/2000/svg';
 function svg(tag,attrs,parent){const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(parent)parent.append(e);return e}
 const board=svg('svg',{viewBox:'0 0 960 960',role:'group','aria-label':'Interconnected Ascendant skill tree'},scroller);
 let detail, nodeEls=new Map();
 function dimensions(){board.style.width=Math.round(780*ascZoom)+'px';board.style.maxWidth='none'}
 function center(){scroller.scrollLeft=(scroller.scrollWidth-scroller.clientWidth)/2;scroller.scrollTop=(scroller.scrollHeight-scroller.clientHeight)/2}
 function zoom(delta){const fx=(scroller.scrollLeft+scroller.clientWidth/2)/scroller.scrollWidth,fy=(scroller.scrollTop+scroller.clientHeight/2)/scroller.scrollHeight;ascZoom=Math.max(.65,Math.min(1.8,ascZoom+delta));dimensions();scroller.scrollLeft=fx*scroller.scrollWidth-scroller.clientWidth/2;scroller.scrollTop=fy*scroller.scrollHeight-scroller.clientHeight/2}
 ascButton(tools,'−',()=>zoom(-.15));ascButton(tools,'+',()=>zoom(.15));ascButton(tools,'Centre',center);
 ascButton(tools,'Refund all',()=>{if(confirm('Refund all skill points and unequip both abilities?')&&ascSave(p,{nodes:[],slots:[]}))profileRender()},!lobbyVisible||!a.nodes.length);
 for(const r of [125,230,335,425])svg('circle',{cx:480,cy:480,r,fill:'none',stroke:'#363345','stroke-dasharray':'3 9'},board);
 for(const [u,v] of ascendant.edges){const x=ascendant.nodes.get(u),y=ascendant.nodes.get(v),lit=(u==='root'||owned.has(u))&&(v==='root'||owned.has(v));svg('line',{x1:x.x,y1:x.y,x2:y.x,y2:y.y,stroke:lit?'#dbbf78':'#51485d','stroke-width':lit?3:1.5,'stroke-opacity':lit?1:.68},board)}
 ascendant.domains.forEach(([,name,color],i)=>{const angle=-Math.PI/2+i*Math.PI/3;const t=svg('text',{x:480+Math.cos(angle)*448,y:480+Math.sin(angle)*448,fill:color,'font-size':16,'font-weight':700,'text-anchor':'middle','dominant-baseline':'middle'},board);t.textContent=name.toUpperCase()});
 for(const n of ascendant.nodes.values()){
  const has=owned.has(n.id)||n.id==='root',available=ascendant.canAdd(a.nodes,n.id,budget),r=n.type==='active'?14:n.type==='keystone'?11:n.type==='major'?10:n.type==='root'?24:8;
  const g=svg('g',{transform:'translate('+n.x+' '+n.y+')',tabindex:0,role:'button','aria-label':n.name+', '+(has?'allocated':available?'available':'locked')+' — '+ascDescription(n),class:'asc-node'},board);nodeEls.set(n.id,g);
  svg('circle',{r:Math.max(17,r+5),fill:'transparent'},g);
  const attrs={fill:has?n.color:'#1e1a29',stroke:has?'#f5e4b9':n.color,'stroke-width':has?2.5:available?2:1.2,opacity:has||available?1:.62};
  if(n.type==='active'||n.type==='root')svg('path',{d:'M0 '+(-r)+' L'+r+' 0 L0 '+r+' L'+(-r)+' 0 Z',...attrs},g);
  else svg('circle',{r,...attrs},g);
  const tooltip=svg('title',{},g);tooltip.textContent=n.name+' · '+ascDescription(n);
  const choose=()=>{ascSelected=n.id;showDetail()};g.addEventListener('click',choose);g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose()}});
 }
 detail=ascMake('div',null,shell,'asc-detail');
 function showDetail(){
  for(const [k,g] of nodeEls)g.classList.toggle('selected',k===ascSelected);
  const n=ascendant.nodes.get(ascSelected)||ascendant.nodes.get('root'),has=owned.has(n.id),available=ascendant.canAdd(a.nodes,n.id,budget);
  detail.replaceChildren();const h=ascMake('div',null,detail,'asc-detail-head');const title=ascMake('span',null,h,'asc-detail-title');if(n.ability)title.append(ascAbilityArt(n.ability,'asc-detail-art'));ascMake('strong',n.name,title).style.color=n.color;ascMake('small',n.domainName||'Shared origin',h);
  ascMake('p',ascDescription(n),detail);
  if(n.type==='active')ascMake('small','Costs 7 skill points. Requires 10 other allocated nodes in '+n.domainName+' and a connected path. Cooldown '+ascendant.abilities[n.ability][2]+' combat seconds.',detail);
  if(n.id!=='root'){
   let b=ascMake('div',null,detail,'asc-tools');
   if(has){
    const next=a.nodes.filter(k=>k!==n.id);
    ascButton(b,'Refund '+ascendant.cost(n.id)+' '+(ascendant.cost(n.id)===1?'point':'points'),()=>{if(ascSave(p,{nodes:next,slots:a.slots}))refresh()},!lobbyVisible||!ascendant.valid(next,budget));
    if(n.ability){const equipped=a.slots.includes(n.ability);ascButton(b,equipped?'Unequip ability':'Equip ability',()=>{const slots=equipped?a.slots.filter(k=>k!==n.ability):[...a.slots,n.ability];if(ascSave(p,{nodes:a.nodes,slots}))refresh()},!lobbyVisible||!equipped&&a.slots.length>=2)}
    if(!ascendant.valid(next,budget))ascMake('small','Refund dependent skills first.',detail);
   }else {ascButton(b,'Allocate · '+ascendant.cost(n.id)+' '+(ascendant.cost(n.id)===1?'point':'points'),()=>{if(ascSave(p,{nodes:[...a.nodes,n.id],slots:a.slots}))refresh()},!lobbyVisible||!available);if(!available)ascMake('small',unspent<ascendant.cost(n.id)?'Not enough skill points.':'Connect from an allocated node and meet any prerequisites.',detail)}
  }
  if(!lobbyVisible)ascMake('small','Skills can only be changed from the main menu.',detail);
 }
 function refresh(){ascScrollPos=[scroller.scrollLeft,scroller.scrollTop];profileRender()}
 dimensions();showDetail();requestAnimationFrame(()=>{if(ascScrollPos){[scroller.scrollLeft,scroller.scrollTop]=ascScrollPos;ascScrollPos=null}else center()});
 const equip=ascMake('div',null,shell,'asc-equipped');ascMake('h4','Active abilities · '+a.slots.length+'/2',equip);
 for(let i=0;i<2;i++){const k=a.slots[i],slot=ascMake('div',null,equip,'asc-slot');const title=ascMake('span',null,slot,'asc-detail-title');if(k)title.append(ascAbilityArt(k,'asc-detail-art'));ascMake('strong',k?ascendant.abilities[k][0]:'Empty slot',title);if(k){ascMake('small',ascendant.abilities[k][1],slot);ascButton(slot,'Unequip',()=>{if(ascSave(p,{nodes:a.nodes,slots:a.slots.filter(v=>v!==k)}))refresh()},!lobbyVisible)}}
 const bonus=ascMake('div',null,shell,'asc-summary');ascMake('h4','Allocated bonuses',bonus);
 const list=Object.entries(ascendant.bonuses(a.nodes));if(!list.length)ascMake('small','Allocate a skill to gain a battle bonus.',bonus);
 for(const [k,v] of list)ascMake('span',ascendant.metric[k]+' +'+(Math.round(v*1000)/10)+'%',bonus);
 ascMake('small','Passive nodes cost 1 point. Active abilities cost 7 points each; existing over-budget capstones are refunded automatically.',shell);
 ascMake('small','Available in eligible solo Aetheris and Abyssal battles. Disabled in multiplayer, scheduled descents, fixed challenges and sandbox. Skill-enhanced runs are excluded from global rankings.',shell);
}
const ascPriorGo=profileGo,ascPriorRender=profileRender,ascPriorInit=initPlayerProfile,ascPriorHero=profileHero;
profileGo=function(tab){if(tab==='ascendant')profileView='local';return ascPriorGo(tab)};
profileRender=function(){if(profileTab!=='ascendant')return ascPriorRender();const root=$('playerProfileBody');root.replaceChildren();profileView='local';$('playerProfileSource').value='local';$('playerProfileSource').disabled=true;for(const b of $('playerProfileDialog').querySelectorAll('[data-profile-tab]'))b.setAttribute('aria-pressed',String(b.dataset.profileTab==='ascendant'));$('playerProfileStatus').textContent='Classless account progression · one point per level';ascRender(root)};
profileHero=function(root,p){ascPriorHero(root,p);if(playerLevel(p)===60){const identity=root.querySelector('.profile-identity');if(identity){identity.lastElementChild.textContent=playerXP(p).toLocaleString()+' EXP · MAX LEVEL';identity.querySelector('.profile-progress span').style.width='100%';identity.querySelector('.profile-progress').setAttribute('aria-valuenow','100')}}};
initPlayerProfile=function(){ascPriorInit();const tabs=$('playerProfileDialog').querySelector('.profile-tabs');const b=ascMake('button',null,tabs);b.type='button';b.dataset.profileTab='ascendant';ascMake('span','◇',b,'profile-tab-icon').setAttribute('aria-hidden','true');ascMake('span','Skills',b);b.onclick=()=>profileGo('ascendant');tabs.insertBefore(b,tabs.querySelector('[data-profile-tab="mastery"]'));};
// Snapshot the build at battle start. Changes in another browser tab cannot change a running battle.
let ascBattle={nodes:[],slots:[],clock:0,cooldowns:{},until:{},charges:0,bonus:{}},ascHUDClock=-1;
function ascMode(){return !lobbyVisible&&!mpSession()&&!challengeActive()&&!abyssScheduled()&&!advanced.unlimitedGold&&['campaign','endless','hardcore','freeplay','challenge','abyss'].includes(gameMode)}
function ascBattleLoad(raw){
 const a=ascendant.clean(raw,60),filterTimes=o=>Object.fromEntries(a.slots.map(k=>[k,Math.max(0,Math.min(1e9,Number(o?.[k])||0))]));
 ascBattle={...a,bonus:ascendant.bonuses(a.nodes),clock:Math.max(0,Math.min(1e9,Number(raw?.clock)||0)),cooldowns:filterTimes(raw?.cooldowns),until:filterTimes(raw?.until),charges:a.slots.includes('rapid')?Math.max(0,Math.min(3,Math.floor(Number(raw?.charges)||0))):0};ascHUDClock=-1;
}
function ascValue(k,max=.6){return Math.min(max,ascBattle.bonus[k]||0)}
function ascBuff(k){return active&&(ascBattle.until[k]||0)>ascBattle.clock}
function ascCooldown(k){return Math.max(0,Math.ceil((ascBattle.cooldowns[k]||0)-ascBattle.clock))}
const ascPriorReset=reset;
reset=function(){ascBattleLoad(ascMode()?ascProfile().ascendant:{});const r=ascPriorReset();ascHUD();return r};
const ascPriorStartingGold=startingGold;
startingGold=function(){return Math.round(ascPriorStartingGold()*(1+ascValue('start',.25)))};
const ascPriorStats=stats;
stats=function(t){
 const d=ascPriorStats(t);if(!ascBattle.nodes.length)return d;
 const range=!d.fixedRange?1+ascValue('range',.35):1,haste=1+ascValue('speed',.4)+(ascBuff('overdrive')?.35:0),control=1+ascValue('control',.35);
 if(d.range)d.range*=range;if(d.rangeTiles)d.rangeTiles*=range;
 if(d.rate&&d.damage){d.rate/=haste;if(d.attackInterval)d.attackInterval/=haste;if(d.attackSpeed)d.attackSpeed*=haste}
 if(d.slow)d.slow=[Math.min(.85,d.slow[0]*control),d.slow[1]*control];
 if(d.auraSlow)d.auraSlow=Math.min(.85,d.auraSlow*control);
 if(d.stun)d.stun*=control;if(d.rootTime)d.rootTime*=control;if(d.groundTime)d.groundTime*=control;
 if(d.income)d.income*=1+ascValue('income',.4);
 return d
};
const ascPriorDamage=damage;
damage=function(e,amount,element,pierce=0,source=damageSource,category=null,meta=null){
 if(source&&ascBattle.nodes.length){
  const physical=element==='physical',controlled=e.stun>0||e.rootUntil>fxTime||e.groundedUntil>fxTime||e.auraSlow>0||e.slow?.value>0||e.prisonSlow?.value>0||e.bindingSlow?.value>0;
  let mult=1+ascValue('damage',.35)+ascValue(physical?'physical':'magic',.4)+(category==='dot'?ascValue('dot',.4):0)+(e.boss?ascValue('boss',.35):0)+(controlled?ascValue('afflicted',.35):0);
  if(physical&&ascBuff('warcry'))mult+=.30;if(!physical&&ascBuff('overload'))mult+=.35;if(category==='dot'&&ascBuff('surge'))mult+=.40;if(ascBuff('execution')&&e.hp<e.max*.35)mult+=.40;if(ascBuff('awakening'))mult+=.25;
  amount*=mult;
 }
 return ascPriorDamage(e,amount,element,pierce,source,category,meta)
};
const ascPriorEnemy=updateEnemy;
updateEnemy=function(e,dt){if(!ascBuff('prison'))return ascPriorEnemy(e,dt);const v=e.velocity;e.velocity=v*(e.boss?.7:.4);try{return ascPriorEnemy(e,dt)}finally{e.velocity=v}};
const ascPriorBounty=runeBountyMultiplier;
runeBountyMultiplier=function(e){return ascPriorBounty(e)*(1+ascValue('bounty',.4)+(ascBuff('golden')?.5:0))};
const ascPriorBuildCost=buildCost,ascPriorUpgradeCost=upgradeCost;
function ascPrice(n,k){return n>0&&Number.isFinite(n)?Math.max(1,Math.ceil(n*(1-ascValue(k,.25))*(ascBattle.charges>0?.75:1))):n}
buildCost=function(k){return ascPrice(ascPriorBuildCost(k),'build')};
upgradeCost=function(t){return ascPrice(ascPriorUpgradeCost(t),'upgrade')};
function ascConsume(original,args){const before=gold,result=original(...args);if(result&&gold<before&&ascBattle.charges>0){ascBattle.charges--;hud()}return result}
const ascPriorBuild=buildCore,ascPriorConvert=convertWallCore,ascPriorUpgrade=upgradeCore;
buildCore=function(...args){return ascConsume(ascPriorBuild,args)};
convertWallCore=function(...args){return ascConsume(ascPriorConvert,args)};
upgradeCore=function(...args){return ascConsume(ascPriorUpgrade,args)};
function ascCanCast(k){
 return ascBattle.slots.includes(k)&&ascMode()&&!over&&!battlePaused&&!pendingBlessing&&!ascCooldown(k)&&(active||k==='rapid')&&(k!=='barrier'||lives<battleRecord.initialLives)&&(k!=='storm'||enemies.some(e=>e.hp>0))&&(k!=='rapid'||ascBattle.charges===0);
}
function ascCast(k){
 if(!ascCanCast(k))return false;
 const ability=ascendant.abilities[k];ascBattle.cooldowns[k]=ascBattle.clock+ability[2];if(ability[3])ascBattle.until[k]=ascBattle.clock+ability[3];
 if(k==='storm'){for(const e of enemies)if(e.hp>0)damage(e,e.max*(e.boss?.02:.08),'fire',0,null,null,null)}
 if(k==='barrier')lives=Math.min(battleRecord.initialLives,lives+2);
 if(k==='rapid')ascBattle.charges=3;
 if(k==='tribute'){const gain=Math.min(300,80+wave*3);gold+=gain;if(battleRecord)battleRecord.income+=gain;economyJournalEntry('passive',wave,gain)}
 say(ability[0]+' activated.');hud();ascHUD();return true;
}
// Compact active-skill strip. Sweep starts fully shaded at twelve o'clock and clears clockwise.
let ascAbilityTip=null,ascTipButton=null;
function ascCooldownSweep(k){
 const duration=ascendant.abilities[k][2],remaining=Math.max(0,(ascBattle.cooldowns[k]||0)-ascBattle.clock);
 return Math.max(0,Math.min(360,360*(1-remaining/duration)));
}
function ascAbilityStatus(k){
 const cd=ascCooldown(k),running=ascBuff(k);
 if(k==='rapid'&&ascBattle.charges)return ascBattle.charges+' discounted purchases remaining'+(cd?' · '+cd+'s cooldown':'');
 if(running)return Math.ceil(ascBattle.until[k]-ascBattle.clock)+'s active · '+cd+'s cooldown';
 return cd?cd+'s cooldown':ascCanCast(k)?'Ready to activate':'Available when battle conditions are met';
}
function ascHideTip(){if(ascAbilityTip)ascAbilityTip.hidden=true;ascTipButton=null}
function ascShowTip(button){
 if(!button?.isConnected)return;
 if(!ascAbilityTip){
  const t=document.createElement('div');t.id='ascAbilityTooltip';t.className='asc-ability-tooltip';t.setAttribute('role','tooltip');t.hidden=true;
  for(const tag of ['strong','span','small'])t.append(document.createElement(tag));document.body.append(t);ascAbilityTip=t;
  document.addEventListener('pointerdown',e=>{if(ascTipButton&&!e.target.closest?.('.asc-skill-button'))ascHideTip()});
  window.addEventListener('resize',ascHideTip);window.addEventListener('scroll',ascHideTip,true);
 }
 ascTipButton=button;const k=button.dataset.skill,[name,desc]=ascendant.abilities[k];const t=ascAbilityTip;
 t.children[0].textContent=name;t.children[1].textContent=desc;t.children[2].textContent=ascAbilityStatus(k);t.hidden=false;
 const r=button.getBoundingClientRect(),w=t.offsetWidth,h=t.offsetHeight;
 t.style.left=Math.max(8,Math.min(window.innerWidth-w-8,r.left+(r.width-w)/2))+'px';
 t.style.top=Math.max(8,r.top>=h+12?r.top-h-7:Math.min(window.innerHeight-h-8,r.bottom+7))+'px';
}
// Lightweight fallback emblems remain available if the illustrated skill atlas is not loaded.
const ascAbilityIcons={
 warcry:['#e4ab79','<path d="M3 10v4h4l11 5V5L7 10H3zm4 4 2 6h3l-2-5m10-5 2-2m-2 6 2 2"/>'],
 execution:['#e4ab79','<path d="m5 19 3-3m-4-3 7 7M8 16 18 3l3 0 0 3L8 16m-3 3-2 2"/>'],
 storm:['#ed9b74','<path d="M5 15a4 4 0 0 1 1-8 6 6 0 0 1 11-1 4.5 4.5 0 0 1 2 9m-7-3-4 5h4l-2 5 7-8h-5z"/>'],
 overload:['#ed9b74','<path d="M12 3c1 5 5 5 5 10 0 1 2-1 2-3 3 5 1 11-7 11S2 15 5 9c0 3 2 5 3 3 1-3 0-5 4-9z"/><path d="M12 15c-4 4-1 6 0 6s4-2 0-6z"/>'],
 surge:['#c0a1f5','<path d="M12 2 14 9 21 12 14 14 12 22 10 14 3 12 10 9zM4 3l2 3m14-3-2 3M4 21l2-3m14 3-2-3"/>'],
 awakening:['#c0a1f5','<path d="m12 2 8 10-8 10L4 12zM12 7v10m-4-8 4 3 4-3m-8 6 4-3 4 3"/>'],
 barrier:['#91c0fa','<path d="m12 3 8 3v6c0 4-3 7-8 10-5-3-8-6-8-10V6zM12 8v9m-4-5h8"/>'],
 prison:['#91c0fa','<path d="M6 3h12M6 21h12M8 3v4l4 5-4 5v4m8-18v4l-4 5 4 5v4M9 18h6"/>'],
 overdrive:['#8bddc8','<path d="m9 3-.6 2.5-2 .9-2.3-1.2-2 3.5 2 1.4v3.8l-2 1.4 2 3.5 2.3-1.2 2 .9L9 21h6l.6-2.5 2-.9 2.3 1.2 2-3.5-2-1.4v-3.8l2-1.4-2-3.5-2.3 1.2-2-.9L15 3z"/><circle cx="12" cy="12" r="3"/>'],
 rapid:['#8bddc8','<path d="m3 21 9-10m-4-4 5-5 8 7-3 3-3-3-3 3-4-4zM3 6h3M2 10h3"/>'],
 golden:['#ecd089','<circle cx="12" cy="12" r="6"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2M14 8h-3a2 2 0 0 0 0 4h2a2 2 0 0 1 0 4h-3m2-9v10"/>'],
 tribute:['#ecd089','<path d="m3 7 4 4 5-7 5 7 4-4-2 11H5zM5 21h14"/>']
};
function ascAbilityIcon(k){
 const spec=ascAbilityIcons[k],svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('class','asc-skill-icon');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');svg.setAttribute('fill','none');svg.setAttribute('stroke',spec?.[0]||'currentColor');svg.setAttribute('stroke-width','1.8');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');svg.innerHTML=spec?.[1]||'<circle cx="12" cy="12" r="8"/>';return svg;
}
// Sprite order corresponds to the illustrated 4 × 3 blessing-card-style atlas.
const ascArtOrder=['warcry','execution','storm','overload','surge','awakening','barrier','prison','overdrive','rapid','golden','tribute'];
function ascAbilityArt(k,cls=''){
 const art=document.createElement('span');art.className='asc-skill-art'+(cls?' '+cls:'');art.setAttribute('aria-hidden','true');
 const i=ascArtOrder.indexOf(k);
 if(i>=0){art.dataset.art='true';art.style.setProperty('--asc-art-x',((i%4)*100/3)+'%');art.style.setProperty('--asc-art-y',(Math.floor(i/4)*50)+'%')}
 art.append(ascAbilityIcon(k));return art;
}
function ascMakeBattleButton(k){
 const btn=document.createElement('button'),name=document.createElement('span'),timer=document.createElement('span');
 btn.type='button';btn.className='asc-skill-button';btn.dataset.skill=k;name.className='asc-skill-name';name.textContent=ascendant.abilities[k][0];timer.className='asc-skill-timer';timer.hidden=true;timer.setAttribute('aria-hidden','true');btn.append(ascAbilityArt(k),name,timer);
 let hold=0,held=false,startX=0,startY=0;
 const clearHold=()=>{if(hold)clearTimeout(hold);hold=0};
 btn.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')ascShowTip(btn)});
 btn.addEventListener('pointerleave',e=>{clearHold();if(e.pointerType!=='touch'&&ascTipButton===btn)ascHideTip()});
 btn.addEventListener('focus',()=>{if(btn.matches(':focus-visible'))ascShowTip(btn)});
 btn.addEventListener('blur',()=>{if(ascTipButton===btn)ascHideTip()});
 btn.addEventListener('keydown',e=>{if(e.key==='Escape')ascHideTip()});
 btn.addEventListener('pointerdown',e=>{held=false;clearHold();if(e.pointerType==='touch'){startX=e.clientX;startY=e.clientY;hold=setTimeout(()=>{held=true;ascShowTip(btn)},450)}});
 btn.addEventListener('pointermove',e=>{if(hold&&Math.hypot(e.clientX-startX,e.clientY-startY)>10)clearHold()});
 btn.addEventListener('pointerup',clearHold);btn.addEventListener('pointercancel',clearHold);
 btn.addEventListener('contextmenu',e=>{if(held||hold){e.preventDefault();clearHold();held=true;ascShowTip(btn)}});
 btn.onclick=e=>{if(held){e.preventDefault();held=false;return}if(ascCanCast(k)){ascHideTip();ascCast(k)}};
 return btn;
}
function ascHUD(){
 let row=$('ascBattleAbilities');const anchor=$('battleActions');if(!anchor)return;
 if(!row){row=document.createElement('div');row.id='ascBattleAbilities';row.className='asc-battle-abilities';row.setAttribute('role','group');row.setAttribute('aria-label','Equipped active abilities')}
 // Keep the strip inside wave controls so it travels with the responsive battle dock.
 if(row.parentNode!==anchor)anchor.append(row);
 row.hidden=!ascBattle.slots.length||!ascMode()||over===true;
 if(row.hidden){ascHideTip();return}
 const signature=ascBattle.slots.join('|');
 if(row.dataset.slots!==signature){ascHideTip();row.replaceChildren(...ascBattle.slots.map(ascMakeBattleButton));row.dataset.slots=signature}
 for(const b of row.querySelectorAll('button')){
  const k=b.dataset.skill,cd=ascCooldown(k),running=ascBuff(k),ready=ascCanCast(k),timer=b.querySelector('.asc-skill-timer');
  b.dataset.cooling=String(cd>0);b.dataset.running=String(running||k==='rapid'&&ascBattle.charges>0);b.dataset.ready=String(ready);
  b.setAttribute('aria-disabled',String(!ready));b.setAttribute('aria-label',ascendant.abilities[k][0]+': '+ascendant.abilities[k][1]+' '+ascAbilityStatus(k));
  b.style.setProperty('--asc-sweep',ascCooldownSweep(k).toFixed(2)+'deg');
  const value=cd?cd+'s':k==='rapid'&&ascBattle.charges?'×'+ascBattle.charges:'';if(timer.textContent!==value)timer.textContent=value;timer.hidden=!value;
  if(ascTipButton===b&&ascAbilityTip&&!ascAbilityTip.hidden)ascAbilityTip.children[2].textContent=ascAbilityStatus(k);
 }
}
const ascPriorUpdate=update,ascPriorHUD=hud;
update=function(dt){if(active&&ascBattle.nodes.length)ascBattle.clock+=dt;const r=ascPriorUpdate(dt);if(ascBattle.slots.length&&Math.floor(ascBattle.clock*4)!==ascHUDClock){ascHUDClock=Math.floor(ascBattle.clock*4);ascHUD()}return r};
hud=function(){const r=ascPriorHUD();ascHUD();return r};
const ascPriorSave=runSaveSnapshot,ascPriorRestore=runRestore;
runSaveSnapshot=function(){return {...ascPriorSave(),ascendant:{nodes:[...ascBattle.nodes],slots:[...ascBattle.slots],clock:ascBattle.clock,cooldowns:{...ascBattle.cooldowns},until:{...ascBattle.until},charges:ascBattle.charges}}};
runRestore=function(){const r=ascPriorRestore();if(r){const saved=savedRuns()[mapParams.get('resume')];ascBattleLoad(ascMode()?saved?.ascendant:{});recalcSupport();hud();preview()}return r};
const ascPriorRank=accountRankEligible;
accountRankEligible=function(group){return !ascBattle.nodes.length&&ascPriorRank(group)};

const ascPriorMeaningful=accountProgressMeaningful;
accountProgressMeaningful=function(b){return !!b?.progress?.ascendant?.nodes?.length||ascPriorMeaningful(b)};
