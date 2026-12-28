/* Map gallery, rune collection tools and Aeternum lobby presentation.
   Existing native selects and game handlers remain the source of truth. */
(function(){
'use strict';
const by=id=>document.getElementById(id);
const el=(tag,cls,text,parent)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;if(parent)parent.append(n);return n};
const btn=(text,parent,fn,cls='action')=>{const b=el('button',cls,text,parent);b.type='button';b.addEventListener('click',fn);return b};
const names={N:'North',E:'East',S:'South',W:'West',random:'Random'};
const notes={
 frontier:'A single approach. Shape the enemy route with your towers.',
 crossroads:'Two caves and two castles. Keep both routes open.',
 triad:'Three entrances converge on one edge keep.',
 citadel:'Four approaches surround a single central castle.',
 labyrinth:'Ancient walls prevent construction; enchanted tiles empower towers.',
 bastions:'Two keeps divided by a deep river canyon. No crossings.',
 crossing:'Three caves, three permanent stone bridges and one southern keep.',
 convergence:'Six portals, four stairs and a raised central core.',
 desert:'A desert approach to a fortified keep.'
};
const abyssMaps=new Set(['frontier','crossroads','triad','citadel','labyrinth']);
function mapData(id,position='random',corrupt=false){
 const abyss=corrupt&&abyssMaps.has(id),size=abyss?41:authoredMapSize(id),choices=abyss?['N','S']:defenderChoices(id);
 const p=choices.includes(position)?position:(choices[0]||'N');
 // The live Abyssal renderer uses a shared 41×41 ruins layout for these maps.
 const layout=abyss?selectableLayout('frontier',41,'S'):choices.length?selectableLayout(id,size,p):battlefieldLayout(id,size);
 return {id,size,choices,layout,sceneId:abyss?'abyss':id,position:p,abyss,
 name:abyss?'Abyssal Ruins':layout.name,
 entrances:layout.lanes.length,keeps:layout.central?1:new Set(layout.lanes.map(l=>l.exit)).size,
 note:abyss?'Corrupted 41 × 41 ruins layout used by the live descent.':notes[id]||layout.hint||layout.description};
}
function mini(canvas,id,position,corrupt){
 const m=mapData(id,position,corrupt);if(!m.abyss){setupMapPreview(canvas,id,position);return m}
 const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height,s=(w-22)/m.size;c.fillStyle='#16131e';c.fillRect(0,0,w,h);
 for(let i=0;i<m.size*m.size;i++){c.fillStyle=(i+Math.floor(i/m.size))%2?'#51445f':'#4b4059';c.fillRect(11+(i%m.size)*s,11+Math.floor(i/m.size)*s,s+.3,s+.3)}
 for(const l of m.layout.lanes){for(const [i,color] of [[l.entry,'#ef987f'],[l.exit,'#d7c2ff']]){c.fillStyle=color;c.beginPath();c.arc(11+(i%m.size+.5)*s,11+(Math.floor(i/m.size)+.5)*s,4,0,Math.PI*2);c.fill()}}
 return m
}
const cache=new Map();let renderer=null,three=null,renderBusy=false,queued=null,lastRequest=0;
function disposeScene(scene){const geos=new Set(),mats=new Set();scene?.traverse(o=>{if(o.geometry)geos.add(o.geometry);for(const m of (Array.isArray(o.material)?o.material:[o.material]))if(m)mats.add(m)});for(const g of geos)g.dispose();for(const m of mats)m.dispose()}
async function renderMap(m){
 const key=[m.sceneId,m.position,m.size].join(':');if(cache.has(key))return cache.get(key);
 let scene;
 try{
  three=three||await import('three');const T=three;
  if(!window.AetherisTestScene||!window.AetherisBiomeKit)throw Error('Scene assets unavailable');
  if(!renderer){renderer=new T.WebGLRenderer({antialias:true,powerPreference:'low-power',preserveDrawingBuffer:true});renderer.setPixelRatio(1);renderer.setSize(780,460,false);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap}
  const p=AetherisTestScene.profile(m.sceneId,m.size,48,1);
  scene=new T.Scene();scene.background=new T.Color(p.background);renderer.toneMappingExposure=p.exposure;
  const ratio=780/460,h=p.h*1.12,cam=new T.OrthographicCamera(-h*ratio,h*ratio,h,-h,1,p.distance*6+1000);
  const yaw=m.layout.cameraYaw??p.yaw,pitch=p.pitch,distance=p.distance;cam.position.set(Math.sin(yaw)*Math.cos(pitch)*distance,Math.sin(pitch)*distance,Math.cos(yaw)*Math.cos(pitch)*distance);cam.lookAt(0,0,0);
  scene.add(new T.HemisphereLight(p.ambient??0xf1f4e7,p.groundLight??0x485b42,m.abyss?1.48:1.55));
  const scale=m.size*48/80.6,sun=new T.DirectionalLight(p.sunLight??0xfff3df,2.1);sun.position.set(-55*scale,95*scale,40*scale);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-65*scale,right:65*scale,top:65*scale,bottom:-65*scale,near:1,far:220*scale});sun.shadow.normalBias=1.1;sun.shadow.camera.updateProjectionMatrix();scene.add(sun,sun.target);
  const kitModule=m.abyss?await import('../../assets/abyss-environment-kit.js?v=2'):null;
  const built=AetherisTestScene.buildSharedScene(T,{parent:scene,id:m.sceneId,C:m.size,layout:m.layout,depth:1,kitModule,camera:cam,active:()=>true});built.tick?.(1000);renderer.render(scene,cam);
  const url=renderer.domElement.toDataURL('image/webp',.87);if(cache.size>=10)cache.delete(cache.keys().next().value);cache.set(key,url);return url;
 }finally{disposeScene(scene)}
}
function flushRender(){if(renderBusy||!queued)return;const job=queued;queued=null;renderBusy=true;setTimeout(async()=>{try{const url=await renderMap(job.m);if(job.token===lastRequest&&gallery.open){photo.src=url;photo.hidden=false;bigMap.hidden=true;renderStatus.textContent=job.m.abyss?'Live terrain model · B1 appearance':'Live terrain model · representative keep position'}}catch(err){if(job.token===lastRequest){renderStatus.textContent='3D preview unavailable — tactical map shown.';bigMap.hidden=false;photo.hidden=true}console.warn('Battlefield preview:',err.message)}finally{renderBusy=false;flushRender();if(!gallery.open&&!queued&&renderer){renderer.dispose();renderer=null}}},30)}
const gallery=el('dialog','battlefield-gallery',null,document.body);gallery.setAttribute('aria-labelledby','battlefieldGalleryTitle');
const header=el('header','bf-picker-head',null,gallery),title=el('h2',null,'Choose battlefield',header);title.id='battlefieldGalleryTitle';btn('×',header,()=>gallery.close(),'bf-picker-close').setAttribute('aria-label','Close battlefield gallery');
const body=el('div','bf-picker-body',null,gallery),cards=el('div','bf-picker-cards',null,body),detail=el('div','bf-picker-detail',null,body);
const visual=el('div','bf-picker-visual',null,detail),bigMap=el('canvas','bf-picker-map',null,visual);bigMap.width=bigMap.height=260;bigMap.setAttribute('aria-label','Tactical map');const photo=el('img','bf-picker-photo',null,visual);photo.alt='Rendered battlefield';photo.hidden=true;
const renderStatus=el('small','bf-picker-render-status','',detail);const renderButton=btn('Render 3D preview',detail,()=>requestRender(),'action bf-picker-render');
const detailTitle=el('h3',null,'',detail),stats=el('div','bf-picker-stats',null,detail),desc=el('p','bf-picker-desc','',detail);
const legend=el('small','bf-picker-legend','● Enemy entrance   ● Keep / objective',detail);
const positions=el('div','bf-picker-positions',null,detail),footer=el('footer','bf-picker-footer',null,gallery),selected=el('span',null,'',footer);
btn('Cancel',footer,()=>gallery.close());const apply=btn('Select battlefield',footer,()=>{if(!context)return;const c=context;gallery.close();c.apply(choice,position)},'action primary');
let context=null,choice='',position='random',cardEls=[];
function requestRender(){if(!context||!gallery.open)return;const m=mapData(choice,position,context.corrupt);const token=++lastRequest;renderStatus.textContent='Rendering terrain…';queued={m,token};flushRender()}
function update(auto=false){
 ++lastRequest;queued=null;const m=mini(bigMap,choice,position,context.corrupt);photo.hidden=true;bigMap.hidden=false;renderStatus.textContent='Tactical preview · choose 3D to see the terrain';
 detailTitle.textContent=m.name;stats.replaceChildren();for(const [v,k] of [[m.size+' × '+m.size,'Tiles'],[m.entrances,'Entrances'],[m.keeps,'Keeps']]){const a=el('div',null,null,stats);el('b',null,v,a);el('small',null,k,a)}
 desc.textContent=m.note;legend.hidden=false;positions.replaceChildren();if(m.choices.length&&!m.abyss&&context.positionEnabled){el('span',null,'Keep position',positions);const row=el('div',null,null,positions);for(const p of ['random',...m.choices]){const b=btn(names[p],row,()=>{position=p;update(true)});b.setAttribute('aria-pressed',String(p===position))}}
 for(const b of cardEls)b.setAttribute('aria-pressed',String(b.dataset.map===choice));selected.textContent=m.name;const cacheKey=[m.sceneId,m.position,m.size].join(':');if(cache.has(cacheKey)){photo.src=cache.get(cacheKey);photo.hidden=false;bigMap.hidden=true;renderStatus.textContent='Live terrain model'}else if(auto&&!matchMedia('(max-width:800px)').matches)requestRender();
}
function openGallery(c){
 context=c;choice=c.value;position=c.position||'random';if(!c.ids.includes(choice))choice=c.ids[0];cards.replaceChildren();cardEls=[];
 for(const id of c.ids){const b=btn('',cards,()=>{if(choice!==id){choice=id;position='random';update(true)}},'bf-picker-card');b.dataset.map=id;const canvas=el('canvas',null,null,b);canvas.width=canvas.height=124;canvas.setAttribute('aria-hidden','true');const m=mini(canvas,id,'random',c.corrupt);const copy=el('div',null,null,b);el('strong',null,c.labels?.[id]||m.layout.name,copy);el('small',null,m.size+' × '+m.size+' · '+m.entrances+' entrances',copy);cardEls.push(b)}
 apply.textContent=c.room?'Apply battlefield':'Select battlefield';gallery.classList.toggle('bf-picker-corrupt',!!c.corrupt);gallery.classList.toggle('bf-picker-coop',!!c.coop);gallery.showModal();update(true);const activeCard=cardEls.find(b=>b.dataset.map===choice);if(activeCard&&matchMedia('(max-width:800px)').matches){cards.scrollLeft=Math.max(0,cards.scrollLeft+activeCard.getBoundingClientRect().left-cards.getBoundingClientRect().left)}
}
gallery.addEventListener('close',()=>{lastRequest++;queued=null;if(!renderBusy&&renderer){renderer.dispose();renderer=null}});
function addPicker(id,positionId){
 const select=by(id),pos=by(positionId);if(!select||select.dataset.galleryReady)return;select.dataset.galleryReady='1';
 const b=btn('Browse battlefields',null,()=>{
 const options=[...select.options].filter(o=>!o.disabled&&!o.hidden&&o.value!=='siege'&&Object.hasOwn(mapFactories,o.value));if(!options.length)return;
 const corrupt=id==='abyssMap'||id==='ascensionMap';const coop=!!select.closest('#aeternumHub');
 openGallery({ids:options.map(o=>o.value),labels:Object.fromEntries(options.map(o=>[o.value,o.textContent])),value:select.value,position:pos?.value,positionEnabled:!corrupt&&!!pos,corrupt,coop,apply(map,p){select.value=map;select.dispatchEvent(new Event('change',{bubbles:true}));if(pos&&[...pos.options].some(o=>o.value===p)&&!corrupt){pos.value=p;pos.dispatchEvent(new Event('change',{bubbles:true}))}}})
 },'action bf-picker-launch');(select.closest('label')||select).after(b);
}
for(const [id,pos] of [['mainQuickMap','quickRandom'],['mainSetupMap','lobbyRandom'],['abyssMap','abyssBase'],['ascensionMap','ascensionBase']])addPicker(id,pos);
// Reuse the host's already-authoritative change-map method; guests cannot open it.
const change=by('coopChangeMap');if(change)change.onclick=()=>{if(mpGuest()||coop.started||coop.resumed)return;openGallery({ids:Object.keys(mapFactories).filter(id=>id!=='siege'),value:mapId,position:mapLayouts[mapId].baseDirection||'random',positionEnabled:true,room:true,coop:true,corrupt:false,apply:(id,p)=>coopChangeBattlefield(id,p)})};

// Search, status and sorting apply to the rendered inventory without changing copies or equip logic.
const inv=by('abyssInventory'),filter=by('abyssRuneFilter')?.closest('.rune-filter-tools');
if(inv&&filter){
 const tools=el('div','rune-extra-tools',null,filter);
 const search=el('input',null,null,tools);search.type='search';search.placeholder='Search runes, towers or rarity';search.setAttribute('aria-label','Search runes');
 const status=el('select',null,null,tools);status.setAttribute('aria-label','Rune status');for(const [v,n] of [['all','All statuses'],['equipped','Equipped'],['available','Available to equip'],['upgrade','Upgradeable'],['wish','Wishlisted'],['missing','Not collected']])status.add(new Option(n,v));
 const sort=el('select',null,null,tools);sort.setAttribute('aria-label','Sort runes');for(const [v,n] of [['default','Default order'],['rarity','Highest rarity'],['level','Highest level'],['name','Name A–Z'],['copies','Most copies']])sort.add(new Option(n,v));
 btn('Reset',tools,()=>{search.value='';status.value='all';sort.value='default';for(const id of ['abyssRuneFilter','abyssRuneTier']){const s=by(id);if(s){s.value='all';s.dispatchEvent(new Event('change',{bubbles:true}))}}refresh()});
 const quick=el('div','rune-quick-actions',null,filter);const count=el('small',null,'',quick);count.setAttribute('aria-live','polite');
 btn('Loadout presets',quick,()=>{const p=by('forgePresets')?.closest('details');const outer=p?.closest('.rune-dash-summary');if(outer)outer.open=true;if(p){p.open=true;p.scrollIntoView({block:'nearest'})}});
 btn('Compare builds',quick,()=>{let d=by('runeComparePopup');if(!d){d=el('dialog','rune-compare-popup',null,document.body);d.id='runeComparePopup';const h=el('header','bf-picker-head',null,d);el('h2',null,'Compare builds',h);btn('×',h,()=>d.close(),'bf-picker-close').setAttribute('aria-label','Close comparison');el('div','compare-content',null,d).id='runeCompareContent'}d.classList.toggle('bf-picker-coop',document.body.classList.contains('in-aeternum'));renderRuneCompare(by('runeCompareContent'));d.showModal()});
 let originalIndex=new WeakMap(),seq=0;
 const observer=new MutationObserver(()=>refresh());
 function refresh(){observer.disconnect();const tiles=[...inv.querySelectorAll('.rune-tile')];
 for(const t of tiles)if(!originalIndex.has(t))originalIndex.set(t,seq++);
 const q=search.value.trim().toLocaleLowerCase(),v=status.value;let shown=0;
 const flags={equipped:t=>t.classList.contains('equipped'),available:t=>!!t.querySelector('.rune-available-copy'),upgrade:t=>[...t.querySelectorAll('.rune-upgrade')].some(x=>x.textContent.includes('Upgrade')),wish:t=>[...t.querySelectorAll('.rune-upgrade')].some(x=>x.textContent.includes('Wishlisted')),missing:t=>t.classList.contains('missing')};
 for(const t of tiles){const text=t.textContent+' '+(t.closest('.rune-family')?.querySelector('h3')?.textContent||'');t.classList.toggle('rune-filter-hidden',!text.toLocaleLowerCase().includes(q)||(v!=='all'&&!flags[v]?.(t)));if(!t.classList.contains('rune-filter-hidden'))shown++}
 const level=t=>Number(t.querySelector('.rune-tile-meta small')?.textContent.match(/\d+/)?.[0]||0),copies=t=>Number(t.querySelector('.rune-tile-meta small:nth-child(2)')?.textContent.match(/\d+/)?.[0]||0);
 const comparator=(a,b)=>({rarity:()=>Number(b.dataset.tier)-Number(a.dataset.tier)||level(b)-level(a),level:()=>level(b)-level(a),name:()=>a.querySelector('b').textContent.localeCompare(b.querySelector('b').textContent),copies:()=>copies(b)-copies(a),default:()=>originalIndex.get(a)-originalIndex.get(b)}[sort.value]||(()=>0))();
 for(const parent of new Set(tiles.map(t=>t.parentElement))){const group=tiles.filter(t=>t.parentElement===parent);group.sort(comparator);for(const t of group)parent.append(t)}
 for(const row of inv.querySelectorAll('.rune-collection-grid')){const empty=!row.querySelector('.rune-tile:not(.rune-filter-hidden)');row.classList.toggle('rune-filter-hidden',empty);row.previousElementSibling?.classList.toggle('rune-filter-hidden',empty);row.previousElementSibling?.previousElementSibling?.classList.toggle('rune-filter-hidden',empty)}
 for(const group of inv.querySelectorAll('.rune-family'))group.classList.toggle('rune-filter-hidden',!group.querySelector('.rune-tile:not(.rune-filter-hidden)'));
 count.textContent=shown+' of '+tiles.length+' rune types';observer.observe(inv,{childList:true,subtree:true})}
 search.addEventListener('input',refresh);status.addEventListener('change',refresh);sort.addEventListener('change',refresh);refresh()
}

// Mode cards mirror the original Co-op battle-type selector, including access restrictions.
const mode=by('coopMode');if(mode){
 const row=el('div','coop-mode-cards',null);mode.closest('label').after(row);
 const data={campaign:['Allied Defence','50 waves'],endless:['Eternal Defence','Endless survival'],descent:['Co-op Descent','Dungeon trials'],cursed:['Cursed Descent','Abyssal Pacts'],ascension:['Co-op Ascension','Endgame']};
 for(const [key,[name,info]] of Object.entries(data)){const b=btn('',row,()=>{mode.value=key;mode.dispatchEvent(new Event('change',{bubbles:true}));syncModes()},'coop-mode-card action');b.dataset.modeChoice=key;el('b',null,name,b);el('small',null,info,b)}
 const syncModes=()=>{for(const b of row.children){const o=[...mode.options].find(x=>x.value===b.dataset.modeChoice);b.hidden=!o||o.hidden;b.disabled=!!o?.disabled;b.setAttribute('aria-pressed',String(mode.value===b.dataset.modeChoice))}};
 new MutationObserver(syncModes).observe(mode,{subtree:true,attributes:true,attributeFilter:['hidden','disabled']});mode.addEventListener('change',syncModes);mode.closest('label').classList.add('coop-native-mode');syncModes()
}
const graphics=by('graphicsOptions');if(graphics&&typeof impactDetailEnabled!=='undefined'){const label=el('label','damage-number-option',null,graphics);const input=el('input',null,null,label);input.type='checkbox';input.checked=impactDetailEnabled;label.append(' Enhanced impacts & boss effects');input.addEventListener('change',()=>{impactDetailEnabled=input.checked;try{localStorage.setItem('aetheris-impact-detail',input.checked?'on':'off')}catch(_){}})}
const ready=by('coopRoster');if(ready&&by('coopPanel')){
 const bar=el('div','coop-ready-overview',null);bar.setAttribute('role','status');bar.setAttribute('aria-live','polite');ready.before(bar);
 let lastReadySignature='';
 const draw=()=>{if(typeof coop==='undefined'||!coop.players||coop.started){bar.hidden=true;lastReadySignature='';return}bar.hidden=false;
 const online=coop.players.filter(p=>p.connected),n=online.filter(p=>p.ready).length;
 const signature=JSON.stringify(coop.players.map(p=>[p.slot,p.connected,p.ready,p.name]));if(signature===lastReadySignature)return;lastReadySignature=signature;
 bar.replaceChildren();const status=el('div','coop-ready-copy',null,bar);el('b',null,n+' / '+online.length+' ready',status);el('small',null,online.length<2?'Waiting for players':n===online.length?'Party ready':'Waiting for ready players',status);
 const meter=el('div','coop-ready-meter',null,bar);meter.setAttribute('aria-hidden','true');for(let i=0;i<4;i++){const p=coop.players.find(q=>q.slot===i),s=el('span',p?.connected?(p.ready?'is-ready':'is-connected'):'',null,meter);s.title=p?.name||'Open slot'}}

 new MutationObserver(draw).observe(ready,{childList:true,subtree:true,characterData:true});draw()
}
})();
