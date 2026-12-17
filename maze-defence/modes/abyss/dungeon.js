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
function buildAbyssGate({THREE,box,rock,stoneWall},g){
 const f=abyssFloor,stone=new THREE.MeshStandardMaterial({color:f.stone,roughness:.86,flatShading:true}),trim=new THREE.MeshStandardMaterial({color:0x918599,roughness:.65,metalness:.25}),light=new THREE.MeshStandardMaterial({color:f.glow,emissive:f.glow,emissiveIntensity:1.7,roughness:.32});
 function part(geo,mat,x,y,z){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;g.add(m);return m}
 part(new THREE.BoxGeometry(75,5,44),stone,0,2.5,0);part(new THREE.BoxGeometry(64,3,35),trim,0,6,0);
 const ring=part(new THREE.TorusGeometry(29,5,6,36),stone,0,40,0);ring.scale.y=1.12;
 for(let i=0;i<12;i++){const a=i*Math.PI/6,m=part(new THREE.BoxGeometry(9,9,12),i%3===0?trim:stone,Math.cos(a)*29,40+Math.sin(a)*32.5,0);m.rotation.z=a;}
 for(const z of [-5.5,5.5]){const rim=part(new THREE.TorusGeometry(24,1.5,6,48),light,0,40,z);rim.scale.y=1.12;}
 const surface=new THREE.Mesh(new THREE.CircleGeometry(24,48),new THREE.ShaderMaterial({uniforms:{tint:{value:new THREE.Color(f.glow)}},side:THREE.DoubleSide,vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 vUv;uniform vec3 tint;void main(){vec2 p=(vUv-.5)*2.;float r=length(p);float a=atan(p.y,p.x);float swirl=pow(.5+.5*sin(5.*a-16.*r),3.);float halo=smoothstep(.55,1.,r);vec3 col=tint*(.35+swirl*.9+halo*.65)+vec3(.22)*pow(1.-r,3.);gl_FragColor=vec4(col,1.); #include <colorspace_fragment>\n}'.replace(' #include','\n#include') }));surface.position.set(0,40,0);surface.scale.y=1.12;surface.userData.portalDynamic=true;g.add(surface);
 for(const side of [-1,1]){part(new THREE.BoxGeometry(11,24,17),stone,side*34,15,0);const crystal=part(new THREE.OctahedronGeometry(8),light,side*34,34,0);crystal.scale.y=1.65;for(let j=0;j<3;j++){const m=part(new THREE.OctahedronGeometry(4+j),light,side*(39+j*4),8+j*2,-9+j*7);m.scale.y=1.7;m.rotation.z=side*.23;}}
}
