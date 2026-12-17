function createTerrain(THREE,renderer,staticGroup,unitBox,cylinder,mat,meshPart,box,tileWidth,tileDepth,extra={}){
 const id=abyssActive()&&!['bastions','crossing','convergence'].includes(mapId)?'abyss':mapId;
 const test=globalThis.AetherisTestScene.buildSharedScene(THREE,{parent:staticGroup,id,C,unit:S,layout:mapLayouts[mapId],depth:typeof abyssTier==='undefined'?1:abyssTier,kitModule:extra.kitModule,camera:extra.camera,active:i=>mapId!=='convergence'||convergencePortalActive(i)});
 return ()=>test.tick(performance.now());
}
