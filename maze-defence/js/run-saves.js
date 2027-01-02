// Solo endless checkpoints. No live network state or unresolved blessing choices are serialized.
const runSaveKey='aetheris-endless-saves-v1',runSaveVersion=1;
let runCheckpointId=globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random();
function savedRuns(){try{const a=JSON.parse(localStorage.getItem(runSaveKey)||'{}');return a&&typeof a==='object'&&!Array.isArray(a)?a:{}}catch{return {}}}
function writeSavedRuns(a){try{localStorage.setItem(runSaveKey,JSON.stringify(a));return true}catch{return false}}
function runSaveSlot(){return abyssActive()?'abyss':gameMode==='freeplay'?'freeplay':gameMode==='sandbox'?'sandbox':'endless'}
function runSaveEligible(){return !(typeof isMapTestBattle==='function'&&isMapTestBattle())&&!lobbyVisible&&!mpSession()&&!challengeActive()&&!Number.isFinite(campaignLimit())}
function runSaveReady(){return runSaveEligible()&&!active&&!pendingBlessing&&!over&&!blessingBacklog.length}
function runSaveLabel(k){return {abyss:'Abyss Descent',endless:'Endless',freeplay:'Freeplay',sandbox:'Sandbox'}[k]||k}
function runSaveSnapshot(){
 const elapsed=Math.max(0,performance.now()-battleRecord.started);
 return {version:runSaveVersion,layoutRevision:mapLayoutRevision,id:runCheckpointId,slot:runSaveSlot(),date:new Date().toISOString(),map:mapId,mode:gameMode,difficulty,base:mapLayouts[mapId].baseDirection||'N',size:C,abyssTier:abyssActive()?abyssTier:0,ascension:abyssActive()?abyssAscension:0,variant:abyssActive()?abyssVariant:{kind:'standard'},options:{...gameOptions},advanced:{...advanced},advancedSeed,grid,casinoRound,undo:[...undoHistory],gold,lives,wave,speed,fxTime,freeplayLeaks,blessings,damageTotals,damageBreakdown,record:{...battleRecord,elapsed},runes:[...mapRunes],trials:[...trialRolls],boons:abyssActive()?abyssBoons:{},curses:abyssActive()?abyssCurses:{},loadout:abyssActive()?abyssLoadout:{}};
}
function runSaveAndExit(){
 if(!runSaveReady())return;const saves=savedRuns(),slot=runSaveSlot();
 if(saves[slot]&&saves[slot].id!==runCheckpointId&&!confirm('Replace the previous '+runSaveLabel(slot)+' save?'))return;
 saves[slot]=runSaveSnapshot();if(!writeSavedRuns(saves)){say('Unable to save: browser storage is full or disabled.',true);return}
 casualQueue(null);const u=new URL(location.pathname,location.href);if(abyssActive()){if(abyssAscension)u.searchParams.set('realm','ascension');else u.searchParams.set('abyss','1')}else u.searchParams.set('realm','aetheris');location.assign(u.href)
}
function runResume(slot){
 const s=savedRuns()[slot];if(!s||s.version!==runSaveVersion)return;
 const u=new URL(location.pathname,location.href);
 for(const [k,v] of Object.entries({battle:'1',map:s.map,mode:s.mode,difficulty:s.difficulty,base:s.base,random:'0',enemies:s.options.enemyPercent,resources:s.options.resourcePercent,trials:s.options.randomTrials?'1':'0',resume:slot,saveId:s.id}))u.searchParams.set(k,v);
 if(slot==='abyss'){u.searchParams.set('abyssTier',s.abyssTier);u.searchParams.set('ascension',s.ascension||0);if(['elite','cursed'].includes(s.variant?.kind)){u.searchParams.set('variant',s.variant.kind);if(s.variant.kind==='cursed')u.searchParams.set('curses',(s.variant.curses||[]).join(','))}}else writeAdvanced(u,s.advanced);
 location.assign(u.href)
}
function runRestore(){
 const slot=mapParams.get('resume');if(!slot)return false;const s=savedRuns()[slot];
 if(!s||s.id!==mapParams.get('saveId')||s.version!==runSaveVersion||!runSaveEligible()||slot!==runSaveSlot()||s.map!==mapId||s.mode!==gameMode||s.difficulty!==difficulty||s.base!==(mapLayouts[mapId].baseDirection||'N')||s.size!==C||!Array.isArray(s.grid)||s.grid.length!==C*R||!Number.isSafeInteger(s.wave)||s.wave<0||!Number.isFinite(s.gold)||!Number.isFinite(s.lives)||s.lives<=0||s.grid.some(t=>t&&(!defs[t.type]||!Number.isInteger(t.tier)||t.tier<1||t.tier>3))||(abyssActive()&&(s.abyssTier!==abyssTier||(s.ascension||0)!==abyssAscension||(s.variant?.kind||'standard')!==abyssVariant.kind||(abyssVariant.kind==='cursed'&&JSON.stringify(s.variant.curses)!==JSON.stringify(abyssVariant.curses))))){say('Saved run is unavailable or incompatible. Return to the menu.',true);return false}
 const old=grid;grid=s.grid;const path=findRoutes();if(!path){grid=old;say('Saved maze is invalid. Return to the menu.',true);return false}
 runCheckpointId=s.id;casinoRound=s.casinoRound||{wave:-1,count:0,last:""};routes=path;gold=s.gold;lives=s.lives;wave=s.wave;speed=Math.max(1,Math.min(5,Math.floor(s.speed)||1));fxTime=Number(s.fxTime)||0;freeplayLeaks=Number(s.freeplayLeaks)||0;blessings=s.blessings||{};damageTotals=s.damageTotals||{};damageBreakdown=s.damageBreakdown||{physical:0,magic:0,dot:0};advancedSeed=Number(s.advancedSeed)||0;
 mapRunes=new Map(s.runes||[]);trialRolls=new Map(s.trials||[]);currentTrial=null;undoHistory.length=0;for(const x of s.undo||[])undoHistory.push(x);
 if(abyssActive()){abyssBoons=s.boons||{};abyssCurses=abyssPactActive()||s.curses?.wave>wave?s.curses||{}:{};for(const k of Object.keys(abyssLoadout))abyssLoadout[k]=s.loadout?.[k]||{};if(wave>=ABYSS_SIEGE_WAVE)activateAbyssSiege()}
 if(s.record)battleRecord={...s.record,started:performance.now()-Math.max(0,Number(s.record.elapsed)||0),finished:false};
 active=false;over=false;pendingBlessing=false;enemies=[];queue=[];shots=[];fallen=[];spawned=0;spawnClock=0;recalcSupport();clearFieldSelection();hud();preview();updateMapUI();say('Resumed '+runSaveLabel(slot)+' · wave '+wave+' cleared.');return true
}
function runForgetCompleted(){if(!runSaveEligible())return;const a=savedRuns(),k=runSaveSlot();if(a[k]?.id===runCheckpointId){delete a[k];writeSavedRuns(a)}}
function runNewCheckpoint(){runCheckpointId=globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random()}
function runSaveHUD(){const e=$('runSaveExit');if(!e)return;e.hidden=!runSaveEligible();e.disabled=!runSaveReady();e.title=e.disabled?'Save after all enemies and blessing choices are resolved.':'Save the current checkpoint and return to the menu.'}
function initRunSaves(){
 const all=$('savedRunList'),abyss=$('abyssContinue'),abyssActions=$('abyssSaveActions');
 function render(){const a=savedRuns();all.replaceChildren();for(const [k,s] of Object.entries(a)){if(k==='abyss'||s?.version!==runSaveVersion)continue;const card=document.createElement('div');card.className='saved-run-card';const title=document.createElement('strong');title.textContent=runSaveLabel(k)+(k==='abyss'?' · B'+s.abyssTier:'')+' · Wave '+s.wave;const info=document.createElement('small');info.textContent=s.map+' · '+s.gold+'G · '+s.lives+' lives';const btn=document.createElement('button');btn.type='button';btn.className='action';btn.textContent='Continue';btn.onclick=()=>runResume(k);const del=document.createElement('button');del.type='button';del.className='action';del.textContent='Delete';del.onclick=()=>{if(!confirm('Delete this saved run?'))return;const latest=savedRuns();delete latest[k];writeSavedRuns(latest);if(typeof casualQueue==='function')casualQueue(null);render()};card.append(title,info,btn,del);all.append(card)}$('savedRunMenu').hidden=!all.children.length;const hasAbyss=a.abyss?.version===runSaveVersion&&!(a.abyss.ascension>0);abyss.hidden=!hasAbyss;abyssActions.hidden=!hasAbyss;abyss.textContent=hasAbyss?'Continue '+(abyssVariantNames[a.abyss.variant?.kind]||'Descent')+' · B'+a.abyss.abyssTier+' · Wave '+a.abyss.wave:'';abyss.onclick=()=>runResume('abyss');$('abyssDeleteSave').onclick=()=>{if(!confirm('Delete this saved Abyss descent?'))return;const latest=savedRuns();delete latest.abyss;writeSavedRuns(latest);if(typeof casualQueue==='function')casualQueue(null);render()}}
 $('runSaveExit').onclick=runSaveAndExit;render();runSaveHUD()
}
