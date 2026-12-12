'use strict';
// Each battlefield owns its grid size for the lifetime of the page.
const mapParams=new URLSearchParams(location.search),initialMap=mapParams.get('map')==='citadel'?'citadel':'crossroads';
const C=initialMap==='citadel'?31:21,R=C,S=48,MAX=50;
const mid=Math.floor(C/2),castleCenter=mid*C+mid;
const crossroadsLanes=[{entry:mid,exit:(R-1)*C+mid,color:'#edb765',spawn:'NORTH SPAWN',keep:'SOUTH KEEP',shortSpawn:'N SPAWN',shortKeep:'S KEEP',direction:'N'},{entry:mid*C+C-1,exit:mid*C,color:'#8ed5f4',spawn:'EAST SPAWN',keep:'WEST KEEP',shortSpawn:'E SPAWN',shortKeep:'W KEEP',direction:'E'}];
const castleTiles=new Set(Array.from({length:9},(_,i)=>(mid-1+Math.floor(i/3))*C+mid-1+i%3));
const citadelLanes=[
 {entry:mid,exit:castleCenter-C,color:'#edb765',spawn:'NORTH SPAWN',keep:'NORTH GATE',shortSpawn:'N SPAWN',shortKeep:'N GATE',direction:'N'},
 {entry:mid*C+C-1,exit:castleCenter+1,color:'#8ed5f4',spawn:'EAST SPAWN',keep:'EAST GATE',shortSpawn:'E SPAWN',shortKeep:'E GATE',direction:'E'},
 {entry:(R-1)*C+mid,exit:castleCenter+C,color:'#ec9b92',spawn:'SOUTH SPAWN',keep:'SOUTH GATE',shortSpawn:'S SPAWN',shortKeep:'S GATE',direction:'S'},
 {entry:mid*C,exit:castleCenter-1,color:'#a7d89e',spawn:'WEST SPAWN',keep:'WEST GATE',shortSpawn:'W SPAWN',shortKeep:'W GATE',direction:'W'}
];
const mapLayouts={crossroads:{name:'The Crossroads',lanes:crossroadsLanes,reserved:new Set(),description:'Build one labyrinth for two invading armies. Defend both keeps.',routeHeading:'N→S / E→W routes',hint:'Build a shared maze. Gold route: North to South. Blue route: East to West.'},citadel:{name:'The Citadel',lanes:citadelLanes,reserved:castleTiles,description:'31 × 31 battlefield. Defend one central castle from four invading armies. Keep every gate accessible.',routeHeading:'N / E / S / W routes',hint:'Protect the central castle from North, East, South and West. All four ground routes must stay open.'}};
let mapId=initialMap,lanes=mapLayouts[initialMap].lanes;
const endpoints=new Set();
function setMapLayout(id){if(id!==initialMap||!Object.hasOwn(mapLayouts,id))return false;mapId=id;lanes=mapLayouts[id].lanes;endpoints.clear();for(const i of mapLayouts[id].reserved)endpoints.add(i);for(const l of lanes){endpoints.add(l.entry);endpoints.add(l.exit)}return true}
setMapLayout(mapId);
function mapStructures(){return [...lanes.map(l=>({i:l.entry,k:0,label:l.spawn,shortLabel:l.shortSpawn,color:l.color})),...(mapId==='citadel'?[{i:castleCenter,k:2,label:'THE CITADEL',shortLabel:'CITADEL',color:'#ecd9ab'}]:lanes.map(l=>({i:l.exit,k:1,label:l.keep,shortLabel:l.shortKeep,color:l.color})))]}
// Rotate the opening lane each wave. Boss waves rotate their own approach, preserving the original two-lane sequence.
function spawnLane(k,index,n){return species[k].boss?(mapId==='crossroads'?(Math.floor(n/5)%2?0:1):(Math.floor(n/5)-1+lanes.length)%lanes.length):(index+n-1)%lanes.length}
const canvas=document.getElementById('board'),ctx=canvas.getContext('2d'),$=id=>document.getElementById(id);
function profile(type,tier=1,branch=0){const q=towerStats[statKey(type,tier,branch)];if(!q)throw Error('Missing stats '+type);return {...q,damage:q.physicalDamage+q.magicDamage,rate:q.attackInterval,range:q.rangeTiles*S,splash:q.splashTiles*S,pierce:q.armorPierce,attackSpeed:q.attackInterval&&(q.physicalDamage||q.magicDamage)?1/q.attackInterval:0}}
const defs=Object.fromEntries(["wall","arrow","flamejet","flame","cannon","ice","poison","shock","antiair","shackle","blade","burning","flameTrap","poisonTrap","iceTrap","shockTrap","market",...Object.keys(supportBuildings)].map(k=>[k,profile(k)]));
const upgrades=Object.fromEntries(["arrow","flamejet","flame","cannon","ice","poison","shock","antiair","shackle","blade","burning","market"].map(k=>[k,[profile(k,2),[profile(k,3,0),profile(k,3,1)]]]));
function stats(t){return profile(t.type,t.tier||1,t.branch||0)}
function upgradeCost(t){return stats(t).upgradeCost?Math.ceil(stats(t).upgradeCost*(1-(blessings.architect||0))):Infinity}
const species=enemyStats;
const waves=Array.from({length:50},(_,i)=>campaignCounts(i+1));
