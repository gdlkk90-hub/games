// Main-game adapter for the approved map renderer. The live grid, routes, tower
// stats and floor effects remain authoritative; scenery has no collision or game state.
function createTerrain(THREE,renderer,staticGroup,unitBox,cylinder,mat,meshPart,box,tileWidth,tileDepth,extra={}){
 const layout=mapLayouts[mapId],id=sceneId,native=layout.nativeLayout||layout,n=native.size,unit=C*S/n,coarse=n!==C;
 const built=sceneEngine.buildSharedScene(THREE,{parent:staticGroup,id,C:n,unit,layout:native,depth:abyssActive()?abyssTier:1,kitModule:extra.kitModule,camera:extra.camera,active:i=>mapId!=='convergence'||convergencePortalActive(i)});
 // Follow the gameplay grid even when scenery was authored at a different resolution.
 const bevelProfile=sceneEngine.profile(id,n,unit,abyssActive()?abyssTier:1);
 const exact=['frontier','crossing','desert'].includes(id);
 const offset=(exact?.025:id==='abyss'?.035:id==='bastions'?.28:0)*bevelProfile.scale;
 const theme=abyssActive()?'abyss':id==='desert'||id==='bastions'?'desert':id==='convergence'?'arcane':'grass';
 globalThis.AetherisFloorBevel.addGrid(THREE,{
  parent:staticGroup,columns:C,size:S,theme,
  valid:i=>!layout.blocked.has(i)&&!layout.bridges?.has(i)&&!layout.stairs?.has(i),
  height:(i,x,z)=>terrainHeight((x+.5)*S,(z+.5)*S)+offset
 });
 // Some scene engines return their actual floor mesh as "grid"; never hide that.
 if(built.grid&&(built.grid.isLineSegments||built.grid.isLine||(exact&&built.grid.isGroup)))built.grid.visible=false;
 let lastCheck=-Infinity,oldOccupancy='',oldRoutes='',oldRunes='',runeMesh=null;
 function refreshRuneGeometry(runes){
  if(runeMesh){runeMesh.removeFromParent();const geos=new Set(),mats=new Set();runeMesh.traverse(o=>{if(o.geometry)geos.add(o.geometry);if(o.material)mats.add(o.material)});for(const g of geos)g.dispose();for(const m of mats)m.dispose();}
  runeMesh=sceneEngine.labyrinthRuneTiles(THREE,built.group,C,sceneProfile.native*n/C,{runes});
 }
 return ()=>{
  const now=performance.now();built.tick(now);
  if(!built.fieldDressing||now-lastCheck<100)return;
  lastCheck=now;
  // Hide nonblocking plants, stones and relief under towers, occupied rune tiles and the guide trail.
  const occupied=[];for(let i=0;i<grid.length;i++)if(grid[i])occupied.push(i);
  const occupancySig=occupied.join(','),routeSig=JSON.stringify(routes||[]);
  const runeMap=id==='labyrinth'?mapRunes:new Map(),runeSig=JSON.stringify([...runeMap]);
  if(id==='labyrinth'&&runeSig!==oldRunes)refreshRuneGeometry(runeMap);
  if(occupancySig!==oldOccupancy||routeSig!==oldRoutes||runeSig!==oldRunes){
   if(coarse){const hidden=new Set([...occupied,...(routes||[]).flat(),...runeMap.keys(),...layout.lanes.flatMap(l=>[l.entry,l.exit])]),nativeOccupied=Array(n*n).fill(false);
    for(let y=0;y<n;y++)for(let x=0;x<n;x++)for(let b=Math.floor(y*C/n);b<Math.ceil((y+1)*C/n);b++)for(let a=Math.floor(x*C/n);a<Math.ceil((x+1)*C/n);a++)if(hidden.has(b*C+a))nativeOccupied[y*n+x]=true;
    built.fieldDressing.sync(nativeOccupied,native,[]);
   }else built.fieldDressing.sync(grid,layout,[...(routes||[]),[...runeMap.keys()]]);
   oldOccupancy=occupancySig;oldRoutes=routeSig;oldRunes=runeSig;
  }
 };
}
