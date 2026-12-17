function createTerrain(THREE,renderer,staticGroup,unitBox,cylinder,mat,meshPart,box,tileWidth,tileDepth){
  // Trial-map flat coloured tiles: no legacy noise texture or paved route mesh.
 const tileMat=new THREE.MeshStandardMaterial({roughness:1});
 if(abyssActive()){
  tileMat.onBeforeCompile=shader=>{shader.uniforms.abyssTint={value:new THREE.Color(abyssArtTheme().glow)};shader.vertexShader='varying vec3 abyssTilePos;\n'+shader.vertexShader;shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nabyssTilePos=position;');shader.fragmentShader='varying vec3 abyssTilePos;uniform vec3 abyssTint;\n'+shader.fragmentShader;shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 p=abyssTilePos.xz/${S.toFixed(4)};
   float seam=smoothstep(.40,.49,max(abs(p.x),abs(p.y)));
   float crack=abs(p.y-.16*sin(p.x*11.)-.07*sin(p.x*27.));
   float vein=(1.-smoothstep(.007,.022,crack))*smoothstep(-.32,-.10,p.x)*(1.-smoothstep(.12,.38,p.x));
   diffuseColor.rgb*=1.-seam*.16-vein*.19;
   diffuseColor.rgb+=abyssTint*vein*.025;
  `);};tileMat.customProgramCacheKey=()=> 'abyss-slate-v2';
 }
 const tiles=new THREE.InstancedMesh(new THREE.BoxGeometry(S-.10,2,S-.10),tileMat,C*R);tiles.receiveShadow=true;staticGroup.add(tiles);
 const matrix=new THREE.Matrix4(),color=new THREE.Color();
 for(let i=0;i<C*R;i++){const [x,y]=center(i);matrix.makeTranslation(x-WX,mapId==='bastions'&&mapLayouts[mapId].canyon.has(i)?-260:mapId==='crossing'&&(mapLayouts[mapId].water?.has(i)||mapLayouts[mapId].bridges?.has(i))?-25:terrainHeight(x,y)-1,y-WY);tiles.setMatrixAt(i,matrix);tiles.setColorAt(i,color.set('#55763b'))}tiles.instanceMatrix.needsUpdate=true;
 const grassPalette=mapId==='bastions'?['#c3a16b']:abyssActive()?['#62566f']:['#55763b'];
  let scenerySeed=173;const rand=()=>{scenerySeed=(Math.imul(scenerySeed,1664525)+1013904223)>>>0;return scenerySeed/4294967296};
  const portalVisuals=[],caveEffects=[],canyonFoam=[];const waterClock={value:0};let lastRoutes=null;
  let updateOuterRealm=()=>{};
  function terrain(){updateOuterRealm();waterClock.value=performance.now()*.001;syncConvergencePortals();syncCaveEffects();if(mapId==='bastions'){const time=performance.now()*.001;for(const f of canyonFoam){const y=((f.start+time*f.speed)%(2*worldHalf)+2*worldHalf)%(2*worldHalf)-worldHalf;f.mesh.position.z=y;f.mesh.position.x=canyonRiverX(y)+f.offset}}if(lastRoutes===routes)return;lastRoutes=routes;for(let i=0;i<C*R;i++){
    let [x,y]=center(i),patch=Math.sin(x*.014)*Math.cos(y*.013)+Math.sin((x+y)*.008)*.55;
    color.set(grassPalette[0]);if(abyssActive())color.lerp(new THREE.Color(abyssArtTheme().stone),.42).multiplyScalar(1+patch*.025);color.multiplyScalar(.92+((Math.imul((i+1)^((i+1)>>>7),1597334677)>>>0)%1000)/1000*.13);if(runeAt(i))color.lerp(new THREE.Color(runeAt(i).color),.35);if(mapLayouts[mapId].water?.has(i))color.set('#315b77');else if(mapLayouts[mapId].bridges?.has(i))color.set('#b8a17e');if(mapId==='convergence')color.set(convergenceTileColor(i));if(mapId==='bastions'&&mapLayouts[mapId].outcrops.has(i))color.set('#a98256');tiles.setColorAt(i,color);
    // No permanent painted maze route; routes remain available to the simulation.
  }tiles.instanceColor.needsUpdate=true}

  // Original scenery, entirely outside the construction grid except for the four reserved endpoints.
  const scenery=new THREE.Group();staticGroup.add(scenery);
  const rockGeo=new THREE.IcosahedronGeometry(1,1), pineGeo=new THREE.ConeGeometry(1,1,9), coneGeo=new THREE.ConeGeometry(1,1,12), sphereGeo=new THREE.IcosahedronGeometry(1,1);
  // Continuous terrain instead of a floating rectangular board.
  const halfField=tileWidth/2,worldHalf=mapId==='bastions'?Math.max(tileWidth/2+29*S,65*S/2+180):halfField+Math.max(8*S,halfField*.24),riverLevel=-3.5;
  const smooth=(a,b,v)=>{let t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)};
  // One shared landscape function for the river channel, trees, grass and both cave slopes.
  function riverY(x){return -worldHalf+S*1.65+S*.32*Math.sin(x/S*.34)+S*.14*Math.sin(x/S*.75)}
  function riverWidth(x){return S*.72+S*.10*Math.sin(x/S*.49+1.3)}
  function crossingRiverX(y){const d=Math.max(0,Math.abs(y)-halfField);return smooth(0,300,d)*(110*Math.sin(d*.0035)*Math.sign(y)+65*Math.sin(d*.007))}
  function crossingRiverWidth(y){return S*1.5+smooth(0,250,Math.max(0,Math.abs(y)-halfField))*(12*Math.sin(y*.006)-12)}
  function canyonRiverX(y){return 22*Math.sin(y*.003)+12*Math.sin(y*.009)}
  function canyonHalfWidth(y){const row=Math.max(0,Math.min(C-1,Math.round(y/S+Math.floor(C/2))));return (5+Math.round(1.1*Math.sin(row*.23)+.55*Math.cos(row*.41))+.5)*S}
  function riverDistance(x,y){return mapId==='bastions'?Math.abs(x-canyonRiverX(y)):mapId==='crossing'?Math.abs(x-crossingRiverX(y)):Math.abs(y-riverY(x))}
  function localRiverWidth(x,y){return mapId==='bastions'?canyonHalfWidth(y)+50:mapId==='crossing'?crossingRiverWidth(y):riverWidth(x)}
  function riverClear(x,y,pad=0){return riverDistance(x,y)>localRiverWidth(x,y)+pad}
  function baseLand(x,y){
    return -2.2;
  }
  // Scenery follows the actual lane endpoints, including randomized north/west keeps.
  const layout=mapLayouts[mapId],caveSides=mapId==='convergence'?[]:(layout.caves||lanes).map(l=>l.direction),keepSides=layout.edgeKeep||mapId==='triad'?[layout.baseDirection]:layout.central?[]:lanes.map(l=>optionDirections[(optionDirections.indexOf(l.direction)+2)%4]);
  function sideLocal(x,y,side,offset=0){const origin=halfField-S/2+offset;switch(side){case 'N':return [-x,-y-origin];case 'E':return [-y,x-origin];case 'S':return [x,y-origin];case 'W':return [y,-x-origin]}}
  function caveLocal(x,y,k){const lane=(layout.caves||lanes)[k];if(!lane)return sideLocal(x,y,caveSides[k],60);const [px,py]=center(lane.entry),a=lane.rotation??0,dx=x-(px-WX+Math.sin(a)*60),dy=y-(py-WY+Math.cos(a)*60);return [dx*Math.cos(a)-dy*Math.sin(a),dx*Math.sin(a)+dy*Math.cos(a)]}
  function clearOfEndpoints(x,y,pad=0){
    for(let k=0;k<caveSides.length;k++){const [u,v]=caveLocal(x,y,k);if(Math.abs(u)<110+pad&&v>-70-pad&&v<200+pad)return false}
    for(const side of keepSides){const [u,v]=sideLocal(x,y,side);if(Math.abs(u)<95+pad&&v>-35-pad&&v<270+pad)return false}
    return true;
  }
  function caveSlope(x,y,k){
    let [u,v]=caveLocal(x,y,k);
    // The rock facade and entrance remain exposed. The grass behind and beside it is real terrain.
    let flank=Math.exp(-Math.pow(u/145,2)*1.6-Math.pow((v-105)/155,2)*1.6);
    let rise=smooth(5,70,v)*(1-smooth(200,320,v));
    let h=(k?76:84)*flank*rise;
    // Keep terrain out of the hollow tunnel itself; the rock roof spans this notch.
    h*=1-(1-smooth(30,66,Math.abs(u)))*(1-smooth(62,100,v));
    return h<.02?0:h;
  }
  // Dune Frontier: broad, low asymmetric desert hills, only on the outer apron.
  // Large-scale sculpted dune ridges, continuous with the outer terrain mesh.
  function duneFrontierRelief(x,y){
    if(sharedWorld&&!legacyWorld)return sharedWorld.duneRelief(x,y,{halfField,worldHalf,unit:S,canyonHalfWidth,clearOfEndpoints,smooth});
    const edge=Math.max(Math.abs(x),Math.abs(y))-halfField,band=worldHalf-halfField;
    if(edge<=S||Math.abs(x)<canyonHalfWidth(y)+2*S||!clearOfEndpoints(x,y,1.5*S))return 0;
    // Keep the entire city foundation and its approaches level.
    if(y>halfField-2*S&&Math.abs(x)<65*S/2+3*S)return 0;
    const sites=[];
    for(const sign of [-1,1]){
      for(const t of [-.86,-.39,.12,.59,.93])sites.push([sign*(halfField+band*.70),t*halfField,band*.40,halfField*.25,band*(.22+.045*Math.cos(t*8+sign))]);
      for(const t of [.30,.72,1.02])sites.push([sign*t*halfField,-halfField-band*.64,halfField*.22,band*.43,band*(.23+.04*Math.sin(t*9+sign))]);
      sites.push([sign*(halfField+band*.46),halfField+band*.50,band*.37,band*.42,band*.26]);
    }
    let h=0;for(const [cx,cz,w,l,v] of sites){const q=((x-cx)/w)**2+((y-cz)/l)**2;h=Math.max(h,v*Math.exp(-1.65*q))}
    const ripple=1+.07*Math.sin(x/S*.29+y/S*.13)+.035*Math.cos(y/S*.47-x/S*.18);
    return h*ripple*smooth(S,4*S,edge)*smooth(canyonHalfWidth(y)+2*S,canyonHalfWidth(y)+5*S,Math.abs(x));
  }
  function landHeight(x,y){
    if(mapId==='bastions'){const d=Math.abs(x),w=canyonHalfWidth(y),edge=Math.max(Math.abs(x),Math.abs(y))-halfField;const high=-3+duneFrontierRelief(x,y);return -220+(high+220)*smooth(115,w-6,d)}
    if(mapId==='convergence'){const edge=Math.max(Math.abs(x),Math.abs(y))-halfField;return -3+smooth(60,420,edge)*(12+18*Math.sin(x*.004)*Math.cos(y*.005))}
    if(!['bastions','crossing','convergence'].includes(mapId))return sharedFrontier?sharedFrontier.height(x,y):-2.2+(integratedRidge?integratedRidge(x,y):0);
    let base=baseLand(x,y),h=base;
    for(let k=0;k<caveSides.length;k++){let [u,v]=caveLocal(x,y,k);if(v>-45&&v<78){let cut=(1-smooth(28,55,Math.abs(u)))*(1-smooth(54,78,v));h=h*(1-cut)-1.5*cut}}
    if(mapId==='crossing'){const d=riverDistance(x,y),w=localRiverWidth(x,y);if(d<w+28){const bank=smooth(w-12,w+26,d);return -26*(1-bank)+Math.max(h,-2.2)*bank}return Math.max(Math.abs(x),Math.abs(y))<halfField+25?-2.2:h}
    if(abyssActive())return Math.max(Math.abs(x),Math.abs(y))<halfField+25?-2.2:h;
    let d=riverDistance(x,y),w=riverWidth(x);
    // River is recessed into the terrain, with a continuous low bed and smooth banks.
    let bank=smooth(w-5,w+28,d);
    let dry=Math.max(h,riverLevel+4.5);
    if(d<w+28)h=(riverLevel-5.5)*(1-bank)+dry*bank;
    if(Math.max(Math.abs(x),Math.abs(y))<halfField+25)h=-2.2;
    return h;
  }
  // Standard maps now use the trial island mesh directly. Tactical maps retain their heightfields.
  // Deterministic fractured coastline: only the outer apron moves, never gameplay cells.
  function jaggedRim(x,z){
    const d=Math.max(Math.abs(x),Math.abs(z)),fade=Math.pow(Math.max(0,Math.min(1,(d-halfField)/(worldHalf-halfField))),3);
    const amp=Math.min(S*1.45,(worldHalf-halfField)*.18);
    const wave=(t,phase)=>amp*(.55*Math.sin(t/S*.54+phase)+.29*Math.sin(t/S*1.21+phase*2)+.16*Math.sin(t/S*2.13-phase));
    return [x+Math.sign(x)*wave(z,x<0?1.7:.3)*fade*Math.pow(Math.abs(x)/worldHalf,12),z+Math.sign(z)*wave(x,z<0?2.8:4.1)*fade*Math.pow(Math.abs(z)/worldHalf,12)];
  }
  function desertRim(x,z){const fade=Math.max(0,Math.min(1,(Math.max(Math.abs(x),Math.abs(z))-halfField)/(worldHalf-halfField)));const wave=t=>S*(.48*Math.sin(t/S*.19)+.23*Math.sin(t/S*.47));return [x+Math.sign(x)*wave(z)*fade*Math.pow(Math.abs(x)/worldHalf,8),z+Math.sign(z)*wave(x)*fade*Math.pow(Math.abs(z)/worldHalf,8)];}
  const edgeTransform=(x,z)=>abyssActive()?(mapId==='bastions'?desertRim(x,z):[x,z]):jaggedRim(x,z);
  const standardIsland=!['bastions','crossing','convergence'].includes(mapId);
  let forestGround=null,landscapeGeo=null,integratedRidge=null,sharedFrontier=null;
  const sharedWorld=globalThis.AetherisWorld,legacyWorld=new URLSearchParams(location.search).get('world')==='legacy';
  if(!legacyWorld&&!abyssActive()&&['frontier','crossroads','triad','citadel','labyrinth','siege'].includes(mapId)&&sharedWorld){
    try{
      const entries=[...(layout.caves||lanes).map(l=>l.entry),...(layout.edgeKeep?[layout.keepTile]:[])];
      const scale=halfField/40.3;
      const clear=(x,z,p=0)=>entries.every(i=>{const [a,b]=center(i);return Math.hypot(x-a+WX,z-b+WY)>9*scale+p});
      sharedFrontier=sharedWorld.frontier(THREE,{half:halfField,base:-.08,clear,creek:mapId==='frontier',ruins:['labyrinth','siege'].includes(mapId)});
      scenery.add(sharedFrontier.group);
    }catch(error){console.warn('Shared world unavailable; using legacy terrain',error);sharedFrontier=null}
  }
  if(sharedFrontier){/* complete test-derived island surface and scenery */}else if(standardIsland){
    let seed=173;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296},range=(a,b)=>a+(b-a)*rnd();
    const rim=[],u=S/2.6,steps=Math.max(24,Math.round(C*.8));
    for(let side=0;side<4;side++)for(let i=0;i<steps;i++){let p=-worldHalf+2*worldHalf*i/steps,v=worldHalf+range(abyssActive()?-2.4:-1.1,abyssActive()?1.8:1.1)*u;const q=side===0?[p,-v]:side===1?[v,p]:side===2?[-p,v]:[-v,-p];rim.push(abyssActive()?q:jaggedRim(...q));}
    const cliff=[],colors=[],shades=abyssActive()?[abyssArtTheme().rock,abyssArtTheme().stone,0x17151e,0x2a2633,0x100f17]:[0x805334,0x936641,0x765039,0xa4774c,0x694731];
    const low=rim.map(([x,z])=>{const k=abyssActive()?range(.79,.94):range(.91,.98);return [x*k,abyssActive()?-S*range(4.8,8.5):(-7-range(0,1.4))*u,z*k]});
    function tri(a,b,c,col){cliff.push(...a,...b,...c);const k=new THREE.Color(col);for(let j=0;j<3;j++)colors.push(k.r,k.g,k.b)}
    for(let i=0;i<rim.length;i++){const j=(i+1)%rim.length,a=[rim[i][0],-2.2,rim[i][1]],b=[rim[j][0],-2.2,rim[j][1]];tri(a,low[i],b,shades[Math.floor(rnd()*5)]);tri(b,low[i],low[j],shades[Math.floor(rnd()*5)]);tri([0,abyssActive()?-S*9:-8*u,0],low[j],low[i],abyssActive()?0x16121c:0x694731);if(!abyssActive())tri([0,-2.2,0],b,a,0x55783c);}
    const cg=new THREE.BufferGeometry();cg.setAttribute('position',new THREE.Float32BufferAttribute(cliff,3));cg.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));cg.computeVertexNormals();forestGround=new THREE.Mesh(cg,new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,side:THREE.DoubleSide,roughness:.95}));forestGround.receiveShadow=true;scenery.add(forestGround);
    if(abyssActive()){
      integratedRidge=buildIntegratedAbyssTop(THREE,scenery,{rim,half:halfField,unit:S,base:-2.2,clear:clearOfEndpoints,slate:abyssArtTheme().stone,dark:abyssArtTheme().rock,seed:613+C*31+abyssTier*117});
      buildAbyssV13Fissures(THREE,scenery,{half:halfField,edge:worldHalf,unit:S,landHeight,clear:clearOfEndpoints,rim,low,base:-2.2,accent:abyssArtTheme().glow,seed:613+C*31+abyssTier*117});
    }
  }else{
  landscapeGeo=new THREE.PlaneGeometry(worldHalf*2,worldHalf*2,mapId==='bastions'?200:144,mapId==='bastions'?200:144);landscapeGeo.rotateX(-Math.PI/2);
  const landPos=landscapeGeo.getAttribute('position'),landCols=[];
  const landPalette=(abyssActive()?Array(4).fill(abyssFloor.ground):mapId==='convergence'?['#302a3a','#45404d','#59515f','#706575']:mapId==='bastions'?['#b69a66','#bfa06b','#c3a16b','#c9aa75']:['#55783c','#55783c','#55783c','#55783c']).map(c=>new THREE.Color(c));
  const bankSoil=new THREE.Color(mapId==='bastions'?'#9b7556':abyssActive()?abyssFloor.stone:'#898a68');
  for(let q=0;q<landPos.count;q++){
    let x=landPos.getX(q),y=landPos.getZ(q),h=landHeight(x,y);{const p=edgeTransform(x,y);landPos.setX(q,p[0]);landPos.setZ(q,p[1]);}landPos.setY(q,h);
    let v=Math.sin(x*.006)*Math.cos(y*.009)+Math.sin((x+y)*.013)*.4;
    let f=Math.max(0,Math.min(2.999,1.45+v*1.15)),idx=Math.floor(f);
    let c=landPalette[idx].clone().lerp(landPalette[idx+1],f-idx);
    let bank=1-smooth(localRiverWidth(x,y)+2,localRiverWidth(x,y)+26,riverDistance(x,y));
    if(mapId==='bastions'){const sl=Math.abs(landHeight(x+S*.2,y)-landHeight(x-S*.2,y))/(S*.4);c.lerp(bankSoil,Math.min(.68,sl*.55+bank*.25));}else if(mapId!=='convergence')c.lerp(bankSoil,bank*.72);landCols.push(c.r,c.g,c.b);
  }
  landscapeGeo.setAttribute('color',new THREE.Float32BufferAttribute(landCols,3));landscapeGeo.computeVertexNormals();
  forestGround=new THREE.Mesh(landscapeGeo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1}));forestGround.receiveShadow=true;scenery.add(forestGround);

// Floating island walls follow the actual terrain edge, including the canyon and river cut.
// No gameplay tiles, heights, lane endpoints or reserved cells are modified.
const cliffPos=[],cliffCol=[];
const cliffPalette=(mapId==='bastions'?['#a66f40','#c08b50','#986039','#875633']:mapId==='convergence'||abyssActive()?['#393342','#504559','#605269','#302b3a']:['#594331','#70523b','#846348','#493b31']).map(x=>new THREE.Color(x));
const cliffDepth=mapId==='bastions'?310:Math.max(135,4*S);
function cliffTri(a,b,d,k){cliffPos.push(...a,...b,...d);const col=cliffPalette[k%4];for(let j=0;j<3;j++)cliffCol.push(col.r,col.g,col.b)}
function cliffLayer(x,z,k){const t=Math.sin(x/S*.91+z/S*.61),v=Math.cos(x/S*.43-z/S*.78),a=abyssActive()?0:Math.min(S*.65,30);const r=k===1?.986:.965;const d=Math.max(Math.abs(x),Math.abs(z))||1;return [x*r+x/d*a*(t*.7+v*.3),k===1?-cliffDepth*.52+a*.25*v:-cliffDepth+a*.4*t,z*r+z/d*a*(t*.7+v*.3)]}
const edgeSteps=mapId==='bastions'?200:144;
for(let side=0;side<4;side++)for(let j=0;j<edgeSteps;j++){
 const u=-worldHalf+2*worldHalf*j/edgeSteps,v=-worldHalf+2*worldHalf*(j+1)/edgeSteps;
 const xy=t=>side===0?[t,-worldHalf]:side===1?[worldHalf,t]:side===2?[-t,worldHalf]:[-worldHalf,-t];
 const [ax,az]=xy(u),[bx,bz]=xy(v),ay=landHeight(ax,az),by=landHeight(bx,bz);
 const [px,pz]=edgeTransform(ax,az),[qx,qz]=edgeTransform(bx,bz);const a=[px,ay,pz],b=[qx,by,qz],m1=cliffLayer(px,pz,1),m2=cliffLayer(qx,qz,1),d1=cliffLayer(px,pz,2),d2=cliffLayer(qx,qz,2);
 cliffTri(a,m1,b,(j+side)%4);cliffTri(b,m1,m2,(j+side+1)%4);cliffTri(m1,d1,m2,(j+side+2)%4);cliffTri(m2,d1,d2,(j+side+3)%4);cliffTri([0,-cliffDepth-9,0],d2,d1,3);
}
const cliffGeometry=new THREE.BufferGeometry();cliffGeometry.setAttribute('position',new THREE.Float32BufferAttribute(cliffPos,3));cliffGeometry.setAttribute('color',new THREE.Float32BufferAttribute(cliffCol,3));cliffGeometry.computeVertexNormals();
const floatingCliffs=new THREE.Mesh(cliffGeometry,new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:1,side:THREE.DoubleSide}));floatingCliffs.receiveShadow=true;scenery.add(floatingCliffs);


  }
  // Trial-map water shader and ribbon, using the active island perimeter.
  function createTrialRiver(){
    const waterMat=new THREE.ShaderMaterial({
 uniforms:{uTime:waterClock,uAbyss:{value:abyssActive()?1:0}},
 vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
 fragmentShader:`varying vec2 vUv;uniform float uTime;uniform float uAbyss;
 void main(){
 vec2 p=vec2(vUv.x*96.,vUv.y*5.);
 float edge=abs(vUv.y-.5)*2.;
 float shallow=smoothstep(.43,.99,edge);
 vec3 col=mix(vec3(.025,.19,.32),vec3(.065,.59,.58),shallow);
 float x=p.x-uTime*.85;
 float w=sin(x*2.1+p.y*3.7+sin(p.y*2.+x*.25)*1.4);
 float w2=sin(x*.92-p.y*5.2+sin(x*.42)*1.7);
 float ripple=pow(max(0.,w*.6+w2*.4),8.);
 col+=vec3(.22,.42,.46)*ripple*.52;
 float caustic=pow(max(0.,sin(x*3.2+p.y*5.+sin(x*1.4-p.y*2.)*2.)),12.)*pow(max(0.,cos(x*.9-p.y*3.)),2.);
 col+=vec3(.12,.35,.29)*caustic*shallow;
 float foam=smoothstep(.91,.99,edge+.018*sin(x*2.8)+.009*sin(x*6.));
 col=mix(col,vec3(.58,.85,.83),foam*.63);
 float glint=pow(max(0.,sin(x*1.25+p.y*1.9)),18.)*pow(max(0.,cos(x*.36-p.y*2.7)),9.);
 col+=vec3(.35,.44,.46)*glint;
 col=mix(col,vec3(col.b*.65+col.r*.35,col.g*.22,col.b*.92+col.g*.28),uAbyss);gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`
});

    waterMat.side=THREE.DoubleSide;
    function ribbon(add,y,material){const pos=[],uv=[],idx=[];for(let i=0;i<=192;i++){const x=-worldHalf+2*worldHalf*i/192,z=riverY(x),w=riverWidth(x)+add;pos.push(x,y,z-w,x,y,z+w);uv.push(i/192,0,i/192,1);if(i<192){const k=i*2;idx.push(k,k+1,k+2,k+1,k+3,k+2)}}const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();const m=new THREE.Mesh(geo,material);m.userData.portalDynamic=true;scenery.add(m);}
    ribbon(S*.24,.38,new THREE.MeshStandardMaterial({color:0x93866a,side:THREE.DoubleSide}));
    ribbon(S*.08,.43,new THREE.MeshStandardMaterial({color:0x497f70,side:THREE.DoubleSide}));
    ribbon(0,.50,waterMat);
  }

  // Distant terrain sits below the buildable grid; paths and tile clicking remain flat.
  const meadow=new THREE.Mesh(new THREE.BoxGeometry(tileWidth+1,2,tileDepth+1),mat(abyssActive()?abyssFloor.ground:'#465d3d'));meadow.position.y=-2.05;meadow.receiveShadow=true;// No legacy meadow overlay on the trial island.
  // Reusable rock/wood parts keep the environment consistent with the crafted towers.
  function cylinderAt(g,x,y,z,r,h,c,top=r,n=12){return meshPart(g,new THREE.CylinderGeometry(top,r,h,n),x,y,z+h/2,1,1,1,mat(c))}
  function rock(g,x,y,z,w,h,d,c,rotation=0){let m=meshPart(g,rockGeo,x,y,z,w,h,d,mat(c));m.rotation.set(.08,rotation,.13);return m}
  function stoneWall(g,x,y,z,w,d,h,c='#a09c89'){
    box(g,x,y,z,w,d,h,'#51574e');
    for(let row=0;row<Math.ceil(h/6);row++){let hh=Math.min(5.65,h-row*6);if(hh<=0)continue;let n=Math.max(2,Math.round(w/8));for(let j=0;j<n;j++){
      let len=w/n-.35,xx=x-w/2+(j+.5)*w/n;let cc=(row*3+j)%6===0?'#bbb19a':(row+j)%7===0?'#797e73':c;
      for(let side of [-1,1])box(g,xx,y+side*d/2,z+row*6,len,.95,hh,cc);
    }let n2=Math.max(2,Math.round(d/8));for(let j=0;j<n2;j++){let yy=y-d/2+(j+.5)*d/n2;for(let side of [-1,1])box(g,x+side*w/2,yy,z+row*6,.95,d/n2-.35,hh,(row+j)%5===0?'#8d8d7d':c)}}
  }
  function banner(g,x,y,z,c){box(g,x,y,z,10,.7,19,c);box(g,x,y-.55,z+7,2,.35,7,'#e1c38a');box(g,x,y-.55,z+9,6,.35,2,'#e1c38a');box(g,x,y,z+19,13,1.3,1.5,'#72553e')}
  function torchAt(g,x,y,z){box(g,x,y,z,2,3,5,'#503d31');cylinderAt(g,x,y,z+4,2.3,3,'#a47e4c',3,8);let flame=meshPart(g,sphereGeo,x,y,z+9,2.3,4.2,2.3,mat('#ff9c43',0,.5,true));flame.rotation.z=.2;meshPart(g,sphereGeo,x,y,z+8,1.1,2.5,1.1,mat('#fff0ab',0,.4,true))}
  function roof(g,x,y,z,r,h,c){let m=meshPart(g,coneGeo,x,y,z+h/2,r,h,r,mat(c));m.rotation.y=Math.PI/12;for(let q of [0,.33,.66]){let rr=r*(1-q);cylinderAt(g,x,y,z+h*q-.4,rr+.2,.8,'#465666',rr,12)}cylinderAt(g,x,y,z+h,1,4,'#c4a66e',.15,8)}
  function turretKeep(g,x,y,r,h,roofColor,roofed){
    cylinderAt(g,x,y,0,r+2,5,'#777b70',r+1,12);cylinderAt(g,x,y,5,r,h-5,'#a39d8b',r-.5,12);
    for(let z=11;z<h-1;z+=7){cylinderAt(g,x,y,z,r-.25,.65,'#797e74',r-.25,12);for(let j=0;j<8;j++){let a=(j+(z%2)*.5)*Math.PI/4;let m=box(g,x+Math.cos(a)*(r-.2),y+Math.sin(a)*(r-.2),z+1,.65,1.2,5,'#858678');m.rotation.y=-a}}
    for(let a of [0,Math.PI/2,Math.PI,Math.PI*1.5]){let m=box(g,x+Math.cos(a)*(r-.25),y+Math.sin(a)*(r-.25),h*.55,2.8,1,9,'#333d3c');m.rotation.y=Math.PI/2-a}
    cylinderAt(g,x,y,h,r+2,4,'#b6ac95',r+2,12);cylinderAt(g,x,y,h+4,r+1.5,2,'#696e65',r+1.5,12);
    if(roofed){roof(g,x,y,h+6,r+2,20,roofColor)}else{for(let j=0;j<8;j++){let a=j*Math.PI/4;let m=box(g,x+Math.cos(a)*r,y+Math.sin(a)*r,h+6,6,5,5,'#b8b09c');m.rotation.y=-a}}
  }
  function crenels(g,x,y,z,w,d){
    box(g,x,y,z,w+2,d+2,2.5,'#b6b09e');
    for(let side of [-1,1]){
      let nx=Math.max(2,Math.round(w/8));for(let q=0;q<nx;q++)box(g,x-w/2+(q+.5)*w/nx,y+side*d/2,z+2.5,4.7,4.5,5.8,'#b9b4a0');
      let ny=Math.max(2,Math.round(d/8));for(let q=0;q<ny;q++)box(g,x+side*w/2,y-d/2+(q+.5)*d/ny,z+2.5,4.5,4.7,5.8,'#b9b4a0');
    }
  }
  // Lightweight cave particles and entrance glow; rock geometry remains static and batchable.
  function syncCaveEffects(){
    if(!caveEffects.length)return;
    const time=performance.now()*.001;
    for(const fx of caveEffects){
      fx.glow.material.opacity=.17+.09*Math.sin(time*2.2+fx.phase);
      for(let j=0;j<fx.particles.length;j++){
        const p=fx.particles[j],t=time*(fx.ice?.58:1.08)+j*.61+fx.phase;
        const side=j%2?-1:1;
        p.position.set(side*(42+(j%3)*7+Math.sin(t*1.7)*3),9+(t*13%29),-14+(j%3)*12);
        const scale=.6+.25*Math.sin(t*2.2+j);p.scale.setScalar(Math.max(.25,scale));
      }
    }
  }
  // Convergence portals: freestanding runic stone rings with luminous magical interiors.
  function syncConvergencePortals(){
    if(mapId!=='convergence')return;
    const mask=convergencePortalMask(),time=performance.now()*.001;
    for(const p of portalVisuals){const on=!!(mask&(1<<p.index));
      p.surface.visible=on;p.surface.rotation.z=time*.35+p.index;
      p.inner.material.color.set(on?'#b38aff':'#504758');
      p.inner.material.emissiveIntensity=on?1.05+.18*Math.sin(time*2+p.index):0;
      for(const c of p.crystals){c.material.color.set(on?'#b38aff':'#62586d');c.material.emissiveIntensity=on?1.05:0}
      for(const c of p.sideCrystals){c.material.color.set(on?'#c7a4ff':'#514a5e');c.material.emissiveIntensity=on?1.3+.2*Math.sin(time*2+p.index):0}
      for(const r of p.runes)r.material.color.set(on?'#d1b2ff':'#6a6076');
    }
  }
  function buildConvergencePortal(g,lane){
    const crystals=[],runes=[],sideCrystals=[];
    const color=lane.color||'#ae8bff',stone=['#565569','#77758a','#9692a1'];
    box(g,0,0,0,70,30,5,'#555461');box(g,0,0,5,60,25,4,'#92909b');
    for(const side of [-1,1]){
      box(g,side*29,0,0,15,20,12,stone[0]);
      box(g,side*29,0,12,10,15,23,stone[1]);
      box(g,side*29,0,35,14,17,5,stone[2]);
      const crystal=new THREE.Mesh(new THREE.OctahedronGeometry(6),new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:1.5}));crystal.position.set(side*29,47,0);crystal.userData.portalDynamic=true;g.add(crystal);crystals.push(crystal);
    }
    // Four grounded clusters flank the portal without obstructing its central entrance.
    const shardGeo=new THREE.OctahedronGeometry(1);
    const shardMat=new THREE.MeshStandardMaterial({color:'#514a5e',emissive:'#a26bff',emissiveIntensity:0,roughness:.38,metalness:.12});
    for(const side of [-1,1])for(const depth of [-1,1]){
      const x=side*43,z=depth*15;
      rock(g,x,z,2,14,5,12,'#62586d',side*depth*.7);
      for(const [dx,dz,w,h,tilt] of [[0,0,5.8,15,.12],[-7,3,3.8,9,-.28],[6,-4,3.3,7,.35]]){
        const shard=new THREE.Mesh(shardGeo,shardMat);
        shard.scale.set(w,h,w);shard.position.set(x+dx,h*.86+2,z+dz);shard.rotation.set(depth*.1,side*.7,tilt*side);
        shard.userData.portalDynamic=true;g.add(shard);sideCrystals.push(shard);
      }
    }
    const ring=new THREE.Mesh(new THREE.TorusGeometry(25,5,6,32),mat('#858295'));ring.position.set(0,33,0);ring.scale.y=1.13;ring.castShadow=true;g.add(ring);
    const inner=new THREE.Mesh(new THREE.TorusGeometry(21,1.7,6,48),new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:1.8}));inner.position.set(0,33,-4);inner.scale.y=1.16;inner.userData.portalDynamic=true;g.add(inner);
    const tex=document.createElement('canvas');tex.width=tex.height=128;const c=tex.getContext('2d');
    const grad=c.createRadialGradient(64,64,3,64,64,64);grad.addColorStop(0,'#eee6ff');grad.addColorStop(.24,color);grad.addColorStop(.72,'#38245e');grad.addColorStop(1,'#17142d');c.fillStyle=grad;c.fillRect(0,0,128,128);
    for(let j=0;j<13;j++){c.beginPath();c.strokeStyle=j%2?'#ffffff55':'#cdb6ff88';c.lineWidth=1.5;c.arc(64,64,8+j*4,j*.8,j*.8+2.8);c.stroke()}
    const texture=new THREE.CanvasTexture(tex);texture.colorSpace=THREE.SRGBColorSpace;
    const surface=new THREE.Mesh(new THREE.CircleGeometry(21,48),new THREE.MeshBasicMaterial({map:texture,side:THREE.DoubleSide}));surface.position.set(0,33,0);surface.scale.y=1.16;surface.userData.portalDynamic=true;g.add(surface);
    for(let j=0;j<11;j++){const t=j*Math.PI*2/11,x=Math.cos(t)*26,y=33+Math.sin(t)*29;const rune=new THREE.Mesh(new THREE.BoxGeometry(3,4,1),new THREE.MeshBasicMaterial({color}));rune.position.set(x,y,-5);rune.rotation.z=t;rune.userData.portalDynamic=true;g.add(rune);runes.push(rune)}
    portalVisuals.push({index:lanes.indexOf(lane),surface,inner,crystals,runes,sideCrystals});
  }
  // Desert monster encampment, facing the existing spawn approach (local -Z).
  function buildDesertCamp(g,lane){
    const wood='#795137',cloth='#a65b39',sand='#b38b60';
    box(g,0,49,0,128,126,2,sand);
    function tent(x,y,w,d,h,c){
      const v=[-w/2,0,-d/2,w/2,0,-d/2,0,h,-d/2,-w/2,0,d/2,w/2,0,d/2,0,h,d/2];
      const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(v,3));geo.setIndex([0,3,5,0,5,2,2,5,4,2,4,1,3,4,5]);geo.computeVertexNormals();
      const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:c,side:THREE.DoubleSide,roughness:1}));m.position.set(x,2,y);m.castShadow=true;g.add(m);
      for(const z of [-d/2,d/2])box(g,x,y+z,0,2,2,h+3,wood);
      box(g,x,y-d/2-1,0,12,1,h*.55,'#38291f');
    }
    tent(-37,42,39,47,33,cloth);tent(37,42,39,47,33,'#866044');tent(0,89,49,39,40,'#96704a');
    for(const side of [-1,1]){
      for(let j=0;j<7;j++){const z=4+j*15;const pole=meshPart(g,coneGeo,side*61,z,12,4,26,4,mat(wood));pole.rotation.z=side*.08}
      box(g,side*61,48,8,4,96,4,wood);
      for(let j=0;j<3;j++){box(g,side*(27+j*12),-3,0,5,5,23,wood);box(g,side*(27+j*12),-3,12,7,6,2,'#a27a4e')}
      torchAt(g,side*24,-7,2);box(g,side*23,0,0,3,3,36,wood);banner(g,side*23,-1,20,'#8b392e');
      for(let j=0;j<3;j++)box(g,side*(40+j*7),69+j*4,2,9,9,9,'#97704a');
    }
    for(let j=0;j<9;j++){let a=j*Math.PI*2/9;rock(g,Math.cos(a)*10,48+Math.sin(a)*10,3,4,4,4,'#796049',a)}
    for(let j=0;j<3;j++){const flame=meshPart(g,coneGeo,(j-1)*4,48,8,4,13-j*2,4,mat('#ff9a43',0,.5,true));flame.rotation.z=(j-1)*.2}
  }
  // Load the authored cave once; all entrances share its geometry and textures.
  let caveAssetPromise;
  function loadCaveEntrance(g,lane){
    caveAssetPromise ||= import('https://esm.sh/three@0.160.1/examples/jsm/loaders/GLTFLoader.js')
      .then(({GLTFLoader})=>new GLTFLoader().loadAsync('assets/models/environment/cave-entrance.glb'))
      .then(({scene})=>{
        const model=new THREE.Group();
        // glTF front convention is +Z; gate local front is -Z.
        scene.rotation.y+=Math.PI;model.add(scene);model.updateMatrixWorld(true);
        const bounds=new THREE.Box3().setFromObject(model),size=bounds.getSize(new THREE.Vector3());
        const mid=bounds.getCenter(new THREE.Vector3());
        const scale=Math.min(142/Math.max(size.x,.001),100/Math.max(size.y,.001),145/Math.max(size.z,.001));
        const normalized=new THREE.Group();normalized.add(model);
        model.scale.setScalar(scale);
        model.position.set(-mid.x*scale,-bounds.min.y*scale+1,-bounds.min.z*scale-29);
        model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
        return normalized;
      });
    caveAssetPromise.then(model=>g.add(model.clone(true))).catch(error=>console.error('Cave GLB failed to load',error));
  }
function trialStructure(parent,kind){
 if(!legacyWorld&&sharedWorld){const staging=new THREE.Group();try{sharedWorld.buildStructure(THREE,staging,kind,{unit:S,abyss:abyssActive(),desert:mapId==='bastions'});parent.add(staging);return}catch(error){console.warn('Shared structure fallback',error)}}
 const T=THREE,abyss=abyssActive(),desert=mapId==='bastions';
 const scene=new T.Group();parent.add(scene);
 const mat=c=>new T.MeshStandardMaterial({color:c,roughness:1,flatShading:true});
 function mesh(g,m,x,y,z){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;scene.add(o);return o}
 function box(w,h,d,m,x,y,z){return mesh(new T.BoxGeometry(w,h,d),m,x,y,z)}
 const stone=mat(abyss?0x4d485c:desert?0xa98158:0x858783),wood=mat(0x765033),rockGeo=new T.DodecahedronGeometry(1,0);
 // Biome-matched masonry keep, inspired by the original Aetheris castle.
const wall=mat(abyss?0x65616d:desert?0xc2a477:0xb0afa3),trim=mat(abyss?0x92879e:desert?0xe0c396:0xd6d3c5),roof=mat(abyss?0x51376f:0x375b85),roofLight=mat(abyss?0x75558d:0x53759b),dark=mat(0x38332c),red=mat(0x8b322b),iron=mat(0x45484a),gold=mat(0xc5a15a);
function cylinder(rt,rb,h,n,m,x,y,z){return mesh(new T.CylinderGeometry(rt,rb,h,n),m,x,y,z)}
function banner(x,y,z,m){box(.09,2.1,.09,wood,x,y,z);box(1.05,.07,.09,gold,x+.48,y+.8,z);box(.89,1.15,.045,m,x+.48,y+.2,z);box(.18,.48,.055,gold,x+.48,y+.2,z)}
const masonry=(abyss?[0x625c6c,0x726a7a,0x514c5e,0x86778e]:desert?[0xc3a375,0xb6966c,0xd0b38a,0xc9aa7c]:[0xa5a69a,0xbdbcb0,0x969b94,0xc9c7ba]).map(mat);
function blockWall(x,z,w,d,h){box(w,h,d,wall,x,h/2+.35,z);for(let row=0;row<Math.floor(h/.48);row++){const y=.59+row*.48;for(let i=0;i<Math.floor(w/.7);i++){let xx=x-w/2+.35+i*.7+(row%2)*.15;for(const sign of [-1,1])box(.65,.43,.07,masonry[(i+row*3+(sign>0?1:0))%4],xx,y,z+sign*d/2)}for(let i=0;i<Math.floor(d/.7);i++){let zz=z-d/2+.35+i*.7+(row%2)*.15;for(const sign of [-1,1])box(.07,.43,.65,masonry[(i+row*3+(sign>0?2:0))%4],x+sign*w/2,y,zz)}}}
function battlements(x,z,w,d,y){box(w+.32,.25,d+.32,trim,x,y,z);for(let i=0;i<Math.floor(w/.9);i++)for(const sign of [-1,1])box(.58,.62,.52,trim,x-w/2+.45+i*.9,y+.39,z+sign*d/2);for(let i=1;i<Math.floor(d/.9)-1;i++)for(const sign of [-1,1])box(.52,.62,.58,trim,x+sign*w/2,y+.39,z-d/2+.45+i*.9)}
function keepTower(x,z,h,r,covered){cylinder(r*1.1,r*1.15,.5,10,trim,x,.6,z);cylinder(r,r,h,10,wall,x,.35+h/2,z);for(let j=0;j<Math.floor(h/.48);j++){const y=.58+j*.48;for(let k=0;k<10;k++){const ang=(k+(j%2)*.5)*Math.PI/5;const o=box(.57,.43,.13,masonry[(j+k)%4],x+Math.sin(ang)*r*.96,y,z+Math.cos(ang)*r*.96);o.rotation.y=ang}}cylinder(r*1.17,r*1.13,.3,10,trim,x,h+.35,z);for(let k=0;k<8;k++){const ang=k*Math.PI/4;const o=box(.48,.63,.43,trim,x+Math.sin(ang)*r*1.03,h+.76,z+Math.cos(ang)*r*1.03);o.rotation.y=ang}if(covered){cylinder(r*.66,r*.98,.65,10,roof,x,h+1.0,z);cylinder(r*.34,r*.72,.65,10,roofLight,x,h+1.58,z);cylinder(0,r*.40,.85,10,roof,x,h+2.22,z)}for(let k=0;k<4;k++){const ang=k*Math.PI/2;const o=box(.24,.75,.1,dark,x+Math.sin(ang)*r*1.01,h*.68,z+Math.cos(ang)*r*1.01);o.rotation.y=ang}}

 if(kind==='keep'){const kz=0;
box(10.5,.34,9.2,stone,0,.17,kz);box(9.9,.26,8.65,trim,0,.4,kz);
blockWall(0,kz,7.6,6.3,3.4);battlements(0,kz,7.6,6.3,3.85);
blockWall(0,kz+1.35,4.4,3.55,5.9);battlements(0,kz+1.35,4.4,3.55,6.35);
for(const x of [-3.65,3.65]){keepTower(x,kz-2.75,4.7,1.2,true);keepTower(x,kz+2.65,3.7,1.12,false)}
keepTower(0,kz+1.55,6.9,1.18,true);
// Arched gate with visible stone voussoirs, recessed doorway and entrance steps.
const gz=kz-3.20;const gateShape=new T.Shape();gateShape.moveTo(-.86,.55);gateShape.lineTo(.86,.55);gateShape.lineTo(.86,2.18);gateShape.absarc(0,2.18,.86,0,Math.PI,false);gateShape.closePath();mesh(new T.ShapeGeometry(gateShape),new T.MeshBasicMaterial({color:0x302a25,side:T.DoubleSide}),0,0,gz-.09);
for(let j=0;j<8;j++){const ang=j*Math.PI/7;const o=box(.34,.40,.22,trim,Math.cos(ang)*1.02,2.18+Math.sin(ang)*1.02,gz-.15);o.rotation.z=ang-Math.PI/2}
for(const x of [-1.03,1.03])for(let j=0;j<4;j++)box(.32,.43,.24,trim,x,.78+j*.43,gz-.15);
for(let j=0;j<3;j++)box(2.5+j*.22,.15,.4,trim,0,.39-j*.11,gz-.45-j*.38);
for(const x of [-1.65,1.65]){box(.18,.52,.22,iron,x,1.75,gz-.24);mesh(new T.OctahedronGeometry(.18),new T.MeshStandardMaterial({color:0xffbb55,emissive:0xff8822,emissiveIntensity:.9}),x,2.05,gz-.28)}
banner(-1.0,6.9,kz-.65,roof);

 scene.scale.setScalar(S/2.6*.72);scene.position.z=16;
 }else{
 let caveSeed=713;const rnd=()=>{caveSeed=(Math.imul(caveSeed,1664525)+1013904223)>>>0;return caveSeed/4294967296},range=(a,b)=>a+(b-a)*rnd();
const flames=[];
// Natural cavern: continuous weathered rock arch, recessed tunnel and buried strata.
const caveZ=-48.3,caveFront=-43.0;
const colorsRock=abyss?[0x474351,0x575062,0x6a6176,0x393543,0x51495e]:desert?[0xa98256,0xb69263,0xc3a377,0x8d6948,0xb08a60]:[0x74776b,0x85877a,0x666b61,0x535b52,0x96978a];
const caveStone=colorsRock.map(mat),caveDark=new T.MeshBasicMaterial({color:0x090b09,side:T.DoubleSide});
const cv=[],cc=[];function caveTri(a,b,d,color){cv.push(...a,...b,...d);const k=new T.Color(color);for(let j=0;j<3;j++)cc.push(k.r,k.g,k.b)}
// The lower ends are vertical jambs; the upper arc is rounded, with a slightly asymmetric profile.
const inner=[[-2.15,0],[-2.22,1.15],[-2.08,2.18],[-1.68,3.02],[-.93,3.53],[-.12,3.69],[.78,3.56],[1.55,3.07],[2.01,2.30],[2.18,1.18],[2.12,0]];
const outer=[[-6.4,-.18],[-6.15,1.25],[-5.35,2.8],[-4.25,4.05],[-2.65,5.0],[-.25,5.48],[2.18,5.14],[3.8,4.42],[4.95,3.18],[5.85,1.55],[6.2,-.18]];
const front=inner.map(([x,y],i)=>[x,y,caveFront-.12+.16*Math.sin(i*1.8)]),lip=inner.map(([x,y],i)=>[x*1.22,y===0?0:y*1.13,caveFront-.30-.25*Math.sin(i*2.2)]),middle=outer.map(([x,y],i)=>[x*.88,y*.91,caveFront-1.4-.28*Math.cos(i*1.3)]),rimRock=outer.map(([x,y],i)=>[x,y,caveFront-2.8-.35*Math.sin(i*2)]),rear=outer.map(([x,y],i)=>[x*.92,y*.70,-51.9+.25*Math.sin(i*2)]),back=outer.map(([x,y],i)=>[x*.76,Math.max(-.2,y*.25),-54.0+.15*Math.sin(i)]),tunnel1=inner.map(([x,y])=>[x*.95,y*.92,-45.2]),tunnel2=inner.map(([x,y])=>[x*.69,y*.75,-49.7]);
function connect(A,B,palette){for(let i=0;i<A.length-1;i++){const j=i+1;caveTri(A[i],B[i],B[j],palette[i%palette.length]);caveTri(A[i],B[j],A[j],palette[(i+1)%palette.length])}}
connect(front,lip,colorsRock);connect(lip,middle,colorsRock.map(c=>new T.Color(c).multiplyScalar(.89)));connect(middle,rimRock,colorsRock);connect(rimRock,rear,colorsRock.map(c=>new T.Color(c).multiplyScalar(.94)));connect(rear,back,colorsRock);for(let i=0;i<back.length-1;i++)caveTri(back[i],[0,-.25,-54.2],back[i+1],colorsRock[3]);
connect(front,tunnel1,[0x42483e,0x30362d,0x383d34]);connect(tunnel1,tunnel2,[0x191d17,0x242820,0x1a1e18]);
const caveGeo=new T.BufferGeometry();caveGeo.setAttribute('position',new T.Float32BufferAttribute(cv,3));caveGeo.setAttribute('color',new T.Float32BufferAttribute(cc,3));caveGeo.computeVertexNormals();mesh(caveGeo,new T.MeshStandardMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide,roughness:1}),0,0,0);
const mouthShape=new T.Shape();mouthShape.moveTo(tunnel2[0][0],tunnel2[0][1]);for(let i=1;i<tunnel2.length;i++)mouthShape.lineTo(tunnel2[i][0],tunnel2[i][1]);mouthShape.closePath();mesh(new T.ShapeGeometry(mouthShape),caveDark,0,0,-49.72);
// Individually modelled, bevelled stone ribs around the cave mouth.
const faceColors=desert?[0xb79a75,0xc7ad8a,0x9e825f]:abyss?[0x71677e,0x877b94,0x5c5569]:[0x9a9586,0xada797,0x858376];
const faceMats=faceColors.map(color=>new T.MeshStandardMaterial({color,roughness:.94,flatShading:true}));
function archWedge(a,b,r0,r1,cy,z,depth,k){const s=new T.Shape();const pt=(t,r)=>[Math.cos(t)*r,cy+Math.sin(t)*r];s.moveTo(...pt(a,r0));s.lineTo(...pt(b,r0));s.lineTo(...pt(b,r1));s.lineTo(...pt(a,r1));s.closePath();const geo=new T.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelThickness:.075,bevelSize:.075,bevelSegments:1,steps:1});return mesh(geo,faceMats[k%3],0,0,z)}
for(let k=0;k<7;k++){const a=k*Math.PI/7+.024,b=(k+1)*Math.PI/7-.024;archWedge(a,b,2.10,k===3?3.02:2.83,1.38,-43.52,k===3?.94:.80,k)}
for(const side of [-1,1])for(let k=0;k<2;k++){const sh=new T.Shape();const x=side*2.49;sh.moveTo(x-.38,k*.73+.04);sh.lineTo(x+.38,k*.73+.04);sh.lineTo(x+.35,(k+1)*.73-.035);sh.lineTo(x-.35,(k+1)*.73-.035);sh.closePath();mesh(new T.ExtrudeGeometry(sh,{depth:.82,bevelEnabled:true,bevelThickness:.06,bevelSize:.06,bevelSegments:1}),faceMats[(k+1)%3],0,0,-43.52)}
// Darker receding ribs give the entrance a readable tunnel silhouette.
for(let rib=1;rib<=2;rib++){const z=-43.6-rib*1.03;for(let k=0;k<7;k++){const a=k*Math.PI/7+.016,b=(k+1)*Math.PI/7-.016;const o=archWedge(a,b,2.0-rib*.09,2.24-rib*.09,1.34,z,.28,k);o.material=new T.MeshStandardMaterial({color:rib===1?0x515047:0x33352f,roughness:1,flatShading:true})}}
// A solid stone tunnel floor hides the grass, with a worn dirt threshold.
const tunnelFloor=box(4.38,.12,6.9,mat(desert?0x65503a:0x30372d),0,.065,-46.5);tunnelFloor.castShadow=false;
const entry=mesh(new T.CircleGeometry(1,18),mat(desert?0xb39162:0x9a8256),0,.032,-42.1);entry.rotation.x=-Math.PI/2;entry.scale.set(2.68,1.45,1);entry.castShadow=false;
for(let k=0;k<5;k++){const o=mesh(new T.CylinderGeometry(.40+.08*(k%2),.44+.08*(k%2),.045,6),faceMats[k%3],(k%2?-.62:.55)*(k%3===0?.7:1),.071,-42.1+(k-2)*.42);o.scale.set(1.35,1,.65);o.rotation.y=k*.8}
// Layered angular rock shelves with sheared profiles, embedded into the hillside.
function slabGeo(k){const p=[],co=[],n=8,rows=[],prof=[[-.35,.83,.79,0],[.02,1,.94,0],[.50,.91,.85,.08],[.65,.78,.74,.13],[.71,.68,.64,.15]];for(let j=0;j<prof.length;j++){const [y,w,d,shift]=prof[j],row=[];for(let i=0;i<n;i++){const a=i*Math.PI/4,rad=1+.11*Math.sin(i*4.1+k*2);row.push([Math.cos(a)*w*rad+shift,y+.045*Math.sin(i*3+j*2),Math.sin(a)*d*rad])}rows.push(row)}function tri(a,b,c){p.push(...a,...b,...c);const col=new T.Color(0xffffff).multiplyScalar(.90+.15*rnd());for(let i=0;i<3;i++)co.push(col.r,col.g,col.b)}for(let j=0;j<rows.length-1;j++)for(let i=0;i<n;i++){const q=(i+1)%n;tri(rows[j][i],rows[j+1][i],rows[j][q]);tri(rows[j][q],rows[j+1][i],rows[j+1][q])}for(let i=0;i<n;i++){tri([.15,.71,0],rows[4][(i+1)%n],rows[4][i]);tri([0,-.35,0],rows[0][i],rows[0][(i+1)%n])}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(co,3));g.computeVertexNormals();return g}
const slabGeos=[0,1,2].map(slabGeo),slabMats=colorsRock.map(color=>new T.MeshStandardMaterial({color,vertexColors:true,flatShading:true,side:T.DoubleSide,roughness:.95}));
function ledge(x,y,z,sx,sy,sz,k,rot){const o=mesh(slabGeos[k%3],slabMats[k%5],x,y,z);o.scale.set(sx,sy,sz);o.rotation.set(.06*Math.sin(k),rot,.06*Math.cos(k));return o}
for(const sign of [-1,1]){ledge(sign*5.2,.15,-46.7,2.8,1.8,3.4,1,sign*.35);ledge(sign*4.35,1.05,-47.7,2.4,2.4,3.1,2,sign*.25);ledge(sign*3.7,2.45,-48.9,1.9,2.2,2.6,3,sign*.48);ledge(sign*5.4,.10,-50.8,2.65,1.5,2.2,4,sign*.14);for(let k=0;k<9;k++){const x=sign*(2.75+range(.1,3.8)),z=-43.3-range(.05,3.5),s=range(.23,.75);ledge(x,.03,z,s*1.25,s*.85,s,k,range(0,6.28))}}
ledge(-.8,3.9,-49.0,2.9,1.9,2.5,2,.2);ledge(1.6,3.55,-50.1,2.3,1.55,2.3,0,-.3);ledge(3.6,2.0,-46.9,1.5,2.0,1.65,1,-.16);ledge(-4.0,.2,-44.0,1.65,1.35,1.5,2,.26);
// Moss follows the upper rock profile; no foliage or stone blocks the mouth.
if(!desert&&!abyss){const mossMats=[mat(0x627b41),mat(0x496537),mat(0x7c884a)];const mossP=[],mossC=[];for(let i=1;i<outer.length-2;i++){const a=rimRock[i],b=rimRock[i+1],d=rear[i],e=rear[i+1];if(i===1||i===8)continue;const lift=p=>[p[0],p[1]+.07,p[2]];mossP.push(...lift(a),...lift(d),...lift(b),...lift(b),...lift(d),...lift(e));for(let k=0;k<6;k++){const col=new T.Color(i%3===0?0x647b40:0x55733b).multiplyScalar(range(.89,1.1));mossC.push(col.r,col.g,col.b)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(mossP,3));g.setAttribute('color',new T.Float32BufferAttribute(mossC,3));g.computeVertexNormals();mesh(g,new T.MeshStandardMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide,roughness:1}),0,0,0);
for(const sign of [-1,1])for(let i=0;i<8;i++){const x=sign*range(4.6,7.3),z=range(-52,-44.2),s=range(.23,.57);const o=mesh(rockGeo,mossMats[i%3],x,s*.25,z);o.scale.set(s*1.2,s*.62,s);}}
for(const x of [-3.05,3.05]){const caveScale=S/2.6*.85*1.24;const warm=new T.PointLight(0xffa34f,8*caveScale*caveScale,5*caveScale,2);warm.position.set(x,1.45,caveFront+.75);scene.add(warm);cylinder(.12,.20,.85,7,iron,x,.425,caveFront+.47);cylinder(.28,.17,.20,8,iron,x,.91,caveFront+.47);for(let j=0;j<3;j++){const o=mesh(new T.ConeGeometry(.12,.43,6),new T.MeshStandardMaterial({color:j%2?0xffdc80:0xf88332,emissive:0xf56b11,emissiveIntensity:1}),x+(j-1)*.075,1.17,caveFront+.47);flames.push(o)}}

 scene.rotation.y=Math.PI;scene.scale.setScalar(S/2.6*.85);
 // Original cave coordinates are translated to the local entrance anchor.
 const content=new T.Group();for(const o of [...scene.children])content.add(o);content.position.z=43;scene.position.z=10;scene.add(content);
 }
}

  function gate3D(lane,keep,k,parent,rotation=null){
    let i=keep?lane.exit:lane.entry,[x,y]=center(i);
    // Local -Z is the entrance. Move structures outward so their footprint never occupies buildable tiles.
    const orientation=rotation??(k?(keep?-Math.PI/2:Math.PI/2):(keep?0:Math.PI));
    const g=new THREE.Group();const triadScale=!abyssActive()?(mapId==='citadel'?1.75:mapId==='triad'?(keep?1.65:1.45):1):1;let offset=(keep?74:60)*triadScale;
    g.position.set(x-WX+Math.sin(orientation)*offset,0,y-WY+Math.cos(orientation)*offset);g.rotation.y=orientation;g.scale.setScalar((keep?1.30:1.24)*triadScale);parent.add(g);
    if(keep&&abyssActive())buildAbyssKeep(THREE,g);else if(keep)trialStructure(g,'keep');else if(mapId==='convergence')buildConvergencePortal(g,lane);else if(abyssActive())buildAbyssGate({THREE,box,rock,stoneWall,mat},g);else trialStructure(g,'cave');
    // Short approach from the reserved tile to the entrance, without occupying a buildable tile.
    if(!keep&&lane.active===false)return; // Dormant caves remain scenery only.
    if(standardIsland)return;
    const approach=new THREE.Group();approach.position.set(x-WX,0,y-WY);approach.rotation.y=orientation;parent.add(approach);for(let j=0;j<(keep?10:8);j++){let d=4+j*5;for(let b of [-1,0,1])box(approach,b*8,d,.05,7.6,4.6,.65,(j+b+9)%3===0?'#b7ad92':'#9c947d')}
  }
  const battlefieldScenery=new THREE.Group();staticGroup.add(battlefieldScenery);
  if(mapId==='convergence'){
    for(const i of layout.cliffs){const [a,b]=center(i),x=a-WX,y=b-WY;
      box(battlefieldScenery,x,y,0,S-.5,S-.5,22,'#51445e');
      for(let j=0;j<3;j++)rock(battlefieldScenery,x+(j-1)*12,y+((i+j*7)%11-5),8+(j%2)*7,14,19+(i+j)%9,21,['#54485f','#71647b','#40374d'][j],i*.37+j);
    }
    for(const i of layout.stairs){const [a,b]=center(i),x=a-WX,y=b-WY,h=layout.heights.get(i),[gx,gy]=xy(i),ns=Math.abs(gy-mid)>Math.abs(gx-mid),sign=ns?Math.sign(gy-mid):Math.sign(gx-mid);
      for(let j=0;j<4;j++){const off=(j-1.5)*S/4,z=h-sign*off/(S/8);box(battlefieldScenery,x+(ns?0:off),y+(ns?off:0),z-2,ns?S-1:S/4-.4,ns?S/4-.4:S-1,2,'#9a8ca3')}
    }
    for(const cluster of layout.ruinClusters){
      const coords=cluster.map(center),x=coords.reduce((s,p)=>s+p[0],0)/16-WX,y=coords.reduce((s,p)=>s+p[1],0)/16-WY;
      box(battlefieldScenery,x,y,0,4*S-2,4*S-2,5,'#53485e');box(battlefieldScenery,x,y,5,4*S-12,4*S-12,3,'#6b6074');
      for(const i of cluster){const [a,b]=center(i),xx=a-WX,yy=b-WY,h=18+(i*17%63);
        box(battlefieldScenery,xx,yy,8,35,35,5,'#84778c');cylinderAt(battlefieldScenery,xx,yy,13,13,h,'#75697f',10,8);
        if(i%3===0)cylinderAt(battlefieldScenery,xx,yy,13+h,16,5,'#9d90a4',14,8);
        for(let j=0;j<2;j++)box(battlefieldScenery,xx,yy-12,19+j*7,4,2,4,'#b78cff');
        rock(battlefieldScenery,xx+13,yy+11,12,12,10,14,'#6d6077',i);
      }
    }
  }
  // Twin Bastions: a deep, bridge-free canyon with a moving whitewater river.
  function animateRiverMaterial(m){
    m.onBeforeCompile=shader=>{
      shader.uniforms.flowTime=waterClock;
      shader.vertexShader='varying vec3 flowPos;\n'+shader.vertexShader;
      shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nflowPos=position;');
      shader.fragmentShader='uniform float flowTime; varying vec3 flowPos;\n'+shader.fragmentShader;
      shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      float ripple=sin(flowPos.z*.065-flowTime*3.0+sin(flowPos.x*.09)*1.7)*sin(flowPos.x*.16+flowTime*.9);
      float streak=pow(max(0.0,sin(flowPos.z*.035-flowTime*2.2+sin(flowPos.x*.11)*2.0)),14.0);
      diffuseColor.rgb+=vec3(.018,.035,.04)*ripple+vec3(.07,.10,.11)*streak;
      `);
    };m.customProgramCacheKey=()=> 'aetheris-flowing-water-v1';return m;
  }
  if(mapId==='bastions'){
    if(!legacyWorld&&sharedWorld?.bastionsCanyon)sharedWorld.bastionsCanyon(THREE,{staticGroup,battlefieldScenery,scenery,worldHalf,halfField,unit:S,canyonRiverX,canyonHalfWidth,landHeight,layout,center,WX,WY,rock,rand,animateRiverMaterial,canyonFoam});else{
    const river=new THREE.Group();staticGroup.add(river);
    const verts=[],cols=[],indices=[],steps=680,deep=new THREE.Color('#23566a'),shallow=new THREE.Color('#72b6b4');
    for(let j=0;j<=steps;j++){
      const y=-worldHalf+2*worldHalf*j/steps,x=canyonRiverX(y),w=112+8*Math.sin(y*.007);
      for(let k=0;k<5;k++){const u=(k-2)/2;verts.push(x+u*w,-172,y);const c=deep.clone().lerp(shallow,Math.abs(u)*.7);cols.push(c.r,c.g,c.b)}
      if(j<steps)for(let k=0;k<4;k++){const i=j*5+k;indices.push(i,i+5,i+1,i+1,i+5,i+6)}
    }
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));geo.setIndex(indices);geo.computeVertexNormals();
    const surface=new THREE.Mesh(geo,animateRiverMaterial(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.4,metalness:.08,side:THREE.DoubleSide})));river.add(surface);
    const foamGeo=new THREE.PlaneGeometry(1,1);foamGeo.rotateX(-Math.PI/2);
    const foamMat=new THREE.MeshBasicMaterial({color:'#d9f5ef',transparent:true,opacity:.55,depthWrite:false,side:THREE.DoubleSide});
    for(let j=0;j<150;j++){const mesh=new THREE.Mesh(foamGeo,foamMat),offset=(rand()-.5)*190;mesh.scale.set(2+rand()*7,1,12+rand()*50);mesh.position.y=-170.5;river.add(mesh);canyonFoam.push({mesh,offset,start:rand()*worldHalf*2,speed:55+rand()*70})}
    const strata=['#a98256','#b69263','#c3a377','#8d6948'];
    // Continuous eroded sandstone canyon, confined to the reserved canyon strip.
    // The original terrain surface is retained; strata sit above it but below buildable tiles.
    const bandColors=['#9e6944','#bc8957','#d0a36e','#a46b46','#b87d4e','#d5ad79','#bc9566','#d9b582'];
    const cliffP=[],cliffC=[],levels=[-218,-177,-150,-141,-111,-102,-72,-62,-36,-26,-12,-3];
    const bandWidths=[.03,.10,.21,.24,.36,.40,.55,.60,.76,.80,.94,1];
    const stepCount=Math.ceil(worldHalf*2/(S*.38));
    const col=new THREE.Color();
    function sandstoneTri(a,b,c,k,variation){cliffP.push(...a,...b,...c);col.set(bandColors[k%bandColors.length]).multiplyScalar(variation);for(let n=0;n<3;n++)cliffC.push(col.r,col.g,col.b)}
    for(const side of [-1,1]){
      const rows=[];
      for(let n=0;n<=stepCount;n++){
        const y=-worldHalf+2*worldHalf*n/stepCount;
        // Interpolate reserved widths on tile boundaries, never extend onto a buildable bank.
        const w=canyonHalfWidth(y),near=Math.min(w,canyonHalfWidth(y-S*.49),canyonHalfWidth(y+S*.49));
        const tip=near-10,foot=Math.max(115,Math.abs(canyonRiverX(y))+112+8*Math.sin(y*.007)+7);
        const broad=.5+.5*Math.sin(y*.012+side*2.1),detail=Math.sin(y*.047+side)*4+Math.sin(y*.081)*2;
        const row=[];
        for(let k=0;k<levels.length;k++){
          const t=bandWidths[k],ledge=(k%2===0?4:-5)*(k===0?0:1);
          let x=foot+(tip-foot)*t+Math.sin(y*.015+k*.22+side)*9*Math.sin(Math.PI*t)+detail*Math.sin(Math.PI*t)+ledge;
          x=Math.min(tip,Math.max(foot-4,x));
          // Hug the existing canyon heightfield instead of allowing it to hide the ledges.
          // Invert the original smoothstep by bisection to keep each band on its visible side.
          const h=levels[k]+(k===levels.length-1?0:Math.sin(y*.008+side)*3+Math.sin(y*.032+k)*1.6);
          let lo=115,hi=tip;
          for(let it=0;it<12;it++){const m=(lo+hi)/2;if(landHeight(side*m,y)<h-2)lo=m;else hi=m}
          x=Math.min(x,hi-2);
          row.push([side*x,h,y]);
        }
        rows.push(row);
      }
      for(let n=0;n<stepCount;n++)for(let k=0;k<levels.length-1;k++){
        const a=rows[n][k],b=rows[n+1][k],d=rows[n][k+1],e=rows[n+1][k+1],v=.91+.12*(.5+.5*Math.sin(n*.47+side+k*.35));
        sandstoneTri(a,b,d,k,v);sandstoneTri(b,e,d,k,v*.98);
      }
      // Connect the crest to the existing sandy bank; no gap at the lip.
      for(let n=0;n<stepCount;n++){const a=rows[n].at(-1),b=rows[n+1].at(-1),p=[side*(canyonHalfWidth(a[2])-5),landHeight(side*(canyonHalfWidth(a[2])-5),a[2])+.4,a[2]],q=[side*(canyonHalfWidth(b[2])-5),landHeight(side*(canyonHalfWidth(b[2])-5),b[2])+.4,b[2]];sandstoneTri(a,b,p,7,1);sandstoneTri(b,q,p,7,1)}
      // Sparse angular scree at the foot and on naturally wider shelves.
      for(let n=3;n<stepCount-3;n+=3+Math.floor(rand()*5)){const row=rows[n],k=2+Math.floor(rand()*5),p=row[k],s=5+rand()*9;rock(battlefieldScenery,p[0]-side*s*.35,p[2],p[1]+2,s*1.4,s*.65,s*1.1,bandColors[k%8],rand()*6.28)}
    }
    const strataGeo=new THREE.BufferGeometry();strataGeo.setAttribute('position',new THREE.Float32BufferAttribute(cliffP,3));strataGeo.setAttribute('color',new THREE.Float32BufferAttribute(cliffC,3));strataGeo.computeVertexNormals();
    const sandstoneCliffs=new THREE.Mesh(strataGeo,new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.98,side:THREE.DoubleSide}));sandstoneCliffs.receiveShadow=true;sandstoneCliffs.castShadow=true;battlefieldScenery.add(sandstoneCliffs);
    for(const i of layout.outcrops){const [a,b]=center(i);rock(battlefieldScenery,a-WX,b-WY,12,18+rand()*5,18+rand()*16,20,strata[i%4],i*.6)}
    // Two waterfalls enter the far canyon beyond the buildable area.
    const fallMat=new THREE.MeshStandardMaterial({color:'#b9e1e4',transparent:true,opacity:.78,roughness:.3,side:THREE.DoubleSide});
    for(const side of [-1,1]){const y=-halfField-180;const x=side*(canyonHalfWidth(y)-30);const fall=new THREE.Mesh(new THREE.PlaneGeometry(78,165),fallMat);fall.rotation.y=Math.PI/2;fall.position.set(x,-83,y);river.add(fall);for(let j=0;j<7;j++)rock(scenery,x+side*30,y+(j-3)*16,-45,35,65,19,strata[j%4],j*.4)}
    }
  }
  // Shattered Crossing: reusable stone bridge setpiece, exactly three tiles wide across the river.
  if(mapId==='crossing'&&layout.bridges){
    const rows=[...new Set([...layout.bridges].map(i=>Math.floor(i/C)))],mx=Math.floor(C/2);
    const river=new THREE.Group();staticGroup.add(river);
    // Same shaded ribbon as the landscape creek, rotated north–south and extended to the world edges.
    const verts=[],indices=[],colors=[],steps=400;
    const deep=new THREE.Color('#3d747b'),shallow=new THREE.Color('#6eaba7');
    for(let j=0;j<=steps;j++){
      const y=-worldHalf+j*worldHalf*2/steps,x=crossingRiverX(y),w=crossingRiverWidth(y);
      for(const side of [-1,-.63,0,.63,1]){
        verts.push(x+side*w,-16,y);
        const c=deep.clone().lerp(shallow,Math.abs(side)*.72);colors.push(c.r,c.g,c.b);
      }
      if(j<steps)for(let k=0;k<4;k++){const a=j*5+k;indices.push(a,a+1,a+5,a+1,a+6,a+5)}
    }
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geo.setIndex(indices);geo.computeVertexNormals();
    const surface=new THREE.Mesh(geo,animateRiverMaterial(new THREE.MeshStandardMaterial({vertexColors:true,metalness:.08,roughness:.27,side:THREE.DoubleSide})));surface.receiveShadow=true;river.add(surface);
    for(let j=0;j<110;j++){
      const y=-worldHalf+25+j*(worldHalf*2-50)/109;
      if(Math.abs(y)<halfField+35)continue;
      const x=crossingRiverX(y)+(j%2?1:-1)*(crossingRiverWidth(y)+17);
      rock(battlefieldScenery,x,y,landHeight(x,y)+3,7+j%3*3,4+j%4,9,j%2?'#849180':'#697b6e',j*.9);
    }
    const stone=['#777b77','#989a91','#aaa99e','#c0bbae'],cap='#d2c9b6',mortar='#535954';
    const bridgeWidth=S-1,span=S*3,half=span/2;
    for(const row of rows){
      const [cx,cy]=center(row*C+mx),g=new THREE.Group();g.position.set(cx-WX,0,cy-WY);battlefieldScenery.add(g);
      if(!legacyWorld&&sharedWorld?.crossingBridge){sharedWorld.crossingBridge(THREE,g,{unit:S,box,mat,abyss:abyssActive()});continue}
      const deckY=x=>.35+2.2*Math.max(0,1-(x/half)**2);
      // Deep masonry arch, with a visibly open channel beneath the deck.
      const inner=half-14,archY=x=>-27+25*Math.sqrt(Math.max(0,1-(x/inner)**2));
      for(const side of [-1,1]){
        const z=side*(bridgeWidth/2-4);
        const shape=new THREE.Shape();shape.moveTo(-half,-28);shape.lineTo(-half,2);shape.lineTo(half,2);shape.lineTo(half,-28);shape.lineTo(inner,-28);
        for(let j=0;j<=32;j++){const x=inner*(1-2*j/32);shape.lineTo(x,archY(x))}
        shape.lineTo(-half,-28);shape.closePath();
        const arch=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:7,bevelEnabled:false}),mat(stone[0]));arch.position.z=z-3.5;arch.castShadow=true;arch.receiveShadow=true;g.add(arch);
        for(let j=0;j<17;j++){
          const a=j*Math.PI/17,b=(j+1)*Math.PI/17,sh=new THREE.Shape();
          const point=(t,r)=>[Math.cos(t)*(inner+r),-27+Math.sin(t)*(25+r)];
          sh.moveTo(...point(a+.012,0));sh.lineTo(...point(b-.012,0));sh.lineTo(...point(b-.012,5));sh.lineTo(...point(a+.012,5));sh.closePath();
          const m=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:1.8,bevelEnabled:false}),mat(stone[j%3+1]));m.position.z=z+side*3.6-(side<0?1.8:0);m.castShadow=true;g.add(m);
        }
        for(const x of [-half+6,half-6]){box(g,x,z,-28,12,10,30,stone[0]);box(g,x,z,-12,14,11,3,stone[2]);}
      }
      // Subtle curved deck, individual staggered flagstones and a central clear walking lane.
      const n=18,dx=span/n;
      for(let j=0;j<n;j++){
        const x=-half+(j+.5)*dx,y=deckY(x),slope=Math.atan((deckY(x+dx/2)-deckY(x-dx/2))/dx);
        const slab=box(g,x,0,y-2.1,dx+.12,bridgeWidth,2.2,mortar);slab.rotation.z=slope;
        const usable=bridgeWidth-10,cols=5;
        for(let k=0;k<cols;k++){const zz=-usable/2+(k+.5)*usable/cols;const p=box(g,x,zz,y,dx-.38,usable/cols-.35,1.05,stone[(j*7+k*3)%4]);p.rotation.z=slope;}
        for(const side of [-1,1]){
          const zz=side*(bridgeWidth/2-3.4);
          const wall=box(g,x,zz,y,dx-.25,6.2,10.5,stone[(j+2)%4]);wall.rotation.z=slope;
          const coping=box(g,x,zz,y+10.2,dx-.12,8,2.5,cap);coping.rotation.z=slope;
          if(j%3===1){box(g,x,zz,y,7.2,8,13,stone[1]);box(g,x,zz,y+13,9,9.5,2.1,cap);}
        }
      }
      // Four substantial gateway pillars, stone plinths, royal blue shields and lanterns.
      for(const side of [-1,1])for(const x of [-half+5,half-5]){
        const z=side*(bridgeWidth/2-4);
        box(g,x,z,0,10,10,3,stone[0]);box(g,x,z,3,8.5,8.5,18,stone[1]);box(g,x,z,10,9,9,2,stone[2]);box(g,x,z,21,11,11,3,cap);
        box(g,x,z,24,7.5,7.5,2,'#3b4144');
        const glow=new THREE.Mesh(new THREE.BoxGeometry(5.7,8.5,5.7),new THREE.MeshStandardMaterial({color:'#ffe4a0',emissive:'#ffb844',emissiveIntensity:1.5,roughness:.6}));glow.position.set(x,30.25,z);g.add(glow);
        for(const dx of [-3,3])for(const dz of [-3,3])box(g,x+dx,z+dz,26,.9,.9,8.5,'#3b4144');
        box(g,x,z,34.5,8.3,8.3,1.5,'#3b4144');const roof=new THREE.Mesh(new THREE.ConeGeometry(6,5,4),mat('#41474b'));roof.position.set(x,38.5,z);roof.rotation.y=Math.PI/4;g.add(roof);
        box(g,x,z,41,1.6,1.6,2,'#c5a15a');
        const shield=new THREE.Shape();shield.moveTo(-3.5,4);shield.lineTo(3.5,4);shield.lineTo(3.5,-1);shield.lineTo(0,-4);shield.lineTo(-3.5,-1);shield.closePath();
        const badge=new THREE.Mesh(new THREE.ShapeGeometry(shield),new THREE.MeshStandardMaterial({color:abyssActive()?0x59427e:0x315b89,side:THREE.DoubleSide}));badge.position.set(x,13,z+side*4.5);g.add(badge);
        box(g,x,z+side*4.8,12,1,.5,5,'#d5ad5c');
      }
      // Flared bank-side stone aprons, outside the reserved water strip and not raised above walking level.
      for(const sign of [-1,1])for(let j=0;j<2;j++){const x=sign*(half+3+j*5);for(let k=0;k<5;k++)box(g,x,(k-2)*(bridgeWidth+4+j*2)/5,-1,4.7,(bridgeWidth+4+j*2)/5-.4,1,stone[(j+k)%4]);}
    }
    // Low stone river edging, entirely within the reserved strip.
    for(let row=0;row<R;row++){if(rows.includes(row))continue;const [cx,cy]=center(row*C+mx);for(const side of [-1,1]){
      const x=cx-WX+side*(half-2.8),y=cy-WY;
      for(let j=0;j<4;j++)box(battlefieldScenery,x,y-S/2+(j+.5)*S/4,-18,5.2,S/4-.7,18,stone[(row+j)%4]);
      if(row%3===0)rock(battlefieldScenery,x-side*5,y,-15,6,4,8,'#929389',row*.7);
    }}
  }

  // A single non-playable desert city connects the existing two gatehouses.
  // Coordinates are entirely behind the southern edge; the river flows under the deck.
  if(mapId==='bastions'){
    if(!legacyWorld&&sharedWorld?.bastionsCity)sharedWorld.bastionsCity(THREE,{battlefieldScenery,halfField,unit:S,lanes,center,WX,box,cylinderAt,meshPart,sphereGeo,mat,rand});else{
    const town=new THREE.Group();town.position.set(0,0,halfField);battlefieldScenery.add(town);
    const W=65*S,D=25*S,front=112,back=front+D,wallH=116;
    const sandstone=['#ad8962','#c3a17b','#d5b58c','#98734f'],trim='#ddc29d',roofColors=['#a16b49','#86644e','#b28b65','#8d7770'];
    const gates=[...new Set(lanes.map(l=>l.exit))].map(i=>center(i)[0]-WX).sort((a,b)=>a-b);
    // The shared foundation spans the gorge on massive piers, leaving the water channel open.
    box(town,0,(front+back)/2,-27,W,D,27,'#90714f');
    for(const y of [front+95,front+D*.48,back-95])for(const side of [-1,1]){
      const x=side*180;box(town,x,y,-230,76,115,203,'#987650');
      box(town,x,y,-45,110,145,18,'#b29068');
    }
    for(const y of [front+60,front+D*.5,back-60]){
      // Sandstone arch voussoirs above the central river, not a walkable crossing.
      for(let j=0;j<17;j++){const ang=Math.PI*(j+.5)/17;
        const m=box(town,Math.cos(ang)*180,y,-205+Math.sin(ang)*173,35,85,37,sandstone[j%4]);m.rotation.z=ang-Math.PI/2;
      }
    }
    function cityWall(x,y,w,d,h=wallH){
      box(town,x,y,0,w,d,h,sandstone[0]);
      for(let z=17;z<h;z+=19)box(town,x,y,z,w+1,d+1,2,sandstone[3]);
      box(town,x,y,h,w+8,d+8,8,trim);
      const along=w>d,len=along?w:d,count=Math.max(1,Math.floor(len/28));
      for(let i=0;i<count;i++){const u=(i+.5)*len/count-len/2;box(town,x+(along?u:0),y+(along?0:u),h+8,along?15:d+5,along?d+5:15,17,sandstone[1])}
    }
    function cityTower(x,y,r=48,h=168){
      cylinderAt(town,x,y,0,r+8,12,sandstone[3],r+5,12);
      cylinderAt(town,x,y,12,r,h-12,sandstone[1],r-5,12);
      for(let z=40;z<h;z+=36)cylinderAt(town,x,y,z,r+1,3,sandstone[0],r+1,12);
      cylinderAt(town,x,y,h,r+6,10,trim,r+6,12);
      for(let j=0;j<12;j++){let a=j*Math.PI/6;const m=box(town,x+Math.cos(a)*r,y+Math.sin(a)*r,h+10,19,18,22,sandstone[1]);m.rotation.y=-a}
      for(const z of [65,112])for(const a of [0,Math.PI/2,Math.PI,Math.PI*1.5]){let m=box(town,x+Math.cos(a)*(r-.5),y+Math.sin(a)*(r-.5),z,3,10,26,'#624e3b');m.rotation.y=-a}
    }
    // Preserve the exact two existing gate models and their approach paths.
    // Wall openings align with those gates; no new objective or route is created.
    let edge=-W/2;
    for(const gx of gates){const gap=92;const end=gx-gap;if(end>edge)cityWall((edge+end)/2,front,end-edge,28);
      cityTower(gx-gap-8,front+12,39,145);cityTower(gx+gap+8,front+12,39,145);
      // A short paved forecourt links the unchanged gatehouse to the interior.
      box(town,gx,front+34,0,150,170,2,'#c2a582');edge=gx+gap;
    }
    if(edge<W/2)cityWall((edge+W/2)/2,front,W/2-edge,28);
    cityWall(0,back,W,28);for(const side of [-1,1])cityWall(side*W/2,(front+back)/2,28,D);
    for(const x of [-W/2,-W/4,0,W/4,W/2])cityTower(x,back,50,180);
    for(const side of [-1,1]){cityTower(side*W/2,front,54,185);for(let y=front+250;y<back-100;y+=260)cityTower(side*W/2,y,39,145)}
    // Main avenues run behind each gate, with narrow lanes and dense sandstone homes.
    for(const gx of gates)box(town,gx,(front+back)/2,.1,110,D-42,2,'#c1a17a');
    box(town,0,front+D*.52,.15,W-55,100,2,'#c1a17a');
    function house(x,y,w,d,h,k){
      box(town,x,y,0,w,d,h,sandstone[k%4]);box(town,x,y,h,w+5,d+5,5,roofColors[k%4]);
      if(k%3===0){for(const side of [-1,1])box(town,x+side*(w/2-3),y,h+5,6,d,10,trim);box(town,x,y+d/2-3,h+5,w,6,10,trim)}
      else if(k%3===1){box(town,x,y,h+5,w*.45,d*.42,15,sandstone[1]);box(town,x,y,h+20,w*.48,d*.45,3,trim)}
      const n=Math.max(1,Math.floor(w/28));for(let j=0;j<n;j++)box(town,x-w/2+(j+.5)*w/n,y-d/2-.3,h*.55,8,1,12,'#63503e');
      box(town,x,y-d/2-.5,0,13,1.5,22,'#78563d');
    }
    for(let y=front+110;y<back-80;y+=100)for(let x=-W/2+80;x<W/2-55;x+=94){
      if(Math.abs(x)<320||gates.some(g=>Math.abs(x-g)<100)||Math.abs(y-(front+D*.52))<90)continue;
      const k=Math.floor(rand()*8),w=55+rand()*24,d=53+rand()*25,h=28+rand()*58;
      house(x+(rand()-.5)*10,y+(rand()-.5)*10,w,d,h,k);
    }
    // Monumental central citadel, above the canyon itself.
    const cy=front+D*.46;
    box(town,0,cy,0,510,470,22,sandstone[3]);box(town,0,cy,22,485,445,8,trim);
    for(const x of [-225,225])for(const y of [cy-200,cy+200])cityTower(x,y,62,235);
    box(town,0,cy,30,350,320,165,sandstone[1]);box(town,0,cy,195,366,336,12,trim);
    for(const side of [-1,1])for(let j=-4;j<=4;j++)box(town,j*36,cy+side*161,104,12,2,48,'#73583e');
    for(const side of [-1,1])for(let j=-5;j<=5;j++)box(town,j*31,cy+side*165,207,18,17,24,sandstone[0]);
    box(town,0,cy,207,208,195,104,sandstone[0]);box(town,0,cy,311,224,210,10,trim);
    cylinderAt(town,0,cy,321,69,48,sandstone[1],69,16);
    const dome=meshPart(town,sphereGeo,0,cy,369,77,55,77,mat('#a87950'));dome.rotation.y=.2;
    cylinderAt(town,0,cy,424,4,23,'#dfbd82',1,8);
    // Market awnings and banners add a lived-in city silhouette.
    for(const side of [-1,1])for(let j=0;j<6;j++){
      const x=side*(385+j*80),y=front+D*.52-76;
      for(const a of [-1,1])for(const b of [-1,1])box(town,x+a*22,y+b*15,0,3,3,24,'#76563c');
      box(town,x,y,24,48,35,3,j%2?'#b47b51':'#d8b78b');
    }
    }
  }
  if(layout.edgeKeep){
   layout.caves.forEach(l=>gate3D(l,false,0,battlefieldScenery,l.rotation));
   gate3D({...lanes[0],exit:layout.keepTile,color:'#ecd9ab'},true,0,battlefieldScenery,layout.keepRotation);
  }else if(!layout.central){const seen=new Set();lanes.forEach((l,k)=>{gate3D(l,false,k,battlefieldScenery,l.rotation);if(!seen.has(l.exit)){seen.add(l.exit);gate3D(l,true,k,battlefieldScenery,layout.multiKeep?(mapId==='bastions'?0:Math.PI/2):l.rotation+Math.PI)}})}
  else{
   lanes.forEach((l,k)=>gate3D(l,false,mapId==='triad'?0:k%2,battlefieldScenery,l.rotation));
   const objective=new THREE.Group();let [cx,cy]=center(castleCenter);objective.position.set(cx-WX,terrainHeight(cx,cy),cy-WY);battlefieldScenery.add(objective);
   if(mapId==='convergence'){
    cylinderAt(objective,0,0,0,52,5,'#51465e',52,12);cylinderAt(objective,0,0,5,44,4,'#a58a62',44,12);
    for(const r of [30,40]){const ring=new THREE.Mesh(new THREE.TorusGeometry(r,1.6,6,48),new THREE.MeshStandardMaterial({color:'#e9bf65',emissive:'#dca54c',emissiveIntensity:.8}));ring.rotation.x=Math.PI/2;ring.position.y=10;objective.add(ring)}
    const core=new THREE.Mesh(new THREE.OctahedronGeometry(1),new THREE.MeshStandardMaterial({color:'#ffe4a1',emissive:'#e5b44e',emissiveIntensity:1.3}));core.scale.set(19,36,19);core.position.y=49;objective.add(core);
   }else if(abyssActive()&&!['labyrinth','siege'].includes(mapId)){buildAbyssKeep(THREE,objective)}else if(mapId==='labyrinth'){buildLabyrinthSanctuary({THREE,box,stoneWall,cylinderAt,torchAt,roof,meshPart,sphereGeo,mat},objective,lanes);
    for(const i of mapRuins){const [x,y]=center(i);const g=new THREE.Group();g.position.set(x-WX,0,y-WY);battlefieldScenery.add(g);buildLabyrinthRuin({box,stoneWall,rock},g,i)}
   }else{if(mapId==='citadel'&&!abyssActive())objective.scale.set(1.0,1.65,1.0);else objective.scale.set(.85,.80,.85);(mapId==='siege'?buildSiegeFortress:buildCitadel)({THREE,box,stoneWall,cylinderAt,torchAt,banner,turretKeep,roof,crenels},objective,lanes)}
  }
if(mapId==='convergence'){
  // Fallen arcane city surrounds the arena; all scenery stays outside playable ground.
  const safe=(x,y,p=0)=>{if(Math.max(Math.abs(x),Math.abs(y))>worldHalf-100-p)return false;const dx=Math.abs(x/S),dy=Math.abs(y/S),hi=Math.max(dx,dy),lo=Math.min(dx,dy);return hi>C/2+p/S};
  const stone=['#514958','#696170','#817585','#403947'];
  const glow=new THREE.MeshStandardMaterial({color:'#b48aff',emissive:'#8050d9',emissiveIntensity:1.1,roughness:.55});
  for(let j=0;j<420;j++){
    const x=(rand()-.5)*(worldHalf*2-100),y=(rand()-.5)*(worldHalf*2-100);
    if(!safe(x,y,110))continue;
    const h=landHeight(x,y),k=j%7;
    if(k===0){const g=new THREE.Group();g.position.set(x,h,y);g.rotation.y=Math.floor(rand()*4)*Math.PI/2;scenery.add(g);
      box(g,0,0,0,155,105,5,stone[0]);box(g,0,0,5,143,93,4,stone[1]);
      for(const a of [-55,55])for(const b of [-32,32]){const ht=22+rand()*75;cylinderAt(g,a,b,9,12,5,stone[2],11,8);cylinderAt(g,a,b,14,8,ht,stone[1],7,8);if(ht>70)cylinderAt(g,a,b,14+ht,11,5,stone[2],11,8)}
      stoneWall(g,0,38,9,90,13,18+rand()*30,stone[1]);
      if(j%2===0){box(g,0,-32,9,65,12,13,stone[2]);let c=new THREE.Mesh(new THREE.OctahedronGeometry(9),glow);c.position.set(0,29,-32);g.add(c)}
    }else if(k===1){let g=new THREE.Group();g.position.set(x,h,y);g.rotation.y=rand()*Math.PI;scenery.add(g);for(const a of [-34,34]){box(g,a,0,0,25,28,8,stone[0]);stoneWall(g,a,0,8,17,18,62,stone[1])}for(let a=0;a<7;a++){const angle=a*Math.PI/6;const m=box(g,Math.cos(angle)*34,0,70+Math.sin(angle)*34,18,19,16,stone[a%3]);m.rotation.z=angle-Math.PI/2}}
    else if(k===2){box(scenery,x,y,h,45,45,5,stone[0]);cylinderAt(scenery,x,y,h+5,12,18+rand()*50,stone[1],9,8)}
    else if(k===3){let c=new THREE.Mesh(new THREE.OctahedronGeometry(1),glow);c.scale.set(7+rand()*8,18+rand()*20,8);c.position.set(x,h+15,y);c.rotation.z=.18;scenery.add(c)}
    else{for(let a=0;a<3;a++)rock(scenery,x+(rand()-.5)*45,y+(rand()-.5)*45,h+4,8+rand()*15,5+rand()*9,8+rand()*15,stone[(j+a)%4],rand()*6)}
  }
  // Fractured paving near the stepped perimeter instead of grassy banks.
  for(let y=-37;y<=37;y++)for(let x=-37;x<=37;x++){const px=x*S,py=y*S;if(!safe(px,py,24)||Math.max(Math.abs(px),Math.abs(py))>worldHalf-30||Math.max(Math.abs(x),Math.abs(y))>35||rand()<.32)continue;box(scenery,px,py,landHeight(px,py),S-3,S-3,1.4,stone[Math.floor(rand()*stone.length)])}
}else if(mapId==='bastions'){
  // Desert trial-map dressing: sparse angular sandstone and cacti, instanced.
  const desertStone=[0xa98158,0xb88c54,0xcfa56b],u=Math.max(S/2.6,halfField/40.3);
  const clearDesert=(x,y,p)=>{if(Math.max(Math.abs(x),Math.abs(y))<halfField+p||Math.abs(x)<canyonHalfWidth(y)+p)return false;if(y>halfField-p&&y<halfField+25*S+112+p&&Math.abs(x)<65*S/2+p)return false;for(const l of lanes)for(const i of [l.entry,l.exit]){const [a,b]=center(i);if(Math.hypot(x-(a-WX),y-(b-WY))<p+200)return false}return true};
  const items=[[],[],[]],cacti=[];const range=(a,b)=>a+(b-a)*rand();
  for(let j=0;j<1600;j++){const x=range(-worldHalf+3*S,worldHalf-3*S),z=range(-worldHalf+3*S,worldHalf-3*S);if(!clearDesert(x,z,2*S))continue;const y=landHeight(x,z);if(j%5===0)cacti.push({x,y,z,s:range(.65,1.5),r:range(0,6.28)});else{const s=range(.45,1.7);items[j%3].push({x,y,z,s,r:range(0,6.28)});if(j%4===0)for(let k=0;k<3;k++){const xx=x+range(-1.4,1.4)*u,zz=z+range(-1.4,1.4)*u;if(clearDesert(xx,zz,S))items[(j+k)%3].push({x:xx,y:landHeight(xx,zz),z:zz,s:range(.18,.55),r:range(0,6.28)})}}}
  const dummy=new THREE.Object3D();
  function batch(geo,color,list,place){if(!list.length)return;const m=new THREE.InstancedMesh(geo,new THREE.MeshStandardMaterial({color,flatShading:true,roughness:.95}),list.length);list.forEach((p,i)=>{place(p);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix)});m.castShadow=true;m.receiveShadow=true;scenery.add(m);}
  items.forEach((list,k)=>batch(new THREE.DodecahedronGeometry(1,0),desertStone[k],list,p=>{dummy.position.set(p.x,p.y+p.s*u*.42,p.z);dummy.scale.set(p.s*u*1.55,p.s*u*.85,p.s*u*1.24);dummy.rotation.set(0,p.r,0)}));
  batch(new THREE.CylinderGeometry(.22,.29,1,7),0x71814b,cacti,p=>{const h=1.5+p.s;dummy.position.set(p.x,p.y+h*u/2,p.z);dummy.scale.set(u,h*u,u);dummy.rotation.set(0,p.r,0)});
  for(const side of [-1,1]){batch(new THREE.CylinderGeometry(.12,.15,.75,6),0x71814b,cacti,p=>{const h=1.5+p.s;dummy.position.set(p.x+side*.32*u,p.y+h*.57*u,p.z);dummy.scale.setScalar(u);dummy.rotation.set(0,0,-side*.9)});batch(new THREE.CylinderGeometry(.12,.15,.55,6),0x71814b,cacti,p=>{const h=1.5+p.s;dummy.position.set(p.x+side*.58*u,p.y+h*.75*u,p.z);dummy.scale.setScalar(u);dummy.rotation.set(0,0,0)});}
  // Ruined sandstone terraces and angular mesa crowns on the non-playable perimeter.
  for(const side of [-1,1])for(const t of [-.72,-.12,.55]){
    const x=side*(halfField+(worldHalf-halfField)*.57),z=t*halfField,r=S*2.3;
    if(!clearDesert(x,z,r+S))continue;
    const h=landHeight(x,z);
    for(let k=0;k<3;k++){const radius=r*(1-k*.18);cylinderAt(scenery,x,z,h-12+k*S*.42,radius,S*.48,['#a98256','#b88c54','#cfa56b'][k],radius*.91,7)}
    for(let k=0;k<4;k++){const a=k*1.57+side*.4,xx=x+Math.cos(a)*r*.75,zz=z+Math.sin(a)*r*.75;rock(scenery,xx,zz,landHeight(xx,zz)+S*.23,S*.95,S*.78,S*.83,desertStone[k%3],a)}
    const sx=x-side*r*1.3;for(let k=0;k<5;k++){const xx=sx+side*k*S*.22,hh=landHeight(xx,z);box(scenery,xx,z,hh-4,S*.24,S*1.15,8+k*2,'#c2a77b')}
    for(const dz of [-S*.52,S*.52]){const xx=x-side*r*.58,zz=z+dz,hh=landHeight(xx,zz);box(scenery,xx,zz,hh,S*.38,S*.38,S*.17,'#b28c5c');cylinderAt(scenery,xx,zz,hh+S*.17,S*.13,S*(.8+(dz>0?.4:0)),'#c7ae82',S*.11,7)}
  }
}else if(abyssActive()){buildAbyssDungeon({THREE,scenery,halfField,worldHalf,box,rock,stoneWall,cylinderAt,mat,clearOfEndpoints,landHeight})}else if(!sharedFrontier){createForest({THREE,halfField,tileWidth,worldHalf,landHeight,clearOfEndpoints,riverClear,cylinder,pineGeo,sphereGeo,rockGeo,mat,scenery});
if(mapId!=='crossing'&&mapId!=='bastions'&&mapId!=='convergence')createTrialRiver();}
  if(abyssActive()&&standardIsland)buildAbyssV12Stairs(THREE,scenery,{half:halfField,edge:worldHalf,unit:S,landHeight,clear:clearOfEndpoints,seed:817+abyssTier*97});
  updateOuterRealm=sharedFrontier?()=>sharedFrontier.tick(performance.now()):createOuterRealm(THREE,scenery,{halfField,worldHalf,landHeight,clearOfEndpoints,riverClear,layout,integratedRidge});
  // Merge stationary masonry and other scenery by shared material: far fewer draw calls.
  function batchScenery(root){
    root.updateMatrixWorld(true);const buckets=new Map(),remove=[];
    root.traverse(obj=>{if(!obj.isMesh||obj.isInstancedMesh||obj.userData.portalDynamic||!obj.geometry||Array.isArray(obj.material))return;if(obj===forestGround||obj===meadow||obj.geometry===landscapeGeo||obj.material.vertexColors)return;
      let geo=obj.geometry.index?obj.geometry.toNonIndexed():obj.geometry.clone();geo.applyMatrix4(obj.matrixWorld);
      const p=geo.getAttribute('position'),n=geo.getAttribute('normal'),uv=geo.getAttribute('uv');if(!p||!n){geo.dispose();return}
      let key=obj.material,buf=buckets.get(key);if(!buf){buf={p:[],n:[],uv:[],shadow:false};buckets.set(key,buf)}buf.shadow ||= obj.castShadow;
      for(let j=0;j<p.count;j++){buf.p.push(p.getX(j),p.getY(j),p.getZ(j));buf.n.push(n.getX(j),n.getY(j),n.getZ(j));buf.uv.push(uv?uv.getX(j):0,uv?uv.getY(j):0)}geo.dispose();remove.push(obj)
    });
    for(let obj of remove)obj.parent.remove(obj);
    for(let [material,buf] of buckets){let geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(buf.p,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(buf.n,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(buf.uv,2));geo.computeBoundingSphere();let m=new THREE.Mesh(geo,material);m.castShadow=buf.shadow;m.receiveShadow=true;root.add(m)}
  }
  batchScenery(scenery);batchScenery(battlefieldScenery);

return terrain;
}

// Biome-specific atmospheric scenery. Purely decorative, never modifies map cells.
function createOuterRealm(T,parent,{halfField,worldHalf,landHeight,clearOfEndpoints,riverClear,layout,integratedRidge}){
 const abyss=abyssActive(),desert=mapId==='bastions',arcane=mapId==='convergence',ruins=mapId==='labyrinth'||mapId==='siege',crossing=mapId==='crossing';
 const palette=abyss?[abyssArtTheme().stone,abyssArtTheme().rock,abyssArtTheme().glow]:desert?[0xc3a16b,0x986039,0xc4aa85]:arcane?[0x61576d,0x35303f,0x9a83c1]:ruins?[0x62665e,0x40453e,0x909d8c]:[0x627e48,0x69533f,0xa6b9b4];
 const top=new T.Color(palette[0]),stone=new T.Color(palette[1]),fog=new T.Color(palette[2]),border=worldHalf-halfField;
 const u=S,group=new T.Group();parent.add(group);let seed=613+C*31+(abyss?abyssTier*117:0);const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296},R=(a,b)=>a+(b-a)*rnd();
 const fragments=[],clouds=[],time={value:0};
 const material=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.96,side:T.DoubleSide});
 function surface(p,col){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();const o=new T.Mesh(g,material);o.userData.portalDynamic=true;o.receiveShadow=true;return o}
 function tri(p,col,a,b,c,color){p.push(...a,...b,...c);for(let i=0;i<3;i++)col.push(color.r,color.g,color.b)}
 // Keep hills well clear of every endpoint, riverbank, and the existing desert city.
 const endpoint=(x,z,r)=>{if(!clearOfEndpoints(x,z,r))return false;for(const l of [...lanes,...(layout.caves||[])])for(const i of [l.entry,l.exit]){if(i==null)continue;const [a,b]=center(i);if(Math.hypot(x-(a-WX),z-(b-WY))<r+3.2*u)return false}return true};
 const sites=[];
 const ridgeHeight=integratedRidge;
 if(!ridgeHeight&&!desert)for(let side=0;side<4;side++)for(let k=0;k<3;k++){
  if(desert&&side===2)continue;const t=(k-1)*halfField*.68+R(-.1,.1)*halfField,d=halfField+border*.55,r=Math.min(border*.30,u*R(2.0,3.5)),x=side===0?t:side===1?d:side===2?-t:-d,z=side===0?-d:side===1?t:side===2?d:-t;
  if(r<u*.8||!endpoint(x,z,r)||(!abyss&&!arcane&&!riverClear(x,z,r+u*.5)))continue;
  if(desert&&Math.abs(x)<localCanyonLimit(z,r))continue;
  if(sites.some(s=>Math.hypot(s.x-x,s.z-z)<s.r+r+u))continue;sites.push({x,z,r});
  const p=[],col=[],rows=[],n=16,h=r*R(.65,1.2)*(desert?1.05:1);
  for(let j=0;j<=4;j++){const t=j/4,ring=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2,rr=(1-t*.93)*(1+.12*Math.sin(a*5+x/u)+.07*Math.sin(a*7+z/u)),xx=x+Math.cos(a)*r*rr,zz=z+Math.sin(a)*r*rr;ring.push([xx,landHeight(xx,zz)-.8+Math.sin(t*Math.PI/2)*h*(.9+.1*Math.sin(a*3+t*4)),zz])}rows.push(ring)}
  for(let j=0;j<4;j++)for(let i=0;i<n;i++){const k=(i+1)%n,c=top.clone().lerp(stone,j*.13+R(.04,.20)).multiplyScalar(R(.84,1.13));tri(p,col,rows[j][i],rows[j+1][i],rows[j][k],c);tri(p,col,rows[j][k],rows[j+1][i],rows[j+1][k],c)}
  for(let i=0;i<n;i++)tri(p,col,rows[4][i],[x,landHeight(x,z)+h*.93,z],rows[4][(i+1)%n],stone.clone().lerp(top,.55));const o=surface(p,col);o.castShadow=true;group.add(o);
 }
 function localCanyonLimit(z,r){return 9*u+r+80}
 // Permanent detached cliff chips on every map, with closely grouped small shards.
 const count=desert?12:abyss||arcane?8:6;
 for(let k=0;k<count;k++){const a=(k+.25)/count*Math.PI*2+R(-.12,.12),dx=Math.cos(a),dz=Math.sin(a),r=worldHalf/Math.max(Math.abs(dx),Math.abs(dz));
 const normal=!abyss&&!arcane,clusterShift=R(-.65,.65)*u;
 for(let j=0;j<3;j++){
 const w=u*(desert?1.9:1)*(j===0?R(1.55,2.8):j===1?R(.72,1.25):R(.35,.75)),dist=r+(j===0?2.1:2.5+j*.85)*u+w*.65;
 const tangent=clusterShift+(j===0?0:(j%2?1:-1)*(1.2+j*.35)*u),x=dx*dist-dz*tangent,z=dz*dist+dx*tangent;
 // Clamp the whole slab beyond the island edge, including irregular edge variation.
 const bound=worldHalf+u*1.25+w*.65,adjust=Math.max(1,bound/Math.max(Math.abs(x),Math.abs(z))),xx=x*adjust,zz=z*adjust;
 const p=[],col=[],rows=[],n=9,h=w*R(.65,1.3);
 for(let q=0;q<4;q++){let row=[];for(let t=0;t<n;t++){let angle=t/n*6.283,rr=[1,.98,.76,.38][q]*R(.84,1.14);row.push([Math.cos(angle)*w*.5*rr,-[0,.14,.52,.87][q]*h+R(-.055,.055)*h,Math.sin(angle)*w*.47*rr])}rows.push(row)}
 for(let t=0;t<n;t++){let m=(t+1)%n;tri(p,col,[0,.045*h,0],rows[0][m],rows[0][t],top.clone().multiplyScalar(R(.87,1.08)));for(let q=0;q<3;q++){const cc=(q===0&&normal?top.clone().lerp(stone,desert?.48:.66):stone.clone()).multiplyScalar(R(.76,1.12));tri(p,col,rows[q][t],rows[q+1][t],rows[q][m],cc);tri(p,col,rows[q][m],rows[q+1][t],rows[q+1][m],cc)}tri(p,col,[0,-h,0],rows[3][t],rows[3][m],stone)}
 const o=surface(p,col),y=-(desert?2.4:1.1)*u-R(0,1.65)*u-j*u*.7;o.position.set(xx,y,zz);group.add(o);fragments.push({o,y,phase:R(0,6.28),amp:u*R(.06,.19),speed:R(.10,.23),yaw:R(0,6.28),primary:j===0});
 }}
 // Shared noise shader on world-space horizontal fog wisps, safely below the playing surface.
 const fogMat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{time,tint:{value:fog},strength:{value:abyss?.35:arcane?.17:desert?.12:.13}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 v;uniform float time;uniform vec3 tint;uniform float strength;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
 float fbm(vec2 p){float n=0.,a=.5;for(int i=0;i<4;i++){n+=a*noise(p);p=p*2.03+vec2(13.1,7.7);a*=.5;}return n;}
 void main(){vec2 p=(v-.5)*2.;float mask=pow(max(0.,1.-dot(p,p)),1.7);float n=fbm(v*vec2(6.,3.)+vec2(time*.035,-time*.018));float w=smoothstep(.28,.76,n);gl_FragColor=vec4(tint*(.38+w*.34),mask*w*strength);
 #include <colorspace_fragment>
 }`});
 for(let k=0;k<(abyss||arcane?16:10);k++){const a=k*2.39996,dx=Math.cos(a),dz=Math.sin(a),r=(worldHalf+2.5*u)/Math.max(Math.abs(dx),Math.abs(dz))+R(0,4)*u,x=dx*r,z=dz*r,y=-u*R(1.8,5.5)-(desert?100:0),o=new T.Mesh(new T.PlaneGeometry(u*R(5,10),u*R(3,6)),fogMat);o.rotation.x=-Math.PI/2;o.position.set(x,y,z);o.userData.portalDynamic=true;group.add(o);clouds.push({o,x,z,phase:R(0,6.28)})}
 // Leafless trunks only for Abyssal terrain; ordinary maps retain their existing vegetation.
 if(abyss&&!desert&&!arcane){const bark=new T.MeshStandardMaterial({color:0x493e50,roughness:1,flatShading:true});const V=(x,y,z)=>new T.Vector3(x,y,z);for(let side=0;side<4;side++)for(let j=0;j<2;j++){const t=(j?1:-1)*halfField*.45,d=halfField+border*.26,x=side===0?t:side===1?d:side===2?-t:-d,z=side===0?-d:side===1?t:side===2?d:-t;if(!endpoint(x,z,u)||sites.some(s=>Math.hypot(s.x-x,s.z-z)<s.r+u))continue;const g=new T.Group();g.position.set(x,landHeight(x,z),z);g.rotation.y=R(0,6.28);g.scale.setScalar(u*.43);group.add(g);function limb(a,b,r1,r2){const v=b.clone().sub(a),m=new T.Mesh(new T.CylinderGeometry(r2,r1,v.length(),5),bark);m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());m.castShadow=true;g.add(m)}limb(V(0,0,0),V(.2,2,0),.3,.19);limb(V(.2,2,0),V(-.2,4.6,.1),.19,.025);for(let k=0;k<5;k++){const a=k*1.256,y=R(1.4,3.2),b=V(Math.cos(a)*.8,y+.5,Math.sin(a)*.8);limb(V(0,y,0),b,.12,.065);limb(b,V(b.x*1.6,y+1.5,b.z*1.6),.065,.012)}}}
 return ()=>{const s=performance.now()*.001;time.value=s;const detail=graphicsSettings().scenery;for(let i=0;i<fragments.length;i++){const f=fragments[i];f.o.visible=f.primary||i%3===1&&detail>=.65||detail>=1;f.o.position.y=f.y+Math.sin(s*f.speed+f.phase)*f.amp;f.o.rotation.y=f.yaw+Math.sin(s*.08+f.phase)*.10;f.o.rotation.z=Math.sin(s*.12+f.phase)*.035}for(let i=0;i<clouds.length;i++){const p=clouds[i];p.o.visible=detail>.35&&i<Math.ceil(clouds.length*detail);p.o.position.x=p.x+Math.sin(s*.06+p.phase)*u*.5;p.o.position.z=p.z+Math.cos(s*.05+p.phase)*u*.4}};
}

function buildIntegratedAbyssTop(T,parent,{rim,half,unit,base,clear,slate,dark,seed=713}){
 if(globalThis.AetherisWorld&&new URLSearchParams(location.search).get('world')!=='legacy')return globalThis.AetherisWorld.buildIntegratedAbyssTop(T,parent,{rim,half,unit,base,clear,slate,dark,seed});
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296},R=(a,b)=>a+(b-a)*rand(),clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
 const n=rim.length,rows=19,grid=[],positions=[],colors=[],triangles=[],top=new T.Color(slate),rock=new T.Color(dark);
 const peaks=Array.from({length:12},(_,i)=>({a:(i+R(-.28,.28))*Math.PI*2/12,h:R(.35,.72),w:R(.20,.38),r:R(.57,.80)}));
 const angle=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
 for(let j=0;j<=rows;j++){let row=[];for(let i=0;i<n;i++){const [ex,ez]=rim[i],rad=Math.max(Math.abs(ex),Math.abs(ez)),t=j/rows,inner=half/rad,x=ex*(inner+(1-inner)*t),z=ez*(inner+(1-inner)*t),a=Math.atan2(z,x),width=rad-half;
 let h=0;for(const p of peaks){const k=Math.max(0,1-Math.abs(angle(a,p.a))/p.w),r=Math.max(0,1-Math.abs(t-p.r)/.48);h=Math.max(h,p.h*width*Math.pow(k,1.3)*Math.pow(r,1.2))}
 let clearance=clear(x,z,unit*.6)?1:0;if(clearance&&!clear(x,z,unit*1.4))clearance=.30;
 h*=smooth((t-.10)/.35)*smooth((1-t)/.18)*clearance;const step=unit*.65;h=Math.floor(h/step)*step+(h%step)*.38;h*=.85+.15*Math.sin(a*37+t*16);
 if(j===0||j===rows)h=0;row.push([x,base+h,z])}grid.push(row)}
 function tri(a,b,c){const u=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),v=new T.Vector3(c[0]-a[0],c[1]-a[1],c[2]-a[2]);let normal=u.cross(v);if(normal.y<0){const tmp=b;b=c;c=tmp;normal.negate()}normal.normalize();const col=top.clone().lerp(rock,Math.min(.76,(1-normal.y)*.85)).multiplyScalar(R(.86,1.12));positions.push(...a,...b,...c);for(let k=0;k<3;k++)colors.push(col.r,col.g,col.b);triangles.push([a,b,c])}
 for(let j=0;j<rows;j++)for(let i=0;i<n;i++){const k=(i+1)%n;tri(grid[j][i],grid[j+1][i],grid[j][k]);tri(grid[j][k],grid[j+1][i],grid[j+1][k])}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.95}));mesh.castShadow=true;mesh.receiveShadow=true;mesh.userData.portalDynamic=true;parent.add(mesh);
 // Sample the actual rendered triangles so scenery is never positioned on an imaginary slope.
 return (x,z)=>{if(Math.max(Math.abs(x),Math.abs(z))<=half)return 0;for(const [a,b,c] of triangles){const den=(b[2]-c[2])*(a[0]-c[0])+(c[0]-b[0])*(a[2]-c[2]);if(Math.abs(den)<1e-9)continue;const u=((b[2]-c[2])*(x-c[0])+(c[0]-b[0])*(z-c[2]))/den,v=((c[2]-a[2])*(x-c[0])+(a[0]-c[0])*(z-c[2]))/den,w=1-u-v;if(Math.min(u,v,w)>=-1e-7)return Math.max(0,u*a[1]+v*b[1]+w*c[1]-base)}return 0};
}

function buildAbyssV13Fissures(T,parent,{half,edge,unit,landHeight,clear,rim,low,base,accent,seed}){
 const scale=unit/2,count=Math.max(4,Math.ceil(half/unit/5));let state=seed>>>0;const rnd=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296},R=(a,b)=>a+(b-a)*rnd();
 function safe(x,z,p){const d=Math.max(Math.abs(x),Math.abs(z));return d>half+Math.max(p*scale,.8*scale)&&d<edge-2*scale&&clear(x,z,p*scale)}
// Fractured stone: black seam, hot irregular core and graded violet spill.
const layers={seam:{p:[],uv:[]},spill:{p:[],uv:[]},core:{p:[],uv:[]}};
const up=new T.Vector3(0,1,0),violet=new T.Color(accent);
function strip(layer,a,b,w1,w2,n,offset){const v=new T.Vector3(...b).sub(new T.Vector3(...a));if(v.lengthSq()<1e-8)return;const s=v.cross(n).normalize();const p=(q,w,sign)=>[q[0]+s.x*w*sign+n.x*offset*scale,q[1]+s.y*w*sign+n.y*offset*scale,q[2]+s.z*w*sign+n.z*offset*scale];layer.p.push(...p(a,w1,-1),...p(b,w2,-1),...p(a,w1,1),...p(a,w1,1),...p(b,w2,-1),...p(b,w2,1));layer.uv.push(0,0,0,1,1,0,1,0,0,1,1,1)}
function crack(pts,width,n){const widths=pts.map((_,k)=>width*scale*(.65+.65*rnd())*(.35+.65*Math.sin(Math.PI*(k+.5)/pts.length)));for(let k=1;k<pts.length;k++){const a=pts[k-1],b=pts[k],w=widths[k-1],v=widths[k];strip(layers.seam,a,b,w*2.5,v*2.5,n,0);strip(layers.spill,a,b,w*10,v*10,n,.012);strip(layers.core,a,b,w,v,n,.022)}}
function groundCrack(x,z,dx,dz,length,width,branch=true){let pts=[];for(let k=0;k<=Math.ceil(length/.43);k++){if(!safe(x,z,.45))break;pts.push([x,landHeight(x,z)+.065*scale,z]);x+=(dx*.43+R(-.19,.19))*scale;z+=(dz*.43+R(-.19,.19))*scale}if(pts.length<2)return;crack(pts,width,up);if(branch&&pts.length>5){for(const sign of [-1,1]){const p=pts[Math.floor(pts.length*R(.3,.65))];groundCrack(p[0],p[2],dx*.35-dz*.8*sign,dz*.35+dx*.8*sign,length*.38,width*.43,false)}}}
for(let side=0;side<4;side++)for(let k=0;k<count;k++){const t=-half+7*scale+k*(half*2-14*scale)/(count-1)+R(-3,3)*scale,d=half+(edge-half)*R(.25,.62),x=side===0?t:side===1?d:side===2?-t:-d,z=side===0?-d:side===1?t:side===2?d:-t;groundCrack(x,z,side%2?R(-.4,.4):R(.7,1),side%2?R(.7,1):R(-.4,.4),R(6,11),R(.07,.13))}
for(let i=0;i<rim.length;i++){if(rnd()>.19)continue;const j=(i+1)%rim.length,a=new T.Vector3(rim[i][0],base,rim[i][1]),b=new T.Vector3(rim[j][0],base,rim[j][1]),d=new T.Vector3(...low[i]);const n=b.clone().sub(a).cross(d.clone().sub(a)).normalize();if(n.dot(new T.Vector3(a.x,0,a.z))<0)n.negate();const point=(s,t)=>a.clone().multiplyScalar(1-s-t).addScaledVector(b,s).addScaledVector(d,t).addScaledVector(n,.09*scale).toArray();const pts=[];for(let k=0;k<13;k++){let t=.015+k*.073;pts.push(point(Math.min(.97-t,.10+rnd()*.28),t))}crack(pts,R(.09,.18),n);crack([pts[3],point(.045,.35),point(.09,.48),point(.025,.62)],.06,n);if(i%3===0){let x=rim[i][0]*.94,z=rim[i][1]*.94;groundCrack(x,z,-Math.sign(x)*.45,-Math.sign(z)*.45,5,.10)}}
const fissureGroup=new T.Group();parent.add(fissureGroup);
function fissureMesh(layer,m,order){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(layer.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(layer.uv,2));const o=new T.Mesh(g,m);o.renderOrder=order;o.userData.portalDynamic=true;fissureGroup.add(o);return o}
fissureMesh(layers.seam,new T.MeshBasicMaterial({color:0x180b21,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1}),1);
const haloMat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{tint:{value:violet},strength:{value:.65}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform vec3 tint;uniform float strength;void main(){float d=abs(v.x-.5)*2.;float a=exp(-d*d*8.)*(1.-smoothstep(.65,1.,d));gl_FragColor=vec4(tint,a*strength);}'});
const haloMesh=fissureMesh(layers.spill,haloMat,2);haloMesh.onBeforeRender=()=>{haloMat.uniforms.strength.value=.62+.08*Math.sin(performance.now()*.0008)};
const coreMat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{tint:{value:violet}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform vec3 tint;void main(){float d=abs(v.x-.5)*2.;vec3 c=mix(tint*1.4,vec3(.96,.72,1.),pow(1.-d,2.));gl_FragColor=vec4(c,1.);}'});
fissureMesh(layers.core,coreMat,3);
}
function buildAbyssV12Stairs(T,parent,{half,edge,unit,landHeight,clear,seed}){
 const s=unit/2,run=.64*s,rise=.29*s,width=3.2*s,count=5;
 let state=seed>>>0;const rand=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296};
 const mats=[0x655c70,0x595164,0x706579,0x514858].map(color=>new T.MeshStandardMaterial({color,roughness:.95,flatShading:true}));
 const g=new T.Group();parent.add(g);const geo=new T.BoxGeometry(1,1,1);
 function block(root,x,y,z,w,h,d,m){const o=new T.Mesh(geo,mats[m%4]);o.position.set(x,y,z);o.scale.set(w,h,d);o.castShadow=true;o.receiveShadow=true;root.add(o);return o}
 for(let side=0;side<4;side++){let placed=false;for(const frac of [.48,-.48,.70,-.70]){if(placed)break;const t=half*frac,d=half+(edge-half)*.55,x=side===0?t:side===1?d:side===2?-t:-d,z=side===0?-d:side===1?t:side===2?d:-t,rot=[-Math.PI/2,Math.PI,Math.PI/2,0][side],len=(count*run+2*s),samples=[];let ok=true;for(let k=0;k<=count+3;k++)for(const across of [-width/2,0,width/2]){const along=k*run,wx=x+Math.sin(rot)*along+Math.cos(rot)*across,wz=z+Math.cos(rot)*along-Math.sin(rot)*across,dist=Math.max(Math.abs(wx),Math.abs(wz));if(dist<half+unit*.3||dist>edge-unit*.65||!clear(wx,wz,unit*.5))ok=false;samples.push(landHeight(wx,wz))}if(!ok)continue;
 const root=new T.Group();root.position.set(x,0,z);root.rotation.y=rot;g.add(root);const base=Math.max(...samples)+.06*s,bottom=Math.min(...samples)-.25*s;
 for(let k=0;k<count;k++){const top=base+(k+1)*rise,h=top-bottom;const o=block(root,0,top-h/2,k*run,width,h,run+.07*s,k);o.rotation.y=(rand()-.5)*.04;for(let j=0;j<3;j++)block(root,(j-1)*width/3,top+.025*s,k*run,width/3-.035*s,.055*s,run-.055*s,k+j+1)}
 const top=base+count*rise,h=top-bottom;block(root,0,top-h/2,count*run+.65*s,width+.65*s,h,1.9*s,1);for(const k of [-1,1])block(root,k*(width/2+.28*s),top-.45*s,count*run+.5*s,.48*s,1.35*s,1.5*s,3);placed=true;
 }}
}
