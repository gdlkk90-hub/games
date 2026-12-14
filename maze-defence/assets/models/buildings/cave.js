// Procedural, low-poly cave entrances. Structure stays separate from elemental VFX.
// Local X = left/right; Y = depth (negative faces battlefield); Z = height.
function buildCave(kit,g,lane,k,options={}){
  const {THREE,rock,box,torchAt,meshPart,coneGeo,mat}=kit;
  const theme=lane.active===false?'dormant':(options.theme||'forest');
  const fire=theme==='fire',ice=theme==='ice',active=lane.active!==false;
  const stone=fire?['#514952','#5d5358','#746368','#46434a','#8b797b']:
    ice?['#737e91','#8490a0','#a2acbb','#626c7f','#b3bcc9']:
    ['#696e6e','#7b8080','#91958f','#545c5b','#a3a69d'];
  const moss=ice?'#dceaf1':'#648b49';
  const crystalColor=fire?'#ff9838':ice?'#80eaff':'#a9a7a0';

  // Connected faceted shell: each cross section shares the same angular profile.
  // Coordinates below are native Three.js X, height, depth.
  const profile=[[-1,0],[-.94,.28],[-.77,.64],[-.43,.92],[-.08,1],[.35,.93],[.72,.69],[.96,.32],[1,0]];
  const rings=[[-29,31,57],[-23,48,69],[2,68,88],[38,78,94],[79,76,81],[119,62,56],[153,39,24],[166,5,2]];
  const pts=rings.map(([depth,w,h],r)=>profile.map(([x,y],j)=>[
    x*w+(r>1&&j>0&&j<8?Math.sin(r*3+j*2)*5:0),
    y*h+(r>1&&j>0&&j<8?Math.sin(r+j*3)*4:0),depth
  ]));
  const pos=[],cols=[];
  function face(a,b,c,colour){
    const tint=new THREE.Color(colour);
    for(const p of [a,b,c]){pos.push(...p);cols.push(tint.r,tint.g,tint.b)}
  }
  const palette=fire?['#39343a','#484047','#53464a','#605052']:ice?['#596d80','#708397','#8799a9','#a5b5c2']:['#424b47','#535b55','#626a60','#73796c'];
  for(let r=0;r<pts.length-1;r++)for(let j=0;j<8;j++){
    const a=pts[r][j],b=pts[r][j+1],c=pts[r+1][j],d=pts[r+1][j+1];
    let shade=palette[(r*3+j*5)%4],shade2=palette[(r*3+j*5+1)%4];
    if(r>=2&&j>=2&&j<=5&&(r+j)%3===0){shade=ice?'#c6d9e4':fire?shade:'#536c42'}
    face(a,b,c,shade);face(b,d,c,shade2);
  }
  // The inner tunnel is genuinely recessed, with a dark back wall and clear opening.
  const inner=profile.map(([x,y])=>[x*27,y*48,-30]);
  const back=profile.map(([x,y])=>[x*24,y*43,23]);
  for(let j=0;j<8;j++){
    face(inner[j],pts[0][j],inner[j+1],palette[1]);
    face(pts[0][j],pts[0][j+1],inner[j+1],palette[2]);
    face(inner[j],inner[j+1],back[j],'#252a28');
    face(inner[j+1],back[j+1],back[j],'#1b211e');
    face(back[j],back[j+1],[0,0,23],'#090d0c');
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));
  geo.computeVertexNormals();
  const shell=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:1,side:THREE.DoubleSide}));
  shell.castShadow=true;shell.receiveShadow=true;g.add(shell);
  box(g,0,-8,.05,52,53,.6,'#383c36');
  // Angular talus at the sides, never across the mouth.
  const debrisGeo=new THREE.IcosahedronGeometry(1,0);
  for(const side of [-1,1])for(let j=0;j<4;j++){
    const m=meshPart(g,debrisGeo,side*(38+j*11),-24+j*15,4+j%2*3,8+j*2,6+j%2*3,9+j*2,mat(palette[j]));
    m.rotation.set(.2,j*.8,side*.3);
  }
  // Elemental accents stay attached to the shell rather than floating above it.
  if(ice){
    for(const [x,z,h] of [[-19,39,12],[-7,48,15],[10,46,13],[21,36,10]]){
      const m=meshPart(g,coneGeo,x,-31,z-h/2,3,h,3,mat('#bce7f5',.04,.37));m.rotation.z=Math.PI;
    }
  }
  if(fire){
    for(const side of [-1,1]){
      const m=box(g,side*34,-25,15,1.7,1.8,15,'#d76a29');m.rotation.z=side*.38;
    }
  }

  function shard(x,y,z,w,h,colour){
    const geo=new THREE.OctahedronGeometry(1,0);
    const material=new THREE.MeshStandardMaterial({
      color:colour,roughness:.28,metalness:.1,
      emissive:active?colour:'#000000',emissiveIntensity:active?.55:0
    });
    const mesh=meshPart(g,geo,x,y,z,w,h,w,material);
    mesh.rotation.z=(x+y)*.007;return mesh;
  }
  if(fire||ice){
    for(const side of [-1,1]){
      for(let j=0;j<3;j++){
        const h=(j===1?21:13),x=side*(43+j*12),y=-14+j*10;
        shard(x,y,8+h*.55,5+j%2*2,h,crystalColor);
      }
    }
  }else{
    for(const side of [-1,1])torchAt(g,side*38,-32,2);
  }
  if(k){
    // Preserve the framed mining-entrance variant on existing multi-side maps.
    for(const side of [-1,1])box(g,side*27,-12,0,6,7,55,'#77593e');
    box(g,0,-12,54,61,8,8,'#8f6d4b');
  }

  if((fire||ice)&&active&&options.effects){
    // Minimal independently animated VFX, excluded from static scenery batching.
    const particles=[];
    for(let j=0;j<8;j++){
      const p=shard(0,0,0,1.8,3.2,crystalColor);
      p.userData.portalDynamic=true;p.castShadow=false;p.receiveShadow=false;
      particles.push(p);
    }
    const glow=new THREE.Mesh(new THREE.PlaneGeometry(33,12),
      new THREE.MeshBasicMaterial({color:crystalColor,transparent:true,opacity:.23,depthWrite:false,side:THREE.DoubleSide}));
    glow.position.set(0,6,20);glow.userData.portalDynamic=true;g.add(glow);
    options.effects.push({particles,glow,ice,phase:options.effects.length*.8});
  }
}
