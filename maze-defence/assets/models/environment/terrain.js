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
    color.set(grassPalette[0]);if(abyssActive())color.lerp(new THREE.Color(abyssArtTheme().stone),.12).multiplyScalar(1+patch*.025);color.multiplyScalar(.92+((Math.imul((i+1)^((i+1)>>>7),1597334677)>>>0)%1000)/1000*.13);if(runeAt(i))color.lerp(new THREE.Color(runeAt(i).color),.35);if(mapLayouts[mapId].water?.has(i))color.set('#315b77');else if(mapLayouts[mapId].bridges?.has(i))color.set('#b8a17e');if(mapId==='convergence')color.set(convergenceTileColor(i));if(mapId==='bastions'&&mapLayouts[mapId].outcrops.has(i))color.set('#a98256');tiles.setColorAt(i,color);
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
  function landHeight(x,y){
    if(mapId==='bastions'){const d=Math.abs(x),w=canyonHalfWidth(y),edge=Math.max(Math.abs(x),Math.abs(y))-halfField;const high=-3+smooth(50,420,edge)*(40+35*Math.sin(x*.005)*Math.cos(y*.006));return -220+(high+220)*smooth(115,w-6,d)}
    if(mapId==='convergence'){const edge=Math.max(Math.abs(x),Math.abs(y))-halfField;return -3+smooth(60,420,edge)*(12+18*Math.sin(x*.004)*Math.cos(y*.005))}
    if(!['bastions','crossing','convergence'].includes(mapId))return -2.2+(integratedRidge?integratedRidge(x,y):0);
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
  function desertRim(x,z){const fade=Math.max(0,Math.min(1,(Math.max(Math.abs(x),Math.abs(z))-halfField)/(worldHalf-halfField)));const wave=t=>S*(.48*Math.sin(t/S*.19)+.23*Math.sin(t/S*.47));return [x+Math.sign(x)*wave(z)*fade*Math.pow(Math.abs(x)/worldHalf,8),z+Math.sign(z)*wave(x)*fade*Math.pow(Math.abs(z)/worldHalf,8)];}
  const standardIsland=!['bastions','crossing','convergence'].includes(mapId);
  let forestGround=null,landscapeGeo=null,integratedRidge=null;
  if(standardIsland){
    let seed=173;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296},range=(a,b)=>a+(b-a)*rnd();
    const rim=[],u=S/2.6,steps=Math.max(24,Math.round(C*.8));
    for(let side=0;side<4;side++)for(let i=0;i<steps;i++){let p=-worldHalf+2*worldHalf*i/steps,v=worldHalf+range(abyssActive()?-2.4:-1.1,abyssActive()?1.8:1.1)*u;rim.push(side===0?[p,-v]:side===1?[v,p]:side===2?[-p,v]:[-v,-p]);}
    const cliff=[],colors=[],shades=abyssActive()?[abyssArtTheme().rock,abyssArtTheme().stone,0x17151e,0x2a2633,0x100f17]:[0x805334,0x936641,0x765039,0xa4774c,0x694731];
    const low=rim.map(([x,z])=>{const k=abyssActive()?range(.79,.94):.96;return [x*k,abyssActive()?-S*range(4.8,8.5):(-7-range(0,1.4))*u,z*k]});
    function tri(a,b,c,col){cliff.push(...a,...b,...c);const k=new THREE.Color(col);for(let j=0;j<3;j++)colors.push(k.r,k.g,k.b)}
    for(let i=0;i<rim.length;i++){const j=(i+1)%rim.length,a=[rim[i][0],-2.2,rim[i][1]],b=[rim[j][0],-2.2,rim[j][1]];tri(a,low[i],b,shades[Math.floor(rnd()*5)]);tri(b,low[i],low[j],shades[Math.floor(rnd()*5)]);tri([0,abyssActive()?-S*9:-8*u,0],low[j],low[i],abyssActive()?0x16121c:0x694731);tri([0,-2.2,0],b,a,abyssActive()?abyssArtTheme().stone:0x55783c);}
    const cg=new THREE.BufferGeometry();cg.setAttribute('position',new THREE.Float32BufferAttribute(cliff,3));cg.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));cg.computeVertexNormals();forestGround=new THREE.Mesh(cg,new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,side:THREE.DoubleSide,roughness:.95}));forestGround.receiveShadow=true;scenery.add(forestGround);
    if(abyssActive()){
      const art=abyssArtTheme(),kit=createAbyssEnvironmentKit(THREE,{slate:art.stone,dark:art.rock,accent:art.glow,seed:613+C*31+abyssTier*117});
      integratedRidge=()=>0;
      scenery.add(assembleAbyssMassifs(THREE,kit,{half:halfField,edge:worldHalf,unit:S,ground:()=>-2.2,seed:613+C*31+abyssTier*117,clear:(x,z,r)=>{if(!clearOfEndpoints(x,z,r))return false;for(const l of [...lanes,...(layout.caves||[])])for(const i of [l.entry,l.exit]){if(i==null)continue;const [a,b]=center(i);if(Math.hypot(x-(a-WX),z-(b-WY))<r+3*S)return false}return true}}));
      // Emissive cracks cling to the triangular cliff faces; no geometry above playable tiles.
      const veins=[];for(let i=0;i<rim.length;i++){if(rnd()>.42)continue;const j=(i+1)%rim.length,a=[rim[i][0],-2.2,rim[i][1]],b=[rim[j][0],-2.2,rim[j][1]],d=low[i];const pt=(s,t)=>[a[0]*(1-s-t)+b[0]*s+d[0]*t,a[1]*(1-s-t)+b[1]*s+d[1]*t,a[2]*(1-s-t)+b[2]*s+d[2]*t];let prev=pt(.31,.08);for(let k=1;k<=5;k++){const t=.08+k*.14,s=Math.min(.92-t,.20+rnd()*.12);const q=pt(s,t);const w=S*.025,dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz)||1;const off=(v,sign)=>[v[0]*1.002+dx/len*w*sign,v[1]+.15,v[2]*1.002+dz/len*w*sign];veins.push(...off(prev,-1),...off(q,-1),...off(prev,1),...off(prev,1),...off(q,-1),...off(q,1));prev=q}}
      if(veins.length){const vg=new THREE.BufferGeometry();vg.setAttribute('position',new THREE.Float32BufferAttribute(veins,3));const vm=new THREE.Mesh(vg,new THREE.MeshBasicMaterial({color:abyssArtTheme().glow,side:THREE.DoubleSide}));vm.userData.portalDynamic=true;scenery.add(vm)}
    }
  }else{
  landscapeGeo=new THREE.PlaneGeometry(worldHalf*2,worldHalf*2,mapId==='bastions'?200:144,mapId==='bastions'?200:144);landscapeGeo.rotateX(-Math.PI/2);
  const landPos=landscapeGeo.getAttribute('position'),landCols=[];
  const landPalette=(abyssActive()?Array(4).fill(abyssFloor.ground):mapId==='convergence'?['#302a3a','#45404d','#59515f','#706575']:mapId==='bastions'?['#bfa06b','#bfa06b','#bfa06b','#bfa06b']:['#55783c','#55783c','#55783c','#55783c']).map(c=>new THREE.Color(c));
  const bankSoil=new THREE.Color(mapId==='bastions'?'#9b7556':abyssActive()?abyssFloor.stone:'#898a68');
  for(let q=0;q<landPos.count;q++){
    let x=landPos.getX(q),y=landPos.getZ(q),h=landHeight(x,y);if(mapId==='bastions'){const p=desertRim(x,y);landPos.setX(q,p[0]);landPos.setZ(q,p[1]);}landPos.setY(q,h);
    let v=Math.sin(x*.006)*Math.cos(y*.009)+Math.sin((x+y)*.013)*.4;
    let f=Math.max(0,Math.min(2.999,1.45+v*1.15)),idx=Math.floor(f);
    let c=landPalette[idx].clone().lerp(landPalette[idx+1],f-idx);
    let bank=1-smooth(localRiverWidth(x,y)+2,localRiverWidth(x,y)+26,riverDistance(x,y));
    if(mapId!=='convergence')c.lerp(bankSoil,bank*.72);landCols.push(c.r,c.g,c.b);
  }
  landscapeGeo.setAttribute('color',new THREE.Float32BufferAttribute(landCols,3));landscapeGeo.computeVertexNormals();
  forestGround=new THREE.Mesh(landscapeGeo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1}));forestGround.receiveShadow=true;scenery.add(forestGround);

// Floating island walls follow the actual terrain edge, including the canyon and river cut.
// No gameplay tiles, heights, lane endpoints or reserved cells are modified.
const cliffPos=[],cliffCol=[];
const cliffPalette=(mapId==='bastions'?['#a66f40','#c08b50','#986039','#875633']:mapId==='convergence'||abyssActive()?['#393342','#504559','#605269','#302b3a']:['#594331','#70523b','#846348','#493b31']).map(x=>new THREE.Color(x));
const cliffDepth=mapId==='bastions'?310:Math.max(135,4*S);
function cliffTri(a,b,d,k){cliffPos.push(...a,...b,...d);const col=cliffPalette[k%4];for(let j=0;j<3;j++)cliffCol.push(col.r,col.g,col.b)}
const edgeSteps=Math.ceil(worldHalf*2/Math.max(S*2,55));
for(let side=0;side<4;side++)for(let j=0;j<edgeSteps;j++){
 const u=-worldHalf+2*worldHalf*j/edgeSteps,v=-worldHalf+2*worldHalf*(j+1)/edgeSteps;
 const xy=t=>side===0?[t,-worldHalf]:side===1?[worldHalf,t]:side===2?[-t,worldHalf]:[-worldHalf,-t];
 const [ax,az]=xy(u),[bx,bz]=xy(v),ay=landHeight(ax,az),by=landHeight(bx,bz);
 const [px,pz]=mapId==='bastions'?desertRim(ax,az):[ax,az],[qx,qz]=mapId==='bastions'?desertRim(bx,bz):[bx,bz];const a=[px,ay,pz],b=[qx,by,qz],m1=[px*.986,-cliffDepth*.52,pz*.986],m2=[qx*.986,-cliffDepth*.52,qz*.986],d1=[px*.965,-cliffDepth-8*Math.sin(j*1.7),pz*.965],d2=[qx*.965,-cliffDepth-8*Math.sin((j+1)*1.7),qz*.965];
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
 // Cave built into a substantial rock hill, with biome-specific rock colours and closed rear.
const caveZ=-48.3,caveFront=-43.0;
const colorsRock=abyss?(desert?[0x67515c,0x78616b,0x8b717b,0x4e3d4b,0x705662]:[0x474351,0x575062,0x6a6176,0x393543,0x51495e]):desert?[0xa98256,0xb69263,0xc3a377,0x8d6948,0xb08a60]:[0x626b61,0x747b6e,0x85897a,0x515952,0x697266];
const caveStone=colorsRock.map(mat),caveDark=new T.MeshBasicMaterial({color:0x131410,side:T.DoubleSide});
const inner=[[-2.05,0],[-2.15,1.65],[-1.75,3.0],[-.65,3.8],[.72,3.65],[1.8,2.9],[2.15,1.5],[2.05,0]];
const outer=[[-4.9,0],[-5.1,2.4],[-4.0,4.8],[-2.0,6.1],[.9,6.4],[3.9,4.8],[5.1,2.4],[5.0,0]];
const cv=[],cc=[];function caveTri(a,b,d,color){cv.push(...a,...b,...d);const k=new T.Color(color);for(let j=0;j<3;j++)cc.push(k.r,k.g,k.b)}
const front=inner.map(([x,y],i)=>[x,y,caveFront+.14*Math.sin(i*2)]),rimRock=outer.map(([x,y],i)=>[x,y,caveFront-1.1-.5*Math.sin(i*3)]),rear=outer.map(([x,y],i)=>[x*.85,y*.85,-52.3+.25*Math.sin(i)]),tunnel=inner.map(([x,y])=>[x*.77,y*.78,caveZ-.6]);
for(let i=0;i<7;i++){const j=i+1;const col=colorsRock[i%5];caveTri(front[i],rimRock[i],rimRock[j],col);caveTri(front[i],rimRock[j],front[j],colorsRock[(i+1)%5]);caveTri(rimRock[i],rear[i],rear[j],colorsRock[(i+2)%5]);caveTri(rimRock[i],rear[j],rimRock[j],col);caveTri(front[i],front[j],tunnel[j],desert?0x624930:0x383f36);caveTri(front[i],tunnel[j],tunnel[i],desert?0x493727:0x272d27);caveTri(rear[i],[0,0,-52.9],rear[j],colorsRock[(i+3)%5])}
const caveGeo=new T.BufferGeometry();caveGeo.setAttribute('position',new T.Float32BufferAttribute(cv,3));caveGeo.setAttribute('color',new T.Float32BufferAttribute(cc,3));caveGeo.computeVertexNormals();mesh(caveGeo,new T.MeshStandardMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide,roughness:1}),0,0,0);
const mouthShape=new T.Shape();mouthShape.moveTo(tunnel[0][0],tunnel[0][1]);for(let i=1;i<tunnel.length;i++)mouthShape.lineTo(tunnel[i][0],tunnel[i][1]);mouthShape.closePath();mesh(new T.ShapeGeometry(mouthShape),caveDark,0,.01,caveZ-.62);
function hillRock(x,y,z,sx,sy,sz,k){const o=mesh(rockGeo,caveStone[k%5],x,y,z);o.scale.set(sx,sy,sz);o.rotation.set(.12*(k%3),k*.77,.13*((k%3)-1));return o}
for(const sign of [-1,1]){hillRock(sign*4.5,1.5,-46,2.25,2.4,2.65,1);hillRock(sign*3.6,2.8,-49.8,2.5,3.7,2.9,2);hillRock(sign*5.8,.8,-48,1.9,1.5,2.7,3);hillRock(sign*2.6,1.0,-52.2,2.3,2.4,1.7,4);for(let i=0;i<5;i++)hillRock(sign*(3.0+i*.72),.25+(i%2)*.15,-43.9-(i%3)*.5,.55+i*.14,.55+(i%3)*.24,.75,i)}
hillRock(0,2.15,-51.8,3.4,3.1,2.0,1);hillRock(-1.15,4.3,-49.6,2.8,2.5,2.1,3);hillRock(1.9,4.1,-49.3,2.2,2.3,2.5,2);
// Small vegetation clumps at the hill base, not inside the cave opening.
if(!desert&&!abyss){for(let i=0;i<12;i++){const sign=i%2?1:-1;const x=sign*(4.4+(i%6)*.48),z=-46-(i%3)*2.15;const o=mesh(rockGeo,mat(i%2?0x53733b:0x6e8744),x,.32,z);o.scale.set(.68,.40,.57)}}
const flames=[];for(const x of [-3.0,3.0]){banner(x-.45,2.4,caveFront+.22,red);cylinder(.18,.28,.85,6,iron,x,.425,caveFront+.55);cylinder(.39,.22,.28,7,iron,x,.95,caveFront+.55);for(let j=0;j<3;j++){const o=mesh(new T.ConeGeometry(.17,.62,5),new T.MeshStandardMaterial({color:j%2?0xffc14d:0xf36a23,emissive:0xf56b11,emissiveIntensity:1}),x+(j-1)*.12,1.3,caveFront+.55);flames.push(o)}}

 scene.rotation.y=Math.PI;scene.scale.setScalar(S/2.6*.85);
 // Original cave coordinates are translated to the local entrance anchor.
 const content=new T.Group();for(const o of [...scene.children])content.add(o);content.position.z=43;scene.position.z=10;scene.add(content);
 }
}

  function gate3D(lane,keep,k,parent,rotation=null){
    let i=keep?lane.exit:lane.entry,[x,y]=center(i);
    // Local -Z is the entrance. Move structures outward so their footprint never occupies buildable tiles.
    const orientation=rotation??(k?(keep?-Math.PI/2:Math.PI/2):(keep?0:Math.PI));
    const g=new THREE.Group();let offset=keep?74:60;
    g.position.set(x-WX+Math.sin(orientation)*offset,0,y-WY+Math.cos(orientation)*offset);g.rotation.y=orientation;g.scale.setScalar(keep?1.30:1.24);parent.add(g);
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
    for(let y=-halfField+S/2;y<halfField;y+=S)for(const side of [-1,1]){
      const w=canyonHalfWidth(y),x=side*(w-21);
      for(let j=0;j<3;j++)rock(battlefieldScenery,x-side*j*29,y+(rand()-.5)*12,-34-j*55,21+rand()*10,42+rand()*15,29+rand()*5,strata[(j+(side>0?1:0))%4],rand()*6);
    }
    for(const i of layout.outcrops){const [a,b]=center(i);rock(battlefieldScenery,a-WX,b-WY,12,18+rand()*5,18+rand()*16,20,strata[i%4],i*.6)}
    // Two waterfalls enter the far canyon beyond the buildable area.
    const fallMat=new THREE.MeshStandardMaterial({color:'#b9e1e4',transparent:true,opacity:.78,roughness:.3,side:THREE.DoubleSide});
    for(const side of [-1,1]){const y=-halfField-180;const x=side*(canyonHalfWidth(y)-30);const fall=new THREE.Mesh(new THREE.PlaneGeometry(78,165),fallMat);fall.rotation.y=Math.PI/2;fall.position.set(x,-83,y);river.add(fall);for(let j=0;j<7;j++)rock(scenery,x+side*30,y+(j-3)*16,-45,35,65,19,strata[j%4],j*.4)}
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
   }else{objective.scale.set(.85,.80,.85);(mapId==='siege'?buildSiegeFortress:buildCitadel)({THREE,box,stoneWall,cylinderAt,torchAt,banner,turretKeep,roof,crenels},objective,lanes)}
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
  const desertStone=[0xa98158,0xb88c54,0xcfa56b],u=S/2.6;
  const clearDesert=(x,y,p)=>{if(Math.max(Math.abs(x),Math.abs(y))<halfField+p||Math.abs(x)<canyonHalfWidth(y)+p)return false;if(y>halfField-p&&y<halfField+25*S+112+p&&Math.abs(x)<65*S/2+p)return false;for(const l of lanes)for(const i of [l.entry,l.exit]){const [a,b]=center(i);if(Math.hypot(x-(a-WX),y-(b-WY))<p+200)return false}return true};
  const items=[[],[],[]],cacti=[];const range=(a,b)=>a+(b-a)*rand();
  for(let j=0;j<580;j++){const x=range(-worldHalf+3*S,worldHalf-3*S),z=range(-worldHalf+3*S,worldHalf-3*S);if(!clearDesert(x,z,2*S))continue;const y=landHeight(x,z);if(j%5===0)cacti.push({x,y,z,s:range(.65,1.5),r:range(0,6.28)});else items[j%3].push({x,y,z,s:range(.45,1.7),r:range(0,6.28)});}
  const dummy=new THREE.Object3D();
  function batch(geo,color,list,place){if(!list.length)return;const m=new THREE.InstancedMesh(geo,new THREE.MeshStandardMaterial({color,flatShading:true,roughness:.95}),list.length);list.forEach((p,i)=>{place(p);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix)});m.castShadow=true;m.receiveShadow=true;scenery.add(m);}
  items.forEach((list,k)=>batch(new THREE.DodecahedronGeometry(1,0),desertStone[k],list,p=>{dummy.position.set(p.x,p.y+p.s*u*.42,p.z);dummy.scale.set(p.s*u,p.s*u*.68,p.s*u*.85);dummy.rotation.set(0,p.r,0)}));
  batch(new THREE.CylinderGeometry(.22,.29,1,7),0x71814b,cacti,p=>{const h=1.5+p.s;dummy.position.set(p.x,p.y+h*u/2,p.z);dummy.scale.set(u,h*u,u);dummy.rotation.set(0,p.r,0)});
  for(const side of [-1,1]){batch(new THREE.CylinderGeometry(.12,.15,.75,6),0x71814b,cacti,p=>{const h=1.5+p.s;dummy.position.set(p.x+side*.32*u,p.y+h*.57*u,p.z);dummy.scale.setScalar(u);dummy.rotation.set(0,0,-side*.9)});batch(new THREE.CylinderGeometry(.12,.15,.55,6),0x71814b,cacti,p=>{const h=1.5+p.s;dummy.position.set(p.x+side*.58*u,p.y+h*.75*u,p.z);dummy.scale.setScalar(u);dummy.rotation.set(0,0,0)});}
}else if(abyssActive()){buildAbyssDungeon({THREE,scenery,halfField,worldHalf,box,rock,stoneWall,cylinderAt,mat,clearOfEndpoints,landHeight})}else{createForest({THREE,halfField,tileWidth,worldHalf,landHeight,clearOfEndpoints,riverClear,cylinder,pineGeo,sphereGeo,rockGeo,mat,scenery});
if(mapId!=='crossing'&&mapId!=='bastions'&&mapId!=='convergence')createTrialRiver();}
  updateOuterRealm=createOuterRealm(THREE,scenery,{halfField,worldHalf,landHeight,clearOfEndpoints,riverClear,layout,integratedRidge});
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
 const palette=abyss?[0x51435f,0x292337,0x8365b0]:desert?[0xb18b56,0x755038,0xd3a475]:arcane?[0x61576d,0x35303f,0x9a83c1]:ruins?[0x62665e,0x40453e,0x909d8c]:[0x627e48,0x69533f,0xa6b9b4];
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
 if(!ridgeHeight)for(let side=0;side<4;side++)for(let k=0;k<3;k++){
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
 const count=abyss||arcane?8:6;
 for(let k=0;k<count;k++){const a=(k+.25)/count*Math.PI*2+R(-.12,.12),dx=Math.cos(a),dz=Math.sin(a),r=worldHalf/Math.max(Math.abs(dx),Math.abs(dz));
 const normal=!abyss&&!arcane,clusterShift=R(-.65,.65)*u;
 for(let j=0;j<3;j++){
 const w=u*(j===0?(abyss?R(3.5,5.8):R(1.55,2.8)):j===1?R(.72,1.25):R(.35,.75)),dist=r+(j===0?2.1:2.5+j*.85)*u+w*.65;
 const tangent=clusterShift+(j===0?0:(j%2?1:-1)*(1.2+j*.35)*u),x=dx*dist-dz*tangent,z=dz*dist+dx*tangent;
 // Clamp the whole slab beyond the island edge, including irregular edge variation.
 const bound=worldHalf+u*1.25+w*.65,adjust=Math.max(1,bound/Math.max(Math.abs(x),Math.abs(z))),xx=x*adjust,zz=z*adjust;
 const p=[],col=[],rows=[],n=9,h=w*R(.65,1.3);
 for(let q=0;q<4;q++){let row=[];for(let t=0;t<n;t++){let angle=t/n*6.283,rr=[1,.98,.76,.38][q]*R(.84,1.14);row.push([Math.cos(angle)*w*.5*rr,-[0,.14,.52,.87][q]*h+R(-.055,.055)*h,Math.sin(angle)*w*.47*rr])}rows.push(row)}
 for(let t=0;t<n;t++){let m=(t+1)%n;tri(p,col,[0,.045*h,0],rows[0][m],rows[0][t],top.clone().multiplyScalar(R(.87,1.08)));for(let q=0;q<3;q++){const cc=(q===0&&normal&&!desert?top.clone().lerp(stone,.66):stone.clone()).multiplyScalar(R(.76,1.12));tri(p,col,rows[q][t],rows[q+1][t],rows[q][m],cc);tri(p,col,rows[q][m],rows[q+1][t],rows[q+1][m],cc)}tri(p,col,[0,-h,0],rows[3][t],rows[3][m],stone)}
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

// Reusable solid, closed low-poly environment modules. All dimensions are local units.
function createAbyssEnvironmentKit(T,{slate='#51435f',dark='#292337',accent='#b68afa',seed=913}={}){
 let state=seed>>>0;const rand=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296},R=(a,b)=>a+(b-a)*rand();
 const base=new T.Color(slate),shadow=new T.Color(dark);
 const stone=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.92});
 const crystal=new T.MeshStandardMaterial({color:accent,emissive:accent,emissiveIntensity:.62,roughness:.3,metalness:.15,flatShading:true});
 const bark=new T.MeshStandardMaterial({color:0x483b48,flatShading:true,roughness:1});
 const geos=[],counts={rock:5,cliff:4,terrace:3,crystal:3,fragment:3,tree:3};
 // Solid irregular polyhedron with independently offset and sheared geological layers.
 function solid(profile,n=8,twist=.1){const rings=[],pos=[],colors=[];const radial=Array.from({length:n},()=>R(.83,1.15));for(let j=0;j<profile.length;j++){const [y,w,d,x,z]=profile[j],row=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2+twist*j;row.push([(x||0)+Math.cos(a)*w*radial[i]*R(.94,1.06),y+(j===0?0:R(-.045,.045)),(z||0)+Math.sin(a)*d*radial[i]*R(.94,1.06)])}rings.push(row)}
 function tri(a,b,c,col){pos.push(...a,...b,...c);for(let i=0;i<3;i++)colors.push(col.r,col.g,col.b)}
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){const k=(i+1)%n,c=base.clone().lerp(shadow,R(.15,.60)).multiplyScalar(R(.78,1.22));tri(rings[j][i],rings[j+1][i],rings[j][k],c);tri(rings[j][k],rings[j+1][i],rings[j+1][k],c.clone().multiplyScalar(R(.9,1.1)))}
 for(const j of [0,rings.length-1]){const center=rings[j].reduce((s,p)=>s.map((v,k)=>v+p[k]/n),[0,0,0]);for(let i=0;i<n;i++){const k=(i+1)%n;tri(center,rings[j][j===0?i:k],rings[j][j===0?k:i],base.clone().multiplyScalar(j===0?.55:1.12))}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();geos.push(g);return g}
 const rockShapes=[
 [[-.12,.52,.48,0,0],[.16,.57,.43,0,0],[.57,.38,.30,.08,0],[1,.09,.10,.24,-.09]],
 [[-.12,.55,.42,0,0],[.22,.52,.44,0,0],[.49,.44,.30,-.08,.03],[.83,.19,.14,-.18,.04],[1,.04,.05,-.26,.05]],
 [[-.12,.55,.48,0,0],[.20,.63,.48,0,0],[.42,.44,.41,.05,0],[.72,.32,.26,.14,.05],[.79,.19,.20,.1,.02]],
 [[-.12,.50,.44,0,0],[.14,.51,.47,0,0],[.65,.28,.24,-.12,.06],[1.12,.06,.07,-.31,.16]],
 [[-.12,.6,.48,0,0],[.10,.55,.48,0,0],[.35,.46,.37,.10,0],[.49,.25,.30,.18,.06]]
 ];
 const rocks=rockShapes.map((p,i)=>solid(p,7+i%3,.06+i*.02));
 const shelves=Array.from({length:4},(_,i)=>solid([[-.16,.52,.49,0,0],[.13,.62,.48,-.02,0],[.26,.48,.42,.06,0],[.32,.53,.40,.06,0],[.50,.40,.33,.12,.02],[.59,.32,.28,.12,.02]],7+i,.015));
 const terraces=Array.from({length:3},(_,i)=>solid([[-.1,.55,.50,0,0],[.07,.58,.52,0,0],[.16,.55,.48,.015,0],[.22,.47,.43,.04,0]],8+i,.025));
 const fragments=Array.from({length:3},(_,i)=>solid([[-1.25,.04,.05,.10,-.03],[-.88,.23,.24,.08,0],[-.48,.46,.39,0,0],[-.12,.55,.47,0,0],[0,.47,.45,.03,0]],8+i,.04));
 const gemGeo=new T.CylinderGeometry(.70,1,1,6),tipGeo=new T.ConeGeometry(.70,.65,6),trunkGeo=new T.CylinderGeometry(.55,1,1,6);
 function mesh(g,m,geo,x,y,z,sx,sy,sz,ry=0,rz=0){const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.set(0,ry,rz);o.castShadow=m!==crystal;o.receiveShadow=true;g.add(o);return o}
 function root(){return new T.Group()}
 function block(g,shape,x,y,z,w,h,d,ry=0,rz=0){return mesh(g,stone,shape,x,y,z,w,h,d,ry,rz)}
 function shard(g,x,y,z,w,h,lean=0){const p=root();p.position.set(x,y,z);p.rotation.z=lean;g.add(p);mesh(p,crystal,gemGeo,0,h*.38,0,w,h*.76,w);mesh(p,crystal,tipGeo,0,h*.76+h*.18,0,w,h*.55,w)}
 function make(kind,index=0){const g=root(),i=((index%counts[kind])+counts[kind])%counts[kind];if(kind==='rock'){block(g,rocks[i],0,0,0,1,1,1)}else if(kind==='cliff'){
 block(g,shelves[i],0,0,0,2.65,1.30,1.85);
 block(g,shelves[(i+1)%4],.10,.43,-.22,2.12,1.23,1.46,.10);
 block(g,rocks[(i+1)%5],-.58,.72,-.23,1.36,1.68,1.13,-.08,.08);
 block(g,rocks[(i+3)%5],.47,.55,-.34,1.15,2.10,1.08,.15,-.14);
 block(g,rocks[4],.88,0,.54,.76,.65,.73,.44);
 block(g,rocks[2],-.93,0,.48,.72,.58,.66,-.34);
 }else if(kind==='terrace'){
 block(g,terraces[i],0,0,0,2.5,1,1.7);block(g,terraces[(i+1)%3],.14,.16,-.26,1.9,.95,1.18,.08);block(g,terraces[(i+2)%3],.20,.32,-.43,1.30,.9,.82,-.06);
 }else if(kind==='crystal'){
 block(g,shelves[i],0,0,0,1.65,.65,1.35);
 for(let k=0;k<4+i;k++){let a=k*2.4,h=k===0?1.8: R(.55,1.22),r=k===0?0:R(.25,.52);shard(g,Math.cos(a)*r,.14,Math.sin(a)*r,.10+h*.105,h,R(-.26,.26))}
 block(g,rocks[4],-.65,0,.28,.75,.55,.7,.4);block(g,rocks[2],.55,0,.36,.72,.48,.65,-.4);
 }else if(kind==='fragment'){
 block(g,fragments[i],0,0,0,1.9,1.2,1.5);if(i===1)shard(g,.14,0,-.09,.14,.9,.12);if(i===2)block(g,rocks[4],-.2,0,.06,.7,.4,.7);
 }else if(kind==='tree'){
 const V=(x,y,z)=>new T.Vector3(x,y,z);function limb(a,b,r){const d=b.clone().sub(a),m=mesh(g,bark,trunkGeo,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,r,d.length(),r);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())}
 const mid=V(i*.09-.13,.82,.06),tip=V(.16-i*.10,1.95-i*.12,-.04);limb(V(0,0,0),mid,.13);limb(mid,tip,.077);for(let k=0;k<5;k++){const a=k*2.4+i,b=V(Math.cos(a)*.45,.95+k*.12,Math.sin(a)*.45),e=V(Math.cos(a)*.77,1.45+k*.12,Math.sin(a)*.77);limb(V(0,.55+k*.17,0),b,.06);limb(b,e,.032);limb(b,V(b.x*.96,b.y+.52,b.z*.96),.023)}for(let k=0;k<5;k++){let a=k*1.256;limb(V(0,.12,0),V(Math.cos(a)*.48,0,Math.sin(a)*.48),.07)}
 }return g}
 // Merge static modules by material; preserves individual vertex colors.
 function merge(root){root.updateMatrixWorld(true);const batches=new Map();root.traverse(o=>{if(!o.isMesh)return;let geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();geo.applyMatrix4(o.matrixWorld);const p=geo.getAttribute('position'),n=geo.getAttribute('normal'),c=geo.getAttribute('color');if(!batches.has(o.material))batches.set(o.material,{p:[],n:[],c:[]});const b=batches.get(o.material);for(let i=0;i<p.count;i++){b.p.push(p.getX(i),p.getY(i),p.getZ(i));b.n.push(n.getX(i),n.getY(i),n.getZ(i));if(c)b.c.push(c.getX(i),c.getY(i),c.getZ(i))}geo.dispose()});const out=new T.Group();for(const [mat,b] of batches){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));if(b.c.length)g.setAttribute('color',new T.Float32BufferAttribute(b.c,3));const m=new T.Mesh(g,mat);m.castShadow=mat!==crystal;m.receiveShadow=true;out.add(m)}return out}
 return {make,merge,counts};
}

// Compose large, connected geological masses outside the playable square.
// Each module is bounded before placement; landmarks and construction remain clear.
function assembleAbyssMassifs(T,kit,{half,edge,unit,clear,ground=()=>0,seed=913}){
 const root=new T.Group(),width=edge-half;
 let state=seed>>>0;const rnd=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296};
 function put(kind,i,x,z,sx,sy,sz,rot,y=0){
 const g=kit.make(kind,i);g.position.set(x,ground(x,z)+y,z);g.scale.set(sx,sy,sz);g.rotation.y=rot;g.updateMatrixWorld(true);
 const b=new T.Box3().setFromObject(g);
 if(b.min.x<half+unit*.45&&b.max.x>-half-unit*.45&&b.min.z<half+unit*.45&&b.max.z>-half-unit*.45)return false;
 if(!clear(x,z,Math.max(b.max.x-x,x-b.min.x,b.max.z-z,z-b.min.z)))return false;
 root.add(g);return true}
 const s=width*.31;
 for(let k=0;k<4;k++){
 const xsign=k===0||k===3?-1:1,zsign=k<2?-1:1;
 const x=xsign*(half+width*.72),z=zsign*(half+width*.72),rot=Math.atan2(-xsign,-zsign);
 // Overlapping terraces and dominant blade-like peaks, with bases sunken into the island.
 put('terrace',k%3,x,z,s*1.48,s*1.5,s*1.45,rot,-unit*.65);
 put('cliff',k,x,z,s*1.30,s*2.55,s*1.26,rot,-unit*.7);
 put('cliff',(k+1)%4,x-xsign*width*.12,z+zsign*width*.11,s*.9,s*1.65,s*.9,rot+.42,-unit*.4);
 put('rock',(k+3)%5,x+xsign*width*.10,z-zsign*width*.13,s*1.30,s*2.9,s*1.05,rot-.5,-unit*.75);
 put('crystal',k%3,x-xsign*width*.20,z-zsign*width*.08,s*.59,s*.86,s*.60,rot,-unit*.25);
 }
 // Connected low shelves and secondary outcrops along the sides, with openings at entrances.
 for(let side=0;side<4;side++){
 const rot=side*Math.PI/2;
 for(let k=0;k<8;k++){
 const t=(k-3.5)*half*.25,d=half+width*.77;
 const x=side===0?t:side===1?d:side===2?-t:-d,z=side===0?-d:side===1?t:side===2?d:-t;
 const scale=s*(.58+rnd()*.35);
 put('terrace',(side+k)%3,x,z,scale*1.3,scale*.9,scale,rot,-unit*.5);
 if(k%2===0)put('cliff',(side+k)%4,x,z,scale,scale*(.85+rnd()*.65),scale*.8,rot,-unit*.55);
 if(k%3===1)put('rock',(side+k)%5,x,z,scale*.6,scale*.8,scale*.6,rot+.4,-unit*.3);
 }
 }
 // Large cliff plates overlap the existing island sides, not the playable surface.
 for(let side=0;side<4;side++)for(let k=0;k<10;k++){
 const t=(k-4.5)*edge*.19,d=edge-unit*.45,x=side===0?t:side===1?d:side===2?-t:-d,z=side===0?-d:side===1?t:side===2?d:-t;
 const scale=unit*(1.3+rnd()*.95);
 put('fragment',(side+k)%3,x,z,scale*1.65,scale*2.1,scale*.95,side*Math.PI/2,-unit*.65);
 }
 return kit.merge(root);
}
