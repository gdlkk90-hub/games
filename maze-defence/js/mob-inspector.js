// Live enemy inspector and online income. Read-only; no multiplayer commands.
let mobSelection=null,mobLastRefresh=0;
function mobBoard(){return vsViewingOpponent()?vsDisplayBoard():null}
function mobList(){return mobBoard()?.enemies||(!vsViewingOpponent()?enemies:[])}
function clearMobSelection(){mobSelection=null;const panel=$('mobInspector');if(panel)panel.hidden=true}
function initMobInspector(){$('mobClose').onclick=clearMobSelection}
function updateRoundIncome(){const el=$('roundIncome');if(!el)return;el.hidden=!mpSession()&&!grid.some(t=>t?.type==='bank');if(!el.hidden){const pay=incomeReward();el.textContent='+'+pay.toLocaleString()+'G / round';el.title=(versus?'Barracks':'Economy (market and bank)')+' income paid on wave completion; excludes kill bounties and base wave reward.'}}
function pickBattleMob(event){
 const list=mobList();if(!list.length)return null;
 const [sx,sy]=pointer(event);
 if(view==='iso'&&web3D?.pickEnemy){const hit=web3D.pickEnemy(sx,sy,list);if(hit)return hit}
 const [a,b]=unview(sx,sy);let best=null,score=Infinity;
 for(const e of list){if(e.hp<=0||!species[e.kind])continue;const d=species[e.kind],r=Math.max(7,enemyRadius(e));let dist;
 if(view==='flat'){const x=FX+e.x*FS,y=FY+e.y*FS;dist=Math.hypot(a-x,b-y)/Math.max(9,r*FS+4)}
 else{const time=mobBoard()?.fxTime??fxTime,alt=e.flying&&!(e.groundedUntil>time)?9:0,[x,y]=P(e.x,e.y,d.hitbox.height*.5+alt),[_,top]=P(e.x,e.y,d.hitbox.height+alt+5);dist=Math.hypot((a-x)/Math.max(8,r*SX+5),(b-y)/Math.max(8,Math.abs(y-top)+5))}
 if(dist<=1.25&&dist<score){best=e;score=dist}}
 return best;
}
function selectBattleMob(e){clearFieldSelection();mobSelection={enemy:e,opponent:vsViewingOpponent()};$('mobInspector').hidden=false;mobLastRefresh=0;refreshMobInspector(performance.now(),true)}
function mobFormat(n){return Number.isFinite(n)?Math.round(n).toLocaleString():'—'}
function mobPct(n){return Number.isFinite(n)?Math.round(n*100)+'%':'—'}
function refreshMobInspector(now,force=false){
 if(!mobSelection||!force&&now-mobLastRefresh<100)return;mobLastRefresh=now;
 const e=mobSelection.enemy;if(mobSelection.opponent!==vsViewingOpponent()||!mobList().includes(e)||e.hp<=0){clearMobSelection();return}
 const d=species[e.kind];if(!d){clearMobSelection();return}
 const board=mobBoard(),t=board?.fxTime??fxTime;
 const hp=Math.max(0,Math.min(1,e.hp/e.max));$('mobName').textContent=d.name;$('mobContext').textContent=(mobSelection.opponent?'OPPONENT FIELD':'ENEMY')+' · WAVE '+(e.waveOrigin??(board?.wave??wave));
 $('mobHPFill').style.width=hp*100+'%';$('mobHPText').textContent=mobFormat(Math.ceil(e.hp))+' / '+mobFormat(Math.ceil(e.max))+' HP';
 const stopped=e.stun>0||e.groundedUntil>t;const movement=stopped?0:e.velocity*(e.speedBuff||1)*(1-Math.max(e.slow?.value||0,e.auraSlow||0));
 const armor=1-damageMultiplier(e,'physical'),magic=1-damageMultiplier(e,'magic');
 const rows=[['Speed',Number.isFinite(movement)?movement.toFixed(2)+' tiles/s':'—'],['Armor',mobPct(armor)],['Magic resist',mobPct(magic)],['Life loss',d.leak||1],['Type',[d.boss?'Boss':'',e.flying?'Flying':'Ground',e.elite?'Elite: '+e.elite:''].filter(Boolean).join(' · ')],['Shield',mobFormat(e.shield||0)]];
 for(const [element,v] of Object.entries(d.elementResistance||{}))if(v)rows.push([element+' resist',mobPct(v)]);for(const [element,v] of Object.entries(d.elementWeakness||{}))if(v)rows.push([element+' weakness','+'+mobPct(v)]);
 const regen=(d.regen||0)+(challengeRule('regen')?.02:0)+(e.trialKind==='regen'?.02:0);if(regen)rows.push(['Regen',mobPct(regen)+'/s']);
 if(e.raid||e.summoned)rows.push(['Kill bounty','0G']);else rows.push(['Base bounty',mobFormat(d.reward)+'G']);
 const root=$('mobStats');const signature=JSON.stringify(rows);if(root.dataset.signature!==signature){root.dataset.signature=signature;root.replaceChildren();for(const [label,value] of rows){const cell=document.createElement('span'),name=document.createElement('small'),val=document.createElement('b');name.textContent=label;val.textContent=value;cell.append(name,val);root.append(cell)}}
 const effects=[e.soakedUntil>t&&e.poison?'Toxic Flood':null,e.burn&&e.slow?'Thermal Shock':null,e.bleed&&e.poison?'Sepsis':null,e.soakedUntil>t?'Soaked':null,e.rootUntil>t?'Rooted / Entangled':null,e.freezeUntil>t?'Frozen':null,e.bleed?'Bleeding':null,e.raid?'Barracks raid':null,e.burn?'Burning':null,e.poison?'Poisoned':null,e.slow||e.auraSlow?'Slowed':null,e.stun>0?'Stunned':null,e.corrode?'Corroded':null,e.groundedUntil>t?'Grounded':null].filter(Boolean);
 $('mobTraits').textContent=(effects.length?effects.join(' · ')+' — ':'')+(earlyIronGuardian(e)?'Wave 15 Iron Guardian: 30% base armor. Shields 10% max HP every 7s, lasting up to 10s.':d.desc||'');
}
function drawSelectedMob(){const e=mobSelection?.enemy;if(!e||!enemies.includes(e)||e.hp<=0)return;const r=Math.max(11,enemyRadius(e)+5);ctx.save();ctx.strokeStyle='#ffe1a0';ctx.lineWidth=view==='flat'?2/(FS*cam.zoom):2/cam.zoom;ctx.setLineDash([4,3]);ctx.beginPath();if(view==='flat'){ctx.arc(e.x,e.y,r,0,Math.PI*2)}else{const [x,y]=P(e.x,e.y,2);ctx.ellipse(x,y,r*SX,Math.max(4,r*verticalScale()),0,0,Math.PI*2)}ctx.stroke();ctx.restore()}
