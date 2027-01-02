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
 // The manor garden fits inside a compact three-by-three reserved keep.
 const estate=new T.Group(); estate.position.set(x,0,z);estate.scale.setScalar(.59);g.add(estate);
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
function landmarkModel(parent,m,x,z){
 const l=m.landmark.id,g=new T.Group();g.name=m.landmark.name+' · '+m.id;g.position.set(x,0,z);parent.add(g);x=0;z=0;
 const platform=['forest','shrine','fertile','oasis','frozen'].includes(l)?0x7d995a:0x777e73;
 box(g,platform,x,.055,z,2.36,.11,2.36);
 if(l==='runeRuins'){
  for(const [a,b] of [[-.8,-.8],[.8,-.8],[-.8,.8],[.8,.8]]){box(g,0x7b7f75,a,.35,b,.35,.7,.35);box(g,0x9b9f92,a,.75,b,.42,.15,.42)}
  part(g,'cyl',0x635d83,0,.15,0,1.65,.18,1.65);part(g,'crystal',0xb79aff,0,.58,0,.40,.83,.40);
 }else if(l==='runeShrine'){
  part(g,'cyl',0x6f637e,0,.20,0,1.7,.30,1.7);box(g,0x544267,0,.78,0,.63,1.18,.63);part(g,'crystal',0xe4b0ff,0,1.55,0,.54,.88,.54);
  for(const a of [-.7,.7])part(g,'crystal',0xbd8eff,a,.45,.6,.32,.62,.32);
 }else if(l==='runeDungeon'){
  box(g,0x454353,0,.67,-.45,1.85,1.25,1.2);for(const a of [-.64,.64])box(g,0x81798e,a,.68,.32,.40,1.35,.9);
  box(g,0xa19aab,0,1.43,.32,1.70,.32,.9);box(g,0x1a132d,0,.53,.57,.78,1.05,.12);part(g,'crystal',0xa46eef,0,1.73,.35,.34,.5,.34);
 }else if(l==='runeDeposit'){
  for(let j=0;j<7;j++)part(g,'crystal',j%2?0xb06de9:0x6bd4fa,(j%3-1)*.52,.48+(j%3)*.15,(Math.floor(j/3)-.7)*.58,.44,.85+(j%3)*.25,.44,j);
 }else if(l==='mine'||l==='iron'){
  part(g,'rock',l==='mine'?0x65716b:0x656c76,x,.67,z,2.1,1.45,1.7);box(g,0x272c2d,x,.4,z+.66,.82,.72,.13);
  box(g,0x795b3d,x-.48,.42,z+.79,.16,.78,.18);box(g,0x795b3d,x+.48,.42,z+.79,.16,.78,.18);box(g,0x9b805c,x,.82,z+.79,1.10,.15,.18);
  for(let j=0;j<5;j++)part(g,'rock',l==='mine'?0xe1b435:0x8fa3ab,x+.61+(j%2)*.28,.24,z+.53+Math.floor(j/2)*.23,.40,.37,.36);
  for(const dx of [-.17,.17])box(g,0x9b9b8c,x+dx,.13,z+.92,.04,.045,.50);
 }else if(['crystal','ember','frost','nexus'].includes(l)){
  const colors=l==='ember'?[0xffaa41,0xd45732]:l==='frost'?[0xdaf7ff,0x85bedf]:l==='nexus'?[0xc795ff,0x6574d7]:[0x74dff8,0x3caccf];
  for(let j=0;j<6;j++)part(g,'crystal',colors[j%2],x+(j%3-1)*.55,.53+(j%3)*.10,z+(Math.floor(j/3)-.5)*.68,.52,1.03+(j%3)*.30,.52,j);
  if(l==='nexus'){part(g,'cyl',0x656b8e,x,.18,z,1.5,.22,1.5);part(g,'crystal',0xe6b6ff,x,1.25,z,.56,1.65,.56,.4)}
  if(l==='ember')for(const p of [-.8,.8])rock(g,p,.65,.07,.55,0x584748);
 }else if(l==='forest'||l==='shrine'){
  for(let j=0;j<5;j++)tree(g,x+(j%3-1)*.72,z+(Math.floor(j/3)-.5)*.85,.12,.85+j%2*.23);
  if(l==='shrine'){part(g,'cyl',0xd1c6a3,x,.18,z,1.0,.20,1.0);part(g,'crystal',0xe4d99c,x,.57,z,.34,.72,.34)}
 }else if(l==='quarry'){
  for(let j=0;j<6;j++)box(g,0xb9b9ad,x+(j%3-1)*.65,.23+(j%2)*.16,z+(Math.floor(j/3)-.5)*.7,.55,.3+(j%2)*.25,.61);
  box(g,0x8a7353,-.91,.22,.88,.48,.30,.46);
 }else if(l==='logging'){
  for(const [a,b] of [[-.85,-.71],[.76,-.73],[-.81,.66]])tree(g,a,b,.1,.9);
  box(g,0xb4915b,.40,.38,.43,.94,.57,.8);const roof=part(g,'cone',0x66513d,.40,.93,.43,1.18,.60,1.07,Math.PI/4);roof.rotation.y=Math.PI/4;
  for(let j=0;j<4;j++){const log=part(g,'cyl',0x805333,-.36+j*.23,.20,.92,.20,.94,.20);log.rotation.x=Math.PI/2;part(g,'cyl',0xd5ab6b,-.36+j*.23,.20,1.37,.17,.06,.17).rotation.x=Math.PI/2}
 }else if(l==='fountain'||l==='oasis'||l==='frozen'){
  const frozen=l==='frozen',oasis=l==='oasis';
  part(g,'cyl',frozen?0xcbdde6:oasis?0xcdb77a:0xc5c8bd,x,.16,z,2.03,.22,1.83);
  part(g,'cyl',frozen?0xa6dce9:0x3bb5c6,x,.29,z,1.74,.08,1.54);
  if(oasis){palm(g,-.82,-.75,.10,.75);palm(g,.78,-.65,.10,.66)}
  else if(frozen){for(const [a,b] of [[-.7,-.65],[.7,-.48],[.1,.65]])part(g,'crystal',0xdffaff,a,.44,b,.26,.58,.26)}
  else{part(g,'cyl',0xc6c6bb,x,.64,z,.28,.61,.28);part(g,'cyl',0x52cae0,x,.99,z,.17,.4,.17)}
 }else if(l==='fertile'){
  for(let j=0;j<4;j++){box(g,0x897349,-.77+j*.51,.14,0,.33,.12,1.95);for(let k=0;k<5;k++)part(g,'cone',0xc9b64f,-.77+j*.51,.31,-.76+k*.38,.22,.36,.22)}
  box(g,0x9c764a,.0,.20,1.05,.94,.32,.36);
 }else if(l==='obelisk'){
  box(g,0x858d83,x,.50,z,.66,.90,.66);part(g,'crystal',0xb18af4,x,1.28,z,.62,1.06,.62);
 }else if(l==='treasury'){
  box(g,0x6c4731,x,.45,z,1.3,.65,.82);box(g,0xc79b39,x,.8,z,1.4,.14,.9);for(let j=0;j<5;j++)part(g,'rock',0xefc84e,x+(j%3-1)*.32,.2,z+.7+(j%2)*.25,.24,.23,.24);
 }else if(l==='fortress'){
  for(const [a,b] of [[-.78,-.78],[.78,-.78],[-.78,.78],[.78,.78]]){box(g,0x888b85,a,.58,b,.48,1.05,.48);for(const d of [-1,1])box(g,0xbfc3b5,a+d*.16,1.14,b,.15,.16,.48)}
  box(g,0x969b8e,0,.44,-.78,1.2,.8,.32);box(g,0x969b8e,-.78,.44,0,.32,.8,1.2);
 }else if(l==='forge'){
  box(g,0x79746c,x,.42,z,1.62,.74,1.32);box(g,0x453a33,x,.35,z+.67,.66,.53,.08);box(g,0xf38d3f,x,.21,z+.73,.48,.15,.08);box(g,0x535b62,.83,.39,.70,.45,.46,.38);box(g,0x707880,.83,.67,.70,.70,.13,.38);box(g,0x6b655c,-.52,1.00,-.4,.35,.9,.35);
 }else{
  for(const a of [-.74,.74])for(const b of [-.74,.74]){box(g,0xa9acaa,a,.35,b,.3,.65,.3);box(g,0xd0d1c5,a,.72,b,.4,.1,.4)}box(g,0x6b427b,x,.38,z,1.03,.58,.83);part(g,'crystal',0xa65de1,x,.96,z,.55,.8,.55);
 }
 batchLandscape(g);
}
// Interior forests, rock clusters and ponds are deliberate maze obstacles,
// not disposable grass decoration. Every cell has a visible physical feature.
function naturalModel(g,x,z,kind,q,r,i){
 const ox=(rand(x,z,181)-.5)*.18,oz=(rand(x,z,182)-.5)*.18;
 if(kind==='forest'||kind==='snowforest'||kind==='scrub'){
  const snowy=kind==='snowforest';if(kind==='scrub'){tree(g,x+ox,z+oz,.04,.64+r*.26,'autumn');shrub(g,x-.28,z+.24,.03,.82)}
  else {climatePine(g,x+ox,z+oz,.02,.82+r*.35,snowy?1:0);if(r>.32)climatePine(g,x-.28,z+.27,.02,.45+r*.22,snowy?1:0)}
 }else if(kind==='palms'){palm(g,x+ox,z+oz,.02,.70+r*.23);rock(g,x-.26,z+.22,.02,.30,q.stone[0])}
 else if(kind==='pond'||kind==='frozenpond'){
  const cold=kind==='frozenpond';box(g,cold?0xaad8e5:0x4a9faa,x,.015,z,1,.035,1);
  for(const [j,d] of expDirs.entries()){const n=expAdjacent(i)[j];if(expedition.landscape.natural.get(n)?.kind===kind)continue;const [dx,dz]=delta[d];box(g,cold?0xdbeaf0:0x9cad79,x+dx*.45,.045,z+dz*.45,dx?.10:1,.08,dz?.10:1)}
  if(cold){if(r>.55)box(g,0xdaf4fa,x+ox,.039,z+oz,.29,.01,.045)}
  else{box(g,0x92d2d0,x+ox,.039,z+oz,.25,.01,.035);if(r>.69)part(g,'cyl',0x77a34d,x+.23,.045,z-.27,.23,.025,.23)}
 }else if(kind==='ice'){
  part(g,'crystal',0xb4deec,x+ox,.36+r*.19,z+oz,.49,.66+r*.53,.49,r*6);rock(g,x-.26,z+.22,.015,.36,0xe0f0f4);
 }else if(kind==='crag'||kind==='snowcrag'){
  const h=.75+r*.60;part(g,'rock',q.stone[1],x+ox,h*.43,z+oz,.82,h,.85,r*6);part(g,'rock',kind==='snowcrag'?0xf1f5f4:q.stone[0],x+ox*.5,h*.81,z+oz*.5,.54,h*.49,.56,r*5);
 }else{rock(g,x+ox,z+oz,.03,.78+r*.20,q.stone[1]);rock(g,x-.27,z+.25,.02,.39,q.stone[0])}
}
// Low-profile magic waypoint: enemies can cross the inlaid platform without clipping a pillar.
function beaconModel(g,m){
 const [x,z]=expXY(m.beacon),b=new T.Group();b.name='Rally beacon '+m.id;b.position.set(x,0,z);g.add(b);
 const base=part(b,'cyl',0x53676a,0,.045,0,.94,.09,.94);base.receiveShadow=true;
 part(b,'cyl',0xcab67e,0,.10,0,.78,.045,.78);
 part(b,'cyl',0x344a51,0,.128,0,.67,.025,.67);
 const glow=new T.MeshStandardMaterial({color:0x79efff,emissive:0x39c9ee,emissiveIntensity:1.1,roughness:.45});
 const ring=new T.Mesh(new T.TorusGeometry(.28,.028,6,24),glow);ring.rotation.x=-Math.PI/2;ring.position.y=.15;b.add(ring);
 const gem=new T.Mesh(geometry('crystal'),glow);gem.position.y=.76;gem.scale.set(.30,.48,.30);gem.rotation.y=Math.PI/4;b.add(gem);
 for(let j=0;j<4;j++){const a=j*Math.PI/2;part(b,'box',0xe6d59f,Math.cos(a)*.37,.15,Math.sin(a)*.37,.11,.11,.11)}
}
function climatePine(g,x,z,y,s,cold){
 tree(g,x,z,y,s,'highland');if(cold>.28)for(let j=0;j<3;j++){const w=[.72,.55,.37][j]*s;part(g,'bough',0xe5f2ed,x,y+(.67+j*.285)*s,z,w,.30*s,w,rand(x,z,27)*5)}
}
function climateRim(g,x,z,y,q,r,outer=true){
 const ox=(rand(x,z,37)-.5)*.24,oz=(rand(x,z,38)-.5)*.24,s=.7+r*.47;
 if(q.cold>.61){
  if(r>.57){const h=.45+r*.75;part(g,'crystal',0xb3dce9,x+ox,y+h*.48,z+oz,.34,h,.36,r*4);rock(g,x-.19,z+.13,y,.36,0xe8f4f6)}
  else if(r>.33)climatePine(g,x+ox,z+oz,y,s*.83,q.cold);else rock(g,x,z,y,.55+r*.3,0xd5e7ec);
 }else if(q.mountain>.49&&outer){
  if(r>.35){const h=.72+r*1.45;part(g,'rock',q.stone[1],x+ox,y+h*.43,z+oz,.73+r*.4,h,.78+r*.32,r*6);part(g,'rock',q.cold>.23?0xe3f1ed:q.stone[0],x+ox*.6,y+h*.79,z+oz*.7,.48+r*.18,h*.55,.51,r*3)}
  else climatePine(g,x+ox,z+oz,y,s*.77,q.cold);
 }else if(q.arid>.60){
  if(r>.79)palm(g,x+ox,z+oz,y,s*.77);else if(r>.27){rock(g,x,z,y,.55+r*.36,q.stone[0]);if(r>.55)part(g,'cyl',0x66814d,x+.24,y+.18,z+.18,.08,.36,.08)}
 }else if(q.dry>.52){
  if(r>.60)tree(g,x+ox,z+oz,y,s*.85,'autumn');else if(r>.23){rock(g,x-.15,z+.08,y,.4+r*.32,q.stone[0]);shrub(g,x+.20,z-.13,y,.65)}
 }else{
  const cluster=.5+.5*Math.sin(x*.67+z*.47)*Math.cos(z*.51-x*.36);
  if(r>.30+.22*(1-cluster))climatePine(g,x+ox,z+oz,y,s,q.cold);
  else if(r>.20){rock(g,x-.16,z+.09,y,.36+r*.36,q.stone[0]);shrub(g,x+.21,z-.19,y,.72)}
  else if(rand(x,z,44)>.45)shrub(g,x-.18,z+.16,y,.65);
 }
}
// Tiny noncolliding debris uses each climate's actual tones rather than green grass on snow.
function customDressing(parent,m,C,layout){
 const half=(C-1)/2,[cx,cz]=center(m),parts=[];
 for(const i of layout.buildable){const x=i%C-half,z=Math.floor(i/C)-half,wx=cx+x,wz=cz+z,r=rand(wx,wz,51),q=expClimateAt(wx,wz,m);if(r<.26)continue;
  parts.push({i,x:x+(rand(wx,wz,52)-.5)*.45,z:z+(rand(wx,wz,53)-.5)*.45,h:.027+r*.045,w:.17+r*.27,c:expMixColor(expGroundColor(wx,wz,m),q.stone[0],.23+r*.24)});
 }
 const mesh=new T.InstancedMesh(geometry('box'),new T.MeshStandardMaterial({color:0xffffff,roughness:.95}),parts.length),o=new T.Object3D();mesh.receiveShadow=true;parent.add(mesh);
 for(let j=0;j<parts.length;j++)mesh.setColorAt(j,new T.Color(parts[j].c));if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
 function sync(occupied,_,paths){const trail=new Set(paths.flat());for(let j=0;j<parts.length;j++){const p=parts[j],show=!occupied[p.i]&&!trail.has(p.i);o.position.set(p.x,p.h/2,p.z);o.scale.set(show?p.w:0,show?p.h:0,show?p.w*.85:0);o.updateMatrix();mesh.setMatrixAt(j,o.matrix)}mesh.instanceMatrix.needsUpdate=true}
 sync([],layout,[]);return {sync};
}
// Lightweight instanced columns assemble from the connecting edge in a bouncy wave.
function beginRise(g,m,cells){
 const finished=[...g.children];for(const o of finished)o.visible=false;
 const rise=new T.Group();rise.name='Territory blocks assembling';g.add(rise);
 const stone=new T.InstancedMesh(geometry('box'),new T.MeshStandardMaterial({color:0xffffff,roughness:.94}),cells.length),surface=new T.InstancedMesh(geometry('box'),new T.MeshStandardMaterial({color:0xffffff,roughness:.88}),cells.length);
 stone.receiveShadow=surface.receiveShadow=true;stone.castShadow=true;rise.add(stone,surface);
 for(let j=0;j<cells.length;j++){stone.setColorAt(j,new T.Color(cells[j].stone));surface.setColorAt(j,new T.Color(cells[j].color))}
 stone.instanceColor.needsUpdate=surface.instanceColor.needsUpdate=true;stone.frustumCulled=surface.frustumCulled=false;
 g.userData.anim={start:expedition.forming?.id===m.id?expedition.forming.start:performance.now(),m,cells,finished,rise,stone,surface,dummy:new T.Object3D()};
 tickRise(g,performance.now());
}
function tickRise(g,now){
 const a=g.userData.anim;if(!a)return;
 let complete=true;const o=a.dummy;
 for(let j=0;j<a.cells.length;j++){
  const c=a.cells[j],t=expRiseProgress(a.m,c.x,c.z,a.start,now);if(t<1)complete=false;
  const k=t-1,ease=1+2.1*k*k*k+1.1*k*k,dy=-2.4*(1-ease),scale=t===0?.001:.76+.24*Math.min(1,ease);
  o.position.set(c.x,(c.river?-.99:-.76)+dy,c.z);o.scale.set(scale,1.40*scale,scale);o.updateMatrix();a.stone.setMatrixAt(j,o.matrix);
  o.position.set(c.x,(c.river?-.35:-.13)+dy,c.z);o.scale.set(scale,.26*scale,scale);o.updateMatrix();a.surface.setMatrixAt(j,o.matrix);
 }
 a.stone.instanceMatrix.needsUpdate=a.surface.instanceMatrix.needsUpdate=true;
 if(complete){for(const c of a.finished)c.visible=true;a.rise.removeFromParent();a.stone.dispose();a.surface.dispose();a.stone.material.dispose();a.surface.material.dispose();delete g.userData.anim}
}
function populateModule(m,animate=false){
 const land=expedition.landscape,g=new T.Group();state.modules.push(m);moduleGroups.set(m.id,g);terrain.add(g);
 const [cx,cz]=center(m),core=m.id==='core',theme=Kit.theme('triad'),sandTheme=Kit.theme('desert'),C=Math.max(m.w,m.h),soil=new T.Color(theme.soil),ground=new T.Color(theme.stone[1]).multiplyScalar(.77);
 const risingCells=[];
 // Identical rock strata meet exactly. Only exposed sides receive a cliff face.
 box(g,ground,cx,-.97,cz,m.w,1.09,m.h);box(g,soil,cx,-.37,cz,m.w,.22,m.h);
 const surface=new T.InstancedMesh(geometry('box'),new T.MeshStandardMaterial({color:0xffffff,roughness:.92}),m.w*m.h),dummy=new T.Object3D(),keys=[];surface.receiveShadow=true;surface.userData={keys,module:m.id};let n=0;
 const scenery=new T.Group();scenery.name='Combined island perimeter';g.add(scenery);
 for(let z=m.z;z<m.z+m.h;z++)for(let x=m.x;x<m.x+m.w;x++){
  const i=expIndex(x,z),k=key(x,z),q=expClimateAt(x,z,m),river=land.water.has(i),bridge=land.bridges.has(i),r=rand(x,z,3);
  keys[n]=k;state.owned.add(k);state.cells.set(k,m.id);
  // A world-coordinate meadow palette continues across every seam, with rare dune transitions.
  const color=river?new T.Color(expMixColor(0x279fbd,0x9bd6e7,q.cold)).multiplyScalar(.86+.25*rand(x,z,14)):new T.Color(expGroundColor(x,z,m)).multiplyScalar(.975+.05*rand(x,z,14));risingCells.push({x,z,river,color:color.getHex(),stone:q.stone[1]});
  dummy.position.set(x,river?-.35:-.13,z);dummy.scale.set(1,.26,1);dummy.updateMatrix();surface.setMatrixAt(n,dummy.matrix);surface.setColorAt(n,color);n++;
  for(const d of dirs){const [dx,dz]=delta[d];if(land.visualOwned.has(expAdjacent(i)[dirs.indexOf(d)]))continue;const shade=new T.Color(q.stone[1]).multiplyScalar(.67+rand(x,z,41+dirs.indexOf(d))*.18);box(g,shade,x+dx*.496,-.97,z+dz*.496,dx?.022:1,1.08,dz?.022:1)}
  if(river){
   if(!bridge){if(r>.24)box(g,0x91d9df,x+(r-.5)*.5,-.214,z+(rand(x,z,15)-.5)*.5,.10+r*.30,.009,.045);if(r>.78)box(g,0xc2f0e5,x-.23,-.21,z+.2,.12,.012,.035)}
   continue;
  }
  const caveBack=land.caveRim.has(i),levels=land.caveRim.get(i)||land.rim.get(i);
  if(levels){
   // Low irregular terraces follow the union's coastline rather than module boundaries.
   const step=.19*q.height,h=levels*step,side=new T.Color(q.stone[1]).lerp(new T.Color(q.soil),.58),top=new T.Color(q.rim[1]).lerp(new T.Color(q.rim[0]),.17+.31*r);
   for(let l=0;l<levels;l++){const inset=l===0?0:.03*l;box(scenery,side.clone().multiplyScalar(.92+r*.13+l*.035),x,(l+.5)*step,z,1-inset,step,1-inset)}
   box(scenery,top,x,h-.012,z,1-.03*(levels-1),.045,1-.03*(levels-1));
   if(caveBack)rock(scenery,x+.12,z-.07,h*.75,.58,q.stone[0]);
   else climateRim(scenery,x,z,h,q,r,land.outer.has(i));
  }else if(land.caveTiles.has(i)){
   // Weathered stone ground identifies the actual cave footprint; all ordinary meadow remains buildable.
   box(scenery,new T.Color(color).lerp(new T.Color(0x9e9882),.57),x,.012,z,.985,.028,.985);
  }else if(land.natural.has(i)){
   naturalModel(scenery,x,z,land.natural.get(i).kind,q,r,i);
  }else if(land.ruins.has(i)){
   box(g,theme.stone[1],x,.10,z,.96,.20,.62);box(g,theme.stone[0],x,.32,z,.91,.27,.40);for(let j=0;j<2;j++)box(g,j?theme.stone[0]:theme.stone[1],x+(j-.5)*.44,.54,z,.41,.24,.35);if(r>.78)box(g,theme.stone[0],x,.83,z,.39,.54,.39)
  }
 }
 g.add(surface);tileObjects.push(surface);surface.instanceMatrix.needsUpdate=true;surface.instanceColor.needsUpdate=true;
 // One batched bevel mesh per territory; follows territory reveal and excludes rivers/obstacles.
 globalThis.AetherisFloorBevel.addGrid(T,{parent:g,columns:m.w,rows:m.h,size:1,originX:m.x-.5,originZ:m.z-.5,
  valid:(i,x,z)=>land.buildable.has(expIndex(m.x+x,m.z+z))&&!land.water.has(expIndex(m.x+x,m.z+z)),
  theme:m.biome==='desert'?'desert':m.biome==='snow'?'snow':'grass'});
 for(const a of m.bridgeCenters||[]){const x=m.riverAxis==='z'?cx+a:cx,z=m.riverAxis==='z'?cz:cz+a;if(land.bridges.has(expIndex(x,z)))stoneBridge(g,x,z,m.riverAxis)}
 for(const s of land.spawns.filter(s=>s.module===m.id)){const [x,z]=expXY(s.i),[dx,dz]=delta[s.d];cave(g,x+dx*(s.embedded?.30:.02),z+dz*(s.embedded?.30:.02),s.d,expClimateAt(x,z,m).arid>.58)}
 if(core)castle(g,0,0);else if(Number.isInteger(m.beacon))beaconModel(g,m);
 if(m.landmark){const [x,z]=m.landmarkAt||poiPosition(m);landmarkModel(g,m,x,z)}
 if(m.runic&&m.runicAt){const [x,z]=m.runicAt;landmarkModel(g,{...m,landmark:m.runic},x,z)}
 batchLandscape(scenery);
 // No masonry connector aprons: meadow detail follows the new buildable seam.
 const detail=new T.Group();detail.position.set(cx,0,cz);g.add(detail);const buildable=new Set(),half=(C-1)/2;
 for(let z=m.z;z<m.z+m.h;z++)for(let x=m.x;x<m.x+m.w;x++)if(land.buildable.has(expIndex(x,z)))buildable.add((z-cz+half)*C+x-cx+half);
 const layout={buildable,runes:new Set()};m.dressing=['highland','valley'].includes(m.biome)?Kit.fieldDressing(T,{parent:detail,id:'triad',C,S:1,layout}):customDressing(detail,m,C,layout);m.detailLayout=layout;m.detailC=C;
 Kit.batchMasonry(T,g);
 if(animate)beginRise(g,m,risingCells);
}
// Non-playable, wooded terrain softens concave joins and makes them visually continuous.
function populateScenic(){
 const L=expedition.landscape;if(!L.scenic.size)return;
 const g=new T.Group();g.name='Natural coastline infill — scenery only';terrain.add(g);
 const theme=Kit.theme('triad'),soil=new T.Color(theme.soil),ground=new T.Color(theme.stone[1]).multiplyScalar(.77);
 for(const i of L.scenic){const [x,z]=expXY(i),r=rand(x,z,3),m=expAdjacent(i).map(n=>expedition.cells.get(n)).find(Boolean),q=expClimateAt(x,z,m),outer=L.visualOuter.has(i),near=expAdjacent(i).some(n=>L.visualOuter.has(n)),h=outer?.27+r*.25:near?.17+r*.16:.04+r*.14;
  box(g,ground,x,-.97,z,1,1.09,1);box(g,soil,x,-.37,z,1,.22,1);
  box(g,new T.Color(theme.soil).lerp(new T.Color(theme.stone[1]),.31),x,-.13+h/2,z,1,.26+h,1);
  const grass=new T.Color(expGroundColor(x,z,m)).lerp(new T.Color(q.rim[1]),.25);box(g,grass,x,h-.015,z,1,.05,1);
  for(const d of dirs){const [dx,dz]=delta[d];if(L.visualOwned.has(expAdjacent(i)[dirs.indexOf(d)]))continue;box(g,ground.clone().multiplyScalar(.9+r*.12),x+dx*.496,-.97,z+dz*.496,dx?.022:1,1.08,dz?.022:1);if(r>.47)rock(g,x+dx*.35,z+dz*.35,-.03,.48,theme.stone[1])}
  if(r>.27)tree(g,x+(rand(x,z,12)-.5)*.24,z+(rand(x,z,13)-.5)*.24,h,.64+r*.48,'highland');
  else{rock(g,x-.13,z+.10,h,.46+r*.42,theme.stone[0]);shrub(g,x+.24,z-.17,h,.7)}
  if(rand(x,z,66)>.67)shrub(g,x+.22,z+.2,h,.57);
 }
 batchLandscape(g);
}
 let revision=-1,core=null,lastCheck=-Infinity,signature='',ghostSignature='';
 function rebuild(){
  const oldIds=new Set(moduleGroups.keys()),reset=core!==expedition.modules[0];if(reset)oldIds.clear();
  // Rebuild the affected coastline as a single landscape. The combat scene and tower meshes are not touched.
  for(const o of terrain.children)o.traverse(q=>{if(q.isInstancedMesh)q.dispose()});
  terrain.clear();state.owned.clear();state.blocked.clear();state.reserved.clear();state.spawns.length=0;state.spawnOrigins.clear();state.modules.length=0;state.cells.clear();moduleGroups.clear();tileObjects.length=0;core=expedition.modules[0];
  for(const m of expedition.modules)populateModule({...m},!reset&&!oldIds.has(m.id));
  populateScenic();
  revision=expedition.revision;signature='';
 }
 function refreshGhost(){const p=expedition.pending,opts=p?expOptions():[],q=opts.find(v=>v.id===expedition.selected),sig=expedition.revision+'|'+opts.map(v=>[v.id,v.w,v.h].join(':')).join('|')+'|'+(q?.id||'');if(sig===ghostSignature)return;ghostSignature=sig;for(const o of [...overlay.children]){o.removeFromParent();o.geometry?.dispose();o.material?.dispose()}
  // Only compatible full edges are highlighted; gold marks the selected attachment.
  if(q)for(const candidate of opts){const {m,d}=candidate,[x,z]=expPort(m,d),[dx,dz]=delta[d],length=Math.min(expEdgeLength(m,d),expHorizontalEdge(d)?candidate.w:candidate.h),selected=candidate.id===q.id,color=selected?0xf6dfa0:0x7fd8bd,thickness=selected?.18:.10;const g=new T.Mesh(new T.BoxGeometry(expHorizontalEdge(d)?length:thickness,.075,expHorizontalEdge(d)?thickness:length),new T.MeshBasicMaterial({color}));g.position.set(x+dx*.5,.15,z+dz*.5);overlay.add(g)}
  for(const group of expPlacementGroups(opts)){const candidate=group.find(v=>v.id===q?.id)||group[0],[x,z]=expCenter(candidate),selected=candidate.id===q?.id,g=new T.Mesh(new T.BoxGeometry(candidate.w,.08,candidate.h),new T.MeshBasicMaterial({color:expBiomes[candidate.biome||expChooseBiome(candidate,p.biomeSeed||0)||'highland'].color,transparent:true,opacity:selected?.30:.14,depthWrite:false}));g.position.set(x,.035,z);overlay.add(g);const edges=new T.LineSegments(new T.EdgesGeometry(g.geometry),new T.LineBasicMaterial({color:selected?0xf6dfa0:0x8bd6ce,transparent:true,opacity:selected?1:.7}));edges.position.copy(g.position);overlay.add(edges)}
 }
 return ()=>{if(revision!==expedition.revision)rebuild();refreshGhost();const now=performance.now();for(const g of moduleGroups.values())if(g.userData.anim)tickRise(g,now);
  if(now-lastCheck<120)return;lastCheck=now;const activeTiles=[];grid.forEach((t,i)=>{if(t)activeTiles.push(i)});const sig=activeTiles.join(',')+'|'+JSON.stringify(routes||[]);if(sig===signature)return;signature=sig;
  for(const m of state.modules){if(!m.dressing)continue;const [cx,cz]=center(m),n=m.detailC,half=(n-1)/2,toLocal=i=>{const [x,z]=expXY(i);return (z-cz+half)*n+x-cx+half},occupied=Array(n*n).fill(false),own=expedition.modules.find(q=>q.id===m.id);if(!own)continue;for(const i of activeTiles)if(own.owned.has(i))occupied[toLocal(i)]=true;const paths=(routes||[]).map(r=>r.filter(i=>own.owned.has(i)).map(toLocal));m.dressing.sync(occupied,m.detailLayout,paths)}
 };
}
