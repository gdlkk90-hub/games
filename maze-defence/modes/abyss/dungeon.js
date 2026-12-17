function buildAbyssDungeon({THREE,scenery,halfField,worldHalf,box,rock,cylinderAt,clearOfEndpoints,landHeight}){
 const f=abyssFloor,u=S/2.6,border=worldHalf-halfField;
 let seed=817+abyssTier*97;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296},range=(a,b)=>a+(b-a)*rand();
 const palette=['#393543','#51495b','#61576a','#292631'].map(c=>new THREE.Color(c).lerp(new THREE.Color(f.stone),.45));
 const stoneGeo=new THREE.DodecahedronGeometry(1,0),crystalGeo=new THREE.CylinderGeometry(0,.65,1,5,1),baseGeo=new THREE.CylinderGeometry(.85,1,1,7),columnGeo=new THREE.BoxGeometry(1,1,1);
 const rockItems=[],crystals=[],bases=[],columns=[];
 const clear=(x,z,p)=>Math.max(Math.abs(x),Math.abs(z))>halfField+p&&Math.max(Math.abs(x),Math.abs(z))<worldHalf-p&&clearOfEndpoints(x,z,p);
 const pos=(side,t,d)=>side===0?[t,-d]:side===1?[d,t]:side===2?[-t,d]:[-d,-t];
 for(let side=0;side<4;side++){
  for(let t=-worldHalf+u*2;t<worldHalf-u*2;t+=range(3.4,6.5)*u){
   const [x,z]=pos(side,t,halfField+border*range(.68,.88));if(!clear(x,z,u*1.4))continue;
   const h=range(.65,2.5)*u,w=range(.8,2.5)*u;rockItems.push({x,z,y:landHeight(x,z)+h*.32,w,h,d:w*range(.75,1.2),r:range(0,6.28)});
  }
  for(let t=-halfField;t<halfField;t+=range(5.5,9)*u){
   const [x,z]=pos(side,t,halfField+border*range(.28,.58));if(!clear(x,z,u*1.3))continue;
   const y=landHeight(x,z),scale=range(.7,1.5);
   if(rand()<.30){bases.push({x,z,y:y+.22*u,w:1.5*u,h:.44*u,d:1.5*u,r:rand()*6.28});const h=range(1.7,3.7)*u;columns.push({x,z,y:y+h/2,w:.7*u,h,d:.8*u,r:rand()*6.28});columns.push({x,z,y:y+h,w:1.02*u,h:.25*u,d:1.02*u,r:0});if(rand()<.65)crystals.push({x,z,y:y+h+.55*u,w:.38*u,h:1.0*u,d:.38*u,r:rand()*6.28,tilt:0});}
   else{rockItems.push({x,z,y:y+.3*u,w:u,h:.8*u,d:u,r:rand()*6.28});for(let j=0;j<3;j++){const a=rand()*6.28,h=range(.8,2.5)*u*scale,rr=j===0?0:.55*u;crystals.push({x:x+Math.cos(a)*rr,z:z+Math.sin(a)*rr,y:y+h*.46,w:h*.29,h,d:h*.29,r:a,tilt:range(-.26,.26)});}}
  }
 }
 const dummy=new THREE.Object3D();
 function batch(geo,items,material,colors=false){if(!items.length)return;const m=new THREE.InstancedMesh(geo,material,items.length);for(let i=0;i<items.length;i++){const p=items[i];dummy.position.set(p.x,p.y,p.z);dummy.rotation.set(0,p.r,p.tilt||0);dummy.scale.set(p.w,p.h,p.d);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);if(colors)m.setColorAt(i,palette[i%palette.length]);}m.castShadow=true;m.receiveShadow=true;scenery.add(m);}
 const stone=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.96,flatShading:true});
 batch(stoneGeo,rockItems,stone,true);batch(baseGeo,bases,stone,true);batch(columnGeo,columns,stone,true);
 batch(crystalGeo,crystals,new THREE.MeshStandardMaterial({color:f.glow,emissive:f.glow,emissiveIntensity:.85,roughness:.32,metalness:.1,flatShading:true}));
}
function buildAbyssGate({THREE,box,rock,stoneWall},g){const f=abyssFloor;box(g,0,22,0,100,100,4,f.stone);for(const sign of [-1,1]){stoneWall(g,sign*32,0,4,22,36,65,f.stone);box(g,sign*32,-8,65,29,32,10,f.floor);rock(g,sign*52,32,0,45,75,60,f.stone,sign*.4)}stoneWall(g,0,6,55,64,38,24,f.stone);box(g,0,36,4,45,2,52,f.void);const portal=new THREE.Mesh(new THREE.PlaneGeometry(39,48),new THREE.MeshStandardMaterial({color:f.glow,emissive:f.glow,emissiveIntensity:1.2,side:THREE.DoubleSide}));portal.position.set(0,27,33);g.add(portal);for(let j=0;j<5;j++)box(g,0,-16-j*6,.05,38,5,.8,f.floor)}
