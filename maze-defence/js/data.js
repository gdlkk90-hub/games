'use strict';
// Load one registered battlefield; dimensions stay fixed until a map switch reloads the page.
const requestedMap=mapParams.get('map'),initialMap=Object.hasOwn(mapFactories,requestedMap)?requestedMap:'crossroads';
const C=advancedMapSize(initialMap,mapFactories[initialMap].size),R=C,S=48,MAX=50;
const mid=Math.floor(C/2);
const mapLayouts=Object.fromEntries(Object.entries(mapFactories).map(([id,v])=>[id,v.factory(advancedMapSize(id,v.size))]));
let mapId=initialMap,lanes=mapLayouts[initialMap].lanes;
// All renderers and gate logic use the active map's objective tile.
const castleCenter=mapLayouts[mapId].objectiveTile??(mid*C+mid);
const endpoints=new Set([...mapLayouts[mapId].reserved,...lanes.flatMap(l=>[l.entry,l.exit])]);
const mapRuins=mapLayouts[mapId].ruins;
function mapStructures(){const m=mapLayouts[mapId];if(m.edgeKeep)return [...m.caves.filter(l=>l.active).map(l=>({i:l.entry,k:0,label:l.spawn,shortLabel:l.shortSpawn,color:l.color})),{i:m.keepTile,k:m.bastion?2:1,label:m.keepLabel,shortLabel:m.bastion?'BASTION':m.baseDirection+' KEEP',color:'#ecd9ab'}];return [...lanes.map(l=>({i:l.entry,k:0,label:l.spawn,shortLabel:l.shortSpawn,color:l.color})),...(m.central?[{i:castleCenter,k:2,label:m.objective,shortLabel:m.shortObjective,color:'#ecd9ab'}]:[...new Map(lanes.map(l=>[l.exit,l])).values()].map(l=>({i:l.exit,k:1,label:l.keep,shortLabel:l.shortKeep,color:l.color}))),...[...mapRuins].map(i=>({i,k:3,color:'#96968a'}))]}
function spawnLane(k,index,n){if(mapId==='convergence'){const a=convergenceActiveLanes(n);return a[index%a.length]}return species[k].boss?(mapId==='crossroads'?(Math.floor(n/Number(advanced.bossEvery))%2?0:1):(Math.floor(n/Number(advanced.bossEvery))-1+lanes.length)%lanes.length):(index+n-1)%lanes.length}
const canvas=document.getElementById('board'),ctx=canvas.getContext('2d'),$=id=>document.getElementById(id);
function profile(type,tier=1,branch=0){const q=towerStats[statKey(type,tier,branch)];if(!q)throw Error('Missing stats '+type);return {...q,damage:q.physicalDamage+q.magicDamage,rate:q.attackInterval,range:q.rangeTiles*S,splash:q.splashTiles*S,pierce:q.armorPierce,attackSpeed:q.attackInterval&&(q.physicalDamage||q.magicDamage)?1/q.attackInterval:0}}
const defs=Object.fromEntries(["wall","arrow","flamejet","flame","cannon","ice","poison","shock","antiair","shackle","blade","burning","flameTrap","poisonTrap","iceTrap","shockTrap","market",...Object.keys(supportBuildings)].map(k=>[k,profile(k)]));
const upgrades=Object.fromEntries(["arrow","flamejet","flame","cannon","ice","poison","shock","antiair","shackle","blade","burning","market"].map(k=>[k,[profile(k,2),[profile(k,3,0),profile(k,3,1)]]]));
function stats(t){return masteryStats(abyssStats(applyAdvancedStats(applyRune(profile(t.type,t.tier||1,t.branch||0),t)),t),t)}
function upgradeCost(t){return stats(t).upgradeCost?Math.ceil(stats(t).upgradeCost*challengeCost(t.type)*advScale('buildPrice')*(1-(blessings.architect||0))*(1-abyssEconomy('upgradeDiscount'))):Infinity}
const species=enemyStats;
const waves=Array.from({length:50},(_,i)=>campaignCounts(i+1));
