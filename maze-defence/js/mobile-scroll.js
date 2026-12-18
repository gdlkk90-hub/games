
// Touch input on construction cards: a tap selects, a scrolling gesture never selects.
// Let the browser handle panning/momentum; do not capture the pointer or cancel touch events.
function guardBuildCardTaps(dock){
 let gesture=null, suppressUntil=0;
 const card=e=>e.target?.closest?.('.dock-list .tower,.dock-list .build-info-button');
 dock.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='touch'){gesture=null;suppressUntil=0;return}
  gesture=null;suppressUntil=0;
  if(!card(e))return;
  gesture={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
 },{capture:true,passive:true});
 dock.addEventListener('pointermove',e=>{
  if(gesture?.id!==e.pointerId)return;
  if(Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)>8)gesture.moved=true;
 },{capture:true,passive:true});
 function finish(e,cancelled){
  if(gesture?.id!==e.pointerId)return;
  if(cancelled||gesture.moved||Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)>8)suppressUntil=Date.now()+700;
  gesture=null;
 }
 dock.addEventListener('pointerup',e=>finish(e,false),{capture:true,passive:true});
 dock.addEventListener('pointercancel',e=>finish(e,true),{capture:true,passive:true});
 dock.addEventListener('click',e=>{
  if(!card(e)||e.detail===0||Date.now()>suppressUntil)return;
  e.preventDefault();e.stopImmediatePropagation();suppressUntil=0;
 },true);
 dock.addEventListener('contextmenu',e=>{
  if(card(e)&&(e.pointerType==='touch'||gesture||Date.now()<=suppressUntil))e.preventDefault();
 });
}
function initMobileScroll(){const controls=$('dockScrollControls'),range=$('dockScrollRange'),left=$('dockScrollLeft'),right=$('dockScrollRight'),dock=$('buildDock'),lists=['towers','economy','traps'].map($);let raf=0;guardBuildCardTaps(dock);const activeList=()=>lists.find(el=>!el.hidden);function refresh(){raf=0;const el=activeList(),max=el?Math.max(0,el.scrollWidth-el.clientWidth):0;controls.hidden=dock.hidden||!el||max<2;range.value=max?String(Math.round(el.scrollLeft/max*100)):'0';left.disabled=!max||el.scrollLeft<2;right.disabled=!max||el.scrollLeft>=max-2}function schedule(){if(!raf)raf=requestAnimationFrame(refresh)}range.oninput=()=>{const el=activeList();if(el)el.scrollLeft=(el.scrollWidth-el.clientWidth)*Number(range.value)/100};left.onclick=()=>{const el=activeList();if(el)el.scrollBy({left:-Math.max(120,el.clientWidth*.75),behavior:'smooth'})};right.onclick=()=>{const el=activeList();if(el)el.scrollBy({left:Math.max(120,el.clientWidth*.75),behavior:'smooth'})};for(const el of lists)el.addEventListener('scroll',schedule,{passive:true});const obs=new MutationObserver(schedule);obs.observe(dock,{attributes:true,attributeFilter:['hidden']});for(const el of lists)obs.observe(el,{attributes:true,attributeFilter:['hidden'],childList:true});if(window.ResizeObserver){const ro=new ResizeObserver(schedule);for(const el of lists)ro.observe(el)}window.addEventListener('resize',schedule);schedule()}