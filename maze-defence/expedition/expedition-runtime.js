// Loaded only in the Expedition playtest after the main game's normal modules.
function expeditionApplyLayout(preserve=true){
 const current=mapLayouts[mapId],next=expLayout(preserve?grid:null);lanes.splice(0,lanes.length,...next.lanes);
 for(const [k,v] of Object.entries(next))if(k!=='lanes')current[k]=v;
 current.lanes=lanes;endpoints.clear();for(const i of next.reserved)endpoints.add(i);
 expedition.revision++;
}
function expeditionBounds(includePending=false){
 const p=includePending&&expedition.pending?expPlacements(expedition.pending.w,expedition.pending.h).find(q=>q.id===expedition.selected):null,ms=p?[...expedition.modules,p]:expedition.modules;
 return {minX:Math.min(...ms.map(m=>m.x))-.5,maxX:Math.max(...ms.map(m=>m.x+m.w))-.5,minZ:Math.min(...ms.map(m=>m.z))-.5,maxZ:Math.max(...ms.map(m=>m.z+m.h))-.5};
}
function expeditionFit(includePending=false,focus=null){
 const pending=includePending&&expedition.pending?expPlacements(expedition.pending.w,expedition.pending.h).find(q=>q.id===expedition.selected):null,ms=pending?[...expedition.modules,pending]:expedition.modules,overview=!!pending||battleCameraPreset==='overview';
 // Project actual module corners, not the enclosing rectangle's empty sky.
 if(view==='iso'){
  const corners=ms.flatMap(m=>[[m.x-.5,m.z-.5],[m.x+m.w-.5,m.z-.5],[m.x-.5,m.z+m.h-.5],[m.x+m.w-.5,m.z+m.h-.5]]),c=Math.cos(cam.yaw),sn=Math.sin(cam.yaw),v=Math.sin(cam.pitch),px=corners.map(([x,z])=>S*(x*c-z*sn)),py=corners.map(([x,z])=>S*(x*sn+z*c)*v);
  const loX=Math.min(...px),hiX=Math.max(...px),loY=Math.min(...py)-S*2.5,hiY=Math.max(...py)+S*.8,fit=Math.max(.12,Math.min(IW/((hiX-loX)*SX),IH/((hiY-loY)*SX))*.93);
  if(overview){cam.zoom=fit;cam.x=-(loX+hiX)*.5*SX*cam.zoom;cam.y=-(loY+hiY)*.5*SX*cam.zoom}
  else{
   // Near mode is anchored to a combat-sized region as the island grows. FIT remains a full overview.
   cam.zoom=Math.min(10,Math.max(fit*1.08,Math.min(IW/(S*SX*25),IH/(S*SX*15.5))));
   const q=focus||{x:0,z:0},p=P(WX+q.x*S,WY+q.z*S);cam.x=(IW/2-p[0])*cam.zoom;cam.y=(IH/2-p[1])*cam.zoom+S*SX*cam.zoom*.50;
  }
 }else{
  const b=expeditionBounds(includePending),x=(b.minX+b.maxX)*S/2,z=(b.minZ+b.maxZ)*S/2,w=(b.maxX-b.minX)*S,h=(b.maxZ-b.minZ)*S;
  cam.zoom=Math.max(.2,Math.min(IW/(w*FS),IH/(h*FS))*.93);cam.x=-x*FS*cam.zoom;cam.y=-z*FS*cam.zoom;
 }hover=-1;cameraHUD();
}
const expBaseResetCamera=resetCamera;resetCamera=function(){expBaseResetCamera();expeditionFit(!!expedition.pending)};
const expResizeBase=resizeBattleViewport;resizeBattleViewport=function(...args){const did=expResizeBase(...args);if(did&&(battleCameraPreset==='overview'||expedition.pending||view==='flat'))expeditionFit(!!expedition.pending);return did};
neighbors=expNeighbors;
routePassable=function(i,goal,start){return i>=0&&i<C*R&&expedition.owned.has(i)&&!mapLayouts[mapId].blocked.has(i)&&(!grid[i]||!!defs[grid[i].type]?.trap)};
const expOriginalRestriction=buildTileRestriction;
buildTileRestriction=function(i){if(expedition.landscape?.beacons.has(i))return 'Rally beacon — enemies must pass here. Keep clear.';return !expedition.owned.has(i)?(expedition.landscape?.scenic.has(i)?'Woodland coastline — claim a territory here before building.':'Unclaimed sky — attach a terrain module first.'):expOriginalRestriction(i)};
function expeditionPortsReachable(){for(const m of expedition.modules)for(const d of expDirs){if(!findRoute({entry:expGates(m,d)[1],exit:castleCenter}))return false}return true}
const expBasePlan=planLiveRoutes;planLiveRoutes=function(tile){const result=expBasePlan(tile);if(!result)return null;if(!expeditionPortsReachable()){lastRouteFailure='Keep all expansion connectors linked to the Home Keep.';return null}return result};
const expOriginalReset=reset;
reset=function(){expedition.modules=[expCore()];expedition.links.clear();expedition.offer=null;expedition.pending=null;expedition.selected=null;expedition.slot=-1;expedition.purchases=0;expedition.sandbox=false;expeditionApplyLayout(false);expOriginalReset();gold=650;lives=20;recordInitial();expeditionFit();hud()};
function expOptions(){const p=expedition.pending;return p?expPlacements(p.w,p.h):[]}
function expChoose(){const ps=expOptions();if(!ps.some(p=>p.id===expedition.selected))expedition.selected=ps[0]?.id||null;return ps}
function expCanBuy(){return !active&&!pendingBlessing&&!over&&!expedition.pending&&wave>=30&&Math.floor(wave/10)>expedition.slot}
function expNewOffer(){for(let i=0;i<30;i++){const type=expPick(expTypes),w=expPick(expSizes),h=expPick(expSizes),price=Math.max(25,Math.round(type.price*(w*h/225)*Math.pow(1.18,expedition.purchases)/25)*25);if(expPlacements(w,h).length||expPlacements(h,w).length)return {type,w,h,price,rotation:0,landmark:null,biome:Math.random()<expBiomeChance?'desert':'highland'}}return null}
function expEnsureOffer(){if(expCanBuy()&&!expedition.offer)expedition.offer=expNewOffer()}
function expBuy(){expEnsureOffer();const o=expedition.offer;if(!expCanBuy()||!o||gold<o.price)return false;gold-=o.price;expedition.pending={...o,landmark:o.landmarkRolled?o.landmark:Math.random()<.10?expPick(expLandmarks):null,landmarkRolled:true};expedition.offer=null;if(!expOptions().length)[expedition.pending.w,expedition.pending.h]=[expedition.pending.h,expedition.pending.w];expChoose();expeditionFit(true);hud();say(expedition.pending.landmark?'Rare discovery: '+expedition.pending.landmark.name+'! Choose a connector.':'Choose an open connector to attach your new territory.');return true}
function expAttach(){
 if(!expedition.pending||active||pendingBlessing||over)return false;
 const p=expOptions().find(p=>p.id===expedition.selected);if(!p)return false;
 const oldLinks=new Set(expedition.links),m=expLinkModule(p,expedition.pending);
 expeditionApplyLayout();const updated=findRoutes();
 if(!updated||!expeditionPortsReachable()){expedition.modules.pop();p.m.used.delete(p.d);expedition.links=oldLinks;expeditionApplyLayout();say('The new territory would block a route. Try a different connector.',true);hud();return false}
 routes=updated;expedition.slot=Math.floor(wave/10);expedition.purchases++;expedition.pending=null;expedition.selected=null;undoHistory.length=0;redoHistory.length=0;
 if(m.landmark?.id==='treasury')gold+=150+Math.floor(Math.random()*151);recalcSupport();updateMapUI();const [fx,fz]=expCenter(m),[gx,gz]=expPort(p.m,p.d);expeditionFit(false,{x:(fx+gx)*.5,z:(fz+gz)*.5});hud();preview();say(m.type.name+' attached · '+m.w+' × '+m.h+' · Beacon placed'+(m.landmark?' · '+m.landmark.name:''));return true
}
function expRefundPending(){if(!expedition.pending)return;const p=expedition.pending;gold+=p.price;expedition.offer={...p};expedition.pending=null;expedition.selected=null;expeditionFit();hud()}
const expStartWave=startWave;startWave=function(...args){if(expedition.pending){say('Attach or cancel the purchased territory first.',true);return}return expStartWave(...args)};
canRushWave=()=>false;
const expOriginalRewards=finishWaveRewards;finishWaveRewards=function(){const r=expOriginalRewards(),mine=expedition.modules.filter(m=>m.landmark?.id==='mine').length*50;if(mine){gold+=mine;r.total+=mine;r.income+=mine;recordRewards(mine,mine)}if(wave%5===0)lives=Math.min(20,lives+expedition.modules.filter(m=>m.landmark?.id==='fountain').length);if(wave%10===0)expedition.offer=null;return r};
const expOriginalStats=stats;stats=function(t){const d=expOriginalStats(t),l=expedition.cells.get(t.tileIndex)?.landmark?.id;if(!l)return d;const damage=t.type==='nature'?(l==='crystal'?1.10:l==='forest'?1.15:1):1,haste=l==='shrine'?1.10:1,range=l==='obelisk'?1.10:1;return {...d,damage:d.damage*damage,physicalDamage:d.physicalDamage*damage,magicDamage:d.magicDamage*damage,auraDps:(d.auraDps||0)*damage,rate:d.rate/haste,attackSpeed:d.attackSpeed*haste,range:d.range*range,rangeTiles:d.rangeTiles*range}}
let expCostTile=-1;
const expOriginalCost=buildCost;buildCost=function(k){const cost=expOriginalCost(k);return expedition.cells.get(expCostTile)?.landmark?.id==='quarry'?Math.ceil(cost*.8):cost};
function expTileCostWrap(fn){return function(i,...args){const prior=expCostTile;expCostTile=i;try{return fn(i,...args)}finally{expCostTile=prior}}}
buildCore=expTileCostWrap(buildCore);placeSelected=expTileCostWrap(placeSelected);convertWallCore=expTileCostWrap(convertWallCore);
function expeditionBounty(e){return lanes[e.lane]?.expAltar?1.2:1}
function expTestWave(){if(active||pendingBlessing||over||expedition.pending)return;if(!expedition.sandbox&&wave!==0)return;expedition.sandbox=true;wave=Math.max(30,(Math.floor(wave/10)+1)*10);gold+=wave===30?3850:2000;expedition.offer=null;hud();preview();say('Playtest milestone: wave '+wave+' cleared. Try the territory shop.')}
function expUpdateShop(){
 const button=$('expeditionOpen'),info=$('expeditionInfo');if(!button)return;expEnsureOffer();
 const p=expedition.pending,o=expedition.offer,available=expCanBuy(),opts=p?expChoose():[];
 button.textContent='Territory · '+expedition.modules.length;button.dataset.ready=String(available||!!p);
 info.textContent=p?'Choose a connector for '+p.type.name+'.':wave<30?'Opens after wave 30.':active||pendingBlessing?'Available between waves, after blessings.':expedition.slot>=Math.floor(wave/10)?'Next purchase at wave '+((expedition.slot+1)*10)+'.':o?'One randomized module per 10-wave milestone.':'No compatible space remaining.';
 $('expeditionLand').textContent=expedition.owned.size+' tiles • '+lanes.length+' entrances • '+expedition.landscape.beacons.size+' beacons';
 $('expeditionOffer').hidden=!!p;$('expeditionPlacement').hidden=!p;
 $('expeditionOfferName').textContent=o?o.type.name+' · '+o.w+' × '+o.h+(o.biome==='desert'?' · Rare desert discovery':''):'No offer';
 $('expeditionBuy').textContent=o?'Purchase · '+o.price+'G':'Purchase';$('expeditionBuy').disabled=!available||!o||gold<o.price;
 if(p){$('expeditionSelected').textContent=p.type.name+' · '+p.w+' × '+p.h+(p.biome==='desert'?' · Rare desert discovery':'')+(p.landmark?' · '+p.landmark.name+' — '+p.landmark.desc:'');const select=$('expeditionConnector'),sig=opts.map(q=>q.id).join(',');if(select.dataset.signature!==sig){select.replaceChildren(...opts.map(q=>new Option(q.m.type.name+' ('+q.m.id+') · '+expNames[q.d],q.id)));select.dataset.signature=sig}select.value=expedition.selected||'';$('expeditionAttach').disabled=!opts.length||active||pendingBlessing||over}
 $('expeditionJump').hidden=active||pendingBlessing||over||!!p||(!expedition.sandbox&&wave!==0);$('expeditionJump').textContent=expedition.sandbox?'Test next +10 waves':'Test wave 30';
 if(p)$('start').disabled=true;
 $('rush').hidden=true;$('rush').disabled=true;
}
function expRouteHud(){
 const el=$('route'),n=lanes.length;if(!el)return;
 if(el.textContent!==String(n))el.textContent=String(n);
 const b=$('expeditionRouteStat');if(b)b.setAttribute('aria-label',n+(n===1?' entrance':' entrances')+' — view route distances');
 const dlg=$('expeditionRoutesDialog');if(!dlg?.open)return;
 const rows=$('expeditionRoutesList'),sig=lanes.map((l,j)=>l.spawn+':'+(routes[j]?.length||0)).join('|');if(rows.dataset.signature===sig)return;rows.dataset.signature=sig;
 rows.replaceChildren(...lanes.map((l,j)=>{const row=document.createElement('li'),label=document.createElement('span'),distance=document.createElement('strong');label.textContent=(l.spawn||'Entrance '+(j+1))+(Number.isInteger(l.beacon)?' → Beacon '+l.moduleId+' → Keep':' → Keep');label.style.setProperty('--lane-color',l.color||'#d9bd83');distance.textContent=routes[j]?Math.max(0,routes[j].length-1)+' tiles':'No route';row.append(label,distance);return row}));
}
const expBaseHud=hud;hud=function(){expBaseHud();expRouteHud();expUpdateShop()};
function initExpedition(){
 $('battleKicker').textContent='EXPEDITION · ENGINE PLAYTEST';$('battleRealmTitle').textContent='Aetheris Expedition';
 const dialog=$('expeditionDialog');$('expeditionRouteStat').onclick=()=>{$('expeditionRoutesDialog').showModal();expRouteHud()};$('expeditionRoutesClose').onclick=()=>$('expeditionRoutesDialog').close();$('expeditionOpen').onclick=()=>{expUpdateShop();dialog.showModal()};$('expeditionClose').onclick=()=>dialog.close();
 $('expeditionBuy').onclick=()=>{if(expBuy())dialog.close()};$('expeditionAttach').onclick=()=>{if(expAttach())dialog.close()};$('expeditionCancel').onclick=()=>{expRefundPending();dialog.close()};
 $('expeditionRotate').onclick=()=>{const p=expedition.pending;if(!p)return;[p.w,p.h]=[p.h,p.w];p.rotation=(p.rotation+1)%4;expChoose();expeditionFit(true);expUpdateShop()};
 $('expeditionConnector').onchange=e=>{expedition.selected=e.target.value;expeditionFit(true);expUpdateShop()};
 $('expeditionJump').onclick=()=>{expTestWave();expUpdateShop()};
 $('expeditionOpen').title='Open the territory shop and placement controls';
 $('mapSelect').disabled=true;$('modeSelect').disabled=true;$('difficultySelect').disabled=true;$('optionsOpen').hidden=true;
 $('mainMenu').onclick=()=>{if(!wave&&!grid.some(Boolean)||confirm('Leave this temporary Expedition battle?'))location.href='../test1.html'};
 $('runSaveExit').hidden=true;
 expRouteHud();expUpdateShop();expeditionFit();
}
// Test-only local result storage; cloud submission and progression are disabled.
casualQueue=()=>false;accountRankAuto=()=>{};accountRankEligible=()=>false;
