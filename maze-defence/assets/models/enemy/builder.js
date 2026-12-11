function createEnemyFactory(THREE,enemyGroup){
  const enemyRigs=new Map(),rigMaterial=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.77,metalness:.08,flatShading:true});
  const enemyPrimitives={box:new THREE.BoxGeometry(1,1,1),round:new THREE.SphereGeometry(1,10,7),gem:new THREE.IcosahedronGeometry(1,0),cyl:new THREE.CylinderGeometry(1,1,1,8),cone:new THREE.ConeGeometry(1,1,7),taper:new THREE.CylinderGeometry(1,.68,1,8)};
  function shaped(points,depth=.15){const s=new THREE.Shape();points.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:false,steps:1,curveSegments:1});g.translate(0,0,-depth/2);return g}
  enemyPrimitives.blade=shaped([[-1,-.5],[1,-.5],[.78,.32],[0,.5],[-.78,.32]],.42);
  enemyPrimitives.kite=shaped([[-1,.40],[0,.5],[1,.40],[.86,-.08],[0,-.5],[-.86,-.08]],1);enemyPrimitives.kite.rotateY(Math.PI/2);
  enemyPrimitives.cape=shaped([[-.69,.5],[.69,.5],[1,-.5],[-1,-.5]],1);enemyPrimitives.cape.rotateY(Math.PI/2);
function makeEnemyRig(kind){const {specs,isBug,floating}=JSON.parse(JSON.stringify(enemyModels[kind]));
    // Bake each joint's parts once; clones share geometry and material across every enemy.
    const dummy=new THREE.Object3D();
    for(let g of specs){
      let pos=[],normal=[],cols=[];
      for(let p of g.parts){
        let base=enemyPrimitives[p.shape],geo=base.index?base.toNonIndexed():base.clone(),c=new THREE.Color(p.c);
        dummy.position.set(p.x,p.z,p.y);dummy.rotation.set(p.rx,p.ry,p.rz);dummy.scale.set(p.w,p.h,p.d);dummy.updateMatrix();geo.applyMatrix4(dummy.matrix);
        let a=geo.getAttribute('position'),n=geo.getAttribute('normal');for(let i=0;i<a.count;i++){pos.push(a.getX(i),a.getY(i),a.getZ(i));normal.push(n.getX(i),n.getY(i),n.getZ(i));cols.push(c.r,c.g,c.b)}geo.dispose();
      }
      if(pos.length){let geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(normal,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));geo.computeBoundingSphere();g.geometry=geo}
      delete g.parts;
    }
    return {specs,isBug,floating};
  }
  function createEnemyRig(e){
    if(!enemyRigs.has(e.kind))enemyRigs.set(e.kind,makeEnemyRig(e.kind));
    const def=enemyRigs.get(e.kind),root=new THREE.Group(),joints={};enemyGroup.add(root);
    for(let spec of def.specs){let g=new THREE.Group();g.position.set(...spec.pos);joints[spec.name]=g;(spec.parent?joints[spec.parent]:root).add(g);if(spec.geometry){let m=new THREE.Mesh(spec.geometry,rigMaterial);m.castShadow=true;m.receiveShadow=true;g.add(m)}}
    return {root,joints,def,heading:e.heading||0};
  }

return createEnemyRig;
}
