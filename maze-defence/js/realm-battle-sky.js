/* Realm scenery in world coordinates, rendered with the battlefield camera.
 * The gameplay scene is drawn over this decorative pass so weather and
 * fragments cannot hide towers, enemies, paths or input targets.
 */
function createRealmBattleSky(T, realm, options={}) {
  if (!['aetheris','abyss','aeternum'].includes(realm)) return null;
  const winter=realm==='aeternum',abyss=realm==='abyss';
  const sky=new T.Scene();
  const boardWidth=Number(options.boardWidth)||1968,boardDepth=Number(options.boardDepth)||boardWidth;
  const tile=Number(options.tile)||48,half=Math.max(boardWidth,boardDepth)/2;
  const mapId=options.mapId||'crossroads';
  // Respect the actual sculpted rim, including the maps with extra-wide
  // mountain bands. These anchors never enter the solid terrain footprint.
  const bands={abyss:8,bastions:25,triad:16,crossroads:10,citadel:12,labyrinth:12,crossing:9,frontier:11};
  const edge=half+Math.max((bands[mapId]||8)*tile,half*.24);
  const theme=options.biome||{style:'highland',ground:[0x577842,0x91af58],stone:[0x8c9b91,0x566d70],soil:0x806c48,plants:[0x315f38,0x527c42,0x80a652],accent:0x63b8c9};
  const abyssTheme=options.abyssTheme||{slate:0x52505d,dark:0x302936,accent:0x9571c1};
  const desert=!abyss&&!winter&&theme.style==='desert';
  const arcane=!abyss&&!winter&&theme.style==='arcane';
  const reducedMotion=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  let seed=winter?4171:abyss?8537:6271;
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const range=(a,b)=>a+(b-a)*rand(),pick=a=>a[Math.floor(rand()*a.length)];
  const color=c=>new T.Color(c);
  const mix=(a,b,t)=>color(a).lerp(color(b),t);
  const canvasTexture=(w,h,paint)=>{
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
    const ctx=canvas.getContext('2d');if(!ctx)throw Error('Sky texture unavailable');
    paint(ctx,w,h);const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;return tex;
  };
  // Aetheris has a clear blue sky, Abyssal a restrained violet void, Aeternum
  // a pale winter sky. Only the background is tinted, never the playable map.
  sky.background=canvasTexture(8,256,(ctx,w,h)=>{
    const g=ctx.createLinearGradient(0,0,0,h);
    const stops=abyss?[[0,'#0b0915'],[.46,'#1a1229'],[.78,'#2c1c3d'],[1,'#13101e']]
      :winter?[[0,'#6b91ae'],[.48,'#a9c6d8'],[.78,'#ccdde7'],[1,'#96b3c7']]
      :arcane?[[0,'#465e7c'],[.62,'#8299b6'],[1,'#68839b']]
      :[[0,'#79aac8'],[.48,'#a4cbdc'],[.80,'#c3dce6'],[1,'#a0c3d4']];
    for(const [p,c] of stops)g.addColorStop(p,c);
    ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  });
  // Give the miniature terrain actual flat-shaded geometry and lighting,
  // not the uniformly lit pebble silhouettes of the earlier backdrop.
  const lights=options.lighting||{};
  const hemi=new T.HemisphereLight(winter?0xe5f3ff:(lights.ambient??(abyss?0xd0cbe1:0xf1f4e7)),
    winter?0x66839f:(lights.ground??(abyss?0x31263f:0x485b42)),1.28);
  const sun=new T.DirectionalLight(winter?0xe5f2ff:(lights.sun??(abyss?0xe7e1f3:0xfff3df)),1.75);
  sun.position.set(-55,95,40);sky.add(hemi,sun);
  const terrainMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:1,flatShading:true,side:T.DoubleSide});
  const topPalette=winter?[0xc1dce9,0xeaf3f8,0xd8e9f3]
    :abyss?[mix(abyssTheme.slate,abyssTheme.dark,.18),color(abyssTheme.slate),mix(abyssTheme.slate,0x8b8493,.25)]
    :theme.ground||[0x577842,0x91af58];
  const cliffPalette=winter?[0x9abbd3,0x719cb9,0x4b7998,0x375772]
    :abyss?[mix(abyssTheme.slate,abyssTheme.dark,.42),color(abyssTheme.dark),mix(abyssTheme.dark,0x1b1423,.19),mix(abyssTheme.dark,0x100d17,.36)]
    :[theme.soil||0x806c48,theme.stone?.[0]||0x8c9b91,theme.stone?.[1]||0x566d70,mix(theme.stone?.[1]||0x566d70,0x26373c,.36)];
  const accent=winter?color(0xbfe4f7):abyss?mix(abyssTheme.accent,abyssTheme.slate,.25):color(theme.accent||0x63b8c9);

  function makeFragment(index,large){
    const pos=[],cols=[];
    function tri(a,b,c,base,shade=1){
      const q=color(base).multiplyScalar(shade);pos.push(...a,...b,...c);
      for(let i=0;i<3;i++)cols.push(q.r,q.g,q.b);
    }
    function quad(a,b,c,d,base,shade=1){tri(a,b,c,base,shade);tri(a,c,d,base,shade)}
    // Six outward-facing quads. The unindexed mesh gives every exposed
    // block face its own sharp normal and characteristic tile edge.
    function box(x,y,z,w,h,d,c){
      const a=x-w/2,b=x+w/2,f=z-d/2,g=z+d/2,l=y,u=y+h;
      quad([a,u,f],[a,u,g],[b,u,g],[b,u,f],c,1.03);
      quad([a,l,f],[b,l,f],[b,l,g],[a,l,g],c,.82);
      quad([a,l,f],[a,u,f],[b,u,f],[b,l,f],c,.85);
      quad([b,l,g],[b,u,g],[a,u,g],[a,l,g],c,1);
      quad([a,l,g],[a,u,g],[a,u,f],[a,l,f],c,1);
      quad([b,l,f],[b,u,f],[b,u,g],[b,l,g],c,.87);
    }
    function cone(x,y,z,h,r0,r1,c,n=6,offset=0,leanX=0,leanZ=0){
      for(let j=0;j<n;j++){
        const a=offset+j*2*Math.PI/n,b=offset+(j+1)*2*Math.PI/n;
        const p=[x+r0*Math.cos(a),y,z+r0*Math.sin(a)],q=[x+r0*Math.cos(b),y,z+r0*Math.sin(b)];
        const v=[x+leanX+r1*Math.cos(a),y+h,z+leanZ+r1*Math.sin(a)],w=[x+leanX+r1*Math.cos(b),y+h,z+leanZ+r1*Math.sin(b)];
        quad(p,v,w,q,c,.90+j%3*.052);
        tri([x+leanX,y+h,z+leanZ],w,v,c,1.03);
      }
    }
    const n=large?11:5,step=2/n;
    const sx=range(.83,1.02),sz=range(.75,.96),biasX=range(-.08,.08),biasZ=range(-.07,.07);
    const cells=new Map(),key=(x,z)=>x+','+z,at=(x,z)=>cells.get(key(x,z));
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const x=(i+.5)*step-1,z=(j+.5)*step-1;
      const dx=Math.abs(x-biasX)/sx,dz=Math.abs(z-biasZ)/sz;
      // Broken square outline with chopped corners and irregular ledges.
      const r=Math.max(dx,dz,.67*(dx+dz)),tear=.10*Math.sin(i*1.7+j*.81+index)+range(-.055,.065);
      if(r>1+tear)continue;
      const central=Math.max(0,1-r),relief=(Math.sin(i*.86+index)+Math.cos(j*.89-index))*.24;
      const tier=Math.max(0,Math.min(3,Math.floor(central*2.8+relief+rand()*.70)));
      const top=.09+tier*(large?.13:.09);
      const bottom=-(.21+Math.floor(central*5.4)*.23+(index%3)*.065);
      const terrainHue=Math.max(.10,Math.min(.90,.5+.22*Math.sin(i*.58+j*.32+index)+.12*Math.cos(j*.69-index)+range(-.08,.08)));
      cells.set(key(i,j),{i,j,x,z,top,bottom,r,ground:mix(topPalette[0],topPalette[topPalette.length-1],terrainHue)});
    }
    // Keep only connected land. Tiny surrounding fragments are separate
    // authored anchors, rather than stray blocks suspended inside a mesh.
    const mid=Math.floor(n/2),seen=new Set(),todo=[[mid,mid]];
    while(todo.length){const [i,j]=todo.pop(),k=key(i,j);if(seen.has(k)||!at(i,j))continue;seen.add(k);todo.push([i+1,j],[i-1,j],[i,j+1],[i,j-1]);}
    for(const k of cells.keys())if(!seen.has(k))cells.delete(k);
    const dirs=[[-1,0],[1,0],[0,-1],[0,1]];
    function edgeWall(cell,dir,lo,hi){
      if(hi-lo<.001)return;
      const {x,z,top}=cell,a=x-step/2,b=x+step/2,f=z-step/2,g=z+step/2;
      // Split every visible wall into a thin turf/snow cap, a rock shelf,
      // and several darker mineral bands. Use height-relative boundaries
      // so neighbouring columns create real terraces, not painted stripes.
      const breaks=[lo,hi,top-.075,top-.24,top-.47,top-.72,top-.96,top-1.19].filter(v=>v>=lo&&v<=hi).sort((a,b)=>a-b);
      const [dx,dz]=dir;
      for(let l=0;l<breaks.length-1;l++){
        const low=breaks[l],high=breaks[l+1];if(high-low<.001)continue;
        const depth=top-(low+high)/2;
        const c=depth<.075?mix(cell.ground,cliffPalette[0],winter?.10:abyss?.48:.22):cliffPalette[depth<.24?0:depth<.47?1:depth<.72?2:3];
        const shade=.89+(.12*((cell.i*17+cell.j*11+l*3)%9)/8);
        if(dx===-1)quad([a,low,g],[a,high,g],[a,high,f],[a,low,f],c,shade);
        if(dx===1)quad([b,low,f],[b,high,f],[b,high,g],[b,low,g],c,shade);
        if(dz===-1)quad([a,low,f],[a,high,f],[b,high,f],[b,low,f],c,shade);
        if(dz===1)quad([b,low,g],[b,high,g],[a,high,g],[a,low,g],c,shade);
      }
    }
    const rim=[];
    for(const cell of cells.values()){
      const {x,z,i,j,top,bottom,ground}=cell,a=x-step/2,b=x+step/2,f=z-step/2,g=z+step/2;
      quad([a,top,f],[a,top,g],[b,top,g],[b,top,f],ground,range(.94,1.05));
      quad([a,bottom,f],[b,bottom,f],[b,bottom,g],[a,bottom,g],cliffPalette[3],.90);
      for(const dir of dirs){
        const other=at(i+dir[0],j+dir[1]);
        if(!other){edgeWall(cell,dir,bottom,top);rim.push(cell);}
        else{
          edgeWall(cell,dir,Math.max(bottom,other.top),top);
          edgeWall(cell,dir,bottom,Math.min(top,other.bottom));
        }
      }
    }

    function pine(x,y,z,h){
      const evergreen=winter?color(0x345866):color(pick(theme.plants||[0x315f38,0x527c42,0x80a652]));
      box(x,y,z,h*.08,h*.55,h*.08,winter?0x625e56:0x645039);
      for(let k=0;k<3;k++){
        const r=h*(.31-k*.065),height=h*(.43-k*.025),base=y+h*(.19+k*.23);
        if(winter){
          cone(x,base,z,height*.69,r,r*.29,evergreen,6,.34);
          cone(x,base+height*.69,z,height*.31,r*.29,.006,0xe1eef4,6,.34);
        }else cone(x,base,z,height,r,.008,mix(evergreen,0xb0c77a,k*.12),6,.34);
      }
    }
    function crystal(x,y,z,h,w){
      const body=mix(accent,winter?0x709ebd:abyssTheme.dark,.20);
      cone(x,y,z,h*.73,w*.72,w,body,5,.15);
      cone(x,y+h*.73,z,h*.27,w,.002,accent,5,.15,h*.09,-h*.04);
    }
    function ruinedPillar(x,y,z){
      const base=mix(abyssTheme.slate,abyssTheme.dark,.35);
      box(x,y,z,.16,.055,.15,base);
      for(let k=0;k<3;k++)box(x+(k===2?.015:0),y+.055+k*.075,z,.105-k*.008,.072,.10,base);
      box(x+.11,y,z-.025,.08,.055,.07,base);
    }
    function deadTree(x,y,z){
      const wood=mix(abyssTheme.dark,0x110c19,.35);
      cone(x,y,z,.30,.035,.017,wood,5,.1,.021,.002);
      cone(x+.012,y+.11,z,.15,.022,.006,wood,5,.1,-.13,.02);
      cone(x+.022,y+.16,z,.13,.020,.005,wood,5,.1,.12,-.035);
    }
    function cactus(x,y,z){
      const c=0x5a8550;
      box(x,y,z,.05,.23,.052,c);
      box(x-.043,y+.09,z,.071,.039,.036,c);
      box(x-.069,y+.09,z,.036,.11,.037,c);
      box(x+.044,y+.13,z,.068,.03,.032,c);
      box(x+.069,y+.13,z,.030,.07,.035,c);
    }
    const sites=[...cells.values()].filter(c=>c.r<.84).sort((a,b)=>a.r-b.r);
    const used=[];
    function site(){
      const choices=sites.filter(c=>used.every(v=>Math.hypot(c.x-v.x,c.z-v.z)>(large?.29:.21)));
      if(!choices.length)return null;const c=pick(choices);used.push(c);return c;
    }
    if(large){
      // Trees, crystals and broken masonry give the pieces the same scale
      // cues and characteristic landmarks as the corresponding battlefield.
      const count=abyss?4:winter?4:desert?3:arcane?4:5;
      for(let k=0;k<count;k++){
        const c=site();if(!c)break;const {x,top:y,z}=c;
        if(abyss){
          if(k===0&&index%3===0)ruinedPillar(x,y,z);
          else if(k===1&&index%2===0)deadTree(x,y,z);
          else{crystal(x,y,z,range(.19,.37),range(.045,.075));if(k===0)crystal(x+.08,y,z-.05,.14,.044);}
        }else if(arcane)crystal(x,y,z,range(.19,.33),range(.045,.07));
        else if(desert)cactus(x,y,z);
        else pine(x,y,z,range(.23,.38));
      }
      for(let k=0;k<6;k++){
        const c=site();if(!c)break;
        const {x,top:y,z}=c;
        const c0=winter?0x9ebed0:abyss?cliffPalette[1]:theme.stone?.[0]||0x8c9b91;
        box(x,y+.003,z,range(.045,.085),range(.025,.057),range(.045,.085),c0);
      }
    }else if(abyss||arcane){const c=site();if(c&&index%2===0)crystal(c.x,c.top,c.z,.19,.055);}
    if(winter&&large){
      // Fractured blue ice teeth beneath the overhang.
      for(let k=0;k<5&&rim.length;k++){
        const c=pick(rim),len=range(.13,.32);
        cone(c.x,c.bottom-len,c.z,len,.005,range(.035,.06),0x91bfd8,5,.3);
      }
    }
    if(abyss&&large){
      // Fine fractured surface seams: contained within their own top tile
      // to avoid hovering over differently elevated terraces.
      for(let k=0;k<4;k++){
        const c=pick(sites);if(!c)continue;
        const y=c.top+.004,x=c.x,z=c.z,d=step*.37,w=.010;
        const p=[x-d,y,z-d*.57],q=[x-.022,y,z+.032],r=[x+d,y,z+d*.25];
        quad(p,q,[q[0]+w,y,q[2]-w],[p[0]+w,y,p[2]-w],abyssTheme.dark,.63);
        quad(q,r,[r[0]+w,y,r[2]-w],[q[0]+w,y,q[2]-w],abyssTheme.dark,.63);
        if(k===0)quad([q[0]+w,y,q[2]-w],[r[0]+w,y,r[2]-w],[r[0]+1.4*w,y,r[2]-1.4*w],[q[0]+1.4*w,y,q[2]-1.4*w],accent,.55);
      }
    }
    const geom=new T.BufferGeometry();
    geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geom.setAttribute('color',new T.Float32BufferAttribute(cols,3));
    geom.computeVertexNormals();geom.computeBoundingSphere();
    return new T.Mesh(geom,terrainMaterial);
  }

  // Broad but asymmetrically broken fragments along all four sides, smaller
  // debris nearby and a little lower. The angular terrain stays aligned to
  // the world grid; its geometry has the same physical scale as the map.
  const rockSlots=[
    [-1.30,-.58,.155,-.145],[.32,-1.29,.155,-.16],
    [1.32,.48,.173,-.18],[.68,1.29,.16,-.16],
    [1.32,-.87,.183,-.13],[-.44,1.29,.132,-.19],
    [-1.34,.88,.166,-.15],[-1.24,.09,.10,-.22],
    [1.57,-.59,.050,-.25],[-1.58,.96,.055,-.25],
    [-.61,1.52,.051,-.29],[.11,-1.54,.052,-.25]
  ];
  const rocks=rockSlots.map(([x,z,size,y],i)=>{
    const obj=makeFragment(i,i<8);sky.add(obj);
    obj.rotation.y=range(-.12,.12)+(i%4)*Math.PI/2;
    obj.scale.setScalar(size*edge);
    return{obj,x,y,z,angle:obj.rotation.y,phase:i*1.7};
  });

  // Soft clouds and mist have world-space anchors beneath the islands.
  // Broad, uneven wisps rather than straight screen-fixed fog bands.
  const cloudTex=canvasTexture(256,128,(ctx,w,h)=>{
    for(let i=0;i<13;i++){
      const x=range(.17,.83)*w,y=range(.31,.69)*h,r=range(24,51);
      ctx.save();ctx.translate(x,y);ctx.scale(abyss?1.55:1.20,abyss?.73:.86);
      const g=ctx.createRadialGradient(0,0,0,0,0,r);
      g.addColorStop(0,abyss?'rgba(255,255,255,.29)':'rgba(255,255,255,.48)');
      g.addColorStop(.42,abyss?'rgba(255,255,255,.14)':'rgba(255,255,255,.29)');
      g.addColorStop(1,'rgba(255,255,255,0)');
      ctx.fillStyle=g;ctx.fillRect(-r,-r,r*2,r*2);ctx.restore();
    }
    ctx.globalCompositeOperation='destination-in';
    ctx.save();ctx.translate(w/2,h/2);ctx.scale(w/2,h/2);
    const mask=ctx.createRadialGradient(0,0,.10,0,0,1);
    mask.addColorStop(0,'white');mask.addColorStop(.62,'white');mask.addColorStop(1,'transparent');
    ctx.fillStyle=mask;ctx.fillRect(-1,-1,2,2);ctx.restore();
  });
  const mist=[],mistGeo=new T.PlaneGeometry(1,1);mistGeo.rotateX(-Math.PI/2);
  const cloudSlots=[
    [-1.07,-.67,-.48,1.27,.61,.30],[1.31,-.48,-.52,1.02,.53,-.68],
    [-.83,1.25,-.49,1.36,.63,.17],[.63,1.50,-.57,1.42,.48,-.20],
    [.42,-1.46,-.51,1.24,.53,.39],[-1.46,.35,-.50,1.34,.52,1.31],
    [1.55,.71,-.48,1.22,.50,.92]
  ];
  cloudSlots.forEach(([x,z,y,w,h,angle],i)=>{
    const material=new T.MeshBasicMaterial({map:cloudTex,color:abyss?0x8b55b7:winter?0xe5f2fa:0xf0f7fc,transparent:true,opacity:abyss?.39:winter?.54:.56,depthWrite:false,side:T.DoubleSide,toneMapped:false});
    const mesh=new T.Mesh(mistGeo,material);mesh.rotation.y=angle;mesh.scale.set(w*edge,1,h*edge);sky.add(mesh);
    mist.push({mesh,x,y,z,phase:i*1.41});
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
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(position,3).setUsage(T.DynamicDrawUsage));
    const points=new T.Points(geo,new T.PointsMaterial({map:tex,color:0xf4faff,size:2.6,sizeAttenuation:false,transparent:true,opacity:.66,depthWrite:false,toneMapped:false}));
    points.frustumCulled=false;sky.add(points);snow={flakes,position,geo,points};
  }
  const initialTime=performance.now();let previousQuality=-1;
  function update(now,quality){
    const t=reducedMotion?0:Math.min(Math.max(0,(now-initialTime)*.001),1e7),detail=Math.max(.25,Math.min(1,quality));
    rocks.forEach((r,i)=>{
      r.obj.visible=i<Math.max(4,Math.ceil(rocks.length*detail));
      if(!r.obj.visible)return;
      r.obj.position.set((r.x+Math.sin(t*.09+r.phase)*.006)*edge,(r.y+Math.sin(t*.13+r.phase)*.007)*edge,(r.z+Math.sin(t*.075+r.phase)*.005)*edge);
      r.obj.rotation.y=r.angle+Math.sin(t*.065+r.phase)*.012;
    });
    mist.forEach((m,i)=>{
      m.mesh.visible=i<Math.max(3,Math.ceil(mist.length*detail));
      if(!m.mesh.visible)return;
      m.mesh.material.opacity=(abyss?.39:winter?.54:.56)*(.91+.09*Math.sin(t*.09+m.phase));
      m.mesh.position.set((m.x+Math.sin(t*.055+m.phase)*.065)*edge,(m.y+Math.sin(t*.046+m.phase)*.016)*edge,(m.z+Math.sin(t*.039+m.phase)*.044)*edge);
    });
    if(snow){
      if(detail!==previousQuality)snow.geo.setDrawRange(0,Math.ceil(snow.flakes.length*detail));
      const wrap=v=>((v%1)+1)%1;
      for(let i=0,count=Math.ceil(snow.flakes.length*detail);i<count;i++){
        const f=snow.flakes[i];
        const x=wrap(f.x+t*.010+Math.sin(t*.45+i)*f.sway),y=wrap(f.y-t*f.speed),z=wrap(f.z+t*.003+Math.cos(t*.28+i)*f.sway);
        snow.position[i*3]=(x*2-1)*edge*1.9;
        snow.position[i*3+1]=(y*1.60-.46)*edge;
        snow.position[i*3+2]=(z*2-1)*edge*1.9;
      }
      snow.geo.attributes.position.needsUpdate=true;
    }
    previousQuality=detail;
  }
  return{render(renderer,scene,camera,width,height,now,quality){
    update(now,quality);
    const oldClear=renderer.autoClear,oldBackground=scene.background;
    try{
      renderer.autoClear=true;renderer.render(sky,camera);
      renderer.autoClear=false;renderer.clearDepth();scene.background=null;renderer.render(scene,camera);
    }finally{scene.background=oldBackground;renderer.autoClear=oldClear;}
  }};
}
