// No legacy terrain generator. Select the extracted test scene.
function createTerrain(THREE,renderer,staticGroup,unitBox,cylinder,mat,meshPart,box,tileWidth,tileDepth,extra={}){
 const scene=globalThis.AetherisTestScene,layout=mapLayouts[mapId],options={parent:staticGroup,C,S,layout,mapId};
 let test;
 if(abyssActive()&&!['bastions','crossing','convergence'].includes(mapId))test=scene.buildAbyssTestScene(THREE,{...options,halfField:tileWidth/2,depth:abyssTier,kitModule:extra.kitModule,camera:extra.camera});
 else if(mapId==='frontier'&&C===31)test=scene.buildExactPreviewScene(THREE,{parent:staticGroup,variant:'forest',unit:S});
 else if(mapId==='frontier')test=scene.buildForestTestScene(THREE,{...options,half:tileWidth/2,rotation:layout.keepRotation??0,count:C,gridVisible:true});
 else if(mapId==='bastions')test=scene.buildBastionTestScene(THREE,options);
 else if(mapId==='crossing')test=scene.buildExactPreviewScene(THREE,{parent:staticGroup,variant:'river',unit:S});
 else test=scene.buildTacticalTestScene(THREE,{...options,active:i=>mapId!=='convergence'||convergencePortalActive(i)});
 return ()=>test.tick(performance.now());
}
