'use strict';
const C=21,R=21,S=48,MAX=50;
const mid=Math.floor(C/2), lanes=[{entry:mid,exit:(R-1)*C+mid,color:'#edb765',spawn:'NORTH SPAWN',keep:'SOUTH KEEP',shortSpawn:'N SPAWN',shortKeep:'S KEEP'},{entry:mid*C+C-1,exit:mid*C,color:'#8ed5f4',spawn:'EAST SPAWN',keep:'WEST KEEP',shortSpawn:'E SPAWN',shortKeep:'W KEEP'}];
const endpoints=new Set(lanes.flatMap(l=>[l.entry,l.exit]));
const canvas=document.getElementById('board'),ctx=canvas.getContext('2d'),$=id=>document.getElementById(id);
function profile(type,tier=1,branch=0){const q=towerStats[statKey(type,tier,branch)];if(!q)throw Error('Missing stats '+type);return {...q,damage:q.physicalDamage+q.magicDamage,rate:q.attackInterval,range:q.rangeTiles*S,splash:q.splashTiles*S,pierce:q.armorPierce,attackSpeed:q.attackInterval&&(q.physicalDamage||q.magicDamage)?1/q.attackInterval:0}}
const defs=Object.fromEntries(["wall","arrow","flamejet","flame","cannon","ice","poison","shock","antiair","shackle","blade","burning","flameTrap","poisonTrap","iceTrap","shockTrap","market",...Object.keys(supportBuildings)].map(k=>[k,profile(k)]));
const upgrades=Object.fromEntries(["arrow","flamejet","flame","cannon","ice","poison","shock","antiair","shackle","blade","burning","market"].map(k=>[k,[profile(k,2),[profile(k,3,0),profile(k,3,1)]]]));
function stats(t){return profile(t.type,t.tier||1,t.branch||0)}
function upgradeCost(t){return stats(t).upgradeCost?Math.ceil(stats(t).upgradeCost*(1-(blessings.architect||0))):Infinity}
const species=enemyStats;
const waves=Array.from({length:50},(_,i)=>campaignCounts(i+1));
