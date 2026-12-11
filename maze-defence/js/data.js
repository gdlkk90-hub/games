'use strict';
const C=21,R=21,S=48,MAX=10;
const mid=Math.floor(C/2), lanes=[{entry:mid,exit:(R-1)*C+mid,color:'#edb765',spawn:'NORTH SPAWN',keep:'SOUTH KEEP',shortSpawn:'N SPAWN',shortKeep:'S KEEP'},{entry:mid*C+C-1,exit:mid*C,color:'#8ed5f4',spawn:'EAST SPAWN',keep:'WEST KEEP',shortSpawn:'E SPAWN',shortKeep:'W KEEP'}];
const endpoints=new Set(lanes.flatMap(l=>[l.entry,l.exit]));
const canvas=document.getElementById('board'),ctx=canvas.getContext('2d'),$=id=>document.getElementById(id);
function profile(type,tier=1,branch=0){const q=towerStats[statKey(type,tier,branch)];if(!q)throw Error('Missing stats '+type);return {...q,damage:q.physicalDamage+q.magicDamage,rate:q.attackInterval,range:q.rangeTiles*S,splash:q.splashTiles*S,pierce:q.armorPierce,attackSpeed:q.attackInterval&&(q.physicalDamage||q.magicDamage)?1/q.attackInterval:0}}
const defs=Object.fromEntries(["wall","arrow","flamejet","flame","cannon","ice","poison","shock","flameTrap","poisonTrap","iceTrap","shockTrap"].map(k=>[k,profile(k)]));
const upgrades=Object.fromEntries(["arrow","flamejet","flame","cannon","ice","poison","shock"].map(k=>[k,[profile(k,2),[profile(k,3,0),profile(k,3,1)]]]));
function stats(t){return profile(t.type,t.tier||1,t.branch||0)}
function upgradeCost(t){return stats(t).upgradeCost||Infinity}
const species=enemyStats;
const waves=[{"infantry":9},{"infantry":7,"runner":5},{"swarm":16,"infantry":4},{"armored":6,"runner":6},{"infantry":10,"armored":5,"boss":1},{"fire":7,"swarm":12},{"frost":7,"runner":8},{"venom":8,"troll":5,"swarm":9},{"storm":8,"fire":5,"armored":5},{"infantry":5,"armored":4,"fire":4,"frost":4,"venom":4,"storm":4,"troll":3,"boss":1}];
