// Main-game adapter for the approved map renderer. The live grid, routes, tower
// stats and floor effects remain authoritative; scenery has no collision or game state.
function createTerrain(THREE,renderer,staticGroup,unitBox,cylinder,mat,meshPart,box,tileWidth,tileDepth,extra={}){
 const layout=mapLayouts[mapId],id=sceneId;
 const built=sceneEngine.buildSharedScene(THREE,{parent:staticGroup,id,C,unit:S,layout,depth:abyssActive()?abyssTier:1,kitModule:extra.kitModule,camera:extra.camera,active:i=>mapId!=='convergence'||convergencePortalActive(i)});
 let lastCheck=-Infinity,oldOccupancy='',oldRoutes='',oldRunes='',runeMesh=null;
 function refreshRuneGeometry(runes){
  if(runeMesh){runeMesh.removeFromParent();const geos=new Set(),mats=new Set();runeMesh.traverse(o=>{if(o.geometry)geos.add(o.geometry);if(o.material)mats.add(o.material)});for(const g of geos)g.dispose();for(const m of mats)m.dispose();}
  runeMesh=sceneEngine.labyrinthRuneTiles(THREE,built.group,C,sceneProfile.native,{runes});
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
   built.fieldDressing.sync(grid,layout,[...(routes||[]),[...runeMap.keys()]]);
   oldOccupancy=occupancySig;oldRoutes=routeSig;oldRunes=runeSig;
  }
 };
}
