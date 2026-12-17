// Named powers are timed per tower, never recursively trigger other powers,
// and use actual tower stats. Duplicate signature powers don't stack.
function abyssRunePulse(t,d,targets,x,y){
 if(!abyssCombatActive()||!targets.length)return;
 const powers=abyssRunePowers[t.type],load=abyssTowerLoadout(t);if(!powers||!load)return;
 const anchor=targets[0],live=e=>e.hp>0&&e.progress<enemyPathLength(e)&&canHitLayer(t,d,e)&&(!e.hiddenTarget||d.areaPulse||d.auraSlow||d.auraDps||t.type==='flamejet');
 const area=(a,b,r,n,filter=()=>true)=>enemies.filter(e=>live(e)&&filter(e)&&inEnemyRange(a,b,e,r)).sort((u,v)=>Math.hypot(u.x-a,u.y-b)-Math.hypot(v.x-a,v.y-b)).slice(0,n);
 const near=(r,n)=>area(anchor.x,anchor.y,r*S,n);
 const stun=(e,s)=>{e.stun=Math.max(e.stun||0,s*(1-(species[e.kind].stunRes||0))*(species[e.kind].boss?.5:1))};
 const direct=(e,m,pierce=false)=>{if(e.hp<=0)return;if(d.physicalDamage)damage(e,d.physicalDamage*m,'physical',pierce?1:d.armorPierce,t);if(d.magicDamage)damage(e,d.magicDamage*m,d.element==='physical'?'magic':d.element,d.magicPierce,t)};
 const burn=(e,m=1,seconds=d.burn?.[1]||3)=>{if(d.burn&&e.hp>0)effect(e,'burn',d.burn[0]*m,seconds,d.magicPierce)};
 const poison=(e,v,seconds)=>{if(e.hp>0)effect(e,'poison',v,seconds,d.magicPierce)};
 const poisonDps=d.poison?.[0]||d.auraDps||0;
 const draw=e=>{if(shots.length<400)beam(x,y,e,t.type,.25,d,null)};
 const strikes=(list,m,fn)=>{for(const e of list){direct(e,m);if(fn)fn(e);draw(e)}return list.length>0};
 const pctHit=(e,normal,boss)=>damage(e,e.max*(species[e.kind].boss?boss:normal),'magic',d.magicPierce,t);
 function activate(k){
  switch(k){
  case 'proc_tidal':case 'proc_leviathan':{const big=k==='proc_leviathan';return strikes(near(big?3:2.5,big?10:6),big?1.5:1,e=>{if(e.hp<=0)return;e.soakedUntil=Math.max(e.soakedUntil||0,fxTime+(d.soak||3));if(big&&!airborne(e)&&!species[e.kind].boss&&!(e.pushImmuneUntil>fxTime)){e.progress=Math.max(0,e.progress-.5);e.pushImmuneUntil=fxTime+2}})}
  case 'proc_thorns':case 'proc_gaia':{const big=k==='proc_gaia';return strikes(area(anchor.x,anchor.y,(big?3:2.5)*S,big?12:5,e=>!airborne(e)),big?1.5:1,e=>{if(e.hp<=0||e.rootImmuneUntil>fxTime)return;const duration=(d.rootTime||1)*(species[e.kind].boss?.35:1);e.rootUntil=fxTime+duration;e.rootImmuneUntil=e.rootUntil+1.5})}
  case 'proc_echo':return strikes(targets.slice(1,4),1);
  case 'proc_ricochet':return strikes(near(3,8),1.5);
  case 'proc_shell':return strikes(near(2.5,10),1.5);
  case 'proc_quake':return strikes(near(3.5,15),2,e=>stun(e,1.2));
  case 'proc_embers':{const list=near(2.5,5);for(const e of list){burn(e,1,4);draw(e)}return !!list.length&&!!d.burn}
  case 'proc_combust':{const a=targets.find(e=>e.burn?.value>0);if(!a)return false;const v=a.burn.value,list=area(a.x,a.y,3*S,12);for(const e of list){damage(e,v*4,'fire',d.magicPierce,t);draw(e)}return !!list.length}
  case 'proc_wildfire':return strikes(area(x,y,d.range,12),1.5,e=>burn(e));
  case 'proc_dragon':{const ang=Math.atan2(anchor.y-y,anchor.x-x);return strikes(area(x,y,d.range*1.75,16,e=>Math.abs(Math.atan2(Math.sin(Math.atan2(e.y-y,e.x-x)-ang),Math.cos(Math.atan2(e.y-y,e.x-x)-ang)))<=Math.PI*.6),2.5,e=>burn(e,2))}
  case 'proc_prison':{const list=targets.filter(e=>!(e.freezeImmuneUntil>fxTime)&&!(e.freezeUntil>fxTime)).slice(0,5);for(const e of list){runeFreeze(e,d,1,true);draw(e)}return !!list.length}
  case 'proc_winter':{return false}
  case 'proc_bloom':{if(!poisonDps)return false;const list=near(2.5,8);for(const e of list){poison(e,poisonDps*1.5,5);draw(e)}return !!list.length}
  case 'proc_plague':{const a=targets.find(e=>e.poison?.value>0||e.plagueDps>0);if(!a||!poisonDps)return false;const list=area(a.x,a.y,3.5*S,15);for(const e of list){poison(e,poisonDps*2,6);effect(e,'corrode',.25,5);draw(e)}return !!list.length}
  case 'proc_fork':return strikes(targets.slice(0,5),1.25);
  case 'proc_storm':return strikes(near(4,14),2,e=>stun(e,.8));
  case 'proc_flak':return strikes(near(2.5,6),1.5);
  case 'proc_starfall':return strikes(area(x,y,d.range*1.5,12),2.5);
  case 'proc_reaper':return strikes(targets.filter(e=>e.hp/e.max<.5).slice(0,5),2.5);
  case 'proc_bloodmoon':{const list=targets.slice(0,12);for(const e of list){direct(e,2,true);draw(e)}return !!list.length}
  case 'proc_cinder':return strikes(area(x,y,d.range*1.5,12),1.5,e=>burn(e));
  case 'proc_sun':{const list=area(x,y,d.range*1.5,15,e=>e.burn?.value>0);for(const e of list){damage(e,e.burn.value*5,'fire',d.magicPierce,t);draw(e)}return !!list.length}
  case 'proc_bindshock':{const list=targets.filter(airborne).slice(0,4);for(const e of list){pctHit(e,.05,.01);draw(e)}return !!list.length}
  case 'proc_oblivion':{const list=area(x,y,d.range*1.5,8,e=>airborne(e)&&!(e.bindImmuneUntil>fxTime));for(const e of list){pctHit(e,.08,.02);if(e.hp>0)bindFlyer(e,d);draw(e)}return !!list.length}
  default:return false
  }
 }
 for(const [name,key,cool] of powers){if(!load[key]||key==='proc_winter')continue;t.abyssRuneNext ||= {};if((t.abyssRuneNext[key]||0)>fxTime)continue;if(activate(key)){t.abyssRuneNext[key]=fxTime+cool;floatNotice(x,y,44,name,'#d9a5ff')}}
}
