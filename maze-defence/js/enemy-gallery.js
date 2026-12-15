// The preview scene is lazily created and never advances campaign state.
const bestiary={kind:'skeleton-base',mode:'move',yaw:Math.PI/3,zoom:1,elapsed:0,last:0,drag:null,error:false};
const enemyTypes={infantry:'Undead · Warrior',runner:'Undead · Beast',swarm:'Creature · Swarm',armored:'Human · Heavy armor',fire:'Elemental · Fire',frost:'Golem · Frost',venom:'Creature · Poison',storm:'Elemental · Storm',troll:'Creature · Regeneration',boss:'Human · Boss'};
function bestiaryStats(){
 const k=bestiary.kind,d=species[k],w=Number($('enemyWave').value)||1;
 $('enemyName').textContent=d.name;$('enemyClass').textContent=d.family?(d.boss?'Boss · ':d.flying?'Flying · ':'')+d.family[0].toUpperCase()+d.family.slice(1):enemyTypes[k]||(d.boss?'Boss':'Special unit');$('enemyDescription').textContent=d.desc;$('enemyWaveValue').textContent=w;
 const data=[['HP',Math.round(enemyHealth(k,w))],['Body height vs Skeleton',Math.round(d.hitbox.height/species['skeleton-base'].hitbox.height*100)+'%'],['Speed',fmt(enemySpeed(k,w))+' tiles/s'],['Armor',pct(d.armor)],['Magic resistance',pct(d.magicResistance)],['Gold reward',d.reward+'G'],['Lives lost',d.leak||1]];
 $('enemyStats').innerHTML=data.map(([name,v])=>`<div class="bestiary-stat"><small>${name}</small><strong>${v}</strong></div>`).join('');
 const traits=Object.entries(d.elementResistance||{}).map(([name,v])=>name[0].toUpperCase()+name.slice(1)+' resist '+pct(v));for(const [name,v] of Object.entries(d.elementWeakness||{}))traits.push(name[0].toUpperCase()+name.slice(1)+' weakness +'+pct(v));
 if(d.siegeOnly)traits.push('Siege battlefield exclusive','Structure damage '+d.damage+' per '+d.interval+'s');if(d.flying)traits.push('Flying · bypasses maze','Immune to ground traps while airborne');if(d.slowRes)traits.push('Slow resistance '+pct(d.slowRes));if(d.stunRes)traits.push('Stun resistance '+pct(d.stunRes));if(d.regen)traits.push('Regeneration '+fmt(d.regen*100)+'%/s');
 traits.push('Hitbox radius '+fmt(d.hitbox.radius/S)+' tiles','Hitbox height '+fmt(d.hitbox.height/S)+' tiles');
 $('enemyTraits').innerHTML=traits.map(s=>`<span class="chip">${s}</span>`).join('');
 for(const b of $('enemyRoster').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.kind===k));
}
function bestiaryMode(mode){bestiary.mode=mode;bestiary.elapsed=0;for(const b of $('enemyAnimModes').querySelectorAll('[data-enemy-animation]'))b.setAttribute('aria-pressed',String(b.dataset.enemyAnimation===mode))}
function bestiaryResetView(){bestiary.yaw=Math.PI/3;bestiary.zoom=1}
function bestiaryZoom(f){bestiary.zoom=Math.max(.7,Math.min(2.4,bestiary.zoom*f))}
function initEnemyGallery(){
 const roster=$('enemyRoster');roster.replaceChildren();roster.style.cssText='display:grid;grid-template-columns:1fr;gap:8px;overflow:visible;max-height:none;width:100%';
 const families=['skeleton','knight','orc','golem','elemental','treant','hound','scorpion','beetle','bat','harpy','gargoyle'];
 const family=document.createElement('select'),variant=document.createElement('select');
 for(const select of [family,variant]){select.style.cssText='width:100%;padding:12px;background:#192c24;color:#eee;border:1px solid #92764c;border-radius:8px;font:inherit';roster.appendChild(select)}
 family.setAttribute('aria-label','Monster family');variant.setAttribute('aria-label','Monster variant');
 for(const f of [...families,'bosses','siege'])family.add(new Option(f==='bosses'?'Bosses':f==='siege'?'Siege units':f[0].toUpperCase()+f.slice(1),f));
 function choose(){bestiary.kind=variant.value;bestiary.elapsed=0;bestiary.error=false;bestiaryStats()}
 function populate(){variant.replaceChildren();const entries=family.value==='bosses'?Object.entries(foundryEnemyStats).filter(([k,d])=>d.boss):family.value==='siege'?Object.entries(species).filter(([k,d])=>d.siegeOnly):Object.entries(foundryEnemyStats).filter(([k,d])=>d.family===family.value&&!d.boss);for(const [k,d] of entries)variant.add(new Option(d.variant==='base'?d.name+' (Base)':d.name,k));if(variant.options.length)choose()}
 family.onchange=populate;variant.onchange=choose;populate();
 $('enemyAnimModes').hidden=true;$('enemyAnimModes').style.display='none';

 $('enemyGalleryOpen').onclick=()=>{bestiary.elapsed=0;bestiary.error=false;bestiaryStats();bestiaryMode('move');$('enemyGallery').showModal()};
 $('enemyGalleryClose').onclick=()=>$('enemyGallery').close();
 $('enemyWave').oninput=bestiaryStats;
 for(const b of $('enemyAnimModes').querySelectorAll('[data-enemy-animation]'))b.onclick=()=>bestiaryMode(b.dataset.enemyAnimation);
 $('enemyReplay').onclick=()=>{bestiary.elapsed=0};$('enemyViewReset').onclick=bestiaryResetView;
 $('enemyRotateLeft').onclick=()=>{bestiary.yaw-=Math.PI/6;$('enemySpin').checked=false};$('enemyRotateRight').onclick=()=>{bestiary.yaw+=Math.PI/6;$('enemySpin').checked=false};
 $('enemyZoomIn').onclick=()=>bestiaryZoom(1.2);$('enemyZoomOut').onclick=()=>bestiaryZoom(1/1.2);
 const c=$('enemyPreview'),stop=e=>{if(bestiary.drag?.id===e.pointerId)bestiary.drag=null};
 c.addEventListener('pointerdown',e=>{bestiary.drag={id:e.pointerId,x:e.clientX};$('enemySpin').checked=false;try{c.setPointerCapture(e.pointerId)}catch(_){}});
 c.addEventListener('pointermove',e=>{const d=bestiary.drag;if(d?.id!==e.pointerId)return;bestiary.yaw+=(e.clientX-d.x)*.013;d.x=e.clientX});
 for(const type of ['pointerup','pointercancel','lostpointercapture'])c.addEventListener(type,stop);
 c.addEventListener('wheel',e=>{e.preventDefault();bestiaryZoom(Math.exp(-e.deltaY*.001))},{passive:false});
 $('enemyGallery').addEventListener('close',()=>{bestiary.drag=null});
 bestiaryStats();bestiaryMode('move');
}
function renderEnemyGallery(dt){
 const status=$('enemyPreviewStatus');if(bestiary.error)return;
 if(!web3D?.createEnemyStudio){status.hidden=false;status.textContent='3D preview requires WebGL. Enemy stats are still available.';return}
 bestiary.elapsed+=dt;if($('enemySpin').checked)bestiary.yaw+=dt*.48;
 try{web3D.createEnemyStudio($('enemyPreview')).render(bestiary.kind,bestiary.mode,bestiary.elapsed,bestiary.yaw,bestiary.zoom);status.hidden=true}
 catch(err){console.warn('Enemy gallery preview unavailable',err);bestiary.error=true;status.hidden=false;status.textContent='3D preview unavailable. Enemy stats remain available.'}
}
