/* V6 presentation adapter. Existing combat, controls and tower data stay authoritative. */
document.addEventListener('DOMContentLoaded',()=>{
 const get=id=>document.getElementById(id), shell=get('gameShell'), layout=get('liveBattleLayout'), field=get('battlefield'), build=get('buildDock');
 if(!shell||!layout||!field||!build)return;
 const hud=field.querySelector('.field-hud')||get('liveBattleDock').querySelector('.field-hud'), heading=build.querySelector('.dock-heading');
 if(!hud||!heading)return;
 const mq=matchMedia('(orientation:portrait)'),waveBar=get('liveWaveBar');
 function measure(){
  const header=get('liveBattleHeader'),dock=get('liveBattleDock'),bar=get('beginnerBar'),tip=get('beginnerTip'),base=layout.getBoundingClientRect();
  const set=(key,value)=>{const px=Math.max(0,Math.ceil(value))+'px';if(layout.style.getPropertyValue(key)!==px)layout.style.setProperty(key,px)};
  if(header){const rect=header.getBoundingClientRect();set('--v6-header-height',rect.height);set('--v6-header-bottom',rect.bottom-base.top)}
  if(dock)set('--v6-dock-height',dock.getBoundingClientRect().height);
  if(waveBar)set('--v6-wave-height',waveBar.getBoundingClientRect().height);
  const bh=bar&&!bar.hidden?bar.getBoundingClientRect().height+2:0,th=tip&&!tip.hidden?tip.getBoundingClientRect().height+2:0;set('--v6-beginner-bar-height',bh);set('--v6-helper-height',bh+th);
 }
 const tools=document.createElement('details');tools.id='v6FieldTools';
 const summary=document.createElement('summary');summary.id='v6FieldStatus';summary.textContent='Tap tile · Choose a structure';summary.setAttribute('aria-label','Battle tools');
 const panel=document.createElement('div');panel.className='v6-field-menu';
 const actions=document.createElement('div');actions.className='v6-field-menu-actions';panel.append(actions);
 tools.append(summary,panel);field.append(tools);
 const title=document.createElement('span');title.id='v6ConstructionTitle';title.textContent='Construction';heading.prepend(title);
 const cats=[['towerTab','Towers & wall'],['economyTab','Support'],['trapTab','Traps']];
 const proxies=new Map();
 function addProxy(original,label,close=true){
  if(!original||proxies.has(original))return;
  const b=document.createElement('button');b.type='button';b.className='v6-menu-action';
  b.addEventListener('click',()=>{if(original.disabled)return;original.click();if(close)tools.open=false;refresh()});
  actions.append(b);proxies.set(original,{b,label});
 }
 function addTools(){
  for(const [id,label] of [['buildToggle','Construction'],['toolUpgrade','Upgrade'],['toolInspect','Inspect'],['fieldClose','Cancel selection']])addProxy(get(id),label);
  addProxy(get('mobileBattleInfoToggle'),'Waves & effects');
  const toggle=field.querySelector('.mobile-camera-toggle');addProxy(toggle,'Camera options');
  for(const b of hud.querySelectorAll('button')){
   if(['buildToggle','toolUpgrade','toolInspect','fieldClose','mobileBattleMore','fullscreenMore','battleFullscreen','toolSell','undo'].includes(b.id))continue;
   addProxy(b,null);
  }
 }
 const refresh=()=>{
  addTools();
  const enabled=layout.classList.contains('v6-overlay');
  tools.hidden=!enabled;title.hidden=!enabled;
  const active=build.querySelector('.tower.active b'), mode=field.dataset.tool, selected=(!get('parcelReadout')?.hidden&&get('parcelReadout')?.textContent)||'', hint=get('fieldHint')?.textContent||'';
  const context=get('towerContextMenu'),towerName=context&&!context.hidden&&context.querySelector('.tower-context-head strong')?.textContent;
  const status=towerName?towerName+' selected':mode&&mode!=='build'?hint:active?'Tap tile · '+active.textContent:!get('inspect')?.hidden?'Selected structure':selected||'Tap tile · Choose a structure';
  if(summary.textContent!==status)summary.textContent=status;
  for(const [original,{b,label}] of proxies){
   // The original HUD is visually suppressed, not disabled. Mirror actual state.
   const text=label||original.textContent.trim()||original.getAttribute('aria-label')||'Options';
   if(b.textContent!==text)b.textContent=text;
   b.hidden=original.hidden;b.disabled=original.disabled;
   if(original.hasAttribute('aria-pressed'))b.setAttribute('aria-pressed',original.getAttribute('aria-pressed'));
  }
 };
 let queued=false;
 function schedule(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;refresh()})}
 function resize(){
  const live=!shell.hidden&&shell.classList.contains('live-battle-ui');
  layout.classList.toggle('v6-overlay',live);
  layout.classList.toggle('v6-immersive',live);
  if(!live)tools.open=false;
  measure();schedule();
 }
 new MutationObserver(resize).observe(shell,{attributes:true,attributeFilter:['class','hidden']});
 mq.addEventListener('change',resize);document.addEventListener('fullscreenchange',resize);
 const sizingObserver=new ResizeObserver(measure);for(const node of [layout,get('liveBattleHeader'),get('liveBattleDock'),waveBar,get('beginnerBar'),get('beginnerTip')])if(node)sizingObserver.observe(node);window.addEventListener('resize',measure);
 const watch=new MutationObserver(schedule);
 for(const el of [hud,get('fieldHint'),get('parcelReadout'),get('inspect'),get('towerContextMenu'),...cats.map(([id])=>get(id)),get('towers'),get('economy'),get('traps'),field])if(el)watch.observe(el,{attributes:true,attributeFilter:['class','hidden','disabled','aria-pressed','data-tool'],childList:el!==field,subtree:el!==field,characterData:el!==field});
 field.addEventListener('pointerdown',e=>{if(!tools.contains(e.target))tools.open=false});
 resize();
});
