const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const ctx=vm.createContext({console});const run=s=>vm.runInContext(s,ctx);
run(`
function element(){return {hidden:true,children:[],style:{},offsetWidth:180,offsetHeight:80,append(...nodes){this.children.push(...nodes);this.lastChild=this.children.at(-1)},replaceChildren(){this.children=[]},querySelector(sel){for(const child of this.children){if(sel.startsWith('.')&&String(child.className||'').split(' ').includes(sel.slice(1)))return child;const match=child.querySelector(sel);if(match)return match}return null},setAttribute(){},getBoundingClientRect(){return {left:0,top:0,width:400,height:300}}}}
const dom=Object.fromEntries(['towerContextMenu','inspect','fieldClose','fieldHint','parcelReadout','buildDock','battlefield'].map(id=>[id,element()]));
const $=id=>dom[id],document={createElement:element,documentElement:{classList:{contains:()=>false}}},canvas=element();
let grid=[{type:'arrow',tier:1}, {type:'wall',tier:1}],selected=-1,lastParcel=-1,fieldMultiMode=false,wallConvertTile=-1,over=false,lobbyVisible=false,C=2,S=10,IW=400,IH=300,FX=0,FY=0,FS=1,cam={x:0,y:0,zoom:1},view='flat',gold=100,editable=true,guest=false,mp={pending:0},calls=[],opponent=false;
const upgrades={arrow:[{name:'Tier II'},[{name:'Left'},{name:'Right'}]]};
function center(){return [200,150]}function vsViewingOpponent(){return opponent}function mpCanAct(){return true}function coopActive(){return false}function fieldToolAllowed(){return editable}function fieldToolTarget(){return true}function mpGuest(){return guest}function upgradeCost(){return 20}function sellRefund(){return 10}function stats(t){return {name:t.type+' '+t.tier}}function clearFieldSelection(){hideTowerContext();selected=-1}function beginWallConversion(i){calls.push(['convert',i]);clearFieldSelection()}function upgrade(i,b){calls.push(['upgrade',i,b]);grid[i].tier++;gold-=20;return true}function sellStructure(i){calls.push(['sell',i]);grid[i]=null;return true}function recalcSupport(){}function hud(){}function say(){}function mpCommand(...args){calls.push(args)}function inspect(i){calls.push(['inspect',i])}
`);
run(fs.readFileSync(path.join(__dirname,'../js/tower-context-menu.js'),'utf8'));
const eq=(s,v)=>assert.deepEqual(JSON.parse(JSON.stringify(run(s))),v,s);
eq('selectTowerContext(0); [selected,dom.towerContextMenu.hidden,dom.buildDock.hidden]',[0,false,true]);
eq('towerContextMenu().querySelector(".tower-context-up").onclick(); [grid[0].tier,gold,towerContextBranch]',[1,100,true]);
eq('towerContextMenu().querySelector(".tower-context-up").onclick(); [grid[0].tier,gold,towerContextBranch]',[2,80,false]);
eq('towerContextMenu().querySelector(".tower-context-up").onclick(); [grid[0].tier,gold,towerContextBranch]',[2,80,true]);
eq('towerContextUpgrade(1); [grid[0].tier,gold,towerContextBranch,calls.at(-1)]',[3,60,false,['upgrade',0,1]]);
eq('editable=false; towerContextSell(); grid[0].tier',3);
eq('editable=true; guest=true; mp.pending=1; towerContextSell(); calls.length',2);
eq('mp.pending=0; towerContextSell(); calls.at(-1)',['sell',0]);
eq('guest=false; towerContextSell(); [grid[0],dom.towerContextMenu.hidden]',[null,true]);
eq('selectTowerContext(1); towerContextUpgrade(); calls.at(-1)',['convert',1]);
eq('towerContextPosition(395,298,180,80,400,300)',[205,215]);
eq('towerContextPosition(0,0,180,80,400,300)',[10,5]);
eq('selectTowerContext(1); cam.x=999; updateTowerContext(); dom.towerContextMenu.hidden',true);
eq('cam.x=0; updateTowerContext(); dom.towerContextMenu.hidden',false);
eq('grid[1]=null; updateTowerContext(); [towerContextTile,dom.towerContextMenu.hidden]',[-1,true]);
// Real Blade tier data provides the direct comparison shown to the player.
run('const towerStats={};');
run(fs.readFileSync(path.join(__dirname,'../assets/stats/tower/close-defence.js'),'utf8'));
eq(`const bladeProfiles=['blade:2:0','blade:3:0','blade:3:1'].map(k=>({...towerStats[k],rate:towerStats[k].attackInterval}));towerContextStatRows(bladeProfiles).find(r=>r[0]==='Physical / hit')`,['Physical / hit','22','28','65']);
eq("towerContextStatRows(bladeProfiles).find(r=>r[0]==='Attacks / s')",['Attacks / s','3.33','5.56','2.22']);
eq("towerContextStatRows(bladeProfiles).find(r=>r[0]==='Raw DPS / target')",['Raw DPS / target','73.33','155.56','144.44']);
eq("towerContextStatRows(bladeProfiles).find(r=>r[0]==='Armor pierce')",['Armor pierce','22%','28%','65%']);
eq("const old={type:'arrow',tier:2,branch:0};towerContextPreview(old,1);[old.tier,old.branch]",[2,0]);
const css=fs.readFileSync(path.join(__dirname,'../assets/blessing-cards/draft.css'),'utf8');
assert.match(css,/#blessingDialog #blessingChoices \.blessing-card\):has\(> img/);
assert.match(css,/#blessingDialog #blessingChoices \.blessing-card\{clip-path:var\(--card-shape\)/);
console.log('PASS on-tower actions, branch selection, wall conversion, mode and multiplayer guards, camera movement and viewport bounds');
