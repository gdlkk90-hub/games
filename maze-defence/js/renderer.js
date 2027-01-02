// Local visual preferences; never change combat or network simulation.
const graphicsPresets={low:{ratio:1,shadow:0,particles:.25,scenery:.35,fps:30},medium:{ratio:2,shadow:1024,particles:.55,scenery:.65,fps:60},high:{ratio:3,shadow:2048,particles:1,scenery:1,fps:60}};
const graphicsMobile=document.documentElement.classList.contains('aetheris-mobile');let graphicsChoice='high';try{const v=localStorage.getItem('aetheris-graphics-quality');if(Object.hasOwn(graphicsPresets,v))graphicsChoice=v}catch(_){}
let graphicsFPSOverride=0;try{const v=Number(localStorage.getItem('aetheris-render-fps'));if([30,60].includes(v))graphicsFPSOverride=v}catch(_){}
function graphicsSettings(){return graphicsPresets[graphicsChoice]}
// Match the displayed canvas density while bounding GPU cost.
function graphicsPixelRatio(){
 const ratioCap=graphicsMobile?graphicsSettings().ratio:({low:1,medium:1.5,high:2}[graphicsChoice]);
 const dpr=Math.min(window.devicePixelRatio||1,ratioCap);
 const rect=$('world3d')?.getBoundingClientRect();
 if(!graphicsMobile||!rect||!rect.width||!rect.height||!IW||!IH)return dpr;
 const scale=Math.max(rect.width/IW,rect.height/IH);
 const budget=graphicsChoice==='low'?1000000:graphicsChoice==='medium'?3000000:6000000;
 return Math.min(Math.max(.3,dpr*scale),Math.sqrt(budget/(IW*IH)),4);
}
let graphicsLastDraw=-Infinity,graphicsLastHUD=-Infinity;
function graphicsDrawDue(now){const busy=typeof enemies!=='undefined'&&enemies.length;const fps=graphicsFPSOverride||Math.min(graphicsSettings().fps,graphicsMobile?(busy>=145?30:busy>=85?40:active?60:45):60),interval=1000/fps;if(now-graphicsLastDraw<interval-1)return false;graphicsLastDraw=now;return true}
function graphicsCombatHUD(){const now=performance.now();if(over||!active||now-graphicsLastHUD>=(graphicsMobile?200:100)){graphicsLastHUD=now;hud()}}
function initGraphicsSettings(){const q=$('graphicsQuality'),f=$('graphicsFPS');if(!q||!f)return;q.value=graphicsChoice;f.value=String(graphicsFPSOverride);q.onchange=()=>{if(!Object.hasOwn(graphicsPresets,q.value))return;graphicsChoice=q.value;try{localStorage.setItem('aetheris-graphics-quality',graphicsChoice)}catch(_){}web3D?.applyGraphics?.();graphicsLastDraw=-Infinity};f.onchange=()=>{graphicsFPSOverride=[30,60].includes(Number(f.value))?Number(f.value):0;try{localStorage.setItem('aetheris-render-fps',String(graphicsFPSOverride))}catch(_){}graphicsLastDraw=-Infinity}}
/* WebGL rendering adapter. Gameplay, pathfinding and upgrade definitions remain independent. */
async function initWebGL(){
 const target=$('world3d'), status=$('renderStatus');
 try {
  const THREE=await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js');
  const renderer=new THREE.WebGLRenderer({canvas:target,antialias:true,alpha:false,powerPreference:graphicsMobile&&graphicsChoice==='low'?'low-power':'high-performance'});
  renderer.setPixelRatio(graphicsPixelRatio());renderer.setSize(IW,IH,false);
  renderer.shadowMap.enabled=!!graphicsSettings().shadow;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=sceneProfile.exposure;
  const scene=new THREE.Scene();scene.background=new THREE.Color(sceneProfile.background);scene.fog=null;
  const camera=new THREE.OrthographicCamera(-IW/2,IW/2,IH/2,-IH/2,1,Math.max(6000,sceneProfile.distance*4));
  // All realms have world-anchored terrain fragments. Abyssal floors
  // retain their void in co-op; other Aeternum battles use winter skies.
  let realmBattleSky=null;
  try{
    const skyRealm=abyssActive()?'abyss':(mpSession()||mapParams.get('realm')==='aeternum')?'aeternum':'aetheris';
    if(typeof createRealmBattleSky==='function')realmBattleSky=createRealmBattleSky(THREE,skyRealm,{
      boardWidth:C*S,boardDepth:R*S,tile:S,mapId:sceneId,
      biome:globalThis.AetherisBiomeKit?.theme?.(sceneId),
      abyssTheme:skyRealm==='abyss'?sceneEngine.abyssThemeFor?.(abyssTier):undefined,
      lighting:{ambient:sceneProfile.ambient,ground:sceneProfile.groundLight,sun:sceneProfile.sunLight}
    });
  }catch(error){console.warn('Decorative battle sky unavailable',error)}
  // Match the trial map lighting and scale its shadow volume to the actual board.
  const ambient=new THREE.HemisphereLight(sceneProfile.ambient??(modernScene&&sceneId==='frontier'?0xfff4df:abyssActive()?0xd0cbe1:0xf1f4e7),sceneProfile.groundLight??(modernScene&&sceneId==='frontier'?0x66785a:abyssActive()?0x31263f:mapId==='bastions'&&!modernScene?0xa58a6b:mapId==='convergence'?0x65546f:0x485b42),sceneId==='abyss'&&modernScene?1.48:sceneId==='frontier'&&modernScene?1.65:sceneId==='crossroads'&&modernScene?1.22:abyssActive()?1.28:1.45);scene.add(ambient);
  const lightScale=Math.max(C*S/80.6,1);
  const sun=new THREE.DirectionalLight(sceneProfile.sunLight??(modernScene&&sceneId==='frontier'?0xffe5ba:abyssActive()?0xe7e1f3:0xfff3df),abyssActive()?2.15:modernScene&&sceneId==='frontier'?1.85:modernScene&&sceneId==='crossroads'?2.50:2.05);sun.position.set(-55*lightScale,95*lightScale,40*lightScale);sun.castShadow=true;sun.shadow.mapSize.set(graphicsSettings().shadow||512,graphicsSettings().shadow||512);
  Object.assign(sun.shadow.camera,{left:-65*lightScale,right:65*lightScale,top:65*lightScale,bottom:-65*lightScale,near:1,far:220*lightScale});sun.shadow.normalBias=.08*S/2.6;sun.shadow.bias=0;sun.shadow.camera.updateProjectionMatrix();scene.add(sun,sun.target);
  const matCache=new Map(), towerCache=new Map(), poseCache=new Map(), towerObjects=new Map(), enemyObjects=new Map();
  const tileWidth=C*S,tileDepth=R*S;
  const staticGroup=new THREE.Group(), towerGroup=new THREE.Group(), enemyGroup=new THREE.Group();scene.add(staticGroup,towerGroup,enemyGroup);
  const unitBox=new THREE.BoxGeometry(1,1,1), cylinder=new THREE.CylinderGeometry(1,1,1,12);
  function mat(color,metal=0,rough=.83,emissive=false){let key=[color,metal,rough,emissive].join(':');if(!matCache.has(key))matCache.set(key,new THREE.MeshStandardMaterial({color,metalness:metal,roughness:rough,emissive:emissive?color:0,emissiveIntensity:emissive?.35:0}));return matCache.get(key)}
  function meshPart(parent,geo,x,y,z,w,h,d,material){let m=new THREE.Mesh(geo,material);m.position.set(x,z,y);m.scale.set(w,h,d);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
  function box(parent,x,y,z,w,d,h,c,metal=0){return meshPart(parent,unitBox,x,y,z+h/2,w,h,d,mat(c,metal))}
const kitModule=abyssActive()?await import('../../assets/abyss-environment-kit.js?v=2'):null;
const terrain=createTerrain(THREE,renderer,staticGroup,unitBox,cylinder,mat,meshPart,box,tileWidth,tileDepth,{kitModule,camera});
  // Triangulate the existing original polygon meshes into GPU buffers, with physically based shading.
  const metalColors=new Set(['#53666b','#a87c46','#e5b76a','#788a93','#b6c0c2','#aab7b9','#d5d8ca','#c6d5da','#bc8a5b']);
  const surface=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.86,metalness:.05,side:THREE.DoubleSide});
  const metalSurface=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.43,metalness:.6,side:THREE.DoubleSide});
  function buffers(faces){let out=[];for(let metal of [false,true]){let pos=[],cols=[];for(let f of faces){if(metalColors.has(f.c.toLowerCase())!==metal)continue;let cc=new THREE.Color(f.c);for(let j=1;j<f.v.length-1;j++)for(let idx of [0,j+1,j]){let [x,y,z]=f.v[idx];pos.push(x,z,y);cols.push(cc.r,cc.g,cc.b)}}if(!pos.length)continue;let geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));geo.computeVertexNormals();geo.computeBoundingSphere();out.push({geo,material:metal?metalSurface:surface})}return out}
  function addBuffers(group,parts,index=null){let meshes=[];for(const part of parts){let m=new THREE.Mesh(part.geo,part.material);m.castShadow=true;m.receiveShadow=true;if(index!==null)m.userData.tile=index;group.add(m);meshes.push(m)}return meshes}
  function towerKey(t){return [t.type,t.tier||1,t.branch||0].join(':')}

  // Ironworks: original modular assets, UV-mapped materials and batched meshes.
  const premiumKinds=new Set(['flame','arrow','cannon','flamejet','flame','ice','poison','shock','antiair','shackle','blade','burning','nature','water','market',...Object.keys(supportBuildings)]);
  const arcaneKinds=new Set(['flame','ice','poison','shock','shackle','blade','burning','shrine','clock','sacred','nature','water']);
  const premiumCache=new Map(), previewCache=new Map();
const craftedMaterials=createCraftedMaterials(THREE),buildCrafted=createTowerBuilder(THREE,craftedMaterials);
const {createStudioFactory}=await import('../assets/models/tower/studio-towers.js?v=20261230-hex-guard');const studioFactory=createStudioFactory(THREE),studioCache=new Map(),studioKinds=new Set(['arrow','cannon','flamejet','flame','ice','poison','shock','antiair','blade','shackle','water','nature','market',...Object.keys(supportBuildings)]);
function studioTier(t){return t.tier===3?3+(t.branch?1:0):t.tier||1}
function studioModel(t){const key=t.type+':'+studioTier(t);if(!studioCache.has(key))studioCache.set(key,studioFactory(t.type,studioTier(t)));return studioCache.get(key).clone(true)}
  function crafted(t){let key=towerKey(t);if(!premiumCache.has(key))premiumCache.set(key,buildCrafted(t.type,t.tier||1,t.branch||0));return premiumCache.get(key)}
  // Meshy assets are loaded once per variant, with the original geometry as a fallback.
  const importedTowers=new Map();
  const importedNames={blade:["Blade_Tower","Razor_Tower","Whirlwind_Tower","Executioner_Tower"],ice:["Frost_Orb_Tower","Ice_Spire_Tower","Fortified_Glacial_Ring_Tower","Fortified_Permafrost_Corona_Tower"],poison:["Poison_Tower","Venom_Tower","Fortified_Plague_Tower","Fortified_Corrosion_Tower"],shackle:["Shackle_Tower","Chainbinder_Tower","Fortified_Soulbinder_Tower","Fortified_Warden_Tower"],shock:['Lightning_Tower','Static_Coil_Tower','Fortified_Tesla_Tower','Fortified_Thunderstorm_Tower'],flame:['Sun_Spotlight_Tower','Solar_Spire_Tower','Fortified_Helios_Obelisk_Tower','Fortified_Dawnbringer_Tower'],flamejet:['Flamethrower_T1','Flamethrower_T2','Hellfire_Tower_Rig','Vulcan_Tower_Rig'],antiair:['Skyward_Crossbow_Tower','Skyguard_Dual_Crossbow_Tower','Fortified_Sky_Repeater_Tower','Fortified_Sky_Piercer_Tower'],cannon:['Cannon_Tower','Heavy_Cannon_Tower','Fortified_Siege_Cannon_Tower','Fortified_Mortar_Tower'],arrow:['Arrow_T1_Rig','Arrow_T2_Rig','Arrow_T3_Rig','Arrow_T4_Rig'],nature:['nature-tower','grove-sentinel','ancient-heart','thornwood'],water:['water-tower','tidal-spire','maelstrom','tidal-cannon']};
  let gltfLoaderPromise;
  const elementalClock={value:0};
  // Wind bends only upper vertices; the stone foundation remains anchored.
  function bendNature(model,thorn){
   model.traverse(mesh=>{
    if(!mesh.isMesh||!mesh.geometry?.attributes.position)return;
    mesh.geometry.computeBoundingBox();const bb=mesh.geometry.boundingBox;
    const min=bb.min.y,span=Math.max(.001,bb.max.y-min);
    const bend=material=>{
     if(!material)return material;
     const m=material.clone();
     m.onBeforeCompile=shader=>{
      shader.uniforms.elementalTime=elementalClock;
      shader.vertexShader='uniform float elementalTime;\n'+shader.vertexShader;
      shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
       float windWeight=pow(clamp((position.y-(${min.toFixed(8)}))/${span.toFixed(8)},0.0,1.0),2.8);
       transformed.x+=sin(elementalTime*${thorn?'1.9':'1.25'}+position.y/${span.toFixed(8)}*3.0)*windWeight*${(span*(thorn?.018:.024)).toFixed(8)};
       transformed.z+=cos(elementalTime*0.87+position.x/${span.toFixed(8)}*4.0)*windWeight*${(span*.013).toFixed(8)};`);
     };
     m.customProgramCacheKey=()=>['elemental-bend',min,span,thorn].join(':');return m;
    };
    mesh.material=Array.isArray(mesh.material)?mesh.material.map(bend):bend(mesh.material);
   });
  }
  // Split a static cannon into a fixed lower section and a rotating upper section.
  // The cut is geometric, not an authored rig; keep the original if segmentation fails.
  function splitTidalCannon(group){
   group.updateMatrixWorld(true);
   const bounds=new THREE.Box3().setFromObject(group),size=bounds.getSize(new THREE.Vector3());
   const cut=bounds.min.y+size.y*.52,base=new THREE.Group(),upper=new THREE.Group();
   let low=0,high=0;
   group.traverse(mesh=>{
    if(!mesh.isMesh||!mesh.geometry?.attributes.position)return;
    const g=mesh.geometry.clone();g.applyMatrix4(mesh.matrixWorld);const p=g.attributes.position,idx=g.index;
    const count=idx?idx.count:p.count,groups=g.groups.length?g.groups:[{start:0,count,materialIndex:0}];
    const subsets=[[],[]],ranges=[[],[]];
    for(const part of groups){
     const starts=subsets.map(v=>v.length);
     for(let j=part.start;j+2<Math.min(count,part.start+part.count);j+=3){
      const v=[0,1,2].map(k=>idx?idx.getX(j+k):j+k);
      const side=(v.reduce((sum,k)=>sum+p.getY(k),0)/3>=cut)?1:0;subsets[side].push(...v);
     }
     for(let side=0;side<2;side++)if(subsets[side].length>starts[side])ranges[side].push([starts[side],subsets[side].length-starts[side],part.materialIndex||0]);
    }
    for(let side=0;side<2;side++){
     if(!subsets[side].length)continue;const geo=g.clone();geo.setIndex(subsets[side]);geo.clearGroups();for(const gr of ranges[side])geo.addGroup(...gr);
     // Bounds for an indexed subset must use only referenced vertices.
     const box=new THREE.Box3();for(const k of subsets[side])box.expandByPoint(new THREE.Vector3(p.getX(k),p.getY(k),p.getZ(k)));geo.boundingBox=box;geo.boundingSphere=box.getBoundingSphere(new THREE.Sphere());
     const m=new THREE.Mesh(geo,mesh.material);m.castShadow=true;m.receiveShadow=true;(side?upper:base).add(m);
     if(side)high+=subsets[side].length;else low+=subsets[side].length;
    }g.dispose();
   });
   if(!low||!high)return null;
   const ub=new THREE.Box3().setFromObject(upper),extent=[ub.max.x,-ub.min.x,ub.max.z,-ub.min.z];
   const heading=[0,Math.PI,Math.PI/2,-Math.PI/2][extent.indexOf(Math.max(...extent))];
   upper.rotation.y=heading; // align estimated barrel direction to local +X
   return {base,upper};
  }
async function loadFlameModular(T,loader,path,tier){
 const [b,w]=await Promise.all([loader.loadAsync(path+'_Base.glb'),loader.loadAsync(path+'_Weapon.glb')]);
 const model=new T.Group(),base=new T.Group(),mount=new T.Group(),weapon=new T.Group();
 base.name='Tower_Base';mount.name='Weapon_Mount';weapon.name='Weapon_Head';
 base.add(b.scene);weapon.add(w.scene);model.add(base,mount);mount.add(weapon);
 model.updateMatrixWorld(true);
 const bb=new T.Box3().setFromObject(base),wb=new T.Box3().setFromObject(weapon),bs=bb.getSize(new T.Vector3()),ws=wb.getSize(new T.Vector3()),bc=bb.getCenter(new T.Vector3());
 const scale=Math.max(bs.x,bs.z)*(tier===1?1.0:1.18)/Math.max(ws.x,ws.z,.001);
 weapon.scale.setScalar(scale);model.updateMatrixWorld(true);
 const box=new T.Box3().setFromObject(weapon),c=box.getCenter(new T.Vector3());
 if(tier===2){
 const foot=new T.Box3(),p=new T.Vector3(),limit=box.min.y+(box.max.y-box.min.y)*.10;
 weapon.traverse(o=>{const pos=o.geometry?.attributes?.position;if(!pos)return;for(let i=0;i<pos.count;i++){p.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld);if(p.y<=limit)foot.expandByPoint(p);}});
 if(!foot.isEmpty()){const fc=foot.getCenter(new T.Vector3());c.x=fc.x;c.z=fc.z;}
 }
 weapon.position.set(-c.x,-box.min.y,-c.z);mount.position.set(bc.x,bb.max.y,bc.z);
 model.updateMatrixWorld(true);return model;
}
  function importedTower(t){return null; // Tower GLBs intentionally disabled; authored enemy assets remain enabled.
   if(revisedElement(t))return null;
   if(['shock','nature','water','blade'].includes(t.type))return null;
   const names=importedNames[t.type];if(!names)return null;
   const tier=t.tier||1,variant=tier===3?2+(t.branch?1:0):tier-1,name=names[variant];if(!name)return null;
   const key=({flamejet:'flame',flame:'sun',shackle:'binding',antiair:'anti-air'}[t.type]||t.type)+'/'+name;if(importedTowers.has(key))return importedTowers.get(key);
   const entry={model:null,failed:false,promise:null};importedTowers.set(key,entry);
   entry.promise=(async()=>{
    try{
     gltfLoaderPromise ||= import('https://esm.sh/three@0.160.1/examples/jsm/loaders/GLTFLoader.js').then(m=>new m.GLTFLoader());
     const loader=await gltfLoaderPromise;
     const gltf=t.type==='flamejet'&&variant<2?{scene:await loadFlameModular(THREE,loader,'assets/models/tower/'+key,variant+1)}:await loader.loadAsync('assets/models/tower/'+key+'.glb?v=20261216-flame');
     const model=gltf.scene;if(t.type==='ice'){const iceBase=model.getObjectByName('Tower_Base'),iceHead=model.getObjectByName('Ice_Weapon')||model.getObjectByName('Weapon_Head');if(iceBase&&iceHead&&iceBase!==iceHead){model.updateMatrixWorld(true);model.attach(iceHead);iceBase.removeFromParent();model.updateMatrixWorld(true);}}if(['poison','shackle'].includes(t.type)){const W=THREE,weapon=model.getObjectByName(({ice:'Ice_Weapon',poison:'Poison_Weapon',shackle:'Binding_Weapon'})[t.type])||model.getObjectByName('Weapon_Head');if(weapon){model.updateMatrixWorld(true);const mount=weapon.getObjectByName('Weapon_Mount')||model.getObjectByName('Weapon_Mount');const target=weapon.getObjectByName('Weapon_Head')||weapon;const b=new W.Box3().setFromObject(target);if(!b.isEmpty()){const anchor=b.getCenter(new W.Vector3());anchor.y=b.min.y;const parent=target.parent;const local=parent.worldToLocal(anchor.clone());target.position.sub(local).multiplyScalar(1.35).add(local);target.scale.multiplyScalar(1.35);if(mount&&mount!==target){const nested=!!target.getObjectById(mount.id);const factor=.85/(nested?1.35:1);mount.scale.x*=factor;mount.scale.z*=factor;if(nested)mount.scale.y/=1.35;}model.updateMatrixWorld(true);}}}if(['ice','poison'].includes(t.type)){const weapon=model.getObjectByName(t.type==='ice'?'Ice_Weapon':'Poison_Weapon')||model.getObjectByName('Weapon_Head');if(weapon)weapon.traverse(o=>{if(!o.isMesh)return;const fix=m=>{if(!m)return m;const n=m.clone();if(n.map&&n.color)n.color.set(0xffffff);if(n.isMeshStandardMaterial){n.metalness=Math.min(n.metalness,.25);n.roughness=Math.max(n.roughness,.45);}n.needsUpdate=true;return n;};o.material=Array.isArray(o.material)?o.material.map(fix):fix(o.material);});}model.updateMatrixWorld(true);
     const bounds=new THREE.Box3().setFromObject(model),size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3());
     if(bounds.isEmpty()||!Number.isFinite(size.x+size.y+size.z)||Math.max(size.x,size.z)<=0)throw Error('Invalid GLB bounds');
     const height=(['flamejet','antiair','flame','shock'].includes(t.type)?[45,53,65,68]:t.type==='cannon'?[45,53,65,68]:t.type==='arrow'?[45,53,65,68]:t.type==='nature'?[35,57,76,65]:[42,58,66,53])[variant];
     const footprint=t.type==='nature'?[32,36,40,40][variant]:40;
     const modular=['arrow','cannon','flamejet','antiair','flame','shock','blade','ice','poison','shackle'].includes(t.type);
     const baseNode=modular?model.getObjectByName('Tower_Base'):null;
     const baseBounds=baseNode?new THREE.Box3().setFromObject(baseNode):bounds;
     const baseSize=baseBounds.getSize(new THREE.Vector3()),baseCenter=baseBounds.getCenter(new THREE.Vector3());
     const scale=baseNode?40/Math.max(baseSize.x,baseSize.z,.001):Math.min(footprint/Math.max(size.x,size.z),height/Math.max(size.y,.001));
     if(baseNode){center.copy(baseCenter);bounds.min.y=baseBounds.min.y;}
     const group=new THREE.Group();model.scale.multiplyScalar(scale);model.position.multiplyScalar(scale).sub(new THREE.Vector3(center.x*scale,bounds.min.y*scale,center.z*scale));group.add(model);
     group.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
     // Use the original GLB materials for Nature; disable custom wind shader until validated.
     // Static imported geometry remains intact, as with the Water family.
     if(t.type==='water'&&variant===3)entry.cannon=splitTidalCannon(group);
     if(t.type==='arrow'){
       const base=model.getObjectByName('Tower_Base'),mount=model.getObjectByName('Weapon_Mount'),weapon=model.getObjectByName('Weapon_Head');
       if(!base||!mount||!weapon)throw Error('Missing arrow rig nodes');
       group.updateMatrixWorld(true);
       const fixed=new THREE.Group(),upper=new THREE.Group();
       const copy=base.clone(true);base.matrixWorld.decompose(copy.position,copy.quaternion,copy.scale);fixed.add(copy);
       const pivot=new THREE.Group();pivot.name='ArrowPitchPivot';
       mount.matrixWorld.decompose(pivot.position,pivot.quaternion,pivot.scale);
       const movingWeapon=weapon.clone(true);pivot.add(movingWeapon);
       upper.add(pivot);upper.rotation.y=variant<3?Math.PI:0;
       entry.cannon={base:fixed,upper};
     }
     if(t.type==='cannon'){
       const base=model.getObjectByName('Tower_Base'),weapon=model.getObjectByName('Cannon_Weapon')||model.children.find(o=>o!==base&&/weapon|cannon|mortar/i.test(o.name));
       if(!base||!weapon)throw Error('Missing cannon assemblies');
       group.updateMatrixWorld(true);
       const fixed=new THREE.Group(),upper=new THREE.Group();
       for(const [node,dest] of [[base,fixed],[weapon,upper]]){const copy=node.clone(true);node.matrixWorld.decompose(copy.position,copy.quaternion,copy.scale);dest.add(copy);}
       const b=new THREE.Box3().setFromObject(upper),size=b.getSize(new THREE.Vector3());
       if(size.z>size.x*1.15)upper.rotation.y=Math.PI/2;
       entry.cannon={base:fixed,upper};
     }
     if(['flamejet','antiair','flame','shock'].includes(t.type)){
       const base=model.getObjectByName('Tower_Base')||model.children.find(o=>/base|keep|deck/i.test(o.name));
       const weapon=(t.type==='flamejet'?(model.getObjectByName('Weapon_Mount')||model.getObjectByName('Weapon_Head')):null)||model.getObjectByName('Sun_Weapon')||model.getObjectByName('Lightning_Weapon')||model.getObjectByName('Flame_Weapon')||model.getObjectByName('Weapon')||model.children.find(o=>o!==base&&/weapon|crossbow|flame|sky|inferno|hellfire|vulcan|repeater|piercer|solar|helios|dawnbringer|lightning|tesla|coil|thunderstorm/i.test(o.name))||model.children.find(o=>o!==base);
       if(!base||!weapon||base===weapon){entry.model=group;for(const k of previewCache.keys())if(k.startsWith(towerKey(t)+':'))previewCache.delete(k);return;}
       group.updateMatrixWorld(true);
       const fixed=new THREE.Group(),upper=new THREE.Group();
       for(const [node,dest] of [[base,fixed],[weapon,upper]]){const copy=node.clone(true);node.matrixWorld.decompose(copy.position,copy.quaternion,copy.scale);dest.add(copy);}
       const size=new THREE.Box3().setFromObject(upper).getSize(new THREE.Vector3());
       if(size.z>size.x*1.15)upper.rotation.y=Math.PI/2;
       entry.cannon={base:fixed,upper};
     }
     if(['blade','poison','shackle'].includes(t.type)){
       const base=model.getObjectByName('Tower_Base'),weapon=model.getObjectByName(({blade:'Blade_Rotor',ice:'Ice_Weapon',poison:'Poison_Weapon',shackle:'Binding_Weapon'})[t.type]);
       if(base&&weapon&&base!==weapon){
         group.updateMatrixWorld(true);const fixed=new THREE.Group(),upper=new THREE.Group();
         for(const [node,dest] of [[base,fixed],[weapon,upper]]){const copy=node.clone(true);node.matrixWorld.decompose(copy.position,copy.quaternion,copy.scale);dest.add(copy);}
         if(t.type==='poison'){const size=new THREE.Box3().setFromObject(upper).getSize(new THREE.Vector3());if(size.z>size.x*1.15)upper.rotation.y=Math.PI/2;}
         entry.cannon={base:fixed,upper};
       }else console.warn('Missing modular assembly',key);
     }
     entry.model=group;
     for(const k of previewCache.keys())if(k.startsWith(towerKey(t)+':'))previewCache.delete(k);
    }catch(err){entry.failed=true;console.warn('Tower GLB fallback:',key,err)}
   })();
   return entry;
  }

  const lightningModels=new Map();
  function lightningModel(t){
   const v=t.tier===3?2+(t.branch?1:0):(t.tier||1)-1;
   if(lightningModels.has(v))return lightningModels.get(v).clone(true);
   const g=new THREE.Group(), stone=mat('#454451',.12), edge=mat('#777480',.15), gold=mat('#dca43c',.55,.42), blue=mat('#1456a6',.1), glow=new THREE.MeshStandardMaterial({color:0x65caff,emissive:0x168cff,emissiveIntensity:1.8,roughness:.35});
   function mesh(geo,m,x,y,z,p=g){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=m!==glow;o.receiveShadow=true;p.add(o);return o}
   function cyl(rt,rb,h,x,y,z,m,n=8,p=g){return mesh(new THREE.CylinderGeometry(rt,rb,h,n),m,x,y,z,p)}
   function block(w,h,d,x,y,z,m,p=g){return mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z,p)}
   function ring(r,w,x,y,z,m,p=g,arc=Math.PI*2,vertical=false){const o=mesh(new THREE.TorusGeometry(r,w,5,20,arc),m,x,y,z,p);if(!vertical)o.rotation.x=Math.PI/2;return o}
   cyl(18,20,4,0,2,0,edge);cyl(12,17,20,0,14,0,stone);cyl(15,15,4,0,25,0,edge);
   for(let j=0;j<8;j++){const a=j*Math.PI/4, x=Math.sin(a),z=Math.cos(a);let p=new THREE.Group();p.rotation.y=a;g.add(p);block(5,4,5,0,4,17,gold,p);block(v>=2?5:3.5,18,3,0,14,13,edge,p).rotation.x=-.16;block(2.2,10,1.1,0,14,15,glow,p).rotation.x=-.16;block(5,4,4,0,25,14,gold,p);}
   block(9,13,.8,0,16,15.8,gold);block(7.5,12,.9,0,16,16.3,blue);
   const shape=new THREE.Shape();shape.moveTo(1,5);shape.lineTo(-3,-.5);shape.lineTo(-.5,-.5);shape.lineTo(-1,-5);shape.lineTo(3,1);shape.lineTo(.5,1);shape.closePath();mesh(new THREE.ShapeGeometry(shape),new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide}),0,16,16.85);
   const top=new THREE.Group();top.position.y=27;g.add(top);cyl(8,10,2,0,1,0,gold,12,top);
   function coil(x,z,height,r){cyl(r*.7,r,height,x,height/2+2,z,stone,10,top);for(let j=0;j<3;j++)ring(r, .65,x,4+j*(height-3)/3,z,glow,top);cyl(r*.85,r*1.2,2,x,height+2,z,gold,10,top);cyl(0,r*.6,3,x,height+4,z,gold,8,top)}
   function orb(y,r){mesh(new THREE.IcosahedronGeometry(r,1),glow,0,y,0,top);cyl(2,4,y-r-2,0,(y-r+2)/2,0,gold,8,top)}
   if(v===0){orb(12,5);for(const x of [-9,9]){cyl(2,2.6,9,x,6,0,stone,8,top);cyl(0,3,5,x,12,0,gold,8,top)}}
   else if(v===1){coil(0,0,18,6);for(const x of [-9,9])block(4,9,5,x,5,0,gold,top).rotation.z=x>0?.25:-.25}
   else if(v===2){orb(14,5.5);for(const side of [-1,1]){const arc=ring(10,2,0,13,0,gold,top,Math.PI*.78,true);arc.rotation.z=side===1?-Math.PI*.39:Math.PI*.61;}ring(7,.65,0,14,0,glow,top)}
   else{orb(23,6);ring(9,1,0,23,0,gold,top);for(const x of [-11,11])coil(x,0,15,3.5);}
   // Shared immutable geometry/materials; only the energy assembly is animated per instance.
   top.name='LightningAssembly';lightningModels.set(v,g);return g.clone(true);
  }

  const referenceModels=new Map();
  function referenceModel(t){
   const v=t.tier===3?2+(t.branch?1:0):(t.tier||1)-1,key=t.type+v;
   if(referenceModels.has(key))return referenceModels.get(key).clone(true);
   const g=new THREE.Group(),stone=mat('#57565d',.1),edge=mat('#88858a',.1),gold=mat('#c99a43',.55,.42),wood=mat('#98602e',.05),bark=mat('#694323',.02),steel=mat('#bfc4ca',.65,.32),dark=mat('#303038',.4),blue=mat('#17649a',.3),leaf=[mat('#4d7926',0),mat('#739c32',0),mat('#91b746',0)],crystal=new THREE.MeshStandardMaterial({color:0x32baff,emissive:0x0877bb,emissiveIntensity:.65,roughness:.3});
   const mesh=(geo,m,x,y,z,p=g)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);p.add(o);o.castShadow=true;o.receiveShadow=true;return o};
   const cyl=(a,b,h,x,y,z,m,n=10,p=g)=>mesh(new THREE.CylinderGeometry(a,b,h,n),m,x,y,z,p);
   const box=(w,h,d,x,y,z,m,p=g)=>mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z,p);
   const ring=(r,w,y,m,p=g)=>{const o=mesh(new THREE.TorusGeometry(r,w,5,16),m,0,y,0,p);o.rotation.x=Math.PI/2;return o};
   const gem=(x,y,z,r,p=g)=>{const o=mesh(new THREE.OctahedronGeometry(r),crystal,x,y,z,p);o.scale.y=1.6;return o};
   const limb=(a,b,r1,r2,m,p=g)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),c=A.clone().add(B).multiplyScalar(.5);const o=cyl(r2,r1,d.length(),c.x,c.y,c.z,m,7,p);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return o};
   const radial=(n,fn)=>{for(let j=0;j<n;j++){const p=new THREE.Group();p.rotation.y=j*Math.PI*2/n;g.add(p);fn(p,j)}};
   cyl(18,20,3,0,1.5,0,t.type==='blade'?dark:stone,12);
   if(t.type==='blade'){
    const height=[9,14,8,17][v],n=v===2?6:4;
    cyl(7,10,height,0,3+height/2,0,dark);ring(8,1,4,gold);
    radial(8,p=>{box(4,2,3,0,2,17,edge,p);mesh(new THREE.IcosahedronGeometry(.8,0),gold,0,3.4,17,p)});
    const rotor=new THREE.Group();rotor.name='ReferenceRotor';rotor.position.y=height+4;g.add(rotor);
    cyl(7,7,4,0,0,0,v>=1?dark:wood,12,rotor);ring(6.5,.7,2.2,gold,rotor);cyl(0,2.2,3,0,3.5,0,gold,8,rotor);
    for(let j=0;j<n;j++){const p=new THREE.Group();p.rotation.y=j*Math.PI*2/n;rotor.add(p);box(10,3,3,9,0,0,v===3?dark:wood,p);box(4,4,4,13,0,0,dark,p);mesh(new THREE.IcosahedronGeometry(.8,0),gold,13,2.4,0,p);
     const sh=new THREE.Shape();sh.moveTo(13,-2);sh.quadraticCurveTo(17,-7,22,-7);sh.quadraticCurveTo(26,0,20,7);sh.quadraticCurveTo(19,2,13,2);sh.closePath();const o=mesh(new THREE.ExtrudeGeometry(sh,{depth:.65,bevelEnabled:true,bevelSize:.45,bevelThickness:.25,bevelSegments:1,curveSegments:5}),steel,0,0,0,p);o.rotation.x=-Math.PI/2;}
   }else if(t.type==='nature'){
    cyl(13,16,3,0,4,0,edge,10);cyl(10,12,3,0,7,0,stone,10);
    radial(v===0?4:6,(p,j)=>{box(5,4,5,0,4,15,stone,p);if(v>0){box(3.5,8,4,0,8,15,edge,p).rotation.x=-.25;}});
    const trunkH=[18,26,36,29][v],r=[3,4,5,4][v];
    for(let j=0;j<4;j++){const a=j*Math.PI/2;limb([Math.sin(a)*12,4,Math.cos(a)*12],[0,11,0],1.8,r*.65,bark);}
    limb([0,7,0],[-2,trunkH*.65,1],r,r*.8,bark);limb([-2,trunkH*.65,1],[1,trunkH,0],r*.8,r*.4,wood);
    const count=[4,6,8,7][v];
    for(let j=0;j<count;j++){const a=j*2.39996,reach=(v===0?8:12)+(j%2)*2,y=trunkH*(.65+.3*(j%3)/2),x=Math.cos(a)*reach,z=Math.sin(a)*reach;limb([0,y-8,0],[x*.65,y-2,z*.65],r*.55,1.5,bark);limb([x*.65,y-2,z*.65],[x,y+3,z],1.5,.65,wood);
     if(v===3){for(let k=0;k<3;k++){const o=cyl(0,1.5,5,x*(.55+k*.2),y-1+k*2,z*(.55+k*.2),gold,5);o.rotation.z=Math.cos(a)*.6;}}
     else for(let k=0;k<3;k++){const o=mesh(new THREE.IcosahedronGeometry(v===0?4:5.5,1),leaf[(j+k)%3],x+Math.cos(k*2.1)*3,y+3+k%2,z+Math.sin(k*2.1)*3);o.scale.y=.55;}
    }
    if(v!==3){const o=mesh(new THREE.IcosahedronGeometry(v===0?5:7,1),leaf[1],1,trunkH+3,0);o.scale.y=.65;}
    if(v===1||v===2){for(const x of [-9,9]){box(5,8,.7,x,trunkH*.6,8,gold);box(4,7,.8,x,trunkH*.6,8.5,leaf[0]);}}
   }else{
    const H=[25,32,36,24][v];cyl(11,16,6,0,6,0,stone);cyl(10,12,H-10,0,(H+8)/2,0,blue);
    radial(4,(p,j)=>{box(5,H-9,5,0,(H+5)/2,10,edge,p);box(6,2,6,0,10,10,gold,p);box(6,2,6,0,H-3,10,gold,p);gem(0,12,13,2,p);if(v>=1){limb([0,4,17],[0,H-8,10],2.7,2.7,stone,p);}});
    cyl(13,12,3,0,H,0,edge);ring(12,1,H+1.5,gold);
    if(v<3){gem(0,H+6,0,4);gem(0,H*.65,13,3);if(v>=1)radial(4,p=>{cyl(5,4,3,0,7,14,edge,10,p);cyl(4.1,4.1,.4,0,8.6,14,crystal,10,p);ring(4.5,.6,9,gold,p).position.z=14;});}
    else{const p=new THREE.Group();p.name='ReferenceCannon';p.position.y=H+5;g.add(p);cyl(7,8,4,0,-3,0,dark,12,p);const barrel=cyl(4.7,4,21,5,3,0,blue,12,p);barrel.rotation.z=-Math.PI/2;for(const x of [-4,4,14]){const o=mesh(new THREE.TorusGeometry(4.6,1,6,16),gold,x,3,0,p);o.rotation.y=Math.PI/2;}const muzzle=cyl(3.6,3.6,.3,15.6,3,0,dark,12,p);muzzle.rotation.z=-Math.PI/2;gem(-5,9,0,3,p);}
    for(const x of [-12,12]){box(5,10,.7,x,H*.65,7,gold);box(4,9,.8,x,H*.65,7.5,blue);}
   }
   referenceModels.set(key,g);return g.clone(true);
  }

  function revisedElement(t){return (t.type==='poison'&&((t.tier||1)===1||(t.tier===3&&t.branch)))||t.type==='ice';}
  const revisedElementCache=new Map();
  function revisedElementModel(t){
   const key=towerKey(t);if(revisedElementCache.has(key))return revisedElementCache.get(key).clone(true);
   const g=new THREE.Group(),ice=t.type==='ice',heavy=t.tier===3,stone=mat('#41414b'),edge=mat('#686875'),gold=mat('#cda043',.35,.5),green=new THREE.MeshStandardMaterial({color:0x168000,emissive:0x087000,emissiveIntensity:.55,roughness:.65}),acid=new THREE.MeshStandardMaterial({color:0x39aa00,emissive:0x168000,emissiveIntensity:.65,roughness:.55}),frost=new THREE.MeshStandardMaterial({color:0x249fdf,emissive:0x07598e,emissiveIntensity:.35,roughness:.32});
   const add=(geo,m,x,y,z,p=g)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o};
   const cyl=(a,b,h,x,y,z,m,n=8,p=g)=>add(new THREE.CylinderGeometry(a,b,h,n),m,x,y,z,p);
   const box=(w,h,d,x,y,z,m,p=g)=>add(new THREE.BoxGeometry(w,h,d),m,x,y,z,p);
   const ring=(r,w,y,m,p=g)=>{const o=add(new THREE.TorusGeometry(r,w,5,16),m,0,y,0,p);o.rotation.x=Math.PI/2;return o};
   cyl(18,20,4,0,2,0,edge);cyl(12,17,20,0,14,0,stone);cyl(15,15,4,0,25,0,edge);
   for(let j=0;j<8;j++){const p=new THREE.Group();p.rotation.y=j*Math.PI/4;g.add(p);box(heavy?5:3.5,18,4,0,14,13,edge,p).rotation.x=-.16;box(2,10,1,0,14,15.4,ice?frost:green,p);box(5,3,4,0,4,17,gold,p);box(5,3,4,0,25,14,gold,p);}
   box(8,12,.7,0,16,16,gold);box(6.8,11,.8,0,16,16.5,mat(ice?'#164c91':'#285518'));
   const top=new THREE.Group();top.position.y=27;g.add(top);cyl(9,11,3,0,1.5,0,stone,12,top);
   if(ice){
    const v=t.tier===3?2+(t.branch?1:0):(t.tier||1)-1;
    const deep=mat('#075b9e',.12,.4),light=mat('#55c9f4',.1,.35);
    const shard=(x,y,z,r,h,p,tilt=0)=>{const o=add(new THREE.CylinderGeometry(0,r,h,5,1),frost,x,y,z,p);o.rotation.x=tilt;const foot=add(new THREE.CylinderGeometry(r,r*.65,h*.28,5),deep,x,y-h*.55,z,p);foot.rotation.x=tilt;return o};
    cyl(11,13,4,0,3,0,stone,8,top);ring(11,1.1,5,gold,top);
    if(v===0){add(new THREE.IcosahedronGeometry(8,1),frost,0,13,0,top);for(let j=0;j<3;j++){const p=new THREE.Group();p.rotation.y=j*2*Math.PI/3;top.add(p);shard(0,8,10,2.8,10,p,.25);}}
    else {shard(0,v===3?19:15,0,v===3?7:5,v===3?29:22,top);for(let j=0;j<(v===1?4:v===2?6:8);j++){const p=new THREE.Group();p.rotation.y=j*2*Math.PI/(v===1?4:v===2?6:8);top.add(p);box(4,7,4,0,4,11,stone,p);shard(0,11+(j%2)*3,10,v===3?4:3,v===3?23:15,p,.32);box(4,2,4,0,6,11,gold,p);}if(v===2)ring(13,1.2,11,light,top);if(v===3){ring(13,1.4,7,deep,top);ring(9,1,16,light,top);}}
   }
   else{cyl(13,7,8,0,7,0,stone,12,top);ring(12.5,1.6,11.5,edge,top);cyl(11.5,11.5,.5,0,11,0,heavy?acid:green,12,top);for(let j=0;j<(heavy?4:2);j++){const p=new THREE.Group();p.rotation.y=j*Math.PI*2/(heavy?4:2)+Math.PI/2;top.add(p);cyl(3,3,8,0,4,13,green,8,p);cyl(3.6,3.6,2,0,0,13,gold,8,p);cyl(3.6,3.6,2,0,8,13,gold,8,p);box(3,3,5,0,9,10,stone,p);}for(let j=0;j<4;j++){const p=new THREE.Group();p.rotation.y=j*Math.PI/2;top.add(p);box(4,3,3,0,12,12,gold,p);}}
   revisedElementCache.set(key,g);return g.clone(true);
  }
  function bindingChains(root,t){
   const v=t.tier===3?2+(t.branch?1:0):(t.tier||1)-1;
   const metal=mat('#454952',.65,.45),trim=mat('#b38b40',.5,.45);
   const chains=new THREE.Group();chains.name='BindingChains';root.add(chains);
   const geo=new THREE.TorusGeometry(1.65,.36,5,10);
   for(let j=0;j<(v<2?2:4);j++){const p=new THREE.Group();p.rotation.y=j*2*Math.PI/(v<2?2:4)+Math.PI/4;chains.add(p);
    for(let k=0;k<8;k++){const o=new THREE.Mesh(geo,k===0||k===7?trim:metal);o.scale.y=1.35;o.position.set(0,9+k*2.6,17-Math.sin(k*Math.PI/7)*2);o.rotation.y=k%2*Math.PI/2;o.castShadow=true;p.add(o);}
    if(v>=2){const cuff=new THREE.Mesh(new THREE.TorusGeometry(3,.7,6,12),trim);cuff.position.set(0,8,17);p.add(cuff);}
   }
  }
  function mountCrafted(root,head,recoil,t,i=null,idle=null){
   if(studioKinds.has(t.type)){
    const model=studioModel(t);root.add(model);root.updateMatrixWorld(true);
    const upper=model.getObjectByName('Weapon_Head');
    if(upper&&['arrow','cannon','flamejet','poison','antiair','water','blade','shock'].includes(t.type)){
     recoil.updateMatrixWorld(true);recoil.attach(upper);
     // Studio weapons face -Z; the established combat renderer fires along local +X.
     upper.rotation.y-=Math.PI/2;
    }
    if(t.type==='shackle')bindingChains(root,t);
    return;
   }
   const parts=crafted(t);addBuffers(root,parts.base,i);addBuffers(head,parts.head,i);addBuffers(recoil,parts.recoil,i);if(idle)addBuffers(idle,parts.idle,i);else addBuffers(root,parts.idle,i)
  }
  // Gallery renders the same 3D asset, rather than a different thumbnail drawing.
  function previewCrafted(t,w,h){
   let key=towerKey(t)+':'+w+':'+h;let out=document.createElement('canvas');out.width=w;out.height=h;out.className='model-preview';let g=out.getContext('2d');
   const asset=importedTower(t);
   if(asset&&!asset.model&&['flamejet','flame','shock'].includes(t.type)){
    g.fillStyle='#182621';g.fillRect(0,0,w,h);g.fillStyle='#d9c89c';g.font='12px sans-serif';g.textAlign='center';g.fillText(asset.failed?'GLB failed to load':'Loading 3D model…',w/2,h/2);
    if(!asset.failed)asset.promise.then(()=>{previewCache.delete(key);const updated=previewCrafted(t,w,h);g.clearRect(0,0,w,h);g.drawImage(updated,0,0);});return out;
   }if(previewCache.has(key)&&(!asset||asset.model||asset.failed)){g.drawImage(previewCache.get(key),0,0);return out}
   let pScene=new THREE.Scene();pScene.background=new THREE.Color('#182621');let model=new THREE.Group(),head=new THREE.Group(),recoil=new THREE.Group();model.add(head);head.add(recoil);pScene.add(model);mountCrafted(model,head,recoil,t);head.rotation.y=t.type==='arrow'?0:-.35;
   pScene.add(new THREE.HemisphereLight('#edf4ff','#57554b',2.3));let a=new THREE.DirectionalLight('#ffe4b4',3.1);a.position.set(-50,100,60);pScene.add(a);let b=new THREE.DirectionalLight('#c8e1ff',1);b.position.set(60,30,-40);pScene.add(b);
   const bounds=new THREE.Box3().setFromObject(model),center=bounds.getCenter(new THREE.Vector3()),size=bounds.getSize(new THREE.Vector3()),aspect=w/h;
   let span=Math.max(size.x,size.z,size.y)*1.53;
   const modularPreview=['arrow','cannon','flamejet','antiair','flame','shock'].includes(t.type)&&importedTower(t)?.cannon;
   if(modularPreview){const baseBounds=new THREE.Box3().setFromObject(importedTower(t).cannon.base),bs=baseBounds.getSize(new THREE.Vector3());span=Math.max(bs.x,bs.z,bs.y)*1.95;}
   const pCam=new THREE.OrthographicCamera(-span*aspect/2,span*aspect/2,span/2,-span/2,.1,600);pCam.position.copy(center).add(new THREE.Vector3(95,75,110));pCam.lookAt(center);
   if((t.type==='nature'||t.type==='water')&&!bounds.isEmpty()){
    // Fit the actual projected mesh vertices, not the empty corners of the 3D bounding box.
    pCam.updateMatrixWorld(true);model.updateMatrixWorld(true);
    const pt=new THREE.Vector3(),matrix=new THREE.Matrix4();let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
    model.traverse(mesh=>{const pos=mesh.geometry?.attributes.position;if(!mesh.isMesh||!pos)return;matrix.multiplyMatrices(pCam.matrixWorldInverse,mesh.matrixWorld);const idx=mesh.geometry.index;for(let j=0;j<(idx?idx.count:pos.count);j++){pt.fromBufferAttribute(pos,idx?idx.getX(j):j).applyMatrix4(matrix);if(!Number.isFinite(pt.x+pt.y))continue;minX=Math.min(minX,pt.x);maxX=Math.max(maxX,pt.x);minY=Math.min(minY,pt.y);maxY=Math.max(maxY,pt.y);}});
    if(Number.isFinite(minX+maxX+minY+maxY)){
     const fill=[.74,.80,.85][Math.min(2,(t.tier||1)-1)];
     span=Math.max((maxY-minY)/fill,(maxX-minX)/(aspect*fill),1);
     const cx=(minX+maxX)/2,cy=(minY+maxY)/2;
     pCam.left=cx-span*aspect/2;pCam.right=cx+span*aspect/2;pCam.top=cy+span/2;pCam.bottom=cy-span/2;pCam.updateProjectionMatrix();
    }
   }
   // Render to the existing canvas synchronously, then copy the preview before the next frame.
   let oldSize=renderer.getSize(new THREE.Vector2()),oldRatio=renderer.getPixelRatio();try{renderer.setPixelRatio(1);renderer.setSize(w*2,h*2,false);renderer.render(pScene,pCam);g.drawImage(target,0,0,w,h)}finally{renderer.setPixelRatio(oldRatio);renderer.setSize(oldSize.x,oldSize.y,false)}
   const pending=importedTower(t);if(pending&&!pending.model&&!pending.failed)pending.promise.then(()=>{if(pending.model){previewCache.delete(key);const updated=previewCrafted(t,w,h);g.clearRect(0,0,w,h);g.drawImage(updated,0,0)}});
   if(!pending||pending.model||pending.failed){let copy=document.createElement('canvas');copy.width=w;copy.height=h;copy.getContext('2d').drawImage(out,0,0);previewCache.set(key,copy);}return out;
  }

  // Fortress V6 proportions, in the authoritative map tile units. The
  // simulation root, weapon pivot, all upgrade models and saved positions stay intact.
  function fitBattleTower(body,t){body.updateWorldMatrix(true,true);const origin=body.getWorldPosition(new THREE.Vector3()),bounds=new THREE.Box3().setFromObject(body),size=bounds.getSize(new THREE.Vector3());if(bounds.isEmpty()||!Number.isFinite(size.x+size.y+size.z)||Math.max(size.x,size.z)<.001||size.y<.001)return;
   const wall=t.type==='wall',factor=S*(wall?47/48:.88)/Math.max(size.x,size.z),height=wall?(S*41.5/48)/size.y:factor*1.3,center=bounds.getCenter(new THREE.Vector3()).sub(origin);
   body.scale.set(factor,height,factor);body.position.set(-center.x*factor,-(bounds.min.y-origin.y)*height,-center.z*factor);body.updateWorldMatrix(true,true);return size.y*height;
  }
  // V6 wall-to-wall seams and wall-to-tower buttresses. Batch the stone
  // courses so even large Bastions/Convergence grids use three draw calls.
  // These never enter the picking group, collision grid or route calculations.
  const fortressLinkGroup=new THREE.Group(),fortressLinkPools=new Map(),fortressLinkKinds=new Set(['wall','arrow','cannon','flamejet','flame','ice','poison','shock','antiair','blade','shackle','water','nature','burning']);
  fortressLinkGroup.name='Fortress connected masonry';scene.add(fortressLinkGroup);
  const fortressLinkUnit=S/48,fortressLinkMat={stone:mat('#6a7069'),dark:mat('#414d4d'),trim:mat('#a5a28d')},fortressDummy=new THREE.Object3D();
  let fortressLinksDirty=true;
  function syncFortressLinks(){
   const batches={stone:[],dark:[],trim:[]},unit=fortressLinkUnit;
   const wallWidth=47*unit,wallEdge=wallWidth/2,coreEdge=17*(47/43)*unit;
   function part(kind,w,h,d,height,along,x,z,base,dx,dz){
    fortressDummy.position.set(x+dx*along,base+height*unit,z+dz*along);fortressDummy.rotation.set(0,Math.atan2(dx,dz),0);fortressDummy.scale.set(w*unit,h*unit,d);fortressDummy.updateMatrix();batches[kind].push(fortressDummy.matrix.clone());
   }
   for(const [i,o] of towerObjects){
    if(grid[i]?.type!=='wall'||o.popAt!==null)continue;
    const col=i%C,row=Math.floor(i/C),{x,y:base,z}=o.root.position;
    for(const n of [col>0?i-1:-1,col<C-1?i+1:-1,row>0?i-C:-1,row<R-1?i+C:-1]){
     const other=grid[n],neighbour=towerObjects.get(n);if(!other||!neighbour||!fortressLinkKinds.has(other.type)||neighbour.popAt!==null)continue;
     const isWall=other.type==='wall';if(isWall&&n<i)continue;
     // Don't bridge height changes, cliffs or special traversable terrain.
     if(Math.abs(neighbour.root.position.y-base)>unit*.5)continue;
     const dx=(neighbour.root.position.x-x)/S,dz=(neighbour.root.position.z-z)/S;
     if(Math.abs(Math.abs(dx)+Math.abs(dz)-1)>.001)continue;
     const end=isWall?S-wallEdge:S-21.5*unit,baseLen=end-wallEdge+unit;
     part('dark',isWall?43:30,2,baseLen,1,(wallEdge+end)/2,x,z,base,dx,dz);
     const coreEnd=isWall?S-coreEdge:32*unit,span=coreEnd-coreEdge+.4*unit,mid=(coreEnd+coreEdge)/2,width=isWall?30:20;
     for(let row=0;row<3;row++){
      part('stone',width-.5,5.5,span,6+row*6,mid,x,z,base,dx,dz);
      part('dark',width+.2,.65,span,9+row*6,mid,x,z,base,dx,dz);
     }
     part('trim',width+1,2,span,23,mid,x,z,base,dx,dz);
    }
   }
   for(const [kind,matrices] of Object.entries(batches)){
    let pool=fortressLinkPools.get(kind);
    if(!matrices.length){if(pool){pool.count=0;pool.visible=false}continue}
    if(!pool||pool.instanceMatrix.count<matrices.length){
     if(pool){pool.removeFromParent();pool.dispose()}
     pool=new THREE.InstancedMesh(unitBox,fortressLinkMat[kind],Math.max(16,2**Math.ceil(Math.log2(matrices.length))));pool.name='Fortress '+kind+' joins';pool.castShadow=pool.receiveShadow=true;pool.instanceMatrix.setUsage(THREE.DynamicDrawUsage);fortressLinkGroup.add(pool);fortressLinkPools.set(kind,pool);
    }
    pool.visible=true;pool.count=matrices.length;matrices.forEach((matrix,i)=>pool.setMatrixAt(i,matrix));pool.instanceMatrix.needsUpdate=true;pool.computeBoundingSphere();
   }
  }
  function createTower(t,i){const root=new THREE.Group(),body=new THREE.Group(),moving=new THREE.Group(),recoil=new THREE.Group(),idle=new THREE.Group();let [x,y]=center(i);root.position.set(x-WX,terrainHeight(x,y),y-WY);root.add(body);body.add(moving,idle);moving.add(recoil);towerGroup.add(root);root.userData.tile=i;
   if(defs[t.type].trap){let c=defs[t.type].color;box(root,0,0,0,39,39,3,'#6d756d');box(root,0,0,3,31,31,1,'#202e2b');for(let side of [-1,1])for(let j of [-1,1])box(root,side*13,j*13,4,5,5,1.5,c,.25);meshPart(root,cylinder,0,0,4,8,1.5,8,mat(c,.25,.45,true));}
   else if(importedNames[t.type]||premiumKinds.has(t.type)){mountCrafted(body,moving,recoil,t,i,idle)}
   else{let key=towerKey(t);if(!towerCache.has(key)){let faces=towerGeometry(t.type,t.tier||1,t.branch||0);towerCache.set(key,[buffers(faces.filter(f=>!f.moving)),buffers(faces.filter(f=>f.moving))])}let [base,head]=towerCache.get(key);addBuffers(body,base,i);addBuffers(moving,head,i)}
   let bolt=null;const imported=!!importedTower(t)?.model;if(imported&&!studioKinds.has(t.type)&&t.type==='arrow'&&!recoil.getObjectByName('ArrowPitchPivot')){const heavy=t.tier===3&&t.branch===1,L=heavy?12:7;bolt=new THREE.Group();const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,L,6),new THREE.MeshStandardMaterial({color:0x956b39}));shaft.rotation.z=-Math.PI/2;shaft.position.x=L/2;const tip=new THREE.Mesh(new THREE.ConeGeometry(heavy?.65:.42,2,6),new THREE.MeshStandardMaterial({color:0xb9c5ce,metalness:.7}));tip.rotation.z=-Math.PI/2;tip.position.x=L+1;bolt.add(shaft,tip);const b=new THREE.Box3().setFromObject(recoil);bolt.position.y=b.max.y-root.position.y-(b.max.y-b.min.y)*.35;moving.add(bolt);}let modelHeight=defs[t.type].trap?null:fitBattleTower(body,t);if(!defs[t.type].trap&&t.type!=='wall'){box(root,0,0,0,S*43/48,S*43/48,S*4/48,'#45434d');box(root,0,0,S*4/48,S*40/48,S*40/48,S*3/48,'#89818a');body.position.y+=S*7/48;if(Number.isFinite(modelHeight))modelHeight+=S*7/48;}root.updateMatrixWorld(true);
   const pivot=root.worldToLocal(moving.getWorldPosition(new THREE.Vector3()));
   const muzzles=[],gems=[],cores=[];
   root.traverse(n=>{
    if(n.name==='BattleMuzzle'){const pos=root.worldToLocal(n.getWorldPosition(new THREE.Vector3()));let a=n;while(a&&a!==root&&a!==moving)a=a.parent;muzzles.push({x:pos.x,y:pos.y,z:pos.z,rotating:a===moving})}
    if(n.name==='StudioFloatingGem')gems.push({node:n,scale:n.scale.clone()});
    if(n.name==='BattleEnergyCore')cores.push({node:n,scale:n.scale.clone()});
   });
   const barrel=root.getObjectByName('BattleCannonBarrel');
   return {root,body,pivot,modelHeight,restPosition:body.position.clone(),restScale:body.scale.clone(),popAt:null,popKind:'build',popDuration:900,moving,recoil,idle,bolt,key:towerKey(t),imported,muzzles,gems,cores,barrel,barrelRest:barrel?.position.clone(),loaded:root.getObjectByName('BattleLoadedBolts'),rotor:root.getObjectByName('ReferenceRotor'),tidal:root.getObjectByName('ReferenceCannon'),lightning:root.getObjectByName('LightningAssembly'),upper:root.getObjectByName('Weapon_Head'),pitch:recoil.getObjectByName('ArrowPitchPivot'),spin:0,visualTime:0};
  }
  // Resolve the original model's normalized sockets in the shot's heading, not its current head angle.
  // Never mutate the shot or ask the simulation for a new target.
  function shotMuzzles(s){
    if(s.chain||!Number.isFinite(s.x)||!Number.isFinite(s.y))return null;
    const i=Math.floor(s.y/S)*C+Math.floor(s.x/S),o=towerObjects.get(i);
    if(!o?.muzzles.length||o.key!==towerKey({type:s.type,tier:s.tier,branch:s.branch}))return null;
    const angle=s.angle||0,c=Math.cos(angle),sn=Math.sin(angle);
    return o.muzzles.map(m=>{const x=m.x-o.pivot.x,z=m.z-o.pivot.z;return [s.x+(m.rotating?o.pivot.x+x*c-z*sn:m.x),s.y+(m.rotating?o.pivot.z+x*sn+z*c:m.z),m.y]});
  }
  // Wrap each part at its own floor; never scale the simulation root or alter weapon sockets.
  function prepareTowerAssembly(o,notice){
   const foundation=o.root.getObjectByName('Tower_Foundation'),body=o.root.getObjectByName('Tower_Base'),weapon=o.root.getObjectByName('Weapon_Head');
   const parts=[];
   if(typeof stagedConstructionPose!=='function'||!foundation||!body||!weapon)return null;
   o.root.updateWorldMatrix(true,true);
   const origin=o.root.getWorldPosition(new THREE.Vector3());
   const wrap=(node,stage)=>{
    const parent=node.parent,bounds=new THREE.Box3().setFromObject(node),pivot=parent.worldToLocal(new THREE.Vector3(origin.x,bounds.min.y,origin.z));
    const unitY=S/Math.max(.001,parent.getWorldScale(new THREE.Vector3()).y),position=node.position.clone(),wrapper=new THREE.Group();
    wrapper.position.copy(pivot);parent.add(wrapper);wrapper.add(node);node.position.sub(pivot);
    parts.push({node,parent,wrapper,pivot,position,unitY,stage});
    if(stage==='weapon'&&notice)notice.headHeight=bounds.getCenter(new THREE.Vector3()).y-origin.y;
   };
   wrap(foundation,'foundation');wrap(body,'body');wrap(weapon,'weapon');
   const chains=o.root.getObjectByName('BindingChains');if(chains)wrap(chains,'body');
   return parts;
  }
  function applyTowerAssembly(parts,q,kind){
   for(const {wrapper,pivot,unitY,stage} of parts){
    const pose=stagedConstructionPose(q,stage,kind);
    wrapper.visible=pose.visible;wrapper.scale.set(pose.x,pose.y,pose.x);wrapper.position.copy(pivot);wrapper.position.y+=pose.lift*unitY;
   }
  }
  function releaseTowerAssembly(parts){
   for(const {node,parent,wrapper,position} of parts){parent.add(node);node.position.copy(position);wrapper.removeFromParent()}
  }
  let didSyncBattleTowers=false,lastTowerBoard=null;
  const reduceTowerMotion=matchMedia('(prefers-reduced-motion: reduce)');
  function syncTowers(){
    const ms=performance.now(),now=ms*.001,priorKeys=new Map(),sameBoard=lastTowerBoard===grid;if(!sameBoard)fortressLinksDirty=true;
    for(const [i,o] of towerObjects){if(!grid[i]||o.key!==towerKey(grid[i])||(!studioKinds.has(grid[i].type)&&!o.imported&&!!importedTower(grid[i])?.model)){priorKeys.set(i,o.key);towerGroup.remove(o.root);towerObjects.delete(i);fortressLinksDirty=true}}
    grid.forEach((t,i)=>{
      if(!t)return;if(!towerObjects.has(i)){fortressLinksDirty=true;const built=createTower(t,i),n=constructionVisualFor(t,i,ms);if(!reduceTowerMotion.matches&&!vsViewingOpponent()){if(n){built.popAt=n.born;built.popKind=n.kind;built.popDuration=n.duration}else if(didSyncBattleTowers&&sameBoard&&!active&&priorKeys.get(i)!==built.key){built.popAt=ms;built.popKind=priorKeys.has(i)?'upgrade':'build';built.popDuration=constructionDuration(built.popKind,t.type)}}if(built.popAt!==null&&!defs[t.type].trap&&t.type!=='wall')built.assembly=prepareTowerAssembly(built,n);towerObjects.set(i,built)}
      const o=towerObjects.get(i),v=t.tier===3?2+(t.branch?1:0):(t.tier||1)-1,r=Math.max(0,Math.min(1,t.recoil||0)),phase=i*.73;
      const dt=o.visualTime?Math.min(.1,Math.max(0,now-o.visualTime)):0;o.visualTime=now;
      if(o.popAt!==null){const trap=!!defs[t.type].trap,p=Math.max(0,Math.min(1,(ms-o.popAt)/o.popDuration)),q=reduceTowerMotion.matches||(active&&r>0&&t.type!=='wall'&&!trap)?1:p,pose=battleConstructionPose(q,o.popKind,t.type);
        if(o.assembly){
         applyTowerAssembly(o.assembly,q,o.popKind);
         const finish=typeof towerAssemblyFinishPose==='function'?towerAssemblyFinishPose(q):{x:1,y:1,lift:0};
         o.body.scale.set(o.restScale.x*finish.x,o.restScale.y*finish.y,o.restScale.z*finish.x);
         o.body.position.set(o.restPosition.x*finish.x,o.restPosition.y*finish.y+S*finish.lift,o.restPosition.z*finish.x);
        }
        else if(trap)o.root.scale.set(pose.x,pose.y,pose.x);else{o.body.scale.set(o.restScale.x*pose.x,o.restScale.y*pose.y,o.restScale.z*pose.x);o.body.position.set(o.restPosition.x*pose.x,o.restPosition.y*pose.y+S*pose.lift,o.restPosition.z*pose.x)}
        if(q>=1){if(o.assembly){releaseTowerAssembly(o.assembly);o.assembly=null}o.popAt=null;fortressLinksDirty=true;o.root.scale.set(1,1,1);o.body.scale.copy(o.restScale);o.body.position.copy(o.restPosition)}
      }
      const anim=t.type==='market'||supportBuildings[t.type]?{recoil:0,idleSpeed:t.type==='clock'?.9:.5}:towerAnimation(t.type,t.tier||1,t.branch||0);
      const target=-(t.angle||0);
      // Fire on the exact aim direction; never lag the weapon behind a newly launched projectile.
      o.moving.rotation.y=target;o.recoil.position.set(-r*anim.recoil,0,0);o.recoil.rotation.z=0;
      if(o.rotor)o.rotor.rotation.y=now*[2.5,4,6,3][v];
      if(o.tidal)o.tidal.rotation.y=target;
      if(o.lightning){o.lightning.rotation.y=now*.45+i*.3;o.lightning.scale.setScalar(1+.025*r)}
      if(t.type==='cannon'){
        if(o.barrel&&o.barrelRest){
          // Recoil along the actual angled barrel, leaving the stone cradle fixed.
          const kick=[.21,.28,.34,.38][v]*(r*r*.65+r*.35),tilt=o.barrel.rotation.x;
          o.recoil.position.x=0;o.barrel.position.copy(o.barrelRest);
          o.barrel.position.y-=Math.sin(tilt)*kick;o.barrel.position.z+=Math.cos(tilt)*kick;
        }else if(o.imported){o.recoil.position.x=-r*[2.6,3.5,4.8,1.7][v];o.recoil.position.y=-r*(v===3?1.5:0)}
      }
      if(t.type==='arrow'){
        o.recoil.position.x=-r*[.70,.85,.58,1.45][v];
        if(o.loaded)o.loaded.visible=r<.48;
        if(o.bolt)o.bolt.visible=r<.48;
        if(o.pitch)o.pitch.rotation.z=(v<3?-1:1)*Math.sin(r*Math.PI)*[.018,.025,.012,.04][v];
      }
      if(t.type==='flamejet')o.recoil.position.x=-r*.82;
      if(t.type==='poison')o.recoil.position.x=(v===1||v===2)?-r*1.1:0;
      if(t.type==='blade'&&o.upper){
        const idleSpin=[2.2,2.85,3.4,2.65][v];
        o.spin=(o.spin+dt*(idleSpin+5.0*r))%(Math.PI*2);o.moving.rotation.y=phase+o.spin;o.recoil.position.x=0;
      }else if(t.type==='shock'&&o.upper){o.moving.rotation.y=now*.75+phase;o.recoil.position.x=0}
      else if(o.imported&&t.type==='shackle'){o.moving.rotation.y=now*.9+i*.73;o.recoil.position.x=0;o.recoil.position.y=Math.sin(now*2+i)*.65+r*.7}
      for(const {node,scale} of o.gems){node.rotation.y=now*.6;node.position.y=node.userData.studioFloatY+.055*Math.sin(now*2+phase)+.030*r;node.scale.copy(scale).multiplyScalar(1+.14*r)}
      for(const {node,scale} of o.cores){node.scale.copy(scale).multiplyScalar(1+.19*r)}
      if(arcaneKinds.has(t.type)){o.idle.rotation.y=now*anim.idleSpeed+phase;o.idle.position.y=['clock','blade','burning'].includes(t.type)?0:Math.sin(now*2+phase)*.65}
    });if(fortressLinksDirty){syncFortressLinks();fortressLinksDirty=false}didSyncBattleTowers=true;lastTowerBoard=grid;
  }
const createEnemyRig=createEnemyFactory(THREE,enemyGroup);
  // Preload first-wave assets without blocking multiplayer simulation.
  for(const k of ['skeleton-base','hound-base'])if(enemyStats[k])createEnemyRig.preload(k);
  // Gallery shares the exact battlefield mesh cache, but has a separate scene and clock.
  let enemyStudio=null;
  function createEnemyStudio(canvas){
    if(enemyStudio&&enemyStudio.canvas===canvas)return enemyStudio;
    const view=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'low-power'});
    view.setPixelRatio(1);view.setSize(canvas.width,canvas.height,false);
    view.outputColorSpace=THREE.SRGBColorSpace;view.toneMapping=THREE.ACESFilmicToneMapping;view.toneMappingExposure=1.18;
    const stage=new THREE.Scene();stage.background=new THREE.Color('#14241d');
    stage.add(new THREE.HemisphereLight('#f4f5ff','#53604d',2.4));
    for(const [color,intensity,x,y,z] of [['#ffebc9',3.0,65,90,65],['#b9d5ff',1.7,-50,55,-45]]){let l=new THREE.DirectionalLight(color,intensity);l.position.set(x,y,z);stage.add(l)}
    const floor=new THREE.Mesh(new THREE.CylinderGeometry(24,25,1.7,48),new THREE.MeshStandardMaterial({color:'#48594b',roughness:.94}));floor.position.y=-1.1;stage.add(floor);
    const trim=new THREE.Mesh(new THREE.TorusGeometry(22.8,.19,6,60),new THREE.MeshStandardMaterial({color:'#a98e5a',metalness:.4,roughness:.5}));trim.rotation.x=-Math.PI/2;trim.position.y=-.16;stage.add(trim);
    const cam=new THREE.OrthographicCamera(-40,40,30,-30,.1,400);
    let rig=null,kind=null,height=34,span=60;
    function select(k){
      if(k===kind&&rig)return;
      if(rig)stage.remove(rig.root);
      kind=k;rig=createEnemyRig({kind:k,heading:0});stage.add(rig.root);
      const e={kind:k,x:WX,y:WY,heading:0,progress:.12};animateEnemy(e,rig,0);
      stage.updateMatrixWorld(true);const size=new THREE.Box3().setFromObject(rig.root).getSize(new THREE.Vector3());
      height=Math.max(16,size.y);span=Math.max(height*1.40,size.x*1.45,size.z*1.45,40);
    }
    function render(k,mode,t,yaw,zoom){
      select(k);const sec=Math.max(0,t),e={kind:k,x:WX,y:WY,heading:0,progress:.12};
      if(mode==='move')e.progress=.12+sec*enemySpeed(k,1);
      if(mode==='hit'){const age=sec%1.25;e.hitAt=sec-age;e.hitPower=.9;}
      if(mode==='death'){const age=sec%2.1;if(age>=.35)e.deadAt=sec-(age-.35)}
      rig.heading=0;animateEnemy(e,rig,sec);
      if(rig.authored && rig.previewAuthored!==rig.authored){
        rig.previewAuthored=rig.authored;
        stage.updateMatrixWorld(true);
        const size=new THREE.Box3().setFromObject(rig.authored.group).getSize(new THREE.Vector3());
        height=Math.max(16,size.y);span=Math.max(height*1.40,size.x*1.45,size.z*1.45,40);
      }
      const aspect=canvas.width/canvas.height,half=span/(2*zoom),cy=height*.45;
      cam.left=-half*aspect;cam.right=half*aspect;cam.top=half;cam.bottom=-half;cam.updateProjectionMatrix();cam.position.set(Math.cos(yaw)*95,cy+43,Math.sin(yaw)*95);cam.lookAt(0,cy,0);
      view.render(stage,cam);
    }
    enemyStudio={canvas,render};return enemyStudio;
  }
  function syncEnemies(){
    let all=enemies.concat(fallen.filter(e=>!deathStyle(e)||fxTime-e.deadAt<.18)),current=new Set(all);
    for(let [e,o] of enemyObjects)if(!current.has(e)){enemyGroup.remove(o.root);enemyObjects.delete(e)}
    for(let e of all){let o=enemyObjects.get(e);if(!o){o=createEnemyRig(e);enemyObjects.set(e,o)}animateEnemy(e,o);
      if(typeof enemyVisualMultiplier==='function'){
       const scale=enemyVisualMultiplier(e)*1.5,squash=reduceTowerMotion.matches||typeof enemyVisualSquash!=='function'?0:enemyVisualSquash(e);
       const wide=scale*(1.035+squash*.55);
       o.root.scale.x*=wide;o.root.scale.z*=wide;o.root.scale.y*=scale*(1-squash);
      }}
  }
  function updateCamera(){let k=SX*cam.zoom,cp=Math.cos(cam.pitch),dist=sceneProfile.distance;camera.position.set(Math.sin(cam.yaw)*cp*dist,Math.sin(cam.pitch)*dist,Math.cos(cam.yaw)*cp*dist);camera.lookAt(0,0,0);camera.left=(-IW/2-cam.x)/k;camera.right=(IW/2-cam.x)/k;camera.top=(IH/2+cam.y+(CY-IH/2)*cam.zoom)/k;camera.bottom=(-IH/2+cam.y+(CY-IH/2)*cam.zoom)/k;camera.updateProjectionMatrix();camera.updateMatrixWorld()}
  const ray=new THREE.Raycaster();
  const fortressPickTiles=[];
  if(mapLayouts[mapId].nativeLayout){
   const g=new THREE.PlaneGeometry(S,S);g.rotateX(-Math.PI/2);const m=new THREE.MeshBasicMaterial({visible:false,side:THREE.DoubleSide});
   for(let i=0;i<C*R;i++){const [x,y]=center(i),o=new THREE.Mesh(g,m);o.position.set(x-WX,terrainHeight(x,y)+.3,y-WY);o.userData.tile=i;scene.add(o);o.updateMatrixWorld(true);fortressPickTiles.push(o);}
  }
  function pickTile(sx,sy){updateCamera();ray.setFromCamera(new THREE.Vector2(sx/IW*2-1,1-sy/IH*2),camera);const hit=ray.intersectObjects(fortressPickTiles,false)[0];return hit?hit.object.userData.tile:null;}
  function pick(sx,sy){updateCamera();ray.setFromCamera(new THREE.Vector2(sx/IW*2-1,1-sy/IH*2),camera);const hits=ray.intersectObjects(towerGroup.children,true);for(let hit of hits){let node=hit.object;while(node&&node!==towerGroup){if(Number.isInteger(node.userData.tile))return node.userData.tile;node=node.parent}}return null}

  function pickEnemy(sx,sy,list){
    updateCamera();ray.setFromCamera(new THREE.Vector2(sx/IW*2-1,1-sy/IH*2),camera);
    const active=new Set(list),byRoot=new Map();for(const [e,o] of enemyObjects)if(active.has(e)&&e.hp>0)byRoot.set(o.root,e);
    const hits=ray.intersectObjects([...byRoot.keys()],true);
    for(const hit of hits){let node=hit.object;while(node&&node!==enemyGroup){if(byRoot.has(node))return byRoot.get(node);node=node.parent}}
    return null;
  }
  const effectsGroup=new THREE.Group();scene.add(effectsGroup);
  const glowMat=new THREE.MeshBasicMaterial({color:0xffffff}),solidFxMat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.65,metalness:.2});
  const smokeMat=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.24,depthWrite:false});
  const ringMat=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.64,depthWrite:false,side:THREE.DoubleSide});
  const ringGeo=new THREE.TorusGeometry(1,.018,4,48);ringGeo.rotateX(-Math.PI/2);
  const fxAssets={
    glow:[new THREE.IcosahedronGeometry(1,0),glowMat,1600],
    smoke:[new THREE.IcosahedronGeometry(1,1),smokeMat,1000],
    solid:[new THREE.IcosahedronGeometry(1,1),solidFxMat,220],
    shaft:[new THREE.CylinderGeometry(1,1,1,6),solidFxMat,360],
    shard:[new THREE.ConeGeometry(1,1,6),glowMat,450],
    fletch:[new THREE.BoxGeometry(1,1,1),solidFxMat,360],
    electric:[new THREE.CylinderGeometry(1,1,1,5),glowMat,1200],
    glowRod:[new THREE.CylinderGeometry(1,1,1,5),glowMat,250],
    ring:[ringGeo,ringMat,250],chain:[new THREE.TorusGeometry(1,.19,5,10),glowMat,1200]
  };
  const fxPools={};for(let [key,[geo,material,max]] of Object.entries(fxAssets)){
    let m=new THREE.InstancedMesh(geo,material,max);m.count=0;m.frustumCulled=false;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.renderOrder=key==='smoke'?3:key==='ring'?2:1;effectsGroup.add(m);fxPools[key]={mesh:m,max,n:0};
  }
  const fxDummy=new THREE.Object3D(),fxColor=new THREE.Color(),fxDirection=new THREE.Vector3(),fxUp=new THREE.Vector3(0,1,0);
  function syncEffects(){
    for(let pool of Object.values(fxPools))pool.n=0;
    battleEffects((kind,x,y,z,sx,sy,sz,c,dx,dy,dz)=>{
      const pool=fxPools[kind];if(!pool||pool.n>=Math.max(8,Math.floor(pool.max*graphicsSettings().particles)))return;if(kind==='smoke'&&graphicsChoice==='low')return;
      fxDummy.position.set(x-WX,z+terrainHeight(x,y),y-WY);
      fxDummy.scale.set(Math.max(.02,sx),Math.max(.02,sy),Math.max(.02,sz));
      fxDirection.set(dx,dz,dy);if(fxDirection.lengthSq()<1e-8)fxDirection.set(0,1,0);
      fxDummy.quaternion.setFromUnitVectors(fxUp,fxDirection.normalize());fxDummy.updateMatrix();
      pool.mesh.setMatrixAt(pool.n,fxDummy.matrix);pool.mesh.setColorAt(pool.n,fxColor.set(c));pool.n++;
    },shots,fxTime,grid,shotMuzzles);
    for(let pool of Object.values(fxPools)){const prior=pool.mesh.count;pool.mesh.count=pool.n;if(!prior&&!pool.n)continue;pool.mesh.instanceMatrix.needsUpdate=true;if(pool.mesh.instanceColor)pool.mesh.instanceColor.needsUpdate=true}
  }

  function applyGraphics(){const g=graphicsSettings();renderer.setPixelRatio(graphicsPixelRatio());renderer.setSize(IW,IH,false);renderer.shadowMap.enabled=!!g.shadow;sun.castShadow=!!g.shadow;const size=g.shadow||512;if(sun.shadow.mapSize.x!==size){sun.shadow.map?.dispose();sun.shadow.map=null;sun.shadow.mapSize.set(size,size)}scene.traverse(o=>{if(o.isInstancedMesh&&o.userData.forestCount){const factor=o.userData.forestDetail==='far'?g.scenery:o.userData.forestDetail==='ground'?g.scenery:1;o.count=Math.max(0,Math.floor(o.userData.forestCount*factor))}})}
  function render(){elementalClock.value=performance.now()*.001;craftedMaterials.bannerFabric.userData.waveTime.value=performance.now()*.001;terrain();syncTowers();syncEnemies();syncEffects();updateCamera();if(realmBattleSky){try{realmBattleSky.render(renderer,scene,camera,IW,IH,performance.now(),graphicsSettings().scenery);return}catch(error){console.warn('Decorative battle sky disabled',error);realmBattleSky=null}}renderer.render(scene,camera)}
  web3D={render,pick,pickTile:fortressPickTiles.length?pickTile:null,pickEnemy,renderer,scene,camera,THREE,towerHeight(i){return towerObjects.get(i)?.modelHeight},preview:previewCrafted,createEnemyStudio,applyGraphics,resizeViewport(){const ratio=graphicsPixelRatio();if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio);renderer.setSize(IW,IH,false);updateCamera()}};for(const type of ['flamejet','flame','shock'])for(const [tier,branch] of [[1,0],[2,0],[3,0],[3,1]])importedTower({type,tier,branch});applyGraphics();$('galleryGrid').textContent='';webGLFailed=false;syncBattleView();target.hidden=view!=='iso';status.textContent='WebGL 3D · The Fallen · Articulated enemies and combat effects';
  target.addEventListener('webglcontextlost',event=>{event.preventDefault();web3D=null;webGLFailed=true;syncBattleView();target.hidden=true;status.textContent='3D context lost — using the original renderer. Reload to retry.'});
 }catch(err){console.warn('3D unavailable; using the original renderer',err);web3D=null;webGLFailed=true;syncBattleView();target.hidden=true;status.textContent='3D unavailable — classic renderer active. Check internet and WebGL support.'}
}






