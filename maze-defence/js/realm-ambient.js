/* Aetheris living lobby artwork. Decorative only: no game-state or input hooks. */
(() => {
  'use strict';
  const backdrop = document.getElementById('realmHallBackdrop');
  if (!backdrop || backdrop.querySelector('.realm-ambient-canvas')) return;
  const body = document.body;
  const canvas = document.createElement('canvas');
  canvas.className = 'realm-ambient-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.hidden = true;
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;
  backdrop.appendChild(canvas);
  body.classList.add('realm-ambient-ready');

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const coarse = window.matchMedia('(pointer: coarse)');
  const panels = {
    aetheris: backdrop.querySelector('.realm-hall-gold'),
    abyss: backdrop.querySelector('.realm-hall-purple'),
    aeternum: backdrop.querySelector('.realm-hall-blue')
  };
  const W = 1512, H = 1040, TAU = Math.PI * 2;
  let realm = '', switchedAt = 0, frame = 0, lastFrame = 0;
  let sceneTime = 0, view = null, dirty = true;
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const lerp = (a,b,t) => a+(b-a)*t;
  const smooth = t => { t=clamp(t,0,1); return t*t*(3-2*t); };
  const rand = i => { const x = Math.sin(i*127.1+311.7)*43758.5453; return x-Math.floor(x); };
  const wrap = (x,n) => ((x%n)+n)%n;
  const activeRealm = () => {
    if (!body.classList.contains('in-lobby') || body.classList.contains('cinematic-front-active')) return '';
    if (body.classList.contains('in-realm-home')) {
      const choice = body.dataset.realmPreview;
      return Object.prototype.hasOwnProperty.call(panels, choice) ? choice : 'aetheris';
    }
    return body.classList.contains('in-abyss') ? 'abyss' :
      body.classList.contains('in-aeternum') ? 'aeternum' : 'aetheris';
  };
  // Bounding polygons on the four painted cascade faces. Work in shared artwork
  // coordinates, so cover cropping never detaches the effects from the picture.
  const falls = [
    [[587,472],[670,470],[660,506],[581,509]],
    [[536,548],[609,547],[590,587],[534,585]],
    [[457,643],[521,645],[503,684],[454,685]],
    [[376,753],[437,752],[428,775],[373,775]]
  ];
  const foam = [[615,514,37,7],[557,594,26,7],[471,696,26,6],[402,789,20,5]];
  const torches = [[767,523],[817,535]];
  const crystals = [[1082,222,17],[972,581,17],[923,803,17],[1133,1005,14],[1292,793,11]];
  const snow = Array.from({length:70}, (_,i)=>({
    x:rand(i+9), y:rand(i+276), speed:12+rand(i+113)*28,
    size:.65+rand(i+90)*1.55, phase:rand(i+47)*TAU, alpha:.22+rand(i+330)*.38
  }));
  const embers = Array.from({length:24}, (_,i)=>({
    x:rand(i+923), y:rand(i+271), speed:9+rand(i+111)*16,
    size:.75+rand(i+393)*1.2, phase:rand(i+602)*TAU
  }));
  // One tiny reusable feathered sprite for soft, inexpensive ground/sky mist.
  function mistSprite() {
    const s = document.createElement('canvas');
    s.width=192; s.height=64;
    const m=s.getContext('2d');
    if (!m) return null;
    [[45,30,34],[83,25,38],[121,31,32],[153,34,25]].forEach(([x,y,r])=>{
      const g=m.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,'rgba(230,242,255,.47)');
      g.addColorStop(.55,'rgba(230,242,255,.19)');
      g.addColorStop(1,'rgba(230,242,255,0)');
      m.fillStyle=g; m.fillRect(x-r,y-r,r*2,r*2);
    });
    return s;
  }
  const mist = mistSprite();

  function readView() {
    const r=backdrop.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return false;
    const w=r.width, h=r.height;
    // Limit compositor memory and paint area on high-DPI mobile devices.
    const density=Math.min(window.devicePixelRatio||1,1.3,Math.sqrt(1050000/(w*h)));
    const pw=Math.max(1,Math.round(w*density)), ph=Math.max(1,Math.round(h*density));
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width=pw; canvas.height=ph;
    }
    const crops={};
    for (const [key,panel] of Object.entries(panels)) {
      if (!panel) continue;
      const style=getComputedStyle(panel);
      const pct=str=>{
        const n=parseFloat(str);
        return Number.isFinite(n) && str.includes('%') ? n/100 : .5;
      };
      const x=pct(style.backgroundPositionX), y=pct(style.backgroundPositionY);
      const sourceW=key==='aetheris'?1513:1512;
      const scale=Math.max(w/sourceW,h/H);
      crops[key]={x:(w-sourceW*scale)*x,y:(h-H*scale)*y,scale};
    }
    view={w,h,dx:pw/w,dy:ph/h,crops,small:coarse.matches||w<760};
    dirty=false;
    return true;
  }
  function sceneTransform(key) {
    const p=view.crops[key];
    if (!p) return false;
    ctx.setTransform(view.dx*p.scale,0,0,view.dy*p.scale,view.dx*p.x,view.dy*p.y);
    return true;
  }
  function screenTransform() {
    ctx.setTransform(view.dx,0,0,view.dy,0,0);
  }
  function clear() {
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,canvas.width,canvas.height);
  }
  function radial(x,y,r,color,alpha) {
    ctx.save();
    ctx.globalAlpha *= alpha;
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(.35,color.replace(/,[^,]+\)$/ ,',.35)'));
    g.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
    ctx.restore();
  }
  function pathPoly(p) {
    ctx.beginPath();ctx.moveTo(...p[0]);
    for (let i=1;i<p.length;i++) ctx.lineTo(...p[i]);
    ctx.closePath();
  }
  function water(t,key) {
    const color=key==='abyss'?'#efcaff':'#d5fcff';
    falls.forEach((p,j)=>{
      ctx.save();pathPoly(p);ctx.clip();
      for(let i=0;i<9;i++){
        const phase=wrap(t*(.52+rand(i+j*31)*.33)+rand(i+j*19),1);
        const across=(i+.35+rand(i+j*12)*.3)/9;
        const a=[lerp(p[0][0],p[1][0],across),lerp(p[0][1],p[1][1],across)];
        const b=[lerp(p[3][0],p[2][0],across),lerp(p[3][1],p[2][1],across)];
        const end=Math.min(1,phase+.21+rand(i+24)*.18);
        ctx.strokeStyle=color;ctx.lineWidth=.7+rand(i+15)*1.2;
        ctx.globalAlpha=.12+.25*Math.sin(Math.PI*phase);
        ctx.beginPath();ctx.moveTo(lerp(a[0],b[0],phase),lerp(a[1],b[1],phase));
        ctx.lineTo(lerp(a[0],b[0],end),lerp(a[1],b[1],end));ctx.stroke();
      }
      ctx.restore();
      const [x,y,rx,ry]=foam[j];
      ctx.save();ctx.lineCap='round';ctx.strokeStyle=color;
      for(let i=0;i<5;i++){
        const f=wrap(t*.63+rand(i+75+j*7),1);
        const a=rand(i+7*j+51)*2-1;
        const px=x+a*rx*.83, py=y+(f-.5)*ry;
        ctx.globalAlpha=.27*Math.sin(f*Math.PI);
        ctx.lineWidth=.7+rand(i+j*4)*.7;
        ctx.beginPath();ctx.moveTo(px-3-f*3,py);ctx.lineTo(px+3+f*5,py-.5);ctx.stroke();
      }
      ctx.restore();
    });
  }
  function atmosphericMist(t,key) {
    if(!mist)return;
    // Low atmospheric veil over the distant ridgelines, not the menu buttons.
    const groups=key==='abyss'?
      [[245,267,370,62,.22],[663,310,390,90,.18],[1130,245,400,67,.14]]:
      key==='aeternum'?[[170,261,390,65,.18],[660,308,450,70,.19],[1110,220,490,70,.14]]:
      [[150,135,340,65,.16],[640,265,380,70,.18],[1070,265,370,65,.17]];
    groups.forEach(([x,y,w,h,a],i)=>{
      const shift=Math.sin(t*.085+i*1.9)*70;
      ctx.save();ctx.globalAlpha *= a*(.72+.28*Math.sin(t*.12+i));
      ctx.drawImage(mist,x+shift-w/2,y-h/2,w,h);ctx.restore();
    });
  }
  function birds(t) {
    // A small flock passes every half minute; no constantly busy sky.
    const journey=wrap(t,36);
    if(journey>17)return;
    const fade=smooth(journey/2)*smooth((17-journey)/2);
    const x=-60+journey*94, y=147+Math.sin(journey*.26)*21;
    ctx.save();ctx.strokeStyle='#3b4855';ctx.lineWidth=1.4;ctx.lineCap='round';
    for(let i=0;i<4;i++){
      const px=x-i*18, py=y+(i%2===0?0:10)+i*3;
      const span=4.4+rand(i+85)*2, flap=Math.sin(t*5.8+i*1.6)*2.3;
      ctx.globalAlpha=.64*fade;
      ctx.beginPath();ctx.moveTo(px-span,py-1-flap);
      ctx.quadraticCurveTo(px-span*.57,py-2,px,py+1);
      ctx.quadraticCurveTo(px+span*.57,py-2,px+span,py-1-flap);ctx.stroke();
    }ctx.restore();
  }
  function lights(t,key) {
    if(key==='abyss'){
      crystals.forEach(([x,y,r],i)=>{
        const power=.2+.13*Math.sin(t*1.34+i*1.6);
        radial(x,y,r,'rgba(210,111,255,.75)',power);
      });
    }
    torches.forEach(([x,y],i)=>{
      const flicker=.42+.11*Math.sin(t*5.9+i)+.07*Math.sin(t*11.3+i*2);
      radial(x,y,13,key==='abyss'?'rgba(217,126,255,.8)':'rgba(255,188,70,.8)',flicker);
    });
  }
  function particles(t,key) {
    screenTransform();
    const {w,h,small}=view;
    if(key==='aeternum'){
      ctx.save();ctx.fillStyle='#f3faff';
      const n=small?38:snow.length;
      for(let i=0;i<n;i++){
        const s=snow[i], x=wrap(s.x*(w+36)+Math.sin(t*.53+s.phase)*16+t*4,w+36)-18;
        const y=wrap(s.y*(h+30)+t*s.speed,h+30)-15;
        ctx.globalAlpha=s.alpha;ctx.beginPath();ctx.arc(x,y,s.size,0,TAU);ctx.fill();
      }
      ctx.restore();
    }else if(key==='abyss'){
      ctx.save();ctx.fillStyle='#daa4ff';
      const n=small?12:embers.length;
      for(let i=0;i<n;i++){
        const s=embers[i], x=wrap(s.x*w+Math.sin(t*.31+s.phase)*20,w);
        const y=h-wrap(s.y*h+t*s.speed,h*.85);
        ctx.globalAlpha=.12+.22*(.5+.5*Math.sin(t*1.9+s.phase));
        ctx.beginPath();ctx.arc(x,y,s.size*.8,0,TAU);ctx.fill();
      }ctx.restore();
    }
  }
  function drawRealm(key,alpha,t) {
    if(alpha<.01||!sceneTransform(key))return;
    ctx.save();ctx.globalAlpha=alpha;
    // Sub-effects set their own opacities: render at their native strength
    // and fade the whole canvas on realm changes for a clean crossfade.
    // Artwork itself is separately crossfaded by CSS.
    atmosphericMist(t,key);
    water(t,key);
    if(key==='aetheris')birds(t);
    lights(t,key);particles(t,key);
    ctx.restore();
  }
  function tick(now) {
    frame=0;
    if(!realm || document.hidden || motion.matches) return;
    const interval=(view?.small||coarse.matches)?1000/20:1000/26;
    if(!lastFrame||now-lastFrame>=interval-1){
      const dt=lastFrame?Math.min((now-lastFrame)/1000,.08):0;
      lastFrame=now;sceneTime+=dt;
      if(dirty||!view){if(!readView()){frame=requestAnimationFrame(tick);return;}}
      clear();
      const mix=smooth((now-switchedAt)/740);
      // The receiving realm's effect gently fades in; no wrong-colour particles
      // linger on the new image. Use element opacity for a single compositor fade.
      canvas.style.opacity=String(mix);
      drawRealm(realm,1,sceneTime);
    }
    frame=requestAnimationFrame(tick);
  }
  function stop() {
    if(frame)cancelAnimationFrame(frame);
    frame=0;lastFrame=0;realm='';canvas.hidden=true;clear();
  }
  function sync() {
    const next=activeRealm();
    if(!next||document.hidden||motion.matches){stop();return;}
    if(next!==realm){
      realm=next;switchedAt=performance.now();
      dirty=true;canvas.style.opacity='0';
    }
    canvas.hidden=false;
    if(!frame){lastFrame=0;frame=requestAnimationFrame(tick);}
  }
  new MutationObserver(sync).observe(body,{attributes:true,attributeFilter:['class','data-realm-preview']});
  const resize=()=>{dirty=true;sync();};
  window.addEventListener('resize',resize,{passive:true});
  document.addEventListener('visibilitychange',sync);
  if(motion.addEventListener)motion.addEventListener('change',sync);
  else if(motion.addListener)motion.addListener(sync);
  if(coarse.addEventListener)coarse.addEventListener('change',resize);
  sync();
})();
