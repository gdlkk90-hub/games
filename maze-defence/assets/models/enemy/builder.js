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

  // Runtime skinning for uploaded models. Geometry and materials are cached; each
  // instance gets its own bones. Original articulated models remain the fallback.
  const imported = new Map();
  const importedNames = {infantry:'skeleton-grunt', skeleton:'skeleton-grunt', troll:'rock-golem', storm:'forest-spirit',fire:'flame-golem',frost:'frost-golem',arcane:'arcane-golem',titan:'ice-behemoth',necromancer:'necromancer-boss'};
  let arcaneVariant=0;
  let enemyLoader;
  function loadImported(kind){
    const name=kind==='arcane'&&arcaneVariant++%2===1?'amethyst-golem':importedNames[kind];if(!name)return null;
    if(imported.has(name))return imported.get(name);
    const entry={template:null,failed:false};imported.set(name,entry);
    entry.promise=(async()=>{
      try{
        enemyLoader ||= import('https://esm.sh/three@0.160.1/examples/jsm/loaders/GLTFLoader.js').then(m=>new m.GLTFLoader());
        const gltf=await (await enemyLoader).loadAsync('assets/models/enemy/'+name+'.glb');
        const source=gltf.scene;source.updateMatrixWorld(true);
        const bounds=new THREE.Box3().setFromObject(source),size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3());
        if(bounds.isEmpty()||!Number.isFinite(size.y)||size.y<.0001)throw Error('Invalid enemy bounds');
        // Meshy humanoids normally face +Z; convert to the game's +X convention.
        const h=1, w=size.x/size.y, normal=new THREE.Matrix4().makeTranslation(-center.x,-bounds.min.y,-center.z);
        normal.premultiply(new THREE.Matrix4().makeScale(1/size.y,1/size.y,1/size.y));
        const parts=[];
        // Joint locations in normalized source coordinates; weights are estimated
        // from anatomy, not authored by the source artist.
        const joints=[['hips',-1,0,.48,0],['chest',0,0,.68,0],['head',1,0,.86,0]];
        const wide=/golem|behemoth/.test(name);
        for(const sign of [-1,1]){
          const shoulder=sign*w*(wide?.30:.29), elbow=sign*w*.40, hand=sign*w*.43, hip=sign*w*.14;
          const i=joints.length;
          joints.push(['arm',1,shoulder,.73,0],['fore',i,elbow,.52,0],['hand',i+1,hand,.34,0],['leg',0,hip,.46,0],['shin',i+3,hip,.23,0],['foot',i+4,hip,.065,.025]);
        }
        function segmentDistance(x,y,a,b){
          const dx=b[2]-a[2],dy=b[3]-a[3],t=Math.max(0,Math.min(1,((x-a[2])*dx+(y-a[3])*dy)/Math.max(.000001,dx*dx+dy*dy)));
          return Math.hypot(x-a[2]-t*dx,y-a[3]-t*dy);
        }
        source.traverse(mesh=>{
          if(!mesh.isMesh||!mesh.geometry?.attributes.position)return;
          const g=mesh.geometry.clone();g.applyMatrix4(mesh.matrixWorld);g.applyMatrix4(normal);
          const p=g.attributes.position, ids=new Uint16Array(p.count*4), weights=new Float32Array(p.count*4);
          for(let v=0;v<p.count;v++){
            const x=p.getX(v),y=p.getY(v),ax=Math.abs(x),side=x<0?3:9;
            let candidates;
            if(y>.81&&ax<w*.25)candidates=[2,1];
            else if(ax>w*.24&&y>.30&&y<.84)candidates=[side,side+1,side+2,1];
            else if(y<.47)candidates=[side+3,side+4,side+5,0];
            else candidates=[0,1,2,side];
            const ranked=candidates.map(i=>{
              const a=joints[i],child=joints.find((j,k)=>j[1]===i&&k>i),b=child||[null,null,a[2],a[3]-.08];
              const d=segmentDistance(x,y,a,b);return [i,1/Math.pow(d+.035,3)];
            }).sort((a,b)=>b[1]-a[1]).slice(0,2);
            const total=ranked.reduce((n,r)=>n+r[1],0);ranked.forEach(([i,k],j)=>{ids[v*4+j]=i;weights[v*4+j]=k/total});
          }
          g.setAttribute('skinIndex',new THREE.BufferAttribute(ids,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(weights,4));
          g.computeBoundingBox();g.computeBoundingSphere();parts.push({g,material:mesh.material});
        });
        if(!parts.length)throw Error('No mesh geometry');
        entry.template={joints,parts,name};
      }catch(err){entry.failed=true;console.warn('Enemy GLB fallback:',name,err)}
    })();return entry;
  }
  function mountImported(o,template,kind){
    const group=new THREE.Group(),skinGroup=new THREE.Group(),bones=[];
    group.add(skinGroup);
    for(const [name,parent,x,y,z] of template.joints){
      const b=new THREE.Bone();b.name=name+'_'+bones.length;
      const p=parent<0?[0,0,0]:template.joints[parent].slice(2);
      b.position.set(x-p[0],y-p[1],z-p[2]);(parent<0?skinGroup:bones[parent]).add(b);bones.push(b);
    }
    skinGroup.updateMatrixWorld(true);
    const skeleton=new THREE.Skeleton(bones);
    for(const part of template.parts){
      const m=new THREE.SkinnedMesh(part.g,part.material);skinGroup.add(m);m.bind(skeleton);m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false;
    }
    const height=enemyStats[kind]?.hitbox?.height||34;
    skinGroup.rotation.y=Math.PI/2;group.scale.setScalar(height);
    o.root.add(group);for(const child of o.root.children)if(child!==group)child.visible=false;
    o.imported={group,bones,height,name:template.name};
  }
  function updateImported(o,e,clock,dead,fall,impact){
    const entry=o.importEntry;if(!entry)return false;
    if(!o.imported&&entry.template)mountImported(o,entry.template,e.kind);
    if(!o.imported)return false;
    const {group,bones,height,name}=o.imported;
    if(['fire','frost','arcane'].includes(e.kind)){
      const t=clock*2.4+e.progress*.35,hover=height*(.13+.035*Math.sin(t));
      group.position.y=dead?hover*(1-fall):hover;
      group.rotation.set(0,0,dead?-fall*.22:-impact*.12);
      for(const bone of bones)bone.rotation.set(0,0,0);
      return true;
    }
    if(name==='skeleton-grunt'){
      // Distance-based gait: stance foot moves backwards at a constant rate,
      // swing foot returns forward with a smooth lift. Solve the two-bone leg.
      const stride=.34, stance=.62, L=.23, M=.165;
      const cycle=(e.progress*S)/(height*stride/stance);
      const phase=cycle-Math.floor(cycle), sway=Math.sin(phase*2*Math.PI);
      const drop=.035, bob=.006*(1-Math.cos(phase*4*Math.PI));
      group.position.y=dead?0:height*(-drop+bob);
      group.rotation.set(0,0,dead?-fall*1.35:-impact*.10);
      for(const bone of bones)bone.rotation.set(0,0,0);
      if(dead)return true;
      bones[1].rotation.y=sway*.045;
      bones[2].rotation.y=-sway*.025;
      for(const i of [3,9]){
        const q=(phase+(i===3?.5:0))%1;
        let z,lift;
        if(q<stance){z=stride*(.5-q/stance);lift=0;}
        else{const u=(q-stance)/(1-stance);z=stride*(u*u*(3-2*u)-.5);lift=.065*Math.sin(Math.PI*u);}
        const down=L+M-drop+bob-lift;
        const reach=Math.min(L+M-.001,Math.hypot(z,down));
        const aim=Math.atan2(z,down);
        const hip=-(aim+Math.acos(Math.max(-1,Math.min(1,(L*L+reach*reach-M*M)/(2*L*reach)))));
        const knee=Math.acos(Math.max(-1,Math.min(1,(reach*reach-L*L-M*M)/(2*L*M))));
        bones[i+3].rotation.x=hip;
        bones[i+4].rotation.x=knee;
        bones[i+5].rotation.x=-hip-knee;
        bones[i].rotation.x=.22*Math.cos(q*2*Math.PI);
        bones[i+1].rotation.x=-.10;
      }
      return true;
    }
    if(e.kind==='troll' || name==='rock-golem'){
      const stride=.26, stance=.68, L=.23, M=.165;
      const cycle=(e.progress*S)/(height*stride/stance);
      const phase=cycle-Math.floor(cycle), sway=Math.sin(phase*2*Math.PI);
      const drop=.025, bob=.004*(1-Math.cos(phase*4*Math.PI));
      group.position.y=dead?height*.06*fall:height*(-drop+bob);
      group.rotation.set(0,0,dead?-fall*1.2:-impact*.08);
      for(const bone of bones)bone.rotation.set(0,0,0);
      if(dead)return true;
      bones[0].rotation.y=sway*.03;
      bones[1].rotation.y=-sway*.04;
      bones[2].rotation.y=sway*.02;
      for(const i of [3,9]){
        const q=(phase+(i===3?.5:0))%1;
        let z,lift;
        if(q<stance){z=stride*(.5-q/stance);lift=0;}
        else{const u=(q-stance)/(1-stance);z=stride*(u*u*(3-2*u)-.5);lift=.045*Math.sin(Math.PI*u);}
        const down=L+M-drop+bob-lift;
        const reach=Math.min(L+M-.001,Math.hypot(z,down));
        const aim=Math.atan2(z,down);
        const hip=-(aim+Math.acos(Math.max(-1,Math.min(1,(L*L+reach*reach-M*M)/(2*L*reach)))));
        const knee=Math.acos(Math.max(-1,Math.min(1,(reach*reach-L*L-M*M)/(2*L*M))));
        bones[i+3].rotation.x=hip;
        bones[i+4].rotation.x=knee;
        bones[i+5].rotation.x=-hip-knee;
        bones[i].rotation.x=.14*Math.cos(q*2*Math.PI);
        bones[i+1].rotation.x=-.08;
      }
      return true;
    }
    const heavy=/golem|behemoth/.test(name),caster=name==='necromancer-boss',phase=e.progress*(name==='ice-behemoth'?7:heavy?10:15),a=Math.sin(phase),b=Math.cos(phase);
    const fade=dead?1-fall:1;
    group.position.y=dead?height*.08*fall:caster?height*(.045+.025*Math.sin(clock*2.5)):Math.abs(b)*height*(heavy?.018:.025);
    group.rotation.set(0,0,dead?-fall*1.35:-impact*.16);
    bones[0].rotation.y=a*.05*fade;bones[1].rotation.y=-a*.08*fade;bones[2].rotation.y=a*.04*fade;
    for(const i of [3,9]){
      const sign=i===3?-1:1,s=a*sign*fade;
      bones[i].rotation.x=-s*(heavy?.28:.45)+impact*.12;
      bones[i+1].rotation.x=-.12-Math.max(0,s)*.22;
      bones[i+3].rotation.x=s*(heavy?.32:.52);
      bones[i+4].rotation.x=Math.max(0,-s)*(heavy?.35:.65);
      bones[i+5].rotation.x=-bones[i+3].rotation.x-bones[i+4].rotation.x;
    }
    if(caster&&!dead){
      const cast=Math.pow(Math.max(0,Math.sin(clock*2)),8);
      bones[3].rotation.x=-.25-cast*.65;bones[4].rotation.x=-.25-cast*.35;
      bones[9].rotation.x=-.18-cast*.35;bones[10].rotation.x=-.2;
      for(const i of [6,12]){bones[i].rotation.x=.04; bones[i+1].rotation.x=.08; bones[i+2].rotation.x=-.12;}
    }
    return true;
  }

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
  const authored=new Map();
  const modelCache=new Map(),assetURL=p=>new URL(p,document.baseURI).href;
  let foundryModules;
  function loadAuthored(d){
    const key=d.modelPath+'|'+(d.texturePath||'');if(authored.has(key))return authored.get(key);
    const entry={modelPath:d.modelPath};authored.set(key,entry);
    foundryModules ||= Promise.all([import('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/GLTFLoader.js'),import('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/utils/SkeletonUtils.js')]);
    if(!modelCache.has(d.modelPath))modelCache.set(d.modelPath,foundryModules.then(([m])=>new m.GLTFLoader().loadAsync(assetURL(d.modelPath))));
    entry.promise=(async()=>{try{
      const [gltf,[,utils]]=await Promise.all([modelCache.get(d.modelPath),foundryModules]);
      entry.scene=utils.clone(gltf.scene);entry.clone=utils.clone;entry.clips=gltf.animations||[];
      if(d.texturePath){try{const tex=await new THREE.TextureLoader().loadAsync(assetURL(d.texturePath));tex.flipY=false;tex.colorSpace=THREE.SRGBColorSpace;entry.scene.traverse(o=>{if(o.isMesh){const apply=m=>{const c=m.clone();c.map=tex;c.color?.set(0xffffff);return c};o.material=Array.isArray(o.material)?o.material.map(apply):apply(o.material)}})}catch(err){console.warn('Variant texture missing; using base texture',d.texturePath,err)}}
      return true;
    }catch(err){entry.error=String(err);console.error('Foundry model failed',key,err);modelCache.delete(d.modelPath);authored.delete(key);return false}})();return entry;
  }
  // Beetle SmartRig GLB has skin weights and 31 joints, but no animation tracks.
  // The six verified hip/knee pairs form alternating insect tripod groups.
  function createBeetleGait(model){
    model.updateWorldMatrix(true,true);
    const modelQ=model.getWorldQuaternion(new THREE.Quaternion());
    const localAxis=(bone,axis)=>axis.applyQuaternion(bone.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(modelQ)).normalize();
    const chains=[['Bone_004','Bone_003',1,0],['Bone_007','Bone_006',-1,1],
      ['Bone_012','Bone_011',1,1],['Bone_016','Bone_015',-1,0],
      ['Bone_022','Bone_021',1,0],['Bone_026','Bone_025',-1,1]];
    const legs=[];
    for(const [hipName,kneeName,side,tripod] of chains){
      const hip=model.getObjectByName(hipName),knee=model.getObjectByName(kneeName);
      if(!hip?.isBone||!knee?.isBone||knee.parent!==hip)return null;
      legs.push({hip,knee,side,tripod,hipRest:hip.quaternion.clone(),kneeRest:knee.quaternion.clone(),
        yaw:localAxis(hip,new THREE.Vector3(0,1,0)),
        lift:localAxis(hip,new THREE.Vector3(0,0,side)),
        kneeLift:localAxis(knee,new THREE.Vector3(0,0,side))});
    }
    return {legs,phase:0,blend:0,lastProgress:null,lastClock:null,lastMove:-Infinity};
  }
  function updateBeetleGait(gait,e,clock,dead){
    const dt=gait.lastClock===null?0:Math.max(0,Math.min(.18,clock-gait.lastClock)),progress=Number.isFinite(e.progress)?e.progress:0,
      delta=gait.lastProgress===null?0:progress-gait.lastProgress;
    gait.lastClock=clock;gait.lastProgress=progress;
    const stopped=dead||(e.stun||0)>0||e.rootUntil>clock||e.freezeUntil>clock;
    // Distance-driven legs slow down with the actual enemy and stop on stun/pause.
    if(!stopped&&delta>1e-5&&delta<1){
      const h=enemyStats[e.kind]?.hitbox?.height||24,visual=typeof enemyVisualMultiplier==='function'?enemyVisualMultiplier(e):1;
      const stride=Math.max(8,h*.77*visual);
      gait.phase=(gait.phase+delta*S*2*Math.PI/stride)%(2*Math.PI);gait.lastMove=clock;
    }
    const target=stopped||clock-gait.lastMove>.13?0:1;
    gait.blend=dead?0:gait.blend+(target-gait.blend)*(1-Math.exp(-dt*19));
    for(const leg of gait.legs){
      const a=gait.phase+Math.PI*leg.tripod,sweep=Math.sin(a)*gait.blend,lift=Math.max(0,-Math.cos(a))*gait.blend;
      leg.hip.quaternion.copy(leg.hipRest);
      leg.hip.rotateOnAxis(leg.yaw,leg.side*.24*sweep);leg.hip.rotateOnAxis(leg.lift,.18*lift);
      leg.knee.quaternion.copy(leg.kneeRest);leg.knee.rotateOnAxis(leg.kneeLift,.14*lift);
    }
  }
  function updateAuthored(o,e,clock,dead,fall){
    const a=o.authoredEntry;if(!a?.scene)return false;
    if(!o.authored){const model=a.clone(a.scene),group=new THREE.Group();group.add(model);model.updateMatrixWorld(true);const bounds=new THREE.Box3().setFromObject(model),size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3());if(size.y<=0)return false;const d=enemyStats[e.kind],height=d.hitbox.height/(d.scale||1);model.position.sub(center);model.position.y+=size.y/2;group.scale.setScalar(height/size.y);group.rotation.y=Math.PI/2;for(const c of o.root.children)c.visible=false;o.root.add(group);const mixer=new THREE.AnimationMixer(model),clip=(d.flying?(a.clips.find(c=>/fly|flight|flap|hover|glide/i.test(c.name))||a.clips.find(c=>c.tracks.some(t=>/wing/i.test(t.name)))):null)||a.clips.find(c=>/walk|move|locomotion|crawl|trot|run|march|scuttle|creep|stride|gait|swim|float|hover/i.test(c.name))||a.clips.find(c=>!/idle|stand|death|die|attack|hit|damage/i.test(c.name));if(clip||a.clips.length)mixer.clipAction(clip||a.clips[0]).setLoop(THREE.LoopRepeat,Infinity).play();const wings=[];model.traverse(b=>{if(!b.isBone||!/wing/i.test(b.name))return;if(b.parent?.isBone&&/wing/i.test(b.parent.name))return;const side=/left|[_.-]l(?:$|[_.-])/i.test(b.name)?1:/right|[_.-]r(?:$|[_.-])/i.test(b.name)?-1:Math.sign(b.position.x);if(side)wings.push({bone:b,rest:b.quaternion.clone(),side})});const flightClip=a.clips.find(c=>/fly|flight|flap|hover|glide/i.test(c.name))||a.clips.find(c=>c.tracks.some(t=>/wing/i.test(t.name)));const beetleGait=!clip&&/beetle-base\.glb(?:$|\?)/i.test(a.modelPath||'')?createBeetleGait(model):null;o.authored={group,mixer,last:clock,hasClip:!!(clip||a.clips.length),model,wings,flightClip,beetleGait};}
    const v=o.authored;v.mixer.update(Math.max(0,Math.min(.1,clock-v.last)));v.last=clock;if(v.beetleGait)updateBeetleGait(v.beetleGait,e,clock,dead);const flying=(e.flying??enemyStats[e.kind].flying)&&!(e.groundedUntil>clock);if(flying&&!dead&&!v.flightClip){const path=o.authoredEntry.modelPath||'';const family=String(e.kind)+' '+path;const hz=/bat/i.test(family)?5:/harpy/i.test(family)?2.8:1.7;for(const w of v.wings){w.bone.quaternion.copy(w.rest);w.bone.rotateZ(w.side*Math.sin(clock*hz*Math.PI*2)*.65)}}v.group.position.y=(e.flying??enemyStats[e.kind].flying)&&!(e.groundedUntil>clock)?9+Math.sin(clock*5):0;v.group.rotation.z=dead?-fall*1.2:((e.flying??enemyStats[e.kind].flying)&&!v.hasClip?Math.sin(clock*5)*.09:0);return true;
  }
  // All monster visuals use the rigged Foundry assets. Preserve legacy gameplay IDs.
  const visualAliases={infantry:'skeleton-base',runner:'hound-base',swarm:'beetle-base',armored:'knight-base',fire:'elemental-flame',frost:'golem-frost',venom:'scorpion-venom',storm:'elemental-charged',troll:'orc-base',boss:'knight-royal',electro:'elemental-charged',iron:'beetle-base',shadow:'knight-cursed',slime:'elemental-poison',slimelet:'elemental-poison',berserker:'orc-berserker',drummer:'orc-raider',duskbat:'bat-base',harpy:'harpy-base',wyvern:'gargoyle-obsidian',gargoyle:'gargoyle-base',arcane:'golem-arcane',skeleton:'skeleton-base',cleric:'knight-royal',necromancer:'skeleton-drowned',guardian:'golem-crystal',queen:'harpy-storm',titan:'golem-frost',brood:'scorpion-venom',breaker:'orc-warlord',archlich:'elemental-arcane',dragon:'gargoyle-obsidian',fallenking:'knight-fallen',ram:'golem-base',demolition:'orc-raider',siegetroll:'orc-warlord',catapult:'golem-crystal',siegegolem:'golem-base'};
  function createEnemyRig(e){
    const root=new THREE.Group();enemyGroup.add(root);
    const profile=foundryEnemyStats[e.kind]||foundryEnemyStats[visualAliases[e.kind]]||foundryEnemyStats['skeleton-base'];
    const o={root,joints:{},def:{},heading:e.heading||0,authoredEntry:loadAuthored(profile)};
    // No procedural mesh fallback; wait for the GLB instead.
    o.updateImported=(...args)=>{updateAuthored(o,...args);return true};
    return o;
  }

createEnemyRig.preload=kind=>loadAuthored(enemyStats[kind]).promise;
return createEnemyRig;
}

