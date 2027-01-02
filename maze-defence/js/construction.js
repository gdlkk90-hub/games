function build(i,k){return coopTransaction('build',i,()=>buildCore(i,k))}
function buildCore(i,k){if(!vsPrep()||!defs[k]||!canBuildKind(k)||!canBuildTile(i)||grid[i]||gold<buildCost(k)||!liveConstructionAllowed()||over||pendingBlessing)return false;const cost=buildCost(k),next={type:k,tileIndex:i,cool:0,angle:0,tier:1,invested:cost,builtWave:wave,...(coopActive()?{owner:coop.actor??coop.slot??0}:{})};const p=AetherisFortressEngine.editTile(grid,i,next,()=>{initStructureHP(next);return planLiveRoutes(i)});if(!p)return false;gold-=cost;applyLiveRoutes(p);rememberUndo('Build '+defs[k].name,i,null,-cost);recordConstruction('build',cost);constructionNotice(i,'build',grid[i]);return true}
// Converting a wall keeps its tile, ownership, invested credit and structural health ratio.
function wallConversionCost(t,k){return Math.max(0,buildCost(k)-Math.max(0,t.invested??defs.wall.cost))}
function canConvertWall(i,k){const t=grid[i];return t?.type==='wall'&&k!=='wall'&&k!=='burning'&&Object.hasOwn(defs,k)&&canBuildKind(k,i)&&canBuildTile(i)&&challengeCanEdit()&&liveConstructionAllowed()&&vsPrep()&&!over&&!pendingBlessing}
function convertWall(i,k){return coopTransaction('convert',i,()=>convertWallCore(i,k))}
function convertWallCore(i,k){
 if(!canConvertWall(i,k))return false;
 const old=grid[i],cost=wallConversionCost(old,k);if(gold<cost)return false;
 const before={...old},price=buildCost(k),next={type:k,tileIndex:i,cool:0,angle:0,tier:1,invested:price,builtWave:old.builtWave??wave,...(old.owner!=null?{owner:old.owner}:{}),...(old.coopFunding?{coopFunding:{...old.coopFunding}}:{})};
 const plan=AetherisFortressEngine.editTile(grid,i,next,()=>{initStructureHP(next,old);return planLiveRoutes(i)});if(!plan)return false;
 gold-=cost;applyLiveRoutes(plan);rememberUndo('Convert '+defs[k].name,i,before,-cost);recordConstruction('convert',cost);constructionNotice(i,'upgrade',grid[i]);return true
}
function upgrade(i,branch=0){return coopTransaction('upgrade',i,()=>upgradeCore(i,branch))}
function upgradeCore(i,branch=0){if(!challengeCanEdit())return false;const t=grid[i];if(!vsPrep()||!liveConstructionAllowed()||over||pendingBlessing||!t||!upgrades[t.type]||(t.tier||1)>=3||gold<upgradeCost(t)||![0,1].includes(branch)||(t.tier===1&&branch!==0))return false;const before={...t};const cost=upgradeCost(t);gold-=cost;t.invested=(t.invested||defs[t.type].cost)+cost;t.tier=(t.tier||1)+1;if(t.tier===3){t.branch=branch;const style=masterySelected(t.type,t.owner);if(style)t.masteryStyle=style}initStructureHP(t,before);rememberUndo('Upgrade '+defs[t.type].name,i,before,-cost);recordConstruction('upgrade',cost);constructionNotice(i,'upgrade',t);return true}
// Custom refund percentages apply to every sale; keep standard same-wave protection at 70%.
function refundRate(t){return advanced.refund===70&&t.builtWave===wave&&!active?1:Math.min(1,advScale('refund')+abyssEconomy('sellRefund')+(typeof blessingBonus==='function'?blessingBonus('refund'):0))}
function sellRefund(t){return Math.floor((t.invested??defs[t.type].cost)*refundRate(t))}
function sellStructure(i){const t=grid[i],deposit=t?.type==='bank'?bankPrincipal(t):0,owner=t?.owner??0;if(deposit&&coopActive()&&coop.settings.economy!=='shared'&&(coop.actor??coop.slot)!==owner)return false;const ok=coopTransaction('sell',i,()=>sellStructureCore(i));if(ok&&deposit){economyAdjust(deposit,owner);economyChanged()}return ok}
function sellStructureCore(i){if(!challengeCanEdit())return false;
 const t=grid[i];if(!vsPrep()||!liveConstructionAllowed()||over||pendingBlessing||!t)return false;
 const plan=AetherisFortressEngine.editTile(grid,i,null,()=>planLiveRoutes());
 if(!plan)return false;
 const refund=sellRefund(t);gold+=refund;applyLiveRoutes(plan);rememberUndo('Sell '+defs[t.type].name,i,{...t},refund);recordConstruction('sell',refund);return true
}
function placeSelected(i,k){if(vsViewingOpponent()||!vsPrep()||!mpCanAct())return false;if(mpGuest()){const sent=mpCommand('build',i,{kind:k});if(sent){selected=-1;choice=k;showBuildDock()}return sent}
 if(!liveConstructionAllowed()||over){say('Construction is available between waves.',true);return false}
 if(!canBuildTile(i)||grid[i]){say(buildTileRestriction(i)||'This tile is already occupied.',true);return false}
 if(!canBuildKind(k)){if(challengeActive()){say('This structure is restricted by the challenge rules.',true);return false}say(!economyEnabled()?'Economy buildings are disabled in this mode.':k==='market'?'Maximum four Markets.':k==='bank'?'Maximum one Bank.':k==='casino'?'Maximum one Gambling Hall.':'Structure limit reached.',true);return false}if(!defs[k]||gold<buildCost(k)){say('Not enough gold.',true);return false}
 lastRouteFailure='';if(!build(i,k)){say(lastRouteFailure||'Construction is unavailable at this tile right now.',true);return false}
 selected=-1;choice=k;showBuildDock();
 say(k==='wall'?'Stone Wall built. Tap another tile to extend the wall.':defs[k].name+' built. Tap another tile to repeat, or tap Cancel.');hud();return true
}
let battlefieldTool='build';
function fieldToolAllowed(){return liveConstructionAllowed()&&!over&&!pendingBlessing&&challengeCanEdit()&&mpCanAct()&&vsPrep()&&!vsViewingOpponent()&&(!coopActive()||coopCanBuild(coop.slot))}
function fieldToolTarget(t){return !!t&&(!coopActive()||coopCanEdit(coop.slot,t))}
function setBattlefieldTool(tool){clearFieldSelection();battlefieldTool=tool;syncBattlefieldTools()}
function syncBattlefieldTools(){for(const k of ['sell','upgrade','inspect']){const b=$('tool'+k[0].toUpperCase()+k.slice(1));if(!b)continue;b.disabled=k!=='inspect'&&!fieldToolAllowed();b.setAttribute('aria-pressed',String(battlefieldTool===k))}const el=$('battlefield');if(el)el.dataset.tool=battlefieldTool;if(battlefieldTool!=='build'){$('fieldHint').textContent=({sell:'Sell mode · Tap structures to sell',upgrade:'Upgrade mode · Tap towers',inspect:'Inspect mode · Tap tower or enemy'})[battlefieldTool];$('fieldClose').hidden=false}}
// Snapshot the target before showing the parcel readout can resize the live viewport.
let lastParcel=-1;function interact(e){const hitTile=tile(e);lastParcel=hitTile;if(fieldMultiMode||e.ctrlKey||e.metaKey||e.shiftKey&&!choice){if(grid[lastParcel])multiToggle(lastParcel);return}if(e.shiftKey&&choice&&grid[lastParcel])return;const read=$('parcelReadout');if(read){read.hidden=lastParcel<0;if(lastParcel>=0)read.textContent='Tile '+(lastParcel%C+1)+', '+(Math.floor(lastParcel/C)+1)}if(coopActive()&&coop.started)coopPointAt(lastParcel);if(battlefieldTool==='sell'||battlefieldTool==='upgrade'){if(!fieldToolAllowed()){say('Construction edits are unavailable right now.',true);return}const i=hitTile,t=grid[i];if(!fieldToolTarget(t))return;if(battlefieldTool==='sell'){if(mpGuest()){mpCommand('sell',i);return}const amount=sellRefund(t);if(sellStructure(i)){recalcSupport();hud();say(defs[t.type].name+' sold. +'+amount+'G')}else say('Cannot sell now.',true);return}if(t.type==='wall'){beginWallConversion(i);return}if(!upgrades[t.type]||(t.tier||1)>=3){say('No further upgrades available.',true);return}if((t.tier||1)===2){inspect(i);return}if(mpGuest()){mpCommand('upgrade',i,{branch:0});return}if(upgrade(i,0)){recalcSupport();hud();say(stats(grid[i]).name+' upgraded!')}else say('Cannot upgrade now.',true);return}
if(battlefieldTool==='inspect'){const mob=pickBattleMob(e);if(mob){selectBattleMob(mob);return}if(vsViewingOpponent()||!mpCanAct())return;const i=hitTile;if(grid[i])inspect(i);else{clearFieldSelection();battlefieldTool='inspect';syncBattlefieldTools()}return}
if(lastParcel>=0&&grid[lastParcel]&&!vsViewingOpponent()&&mpCanAct()){if(typeof selectTowerContext==='function')selectTowerContext(lastParcel);else inspect(lastParcel);return}
if(!choice){const mob=pickBattleMob(e);if(mob){selectBattleMob(mob);return}}if(vsViewingOpponent()){clearMobSelection();return}if(!mpCanAct())return;clearMobSelection();
 const i=hitTile;
 if(i<0){clearFieldSelection();return}
 if(grid[i]){choice=null;if(typeof selectTowerContext==='function')selectTowerContext(i);else inspect(i);return}
 if(!canBuildTile(i)){clearFieldSelection();say(buildTileRestriction(i),true);return}
 if(!liveConstructionAllowed()||over){clearFieldSelection();say('Construction is available between waves.',true);return}
 if(choice&&defs[choice]){if(typeof mazeStamp!=='undefined'&&mazeStamp)mazeStampPlace(i);else placeSelected(i,choice);return}
 selected=i;choice=null;showBuildDock();
}

let redoHistory=[],redoReplaying=false;
function rememberUndo(label,i,before,goldDelta){if(!redoReplaying)redoHistory.length=0;
 const wordTracking=typeof wordTrackConstruction==='function'?wordTrackConstruction(label,before,grid[i],goldDelta):[];
 if(active){undoHistory.length=0;redoHistory.length=0;return}
 undoHistory.push({label,i,before,goldDelta,wordTracking});
}
function canUndo(){if(coopActive())return coopCanUndo(coop.slot);return challengeCanEdit()&&!mpSession()&&!active&&!over&&!pendingBlessing&&undoHistory.length>0}
function undoConstruction(){
 if(!canUndo())return false;
 const action=undoHistory.at(-1),current=grid[action.i],nextGold=gold-action.goldDelta;
 if(nextGold<0)return false;
 const next=AetherisFortressEngine.editTile(grid,action.i,action.before?{...action.before}:null,findRoutes);
 if(!next)return false;
 gold=nextGold;routes=next;undoHistory.pop();redoHistory.push({...action,after:current?{...current}:null});recordUndo(action);if(typeof wordTrackUndo==='function')wordTrackUndo(action.wordTracking);return action;
}
function undoLastAction(){
 if(coopActive())return coopUndoClick();
 const action=undoConstruction();
 if(!action)return false;
 clearFieldSelection();recalcSupport();hud();say('Undone: '+action.label+'.');return true;
}
function redoLastAction(){if(mpSession()||active||over||pendingBlessing||!challengeCanEdit()||!redoHistory.length)return false;const a=redoHistory.at(-1);let ok=false;redoReplaying=true;try{if(a.label.startsWith('Build ')&&a.after)ok=build(a.i,a.after.type);else if(a.label.startsWith('Convert ')&&a.after)ok=convertWall(a.i,a.after.type);else if(a.label.startsWith('Upgrade ')&&a.after)ok=upgrade(a.i,a.after.branch||0);else if(a.label.startsWith('Sell '))ok=sellStructure(a.i);else if(a.label.startsWith('Repair '))ok=repairStructure(a.i)}finally{redoReplaying=false}if(ok){redoHistory.pop();clearFieldSelection();recalcSupport();hud();say('Redone: '+a.label)}else say('Cannot redo this action now.',true);return ok}
function updateUndoButton(){const redo=$('redo');if(redo)redo.disabled=mpSession()||active||over||pendingBlessing||!challengeCanEdit()||!redoHistory.length;
 const b=$('undo');if(!b)return;
 b.disabled=!canUndo();
 const next=undoHistory.at(-1);
 b.textContent='↶ Undo'+(undoHistory.length?' ('+undoHistory.length+')':'');
 b.title=active?'Undo is available between waves':next?'Undo: '+next.label+' (Ctrl+Z)':'No construction actions to undo';
}
function initUndoUI(){
 $('undo').onclick=undoLastAction;const redo=document.createElement('button');redo.id='redo';redo.type='button';redo.className='field-button';redo.textContent='↷ Redo';redo.title='Redo construction (Ctrl/⌘+Shift+Z or Ctrl/⌘+Y)';redo.onclick=redoLastAction;$('undo').after(redo);window.addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey)||e.altKey||e.repeat||e.target?.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName||'')||document.querySelector('dialog[open]'))return;if(e.key.toLowerCase()==='y'||e.shiftKey&&e.key.toLowerCase()==='z'){if(redoLastAction())e.preventDefault()}});
 window.addEventListener('keydown',e=>{
  if(!(e.ctrlKey||e.metaKey)||e.shiftKey||e.altKey||e.key.toLowerCase()!=='z'||e.repeat||e.target?.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName||'')||document.querySelector('dialog[open]'))return;
  if(canUndo()){e.preventDefault();undoLastAction()}
 });
}

