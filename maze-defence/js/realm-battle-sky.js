/* World-space scenery for the two non-Aetheris realms.
 * The floating fragments and weather share the battlefield's world units,
 * origin and exact camera. A separate depth pass keeps scenery decorative
 * and prevents any fragment or mist from covering the playable board.
 */
function createRealmBattleSky(T, realm, options={}) {
  if (realm !== 'abyss' && realm !== 'aeternum') return null;
  const winter = realm === 'aeternum';
  const sky = new T.Scene();
  const boardWidth=Number(options.boardWidth)||1968;
  const boardDepth=Number(options.boardDepth)||boardWidth;
  const tile=Number(options.tile)||48;
  const half=Math.max(boardWidth,boardDepth)/2;
  // Match the authored square terrain rim, including the desert city's
  // extra-wide margin. The satellite rocks start outside this solid edge.
  const edge=half+(options.mapId==='bastions'?25*tile:Math.max(8*tile,half*.24));
  const abyssTheme=options.abyssTheme||{slate:0x52505d,dark:0x302936,accent:0x9571c1};
  const reducedMotion = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  let seed = winter ? 4171 : 8537;
  function rand() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const range = (a,b) => a + (b-a)*rand();
  const canvasTexture = (w,h,paint) => {
    const canvas = document.createElement('canvas');
    canvas.width=w; canvas.height=h;
    const ctx=canvas.getContext('2d');
    if (!ctx) throw new Error('Sky texture unavailable');
    paint(ctx,w,h);
    const tex=new T.CanvasTexture(canvas);
    tex.colorSpace=T.SRGBColorSpace;
    return tex;
  };
  // The original map materials and lights are left alone. Only this backdrop
  // changes palette; it never covers the playing surface.
  sky.background=canvasTexture(8,256,(ctx,w,h)=>{
    const g=ctx.createLinearGradient(0,0,0,h);
    const stops=winter
      ? [[0,'#65889f'],[.44,'#9db9ca'],[.76,'#c0d4df'],[1,'#92adbf']]
      : [[0,'#0a0913'],[.42,'#171025'],[.74,'#2a193a'],[1,'#110d1b']];
    for(const [p,c] of stops)g.addColorStop(p,c);
    ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  });
  const fogTex=canvasTexture(256,128,(ctx,w,h)=>{
    // Layer a few diffuse elliptical wisps. No harsh flat billboard edges.
    for(let i=0;i<11;i++){
      const x=range(.13,.87)*w,y=range(.28,.72)*h,r=range(24,54);
      ctx.save();ctx.translate(x,y);ctx.scale(1.55,.70);
      const g=ctx.createRadialGradient(0,0,0,0,0,r);
      g.addColorStop(0,'rgba(255,255,255,.32)');
      g.addColorStop(.42,'rgba(255,255,255,.15)');
      g.addColorStop(1,'rgba(255,255,255,0)');
      ctx.fillStyle=g;ctx.fillRect(-r,-r,r*2,r*2);ctx.restore();
    }
    // Fade alpha to zero at the texture boundary.
    ctx.globalCompositeOperation='destination-in';
    ctx.save();ctx.translate(w/2,h/2);ctx.scale(w/2,h/2);
    const mask=ctx.createRadialGradient(0,0,.15,0,0,1);
    mask.addColorStop(0,'white');mask.addColorStop(.55,'white');mask.addColorStop(1,'transparent');
    ctx.fillStyle=mask;ctx.fillRect(-1,-1,2,2);ctx.restore();
  });
  const mist=[];
  // Slow low-lying wisps which occupy actual locations in the void,
  // curving around the square ledges instead of scrolling with the screen.
  const mistGeo=new T.PlaneGeometry(1,1);
  mistGeo.rotateX(-Math.PI/2);
  const mistSlots=[
    [-1.03,-.67,-.33,1.27,.44,.30],
    [1.25,-.48,-.28,1.02,.39,-.68],
    [-.83,1.19,-.37,1.36,.48,.17],
    [.63,1.40,-.47,1.42,.37,-.20],
    [.42,-1.46,-.33,1.24,.44,.39],
    [-1.46,.35,-.37,1.34,.43,1.31],
    [1.50,.71,-.39,1.22,.38,.92]
  ];
  mistSlots.forEach(([x,z,y,w,h,angle],i)=>{
    const material=new T.MeshBasicMaterial({map:fogTex,color:winter?0xe5f2fa:0x8b55b7,transparent:true,opacity:winter?.64:.42,depthWrite:false,side:T.DoubleSide,toneMapped:false});
    const mesh=new T.Mesh(mistGeo,material);
    mesh.rotation.y=angle;
    mesh.scale.set(w*edge,1,h*edge);
    sky.add(mesh);mist.push({mesh,x,y,z,angle,phase:i*1.41});
  });

  const rockMat=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,side:T.DoubleSide});
  function rock(seedOffset){
    // Layered angular slabs, tapering to uneven undersides. Every triangle
    // uses a subdued face colour, so this needs neither lights nor shadows.
    const p=[],c=[],n=8;
    function tri(a,b,d,hex,shade=1){
      const colour=new T.Color(hex).multiplyScalar(shade);
      p.push(...a,...b,...d);
      for(let k=0;k<3;k++)c.push(colour.r,colour.g,colour.b);
    }
    // Chipped, block-like plateau tops, with broad walls matching the
    // actual square terrain slabs and jagged, fractured lower strata.
    const outline=[[-.75,-.94],[.48,-.98],[.93,-.48],[.96,.60],[.47,.92],[-.56,.96],[-.97,.48],[-.92,-.48]];
    const footprint=outline.map(([x,z])=>[x*range(.84,1.13),z*range(.80,1.13)*.79]);
    const rings=[];
    const layers=winter?[[.91,.15],[1,.01],[.88,-.23],[.57,-.55],[.19,-.88]]
                       :[[.88,.15],[1,.02],[.97,-.19],[.72,-.42],[.33,-.76],[.10,-.97]];
    for(let j=0;j<layers.length;j++){
      const [scale,y]=layers[j],shiftX=j<2?0:range(-.09,.09),shiftZ=j<2?0:range(-.09,.09);
      rings.push(footprint.map(([x,z])=>[x*scale+shiftX,y+range(-.035,.035),z*scale+shiftZ]));
    }
    const top=winter?new T.Color(0xe1edf3):new T.Color(abyssTheme.slate).lerp(new T.Color(0x493b52),.26);
    const dark=winter?new T.Color(0x456c89):new T.Color(abyssTheme.dark).lerp(new T.Color(0x130f1e),.28);
    const colours=winter?[0xc8dce6,0x91b7cb,0x668fa8,0x456c89]:[
      top.clone().lerp(dark,.35),top.clone().lerp(dark,.55),top.clone().lerp(dark,.69),dark,dark.clone().multiplyScalar(.77)
    ];
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      tri([-.03,.16,.02],rings[0][j],rings[0][i],top,range(.91,1.05));
      for(let k=0;k<rings.length-1;k++){
        const a=rings[k][i],b=rings[k][j],d=rings[k+1][i],e=rings[k+1][j];
        const face=(i===0||i===1||i===7?1.04:.82)*range(.94,1.06);
        tri(a,b,d,colours[k],face);tri(b,e,d,colours[k],face*.94);
      }
      const last=rings[rings.length-1];
      tri(last[i],last[j],[.04,-1.04,-.03],dark,.73);
    }
    // Small terrain fragments on each plateau. A few muted shards hint
    // at the same geology/crystals found on the corresponding dungeon.
    const tint=winter?new T.Color(0xb6d6e7):new T.Color(abyssTheme.accent).lerp(new T.Color(0x352b43),.58);
    const count=winter?3:2+(seedOffset%2);
    for(let k=0;k<count;k++){
      const x=range(-.47,.47),z=range(-.36,.36),w=range(.07,.13),h=range(.11,.31);
      const a=[x-w,.15,z-w],b=[x+w,.15,z-w],d=[x+w,.15,z+w],e=[x-w,.15,z+w],tip=[x+range(-.04,.04),.15+h,z+range(-.04,.04)];
      tri(a,b,tip,tint,.91);tri(b,d,tip,tint,.73);tri(d,e,tip,tint,.82);tri(e,a,tip,tint,1.03);
    }
    const geom=new T.BufferGeometry();
    geom.setAttribute('position',new T.Float32BufferAttribute(p,3));
    geom.setAttribute('color',new T.Float32BufferAttribute(c,3));
    geom.computeBoundingSphere();
    return new T.Mesh(geom,rockMat);
  }

  // Place differently sized satellites just beyond the perimeter, with
  // additional broken chips near some of the larger fragments. These are
  // world anchors: opposite sides are revealed as the game camera orbits.
  const rockSlots=[
    [-1.19,-.66,.105,-.16],[.34,-1.20,.104,-.15],
    [1.28,.48,.095,-.18],[.67,1.24,.116,-.15],
    [1.20,-.88,.128,-.10],[-.35,1.18,.087,-.18],
    [-1.21,.83,.126,-.12],[-1.30,.03,.082,-.22],
    [1.46,-.63,.040,-.22],[-1.42,.94,.047,-.23],
    [-.61,1.38,.040,-.27],[.10,-1.43,.049,-.23]
  ];
  const rocks=rockSlots.map(([x,z,size,y],i)=>{
    const obj=rock(i);sky.add(obj);
    obj.rotation.y=range(-.42,.42)+(i%4)*Math.PI/2;
    obj.scale.setScalar(size*edge);
    return {obj,x,y,z,angle:obj.rotation.y,phase:i*1.7};
  });

  let snow=null;
  if(winter){
    const tex=canvasTexture(32,32,(ctx,w,h)=>{
      const g=ctx.createRadialGradient(16,16,0,16,16,15);
      g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.42,'rgba(255,255,255,.65)');g.addColorStop(1,'rgba(255,255,255,0)');
      ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
    });
    const count=144,position=new Float32Array(count*3);
    const flakes=Array.from({length:count},()=>({x:rand(),y:rand(),z:rand(),speed:range(.025,.065),sway:range(.008,.022)}));
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.BufferAttribute(position,3).setUsage(T.DynamicDrawUsage));
    const points=new T.Points(geo,new T.PointsMaterial({map:tex,color:0xf4faff,size:2.6,sizeAttenuation:false,transparent:true,opacity:.66,depthWrite:false,toneMapped:false}));
    points.frustumCulled=false;sky.add(points);
    snow={flakes,position,geo,points};
  }

  const initialTime=performance.now();
  let previousQuality=-1;
  function update(now, quality){
    const t=reducedMotion?0:Math.min(Math.max(0,(now-initialTime)*.001),1e7);
    const detail=Math.max(.25,Math.min(1,quality));
    rocks.forEach((r,i)=>{
      r.obj.visible=i<Math.max(4,Math.ceil(rocks.length*detail));
      const drift=Math.sin(t*.09+r.phase)*.009;
      r.obj.position.set((r.x+drift)*edge,(r.y+Math.sin(t*.13+r.phase)*.009)*edge,(r.z+Math.sin(t*.075+r.phase)*.006)*edge);
      r.obj.rotation.y=r.angle+Math.sin(t*.065+r.phase)*.025;
    });
    mist.forEach((m,i)=>{
      m.mesh.visible=i<Math.max(3,Math.ceil(mist.length*detail));
      m.mesh.position.set((m.x+Math.sin(t*.055+m.phase)*.065)*edge,(m.y+Math.sin(t*.046+m.phase)*.016)*edge,(m.z+Math.sin(t*.039+m.phase)*.044)*edge);
    });
    if(snow){
      if(detail!==previousQuality)snow.geo.setDrawRange(0,Math.ceil(snow.flakes.length*detail));
      const wrap=v=>((v%1)+1)%1;
      snow.flakes.forEach((f,i)=>{
        const x=wrap(f.x+t*.010+Math.sin(t*.45+i)*f.sway);
        const y=wrap(f.y-t*f.speed);
        const z=wrap(f.z+t*.003+Math.cos(t*.28+i)*f.sway);
        snow.position[i*3]=(x*2-1)*edge*1.9;
        snow.position[i*3+1]=(y*1.60-.46)*edge;
        snow.position[i*3+2]=(z*2-1)*edge*1.9;
      });
      snow.geo.attributes.position.needsUpdate=true;
    }
    previousQuality=detail;
  }
  return {
    render(renderer,scene,camera,width,height,now,quality){
      update(now,quality);
      const oldClear=renderer.autoClear,oldBackground=scene.background;
      try{
        renderer.autoClear=true;
        // Reuse the actual gameplay camera and its projection. No separate
        // viewport camera: scroll, zoom, pan and orbit act on both together.
        renderer.render(sky,camera);
        // Clear depth alone, then paint the real battlefield over the sky.
        renderer.autoClear=false;renderer.clearDepth();
        scene.background=null;renderer.render(scene,camera);
      }finally{
        scene.background=oldBackground;renderer.autoClear=oldClear;
      }
    }
  };
}

