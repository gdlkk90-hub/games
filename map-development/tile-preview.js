// Fit a visual model to one construction tile without changing the logical root.
export function fitPreviewTower(T,model,tileSize,{extraHeight=1.08}={}){
 const bounds=new T.Box3().setFromObject(model),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());
 const extent=Math.max(size.x,size.z);
 if(!Number.isFinite(extent)||extent<=0)throw new Error('Invalid preview tower footprint');
 const scale=tileSize/extent,root=new T.Group(),visual=new T.Group();
 visual.name='TileSizedTowerVisual';
 // Keep the original silhouette, center it on the tile, then lift from the base.
 model.position.sub(new T.Vector3(center.x,bounds.min.y,center.z));
 visual.scale.set(scale,scale*extraHeight,scale);visual.add(model);root.add(visual);return root;
}
