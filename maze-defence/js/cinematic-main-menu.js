
/* Cinematic front door for the production game.
 * The established realm and account controllers remain mounted. This script
 * only forwards the cinematic interface's actions to their original controls.
 */
(() => {
  'use strict';
  const params=new URLSearchParams(location.search);
  if(params.get('menuPreview')==='classic')return;
  const legacy=document.getElementById('realmMainMenu'),toolbar=document.getElementById('realmToolbar');
  if(!legacy||!toolbar)return;
  const channel='aetheris-cinematic-main-v1',origin=location.origin==='null'?'*':location.origin;
  const initialHome=!params.has('mp')&&!params.has('battle')&&(!params.has('map')||params.get('lobby')==='1')&&!params.get('realm')&&params.get('abyss')!=='1';
  const actions={runes:'hubReliquaryOpen',mastery:'hubMasteryOpen',skills:'hubSkillsOpen',ranks:'hubLeaderboardOpen',codex:'codexHomeOpen',profile:'globalRuneOpen',notifications:'progressionNotice',settings:'hubSettingsOpen',login:'accountOpen',logout:'accountHeaderLogout'};
  const realmActions={aetheris:'realmAetheris',abyss:'realmAbyss',aventara:'realmExpedition',aeternum:'realmAeternum'};
  let host=null,frame=null,hello=false,ready=false,failed=false,visible=false,everMounted=false,queued=null,handshakeTimer=0,syncQueued=false,priorInert=new Map();
  const get=id=>document.getElementById(id);
  function motionEnabled(){try{return localStorage.getItem('aetheris-cinematic-motion-v1')!=='off';}catch(_){return true;}}
  function homeVisible(){return !legacy.hidden&&document.body.classList.contains('in-realm-home')&&document.body.classList.contains('in-lobby');}
  function send(type,data={}){if(frame?.contentWindow)frame.contentWindow.postMessage({channel,type,...data},origin);}
  function state(){
    if(!hello)return;
    const logout=get('accountHeaderLogout'),notice=get('progressionNotice'),badge=notice?.querySelector('.progression-notice-count');
    const count=notice&&!notice.hidden?(Math.max(1,Number(badge?.textContent)||1)):0;
    send('state',{ready,visible,shared:document.body.classList.contains('cinematic-shared-scene'),signedIn:!!logout&&!logout.hidden,accountBusy:!!logout?.disabled,noticeCount:count,desktop:typeof window.aetherisDesktop?.exitGame==='function',motion:motionEnabled()});
  }
  function inertLegacy(on){
    const nodes=[legacy,toolbar,document.querySelector('.cinematic-view-toggle')].filter(Boolean);
    if(on){for(const node of nodes)if(!priorInert.has(node)){priorInert.set(node,node.inert);node.inert=true;}}
    else{for(const [node,prior] of priorInert)node.inert=prior;priorInert.clear();}
  }
  function fallback(reason){
    failed=true;queued=null;clearTimeout(handshakeTimer);inertLegacy(false);document.body.classList.remove('cinematic-front-active');
    document.body.classList.remove('cinematic-shared-scene');if(host)host.remove();host=frame=null;visible=false;hello=false;
    console.warn('[Aetheris] Cinematic menu unavailable; using classic live menu.',reason);
  }
  function mount(){
    if(host||failed)return;
    const early=document.getElementById('aetherisCinematicHost');host=early||document.createElement('div');host.id='aetherisCinematicHost';
    Object.assign(host.style,{position:'fixed',inset:'0',zIndex:'5000',background:'#080e16',display:'none'});
    frame=early?.querySelector('iframe')||document.createElement('iframe');frame.title='Aetheris main menu';frame.id='aetherisCinematicFrame';
    frame.setAttribute('allow','fullscreen');frame.setAttribute('allowfullscreen','');
    Object.assign(frame.style,{display:'block',width:'100%',height:'100%',border:'0',background:'#080e16'});
    // A true launch gets the title gate; returning from a realm or auth callback goes straight to the menu.
    const url=new URL('cinematic-main-menu.html',location.href);url.searchParams.set('v','20270101-scene-only-v2');
    const authReturn=params.has('code')||/(access_token|refresh_token|type=recovery|error_description)=/.test(location.hash);
    if(!initialHome||everMounted||authReturn||params.get('intro')==='off')url.searchParams.set('intro','off');
    else if(window.aetherisDesktop||/\bElectron\//i.test(navigator.userAgent)||params.get('intro')==='desktop')url.searchParams.set('intro','desktop');
    else if(params.get('intro')==='1'||params.get('intro')==='replay')url.searchParams.set('intro','1');
    frame.addEventListener('error',()=>fallback('frame load failed'));
    if(!early){host.append(frame);document.body.append(host);frame.src=url.href;}everMounted=true;
    if(early){const recover=()=>{try{if(frame?.contentDocument?.getElementById('startupIntro')&&frame.contentDocument.readyState!=='loading'){hello=true;clearTimeout(handshakeTimer);state();}}catch(_){}};frame.addEventListener('load',recover);recover();}
    handshakeTimer=setTimeout(()=>{if(!hello)fallback('menu did not initialise');},12000);
  }
  function sync(){
    syncQueued=false;
    if(failed)return;
    const wants=homeVisible();
    if(wants&&!host)mount();
    if(!host){const early=get('aetherisCinematicHost');if(early&&!wants)early.style.display='none';return;}
    const shared=!wants&&document.body.classList.contains('in-lobby')&&['gameLobby','abyssHub','aeternumHub'].some(id=>{const el=get(id);return el&&!el.hidden&&getComputedStyle(el).display!=='none'});document.body.classList.toggle('cinematic-shared-scene',shared);visible=wants;host.style.display=wants||shared?'block':'none';host.style.zIndex=shared?'0':'5000';host.style.pointerEvents=shared?'none':'auto';frame.tabIndex=wants?0:-1;try{const doc=frame.contentDocument;doc?.body?.classList.toggle('realm-background-only',shared);const shell=doc?.querySelector('.shell');if(shell){if(shared)shell.style.setProperty('display','none','important');else shell.style.removeProperty('display')}}catch(_){}  
    document.body.classList.toggle('cinematic-front-active',wants);
    inertLegacy(wants);
    state();
  }
  function schedule(){if(syncQueued)return;syncQueued=true;queueMicrotask(sync);}
  function feedback(message){send('feedback',{message});}
  function run(message){
    if(!visible||!homeVisible())return;
    if(!ready){queued=message;feedback('Preparing game…');return;}
    const action=message.action;if(typeof action!=='string')return;
    if(action==='exit'){
      if(typeof window.aetherisDesktop?.exitGame==='function')Promise.resolve(window.aetherisDesktop.exitGame()).catch(()=>feedback('Unable to exit. Use the desktop window close button.'));
      return;
    }
    const id=action==='enter'&&Object.prototype.hasOwnProperty.call(realmActions,message.realm)?realmActions[message.realm]:Object.prototype.hasOwnProperty.call(actions,action)?actions[action]:null;
    if(!id)return;
    const control=get(id);
    if(!control||control.disabled||(action==='notifications'&&control.hidden)||(action==='logout'&&control.hidden)){feedback('This option is not ready yet.');return;}
    // The original realm buttons receive a synthetic keyboard-style click (detail=0);
    // their own mobile hover-preview logic is therefore bypassed, not replaced.
    inertLegacy(false);
    try{control.click();}catch(error){console.error('[Aetheris] Live menu action:',action,error);feedback('Could not open this option.');}
    finally{sync();}
  }
  window.addEventListener('message',event=>{
    if(!frame||event.source!==frame.contentWindow||(location.origin!=='null'&&event.origin!==location.origin))return;
    const m=event.data;if(!m||m.channel!==channel)return;
    if(m.type==='hello'){hello=true;clearTimeout(handshakeTimer);state();}
    else if(m.type==='action'&&hello)run(m);
  });
  function addMotionOption(){
    const dialog=get('hubSettingsDialog');if(!dialog||get('cinematicMenuMotion'))return;
    const actionsBox=dialog.querySelector('.hub-settings-actions');if(!actionsBox)return;
    const label=document.createElement('label'),input=document.createElement('input');
    input.id='cinematicMenuMotion';input.type='checkbox';input.checked=motionEnabled();label.style.cssText='display:flex;align-items:center;gap:9px;padding:8px 0;font-size:13px;color:inherit';
    label.append(input,document.createTextNode('Animate cinematic main menu'));
    input.addEventListener('change',()=>{try{localStorage.setItem('aetheris-cinematic-motion-v1',input.checked?'on':'off')}catch(_){}state()});
    actionsBox.prepend(label);
  }
  function markReady(){
    // Run after the existing deferred lobby and DOMContentLoaded handlers.
    setTimeout(()=>{
      ready=true;addMotionOption();sync();
      if(queued){const request=queued;queued=null;run(request);}
    },0);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',markReady,{once:true});else markReady();
  new MutationObserver(schedule).observe(legacy,{attributes:true,attributeFilter:['hidden']});
  new MutationObserver(schedule).observe(document.body,{attributes:true,attributeFilter:['class']});
  const account=toolbar.querySelector('.account-bar');if(account)new MutationObserver(schedule).observe(account,{attributes:true,attributeFilter:['hidden','disabled','class'],childList:true,characterData:true,subtree:true});
  document.addEventListener('close',()=>{schedule();if(visible&&frame&&!document.querySelector('dialog[open]'))frame.focus({preventScroll:true});},true);
  window.addEventListener('popstate',schedule);window.addEventListener('focus',schedule);
  sync();
})();
