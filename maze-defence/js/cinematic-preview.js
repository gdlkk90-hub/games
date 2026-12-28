/* Opt-in menu-only landscape view; actual game and realm navigation are untouched. */
(() => {
  'use strict';
  if (!document.documentElement.classList.contains('cinematic-menu')) return;
  const body = document.body;
  const menus = ['realmToolbar','realmMainMenu','gameLobby','abyssHub','aeternumHub']
    .map(id=>document.getElementById(id)).filter(Boolean);
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'cinematic-view-toggle';
  button.textContent = 'View landscape';
  button.setAttribute('aria-pressed','false');
  button.hidden = true;
  body.append(button);
  let active = false, scroll = 0, returnFocus = null;
  const inertBefore = new Map();
  const isLobby = () => body.classList.contains('in-lobby');
  function hasOpenWorkspace(){
    return !!document.querySelector(
      '#gameLobby:not([hidden]).workspace-selected,#aeternumHub:not([hidden]).workspace-selected,'+
      '#abyssHub:not([hidden]).abyss-wide-open,#abyssHub:not([hidden]).rune-screen-open,'+
      ':is(#gameLobby,#abyssHub,#aeternumHub):not([hidden]) > :is(.main-menu-grid,.scheduled-descent-menu) details[open],'+
      ':is(#gameLobby,#abyssHub,#aeternumHub):not([hidden]) > details[open],dialog[open]'
    );
  }
  function setActive(next){
    if (next===active) return;
    if (next && (!isLobby() || hasOpenWorkspace())) return;
    active=next;
    body.classList.toggle('cinematic-view',active);
    button.setAttribute('aria-pressed',String(active));
    button.textContent=active?'Return to menu':'View landscape';
    if (active){
      returnFocus=document.activeElement;
      scroll=window.scrollY;
      menus.forEach(m=>{inertBefore.set(m,m.inert);m.inert=true;});
      window.scrollTo(0,0);
      button.focus({preventScroll:true});
    }else{
      menus.forEach(m=>{m.inert=inertBefore.get(m)||false;});
      inertBefore.clear();
      if(isLobby()){
        window.scrollTo(0,scroll);
        if(returnFocus && returnFocus.isConnected && !returnFocus.closest('[hidden]'))returnFocus.focus({preventScroll:true});
      }
      returnFocus=null;
    }
  }
  function sync(){
    if (!isLobby() && active) setActive(false);
    button.hidden=!isLobby() || (!active && hasOpenWorkspace());
  }
  button.addEventListener('click',()=>{setActive(!active);sync();});
  document.addEventListener('keydown',event=>{
    if(active && event.key==='Escape'){
      event.preventDefault();setActive(false);sync();
    }
  });
  // Toggle events catch drawer/dialog changes; body classes catch real
  // navigation and the transition into battle. No game settings are written.
  document.addEventListener('toggle',sync,true);
  new MutationObserver(sync).observe(body,{attributes:true,attributeFilter:['class']});
  for(const menu of menus)new MutationObserver(sync).observe(menu,{attributes:true,attributeFilter:['class','hidden']});
  sync();
})();
