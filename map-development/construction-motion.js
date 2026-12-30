// Visual-only construction animation. The tower's logical root never moves.
const clamp=t=>Math.max(0,Math.min(1,t));
const easeOut=t=>1-Math.pow(1-clamp(t),3);
const mix=(a,b,t)=>a+(b-a)*t;
export function constructionPose(progress,mode='build',low=false){
  const t=clamp(progress);
  if(mode==='sell'){const e=t*t;return {x:mix(1,.32,e),y:mix(1,.06,e),z:mix(1,.32,e),lift:-.20*e};}
  if(t===1)return {x:1,y:1,z:1,lift:0};
  const split=.62;
  const initial=mode==='upgrade'?.70:low?.30:.16;
  const initialWidth=mode==='upgrade'?.88:.76;
  const peak=low?.045:mode==='upgrade'?.045:.085;
  if(t<=split){
    const e=easeOut(t/split);
    return {x:mix(initialWidth,1.045,e),y:mix(initial,low?1.07:1.12,e),z:mix(initialWidth,1.045,e),lift:mix(mode==='upgrade'?-.025:-.14,peak,e)};
  }
  const u=(t-split)/(1-split),e=easeOut(u);
  return {x:mix(1.045,1,e),y:mix(low?1.07:1.12,1,e)-.034*Math.sin(Math.PI*u),z:mix(1.045,1,e),lift:peak*(1-e)-.012*Math.sin(Math.PI*u)};
}
export function createConstructionMotion(T,scene,unit=48,{enabled=true,clock=()=>performance.now()}={}){
  const fx=new T.Group();fx.name='ConstructionFX';scene.add(fx);
  const visuals=new WeakMap(),active=new Map(),departing=new Map(),bursts=[];
  const ringGeo=new T.RingGeometry(.91,1,32),dustGeo=new T.IcosahedronGeometry(1,0),dummy=new T.Object3D();
  const maxBursts=16;
  let on=Boolean(enabled);
  function prepare(root){
    if(visuals.has(root))return visuals.get(root);
    const pivot=new T.Group();pivot.name='ConstructionVisual';
    for(const child of [...root.children])pivot.add(child);
    root.add(pivot);visuals.set(root,pivot);return pivot;
  }
  function settle(root){const v=visuals.get(root);if(v){v.position.set(0,0,0);v.scale.set(1,1,1);}active.delete(root);}
  function apply(root,pose){const v=prepare(root);v.position.y=pose.lift*unit;v.scale.set(pose.x,pose.y,pose.z);}
  function discardBurst(b){fx.remove(b.group);b.ring.material.dispose();b.dust.material.dispose();const i=bursts.indexOf(b);if(i>=0)bursts.splice(i,1);}
  function clearExit(tile){for(const [root] of departing)if(root.userData.tile===tile){fx.remove(root);departing.delete(root);settle(root);}}
  function burst(root,color,mode,at){
    if(!on)return;
    if(bursts.length>=maxBursts)discardBurst(bursts[0]);
    const group=new T.Group();group.position.copy(root.position);group.position.y+=unit*.045;fx.add(group);
    const ring=new T.Mesh(ringGeo,new T.MeshBasicMaterial({color:new T.Color(color||0xe8c77b),transparent:true,opacity:.7,side:T.DoubleSide,depthWrite:false}));
    ring.rotation.x=-Math.PI/2;ring.renderOrder=3;group.add(ring);
    const dust=new T.InstancedMesh(dustGeo,new T.MeshBasicMaterial({color:mode==='upgrade'?0xffe2a2:0xc9b08a,transparent:true,opacity:.60,depthWrite:false}),8);
    dust.frustumCulled=false;group.add(dust);
    const b={group,ring,dust,mode,at};bursts.push(b);
    updateBurst(b,0);
  }
  function updateBurst(b,t){
    const p=clamp(t),e=easeOut(p),r=unit*(.24+.52*e);
    b.ring.scale.setScalar(r);b.ring.material.opacity=.64*(1-p)*(1-p);
    b.dust.material.opacity=.60*(1-p);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4+.24,dist=unit*(.19+(.30+(i%3)*.055)*e),height=unit*(.025+(.15+(i%3)*.03)*4*p*(1-p));
      dummy.position.set(Math.cos(a)*dist,height,Math.sin(a)*dist);
      dummy.rotation.set(i+p*2,i*.9+p,i*.4);
      dummy.scale.setScalar(unit*(.027+.009*(i%3))*(1-.55*p));
      dummy.updateMatrix();b.dust.setMatrixAt(i,dummy.matrix);
    }
    b.dust.instanceMatrix.needsUpdate=true;
  }
  function enter(root,{mode='build',kind='',color,at=clock()}={}){
    clearExit(root.userData.tile);prepare(root);settle(root);
    if(!on||mode==='restore')return;
    const low=kind==='wall'||kind.startsWith('trap');
    active.set(root,{at,duration:mode==='upgrade'?300:low?300:390,mode,low});
    apply(root,constructionPose(0,mode,low));burst(root,color,mode,at);
  }
  function remove(root,{color,animate=false,at=clock()}={}){
    if(!root)return;
    settle(root);
    root.removeFromParent();
    if(!animate||!on)return;
    clearExit(root.userData.tile);
    fx.add(root);departing.set(root,{at,duration:230});burst(root,color,'sell',at);
  }
  function update(now=clock()){
    for(const [root,a] of active){
      if(!root.parent){settle(root);continue;}
      const t=(now-a.at)/a.duration;if(t>=1)settle(root);
      else apply(root,constructionPose(t,a.mode,a.low));
    }
    for(const [root,a] of departing){
      const t=(now-a.at)/a.duration;
      if(t>=1){fx.remove(root);departing.delete(root);settle(root);}
      else apply(root,constructionPose(t,'sell'));
    }
    for(let i=bursts.length-1;i>=0;i--){
      const b=bursts[i],t=(now-b.at)/430;if(t>=1)discardBurst(b);else updateBurst(b,t);
    }
  }
  function setEnabled(value){
    on=Boolean(value);
    if(!on){
      for(const [root] of active)settle(root);
      for(const [root] of departing){fx.remove(root);settle(root);}departing.clear();
      while(bursts.length)discardBurst(bursts[0]);
    }
  }
  return {prepare,enter,remove,update,setEnabled,get enabled(){return on;},get counts(){return {active:active.size,departing:departing.size,bursts:bursts.length};}};
}
