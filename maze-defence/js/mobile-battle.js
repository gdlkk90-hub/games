/* Mobile-only presentation. Keep the original wave/effect controls and their handlers. */
document.addEventListener('DOMContentLoaded',()=>{
 const shell=$('gameShell'),layout=$('liveBattleLayout'),header=$('liveBattleHeader'),info=$('liveBattleInfo'),toggle=$('mobileBattleInfoToggle');
 if(!shell||!layout||!header||!info||!toggle)return;
 const dock=$('buildDock'),heading=dock.querySelector('.dock-heading'),stats=$('buildStats');
 const statsButton=document.createElement('button');
 statsButton.type='button';statsButton.className='field-button mobile-placement-option';statsButton.textContent='Stats';statsButton.setAttribute('aria-controls','buildStats');statsButton.setAttribute('aria-expanded','false');statsButton.hidden=true;heading.append(statsButton);
 const wallButton=document.createElement('button');
 wallButton.type='button';wallButton.id='mobileWallDraw';wallButton.className='field-button mobile-placement-option';wallButton.textContent='Draw walls: On';wallButton.setAttribute('aria-pressed','true');wallButton.title='One-finger wall drawing; toggle off to pan the map';wallButton.hidden=true;heading.append(wallButton);
 function statsOpen(open){dock.classList.toggle('mobile-show-build-stats',open);statsButton.setAttribute('aria-expanded',String(open))}
 statsButton.onclick=()=>statsOpen(!dock.classList.contains('mobile-show-build-stats'));
 function wallMode(on){wallButton.setAttribute('aria-pressed',String(on));wallButton.textContent=on?'Draw walls: On':'Pan map';if($('fieldHint')&&choice==='wall')$('fieldHint').textContent=on?'Drag to draw walls · two fingers to pan or zoom':'Tap to build · drag to pan';}
 wallButton.onclick=()=>wallMode(wallButton.getAttribute('aria-pressed')!=='true');
 function syncPlacement(){
  const mobileLive=isMobile()&&shell.classList.contains('live-battle-ui')&&!dock.hidden;
  const collapsed=dock.classList.contains('mobile-picker-collapsed');
  statsButton.hidden=!(mobileLive&&collapsed&&!stats.hidden);
  wallButton.hidden=!(mobileLive&&choice==='wall');
  if(statsButton.hidden)statsOpen(false);
  if(wallButton.hidden)wallMode(true);
 }
 const isMobile=()=>document.documentElement.classList.contains('aetheris-mobile');
 function setOpen(open){
  info.classList.toggle('mobile-info-open',open);
  toggle.setAttribute('aria-expanded',String(open));
  toggle.textContent=open?'Close info':'Waves & effects';
 }
 toggle.addEventListener('click',()=>setOpen(!info.classList.contains('mobile-info-open')));
 function position(){layout.style.setProperty('--mobile-header-bottom',Math.ceil(header.getBoundingClientRect().bottom-layout.getBoundingClientRect().top+3)+'px')}
 new ResizeObserver(position).observe(header);
 const placementObserver=new MutationObserver(syncPlacement);
 placementObserver.observe(dock,{attributes:true,attributeFilter:['class','hidden']});
 placementObserver.observe(stats,{attributes:true,attributeFilter:['hidden']});
 placementObserver.observe($('buildTitle'),{childList:true});
 syncPlacement();
 new MutationObserver(()=>{if(shell.hidden||!shell.classList.contains('live-battle-ui'))setOpen(false);position();syncPlacement()}).observe(shell,{attributes:true,attributeFilter:['hidden','class']});
 $('board').addEventListener('pointerdown',()=>{if(isMobile())setOpen(false)},{passive:true});
 window.addEventListener('resize',position);
 position();
});

