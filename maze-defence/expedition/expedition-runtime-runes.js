// Shared Expedition runtime: production and the isolated playtest.
const expMapTest=typeof isMapTestBattle==='function'&&isMapTestBattle()&&mapParams.get('testRealm')==='avantara';const expPlaytest=location.pathname.endsWith('/expedition-playtest.html')||expMapTest;
function expeditionApplyLayout(preserve=true){
 const current=mapLayouts[mapId],next=expLayout(preserve?grid:null);lanes.splice(0,lanes.length,...next.lanes);
 for(const [k,v] of Object.entries(next))if(k!=='lanes')current[k]=v;
 current.lanes=lanes;endpoints.clear();for(const i of next.reserved)endpoints.add(i);
 expedition.revision++;
}
function expeditionBounds(includePending=false){
 const choices=includePending&&expedition.pending?expOptions():[],ms=[...expedition.modules,...choices];
 return {minX:Math.min(...ms.map(m=>m.x))-.5,maxX:Math.max(...ms.map(m=>m.x+m.w))-.5,minZ:Math.min(...ms.map(m=>m.z))-.5,maxZ:Math.max(...ms.map(m=>m.z+m.h))-.5};
}
function expeditionFit(includePending=false,focus=null){
 const choices=includePending&&expedition.pending?expOptions():[],ms=[...expedition.modules,...choices],overview=choices.length>0||battleCameraPreset==='overview';
 const placementInset=choices.length?Math.min(IH*.27,(($('expeditionPlacement')?.offsetHeight||76)+12)*IH/Math.max(1,canvas.getBoundingClientRect().height)):0,usableHeight=IH-placementInset;
 // Project actual module corners, not the enclosing rectangle's empty sky.
 if(view==='iso'){
  const corners=ms.flatMap(m=>[[m.x-.5,m.z-.5],[m.x+m.w-.5,m.z-.5],[m.x-.5,m.z+m.h-.5],[m.x+m.w-.5,m.z+m.h-.5]]),c=Math.cos(cam.yaw),sn=Math.sin(cam.yaw),v=Math.sin(cam.pitch),px=corners.map(([x,z])=>S*(x*c-z*sn)),py=corners.map(([x,z])=>S*(x*sn+z*c)*v);
  const loX=Math.min(...px),hiX=Math.max(...px),loY=Math.min(...py)-S*2.5,hiY=Math.max(...py)+S*.8,fit=Math.max(.12,Math.min(IW/((hiX-loX)*SX),usableHeight/((hiY-loY)*SX))*.93);
  if(overview){cam.zoom=fit;cam.x=-(loX+hiX)*.5*SX*cam.zoom;cam.y=-(loY+hiY)*.5*SX*cam.zoom+placementInset*.5}
  else{
   // Near mode is anchored to a combat-sized region as the island grows. FIT remains a full overview.
   cam.zoom=Math.min(10,Math.max(fit*1.08,Math.min(IW/(S*SX*25),IH/(S*SX*15.5))));
   const q=focus||{x:0,z:0},p=P(WX+q.x*S,WY+q.z*S);cam.x=(IW/2-p[0])*cam.zoom;cam.y=(IH/2-p[1])*cam.zoom+S*SX*cam.zoom*.50;
  }
 }else{
  const b=expeditionBounds(includePending),x=(b.minX+b.maxX)*S/2,z=(b.minZ+b.maxZ)*S/2,w=(b.maxX-b.minX)*S,h=(b.maxZ-b.minZ)*S;
  cam.zoom=Math.max(.2,Math.min(IW/(w*FS),usableHeight/(h*FS))*.93);cam.x=-x*FS*cam.zoom;cam.y=-z*FS*cam.zoom+placementInset*.5;
 }hover=-1;cameraHUD();
}
const expBaseResetCamera=resetCamera;resetCamera=function(){expBaseResetCamera();expeditionFit(!!expedition.pending)};
const expResizeBase=resizeBattleViewport;resizeBattleViewport=function(...args){const did=expResizeBase(...args);if(did&&(battleCameraPreset==='overview'||expedition.pending||view==='flat'))expeditionFit(!!expedition.pending);return did};
neighbors=expNeighbors;
routePassable=function(i,goal,start){return i>=0&&i<C*R&&expedition.owned.has(i)&&!mapLayouts[mapId].blocked.has(i)&&(!grid[i]||!!defs[grid[i].type]?.trap)};
const expOriginalRestriction=buildTileRestriction;
buildTileRestriction=function(i){
 if(!Number.isInteger(i)||i<0||i>=C*R)return 'Select a tile on the battlefield.';
 if(!expedition.owned.has(i))return expedition.landscape?.scenic.has(i)?'Woodland coastline — claim territory before building.':'Unclaimed sky — attach territory first.';
 if(canBuildTile(i))return '';
 const land=expedition.landscape,m=expedition.cells.get(i);
 if(land.beacons.has(i))return 'Rally beacon — enemies must pass through it.';
 if(land.caveTiles.has(i))return 'Cave entrance — keep the rocky approach clear.';
 if(land.bridges.has(i))return 'Bridge — keep the crossing clear.';
 if(land.water.has(i))return 'Water — cannot build here.';
 if(land.rim.has(i))return 'Raised terrain — cannot build on this slope.';
 if(land.ruins.has(i))return 'Ancient ruins — permanent obstacle.';
 if(land.natural.has(i))return expNaturalNames[land.natural.get(i).kind]+' — natural obstacle.';
 if(m?.id==='core'&&m.reserved.has(i))return 'Home Keep courtyard — cannot build here.';
 if(m?.runic&&m.runicAt&&Math.max(Math.abs(expXY(i)[0]-m.runicAt[0]),Math.abs(expXY(i)[1]-m.runicAt[1]))<=1)return m.runic.name+' — protected runic site.';
 if(m?.landmark&&m.reserved.has(i))return m.landmark.name+' — protected landmark.';
 return expOriginalRestriction(i);
};
const expOriginalReset=reset;
reset=function(){expResetRuneRun();expedition.forming=null;expedition.modules=[expCore()];expedition.links.clear();expedition.offer=null;expedition.pending=null;expedition.selected=null;expedition.slot=-1;expedition.purchases=0;expedition.sandbox=expMapTest;expeditionApplyLayout(false);expOriginalReset();gold=expMapTest&&advanced.unlimitedGold?100000:650;lives=20;recordInitial();expeditionFit();hud()};
function expOptions(){const p=expedition.pending;return p?expPlacements(p.w,p.h).map(q=>({...q,biome:expChooseBiome(q,p.biomeSeed||0)})):[]}
function expParentName(m){return m.id==='core'?'Home Keep':m.id+' · '+m.type.name}
function expParentRoute(m){return [...expBeaconChain(m).map(q=>q.id),'Keep'].join(' → ')}
function expChoose(){const ps=expOptions();if(!ps.some(p=>p.id===expedition.selected))expedition.selected=ps[0]?.id||null;return ps}
function expCanBuy(){return !active&&!pendingBlessing&&!over&&!expForming()&&!expedition.pending&&wave>=30&&Math.floor(wave/10)>expedition.slot}
function expNewOffer(){
 const sizes=expCompatibleSizes();if(!sizes.length)return null;
 const type=expPick(expTypes),{w,h}=expPick(sizes),price=Math.max(25,Math.round(type.price*(w*h/225)*Math.pow(1.18,expedition.purchases)/25)*25);
 return {type,w,h,price,rotation:0,landmark:null,runicRoll:Math.random(),biomeSeed:Math.random()};
}
function expRotationStep(p){return expPlacements(p.h,p.w).length?1:2}
function expEnsureOffer(){if(expCanBuy()&&!expedition.offer)expedition.offer=expNewOffer()}
function expBuy(){expEnsureOffer();const o=expedition.offer;if(!expCanBuy()||!o||gold<o.price||!expPlacements(o.w,o.h).length&&!expPlacements(o.h,o.w).length)return false;gold-=o.price;expedition.pending={...o,discoveryRoll:o.discoveryRoll??Math.random(),discoverySeed:o.discoverySeed??Math.random()};expedition.offer=null;if(!expOptions().length){[expedition.pending.w,expedition.pending.h]=[expedition.pending.h,expedition.pending.w];expedition.pending.rotation=(expedition.pending.rotation+1)%4}expChoose();expeditionFit(true);hud();say('Choose a matching edge to attach your new territory. Discoveries are revealed after placement.');return true}
function expAttach(){
 if(!expedition.pending||active||pendingBlessing||over)return false;
 const p=expOptions().find(p=>p.id===expedition.selected);if(!p)return false;
 // Snapshot the exact current terrain and lanes so rejected expansions never leave stale paths.
 const oldLayout={...mapLayouts[mapId],lanes:lanes.slice()},oldLand=expedition.landscape,oldOwned=expedition.owned,oldCells=expedition.cells,m=expLinkModule(p,{...expedition.pending,biome:p.biome});
 expeditionApplyLayout();const updated=findRoutes(),expected=expedition.modules.reduce((n,q)=>n+q.spawns.length,0);
 if(!updated||lanes.length!==expected||!Number.isInteger(m.beacon)){
  expedition.modules.pop();expRebuildConnections();
  expedition.landscape=oldLand;expedition.owned=oldOwned;expedition.cells=oldCells;lanes.splice(0,lanes.length,...oldLayout.lanes);Object.assign(mapLayouts[mapId],oldLayout,{lanes});endpoints.clear();for(const i of oldLayout.reserved)endpoints.add(i);expedition.revision++;
  say('No route through the new territory. Try another edge, or refund and clear an opening in your walls.',true);hud();return false
 }
 routes=updated;expedition.forming={id:m.id,start:performance.now()};setTimeout(()=>{if(!expForming())hud()},EXP_FORM_MS+80);expedition.slot=Math.floor(wave/10);expedition.purchases++;expedition.pending=null;expedition.selected=null;undoHistory.length=0;redoHistory.length=0;
 if(m.runic)expRegisterRunicSite(m);
 if(m.landmark?.id==='treasury')gold+=150+Math.floor(Math.random()*151);if(m.landmark?.id==='fortress'){expGrantFortress(m);undoHistory.length=0;redoHistory.length=0}recalcSupport();updateMapUI();const [fx,fz]=expCenter(m),[gx,gz]=expPort(p.m,p.d);expeditionFit(false,{x:(fx+gx)*.5,z:(fz+gz)*.5});hud();preview();say(expBiomes[m.biome].name+' · '+m.type.name+' · '+m.w+' × '+m.h+' · '+expedition.contacts.filter(c=>c.a===m.id||c.b===m.id).length+' connected borders · Beacon '+m.id+' linked'+(m.landmark?' · Discovered '+m.landmark.name+' — '+m.landmark.desc:''));return true
}
function expRefundPending(){if(!expedition.pending)return;const p=expedition.pending;gold+=p.price;expedition.offer={...p};expedition.pending=null;expedition.selected=null;expeditionFit();hud()}
const expStartWave=startWave;startWave=function(...args){if(expedition.pending){say('Attach or cancel the purchased territory first.',true);return}if(expForming()){say('Your new territory is still rising.',true);return}return expStartWave(...args)};
const expBaseCanRush=canRushWave;
function expRushMilestone(n){return n>=30&&n%10===0}
canRushWave=()=>!expedition.pending&&!expForming()&&!expRushMilestone(wave)&&expBaseCanRush();
const expOriginalRewards=finishWaveRewards;
finishWaveRewards=function(){
 const first=rushFrom||wave,last=wave,r=expOriginalRewards();
 const mine=expedition.modules.filter(m=>m.landmark?.id==='mine').length*50*(last-first+1);
 if(mine){gold+=mine;r.total+=mine;r.income+=mine;recordRewards(mine,mine)}
 const milestones=Math.floor(last/5)-Math.floor((first-1)/5);
 if(milestones)lives=Math.min(20,lives+milestones*expedition.modules.filter(m=>['fountain','oasis'].includes(m.landmark?.id)).length);
 if(Math.floor(last/10)>Math.floor((first-1)/10))expedition.offer=null;
 expRuneClear(first,last);
 return r;
};
const expOriginalStats=stats;
function expDiscoveryStats(d,t,l){
 if(!l)return d;
 const fire=['flame','flamejet','burning','flameTrap'].includes(t.type),ice=['ice','iceTrap'].includes(t.type),nature=t.type==='nature';
 const allDamage=(l==='forest'&&nature||l==='ember'&&fire||l==='frost'&&ice)?1.15:l==='frozen'&&ice?1.10:1;
 const magic=l==='crystal'?1.10:l==='nexus'?1.15:1,haste=l==='shrine'?1.10:l==='nexus'?1.05:1,range=l==='obelisk'?1.10:1;
 const out={...d};if(typeof d.physicalDamage==='number')out.physicalDamage=d.physicalDamage*allDamage;if(typeof d.magicDamage==='number')out.magicDamage=d.magicDamage*allDamage*magic;
 if(typeof d.damage==='number')out.damage=(d.damage+(d.magicDamage||0)*(magic-1))*allDamage;
 for(const k of ['rate','attackInterval'])if(typeof d[k]==='number')out[k]=d[k]/haste;
 if(typeof d.attackSpeed==='number')out.attackSpeed=d.attackSpeed*haste;
 for(const k of ['range','rangeTiles'])if(typeof d[k]==='number'&&!d.fixedRange)out[k]=d[k]*range;
 if(typeof d.auraDps==='number')out.auraDps=d.auraDps*allDamage*magic;
 if(t.type==='market'&&l==='fertile'&&typeof d.income==='number')out.income=d.income*1.15;
 return out;
}
stats=function(t){return expDiscoveryStats(expOriginalStats(t),t,expedition.cells.get(t.tileIndex)?.landmark?.id)};
const expOriginalUpgradeCost=upgradeCost;
upgradeCost=function(t){const cost=expOriginalUpgradeCost(t),l=expedition.cells.get(t.tileIndex)?.landmark?.id;return Math.ceil(cost*(l==='iron'?.9:l==='forge'?.8:1))};
let expCostTile=-1,expFreeWallGrant=false;
const expOriginalCost=buildCost;
function expDiscoveryBuildCost(cost,k,l){const tower=k!=='wall'&&!['market','bank','casino'].includes(k)&&!defs[k]?.trap;return Math.ceil(cost*(l==='quarry'&&k==='wall'?.75:l==='logging'&&tower?.85:1))}
buildCost=function(k){if(expFreeWallGrant&&k==='wall')return 0;const cost=expOriginalCost(k),i=expCostTile>=0?expCostTile:(typeof selected==='number'?selected:-1);return expDiscoveryBuildCost(cost,k,expedition.cells.get(i)?.landmark?.id)};
function expGrantFortress(m){
 const [x,z]=m.landmarkAt||expCenter(m),tiles=[...m.owned].filter(i=>{const [a,b]=expXY(i);return Math.max(Math.abs(a-x),Math.abs(b-z))===2&&canBuildTile(i)&&!grid[i]});
 let placed=0;expFreeWallGrant=true;try{for(const i of tiles){if(build(i,'wall'))placed++;if(placed===4)break}}finally{expFreeWallGrant=false}return placed;
}
function expTileCostWrap(fn){return function(i,...args){const prior=expCostTile;expCostTile=i;try{return fn(i,...args)}finally{expCostTile=prior}}}
buildCore=expTileCostWrap(buildCore);placeSelected=expTileCostWrap(placeSelected);convertWallCore=expTileCostWrap(convertWallCore);
function expeditionBounty(e){return lanes[e.lane]?.expAltar?1.2:1}
function expTestWave(){if(!expPlaytest||active||pendingBlessing||over||expedition.pending||expForming())return;if(!expedition.sandbox&&wave!==0)return;expedition.sandbox=true;wave=Math.max(30,(Math.floor(wave/10)+1)*10);gold+=wave===30?3850:2000;expedition.offer=null;hud();preview();say('Playtest milestone: wave '+wave+' cleared. Try the territory shop.')}
function expUpdateShop(){
 const button=$('expeditionOpen'),info=$('expeditionInfo');if(!button)return;expEnsureOffer();
 const p=expedition.pending,o=expedition.offer,available=expCanBuy(),opts=p?expChoose():[],chosen=opts.find(q=>q.id===expedition.selected),same=chosen?opts.filter(q=>expFootprint(q)===expFootprint(chosen)):[];
 button.textContent='Territory · '+expedition.modules.length;button.dataset.ready=String(available||!!p);button.hidden=!!p;
 info.textContent=p?'Choose a matching edge for '+p.type.name+'.':wave<30?'Opens after wave 30.':active||pendingBlessing?'Available between waves, after blessings.':expedition.slot>=Math.floor(wave/10)?'Next purchase at wave '+((expedition.slot+1)*10)+'.':o?'One randomized module per 10-wave milestone. Offered dimensions match at least one open edge.':'No compatible space remaining.';
 $('expeditionLand').textContent=expedition.owned.size+' tiles • '+lanes.length+' entrances • '+expedition.landscape.beacons.size+' beacons • '+(expedition.contacts?.length||0)+' connected borders';
 const list=$('expeditionDiscoveries');if(list){const found=expedition.modules.filter(m=>m.landmark),sig=found.map(m=>m.id+':'+m.landmark.id).join('|');if(list.dataset.signature!==sig){list.dataset.signature=sig;list.replaceChildren(...found.map(m=>{const row=document.createElement('li'),name=document.createElement('strong'),desc=document.createElement('span');name.textContent=m.id+' · '+m.landmark.name;desc.textContent=m.landmark.desc;row.append(name,desc);return row}))}list.hidden=!found.length}
 $('expeditionOffer').hidden=!!p;$('expeditionPlacement').hidden=!p;
 $('expeditionOfferName').textContent=o?o.type.name+' · '+o.w+' × '+o.h:'No offer';
 $('expeditionBuy').textContent=o?'Purchase · '+o.price+'G':'Purchase';$('expeditionBuy').disabled=!available||!o||gold<o.price;
 if(p){
  $('expeditionSelected').textContent=p.type.name+' · '+p.w+' × '+p.h+(chosen?' · '+expBiomes[chosen.biome].name:'');
  $('expeditionRotate').textContent=expRotationStep(p)===1?'Rotate 90°':'Rotate 180°';
  $('expeditionPlacementHint').textContent=opts.length?(same.length>1?'Choose the parent connector. All touching borders open.':'Tap a highlighted territory to place it.'):'No compatible edge. Refund or rotate.';
  const chain=$('expeditionParentRoute');if(chain)chain.textContent=chosen?'New beacon → '+expParentRoute(chosen.m):'';
  const parentChoices=$('expeditionParentChoices');
  if(parentChoices){parentChoices.hidden=same.length<2;const sig=same.map(q=>q.id).join('|');if(parentChoices.dataset.signature!==sig){parentChoices.dataset.signature=sig;parentChoices.replaceChildren(...(same.length>1?same.map(q=>{const b=document.createElement('button');b.type='button';b.className='action';b.textContent='Via '+expParentName(q.m);b.title='New beacon → '+expParentRoute(q.m);b.onclick=()=>expPlaceCandidate(q.id);return b}):[]))}}

 }
 expSyncPlacementMarkers();

 $('expeditionJump').hidden=!expPlaytest||active||pendingBlessing||over||!!p||(!expedition.sandbox&&wave!==0);$('expeditionJump').disabled=!expPlaytest;$('expeditionJump').textContent=expedition.sandbox&&wave>=30?'Test next +10 waves':'Test wave 30';
 expRenderRunePanel();
 if(p||expForming())$('start').disabled=true;
 $('rush').hidden=false;
 $('rush').disabled=!canRushWave();
 $('rush').title=active&&expRushMilestone(wave)?'Clear this territory milestone before sending another wave.':'Send the next wave now. Earlier enemies remain.';
}
// Placement lives on the battlefield. Ghosts are world anchored, while accessible
// controls keep a consistent tap target at every camera zoom.
let expMarkerSignature='',expMarkerOptions=[];
function expPlaceCandidate(id){if(!expedition.pending||!expOptions().some(q=>q.id===id))return false;expedition.selected=id;return expAttach()}
function expCandidateAt(wx,wy,opts=expOptions()){
 const x=wx/S-EXP_MID-.5,z=wy/S-EXP_MID-.5;
 const matches=opts.filter(q=>x>=q.x-.5&&x<=q.x+q.w-.5&&z>=q.z-.5&&z<=q.z+q.h-.5);
 return matches.sort((a,b)=>{const [ax,az]=expCenter(a),[bx,bz]=expCenter(b);return Math.hypot(x-ax,z-az)-Math.hypot(x-bx,z-bz)||(a.id===expedition.selected?-1:1)})[0]||null;
}
function expPlacementPoint(q,opts=expOptions()){
 const [x,z]=expMarkerCenter(q,opts),wx=WX+x*S,wy=WY+z*S;
 const [u,v]=view==='iso'?P(wx,wy):[FX+wx*FS,FY+wy*FS];
 return [IW/2+cam.x+(u-IW/2)*cam.zoom,IH/2+cam.y+(v-IH/2)*cam.zoom];
}
function expSyncPlacementMarkers(){
 const layer=$('expeditionMarkers');if(!layer)return;
 if(!expedition.pending){layer.hidden=true;if(expMarkerSignature){layer.replaceChildren();expMarkerSignature='';expMarkerOptions=[]}return}
 const opts=expOptions(),sig=opts.map(q=>[q.id,q.x,q.z,q.w,q.h].join(':')).join('|');layer.hidden=false;
 if(sig!==expMarkerSignature){expMarkerSignature=sig;expMarkerOptions=opts;
  layer.replaceChildren(...opts.map(q=>{const b=document.createElement('button');b.type='button';b.className='expedition-marker';b.textContent='+';const tag=document.createElement('span');tag.className='expedition-biome-label';tag.textContent=opts.some(other=>other.id!==q.id&&expFootprint(other)===expFootprint(q))?'Via '+(q.m.id==='core'?'Keep':q.m.id):expBiomes[q.biome].name;b.append(tag);b.title=expBiomes[q.biome].name+' · Attach to '+expParentName(q.m)+' · '+expNames[q.d]+' · New beacon → '+expParentRoute(q.m);b.style.setProperty('--biome-color','#'+expBiomes[q.biome].color.toString(16).padStart(6,'0'));b.setAttribute('aria-label',b.title+' · '+q.w+' by '+q.h+' tiles');b.onpointerenter=()=>{if(expedition.pending){expedition.selected=q.id;expUpdateShop()}};b.onfocus=()=>{if(expedition.pending){expedition.selected=q.id;expUpdateShop()}};b.onclick=e=>{e.stopPropagation();expPlaceCandidate(q.id)};return b}));
 }
 const rect=canvas.getBoundingClientRect(),root=layer.getBoundingClientRect();
 if(!(rect.width>0&&rect.height>0))return;
 for(let i=0;i<expMarkerOptions.length;i++){
  const q=expMarkerOptions[i],b=layer.children[i],[sx,sy]=expPlacementPoint(q,expMarkerOptions),x=rect.left-root.left+sx/IW*rect.width,y=rect.top-root.top+sy/IH*rect.height;
  b.hidden=x<16||y<16||x>root.width-16||y>root.height-16;b.style.left=x+'px';b.style.top=y+'px';b.classList.toggle('selected',q.id===expedition.selected);
 }
}
const expBaseDraw=draw;draw=function(...args){const r=expBaseDraw(...args);expSyncPlacementMarkers();return r};
const expBaseInteract=interact;interact=function(e){
 if(expForming()){say('Your new territory is still rising.',true);return}if(!expedition.pending)return expBaseInteract(e);
 const candidate=expCandidateAt(...ground(...pointer(e)));if(candidate){const same=expOptions().filter(q=>expFootprint(q)===expFootprint(candidate));if(same.length>1){expedition.selected=candidate.id;expUpdateShop();say('Choose which parent beacon the new territory connects to. All touching borders will open.')}else expPlaceCandidate(candidate.id)}else say('Tap a highlighted territory, or rotate to another matching edge.',true);
};
const expBaseWallDraw=wallDrawActive;wallDrawActive=function(){return !expedition.pending&&!expForming()&&expBaseWallDraw()};
const expBaseWallStart=wallStrokeStart;wallStrokeStart=function(...args){return !expedition.pending&&!expForming()&&expBaseWallStart(...args)};
// The base wall gesture only says "blocked or unaffordable". Report the precise reason.
const expBaseWallMove=wallStrokeMove,expBaseWallEnd=wallStrokeEnd;
let expDeniedTile=-1,expDeniedUntil=0;
function expWallCost(i){const prior=expCostTile;expCostTile=i;try{return buildCost('wall')}finally{expCostTile=prior}}
const expBaseParcelMarker=drawParcelMarker;drawParcelMarker=function(){
 expBaseParcelMarker();if(expedition.pending||expDeniedTile<0||performance.now()>expDeniedUntil)return;
 const [x,y]=center(expDeniedTile);if(view==='flat'){ctx.strokeStyle='#f27878';ctx.lineWidth=3;ctx.strokeRect(x-S/2+2,y-S/2+2,S-4,S-4)}else poly(square(x,y,S-4,S-4,4),null,'#f27878',3);
};
wallStrokeMove=function(e){
 if(mpGuest())return expBaseWallMove(e);
 const s=wallStroke;if(!s||s.id!==e.pointerId)return false;if(s.suspended||expedition.pending||expForming()||!wallStrokeAllowed())return true;
 const i=tile(e,true);if(i<0){s.last=-1;return true}
 let changed=false;
 for(const j of wallTiles(s.last<0?i:s.last,i,C)){
  if(s.visited.has(j))continue;s.visited.add(j);if(grid[j]?.type==='wall')continue;
  let reason='';
  if(!canBuildTile(j))reason=buildTileRestriction(j);
  else if(grid[j])reason='A structure already occupies this tile.';
  else if(!canBuildKind('wall'))reason='Wall construction is restricted.';
  else if(gold<expWallCost(j))reason='Not enough gold.';
  else{lastRouteFailure='';if(build(j,'wall')){s.built++;changed=true;continue}reason=lastRouteFailure||'This wall cannot be built right now.'}
  expDeniedTile=j;expDeniedUntil=performance.now()+1600;s.skipped++;if(!s.expReasons)s.expReasons=new Map();s.expReasons.set(reason,(s.expReasons.get(reason)||0)+1);
 }
 s.last=i;hover=i;if(changed)hud();return true;
};
wallStrokeEnd=function(e,cancel=false){
 const s=wallStroke,result=expBaseWallEnd(e,cancel);
 if(result&&s?.expReasons?.size&&!mpGuest()){
  const [reason,count]=[...s.expReasons].sort((a,b)=>b[1]-a[1])[0];
  say(s.built+' wall'+(s.built===1?'':'s')+' built · '+s.skipped+' skipped: '+reason+(s.expReasons.size>1?' (additional restrictions)':''),!s.built);
 }
 return result;
};

function expRouteHud(){
 const el=$('route'),n=lanes.length;if(!el)return;
 if(el.textContent!==String(n))el.textContent=String(n);
 const b=$('expeditionRouteStat');if(b)b.setAttribute('aria-label',n+(n===1?' entrance':' entrances')+' — view route distances');
 const dlg=$('expeditionRoutesDialog');if(!dlg?.open)return;
 const rows=$('expeditionRoutesList'),sig=lanes.map((l,j)=>l.spawn+':'+(l.beaconIds||[]).join(',')+':'+(routes[j]?.length||0)).join('|');if(rows.dataset.signature===sig)return;rows.dataset.signature=sig;
 rows.replaceChildren(...lanes.map((l,j)=>{const row=document.createElement('li'),label=document.createElement('span'),distance=document.createElement('strong');label.textContent=(l.spawn||'Entrance '+(j+1))+((l.beaconIds||[]).map(id=>' → Beacon '+id).join('')+' → Keep');label.style.setProperty('--lane-color',l.color||'#d9bd83');distance.textContent=routes[j]?Math.max(0,routes[j].length-1)+' tiles':'No route';row.append(label,distance);return row}));
}
const expBaseHud=hud;hud=function(){expBaseHud();expRouteHud();expUpdateShop()};
function initExpedition(){
 $('battleKicker').textContent=expPlaytest?'EXPEDITION · ENGINE PLAYTEST':'AVENTARA · THE ENDLESS FRONTIER';$('battleRealmTitle').textContent=expPlaytest?expMapTest?'Avantara · Map Test':'Aetheris Expedition':'Aventara';
 const dialog=$('expeditionDialog');$('expeditionRouteStat').onclick=()=>{$('expeditionRoutesDialog').showModal();expRouteHud()};$('expeditionRoutesClose').onclick=()=>$('expeditionRoutesDialog').close();$('expeditionOpen').onclick=()=>{if(expedition.pending){expeditionFit(true);return}expUpdateShop();dialog.showModal()};$('expeditionClose').onclick=()=>dialog.close();
 $('expeditionBuy').onclick=()=>{if(expBuy()){dialog.close();expeditionFit(true);expSyncPlacementMarkers()}};$('expeditionCancel').onclick=()=>{expRefundPending();dialog.close()};
 $('expeditionRotate').onclick=()=>{const p=expedition.pending;if(!p)return;const step=expRotationStep(p);if(step===1)[p.w,p.h]=[p.h,p.w];p.rotation=(p.rotation+step)%4;expChoose();expeditionFit(true);expUpdateShop()};
 $('expeditionJump').onclick=()=>{expTestWave();expUpdateShop()};
 $('expeditionOpen').title='Open the territory shop and placement controls';
 expInstallRunePanel();
 $('mapSelect').disabled=true;$('modeSelect').disabled=true;$('difficultySelect').disabled=true;$('optionsOpen').hidden=true;
 const leave=()=>{if(over||!wave&&!grid.some(Boolean)||confirm('Return to main menu? Your current Aventara run will end.'))location.href='index.html'};
 $('mainMenu').onclick=leave;
 $('resultExitMain').onclick=leave;
 $('resultChangeMain').hidden=true;
 $('resultReplayMain').onclick=()=>{$('battleResults').close();reset()};
 $('runSaveExit').hidden=true;
 expRouteHud();expUpdateShop();expeditionFit();
}
// Atlas checkpoints and account rankings require a separate format; keep existing modes safe.
runSaveEligible=()=>false;casualQueue=()=>false;accountRankAuto=()=>{};accountRankEligible=()=>false;
