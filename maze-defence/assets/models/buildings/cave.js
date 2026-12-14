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

  // Build the rocky hill as distinct chunky boulders, rather than a smooth dome.
  // The center aisle remains clear: spawned enemies can still emerge visibly.
  const mass=[
    [-59,47,29,30,27,31],[-82,65,52,23,28,25],
    [59,47,29,30,27,31],[82,65,52,23,28,25],
    [-53,85,60,35,31,35],[53,85,60,35,31,35],
    [-25,94,84,35,30,36],[25,94,84,35,30,36],
    [0,112,95,40,28,36],[-4,65,101,39,27,36],
    [-85,111,70,28,25,31],[83,112,69,29,24,29],
    [0,150,92,52,28,43],[-51,143,90,38,28,36],
    [49,143,92,37,30,36]
  ];
  for(let i=0;i<mass.length;i++){
    const [x,y,z,w,h,d]=mass[i];
    const b=rock(g,x,y,z,w,h,d,stone[i%stone.length],i*.22);
    b.rotation.z=(i%3-1)*.08;
  }
  // Faceted natural arch; heavy keystone and side supports frame a deep black opening.
  const arch=new THREE.Shape();
  arch.moveTo(-23,0);arch.lineTo(23,0);arch.lineTo(23,25);
  arch.quadraticCurveTo(23,48,0,54);
  arch.quadraticCurveTo(-23,48,-23,25);arch.closePath();
  const mouth=new THREE.Mesh(new THREE.ShapeGeometry(arch,9),
    new THREE.MeshBasicMaterial({color:ice?'#071a2b':fire?'#24100b':'#101714',side:THREE.DoubleSide}));
  mouth.position.set(0,0,15);g.add(mouth);
  // Dark tunnel floor ends inside the hill; no flat glowing plane is baked into the model.
  box(g,0,-14,.1,47,47,1.5,ice?'#7b8998':'#77746c');
  for(const side of [-1,1]){
    const jambs=[[34,5,16,13,17,17],[32,9,39,14,17,17],[28,17,55,14,13,17]];
    for(let j=0;j<jambs.length;j++){
      let [x,y,z,w,h,d]=jambs[j];
      rock(g,side*x,y,z,w,h,d,stone[(j+(side>0?2:0))%stone.length],j*.3);
    }
    // Stable support rocks and decorative debris outside the opening.
    for(let j=0;j<5;j++){
      const x=side*(44+j*10),y=-22+(j%3)*20,z=5+(j%2)*5;
      rock(g,x,y,z,8+(j%2)*3,7+(j%2)*3,9,stone[(j+3)%stone.length],j*.31);
    }
  }
  for(const [x,y,z,w,h,d,c] of [
    [-18,13,65,16,12,19,stone[2]],[0,12,70,20,15,21,stone[3]],
    [19,13,65,16,12,18,stone[1]]]){
    rock(g,x,y,z,w,h,d,c,x*.013);
  }
  // Small stone approach threshold.
  for(let j=0;j<3;j++)box(g,0,-29+j*8,.25,41-j*2,7,1.8,stone[(j+2)%5]);

  // Surface decoration uses solid geometry only; emissive details and particles are
  // separate meshes, so the rock model can be independently recolored/upgraded.
  if(ice){
    for(const [x,y,z,w] of [[-51,25,68,24],[49,29,67,25],[-13,63,123,32],[65,100,94,24]]){
      rock(g,x,y,z, w,5,14,'#e2eff5');
    }
    for(const [x,y,z,h] of [[-24,0,49,16],[-8,-2,56,20],[12,-2,55,18],[25,2,46,13]]){
      const icicle=meshPart(g,coneGeo,x,y,z-h/2,3.4,h,3.4,
        mat('#c5f1ff',.04,.37));icicle.rotation.z=Math.PI;
    }
  }else if(!fire){
    for(const [x,y,z,w] of [[-54,45,52,22],[48,72,64,21],[-16,93,107,24],[40,132,105,27]]){
      rock(g,x,y,z,w,5.5,17,moss);
    }
  }else{
    // Thin orange cracks are surface decoration, not baked textures.
    const fissures=[[-58,17,54,19],[-69,64,80,21],[63,61,68,22],[21,95,112,16]];
    for(const [x,y,z,h] of fissures){
      const f=box(g,x,y,z,2.4,2.2,h,'#a95228');
      f.rotation.z=x<0?-.45:.32;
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
    for(const side of [-1,1])torchAt(g,side*37,-21,4);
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
    glow.position.set(0,6,12);glow.userData.portalDynamic=true;g.add(glow);
    options.effects.push({particles,glow,ice,phase:options.effects.length*.8});
  }
}
