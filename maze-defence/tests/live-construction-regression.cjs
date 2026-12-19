const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const ctx=vm.createContext({console,Math,Set,Map,Int32Array});
const run=s=>vm.runInContext(s,ctx);
run(`
let C=5,R=5,S=1,mapId='test',lanes=[{entry:0,exit:24}],endpoints=new Set([0,24]),mapLayouts={test:{buildable:new Set(Array.from({length:25},(_,i)=>i)),blocked:new Set(),lanes}},grid=Array(25).fill(null),routes=[],enemies=[],active=false,over=false,pendingBlessing=false,advanced={liveBuild:true,refund:70,towerLimit:'Unlimited'},versus=false,locked=false,gold=250,wave=1,undoHistory=[],lastError='';
const defs={wall:{name:'Stone Wall',cost:10},arrow:{name:'Arrow Tower',cost:60},trap:{name:'Trap',cost:30,trap:true}},upgrades={arrow:true};
function challengeLocked(){return locked}function challengeCanEdit(){return !locked}function challengeCanBuild(){return !locked}function modeAllowsMarket(){return true}function vsPrep(){return !versus||!active}function coopActive(){return false}function coopTransaction(k,i,fn){return fn()}function mpSession(){return false}function initStructureHP(t,old){if(t.type!=='trap'){t.structureMax=100;t.structureHP=old?.structureMax?Math.round(100*old.structureHP/old.structureMax):100}}function buildCost(k){return defs[k].cost}function upgradeCost(){return 25}function canBuildKind(k,i=-1){return !!defs[k]&&challengeCanBuild(k)&&(advanced.towerLimit==='Unlimited'||grid.filter((t,j)=>t&&j!==i).length<Number(advanced.towerLimit))}function recordConstruction(){}function recordUndo(){}function advScale(k){return advanced[k]/100}function abyssEconomy(){return 0}function masterySelected(){return null}function clearFieldSelection(){}function recalcSupport(){}function hud(){}function say(s){lastError=s}
`);
run(read('js/pathfinding.js'));run(read('js/construction.js'));
const eq=(s,v)=>assert.deepEqual(JSON.parse(JSON.stringify(run(s))),v,s);
eq('routes=findRoutes(); build(6,"wall")',true);eq('gold',240);
eq('active=true; enemies=[{lane:0,hp:100,progress:1.6,path:routes[0].slice()}]; let oldPath=enemies[0].path.slice(); let occupied=oldPath[2]; build(occupied,"arrow")',false);
eq('gold',240);eq('lastRouteFailure.includes("enemy")',true);
eq('advanced.towerLimit="1"; convertWall(6,"arrow")',true);eq('[gold,grid[6].type,grid[6].tier,grid[6].invested]',[190,'arrow',1,60]);
eq('enemies[0].progress',1.6);eq('enemies[0].path.slice(0,3).join(",")===oldPath.slice(0,3).join(",")',true);
eq('upgrade(6,0)',true);eq('[gold,grid[6].tier]',[165,2]);eq('sellStructure(6)',true);eq('[gold,grid[6],undoHistory.length]',[224,null,0]);eq('canUndo()',false);
eq('advanced.towerLimit="Unlimited"; build(6,"wall")',true);eq('gold',214);
eq('active=false; convertWall(6,"trap")',true);eq('[gold,grid[6].type]',[194,'trap']);eq('!!undoConstruction()',true);eq('[gold,grid[6].type]',[214,'wall']);eq('redoLastAction()',true);eq('[gold,grid[6].type]',[194,'trap']);
eq('build(7,"wall"); gold=9; convertWall(7,"arrow")',false);eq('[gold,grid[7].type]',[9,'wall']);
eq('active=true;advanced.liveBuild=false;liveConstructionAllowed()',false);eq('advanced.liveBuild=true;versus=true;liveConstructionAllowed()',false);eq('versus=false;locked=true;liveConstructionAllowed()',false);
console.log('PASS live construction, occupied enemy segments, route continuity, conversion credit at structure limit, active upgrade/sell, no combat undo, conversion undo/redo, insufficient gold and mode locks');
const protocol=vm.createContext({});vm.runInContext(read('multiplayer/protocol.js'),protocol);
assert.equal(vm.runInContext("mpCommandValid({id:1,tile:3,action:'convert',kind:'arrow'},25,{arrow:{}})",protocol),true);
assert.equal(vm.runInContext("mpCommandValid({id:1,tile:3,action:'convert',kind:'unknown'},25,{arrow:{}})",protocol),false);
console.log('PASS conversion network command validation');
