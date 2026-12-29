/* Decorative 3D environments for the two non-Aetheris realms.
 * Render behind the battlefield in their own pass: no gameplay geometry,
 * pick targets, shadows, map lighting, or fog changes.
 */
function createRealmBattleSky(T, realm) {
  if (realm !== 'abyss' && realm !== 'aeternum') return null;
  const winter = realm === 'aeternum';
  const sky = new T.Scene();
  const skyCam = new T.OrthographicCamera(-1, 1, 1, -1, .1, 60);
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
  const mistSlots=[[-.63,.78,1.28,.28],[.55,.68,1.05,.26],[-.85,.16,.78,.22],[.76,-.15,1.10,.26],[-.55,-.73,1.2,.26],[.60,-.75,.92,.22],[.04,.96,1.18,.20]];
  mistSlots.forEach(([x,y,w,h],i)=>{
    const material=new T.SpriteMaterial({map:fogTex,color:winter?0xe5f2fa:0x9060c1,transparent:true,opacity:winter?.62:.38,depthWrite:false,toneMapped:false});
    const sprite=new T.Sprite(material);
    // Clouds and mist remain behind the little rocky islands.
    sprite.renderOrder=-1;
    sky.add(sprite);mist.push({sprite,x,y,w,h,phase:i*1.41});
  });

  const rockMat=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,side:T.DoubleSide});
  function rock(seedOffset){
    // Layered angular slabs, tapering to uneven undersides. Every triangle
    // uses a subdued face colour, so this needs neither lights nor shadows.
    const p=[],c=[],n=7+Math.floor(rand()*3);
    function tri(a,b,d,hex,shade=1){
      const colour=new T.Color(hex).multiplyScalar(shade);
      p.push(...a,...b,...d);
      for(let k=0;k<3;k++)c.push(colour.r,colour.g,colour.b);
    }
    const rings=[],angles=[],radii=[];
    for(let i=0;i<n;i++){
      angles.push(i*Math.PI*2/n+range(-.11,.11));
      radii.push(range(.8,1.15));
    }
    const layers=winter?[[.92,.13],[1,.01],[.79,-.23],[.46,-.58],[.16,-.85]]
                       :[[.79,.12],[1,-.03],[.76,-.28],[.43,-.58],[.12,-.90]];
    for(let j=0;j<layers.length;j++){
      const [scale,y]=layers[j];
      rings.push(angles.map((a,i)=>[Math.cos(a)*radii[i]*scale, y+range(-.065,.065),Math.sin(a)*radii[i]*scale*.77]));
    }
    const colours=winter?[0xc8dce6,0x91b7cb,0x668fa8,0x456c89]:[0x373143,0x30263e,0x241b30,0x181321];
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      tri([-.03,.18,.02],rings[0][j],rings[0][i],winter?0xe1edf3:0x494155,range(.84,1.05));
      for(let k=0;k<rings.length-1;k++){
        const a=rings[k][i],b=rings[k][j],d=rings[k+1][i],e=rings[k+1][j];
        const face=range(.79,1.1);
        tri(a,b,d,colours[k],face);tri(b,e,d,colours[k],face*.91);
      }
      tri(rings[4][i],rings[4][j],[.04,-.99,-.03],colours[3],.76);
    }
    // A few tiny angular crests give the ice islands a broken-glacier
    // silhouette and the Abyss a hint of mineral violet rather than neon.
    const count=winter?3:2+(seedOffset%2);
    for(let k=0;k<count;k++){
      const x=range(-.43,.43),z=range(-.33,.33),w=range(.07,.15),h=range(.12,.36);
      const a=[x-w,.12,z-w],b=[x+w,.12,z-w],d=[x+w,.12,z+w],e=[x-w,.12,z+w],tip=[x+range(-.04,.04),.12+h,z+range(-.04,.04)];
      const tint=winter?0xb6d6e7:0x6b4b89;
      tri(a,b,tip,tint,.94);tri(b,d,tip,tint,.74);tri(d,e,tip,tint,.85);tri(e,a,tip,tint,1.07);
    }
    const geom=new T.BufferGeometry();
    geom.setAttribute('position',new T.Float32BufferAttribute(p,3));
    geom.setAttribute('color',new T.Float32BufferAttribute(c,3));
    geom.computeBoundingSphere();
    return new T.Mesh(geom,rockMat);
  }

  // Arrange the fragments at the fringes of the viewport. Different sizes,
  // silhouettes and slow independent drift read as distant, floating land.
  const rockSlots=[[-.83,.73,.115],[.80,.59,.15],[-.91,-.44,.09],[.84,-.63,.13],[-.42,.91,.058],[.47,-.89,.065],[-.86,.24,.045]];
  const rocks=rockSlots.map(([x,y,size],i)=>{
    const obj=rock(i);sky.add(obj);
    obj.rotation.y=range(-Math.PI,Math.PI);
    return {obj,x,y,size,angle:obj.rotation.y,phase:i*1.7};
  });

  let snow=null;
  if(winter){
    const tex=canvasTexture(32,32,(ctx,w,h)=>{
      const g=ctx.createRadialGradient(16,16,0,16,16,15);
      g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.42,'rgba(255,255,255,.65)');g.addColorStop(1,'rgba(255,255,255,0)');
      ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
    });
    const count=104,position=new Float32Array(count*3);
    const flakes=Array.from({length:count},()=>({x:rand(),y:rand(),speed:range(.025,.065),sway:range(.008,.022)}));
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.BufferAttribute(position,3).setUsage(T.DynamicDrawUsage));
    const points=new T.Points(geo,new T.PointsMaterial({map:tex,color:0xf4faff,size:2.6,sizeAttenuation:false,transparent:true,opacity:.66,depthWrite:false,toneMapped:false}));
    points.frustumCulled=false;sky.add(points);
    snow={flakes,position,geo,points};
  }

  const temp = new T.Vector3(), initialTime=performance.now();
  let lastAspect=0, previousQuality=-1;
  const place=(obj,camera,x,y,z)=>{
    temp.set(x,y,z).applyQuaternion(camera.quaternion);
    obj.position.copy(temp);
  };
  function update(camera, aspect, now, quality){
    aspect=Math.max(.15,aspect);
    const t=reducedMotion?0:Math.min((now-initialTime)*.001,1e7);
    const detail=Math.max(.25,Math.min(1,quality));
    if(aspect!==lastAspect){
      skyCam.left=-aspect;skyCam.right=aspect;
      skyCam.updateProjectionMatrix();lastAspect=aspect;
    }
    // Same viewing angle as the game while screen-space distance/size
    // remain stable on zoom, pan, landscape, portrait and fullscreen.
    skyCam.quaternion.copy(camera.quaternion);
    skyCam.position.set(0,0,20).applyQuaternion(camera.quaternion);
    skyCam.updateMatrixWorld();
    const short=Math.min(1,aspect);
    const parallaxX=Math.sin(camera.rotation.y)*.029*short;
    rocks.forEach((r,i)=>{
      r.obj.visible=i<Math.max(3,Math.ceil(rocks.length*detail));
      const drift=Math.sin(t*.12+r.phase)*.019*short;
      place(r.obj,camera,r.x*aspect+parallaxX+drift,r.y+Math.sin(t*.17+r.phase)*.018,-.4+i*.045);
      r.obj.rotation.y=r.angle+Math.sin(t*.075+r.phase)*.07;
      r.obj.scale.setScalar(r.size*short);
    });
    mist.forEach((m,i)=>{
      m.sprite.visible=i<Math.max(3,Math.ceil(mist.length*detail));
      const drift=Math.sin(t*.065+m.phase)*.10*short;
      place(m.sprite,camera,m.x*aspect+drift,m.y+Math.sin(t*.045+m.phase)*.031,-2.4+i*.035);
      m.sprite.scale.set(m.w*short,m.h*short,1);
    });
    if(snow){
      snow.points.quaternion.copy(camera.quaternion);
      if(detail!==previousQuality)snow.geo.setDrawRange(0,Math.ceil(snow.flakes.length*detail));
      const wrap=v=>((v%1)+1)%1;
      snow.flakes.forEach((f,i)=>{
        const x=wrap(f.x+t*.016+Math.sin(t*.45+i)*f.sway);
        const y=wrap(f.y-t*f.speed);
        snow.position[i*3]=(x*2-1)*aspect;
        snow.position[i*3+1]=y*2-1;
        snow.position[i*3+2]=.6+(i%3)*.04;
      });
      snow.geo.attributes.position.needsUpdate=true;
    }
    previousQuality=detail;
  }
  return {
    render(renderer,scene,camera,width,height,now,quality){
      update(camera,width/Math.max(1,height),now,quality);
      const oldClear=renderer.autoClear,oldBackground=scene.background;
      try{
        renderer.autoClear=true;
        renderer.render(sky,skyCam);
        // Clear depth alone, then paint the real battlefield over the sky.
        renderer.autoClear=false;renderer.clearDepth();
        scene.background=null;renderer.render(scene,camera);
      }finally{
        scene.background=oldBackground;renderer.autoClear=oldClear;
      }
    }
  };
}
