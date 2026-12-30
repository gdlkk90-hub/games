// Expedition-only adapter: uses the game's biome kit and masonry, plus the V4 module landscape.
function createTerrain(T,renderer,staticGroup,unitBox,cylinder,baseMat,meshPart,baseBox,tileWidth,tileDepth,extra={}){
 const World=globalThis.AetherisWorld,Kit=globalThis.AetherisBiomeKit;
 const terrain=new T.Group(),overlay=new T.Group();terrain.scale.setScalar(S);overlay.scale.setScalar(S);staticGroup.add(terrain,overlay);
 const key=(x,z)=>x+','+z,coord=k=>k.split(',').map(Number),rand=expRand,clamp=expClamp,dirs=expDirs,delta=expDelta;
 const state={owned:new Set(),blocked:new Map(),reserved:new Set(),spawns:[],spawnOrigins:new Map(),modules:[],cells:new Map()};
 const moduleGroups=new Map(),tileObjects=[];
const mats=new Map(),geo=new Map();function mat(c){const id=c?.isColor?c.getHex():c;if(!mats.has(id))mats.set(id,new T.MeshStandardMaterial({color:id,roughness:.87,flatShading:true}));return mats.get(id)}
function geometry(shape){if(!geo.has(shape))geo.set(shape,shape==='box'?new T.BoxGeometry(1,1,1):shape==='cone'?new T.ConeGeometry(.5,1,7):shape==='bough'?new T.CylinderGeometry(.055,.5,1,6,1):shape==='cyl'?new T.CylinderGeometry(.5,.5,1,9):shape==='rock'?new T.IcosahedronGeometry(.5,0):new T.OctahedronGeometry(.5));return geo.get(shape)}
function part(parent,shape,c,x,y,z,sx,sy,sz,rot=0){const m=new T.Mesh(geometry(shape),mat(c));m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.rotation.y=rot;m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
const box=(g,c,x,y,z,w,h,d)=>part(g,'box',c,x,y,z,w,h,d);const grass=[0x8da950,0x87a34b,0x92ac54,0x809d48,0x8ba64e,0x8eaa51];
// These prefabs are the same masonry/arch models used by the battle renderer.
const prefabCache=new Map();
function normalized(root,width){root.updateMatrixWorld(true);const bounds=new T.Box3().setFromObject(root),size=bounds.getSize(new T.Vector3()),mid=bounds.getCenter(new T.Vector3()),scale=width/Math.max(size.x,size.z);const frame=new T.Group();root.scale.multiplyScalar(scale);root.position.set(-mid.x*scale,-bounds.min.y*scale,-mid.z*scale);frame.add(root);return frame}
function structurePrefab(kind,desert=false){const id=kind+':'+desert;if(!prefabCache.has(id)){const model=new T.Group();World.buildStructure(T,model,kind,{unit:2.6,desert});const lights=[];model.traverse(o=>{if(o.isLight)lights.push(o)});for(const light of lights)light.removeFromParent();Kit.batchMasonry(T,model);prefabCache.set(id,normalized(model,kind==='keep'?4.4:3.15))}return prefabCache.get(id).clone(true)}
function castle(g,x,z){
 // The manor garden fits entirely inside the original five-by-five reserved keep.
 const estate=new T.Group(); estate.position.set(x,0,z);g.add(estate);
 box(estate,0x737f64,0,.045,0,4.94,.09,4.94);box(estate,0x9bb265,0,.11,0,4.82,.045,4.82);
 for(const side of [-1,1]){
   for(const p of [-1.85,-1.35,1.35,1.85]){box(estate,0x8f9b7f,side*2.31,.14,p,.24,.10,.49);box(estate,0x6d8b48,side*2.31,.20,p,.22,.05,.43)}
   for(const p of [-1.74,1.74]){box(estate,0xb0b29a,p,.14,side*2.31,.55,.1,.24);for(let i=0;i<4;i++){const q=p+(i-1.5)*.11;part(estate,'rock',i%2?0x49753b:0x719651,q,.24,side*2.30,.14,.16,.15,i)}}
 }
 for(const a of [-2.20,2.20])for(const b of [-2.20,2.20]){box(estate,0x777f6b,a,.14,b,.43,.10,.43);box(estate,0x96a66a,a,.20,b,.39,.045,.39);tree(estate,a,b,.23,.43,'highland');for(let j=0;j<3;j++)part(estate,'rock',[0xe5cf7e,0xf1dea9,0xa5bd72][j],a+.15*(j-1),.24,b+.14,.065,.07,.065)}
 // The north gate opens onto weathered stone paving; its centre remains unobstructed.
 for(let a=-1;a<=1;a++)for(let b=0;b<2;b++)box(estate,[0xb9b6a3,0xc3c0ad,0xa5aa98][(a+b+3)%3],a*.27,.142,-2.06-b*.27,.255,.032,.25);
 const o=structurePrefab('keep');o.scale.setScalar(.91);o.position.set(0,.135,0);estate.add(o);batchLandscape(estate);
}
function cave(g,x,z,d='N',desert=false){const o=structurePrefab('cave',desert);o.position.set(x,0,z);o.rotation.y={N:Math.PI,E:Math.PI/2,S:0,W:-Math.PI/2}[d];g.add(o)}
// Layered, varied trees match the tapered low-poly forest silhouettes of the live maps.
function tree(g,x,z,y=0,s=1,style='highland'){
 const r=rand(x,z,27),tone=.90+rand(x,z,28)*.22,colors=(style==='autumn'?(r>.56?[0x82421e,0xb86826,0xd99642]:r>.27?[0x7a6729,0xb5943d,0xd7b856]:[0x315c37,0x568140,0x85a550]):r>.65?[0x2e563e,0x4f8055,0x7da864]:r>.30?[0x285335,0x3f7840,0x6a9b48]:[0x315b4a,0x4f8264,0x79a687]).map(c=>new T.Color(c).multiplyScalar(tone));
 const slim=rand(x,z,30)>.69,ry=rand(x,z,4)*6.28;
 part(g,'cyl',0x6c5137,x,y+.21*s,z,.13*s,.44*s,.13*s,ry);
 for(let i=0;i<3;i++){const width=(slim?[.68,.51,.34]:[.92,.70,.44])[i]*s;part(g,'bough',colors[i],x,y+(.53+i*.285)*s,z,width,(slim?.82:.72)*s,width,ry+i*.38)}
}
function shrub(g,x,z,y,s=1){for(let i=0;i<3;i++)part(g,'rock',[0x416b38,0x65883d,0x779b49][i],x+(i-1)*.13*s,y+.12*s,z+(i%2)*.08*s,.30*s,.27*s,.29*s,i)}
// Batch simple scenery only; the build grid and interactable objects stay separate.
function batchLandscape(g){
 const batches=new Map();
 for(const o of [...g.children])if(o.isMesh&&!o.isInstancedMesh&&o.material?.isMeshStandardMaterial){const key=o.geometry.uuid;if(!batches.has(key))batches.set(key,[]);batches.get(key).push(o)}
 for(const list of batches.values()){if(list.length<4)continue;const first=list[0],m=first.material.clone();m.color.set(0xffffff);const mesh=new T.InstancedMesh(first.geometry,m,list.length);mesh.castShadow=true;mesh.receiveShadow=true;for(let i=0;i<list.length;i++){const o=list[i];o.updateMatrix();mesh.setMatrixAt(i,o.matrix);mesh.setColorAt(i,o.material.color);g.remove(o)}mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;g.add(mesh)}
}
function palm(g,x,z,y,s=1){part(g,'cyl',0x97744a,x,y+.55*s,z,.16*s,1.1*s,.16*s);for(let i=0;i<6;i++){const a=i*Math.PI/3,m=part(g,'cone',i%2?0x66874b:0x457145,x+Math.sin(a)*.28*s,y+1.11*s,z+Math.cos(a)*.28*s,.38*s,.85*s,.31*s);m.rotation.set(Math.sin(a)*1.1,0,Math.cos(a)*1.1)}}
function rock(g,x,z,y=0,s=.4,c=0x89948a){part(g,'rock',c,x,y+.24*s,z,s,.75*s,.8*s,rand(x,z)*5)}
function stoneBridge(g,x,z,axis){const b=new T.Group();const unit=48;World.crossingBridge(T,b,{unit,box:(group,x,z,y,w,d,h,col)=>box(group,col,x,y,z,w,h,d),mat,spanTiles:3.45,widthScale:.94,rise:2.2});Kit.batchMasonry(T,b);b.scale.setScalar(1/unit);b.position.set(x,0,z);b.rotation.y=axis==='z'?Math.PI/2:0;g.add(b)}
function detailId(m){return {frontier:'triad',water:'crossing',bastion:'bastions'}[m.type.id]||m.type.id}
const linkKey=(a,b)=>a<b?a+'|'+b:b+'|'+a;
function center(m){return [m.x+(m.w-1)/2,m.z+(m.h-1)/2]}
function port(m,d){const [cx,cz]=center(m);return [d==='E'?m.x+m.w-1:d==='W'?m.x:cx,d==='S'?m.z+m.h-1:d==='N'?m.z:cz]}
function gateCells(m,d){const [x,z]=port(m,d);return [-1,0,1].map(i=>key(x+(d==='N'||d==='S'?i:0),z+(d==='E'||d==='W'?i:0)))}
function reserve(m,k,kind){state.reserved.add(k);if(kind)state.blocked.set(k,kind)}
function addSpawn(m,k){if(state.spawns.includes(k))return;state.spawns.push(k);state.spawnOrigins.set(k,m.id);reserve(m,k)}
function poiPosition(m){let [cx,cz]=center(m);return [cx-Math.floor(m.w/4),cz-Math.floor(m.h/4)]}
function landmarkModel(g,m,x,z){const l=m.landmark.id;box(g,0x777e73,x,.08,z,2.3,.16,2.3);if(l==='mine'){part(g,'rock',0x65716b,x,.67,z,2.1,1.45,1.7);box(g,0x302f28,x,.4,z+.66,.74,.72,.1);for(let j=0;j<5;j++)part(g,'rock',0xe1b435,x+.6+(j%2)*.28,.24,z+.55+Math.floor(j/2)*.25,.42,.42,.4)}
else if(l==='crystal'){for(let j=0;j<6;j++)part(g,'crystal',j%2?0x74dff8:0x3caccf,x+(j%3-1)*.55,.55+(j%3)*.1,z+(Math.floor(j/3)-.5)*.68,.62,1.4+(j%3)*.27,.62,j)}
else if(l==='forest'){for(let j=0;j<5;j++)tree(g,x+(j%3-1)*.7,z+(Math.floor(j/3)-.5)*.8,.12,.9)}
else if(l==='quarry'){for(let j=0;j<6;j++)box(g,0xb9b9ad,x+(j%3-1)*.65,.23+(j%2)*.16,z+(Math.floor(j/3)-.5)*.7,.55,.3+(j%2)*.25,.61)}
else if(l==='fountain'){part(g,'cyl',0xc5c8bd,x,.23,z,1.72,.38,1.72);part(g,'cyl',0x3eb8db,x,.44,z,1.43,.09,1.43);part(g,'cyl',0xc6c6bb,x,.64,z,.28,.61,.28);part(g,'cyl',0x52cae0,x,.99,z,.17,.4,.17)}
else if(l==='obelisk'){box(g,0x858d83,x,.52,z,.66,.9,.66);part(g,'crystal',0xb18af4,x,1.28,z,.62,1.06,.62)}
else if(l==='treasury'){box(g,0x6c4731,x,.45,z,1.3,.65,.82);box(g,0xc79b39,x,.8,z,1.4,.14,.9);for(let j=0;j<5;j++)part(g,'rock',0xefc84e,x+(j%3-1)*.32,.2,z+.7+(j%2)*.25,.24,.23,.24)}
else{for(const a of [-.74,.74])for(const b of [-.74,.74]){box(g,0xa9acaa,x+a,.35,z+b,.3,.65,.3);box(g,0xd0d1c5,x+a,.72,z+b,.4,.1,.4)}box(g,l==='altar'?0x6b427b:0xb8b4a5,x,.38,z,1.03,.58,.83);part(g,'crystal',l==='altar'?0xa65de1:0xe8c172,x,.96,z,.55,.8,.55)}}
function populateModule(m,animate=false){
 m.used=m.used||new Set();state.modules.push(m);const g=new T.Group();moduleGroups.set(m.id,g);terrain.add(g);const [cx,cz]=center(m),core=m.id==='core',id=detailId(m),theme=Kit.theme(id),sand=id==='bastions',wet=id==='crossing'||sand,lab=id==='labyrinth',royal=id==='citadel',C=Math.max(m.w,m.h);
 // Actual module dimensions are retained; padding exists only in the detail indexing adapter.
 const ground=new T.Color(theme.stone[1]).multiplyScalar(.77),soil=new T.Color(theme.soil);
 box(g,ground,cx,-.97,cz,m.w-.018,1.09,m.h-.018);box(g,soil,cx,-.37,cz,m.w-.012,.22,m.h-.012);for(let j=0;j<m.w;j++)for(const side of [-1,1]){const shade=ground.clone().multiplyScalar(.79+rand(m.x+j,m.z,side+40)*.28);box(g,shade,m.x+j,-.97,cz+side*(m.h/2-.015),.96,1.08,.035)}for(let j=0;j<m.h;j++)for(const side of [-1,1]){const shade=ground.clone().multiplyScalar(.79+rand(m.x,m.z+j,side+43)*.28);box(g,shade,cx+side*(m.w/2-.015),-.97,m.z+j,.035,1.08,.96)}
 const surface=new T.InstancedMesh(geometry('box'),new T.MeshStandardMaterial({color:0xffffff,roughness:.92}),m.w*m.h),dummy=new T.Object3D(),keys=[];surface.receiveShadow=true;surface.userData={keys,module:m.id};let i=0;
 const riverAxis=m.rotation%2?'x':'z',span=riverAxis==='z'?(m.w-1)/2:(m.h-1)/2,bridges=[-Math.floor(span*.55),0,Math.floor(span*.55)],riverCells=[];
 for(let z=m.z;z<m.z+m.h;z++)for(let x=m.x;x<m.x+m.w;x++){const k=key(x,z);state.owned.add(k);state.cells.set(k,m.id);keys[i]=k;const along=riverAxis==='z'?x-cx:z-cz,across=riverAxis==='z'?z-cz:x-cx;const river=wet&&Math.abs(across)<=1&&Math.abs(along)<span-3,bridge=river&&bridges.includes(along);const color=river?new T.Color(sand?0x228f9e:0x279fbd).multiplyScalar(.86+.25*rand(x,z,14)):Kit.tileColor(T,id,x-cx,z-cz,1,C).lerp(new T.Color(0x9dbd62),sand?0:.13).multiplyScalar(.97+.060*rand(x,z,14));dummy.position.set(x,river?-.35:-.13,z);dummy.scale.set(.999,.26,.999);dummy.updateMatrix();surface.setMatrixAt(i,dummy.matrix);surface.setColorAt(i,color);if(river){riverCells.push([x,z,bridge]);reserve(m,k,bridge?undefined:'water')}i++}
 g.add(surface);tileObjects.push(surface);surface.instanceMatrix.needsUpdate=true;surface.instanceColor.needsUpdate=true;
 if(wet){for(const a of bridges)stoneBridge(g,riverAxis==='z'?cx+a:cx,riverAxis==='z'?cz:cz+a,riverAxis);for(const [x,z,b] of riverCells){if(b)continue;const r=rand(x,z,13);if(r>.25)box(g,0x8ed8dd,x+(r-.5)*.5,-.214,z+(rand(x,z,15)-.5)*.5,.10+r*.30,.009,.045);if(r>.78)box(g,0xc2f0e5,x-.23,-.21,z+.2,.12,.012,.035)}}
 // Gate landings are part of the ground, not free-floating slabs.
 for(const d of dirs){for(const k of gateCells(m,d)){reserve(m,k);const [x,z]=coord(k),[dx,dz]=delta[d],inner=key(x-dx,z-dz);reserve(m,inner);for(let j=0;j<2;j++){const px=x-j*dx,pz=z-j*dz;if(state.blocked.has(key(px,pz)))continue;box(g,sand?0xbc9a70:0xa5a18a,px,.008,pz,.98,.017,.98);for(let a=0;a<2;a++)for(let b=0;b<2;b++)box(g,[0xc2b89d,0x979a87,0xb2ad94][Math.floor(rand(px+a*.2,pz+b*.3,5)*3)],px+(a-.5)*.48,.025,pz+(b-.5)*.48,.458,.027,.458)}}}
 const spawnDirs=core?['N']:dirs.slice(0,m.type.n).map(d=>dirs[(dirs.indexOf(d)+(m.rotation||0))%4]);
 for(const d of spawnDirs){let [x,z]=port(m,d),[dx,dz]=delta[d],offset=(d==='N'||d==='S'?Math.max(3,Math.floor(m.w/4)):Math.max(3,Math.floor(m.h/4)));x+=dz?offset:0;z+=dx?offset:0;x-=dx;z-=dz;const k=key(x,z);state.blocked.delete(k);addSpawn(m,k);cave(g,x+dx*.26,z+dz*.26,d,sand);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const q=key(x+a,z+b);if(state.owned.has(q))reserve(m,q)}}
 if(core){castle(g,0,0);for(let z=-2;z<=2;z++)for(let x=-2;x<=2;x++)reserve(m,key(x,z))}
 if(m.landmark){let [x,z]=poiPosition(m);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const k=key(x+a,z+b);reserve(m,k,'landmark')}landmarkModel(g,m,x,z);if(m.landmark.id==='altar'){const k=key(cx+Math.floor(m.w/4),cz-Math.floor(m.h/4));state.blocked.delete(k);addSpawn(m,k);cave(g,...coord(k),'N',sand)}}
 // Stepped ridges with continuous grass terraces, woodland clusters and meadow edges.
 const scenery=new T.Group();scenery.name='Landscaped perimeter';g.add(scenery);
 for(let z=m.z;z<m.z+m.h;z++)for(let x=m.x;x<m.x+m.w;x++){
  const k=key(x,z);if(state.reserved.has(k)||state.blocked.has(k))continue;
  const edge=Math.min(x-m.x,m.x+m.w-1-x,z-m.z,m.z+m.h-1-z),cross=Math.abs(x-cx)<=1||Math.abs(z-cz)<=1,r=rand(x,z,3),ridge=.5+.5*Math.sin((x-cx)*.54+(z-cz)*.44)+.15*Math.cos((z-cz)*.93);
  if(!cross&&!wet&&!lab&&!royal&&m.w>=17&&m.h>=17&&x>=m.x+m.w-2&&z>=m.z+2&&z<=m.z+5){const outer=x===m.x+m.w-1,h=outer?.31:.57;box(g,theme.stone[1],x,h/2-.01,z,.99,h,.99);box(g,0x36a8c5,x,h,z,.97,.025,.96);for(let j=0;j<3;j++)box(g,0x9ae0e5,x+(rand(x+j,z,9)-.5)*.7,h+.017,z+(j-1)*.24,.28,.009,.045);if(outer){box(g,0x3fbfcf,x+.494,-.44,z,.035,1.52,.84);for(let j=0;j<4;j++)box(g,0x9ce1e4,x+.518,-.48,z-.31+j*.20,.009,1.42,.025)}reserve(m,k,'spring');continue}
  if(!cross&&(edge===0||edge===1&&ridge>.68&&r>.24)){
   const levels=edge===0?2+Math.floor(clamp(ridge,0,1.2)*3.2):1+Math.floor(clamp(ridge,0,1.2)*1.8),step=.245,h=levels*step;
   for(let l=0;l<levels;l++){const col=new T.Color(theme.stone[1]).lerp(soil,.36+l*.09).multiplyScalar(.93+r*.14);box(scenery,col,x,(l+.5)*step,z,.997,step,.997)}
   box(scenery,new T.Color(theme.rim[1]).lerp(new T.Color(theme.rim[0]),.12+.38*r),x,h-.016,z,.998,.055,.998);
   if(sand){if(r>.74)palm(scenery,x,z,h,.74+r*.19);else rock(scenery,x,z,h,.38+r*.4,theme.stone[0])}
   else{
    const cluster=.5+.5*Math.sin(x*.89+z*.42)*Math.cos(z*.68-x*.39),offsetX=(rand(x,z,37)-.5)*.28,offsetZ=(rand(x,z,38)-.5)*.28;
    if(r>.16+.20*(1-cluster))tree(scenery,x+offsetX,z+offsetZ,h,.78+r*.62,theme.style);
    else{rock(scenery,x-.16,z+.09,h,.46+r*.42,theme.stone[0]);if(r>.10)shrub(scenery,x+.21,z-.19,h,.85)}
    if(rand(x,z,44)>.52)shrub(scenery,x-.24,z+.22,h,.64);
    if(rand(x,z,45)>.68){rock(scenery,x+.29,z+.27,h,.21,theme.stone[0]);rock(scenery,x+.18,z+.32,h,.13,theme.stone[1])}
   }
   reserve(m,k,'rim');
  }else if((lab||royal)&&!cross&&Math.abs(x-cx)>2&&Math.abs(z-cz)>2&&Math.abs(x-cx)===Math.floor(m.w/4)&&rand(x,z,7)>.25){
   box(g,theme.stone[1],x,.10,z,.96,.20,.62);box(g,theme.stone[0],x,.32,z,.91,.27,.40);for(let j=0;j<2;j++)box(g,j?theme.stone[0]:theme.stone[1],x+(j-.5)*.44,.54,z,.41,.24,.35);if(r>.78)box(g,theme.stone[0],x,.83,z,.39,.54,.39);reserve(m,k,'ruin')
  }
 }
 batchLandscape(scenery);
 // Same fine surface treatment as live Labyrinth/Crossroads, clipped to each rectangle.
 const detail=new T.Group();detail.position.set(cx,0,cz);g.add(detail);const buildable=new Set(),half=(C-1)/2;
 for(let z=m.z;z<m.z+m.h;z++)for(let x=m.x;x<m.x+m.w;x++){const k=key(x,z);if(!state.reserved.has(k)&&!state.blocked.has(k))buildable.add((z-cz+half)*C+x-cx+half)}
 const layout={buildable,runes:new Set()};m.dressing=Kit.fieldDressing(T,{parent:detail,id,C,S:1,layout});m.detailLayout=layout;m.detailC=C;
 Kit.batchMasonry(T,g);
 if(animate){g.position.y=-2.6;g.userData.anim={start:performance.now()}}
}
 let revision=-1,core=null,lastCheck=-Infinity,signature='',ghostSignature='';
 function rebuild(){if(core!==expedition.modules[0]){terrain.clear();state.owned.clear();state.blocked.clear();state.reserved.clear();state.spawns.length=0;state.spawnOrigins.clear();state.modules.length=0;state.cells.clear();moduleGroups.clear();tileObjects.length=0;core=expedition.modules[0]}
  for(const m of expedition.modules)if(!moduleGroups.has(m.id))populateModule({...m},m.id!=='core');
  for(const id of [...moduleGroups.keys()])if(!expedition.modules.some(m=>m.id===id)){moduleGroups.get(id).removeFromParent();moduleGroups.delete(id);state.modules=state.modules.filter(m=>m.id!==id)}
  revision=expedition.revision;signature='';
 }
 function refreshGhost(){const p=expedition.pending,q=p&&expOptions().find(v=>v.id===expedition.selected),sig=expedition.revision+'|'+(q?[q.id,q.w,q.h].join(':'):'');if(sig===ghostSignature)return;ghostSignature=sig;for(const o of [...overlay.children]){o.removeFromParent();o.geometry?.dispose();o.material?.dispose()}
  // Connector crossbars are world anchored; only the selected candidate has a translucent footprint.
  for(const m of expedition.modules)for(const d of dirs){if(m.used.has(d))continue;const [x,z]=expPort(m,d),open=q&&expOptions().some(v=>v.id===m.id+':'+d),color=open?0xe9d49e:0xa69870;const g=new T.Mesh(new T.BoxGeometry(d==='N'||d==='S'?2.9:.18,.075,d==='N'||d==='S'?.18:2.9),new T.MeshBasicMaterial({color}));g.position.set(x,.06,z);overlay.add(g)}
  if(q){const [x,z]=expCenter(q),g=new T.Mesh(new T.BoxGeometry(q.w,.08,q.h),new T.MeshBasicMaterial({color:0x9bddb0,transparent:true,opacity:.25,depthWrite:false}));g.position.set(x,.035,z);overlay.add(g);const edges=new T.LineSegments(new T.EdgesGeometry(g.geometry),new T.LineBasicMaterial({color:0xf6dfa0}));edges.position.copy(g.position);overlay.add(edges)}
 }
 return ()=>{if(revision!==expedition.revision)rebuild();refreshGhost();const now=performance.now();for(const g of moduleGroups.values())if(g.userData.anim){const t=clamp((now-g.userData.anim.start)/800,0,1);g.position.y=-2.6*Math.pow(1-t,3);if(t===1)delete g.userData.anim}
  if(now-lastCheck<120)return;lastCheck=now;const activeTiles=[];grid.forEach((t,i)=>{if(t)activeTiles.push(i)});const sig=activeTiles.join(',')+'|'+JSON.stringify(routes||[]);if(sig===signature)return;signature=sig;
  for(const m of state.modules){if(!m.dressing)continue;const [cx,cz]=center(m),n=m.detailC,half=(n-1)/2,toLocal=i=>{const [x,z]=expXY(i);return (z-cz+half)*n+x-cx+half},occupied=Array(n*n).fill(false),own=expedition.modules.find(q=>q.id===m.id);if(!own)continue;for(const i of activeTiles)if(own.owned.has(i))occupied[toLocal(i)]=true;const paths=(routes||[]).map(r=>r.filter(i=>own.owned.has(i)).map(toLocal));m.dressing.sync(occupied,m.detailLayout,paths)}
 };
}
