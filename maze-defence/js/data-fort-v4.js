'use strict';
// Load one registered battlefield; dimensions stay fixed until a map switch reloads the page.
const requestedMap=mapParams.get('map'),initialMap=Object.hasOwn(mapFactories,requestedMap)?requestedMap:'crossroads';
function coarseLayout(l,n){const k=Math.ceil(n/3),tile=i=>Math.min(k-1,Math.floor(i/n/3))*k+Math.min(k-1,Math.floor((i%n)/3)),out={...l,size:k};for(const [key,v] of Object.entries(l)){if(v instanceof Set)out[key]=new Set([...v].map(tile));if(v instanceof Map)out[key]=new Map([...v].map(([i,h])=>[tile(i),h]));}for(const key of ['objectiveTile','keepTile'])if(Number.isInteger(l[key]))out[key]=tile(l[key]);for(const key of ['lanes','caves','keeps'])if(l[key])out[key]=l[key].map(v=>{const q={...v};for(const f of ['entry','exit','tile'])if(Number.isInteger(v[f]))q[f]=tile(v[f]);return q});if(l.ruinClusters)out.ruinClusters=l.ruinClusters.map(c=>[...new Set(c.map(tile))]);for(const i of [...(out.bridges||[]),...(out.stairs||[]),...out.lanes.flatMap(v=>[v.entry,v.exit])]){out.blocked?.delete(i);out.water?.delete(i);out.cliffs?.delete(i);out.ruins?.delete(i);out.voidTiles?.delete(i);out.reserved.add(i)}out.buildable=new Set(Array.from({length:k*k},(_,i)=>i).filter(i=>!out.reserved.has(i)));out.description=out.description?.replace(/\d+ × \d+/g,k+' × '+k);return out}
const originalC=abyssActive()&&!['bastions','crossing','convergence'].includes(initialMap)?41:authoredMapSize(initialMap),C=Math.ceil(originalC/3),R=C,S=144,MAX=50;
const mid=Math.floor(C/2);
const mapLayouts=Object.fromEntries(Object.entries(mapFactories).map(([id,v])=>[id,coarseLayout(battlefieldLayout(id,v.size),v.size)]));
if(abyssActive()&&!['bastions','crossing','convergence'].includes(initialMap))mapLayouts[initialMap]=coarseLayout(abyssReferenceLayout(),41);
let mapId=initialMap,lanes=mapLayouts[initialMap].lanes;
// All renderers and gate logic use the active map's objective tile.
const castleCenter=mapLayouts[mapId].objectiveTile??(mid*C+mid);
const endpoints=new Set(mapLayouts[mapId].reserved);
const mapRuins=mapLayouts[mapId].ruins;
function terrainHeight(x,y){const h=mapLayouts[mapId].heights;if(!h)return 0;const gx=x/S-.5,gy=y/S-.5,ix=Math.floor(gx),iy=Math.floor(gy),fx=gx-ix,fy=gy-iy;const at=(a,b)=>a<0||b<0||a>=C||b>=R?0:(h.get(b*C+a)||0)*(mapId==='convergence'?S/40:1);return (at(ix,iy)*(1-fx)+at(ix+1,iy)*fx)*(1-fy)+(at(ix,iy+1)*(1-fx)+at(ix+1,iy+1)*fx)*fy}
function convergenceTileColor(i){const m=mapLayouts[mapId];return m.voidTiles?.has(i)?'#151322':m.cliffs?.has(i)?'#51445e':m.stairs?.has(i)?'#93849e':m.plateau?.has(i)?'#62566e':i%2?'#393341':'#43394b'}
function mapStructures(){const m=mapLayouts[mapId];if(m.keeps?.length)return [...m.caves.map(l=>({i:l.entry,k:0,label:l.spawn,shortLabel:l.shortSpawn,color:l.color})),...m.keeps.map(k=>({i:k.tile,k:1,label:k.label,shortLabel:k.direction+" KEEP",color:"#ecd9ab"}))];if(m.edgeKeep)return [...m.caves.filter(l=>l.active).map(l=>({i:l.entry,k:0,label:l.spawn,shortLabel:l.shortSpawn,color:l.color})),{i:m.keepTile,k:m.bastion?2:1,label:m.keepLabel,shortLabel:m.bastion?'BASTION':m.baseDirection+' KEEP',color:'#ecd9ab'}];return [...lanes.map(l=>({i:l.entry,k:0,label:l.spawn,shortLabel:l.shortSpawn,color:l.color})),...(m.central?[{i:castleCenter,k:2,label:m.objective,shortLabel:m.shortObjective,color:'#ecd9ab'}]:[...new Map(lanes.map(l=>[l.exit,l])).values()].map(l=>({i:l.exit,k:1,label:l.keep,shortLabel:l.shortKeep,color:l.color}))),...[...mapRuins].map(i=>({i,k:3,color:'#96968a'}))]}
// Preview the next wave in preparation; during combat only portals with pending spawns glow.
function convergencePortalMask(){
 if(mapId!=='convergence')return 63;
 if(over)return 0;
 if(!active)return convergenceActiveLanes(Math.max(1,wave+1)).reduce((m,i)=>m|(1<<i),0);
 let mask=0;
 const pending=(q,start,n)=>{if(!q||start>=q.length)return;const a=convergenceActiveLanes(n);for(let j=start;j<Math.min(q.length,start+a.length);j++)mask|=1<<a[j%a.length]};
 pending(queue,spawned,wave);
 for(const b of rushBatches)pending(b.queue,b.spawned,b.wave);
 return mask;
}
function convergencePortalActive(i){return !!(convergencePortalMask()&(1<<i))}
function convergencePortalTileActive(i){return convergencePortalActive(lanes.findIndex(l=>l.entry===i))}
function spawnLane(k,index,n){if(mapId==='convergence'){const a=convergenceActiveLanes(n);return a[index%a.length]}return species[k].boss?(mapId==='crossroads'?(Math.floor(n/Number(advanced.bossEvery))%2?0:1):(Math.floor(n/Number(advanced.bossEvery))-1+lanes.length)%lanes.length):(index+n-1)%lanes.length}
const canvas=document.getElementById('board'),ctx=canvas.getContext('2d'),$=id=>document.getElementById(id);
function profile(type,tier=1,branch=0){const q=towerStats[statKey(type,tier,branch)];if(!q)throw Error('Missing stats '+type);return {...q,damage:q.physicalDamage+q.magicDamage,rate:q.attackInterval,range:q.rangeTiles*S,splash:q.splashTiles*S,pierce:q.armorPierce,attackSpeed:q.attackInterval&&(q.physicalDamage||q.magicDamage)?1/q.attackInterval:0}}
const defs=Object.fromEntries(["wall","arrow","flamejet","flame","cannon","ice","poison","shock","nature","water","antiair","shackle","blade","burning","flameTrap","poisonTrap","iceTrap","shockTrap","market","bank","casino",...Object.keys(supportBuildings)].map(k=>[k,profile(k)]));
const upgrades=Object.fromEntries(["arrow","flamejet","flame","cannon","ice","poison","shock","nature","water","antiair","shackle","blade","burning","market","bank","casino"].map(k=>[k,[profile(k,2),[profile(k,3,0),profile(k,3,1)]]]));
function stats(t){const d=masteryStats(abyssStats(applyAdvancedStats(applyRune(profile(t.type,t.tier||1,t.branch||0),t)),t),t);if(d.bankInterest)d.bankCapacity=Math.floor(d.bankCapacity*(1+abyssEconomy("bankCapacity",true)));if(d.casinoWager)d.casinoWager=Math.floor(d.casinoWager*(1+abyssEconomy("casinoWagerLimit",true)));return typeof blessingCardStats==='function'?blessingCardStats(d,t):d}
function upgradeCost(t){if(advanced.unlimitedGold&&!versus&&stats(t).upgradeCost)return 0;return stats(t).upgradeCost?Math.ceil(stats(t).upgradeCost*challengeCost(t.type)*advScale('buildPrice')*(1-(blessings.architect||0))*(1-Math.min(.60,(typeof blessingBonus==='function'?blessingBonus('upgradeDiscount'):0)+Math.min(.45,abyssEconomy('upgradeDiscount')+(t.type==='market'?abyssEconomy('marketDiscount'):0))))):Infinity}
const species=enemyStats;
const waves=Array.from({length:50},(_,i)=>campaignCounts(i+1));
