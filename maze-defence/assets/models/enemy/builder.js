function createEnemyFactory(THREE,enemyGroup){
  const enemyRigs=new Map(),rigMaterial=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.77,metalness:.08,flatShading:true});
  const humanCloth=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.91,metalness:0,flatShading:false}),humanMetal=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.47,metalness:.58,flatShading:false});
  const enemyPrimitives={box:new THREE.BoxGeometry(1,1,1),round:new THREE.SphereGeometry(1,10,7),gem:new THREE.IcosahedronGeometry(1,0),cyl:new THREE.CylinderGeometry(1,1,1,8),cone:new THREE.ConeGeometry(1,1,7),taper:new THREE.CylinderGeometry(1,.68,1,8)};
  function shaped(points,depth=.15){const s=new THREE.Shape();points.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:false,steps:1,curveSegments:1});g.translate(0,0,-depth/2);return g}
  enemyPrimitives.blade=shaped([[-1,-.5],[1,-.5],[.78,.32],[0,.5],[-.78,.32]],.42);
  enemyPrimitives.kite=shaped([[-1,.40],[0,.5],[1,.40],[.86,-.08],[0,-.5],[-.86,-.08]],1);enemyPrimitives.kite.rotateY(Math.PI/2);
  enemyPrimitives.cape=shaped([[-.69,.5],[.69,.5],[1,-.5],[-1,-.5]],1);enemyPrimitives.cape.rotateY(Math.PI/2);
  // Cross-sections are ordered bottom to top: height, depth radius, width radius, forward offset.
  // Continuous shaped meshes replace the cylinders and spheres used for humanoid body parts.
  function contour(rings,segments=14){
    let positions=[],normals=[],indices=[];
    for(const [y,rx,rz,x=0] of rings){for(let i=0;i<=segments;i++){let t=i/segments*Math.PI*2;positions.push(x+Math.cos(t)*rx,y,Math.sin(t)*rz)}}
    for(let j=0;j<rings.length-1;j++)for(let i=0;i<segments;i++){let a=j*(segments+1)+i,b=a+segments+1;indices.push(a,b,a+1,a+1,b,b+1)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();
    // Match the seam normals of the duplicated vertices for smooth lighting.
    const n=g.getAttribute('normal');for(let j=0;j<rings.length;j++){let i=j*(segments+1),k=i+segments;let v=new THREE.Vector3(n.getX(i)+n.getX(k),n.getY(i)+n.getY(k),n.getZ(i)+n.getZ(k)).normalize();n.setXYZ(i,v.x,v.y,v.z);n.setXYZ(k,v.x,v.y,v.z)}
    return g;
  }
  const sections={
    blob:[[-.50,0,0],[-.49,.8,.82],[-.37,1,1],[-.12,.98,.98],[.12,.87,.88],[.33,.62,.63],[.46,.30,.30],[.50,0,0]],
    wraithRobe:[[-.50,0,0,-.2],[-.45,.35,.65,-.3],[-.30,.75,.95,-.15],[-.08,1,1],[.20,.8,.78],[.46,.55,.63],[.50,0,0]],
    robe:[[-.50,0,0],[-.49,.96,1],[-.40,1,1],[-.20,.89,.90],[.03,.76,.78],[.25,.62,.65],[.47,.60,.63],[.50,0,0]],
    mitre:[[-.50,0,0],[-.48,.94,.93],[-.22,1,1],[.03,.90,.77],[.27,.70,.49],[.45,.26,.16],[.50,0,0]],
    tunic:[[-.50,0,0],[-.48,.75,.70],[-.30,.80,.74],[-.10,.89,.86],[.15,1,.99,.04],[.32,.95,1,.02],[.45,.64,.80],[.50,0,0]],
    cuirass:[[-.50,0,0],[-.48,.77,.74],[-.27,.83,.76],[-.06,.92,.86,.08],[.17,1,1,.14],[.32,.93,.97,.08],[.44,.60,.77],[.50,0,0]],
    hips:[[-.50,0,0],[-.48,.78,.78],[-.24,.96,1],[.05,1,.98],[.30,.88,.83],[.48,.76,.77],[.50,0,0]],
    thigh:[[-.50,0,0],[-.48,.65,.66],[-.32,.70,.71],[-.06,.87,.86],[.20,1,1],[.40,.97,.95],[.50,0,0]],
    calf:[[-.50,0,0],[-.48,.58,.64],[-.31,.62,.68],[-.06,.83,.89,-.1],[.18,1,.96,-.12],[.37,.90,.88],[.49,.72,.73],[.50,0,0]],
    upperarm:[[-.50,0,0],[-.48,.73,.73],[-.28,.82,.77],[.05,.96,.90],[.29,1,.95],[.45,.84,.79],[.50,0,0]],
    forearm:[[-.50,0,0],[-.48,.65,.65],[-.25,.76,.74],[.05,.91,.87],[.30,1,1],[.47,.84,.84],[.50,0,0]],
    face:[[-.50,0,0,.10],[-.45,.45,.49,.18],[-.30,.70,.71,.17],[-.10,.86,.91,.04],[.08,1,1],[.27,.96,.98,-.05],[.42,.70,.74,-.05],[.50,0,0]],
    helm:[[-.50,0,0],[-.48,.75,.77],[-.28,.88,.84,.09],[-.04,1,.96,.10],[.18,.95,1],[.36,.78,.83,-.05],[.49,.32,.36,-.05],[.50,0,0]],
    pauldron:[[-.50,0,0],[-.47,.76,.83],[-.24,1,1],[.06,.98,.99],[.30,.76,.85],[.46,.42,.50],[.50,0,0]],
    boot:[[-.50,0,0,.18],[-.47,.95,.90,.18],[-.18,1,1,.14],[.08,.91,.86,.04],[.33,.66,.79,-.17],[.50,0,0,-.22]]
  };
  for(const [key,rings] of Object.entries(sections))enemyPrimitives[key]=contour(rings);
  enemyPrimitives.towerShield=shaped([[-1,.45],[0,.50],[1,.45],[1,-.36],[.7,-.5],[-.7,-.5],[-1,-.36]],1);enemyPrimitives.towerShield.rotateY(Math.PI/2);
  enemyPrimitives.axe=shaped([[-.15,-.36],[.8,-.5],[1,-.30],[1,.35],[.72,.5],[-.15,.22],[-.45,.28],[-.45,-.28]],.7);
  enemyPrimitives.rib=new THREE.TorusGeometry(1,.105,6,18);enemyPrimitives.rib.rotateX(Math.PI/2);
  enemyPrimitives.batwing=shaped([[.3,0],[.35,.24],[.12,.61],[-.33,1],[-.64,.75],[-.49,.63],[-.92,.48],[-.68,.35],[-1,.16],[-.42,.12]],.48);enemyPrimitives.batwing.rotateX(Math.PI/2);
  // Broad beveled armour details, sharp decorative corners, and cloth folds.
  function bevelBox(){let s=new THREE.Shape();s.moveTo(-.41,-.41);s.lineTo(.41,-.41);s.lineTo(.41,.41);s.lineTo(-.41,.41);s.closePath();let g=new THREE.ExtrudeGeometry(s,{depth:.82,bevelEnabled:true,bevelThickness:.09,bevelSize:.09,bevelSegments:1,steps:1});g.translate(0,0,-.41);return g}
  enemyPrimitives.bevel=bevelBox();
  const capePos=[],capeIndex=[];for(let j=0;j<=8;j++)for(let k=0;k<=10;k++){let v=j/8,u=k/10*2-1;capePos.push(-.30*Math.sin(v*Math.PI*.5)+.32*Math.cos(u*Math.PI*3)*v,.5-v,u*(.66+.34*v))}
  for(let j=0;j<8;j++)for(let k=0;k<10;k++){let a=j*11+k;capeIndex.push(a,a+11,a+1,a+1,a+11,a+12,a,a+1,a+11,a+1,a+12,a+11)}
  const folded=new THREE.BufferGeometry();folded.setAttribute('position',new THREE.Float32BufferAttribute(capePos,3));folded.setIndex(capeIndex);folded.computeVertexNormals();
  // Opposite faces share a surface normal; use a one-sided mesh with double-sided material instead of duplicate triangles.
  const capeFront=[];for(let i=0;i<capeIndex.length;i+=12)capeFront.push(...capeIndex.slice(i,i+6));folded.setIndex(capeFront);folded.computeVertexNormals();enemyPrimitives.foldedCape=folded;
  humanCloth.side=THREE.DoubleSide;
function makeEnemyRig(kind){const {specs,isBug,floating,human=false}=JSON.parse(JSON.stringify(enemyModels[kind]));
    // Bake each joint's parts once; clones share geometry and material across every enemy.
    const dummy=new THREE.Object3D();
    for(let g of specs){
      const batches=new Map();
      for(let p of g.parts){
        const key=human?(p.metal?'metal':'cloth'):'classic';if(!batches.has(key))batches.set(key,{pos:[],normal:[],cols:[]});const {pos,normal,cols}=batches.get(key);
        let base=enemyPrimitives[p.shape],geo=base.index?base.toNonIndexed():base.clone(),c=new THREE.Color(p.c);
        dummy.position.set(p.x,p.z,p.y);dummy.rotation.set(p.rx,p.ry,p.rz);dummy.scale.set(p.w,p.h,p.d);dummy.updateMatrix();geo.applyMatrix4(dummy.matrix);
        let a=geo.getAttribute('position'),n=geo.getAttribute('normal');for(let i=0;i<a.count;i++){pos.push(a.getX(i),a.getY(i),a.getZ(i));normal.push(n.getX(i),n.getY(i),n.getZ(i));cols.push(c.r,c.g,c.b)}geo.dispose();
      }
      g.geometries=[];for(const [key,{pos,normal,cols}] of batches){if(!pos.length)continue;let geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(normal,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));geo.computeBoundingSphere();g.geometries.push({key,geo})}
      delete g.parts;
    }
    return {specs,isBug,floating,human};
  }
  function createEnemyRig(e){
    if(!enemyRigs.has(e.kind))enemyRigs.set(e.kind,makeEnemyRig(e.kind));
    const def=enemyRigs.get(e.kind),root=new THREE.Group(),joints={};enemyGroup.add(root);
    for(let spec of def.specs){let g=new THREE.Group();g.position.set(...spec.pos);joints[spec.name]=g;(spec.parent?joints[spec.parent]:root).add(g);for(const {key,geo} of spec.geometries){let m=new THREE.Mesh(geo,key==='metal'?humanMetal:key==='cloth'?humanCloth:rigMaterial);m.castShadow=true;m.receiveShadow=true;g.add(m)}}
    return {root,joints,def,heading:e.heading||0};
  }

return createEnemyRig;
}
