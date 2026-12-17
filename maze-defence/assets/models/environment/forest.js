// Trial-map woodland geometry, scaled to the active battlefield.
function createForest(kit){
 const {THREE:T,halfField,worldHalf,landHeight,clearOfEndpoints,riverClear,scenery}=kit;
 let seed=94013;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296},range=(a,b)=>a+(b-a)*rng(),u=S/2.6;
 const trees=[],rocks=[],cliffRocks=[],bushes=[],grass=[];
 const safe=(x,z,p=0)=>Math.max(Math.abs(x),Math.abs(z))>halfField+u*1.4+p&&Math.max(Math.abs(x),Math.abs(z))<worldHalf-u*1.8-p&&clearOfEndpoints(x,z,p+u*2)&&riverClear(x,z,p+u*1.2);
 const attempts=Math.min(2200,Math.round(540*(C/31)));
 for(let i=0;i<attempts;i++){const x=range(-worldHalf,worldHalf),z=range(-worldHalf,worldHalf);if(!safe(x,z,u*.6)||trees.some(p=>(p.x-x)**2+(p.z-z)**2<2.7*u*u))continue;trees.push({x,z,s:range(.65,1.5),r:rng()*6.28});}
 const dummy=new T.Object3D();
 function batch(geo,hex,items,setup,shadow=true,detail='near'){if(!items.length)return;const mesh=new T.InstancedMesh(geo,new T.MeshStandardMaterial({color:hex,roughness:1,flatShading:true}),items.length);items.forEach((p,i)=>{setup(p,i);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,new T.Color().setScalar(range(.83,1.12)))});mesh.castShadow=shadow;mesh.receiveShadow=true;mesh.userData.forestCount=items.length;mesh.userData.forestDetail=detail;scenery.add(mesh);}
 batch(new T.CylinderGeometry(.19,.29,1.4,6),0x765033,trees,p=>{dummy.position.set(p.x,landHeight(p.x,p.z)+.7*p.s*u,p.z);dummy.scale.setScalar(p.s*u);dummy.rotation.set(0,p.r,0)});
 for(let k=0;k<3;k++)batch(new T.CylinderGeometry(.04,1.65-k*.36,2.25-k*.25,6,1),[0x214b35,0x315d37,0x4b7440][k],trees,p=>{dummy.position.set(p.x,landHeight(p.x,p.z)+(1.75+k*1.03)*p.s*u,p.z);dummy.scale.setScalar(p.s*u);dummy.rotation.set(0,p.r+k*.35,0)});
 for(let i=0;i<Math.min(1800,1450*C/31);i++){let x=range(-worldHalf,worldHalf),z=range(-worldHalf,worldHalf);if(!safe(x,z))continue;const s=range(.22,.65);const p={x,z,s,r:rng()*6.28};if(i%11===0)rocks.push({...p,s:range(.45,1.4)});else if(i%4===0)bushes.push(p);else grass.push(p);}
 for(let i=0;i<Math.ceil(45*C/31);i++){const side=i%4,a=range(-worldHalf,worldHalf),b=worldHalf*.99;cliffRocks.push({x:side%2?a:b*(side===0?1:-1),z:side%2?b*(side===1?1:-1):a,s:range(.4,1.5),r:rng()*6.28,y:-range(1,6)*u})}
 const rockGeo=new T.DodecahedronGeometry(1,0);
 batch(rockGeo,0x858783,rocks,p=>{dummy.position.set(p.x,landHeight(p.x,p.z)+p.s*.35*u,p.z);dummy.scale.set(p.s*u,p.s*.75*u,p.s*.9*u);dummy.rotation.set(0,p.r,0)});
 batch(rockGeo,0x858783,cliffRocks,p=>{dummy.position.set(p.x,p.y,p.z);dummy.scale.set(p.s*u,p.s*.8*u,p.s*u);dummy.rotation.set(0,p.r,0)});
 batch(rockGeo,0x466b37,bushes,p=>{dummy.position.set(p.x,landHeight(p.x,p.z)+p.s*.5*u,p.z);dummy.scale.set(p.s*u,p.s*.8*u,p.s*u);dummy.rotation.set(0,p.r,0)},false,'ground');
 batch(new T.ConeGeometry(1,1,3),0x58763b,grass,p=>{dummy.position.set(p.x,landHeight(p.x,p.z)+p.s*.4*u,p.z);dummy.scale.set(.07*u,p.s*u,.055*u);dummy.rotation.set(.12,p.r,.1)},false,'ground');
}
