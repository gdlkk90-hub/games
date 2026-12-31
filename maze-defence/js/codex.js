// The beginner Codex uses existing registries and the existing guide dialog.
// It is a reference, not a gameplay mode; opening it does not change the battle.
(function initAetherisCodex(){
 const dialog=$('beginnerGuide'),close=$('beginnerGuideClose');
 if(!dialog||!close)return;
 const node=(tag,content,parent,cls)=>{const el=document.createElement(tag);if(content!=null)el.textContent=content;if(cls)el.className=cls;if(parent)parent.append(el);return el};
 const title=$('beginnerGuideTitle');
 title.textContent='Aetheris Codex';
 title.nextElementSibling.textContent='Your beginner’s guide to maze defence.';
 dialog.querySelector('.beginner-guide-list')?.remove();
 const nav=node('nav',null,dialog,'codex-tabs');nav.setAttribute('aria-label','Codex sections');
 const sections=[['learn','How to play'],['towers','Towers'],['enemies','Bestiary'],['mechanics','Mechanics']];
 const search=node('input',null,dialog,'codex-search');search.type='search';search.placeholder='Search…';search.setAttribute('aria-label','Search Codex');
 const body=node('div',null,dialog,'codex-body');body.id='codexBody';body.setAttribute('tabindex','0');body.setAttribute('aria-label','Codex content');
 const tabs=new Map();let selected='learn';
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
  if(selected==='learn')learn();else if(selected==='towers')towers(q);else if(selected==='enemies')enemies(q);else mechanics();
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
 function open(section='learn'){select(typeof section==='string'&&tabs.has(section)?section:'learn');if(!dialog.open)dialog.showModal()}
 close.onclick=()=>dialog.close();
 for(const id of ['codexMenuOpen','codexBattleOpen','quickGuide','beginnerHelp']){
  const b=$(id);if(!b)continue;b.textContent=id==='codexBattleOpen'?'? Codex':id==='quickGuide'?'? Codex':'Codex';b.setAttribute('aria-haspopup','dialog');b.onclick=open;
 }
 // Dedicated reference buttons preserve their more descriptive labels.
 for(const button of document.querySelectorAll('[data-codex-open]')){
  button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-controls','beginnerGuide');button.addEventListener('click',()=>open(button.dataset.codexSection||'learn'));
 }
 select('learn');
})();
