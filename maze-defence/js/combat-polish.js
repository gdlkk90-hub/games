// Bounded cosmetic events; actual HP and gold remain authoritative in combat.js.
let floatingNotices=[];let damageNumbersEnabled=!document.documentElement.classList.contains('aetheris-mobile');try{const saved=localStorage.getItem('aetheris-damage-numbers');if(saved==='on'||saved==='off')damageNumbersEnabled=saved==='on'}catch(_){}
function initDamageNumbers(){const b=$('damageNumbersToggle');if(!b)return;const paint=()=>{b.checked=damageNumbersEnabled};paint();b.onchange=()=>{damageNumbersEnabled=b.checked;try{localStorage.setItem('aetheris-damage-numbers',damageNumbersEnabled?'on':'off')}catch(_){}if(!damageNumbersEnabled){floatingNotices=floatingNotices.filter(n=>n.kind!=='damage');for(const e of enemies){e.floatDamage=0;e.floatCritical=false}}}}
// Visual-only scale: keep hitboxes, movement, targeting and rewards authoritative.
function enemyVisualMultiplier(e){
 const d=species[e.kind];
 if(e.boss||d?.boss)return 1.24;
 return (d?.hitbox?.height??34)<=22?1.56:1.50;
}
// A tiny damped squash on impact gives the larger models a hand-painted toy-like
// spring without interfering with their actual skeletal animation or hitbox.
function enemyVisualSquash(e,clock=fxTime){
 if(e.deadAt!==undefined||!Number.isFinite(e.hitAt))return 0;
 const p=(clock-e.hitAt)/.25;if(p<0||p>=1)return 0;
 const strength=Math.max(0,Math.min(1,e.hitPower||0));
 const amount=(e.boss||species[e.kind]?.boss) ? .035 : .065;
 return amount*strength*(1-p)*Math.cos(p*Math.PI*1.8);
}
function enemyVisualHeight(e,pad=5){
 return ((species[e.kind]?.hitbox?.height??34)+(airborne(e)?9*enemyScale(e):0))*enemyVisualMultiplier(e)+pad;
}
function floatNotice(x,y,z,label,color,kind='damage'){if(kind==='damage'&&!damageNumbersEnabled)return;
 if(floatingNotices.length>=180)floatingNotices.shift();
 floatingNotices.push({x,y,z,label,color,kind,born:fxTime,ttl:kind==='promotion'?1.8:kind==='gold'?1.2:.85});
}
// Construction feedback uses wall-clock time and never mutates authoritative tower stats.
let constructionNotices=[];const constructionVisuals=new WeakMap();
function constructionDuration(kind,type){return type==='wall'?330:defs[type]?.trap?300:kind==='upgrade'?760:900}
function constructionNotice(i,kind,t){
 if(typeof vsSilent==='function'&&vsSilent())return;
 const n={i,kind,t,board:grid,born:performance.now(),duration:constructionDuration(kind,t.type)};
 constructionVisuals.set(t,n);if(constructionNotices.length>=32)constructionNotices.shift();constructionNotices.push(n);
}
function constructionVisualFor(t,i,now){const n=constructionVisuals.get(t);return n&&n.board===grid&&n.i===i&&now-n.born<n.duration?n:null}
// Exaggerated but bounded squash-and-stretch keyframes. All curves end at rest.
const constructionSpringCurves={
 low:[[0,.76,.16,0],[.40,1.025,1.13,0],[.67,1.025,.94,0],[.85,1,1.035,0],[1,1,1,0]],
 whole:[[0,.38,.10,0],[.20,.72,.36,0],[.43,1.14,1.23,.045],[.64,1.12,.88,0],[.82,.99,1.08,.018],[1,1,1,0]],
 wholeUpgrade:[[0,.67,.58,0],[.42,1.13,1.24,.035],[.64,1.12,.89,0],[.82,.99,1.08,.015],[1,1,1,0]],
 foundation:[[0,.53,.09,0],[.21,.88,.32,0],[.43,1.105,1.17,0],[.65,1.07,.88,0],[.82,.995,1.07,0],[1,1,1,0]],
 body:[[0,.34,.075,0],[.20,.72,.32,0],[.43,1.135,1.25,.035],[.63,1.14,.89,0],[.81,.99,1.075,.012],[1,1,1,0]],
 bodyUpgrade:[[0,.62,.58,0],[.21,.82,.76,0],[.43,1.135,1.25,.035],[.63,1.14,.89,0],[.81,.99,1.075,.012],[1,1,1,0]],
 weapon:[[0,.30,.15,0],[.20,.66,.42,.10],[.43,1.16,1.27,.145],[.64,1.19,.86,0],[.82,.98,1.10,.035],[1,1,1,0]],
 finish:[[0,1,1,0],[.29,1.12,.89,0],[.61,.985,1.12,.01],[.84,1.025,.97,0],[1,1,1,0]]
};
function constructionSpringPose(progress,keyframes){
 const p=Math.max(0,Math.min(1,progress));
 if(p>=1)return {x:1,y:1,lift:0};
 let i=1;while(i<keyframes.length-1&&p>keyframes[i][0])i++;
 const a=keyframes[i-1],b=keyframes[i],v=(p-a[0])/(b[0]-a[0]),u=v*v*(3-2*v),lerp=(x,y)=>x+(y-x)*u;
 return {x:lerp(a[1],b[1]),y:lerp(a[2],b[2]),lift:lerp(a[3],b[3])};
}
function battleConstructionPose(progress,kind='build',type=''){
 const low=type==='wall'||!!defs[type]?.trap;
 return constructionSpringPose(progress,low?constructionSpringCurves.low:kind==='upgrade'?constructionSpringCurves.wholeUpgrade:constructionSpringCurves.whole);
}
// Assemble individual parts from the ground up, then bounce the complete tower once.
function stagedConstructionPose(progress,stage,kind='build'){
 const upgrade=kind==='upgrade',p=Math.max(0,Math.min(1,progress));
 if(p===1||upgrade&&stage==='foundation')return {visible:true,x:1,y:1,lift:0};
 const window=upgrade?(stage==='body'?[0,.53]:[.43,.77]):stage==='foundation'?[0,.30]:stage==='body'?[.20,.61]:[.50,.77];
 const u=(p-window[0])/(window[1]-window[0]);
 if(u<0)return {visible:false,x:1,y:1,lift:0};
 const curve=upgrade&&stage==='body'?constructionSpringCurves.bodyUpgrade:constructionSpringCurves[stage];
 return {visible:true,...constructionSpringPose(u,curve)};
}
function towerAssemblyFinishPose(progress){
 const p=Math.max(0,Math.min(1,progress));
 if(p<=.78||p>=1)return {x:1,y:1,lift:0};
 return constructionSpringPose((p-.78)/.22,constructionSpringCurves.finish);
}
function constructionEffects(emit){
 const now=performance.now();constructionNotices=constructionNotices.filter(n=>n.board===grid&&grid[n.i]===n.t&&now-n.born<Math.max(720,n.duration));
 if(typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const low=typeof graphicsChoice!=='undefined'&&graphicsChoice==='low',recent=constructionNotices.slice(low?-10:-22);
 for(const n of recent){
  const p=Math.max(0,Math.min(1,(now-n.born)/720)),fade=1-p,[x,y]=center(n.i),upgrade=n.kind==='upgrade',wall=n.t.type==='wall',scale=wall?.78:1,clr=upgrade?'#f3d28b':'#c8be99',radius=S*scale*(.21+.46*(1-Math.pow(1-p,3)));
  if(p<.70)emit('ring',x,y,2.2,radius,.3+fade*1.05,radius,clr,0,0,1);
  const count=low?3:wall?4:upgrade?7:8;
  for(let j=0;j<count;j++){
   const theta=j*2.399+n.i*.73,dist=S*scale*(.18+.41*p)*(1+.10*Math.sin(j)),z=S*(.035+Math.sin(Math.PI*p)*(.12+.035*(j%3))),size=S*(wall?.022:.030)*fade*(.8+.13*(j%3));
   if(upgrade)emit('glowRod',x+Math.cos(theta)*dist,y+Math.sin(theta)*dist,z,Math.max(.12,size*.55),Math.max(.3,size*2.5),Math.max(.12,size*.55),j%2?'#eed3a0':'#fff1c7',Math.cos(theta),Math.sin(theta),.8);
   else emit('solid',x+Math.cos(theta)*dist,y+Math.sin(theta)*dist,z,Math.max(.10,size),Math.max(.10,size*.75),Math.max(.10,size),j%2?'#b6a78a':'#8b8979',Math.cos(theta),Math.sin(theta),.8);
   if(!low&&!upgrade&&j%2===0&&p<.62){const s=S*.065*(.65+p)*fade;emit('smoke',x+Math.cos(theta)*dist*.84,y+Math.sin(theta)*dist*.84,2+S*.12*p,s,s*.66,s,'#c1b59b',0,0,1)}
  }
  if(Number.isFinite(n.headHeight)){
   const q=(now-n.born)/n.duration,start=upgrade?.58:.64,k=(q-start)/(.82-start);
   if(k>=0&&k<1){const fade=1-k,dist=S*(.10+.21*k),size=S*.026*fade;
    for(let j=0;j<(low?2:4);j++){const a=j*Math.PI*.5+n.i*.73;emit('glowRod',x+Math.cos(a)*dist,y+Math.sin(a)*dist,n.headHeight+S*.06*k,Math.max(.1,size),Math.max(.1,size*2.5),Math.max(.1,size),'#ffdc96',Math.cos(a),Math.sin(a),.8)}
   }
  }
  if(!wall&&!defs[n.t.type]?.trap){
   const q=(now-n.born)/n.duration,k=(q-.78)/.22;
   if(k>=0&&k<1){const f=1-k,r=S*(.26+.39*k);emit('ring',x,y,2.5,r,.30+.90*f,r,'#e9d3a5',0,0,1);
    for(let j=0;j<(low?2:4);j++){const a=j*Math.PI*.5+n.i*.73,dist=S*(.26+.19*k),d=S*.038*f;emit('smoke',x+Math.cos(a)*dist,y+Math.sin(a)*dist,2+S*.05*k,Math.max(.1,d*1.5),Math.max(.1,d),Math.max(.1,d*1.5),'#b8af9a',0,0,1)}
   }
  }
  if(upgrade&&!low&&p<.36)emit('ring',x,y,S*.34*p+3,radius*.73,.38+fade*.45,radius*.73,'#ffe6aa',0,0,1);
 }
}
function noticeDamage(e,n,critical=false){if(!damageNumbersEnabled||n<=0)return;e.floatDamage=(e.floatDamage||0)+n;e.floatCritical=!!(e.floatCritical||critical)}
function flushDamage(e,force=false){
 if(!damageNumbersEnabled){e.floatDamage=0;e.floatCritical=false;return}
 if(!e.floatDamage||(!force&&fxTime-(e.floatLast??-1)<.23))return;
 const n=Math.round(e.floatDamage);if(n>0){const critical=!!e.floatCritical;floatNotice(e.x,e.y,enemyVisualHeight(e,8),(critical?'✦ ':'')+String(n),critical?'#ffda81':'#f6e6d1');e.floatLast=fxTime}
 if(n>0||force){e.floatDamage=0;e.floatCritical=false}
}
// HUD elements are positioned in battlefield space, then drawn in screen pixels.
// Measure once per frame after the camera/flat-view transforms are applied.
let combatHudScale={x:1,y:1};
function prepareCombatHud(){
 const canvas=ctx.canvas,m=ctx.getTransform();
 const width=canvas.clientWidth||canvas.width,height=canvas.clientHeight||canvas.height;
 combatHudScale={x:Math.max(.001,Math.hypot(m.a,m.b)*width/Math.max(1,canvas.width)),y:Math.max(.001,Math.hypot(m.c,m.d)*height/Math.max(1,canvas.height))};
}
function hudClamp(v,min,max){return Math.max(min,Math.min(max,v))}
function withCombatHud(x,y,paint){
 ctx.save();ctx.translate(x,y);ctx.scale(1/combatHudScale.x,1/combatHudScale.y);
 try{paint()}finally{ctx.restore()}
}
function drawCompactHealthBar(x,y,hp,width=22,boss=false,shield=0,shieldAge=Infinity){
 const fraction=hudClamp(hp,0,1),w=hudClamp(width*combatHudScale.x*.80,boss?15:9,boss?36:26),h=hudClamp((boss?4.3:3.3)*Math.sqrt(combatHudScale.y),boss?2.8:2.2,boss?4.5:3.5),border=.75;
 withCombatHud(x,y,()=>{
  rect(-w/2-border,-border,w+2*border,h+2*border,boss?'#bda777':'#19221e');
  rect(-w/2,0,w,h,'#252a2b');
  if(fraction>0)rect(-w/2,0,w*fraction,h,fraction<.2?'#e68370':fraction<.45?'#dfbe75':'#a4d88e');
  if(shield>0){rect(-w/2-border,h+1,w+2*border,2.8,'#142730');rect(-w/2,h+1.5,w*hudClamp(shield,0,1),1.8,'#8ddafa')}
  if(shieldAge>=0&&shieldAge<.42){ctx.globalAlpha=1-shieldAge/.42;ctx.strokeStyle='#a6e4ff';ctx.lineWidth=.7;const grow=shieldAge*4;ctx.strokeRect(-w/2-1-grow,-1-grow,w+2+grow*2,h+2+grow*2)}
 });
}
function drawEnemyVitals(e,x,y,width){
 const boss=!!(e.boss||species[e.kind]?.boss),hp=e.hp/Math.max(1,e.max),shield=e.shieldUntil&&e.shieldUntil<=fxTime?0:Math.max(0,e.shield||0);
 drawCompactHealthBar(x,y,hp,width*(boss?1.25:1),boss,shield/Math.max(1,e.max),fxTime-(e.shieldBreakAt??-Infinity));
}
function rankPromotion(t,before){const after=towerRank(t);if(after===before)return;const i=grid.indexOf(t);if(i<0)return;const [x,y]=center(i);t.promotedAt=fxTime;floatNotice(x,y,Math.max(30,modelHeight(t))+8,after.name.toUpperCase(),after.name==='Elite'?'#ffe49c':'#e5bd79','promotion')}
function deathStyle(e){
 const label=String(species[e.kind]?.name||e.kind).toLowerCase(),kind=String(e.kind).toLowerCase();
 if(['infantry','skeleton'].includes(kind)||(!e.flying&&/skeleton|skeletal/.test(label)))return 'bones';
 if(['frost','arcane','titan','siegegolem'].includes(kind)||/golem/.test(label))return 'stone';
 return null;
}
function deathPieces(e,time,emit){
 const kind=deathStyle(e),age=time-e.deadAt;if(!kind||age<.14||age>1.45)return;
 const p=Math.max(0,age-.14),scale=enemyScale(e)*enemyVisualMultiplier(e),color=kind==='bones'?'#ddd2b4':species[e.kind].color,fade=Math.max(.05,1-Math.max(0,p-.85)/.46),count=typeof graphicsChoice!=='undefined'&&graphicsChoice==='low'?(kind==='bones'?4:5):kind==='bones'?9:12;
 for(let j=0;j<count;j++){let a=j*2.399+e.progress*.8,v=(6+(j%4)*3)*scale,r=v*Math.min(p,.72),x=e.x+Math.cos(a)*r,y=e.y+Math.sin(a)*r,z=Math.max(2*scale,(kind==='bones'?12:18)*scale+(10+j%4*4)*p-48*p*p),size=(kind==='bones'?1.1:2.8)*scale*fade;
  if(kind==='bones'&&j!==0){let len=(4+j%3*2)*scale*fade,dx=Math.cos(a+p*4),dy=Math.sin(a+p*4);emit('shaft',x,y,z,size,len,size,color,dx,dy,.12);for(const sign of [-1,1])emit('solid',x+sign*dx*len*.42,y+sign*dy*len*.42,z,size*1.3,size*1.3,size*1.3,color,0,0,1)}
  else emit('solid',x,y,z,size*(j===0?1.4:1),size*1.2,size,color,Math.sin(a),Math.cos(a),.7)
 }
}
function drawBattleNotices(flat=false){
 const project=flat?(x,y,z)=>[x,y-z*.65]:P;
 // Draw projected fragment silhouettes on the classic and top-down renderer.
 if(flat||!web3D)constructionEffects((kind,x,y,z,sx,sy,sz,color)=>{const [a,b]=project(x,y,z);ctx.save();ctx.globalAlpha=kind==='ring'?.48:kind==='smoke'?.16:.76;if(kind==='ring'){ctx.strokeStyle=color;ctx.lineWidth=Math.max(.7,sy);ctx.beginPath();ctx.ellipse(a,b,sx,flat?sx:sx*.52,0,0,Math.PI*2);ctx.stroke()}else circle(a,b,Math.max(.2,sx),color);ctx.restore()});
 if(flat||!web3D)for(const e of fallen)deathPieces(e,fxTime,(kind,x,y,z,sx,sy,sz,c,dx,dy,dz)=>{const [a,b]=project(x,y,z);ctx.globalAlpha=.9;if(kind==='shaft'){const u=project(x+dx*sy*.5,y+dy*sy*.5,z),v=project(x-dx*sy*.5,y-dy*sy*.5,z);line([u,v],c,Math.max(1,sx*1.5))}else circle(a,b,Math.max(1,sx*.85),c)});
 for(const e of enemies){if(!(e.groundedUntil>fxTime))continue;const r=Math.max(6,enemyRadius(e)*1.1);for(let j=0;j<8;j++){const a=j*Math.PI/4;const [x,y]=project(e.x+Math.cos(a)*r,e.y+Math.sin(a)*r,4+j%2*2);ctx.strokeStyle='#c5b0ff';ctx.lineWidth=1.6;ctx.beginPath();ctx.ellipse(x,y,3.8,2.4,a,0,Math.PI*2);ctx.stroke()}}
 for(const n of floatingNotices){if(n.kind==='damage'&&!damageNumbersEnabled)continue;const age=fxTime-n.born,p=Math.max(0,age/n.ttl);if(p>=1)continue;const [x,y]=project(n.x,n.y,n.z);withCombatHud(x,y,()=>{ctx.globalAlpha=Math.min(1,(1-p)*3);const size=n.kind==='promotion'?11:n.kind==='gold'?10:hudClamp(11*Math.sqrt(combatHudScale.x),9,12);ctx.font='600 '+size+'px system-ui';ctx.textAlign='center';ctx.lineWidth=1.5;ctx.lineJoin='round';ctx.strokeStyle='#172018';const lift=4+age*17;ctx.strokeText(n.label,0,-lift);ctx.fillStyle=n.color;ctx.fillText(n.label,0,-lift)})}
 ctx.globalAlpha=1;
}






