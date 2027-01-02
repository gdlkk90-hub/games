const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const ctx=vm.createContext({console,Math,Set,Map,Int32Array});
const run=s=>vm.runInContext(s,ctx);
run(`
let C=5,R=5,S=1,mapId='test',lanes=[{entry:0,exit:24}],endpoints=new Set([0,24]),mapLayouts={test:{buildable:new Set(Array.from({length:25},(_,i)=>i)),blocked:new Set(),lanes}},grid=Array(25).fill(null),routes=[],enemies=[],active=false,over=false,pendingBlessing=false,advanced={liveBuild:true,refund:70,towerLimit:'Unlimited'},versus=false,locked=false,gold=250,wave=1,undoHistory=[],lastError='';
const defs={wall:{name:'Stone Wall',cost:10},arrow:{name:'Arrow Tower',cost:60},trap:{name:'Trap',cost:30,trap:true}},upgrades={arrow:true};
function challengeLocked(){return locked}function challengeCanEdit(){return !locked}function challengeCanBuild(){return !locked}function modeAllowsMarket(){return true}function vsPrep(){return !versus||!active}function coopActive(){return false}function coopTransaction(k,i,fn){return fn()}function mpSession(){return false}function initStructureHP(t,old){if(t.type!=='trap'){t.structureMax=100;t.structureHP=old?.structureMax?Math.round(100*old.structureHP/old.structureMax):100}}function buildCost(k){return defs[k].cost}function upgradeCost(){return 25}function canBuildKind(k,i=-1){return !!defs[k]&&challengeCanBuild(k)&&(advanced.towerLimit==='Unlimited'||grid.filter((t,j)=>t&&j!==i).length<Number(advanced.towerLimit))}function recordConstruction(){}function constructionNotice(){}function recordUndo(){}function advScale(k){return advanced[k]/100}function abyssEconomy(){return 0}function masterySelected(){return null}function clearFieldSelection(){}function recalcSupport(){}function hud(){}function say(s){lastError=s}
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

const result=run(`(()=>{
 const engine=AetherisFortressEngine;
 const steps=(schedule,speed)=>{const clock=engine.createClock();let ticks=0,seconds=0;for(const dt of schedule)clock.advance(dt,speed,step=>{ticks++;seconds+=step});return [ticks,Math.round(seconds*1000)]};
 const frame30=steps(Array(30).fill(1/30),1),frame60=steps(Array(60).fill(1/60),1),frame120=steps(Array(120).fill(1/120),1),fast=steps(Array(60).fill(1/60),5),capped=steps([5],5);
 const b=new Map([[2,'old']]);const rejected=engine.editTile(b,2,'new',()=>null);const after=b.get(2);engine.editTile(b,2,null,()=>true);const removed=!b.has(2);
 const point=engine.sampleRoute([0,1,6],1.5,i=>[i%5,Math.floor(i/5)]);
 let index=0,clock=0,count=0;for(let i=0;i<60;i++){const next=engine.drainQueue(index,100,clock,1/60,()=>true,()=>{count++;return .42});index=next.index;clock=next.clock}
 const stopped=engine.drainQueue(0,5,0,.05,()=>false,()=>{throw Error('cap violated')});
 const tower={cool:0};let fired=0;for(let i=0;i<120;i++)if(engine.cooldownReady(tower,1/60)){engine.reload(tower,.65);fired++}
 return {frame30,frame60,frame120,fast,capped,rejected,after,removed,point,count,stopped,fired};
})()`);
assert.deepEqual(JSON.parse(JSON.stringify(result)),{frame30:[60,1000],frame60:[60,1000],frame120:[60,1000],fast:[300,5000],capped:[15,250],rejected:null,after:'old',removed:true,point:{x:1,y:.5,heading:Math.PI/2},count:3,stopped:{index:0,clock:0},fired:4});
console.log('PASS Fortress V6 shared clock, speed, rollback, spawn limit, route interpolation and attack cadence');
