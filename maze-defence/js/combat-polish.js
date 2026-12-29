// Bounded cosmetic events; actual HP and gold remain authoritative in combat.js.
let floatingNotices=[];let damageNumbersEnabled=!document.documentElement.classList.contains('aetheris-mobile');try{const saved=localStorage.getItem('aetheris-damage-numbers');if(saved==='on'||saved==='off')damageNumbersEnabled=saved==='on'}catch(_){}
function initDamageNumbers(){const b=$('damageNumbersToggle');if(!b)return;const paint=()=>{b.checked=damageNumbersEnabled};paint();b.onchange=()=>{damageNumbersEnabled=b.checked;try{localStorage.setItem('aetheris-damage-numbers',damageNumbersEnabled?'on':'off')}catch(_){}if(!damageNumbersEnabled){floatingNotices=floatingNotices.filter(n=>n.kind!=='damage');for(const e of enemies){e.floatDamage=0;e.floatCritical=false}}}}
function floatNotice(x,y,z,label,color,kind='damage'){if(kind==='damage'&&!damageNumbersEnabled)return;
 if(floatingNotices.length>=180)floatingNotices.shift();
 floatingNotices.push({x,y,z,label,color,kind,born:fxTime,ttl:kind==='promotion'?1.8:kind==='gold'?1.2:.85});
}
// Use a local wall-clock so construction feedback finishes while the game is paused.
let constructionNotices=[];
function constructionNotice(i,kind,t){if(typeof vsSilent==='function'&&vsSilent())return;if(constructionNotices.length>=24)constructionNotices.shift();constructionNotices.push({i,kind,t,board:grid,born:performance.now()})}
function constructionEffects(emit){const now=performance.now();constructionNotices=constructionNotices.filter(n=>n.board===grid&&grid[n.i]===n.t&&now-n.born<850);if(typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;for(const n of constructionNotices){const p=(now-n.born)/850,[x,y]=center(n.i),r=8+S*.38*p,fade=1-p,c=n.kind==='upgrade'?'#e8ca82':'#c3d9b3';emit('ring',x,y,2.7,r,Math.max(.2,fade*.85),r,c,0,0,1);for(let j=0;j<(n.kind==='upgrade'?5:3);j++){const a=j*2.399+n.i;emit('glow',x+Math.cos(a)*r*.72,y+Math.sin(a)*r*.72,3+17*p,fade*.7+.1,fade*.7+.1,fade*.7+.1,c,0,0,1)}}}
function noticeDamage(e,n,critical=false){if(!damageNumbersEnabled||n<=0)return;e.floatDamage=(e.floatDamage||0)+n;e.floatCritical=!!(e.floatCritical||critical)}
function flushDamage(e,force=false){
 if(!damageNumbersEnabled){e.floatDamage=0;e.floatCritical=false;return}
 if(!e.floatDamage||(!force&&fxTime-(e.floatLast??-1)<.23))return;
 const n=Math.round(e.floatDamage);if(n>0){const critical=!!e.floatCritical;floatNotice(e.x,e.y,species[e.kind].hitbox.height+8+(airborne(e)?9*enemyScale(e):0),(critical?'✦ ':'')+String(n),critical?'#ffda81':'#f6e6d1');e.floatLast=fxTime}
 if(n>0||force){e.floatDamage=0;e.floatCritical=false}
}
// Compact vitals shared by the top-down, classic and WebGL overlay renderers.
// The shield bar shows shield HP relative to maximum health.
function drawEnemyVitals(e,x,y,width){
 const boss=!!(e.boss||species[e.kind]?.boss),w=Math.max(18,width)*(boss?1.25:1),h=boss?5:4;
 const hp=Math.max(0,Math.min(1,e.hp/Math.max(1,e.max))),shield=e.shieldUntil&&e.shieldUntil<=fxTime?0:Math.max(0,e.shield||0);
 rect(x-w/2-1,y-1,w+2,h+2,boss?'#d5b476':'#101918');
 rect(x-w/2,y,w,h,'#252a2b');
 if(hp>0)rect(x-w/2,y,w*hp,h,hp<.2?'#e68370':hp<.45?'#dfbe75':'#a4d88e');
 if(shield>0){rect(x-w/2-1,y+h+1,w+2,4,'#142730');rect(x-w/2,y+h+2,w*Math.min(1,shield/Math.max(1,e.max)),2,'#8ddafa')}
 const age=fxTime-(e.shieldBreakAt??-Infinity);
 if(age>=0&&age<.42){ctx.save();ctx.globalAlpha=1-age/.42;ctx.strokeStyle='#a6e4ff';ctx.lineWidth=1.5;ctx.strokeRect(x-w/2-2-age*8,y-2-age*5,w+4+age*16,h+4+age*10);ctx.restore()}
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
 const p=Math.max(0,age-.14),scale=enemyScale(e),color=kind==='bones'?'#ddd2b4':species[e.kind].color,fade=Math.max(.05,1-Math.max(0,p-.85)/.46),count=typeof graphicsChoice!=='undefined'&&graphicsChoice==='low'?(kind==='bones'?4:5):kind==='bones'?9:12;
 for(let j=0;j<count;j++){let a=j*2.399+e.progress*.8,v=(6+(j%4)*3)*scale,r=v*Math.min(p,.72),x=e.x+Math.cos(a)*r,y=e.y+Math.sin(a)*r,z=Math.max(2*scale,(kind==='bones'?12:18)*scale+(10+j%4*4)*p-48*p*p),size=(kind==='bones'?1.1:2.8)*scale*fade;
  if(kind==='bones'&&j!==0){let len=(4+j%3*2)*scale*fade,dx=Math.cos(a+p*4),dy=Math.sin(a+p*4);emit('shaft',x,y,z,size,len,size,color,dx,dy,.12);for(const sign of [-1,1])emit('solid',x+sign*dx*len*.42,y+sign*dy*len*.42,z,size*1.3,size*1.3,size*1.3,color,0,0,1)}
  else emit('solid',x,y,z,size*(j===0?1.4:1),size*1.2,size,color,Math.sin(a),Math.cos(a),.7)
 }
}
function drawBattleNotices(flat=false){
 const project=flat?(x,y,z)=>[x,y-z*.65]:P;
 // Draw projected fragment silhouettes on the classic and top-down renderer.
 if(flat||!web3D)for(const e of fallen)deathPieces(e,fxTime,(kind,x,y,z,sx,sy,sz,c,dx,dy,dz)=>{const [a,b]=project(x,y,z);ctx.globalAlpha=.9;if(kind==='shaft'){const u=project(x+dx*sy*.5,y+dy*sy*.5,z),v=project(x-dx*sy*.5,y-dy*sy*.5,z);line([u,v],c,Math.max(1,sx*1.5))}else circle(a,b,Math.max(1,sx*.85),c)});
 for(const e of enemies){if(!(e.groundedUntil>fxTime))continue;const r=Math.max(6,enemyRadius(e)*1.1);for(let j=0;j<8;j++){const a=j*Math.PI/4;const [x,y]=project(e.x+Math.cos(a)*r,e.y+Math.sin(a)*r,4+j%2*2);ctx.strokeStyle='#c5b0ff';ctx.lineWidth=1.6;ctx.beginPath();ctx.ellipse(x,y,3.8,2.4,a,0,Math.PI*2);ctx.stroke()}}
 for(const n of floatingNotices){if(n.kind==='damage'&&!damageNumbersEnabled)continue;const age=fxTime-n.born,p=Math.max(0,age/n.ttl);if(p>=1)continue;const [x,y]=project(n.x,n.y,n.z);ctx.globalAlpha=Math.min(1,(1-p)*3);ctx.font=n.kind==='promotion'?'bold 16px system-ui':n.kind==='gold'?'bold 14px system-ui':'bold 12px system-ui';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#172018';ctx.strokeText(n.label,x,y-age*24);ctx.fillStyle=n.color;ctx.fillText(n.label,x,y-age*24)}
 ctx.globalAlpha=1;
}

