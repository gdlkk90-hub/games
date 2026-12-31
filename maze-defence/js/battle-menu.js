/* Shared keyboard and gear access to the existing live command menu. */
document.addEventListener('DOMContentLoaded',()=>{
 const shell=document.getElementById('gameShell'),menu=document.getElementById('liveBattleMenu'),gear=document.getElementById('liveBattleSettings'),pause=document.getElementById('battlePause');
 if(!shell||!menu||!gear||!pause)return;
 let pausedByMenu=false;
 const otherDialog=()=>[...document.querySelectorAll('dialog[open]')].some(d=>d!==menu);
 const solo=()=>!mpSession()&&!versus;
 function openMenu(){
  if(shell.hidden||shell.classList.contains('coop-waiting')||otherDialog()||menu.open)return;
  if(shell.classList.contains('battle-fullscreen')){
   document.getElementById('battleFullscreen')?.click();
   // The original layout observer remounts the command-menu controls.
   setTimeout(()=>{if(!shell.classList.contains('battle-fullscreen'))openMenu()},0);
   return;
  }
  if(!shell.classList.contains('live-battle-ui'))return;
  pausedByMenu=false;
  if(solo()&&!battlePaused&&!pause.disabled){pause.click();pausedByMenu=battlePaused}
  try{menu.showModal()}catch(error){
   if(pausedByMenu&&battlePaused&&!pause.disabled)pause.click();
   pausedByMenu=false;
   console.warn('Command menu could not open',error)
  }
 }
 gear.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();openMenu()},true);
 menu.addEventListener('close',()=>{
  if(menu.open)return;
  const resume=pausedByMenu;pausedByMenu=false;
  if(resume&&!shell.hidden&&solo()&&battlePaused&&!pause.disabled)pause.click();
 });
 window.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||e.repeat||e.altKey||e.ctrlKey||e.metaKey||shell.hidden||shell.classList.contains('coop-waiting'))return;
  if(otherDialog())return; // Let the topmost existing dialog handle Esc.
  if(!menu.open&&(e.target?.matches?.('input, textarea, select, [contenteditable="true"]')))return;
  e.preventDefault();e.stopImmediatePropagation();
  if(menu.open)menu.close();else openMenu();
 },true);
});
