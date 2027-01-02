/* V6 presentation adapter. Existing combat, controls and tower data stay authoritative. */
document.addEventListener('DOMContentLoaded',()=>{
 const get=id=>document.getElementById(id), shell=get('gameShell'), layout=get('liveBattleLayout'), field=get('battlefield'), build=get('buildDock');
 if(!shell||!layout||!field||!build)return;
 const hud=field.querySelector('.field-hud')||get('liveBattleDock').querySelector('.field-hud'), heading=build.querySelector('.dock-heading');
 if(!hud||!heading)return;
 const mq=matchMedia('(orientation:portrait)');
 const tools=document.createElement('details');tools.id='v6FieldTools';
 const summary=document.createElement('summary');summary.id='v6FieldStatus';summary.textContent='Tap tile · Choose a structure';summary.setAttribute('aria-label','Battle tools');
 const panel=document.createElement('div');panel.className='v6-field-menu';
 const route=document.createElement('small');route.className='v6-route';panel.append(route);
 const actions=document.createElement('div');actions.className='v6-field-menu-actions';panel.append(actions);
 tools.append(summary,panel);field.append(tools);
 const title=document.createElement('span');title.id='v6ConstructionTitle';title.textContent='Construction';heading.prepend(title);
 const picker=document.createElement('select');picker.id='v6BuildCategory';picker.setAttribute('aria-label','Construction category');
 const cats=[['towerTab','Towers & wall'],['economyTab','Support'],['trapTab','Traps']];
 for(const [id,label] of cats)picker.add(new Option(label,id));
 picker.onchange=()=>get(picker.value)?.click();heading.append(picker);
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
  const enabled=layout.classList.contains('v6-portrait');
  tools.hidden=!enabled;picker.hidden=!enabled;title.hidden=!enabled;
  const active=build.querySelector('.tower.active b'), mode=field.dataset.tool, selected=(!get('parcelReadout')?.hidden&&get('parcelReadout')?.textContent)||'', hint=get('fieldHint')?.textContent||'';
  const status=mode&&mode!=='build'?hint:active?'Tap tile · '+active.textContent:!get('inspect')?.hidden?'Selected structure':selected||'Tap tile · Choose a structure';
  if(summary.textContent!==status)summary.textContent=status;
  const rt=[get('routeHeading')?.textContent,get('route')?.textContent].filter(Boolean).join(' · ');
  if(route.textContent!==rt)route.textContent=rt;
  const selectedCat=cats.find(([id])=>get(id)?.getAttribute('aria-pressed')==='true')?.[0];
  if(selectedCat&&picker.value!==selectedCat)picker.value=selectedCat;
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
  const portrait=mq.matches&&shell.classList.contains('live-battle-ui');
  layout.classList.toggle('v6-portrait',portrait);
  layout.classList.toggle('v6-immersive',portrait&&!!document.fullscreenElement);
  if(!portrait)tools.open=false;
  const height=get('liveBattleHeader').getBoundingClientRect().height;
  layout.style.setProperty('--v6-header-height',height+'px');schedule();
 }
 new MutationObserver(resize).observe(shell,{attributes:true,attributeFilter:['class','hidden']});
 mq.addEventListener('change',resize);document.addEventListener('fullscreenchange',resize);
 new ResizeObserver(()=>{layout.style.setProperty('--v6-header-height',get('liveBattleHeader').getBoundingClientRect().height+'px')}).observe(get('liveBattleHeader'));
 const watch=new MutationObserver(schedule);
 for(const el of [hud,get('fieldHint'),get('parcelReadout'),get('route'),get('routeHeading'),get('inspect'),...cats.map(([id])=>get(id)),get('towers'),get('economy'),get('traps'),field])if(el)watch.observe(el,{attributes:true,attributeFilter:['class','hidden','disabled','aria-pressed','data-tool'],childList:el!==field,subtree:el!==field,characterData:el!==field});
 field.addEventListener('pointerdown',e=>{if(!tools.contains(e.target))tools.open=false});
 resize();
});
