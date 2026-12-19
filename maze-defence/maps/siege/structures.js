// Structural state belongs only to Siege. Traps cannot be targeted.
let siegeRubble=[],siegeStrikes=[];
function siegeBattleEnabled(){return mapId==='siege'||(abyssActive()&&wave>=ABYSS_SIEGE_WAVE)}
function activateAbyssSiege(){for(const t of grid)if(t&&!t.structureMax)initStructureHP(t);say('Depth '+ABYSS_SIEGE_WAVE+': siege units can now damage and destroy your defences!',true)}
function structureMax(t){if(!siegeBattleEnabled()||!t||defs[t.type].trap)return 0;const base=t.type==='wall'?500:t.type==='market'?[0,550,900,1400][t.tier||1]:defs[t.type].buff?650:[0,750,1250,2000][t.tier||1];return Math.round(base*(1+(abyssCombatActive()?abyssGeneralBonus(abyssPlayerLoadout(t.owner)).structureHP||0:0)+(typeof blessingBonus==='function'?blessingBonus('structureHP'):0)))}
function initStructureHP(t,old=null){const m=structureMax(t);if(!m)return;t.structureMax=m;t.structureHP=old?.structureMax?Math.max(1,Math.round(m*old.structureHP/old.structureMax)):m}
function repairCost(t){return t?.structureMax&&t.structureHP<t.structureMax?Math.max(1,Math.ceil((t.invested||defs[t.type].cost)*.4*(1-t.structureHP/t.structureMax)*(1-Math.min(.65,abyssEconomy('repairDiscount')+(typeof blessingBonus==='function'?blessingBonus('repairDiscount'):0)))/(1+abyssEconomy('repairEfficiency')))):0}
function repairStructure(i){return coopTransaction('repair',i,()=>repairStructureCore(i))}
function repairStructureCore(i){const t=grid[i],cost=repairCost(t);if(!vsPrep()||active||over||pendingBlessing||!cost||gold<cost)return false;const before={...t};gold-=cost;t.structureHP=t.structureMax;rememberUndo('Repair '+defs[t.type].name,i,before,-cost);if(typeof economyJournalEntry==='function')economyJournalEntry('spent',wave,cost);return true}
function structureHPText(t){return t?.structureMax?Math.ceil(t.structureHP)+' / '+t.structureMax+' structural HP':''}
function resetSiege(){siegeRubble=[];siegeStrikes=[]}
function damageStructure(i,amount){const t=grid[i];if(!siegeBattleEnabled()||!t?.structureMax)return false;t.structureHP=Math.max(0,t.structureHP-amount);t.structureHitAt=fxTime;const [x,y]=center(i);floatNotice(x,y,30,'−'+Math.round(amount),'#ff9c80');if(t.structureHP>0)return false;grid[i]=null;siegeRubble.push({i,born:fxTime});if(siegeRubble.length>100)siegeRubble.shift();floatNotice(x,y,36,'DESTROYED','#ffc18d');return true}
function siegeAttack(e,dt){const d=siegeEnemies[e.kind];if(!siegeBattleEnabled()||!d||dt<=0)return false;e.siegeCooldown=Math.max(0,(e.siegeCooldown||0)-dt);
 const [gx,gy]=center(lanes[e.lane].exit),goalDist=Math.hypot(gx-e.x,gy-e.y);let best=null;const tx=Math.floor(e.x/S),ty=Math.floor(e.y/S),r=Math.ceil(d.range+1);
 for(let y=Math.max(0,ty-r);y<=Math.min(R-1,ty+r);y++)for(let x=Math.max(0,tx-r);x<=Math.min(C-1,tx+r);x++){const i=y*C+x,t=grid[i];if(!t?.structureMax)continue;const [a,b]=center(i),dist=Math.hypot(a-e.x,b-e.y);if(dist>d.range*S)continue;if(e.kind==='ram'&&(t.type!=='wall'||Math.hypot(a-gx,b-gy)>=goalDist-2))continue;
 const score=dist+(e.kind==='siegetroll'||e.kind==='catapult'?(t.type==='wall'?S*.8:0):e.kind==='siegegolem'?(t.type==='wall'?-S*.4:0):0);if(!best||score<best.score)best={i,a,b,score}}
 if(!best)return false;e.heading=Math.atan2(best.b-e.y,best.a-e.x);if(e.siegeCooldown>0)return true;e.siegeCooldown=d.interval;e.siegeAttackAt=fxTime;
 siegeStrikes.push({x:e.x,y:e.y,bx:best.a,by:best.b,born:fxTime,kind:e.kind});if(siegeStrikes.length>80)siegeStrikes.shift();let destroyed=false;
 if(d.splash){grid.forEach((t,i)=>{if(t?.structureMax){const [x,y]=center(i);if(Math.hypot(x-best.a,y-best.b)<=d.splash*S)destroyed=damageStructure(i,d.damage)||destroyed}})}else destroyed=damageStructure(best.i,d.damage*(e.kind==='siegegolem'&&grid[best.i]?.type==='wall'?1.5:1));
 if(e.kind==='demolition'){e.hp=0;e.summoned=true;e.revived=true}if(destroyed)rerouteSiegeEnemies();return true}
function rerouteSiegeEnemies(){const next=findRoutes();if(!next)return;routes=next;for(const e of enemies.concat(fallen)){if(e.flying)continue;const old=e.path;if(!old||old.length<2)continue;const j=Math.min(old.length-2,Math.max(0,Math.floor(e.progress))),anchor=old[j+1],tail=findRoute({entry:anchor,exit:lanes[e.lane].exit});if(tail)e.path=old.slice(0,j+1).concat(tail)}}
function siegeInheritPath(e,parent){if((mapId==='siege'||abyssActive())&&!e.flying&&!parent.flying&&parent.path)e.path=parent.path.slice();return e}
function updateSiegeEffects(){if(!siegeBattleEnabled())return;siegeRubble=siegeRubble.filter(a=>fxTime-a.born<3);siegeStrikes=siegeStrikes.filter(a=>fxTime-a.born<.65)}
