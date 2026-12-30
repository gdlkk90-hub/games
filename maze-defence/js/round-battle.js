/* Decorative data attributes only; existing controls remain authoritative. */
document.addEventListener('DOMContentLoaded',()=>{
 const get=id=>document.getElementById(id);
 const controls={
  buildToggle:['⚒',b=>/change/i.test(b.textContent)?'Change':'Build'],
  toolUpgrade:['↑','Upgrade'],toolSell:['−','Sell'],toolInspect:['⌕','Inspect'],
  undo:['↶',b=>{const n=b.textContent.match(/\((\d+)\)/);return n?'Undo '+n[1]:'Undo'}],
  mobileBattleMore:['☰',b=>b.getAttribute('aria-expanded')==='true'?'Less':'More'],
  fieldClose:['×','Cancel'],
  speed:[b=>b.textContent.match(/(?:×|x)\s*\d+/i)?.[0].replace(/\s/g,'')||'×1'],
  battlePause:[b=>b.getAttribute('aria-pressed')==='true'||/resume|▶/i.test(b.textContent)?'▶':'Ⅱ'],
  liveBattleSettings:['⚙'],liveNativeFullscreen:['⛶'],mobileBattleInfoToggle:['≋'],
  mobileLandscapeTools:[b=>b.getAttribute('aria-expanded')==='true'?'▤':'▥']
 };
 for(const [id,[icon,label]] of Object.entries(controls)){
  const button=get(id);if(!button)continue;
  const set=()=>{
   button.dataset.rbSymbol=typeof icon==='function'?icon(button):icon;
   if(label)button.dataset.rbLabel=typeof label==='function'?label(button):label;
   // A short accessible label is needed for icon-only controls whose original text is itself a symbol.
   if(id==='liveBattleSettings'&&!button.getAttribute('aria-label'))button.setAttribute('aria-label','Command menu');
  };
  set();new MutationObserver(set).observe(button,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['aria-pressed','aria-expanded']});
 }
 const panel=document.querySelector('#battlefield .mobile-camera-overlay');
 if(panel){
  for(const button of panel.querySelectorAll('button')){
   if(button.id==='mobileCamFit'||button.title==='Reset camera'||button.title==='Rotate right (E)')button.classList.add('rb-camera-quick');
   if(button.title==='Reset camera')button.textContent='⌖';
   if(button.title==='Rotate right (E)')button.textContent='⟳';
  }
  const trail=get('view')?.nextElementSibling;
  if(trail&&/^Guiding trail:/i.test(trail.textContent)){
   const button=document.createElement('button');button.type='button';button.className='rb-camera-quick rb-trail-quick';button.textContent='→';button.title='Toggle guiding trail';button.setAttribute('aria-label',button.title);
   const refresh=()=>button.setAttribute('aria-pressed',String(/On$/.test(trail.textContent)));refresh();new MutationObserver(refresh).observe(trail,{childList:true,subtree:true,characterData:true});
   button.onclick=()=>trail.click();panel.append(button);
  }
 }
});
