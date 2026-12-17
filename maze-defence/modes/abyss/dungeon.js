const abyssBiomeArt=[
[0x343844,0x646e7c,0x242934,'crypt',0x91ccff],[0x30283d,0x746081,0x211b2b,'catacomb',0xb28aff],[0x34223e,0x775284,0x26162d,'crystal',0xd450ff],[0x3c2425,0x865047,0x241617,'lava',0xff6b28],[0x291c27,0x70404a,0x1b111c,'heart',0xff304c],[0x3a3332,0x78645b,0x242122,'ash',0xff933e],[0x25212e,0x5a4d72,0x14121d,'obsidian',0xc757ff],[0x351d28,0x80384a,0x201019,'blood',0xff2647],[0x251a35,0x654488,0x130d21,'void',0xb735ff],[0x351d1c,0x8c4733,0x200e12,'hell',0xff4821]];
function abyssArtTheme(){const [stone,trim,rock,mode,glow]=abyssBiomeArt[Math.max(0,Math.min(9,(abyssTier||1)-1))];return {stone,trim,rock,mode,glow}}
function abyssArtKit(T,g){const f=abyssArtTheme(),m={};for(const k of ['stone','trim','rock','glow'])m[k]=new T.MeshStandardMaterial({color:f[k],roughness:.85,flatShading:true,emissive:k==='glow'?f.glow:0,emissiveIntensity:k==='glow'?1.3:0});const geos={box:new T.BoxGeometry(1,1,1),rock:new T.DodecahedronGeometry(1,0),shard:new T.OctahedronGeometry(1,0),spike:new T.ConeGeometry(1,1,5),column:new T.CylinderGeometry(.8,1,1,6)};return (kind,material,x,y,z,w,h,d,ry=0,rz=0)=>{const o=new T.Mesh(geos[kind],m[material]);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(0,ry,rz);o.castShadow=material!=='glow';o.receiveShadow=true;g.add(o);return o}}
function buildAbyssMonuments(T,scenery,halfField,worldHalf,clearOfEndpoints,landHeight){
 const f=abyssArtTheme(),u=S,border=worldHalf-halfField,p=abyssArtKit(T,scenery);let seed=817+abyssTier*97;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296},range=(a,b)=>a+(b-a)*rand();
 const pos=(side,t,d)=>side===0?[t,-d]:side===1?[d,t]:side===2?[-t,d]:[-d,-t];
 const safe=(x,z,r)=>Math.max(Math.abs(x),Math.abs(z))>halfField+r&&Math.max(Math.abs(x),Math.abs(z))<worldHalf-r&&clearOfEndpoints(x,z,r);
 for(let side=0;side<4;side++)for(let t=-halfField+2*u;t<halfField-u;t+=range(6,9)*u){
 const [x,z]=pos(side,t,halfField+border*.52);if(!safe(x,z,1.65*u))continue;const g=new T.Group();g.position.set(x,landHeight(x,z),z);g.rotation.y=side*Math.PI/2;scenery.add(g);const q=abyssArtKit(T,g);
 q('box','rock',0,.12*u,0,3*u,.24*u,2.3*u);
 if(f.mode==='crypt'){for(const k of [-1,1]){q('box','stone',k*.7*u,.35*u,0,.92*u,.5*u,1.65*u);q('box','trim',k*.7*u,.65*u,0,.84*u,.12*u,1.5*u);q('shard','glow',k*.7*u,.9*u,-.43*u,.12*u,.24*u,.12*u)}}
 else if(['catacomb','hell','heart','blood'].includes(f.mode)){for(const k of [-1,1]){q('box','trim',k*1.05*u,.18*u,0,.85*u,.36*u,.85*u);q('box','stone',k*1.05*u,1.58*u,0,.62*u,2.45*u,.66*u);q('box','trim',k*1.05*u,2.8*u,0,.82*u,.22*u,.82*u);q('shard','glow',k*1.05*u,3.1*u,0,.2*u,.5*u,.2*u)}for(let j=0;j<7;j++){if(j===3&&rand()<.5)continue;const a=(j+.5)*Math.PI/7;q('box','stone',Math.cos(a)*1.05*u,2.8*u+Math.sin(a)*1.12*u,0,.51*u,.55*u,.72*u,0,a-Math.PI/2)}}
 else {for(let j=0;j<5;j++){const h=range(1.2,3.5)*u,a=j*2.4;q('shard',f.mode==='obsidian'&&j%2?'rock':'glow',Math.cos(a)*.65*u,h*.47,Math.sin(a)*.65*u,h*.17,h*.5,h*.17,a,range(-.28,.28));}if(['lava','ash'].includes(f.mode)){q('box','rock',0,.25*u,0,2.6*u,.3*u,1.4*u);q('box','glow',0,.43*u,0,2.1*u,.06*u,1.05*u);}}
 for(let j=0;j<4;j++)q('rock','rock',range(-1.3,1.3)*u,.14*u,range(-.85,.85)*u,.35*u,.3*u,.4*u,rand()*6.28);
 }
 const v=[];for(let side=0;side<4;side++)for(let k=0;k<Math.max(5,Math.floor(halfField/u/3));k++){let t=range(-halfField,halfField),d=halfField+border*range(.18,.35);for(let j=0;j<5;j++){const nt=t+range(.2,.7)*u,nd=d+range(-.25,.25)*u,[x,z]=pos(side,t,d),[xx,zz]=pos(side,nt,nd);if(safe(x,z,.12*u)&&safe(xx,zz,.12*u)){const w=.035*u;v.push(x-w,-1.7,z,xx-w,-1.7,zz,x+w,-1.7,z,x+w,-1.7,z,xx-w,-1.7,zz,xx+w,-1.7,zz)}t=nt;d=nd}}
 if(v.length){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.computeVertexNormals();const o=new T.Mesh(geo,new T.MeshBasicMaterial({color:f.glow,side:T.DoubleSide,transparent:true,opacity:.8}));o.userData.portalDynamic=true;scenery.add(o)}
 if(f.mode==='void')for(let j=0;j<18;j++){const a=rand()*Math.PI*2,r=worldHalf*range(1.1,1.22),x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.max(Math.abs(x),Math.abs(z))>worldHalf+u)p('rock','rock',x,-u*range(1,5),z,u*.7,u*1.2,u*.6,rand()*6.28)}
}
function buildAbyssCitadel(T,g,u,accent){
 const stone=new T.MeshStandardMaterial({color:0x302b3b,roughness:.93,flatShading:true}),trim=new T.MeshStandardMaterial({color:0x565064,roughness:.72,metalness:.13}),dark=new T.MeshStandardMaterial({color:0x15131f,roughness:.83}),light=new T.MeshStandardMaterial({color:accent,emissive:accent,emissiveIntensity:1.65,roughness:.4});
 const geo={box:new T.BoxGeometry(1,1,1),tower:new T.CylinderGeometry(.78,1,1,8),spire:new T.ConeGeometry(1,1,6),gem:new T.OctahedronGeometry(1)};
 const mats={stone,trim,dark,light};
 function part(k,m,x,y,z,w,h,d,ry=0,rz=0){const o=new T.Mesh(geo[k],mats[m]);o.position.set(x*u,y*u,z*u);o.scale.set(w*u,h*u,d*u);o.rotation.set(0,ry,rz);o.castShadow=m!=='light';o.receiveShadow=true;g.add(o);return o}
 const b=(m,x,y,z,w,h,d,ry=0,rz=0)=>part('box',m,x,y,z,w,h,d,ry,rz);
 function lance(x,y,z,h,r){part('spire','dark',x,y+h/2,z,r,h,r);part('gem','light',x,y+h+.9,z,.7,1.2,.7)}
 function beam(m,a,bp,w,d){const p=new T.Vector3(...a),q=new T.Vector3(...bp),v=q.clone().sub(p),o=part('box',m,(p.x+q.x)/2,(p.y+q.y)/2,(p.z+q.z)/2,w,v.length(),d);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o}
 function window(x,y,z,w,h,rot=0){b('dark',x,y,z,w+1.4,h+1.7,1,rot);b('light',x,y,z,w,h,.65,rot);const o=part('spire','light',x,y+h/2+.8,z,w*.55,1.9,.5,rot);return o}
 // Stepped sloped foundation, heavy curtain walls and central nave.
 b('dark',0,2,0,104,4,96);b('trim',0,5,0,100,2,92);part('tower','stone',0,13,0,49,15,45,Math.PI/8);b('stone',0,30,0,76,31,70);
 b('trim',0,46,0,79,3,73);b('stone',0,56,7,49,28,47);b('trim',0,71,7,53,4,51);b('dark',0,85,7,35,24,34);
 // Four squat fortified corner bastions.
 for(const x of [-37,37])for(const z of [-31,31]){
 part('tower','stone',x,25,z,15,42,15,Math.PI/8);part('tower','trim',x,46,z,17,4,17,Math.PI/8);part('tower','dark',x,50,z,14,5,14,Math.PI/8);
 for(let k=0;k<6;k++){let a=k*Math.PI/3;lance(x+Math.cos(a)*10,52,z+Math.sin(a)*10,8,2.7)}
 for(const s of [-1,1])window(x,32,z+s*13,1.5,8,s===1?Math.PI:0);
 for(const s of [-1,1])beam('trim',[x+s*7,5,z],[x+s*2,33,z],4,8);
 }
 // Tall flanking needle towers, linked by flying buttresses.
 for(const x of [-25,25]){part('tower','stone',x,63,15,9,57,9,Math.PI/8);part('tower','trim',x,91,15,11,4,11);window(x,77,6,2.1,14);lance(x,94,15,25,9);beam('trim',[x,65,15],[x*.47,78,7],5,5);beam('stone',[x,37,15],[x*.60,60,7],7,7)}
 // Main crown and crystal above the central spire.
 part('spire','dark',0,113,7,24,45,24,Math.PI/4);for(const x of [-15,15])for(const z of [-7,21])lance(x,83,z,22,4);
 part('gem','light',0,140,7,3.4,6.5,3.4);for(const x of [-1,1]){beam('trim',[x*8,124,7],[x*11,132,7],2.2,3);beam('dark',[x*11,132,7],[x*6,142,7],2,2)}
 // Pointed entrance facing the battlefield (-Z), stair and flanking braziers.
 b('dark',0,24,-35.8,20,30,1.5);beam('trim',[-11,12,-37],[-11,31,-37],4,4);beam('trim',[11,12,-37],[11,31,-37],4,4);beam('trim',[-11,31,-37],[0,45,-37],4,4);beam('trim',[11,31,-37],[0,45,-37],4,4);
 b('light',0,24,-36.8,.8,23,.7);for(const s of [-1,1]){beam('light',[0,25,-37],[s*4,29,-37],.7,.7);b('stone',s*15,11,-43,4,8,4);part('gem','light',s*15,17,-43,1.5,3,1.5)}
 for(let j=0;j<7;j++)b(j%2?'stone':'trim',0,1+j*.8,-49+j*1.7,19,2+j*1.6,2.2);
 for(const x of [-22,22]){beam('trim',[x,7,-40],[x*.73,44,-35],5,5);b('dark',x,21,-38,6,13,1);b('light',x,21,-39,.7,9,.6)}
 for(const x of [-13,0,13])window(x,60,-17,2.8,12);
 for(const x of [-24,24])for(const z of [-5,13])window(x,59,z,2.5,11,x>0?Math.PI/2:-Math.PI/2);
 for(const x of [-28,-18,18,28])window(x,34,-35.6,1.8,9);
 for(let i=-3;i<=3;i++)for(const z of [-35,35])if(Math.abs(i)>1||z>0){b('trim',i*9,49,z,5,4,4);lance(i*9,51,z,6,2)}
 // Fine luminous fracture on the central crown, confined to the front facade.
 const pts=[[0,91,-10],[2,99,-6],[-1,106,-3],[3,113,0],[1,120,3]];for(let i=1;i<pts.length;i++)beam('light',pts[i-1],pts[i],.45,.45);
}
function buildAbyssKeep(T,g){buildAbyssCitadel(T,g,S/40,abyssArtTheme().glow)}
function buildAbyssDungeon({THREE,scenery,halfField,worldHalf,box,rock,cylinderAt,clearOfEndpoints,landHeight}){
 const f=abyssFloor,u=S/2.6,border=worldHalf-halfField;buildAbyssMonuments(THREE,scenery,halfField,worldHalf,clearOfEndpoints,landHeight);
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
  for(let t=-halfField;t<halfField;t+=range(11,16)*u){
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
 g.scale.multiplyScalar(1.40);
 function part(geo,mat,x,y,z){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;g.add(m);return m}
 part(new THREE.BoxGeometry(75,5,44),stone,0,2.5,0);part(new THREE.BoxGeometry(64,3,35),trim,0,6,0);
 const ring=part(new THREE.TorusGeometry(29,5,6,36),stone,0,40,0);ring.scale.y=1.12;
 for(let i=0;i<12;i++){const a=i*Math.PI/6,m=part(new THREE.BoxGeometry(9,9,12),i%3===0?trim:stone,Math.cos(a)*29,40+Math.sin(a)*32.5,0);m.rotation.z=a;}
 for(const z of [-5.5,5.5]){const rim=part(new THREE.TorusGeometry(24,1.5,6,48),light,0,40,z);rim.scale.y=1.12;}
 const surface=new THREE.Mesh(new THREE.CircleGeometry(24,48),new THREE.ShaderMaterial({uniforms:{tint:{value:new THREE.Color(f.glow)},time:{value:0}},side:THREE.DoubleSide,vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 vUv;uniform vec3 tint;uniform float time;void main(){vec2 p=(vUv-.5)*2.;float r=length(p);float a=atan(p.y,p.x);float swirl=pow(.5+.5*sin(5.*a-16.*r-time*1.5),3.);float halo=smoothstep(.55,1.,r);vec3 col=tint*(.35+swirl*.9+halo*.65)+vec3(.22)*pow(max(0.,1.-r),3.);gl_FragColor=vec4(col,1.); #include <colorspace_fragment>\n}'.replace(' #include','\n#include') }));surface.position.set(0,40,0);surface.scale.y=1.12;surface.userData.portalDynamic=true;surface.onBeforeRender=()=>{surface.material.uniforms.time.value=performance.now()*.001};g.add(surface);
 for(const side of [-1,1]){part(new THREE.BoxGeometry(11,24,17),stone,side*34,15,0);const crystal=part(new THREE.OctahedronGeometry(8),light,side*34,34,0);crystal.scale.y=1.65;for(let j=0;j<3;j++){const m=part(new THREE.OctahedronGeometry(4+j),light,side*(39+j*4),8+j*2,-9+j*7);m.scale.y=1.7;m.rotation.z=side*.23;}}
}
