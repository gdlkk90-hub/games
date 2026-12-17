'use strict';
const S=48,MAX=50;
const canvas=document.getElementById('board'),ctx=canvas.getContext('2d'),$=id=>document.getElementById(id);
function profile(type,tier=1,branch=0){const q=towerStats[statKey(type,tier,branch)];if(!q)throw Error('Missing stats '+type);return {...q,damage:q.physicalDamage+q.magicDamage,rate:q.attackInterval,range:q.rangeTiles*S,splash:q.splashTiles*S,pierce:q.armorPierce,attackSpeed:q.attackInterval&&(q.physicalDamage||q.magicDamage)?1/q.attackInterval:0}}
const defs=Object.fromEntries(["wall","arrow","flamejet","flame","cannon","ice","poison","shock","nature","water","antiair","shackle","blade","burning","flameTrap","poisonTrap","iceTrap","shockTrap","market",...Object.keys(supportBuildings)].map(k=>[k,profile(k)]));
const upgrades=Object.fromEntries(["arrow","flamejet","flame","cannon","ice","poison","shock","nature","water","antiair","shackle","blade","burning","market"].map(k=>[k,[profile(k,2),[profile(k,3,0),profile(k,3,1)]]]));
function stats(t){return masteryStats(abyssStats(applyAdvancedStats(applyRune(profile(t.type,t.tier||1,t.branch||0),t)),t),t)}
function upgradeCost(t){return stats(t).upgradeCost?Math.ceil(stats(t).upgradeCost*challengeCost(t.type)*advScale('buildPrice')*(1-(blessings.architect||0))*(1-abyssEconomy('upgradeDiscount'))):Infinity}
const species=enemyStats;
const waves=Array.from({length:50},(_,i)=>campaignCounts(i+1));
