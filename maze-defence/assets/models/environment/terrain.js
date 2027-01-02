// Main-game adapter for the approved map renderer. The live grid, routes, tower
// stats and floor effects remain authoritative; scenery has no collision or game state.
function createTerrain(THREE,renderer,staticGroup,unitBox,cylinder,mat,meshPart,box,tileWidth,tileDepth,extra={}){
 const layout=mapLayouts[mapId],id=sceneId,native=layout.nativeLayout||layout,n=native.size,unit=C*S/n,coarse=n!==C;
 const built=sceneEngine.buildSharedScene(THREE,{parent:staticGroup,id,C:n,unit,layout:native,depth:abyssActive()?abyssTier:1,kitModule:extra.kitModule,camera:extra.camera,active:i=>mapId!=='convergence'||convergencePortalActive(i)});
 if(coarse){
  if(built.grid?.isLineSegments||built.grid?.isLine)built.grid.visible=false;
  const verts=[],edges=new Set();
  for(let i=0;i<C*C;i++){if(layout.blocked.has(i))continue;const x=i%C,y=Math.floor(i/C);for(const [ax,ay,bx,by] of [[x,y,x+1,y],[x,y,x,y+1],[x+1,y,x+1,y+1],[x,y+1,x+1,y+1]]){const key=ax+','+ay+':'+bx+','+by;if(edges.has(key))continue;edges.add(key);for(const [a,b] of [[ax,ay],[bx,by]])verts.push(a*S-C*S/2,terrainHeight(a*S,b*S)+.55,b*S-C*S/2);}}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
  const lines=new THREE.LineSegments(geo,new THREE.LineBasicMaterial({color:abyssActive()?0x987ab9:0x416d2c,transparent:true,opacity:.38,depthWrite:false}));lines.name='V6 '+C+'x'+C+' playable grid';staticGroup.add(lines);
 }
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
