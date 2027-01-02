function pointer(e){const r=canvas.getBoundingClientRect();resizeBattleViewport(r);return [(e.clientX-r.left)*IW/r.width,(e.clientY-r.top)*IH/r.height]}
function unview(sx,sy){return [(sx-IW/2-cam.x)/cam.zoom+IW/2,(sy-IH/2-cam.y)/cam.zoom+IH/2]}
function ground(sx,sy){let [a,b]=unview(sx,sy);if(view==='flat')return [(a-FX)/FS,(b-FY)/FS];let u=(a-CX)/SX,v=(b-CY)/verticalScale(),c=Math.cos(cam.yaw),d=Math.sin(cam.yaw);let x=WX+u*c+v*d,y=WY-u*d+v*c;if(mapId==='convergence'){for(const h of [24,16,8,0].map(h=>h*(sceneUnit/40))){const q=v+h*heightScale()/verticalScale(),xx=WX+u*c+q*d,yy=WY-u*d+q*c;if(Math.abs(terrainHeight(xx,yy)-h)<5)return [xx,yy]}}return [x,y]}
function tile(e,groundOnly=false){let [sx,sy]=pointer(e),[a,b]=unview(sx,sy);if(view==='iso'&&!groundOnly){if(web3D){const hit=web3D.pick(sx,sy);if(hit!==null)return hit;}else{let hits=[];grid.forEach((t,i)=>{if(!t||defs[t.type].trap)return;let [wx,wy]=center(i),[px,py]=P(wx,wy),h=modelHeight(t)+8;if(Math.abs(a-px)<S*SX*.65&&b<=py+9&&b>=py-h*heightScale())hits.push(i)});if(hits.length)return hits.sort((a,b)=>depth(...center(b))-depth(...center(a)))[0]}}if(view==='iso'&&web3D?.pickTile)return web3D.pickTile(sx,sy)??-1;let [wx,wy]=ground(sx,sy),x=Math.floor(wx/S),y=Math.floor(wy/S);return x>=0&&x<C&&y>=0&&y<R?y*C+x:-1}
let preferredView='iso',view='flat',web3D=null,webGLFailed=false;
// Input and drawing always use the actual mode, including during asynchronous WebGL startup.
function syncBattleView(){const next=web3D&&preferredView==='iso'?'iso':'flat';if(view!==next){view=next;resetCamera()}const button=$('view');button.textContent=view==='iso'?'View: 3D':webGLFailed?'View: Top-down (3D unavailable)':'View: Top-down';button.disabled=webGLFailed;button.title=webGLFailed?'Reload the battle to retry 3D':preferredView==='iso'&&!web3D?'3D is loading; tactical controls remain available':'Switch between 3D and tactical grid';}
const sceneId=abyssActive()&&!['bastions','crossing','convergence'].includes(mapId)?'abyss':mapId,modernScene=['frontier','crossroads','triad','citadel','labyrinth','bastions','crossing','abyss'].includes(sceneId)&&!(sceneId===legacyMapId),sceneEngine=modernScene?globalThis.AetherisTestScene:globalThis.AetherisLegacyScene,sceneLayout=mapLayouts[mapId].nativeLayout||mapLayouts[mapId],sceneCount=sceneLayout.size,sceneUnit=C*S/sceneCount,sceneProfile=sceneEngine.profile(sceneId,sceneCount,sceneUnit,abyssActive()?abyssTier:1);
const BASE_IW=1100,BASE_IH=850,WX=C*S/2,WY=R*S/2,DEFAULT_PITCH=sceneProfile.pitch,DEFAULT_YAW=modernScene?(mapLayouts[mapId].cameraYaw??(sceneProfile.yaw+(sceneId==='frontier'&&mapLayouts[mapId].baseDirection==='N'?Math.PI:0))):sceneProfile.yaw;
let IW=BASE_IW,IH=BASE_IH,CX=IW/2,CY=IH/2,SX=Math.min(IW,IH)*sceneProfile.zoom/(2*sceneProfile.h);
let FS=Math.min((IW-100)/(C*S),(IH-88)/(R*S)),FX=(IW-C*S*FS)/2,FY=(IH-R*S*FS)/2;
const cam={x:0,y:0,zoom:1,yaw:DEFAULT_YAW,pitch:DEFAULT_PITCH};
// The live battlefield is an actual responsive viewport, not a stretched 1100x850 image.
function logicalBattleSize(w,h){if(!(w>0&&h>0))return [BASE_IW,BASE_IH];const k=Math.min(BASE_IH/Math.min(w,h),2400/Math.max(w,h));return [Math.max(1,Math.round(w*k)),Math.max(1,Math.round(h*k))]}
function resizeBattleViewport(rect=canvas.getBoundingClientRect()){
 const live=$('gameShell')?.classList.contains('live-battle-ui');if(live&&!(rect.width>0&&rect.height>0))return false;
 const [w,h]=live?logicalBattleSize(rect.width,rect.height):[BASE_IW,BASE_IH];if(w===IW&&h===IH)return false;
 const oldScale=view==='iso'?SX:FS;IW=w;IH=h;CX=w/2;CY=h/2;SX=Math.min(w,h)*sceneProfile.zoom/(2*sceneProfile.h);
 FS=Math.max(.0001,Math.min((w-Math.min(100,w*.12))/(C*S),(h-Math.min(88,h*.12))/(R*S)));FX=(w-C*S*FS)/2;FY=(h-R*S*FS)/2;
 const ratio=(view==='iso'?SX:FS)/oldScale;cam.x*=ratio;cam.y*=ratio;hover=-1;
 canvas.width=w;canvas.height=h;web3D?.resizeViewport?.();return true;
}
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
function verticalScale(){return SX*Math.sin(cam.pitch)}
function heightScale(){return web3D&&view==='iso'?SX*Math.cos(cam.pitch):SX*.90*Math.cos(cam.pitch)/Math.cos(DEFAULT_PITCH)}
function depth(x,y){return (x-WX)*Math.sin(cam.yaw)+(y-WY)*Math.cos(cam.yaw)}
function P(x,y,z=0){let dx=x-WX,dy=y-WY;return [CX+SX*(dx*Math.cos(cam.yaw)-dy*Math.sin(cam.yaw)),CY+verticalScale()*depth(x,y)-(z+terrainHeight(x,y))*heightScale()]}
const BATTLE_CLOSE_ZOOM=1.55;let battleCameraPreset=document.documentElement.classList.contains("aetheris-mobile")?"overview":"close";
function cameraHUD(){ $('camReadout').textContent=Math.round(cam.zoom*100)+'% zoom'+(view==='iso'?' · '+Math.round((((cam.yaw-DEFAULT_YAW)*180/Math.PI)%360+360)%360)+'° rotation · '+Math.round(cam.pitch*180/Math.PI)+'° tilt':'');for(const b of [$('camFit'),$('mobileCamFit')])if(b){const close=battleCameraPreset==='close';b.disabled=view!=='iso';b.textContent=b.id==='mobileCamFit'?(close?'FIT':'NEAR'):(close?'Fit island':'Closer view');b.title=close?'Fit the entire island':'Closer battle view';b.setAttribute('aria-label',b.title);}}
function resetCamera(){Object.assign(cam,{x:0,y:0,zoom:view==='iso'&&battleCameraPreset==='close'?BATTLE_CLOSE_ZOOM:1,yaw:DEFAULT_YAW,pitch:DEFAULT_PITCH});hover=-1;cameraHUD()}
function toggleBattleCameraPreset(){battleCameraPreset=battleCameraPreset==='close'?'overview':'close';resetCamera()}
function pan(dx,dy){cam.x=clamp(cam.x+dx,-IW*cam.zoom,IW*cam.zoom);cam.y=clamp(cam.y+dy,-IH*cam.zoom,IH*cam.zoom);hover=-1}
function orbit(dx,dy){if(view!=='iso')return;cam.yaw=(cam.yaw+dx)%(Math.PI*2);cam.pitch=clamp(cam.pitch+dy,.24,1.42);hover=-1;cameraHUD()}
function zoomAt(f,sx=IW/2,sy=IH/2){let old=cam.zoom,next=clamp(old*f,globalThis.AetherisWorld?.cameraProfile?.minZoom??.4,globalThis.AetherisWorld?.cameraProfile?.maxZoom??10);let k=next/old;cam.x=sx-IW/2-(sx-IW/2-cam.x)*k;cam.y=sy-IH/2-(sy-IH/2-cam.y)*k;cam.zoom=next;pan(0,0);cameraHUD()}
// Touch gestures use CSS-pixel thresholds so a small phone and desktop scale consistently.
let drag=null;
const fingers=new Map();let touchMoved=false,touchStart=null,touchTwist=0,touchRotating=false;
const TAP_SLOP=8;
function touchPoint(e){let [x,y]=pointer(e);return {x,y,cx:e.clientX,cy:e.clientY}}
function pair(){let [a,b]=[...fingers.values()];return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.cx-b.cx,a.cy-b.cy),angle:Math.atan2(b.cy-a.cy,b.cx-a.cx)}}
function capture(e){try{canvas.setPointerCapture(e.pointerId)}catch(_){}}
function release(e){try{if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId)}catch(_){}}
function touchDown(e){
 e.preventDefault();if(fingers.size===0){touchMoved=false;touchStart=touchPoint(e)}
 fingers.set(e.pointerId,touchPoint(e));capture(e);hover=-1;
 if(fingers.size>1){if(wallStroke)wallStroke.suspended=true;touchMoved=true;touchTwist=0;touchRotating=false;canvas.classList.add('dragging')}
}
function touchMove(e){
 if(!fingers.has(e.pointerId))return;e.preventDefault();
 const old=fingers.get(e.pointerId),next=touchPoint(e);
 if(fingers.size>=2){const before=pair();fingers.set(e.pointerId,next);const after=pair();touchMoved=true;
   if(before.d>4&&after.d>4)zoomAt(after.d/before.d,before.x,before.y);
   // Two-finger twist orbits the 3D map; a small deadzone prevents ordinary pinch jitter.
   if(view==='iso'&&before.d>20&&after.d>20){const delta=Math.atan2(Math.sin(after.angle-before.angle),Math.cos(after.angle-before.angle));if(touchRotating)orbit(delta,0);else{touchTwist+=delta;if(Math.abs(touchTwist)>=.12){touchRotating=true;orbit(touchTwist,0);touchTwist=0}}}
   pan(after.x-before.x,after.y-before.y);canvas.classList.add('dragging');return;
 }
 fingers.set(e.pointerId,next);
 if(wallStroke?.id===e.pointerId&&!wallStroke.suspended){wallStrokeMove(e);return}
 if(!touchMoved&&touchStart&&Math.hypot(next.cx-touchStart.cx,next.cy-touchStart.cy)>=TAP_SLOP&&wallDrawActive()){
  const start={pointerId:e.pointerId,clientX:touchStart.cx,clientY:touchStart.cy,touchStroke:true};
  if(wallStrokeStart(start)){touchMoved=true;wallStrokeMove(e);return}
 }
 if(!touchMoved&&touchStart&&Math.hypot(next.cx-touchStart.cx,next.cy-touchStart.cy)>=TAP_SLOP){touchMoved=true;pan(next.x-touchStart.x,next.y-touchStart.y);canvas.classList.add('dragging')}
 else if(touchMoved)pan(next.x-old.x,next.y-old.y);
}
function touchEnd(e,cancelled=false){
 if(!fingers.has(e.pointerId))return;
 if(e.cancelable)e.preventDefault();
 const end=touchPoint(e);
 const tap=!cancelled&&fingers.size===1&&!touchMoved&&touchStart&&Math.hypot(end.cx-touchStart.cx,end.cy-touchStart.cy)<TAP_SLOP;
 fingers.delete(e.pointerId);touchTwist=0;touchRotating=false;if(cancelled)touchMoved=true;
 if(!fingers.size){canvas.classList.remove('dragging');touchStart=null;touchMoved=false;hover=-1}
 else{touchMoved=true;touchStart=null}
 if(wallStroke?.id===e.pointerId)wallStrokeEnd(e,cancelled||wallStroke.suspended);else release(e);
 if(tap)interact(e);
}
canvas.addEventListener('contextmenu',e=>e.preventDefault());canvas.addEventListener('auxclick',e=>e.preventDefault());
canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'){touchDown(e);return}if(e.button===1||e.button===2||(e.button===0&&e.altKey)){e.preventDefault();let [x,y]=pointer(e);drag={id:e.pointerId,x,y,orbit:e.button===1||e.shiftKey||e.altKey};capture(e);canvas.classList.add('dragging');hover=-1;return}if(e.button===0&&!wallStrokeStart(e))interact(e)});
canvas.addEventListener('pointermove',e=>{if(e.pointerType==='touch'){touchMove(e);return}if(wallStrokeMove(e))return;if(drag&&drag.id===e.pointerId){let [x,y]=pointer(e),dx=x-drag.x,dy=y-drag.y;drag.x=x;drag.y=y;if(drag.orbit)orbit(dx*.008,dy*.005);else pan(dx,dy);return}hover=tile(e)});
function endDrag(e){if(drag&&drag.id===e.pointerId){drag=null;canvas.classList.remove('dragging');release(e);hover=-1}}
canvas.addEventListener('pointerup',e=>{if(fingers.has(e.pointerId))touchEnd(e);else if(!wallStrokeEnd(e))endDrag(e)});
canvas.addEventListener('pointercancel',e=>{if(fingers.has(e.pointerId))touchEnd(e,true);else if(!wallStrokeEnd(e,true))endDrag(e)});
canvas.addEventListener('lostpointercapture',e=>{if(fingers.has(e.pointerId))touchEnd(e,true);else if(!wallStrokeEnd(e,true))endDrag(e)});
canvas.addEventListener('pointerleave',()=>{if(!drag&&!fingers.size)hover=-1});
canvas.addEventListener('wheel',e=>{e.preventDefault();zoomAt(Math.exp(-e.deltaY*.0015),...pointer(e))},{passive:false});
window.addEventListener('blur',()=>{fingers.clear();touchMoved=false;touchStart=null;touchTwist=0;touchRotating=false;drag=null;wallStroke=null;cancelWallGuestQueue();canvas.classList.remove('dragging');hover=-1});
const keys=new Set(),cameraKeys=new Set(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','q','e','r','f','home','+','=','-']);
window.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;let k=e.key.toLowerCase();if(k==='escape'){clearFieldSelection();return}if(!cameraKeys.has(k))return;e.preventDefault();if(k==='home'){resetCamera();return}if(['+','=','-'].includes(k)){if(!e.repeat)zoomAt(k==='-'?.85:1.18);return}keys.add(k)});window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>keys.clear());
function cameraStep(dt){let speed=420*dt,turn=1.6*dt,tilt=.9*dt;let has=(...k)=>k.some(v=>keys.has(v));let dx=(Number(has('a','arrowleft'))-Number(has('d','arrowright')))*speed,dy=(Number(has('w','arrowup'))-Number(has('s','arrowdown')))*speed;if(dx||dy)pan(dx,dy);let a=(Number(has('e'))-Number(has('q')))*turn,b=(Number(has('r'))-Number(has('f')))*tilt;if(a||b)orbit(a,b)}
$('camReset').onclick=()=>{battleCameraPreset='close';resetCamera()};const camFit=document.createElement('button');camFit.id='camFit';camFit.className='action';camFit.type='button';camFit.onclick=toggleBattleCameraPreset;$('camReset').after(camFit);document.querySelectorAll('[data-cam]').forEach(b=>b.onclick=()=>{let k=b.dataset.cam;if(k==='left'||k==='right')orbit(k==='left'?-Math.PI/8:Math.PI/8,0);else if(k==='up'||k==='down')orbit(0,k==='up'?.14:-.14);else zoomAt(k==='in'?1.2:1/1.2)});cameraHUD();
// Resize before the next paint, including layout changes that do not fire window.resize.
const battleViewportObserver=new ResizeObserver(()=>resizeBattleViewport());battleViewportObserver.observe($('battlefield'));window.addEventListener('resize',()=>resizeBattleViewport());resizeBattleViewport();

(function mobileCameraOverlay(){
 const field=document.getElementById('battlefield');
 if(!field)return;
 const style=document.createElement('style');
 style.textContent='.mobile-camera-toggle{display:none}.mobile-camera-overlay{display:none}@media(pointer:coarse),(max-width:760px){.mobile-camera-overlay{position:absolute;top:8px;right:8px;z-index:12;display:grid;grid-template-columns:repeat(2,36px);gap:4px;touch-action:none}.mobile-camera-overlay button{width:36px;height:36px;padding:0;border:1px solid #a39270;border-radius:7px;background:#171b20db;color:#f2dfb5;font-size:19px;line-height:1;touch-action:none}.mobile-camera-overlay button:active{background:#65543a}}';
 document.head.append(style);
 if(getComputedStyle(field).position==='static')field.style.position='relative';
 const panel=document.createElement('div');panel.className='mobile-camera-overlay';
 const toggle=document.createElement('button');toggle.type='button';toggle.className='mobile-camera-toggle';toggle.textContent='Camera';toggle.setAttribute('aria-expanded','false');toggle.addEventListener('click',e=>{e.stopPropagation();const open=panel.classList.toggle('camera-expanded');toggle.textContent=open?'× Camera':'Camera';toggle.setAttribute('aria-expanded',String(open))});panel.append(toggle);
 for(const [symbol,title,action] of [['↶','Rotate left (Q)',()=>orbit(-Math.PI/12,0)],['↷','Rotate right (E)',()=>orbit(Math.PI/12,0)],['↑','Tilt up (R)',()=>orbit(0,.12)],['↓','Tilt down (F)',()=>orbit(0,-.12)],['+','Zoom in',()=>zoomAt(1.3)],['−','Zoom out',()=>zoomAt(1/1.3)],['⌂','Reset camera',()=>{battleCameraPreset='close';resetCamera()}],['FIT','Fit island',toggleBattleCameraPreset]]){
  const b=document.createElement('button');b.type='button';b.textContent=symbol;b.title=title;b.setAttribute('aria-label',title);if(symbol==='FIT'){b.id='mobileCamFit';b.style.fontSize='11px';b.style.fontWeight='bold'}b.addEventListener('click',e=>{e.stopPropagation();action()});panel.append(b);
 }
 field.append(panel);cameraHUD();
})();

