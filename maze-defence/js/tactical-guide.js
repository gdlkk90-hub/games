function guideNode(tag,label,parent,cls){const e=document.createElement(tag);if(label!=null)e.textContent=label;if(cls)e.className=cls;if(parent)parent.append(e);return e}
function guideRecap(){return typeof battleRecord==='undefined'?null:mpGuest()?battleRecord?.tacticalRemote:tacticalRecap(battleRecord?.tactical)}
function counterRecommendations(counts,roster=species){
 const rows=Object.entries(counts||{}).filter(([k,v])=>roster[k]&&v>0),total=rows.reduce((n,[k,v])=>n+v*Math.max(1,roster[k].baseHP||1),0);
 if(!total)return [];
 const weighted=fn=>rows.reduce((n,[k,v])=>n+v*Math.max(1,roster[k].baseHP||1)*fn(roster[k]),0)/total;
 const air=weighted(d=>d.flying?1:0),armor=weighted(d=>d.armor||0),magic=weighted(d=>d.magicResistance||0),boss=weighted(d=>d.boss?1:0),fast=weighted(d=>d.movementSpeed>=1?1:0),control=weighted(d=>Math.max(d.slowRes||0,d.stunRes||0)),element=weighted(d=>d.elementResistance?.fire||0),regen=weighted(d=>d.regen>0?1:0),out=[];
 const add=(title,reason,types)=>out.push({title,reason,types});
 if(air>.03)add('Air coverage','Flying enemies bypass the maze. Skyward, Arrow, Shock and Sun can target air; Binding can ground eligible flyers.',['antiair','arrow','shock','flame','shackle']);
 if(armor>=.22||armor-magic>.10)add('Armoured enemies','Use magic damage or armour penetration instead of relying on unpierced physical shots.',['flame','shock','water','poison']);
 if(magic>=.22||magic-armor>.10)add('Magic-resistant enemies','Physical damage and armour penetration diversify your defence.',['arrow','cannon','blade']);
 if(boss>.06)add('Boss durability','Focus long-range sustained damage and single-target burst. Keep the route long; bosses resist hard control.',['flame','arrow','cannon']);
 if(fast>.22)add('Fast enemies','Cover a longer lane with overlapping damage and slows.',['ice','water','nature','shock']);
 if(control>.30)add('Control resistance','Do not depend exclusively on stuns or slows; mix in direct damage.',['arrow','cannon','flame']);
 if(element>.18)add('Fire resistance','Diversify away from fire damage with water, physical or shock damage.',['water','cannon','shock']);
 if(regen>.15)add('Regenerating enemies','Use sustained damage concentrated in a kill zone rather than sparse attacks.',['flame','cannon','poison']);
 if(!air&&rows.reduce((n,[,v])=>n+v,0)>=15)add('Crowd coverage','Splash and area attacks can hit multiple ground targets when they cluster.',['cannon','flamejet','water']);
 if(!out.length)add('Mixed defence','Combine direct damage and control, then extend the route to increase firing time.',['arrow','ice','cannon']);
 return out;
}
function guideBuildButton(parent,k){if(!defs[k]||!canBuildKind(k))return;const b=guideNode('button',defs[k].name,parent,'action');b.type='button';b.disabled=over||pendingBlessing||!liveConstructionAllowed()||!mpCanAct()||vsViewingOpponent();b.onclick=()=>{const d=$('tacticalGuideDialog');if(d?.open)d.close();clearFieldSelection();chooseBuild(k)}}
function renderCounterHints(root,counts,actions=true){for(const c of counterRecommendations(counts)){const section=guideNode('section',null,root,'branch-option');guideNode('b',c.title,section);guideNode('p',c.reason,section,'detail');if(actions){const buttons=guideNode('div',null,section,'qol-actions');for(const k of c.types)guideBuildButton(buttons,k)}}}
function renderDeathRecap(host,recap,failed=false){
 if(!host)return;let section=host.parentElement?.querySelector('#deathRecap');if(!section||host.id!=='resultStats'){section=document.createElement('section');section.className='econ-table';if(host.id==='resultStats'){section.id='deathRecap';host.after(section)}else host.append(section)}section.replaceChildren();
 guideNode('h3',failed?'Defence failure recap':'Leak analysis',section);
 const rows=Object.entries(recap?.leaks||{}).sort((a,b)=>b[1].lives-a[1].lives||b[1].count-a[1].count);if(!rows.length){guideNode('p',recap?'No leaks recorded.':'No leak telemetry available for this battle.',section);return}
 guideNode('p',rows.reduce((n,[,v])=>n+v.count,0)+' enemies reached the keep · '+(recap.livesLost||0)+' lives lost (actual, not nominal).',section);
 const table=guideNode('table',null,section),head=table.createTHead().insertRow();for(const h of ['Enemy','Leaks','Lives lost','HP left'])guideNode('th',h,head);const body=table.createTBody();
 for(const [k,v] of rows.slice(0,12)){const r=body.insertRow();for(const cell of [(species[k]?.name||k)+(v.boss?' · BOSS':v.flying?' · FLYING':''),v.count,v.lives,Math.round(100*v.hp/Math.max(1,v.maxHP))+'%'])r.insertCell().textContent=cell}
 if(recap.lastLeaks?.length){guideNode('h4','Most recent leaks',section);for(const e of recap.lastLeaks.slice(-5).reverse())guideNode('p','Wave '+e.wave+' · Route '+(e.lane+1)+' · '+(species[e.kind]?.name||e.kind)+' · '+Math.round(e.ratio*100)+'% HP left · '+e.lost+' lives',section,'detail')}
 guideNode('h4','Suggested counters',section);renderCounterHints(section,Object.fromEntries(rows.map(([k,v])=>[k,v.count])),false);guideNode('small','These suggestions use enemies that actually leaked. They diagnose likely gaps, not a guaranteed cause of defeat.',section);
}
const tacticalGlossary=[
 ['Armour','Reduces physical damage. Armour penetration bypasses a fraction; corrosion reduces armour.'],
 ['Magic resistance','Reduces magic damage before element resistance. Magic penetration helps bypass both.'],
 ['Element resistance / weakness','Resistance reduces the corresponding element; weakness increases damage from it.'],
 ['Flying / grounded','Airborne enemies bypass the maze. Binding temporarily grounds eligible flyers, with immunity between bindings.'],
 ['Shield','Absorbs damage before health. Some runewords fracture shields.'],
 ['Burn / poison / bleed','Damage over time. Reapplying the same status usually refreshes or replaces it rather than stacking endlessly.'],
 ['Slow / freeze / stun / root','Reduce movement or temporarily stop enemies. Resistances, boss scaling and immunity limit control.'],
 ['Corrosion','Reduces physical armour; helps physical towers attack protected enemies.'],
 ['Soaked','Water status increases water and shock damage; may also enable additional reactions.'],
 ['Rooted / entangled','Nature status immobilizes ground enemies and increases physical/nature damage received.'],
 ['Elemental reactions','Soaked targets take +15% water/shock/poison damage; rooted targets take +15% physical/nature damage; frozen targets take +15% physical damage. Burning foes take extra shock damage.'],
 ['Runeword reactions','Triggered by matching recipe and prior enemy status. Reaction spread and stun have shared cooldowns; some target spreads require neighbours.'],
 ['Boss / elite','Bosses and elites have special traits. Inspect an enemy to see its actual resistances and abilities.'],
 ['Siege','Some enemies damage buildings directly instead of only attacking the keep. Repair damaged structures between waves.'],
 ['Adaptive enemies','B5+ after wave 30. B5–6 counters damage; B7–8 includes control; B9+ evaluates recent cleared waves and broader composition. Projected waves lock on launch.']
];
let tacticalGuideTab='advice';
function guideChecklist(root){const items=[['Build a damage tower',grid.some(t=>t&&defs[t.type]?.damage)],['Extend the maze without blocking an entrance',grid.some(t=>t?.type==='wall')],['Send your first wave',wave>=1],['Clear a wave',!active&&wave>=1&&!over||(battleRecord?.cleared||0)>=1],['Upgrade a tower',grid.some(t=>(t?.tier||0)>1)],['Prepare for flying enemies',grid.some(t=>['antiair','arrow','shock','flame','ice','shackle'].includes(t?.type))]];
 guideNode('h3','Battle checklist',root);for(const [label,done] of items)guideNode('p',(done?'✓ ':'○ ')+label,root,'detail');guideNode('small','Tap Build to place towers, Inspect to change target priority, and Ready Wave to launch. You can turn on Beginner controls from Quickplay.',root)}
function renderTacticalGuide(){
 const root=$('tacticalGuideBody');root.replaceChildren();const tabs=$('tacticalGuideTabs');for(const b of tabs.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.tab===tacticalGuideTab));
 if(tacticalGuideTab==='glossary'){const q=$('tacticalGuideSearch').value.toLowerCase();for(const [k,v] of tacticalGlossary){if(q&&!(k+' '+v).toLowerCase().includes(q))continue;const item=guideNode('details',null,root);guideNode('summary',k,item);guideNode('p',v,item,'detail')}if(typeof abyssReactionKeys!=='undefined'){for(const key of abyssReactionKeys){const desc=abyssWordDescribe(key,.25);if(q&&!desc.toLowerCase().includes(q)&&!key.toLowerCase().includes(q))continue;const p=guideNode('details',null,root);guideNode('summary',key.replace(/^word_/,'').replace(/([A-Z])/g,' $1'),p);guideNode('p',desc+' (illustrative strength; actual value depends on the equipped recipe).',p,'detail')}}
 const words=guideNode('details',null,root);words.open=!!q;guideNode('summary','Runeword effects',words);for(const word of abyssRunewords){if(q&&!(word.name+' '+word.desc+' '+word.seq.join(' ')).toLowerCase().includes(q))continue;const item=guideNode('details',null,words);guideNode('summary',word.name+' · '+word.seq.length+' slots',item);guideNode('p',word.desc,item,'detail');guideNode('small',word.seq.map(code=>{const [f,r]=code.split(':');return (abyssFamilies[f]?.[0]||f)+' '+r}).join(' → '),item)}
 const roster=guideNode('details',null,root);roster.open=!!q;guideNode('summary','Enemy resistances and traits',roster);for(const [id,e] of Object.entries(species)){if(!e.family&&!e.boss)continue;if(q&&!(e.name+' '+e.desc+' '+Object.keys(e.elementResistance||{}).join(' ')).toLowerCase().includes(q))continue;const item=guideNode('details',null,roster);guideNode('summary',e.name+(e.boss?' · BOSS':e.flying?' · FLYING':''),item);guideNode('p',(e.desc||'')+' · '+enemyStatSummary(id,Math.max(1,wave)),item,'detail')}
 return}
 if(tacticalGuideTab==='recap'){renderDeathRecap(root,guideRecap(),over&&lives<=0);return}
 if(tacticalGuideTab==='tutorial'){guideChecklist(root);return}
 const upcoming=waveForecast();if(!upcoming.length){guideNode('p',advanced.fog?'Future enemies are hidden in this mode.':'No upcoming wave to analyze.',root);return}
 for(const w of upcoming){const section=guideNode('details',null,root);section.open=w===upcoming[0];guideNode('summary','Wave '+w.n+(w.boss?' · BOSS':'')+(w.flying?' · FLYING':'')+(w.note?' · Adaptive':''),section);renderCounterHints(section,w.counts)}guideNode('small','Recommendations are composition-based, not guarantees of victory. Consider positioning, budgets and equipped runes.',root);
}
function initTacticalGuide(){
 const button=guideNode('button','Tactics',null,'field-button');button.type='button';$('toolInspect').after(button);
 const d=guideNode('dialog',null,document.body,'economy-dashboard');d.id='tacticalGuideDialog';
 d.innerHTML='<header><h2>Tactical guide</h2><button class="action" type="button">Close</button></header><div class="qol-actions" id="tacticalGuideTabs"><button class="action" data-tab="advice">Wave counters</button><button class="action" data-tab="recap">Leak recap</button><button class="action" data-tab="tutorial">How to play</button><button class="action" data-tab="glossary">Encyclopedia</button></div><input id="tacticalGuideSearch" aria-label="Search encyclopedia" placeholder="Search status or effect" hidden><div id="tacticalGuideBody"></div><button class="action" id="tacticalGuideRefresh">Refresh</button>';
 d.querySelector('header button').onclick=()=>d.close();button.onclick=()=>{tacticalGuideTab=over?'recap':'advice';$('tacticalGuideSearch').hidden=tacticalGuideTab!=='glossary';renderTacticalGuide();d.showModal()};for(const b of $('tacticalGuideTabs').querySelectorAll('button'))b.onclick=()=>{tacticalGuideTab=b.dataset.tab;$('tacticalGuideSearch').hidden=tacticalGuideTab!=='glossary';renderTacticalGuide()};$('tacticalGuideSearch').oninput=renderTacticalGuide;$('tacticalGuideRefresh').onclick=renderTacticalGuide;
}
