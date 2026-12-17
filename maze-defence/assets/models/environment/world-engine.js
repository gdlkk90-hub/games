/* Aetheris World Engine 2.0 — shared visual assets, no gameplay state.
 * Frontier terrain geometry sourced from the approved Test Map A kit.
 * All sizes and endpoint exclusions are supplied by the consumer.
 */
(function(global){'use strict';
function frontier(T,{half,base=0,clear=()=>true,seed=173}){
 const abyss=false,desert=false,crossing=false,scale=half/40.3,frontierGroup=new T.Group();
 frontierGroup.scale.setScalar(scale);frontierGroup.position.y=base;
 const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296},range=(a,b)=>a+(b-a)*rnd();
 const materials=new Map(),mat=c=>{if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.95,flatShading:true}));return materials.get(c)};
 const wood=mat(0x765033),stone=mat(0x858783);
 const caveClear=(x,z,p=0)=>!clear(x*scale,z*scale,p*scale);
 function mesh(g,m,x,y,z){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;frontierGroup.add(o);return o}
 // Irregular perimeter, with a continuous triangulated cliff and bottom.
const rim=[];for(let s=0;s<4;s++){for(let i=0;i<24;i++){let u=-50+i*100/24,v=50+range(-1.1,1.1);rim.push(s===0?[u,-v-12]:s===1?[v,u-12*(50-u)/100+6*(50+u)/100]:s===2?[-u,v+6]:[-v,-u-12*(50+u)/100+6*(50-u)/100])}}
// Natural terrain: a continuous irregular apron and layered cliff share their outer vertices.
const cliff=[],colors=[],shades=abyss?[0x40384d,0x51435e,0x302939,0x62506e,0x292330]:desert?[0xa66f40,0xc08b50,0x986039,0xd0a064,0x875633]:[0x766b58,0x91816a,0x655b4d,0x85735a,0x524b43];
const normalHills=[[-47,-39,5,11,3.4],[46,-28,5,13,3.1],[-45,23,5,13,3.5],[43,46,10,6,3.6],[-29,48,10,6,2.9],[25,-46,11,5,2.4]];
const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
function outerHeight(x,z){if(abyss)return 0;const d=Math.max(Math.abs(x),Math.abs(z));if(d<=41||caveClear(x,z,1.5)||Math.abs(x)<10&&Math.abs(z)>35)return 0;let h=0;for(const [a,b,w,l,v] of normalHills){h=Math.max(h,v*Math.exp(-1.65*(((x-a)/w)**2+((z-b)/l)**2)))}return h*ease((d-41)/3)*(desert?1.3:1)}
for(const p of rim){p[0]*=1+.013*Math.sin(p[1]*.41);p[1]*=1+.012*Math.sin(p[0]*.33)}
const rings=[rim.map(([x,z])=>[x,outerHeight(x,z),z])];for(let k=1;k<=4;k++)rings.push(rim.map(([x,z],i)=>{const scale=[1,.99,.96,.87,.68][k]+range(-.012,.012);return [x*scale,-[0,1.8,4.5,8.0,12.5][k]+range(-.55,.55),z*scale]}));
function tri(a,b,c,col){cliff.push(...a,...b,...c);const k=new T.Color(col);for(let i=0;i<3;i++)colors.push(k.r,k.g,k.b)}
for(let i=0;i<rim.length;i++){const j=(i+1)%rim.length;for(let k=0;k<4;k++){const base=(!abyss&&!desert&&k===0)?new T.Color(0x8a7655):new T.Color(shades[(i+k)%5]);base.multiplyScalar([1,.94,.83,.68][k]*range(.90,1.1));tri(rings[k][i],rings[k+1][i],rings[k][j],base);tri(rings[k][j],rings[k+1][i],rings[k+1][j],base.clone().multiplyScalar(.94))}tri([0,-15,0],rings[4][j],rings[4][i],shades[4])}
const groundRows=[],groundFaces=[];for(let k=0;k<=13;k++){let row=[];for(let i=0;i<rim.length;i++){const [ex,ez]=rim[i],q=40.3/Math.max(Math.abs(ex),Math.abs(ez)),s=q+(1-q)*k/13,x=ex*s,z=ez*s;row.push([x,outerHeight(x,z),z])}groundRows.push(row)}
const groundColor=new T.Color(abyss?(desert?0x66515c:0x4b465e):desert?0xbfa06b:0x55783c),soilColor=new T.Color(desert?0xa98158:0x85785e);
function groundTri(a,b,c){const n=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).cross(new T.Vector3(c[0]-a[0],c[1]-a[1],c[2]-a[2])).normalize();if(n.y<0){[b,c]=[c,b];n.negate()}const col=groundColor.clone().lerp(soilColor,Math.min(.65,(1-n.y)*1.4)).multiplyScalar(range(.94,1.07));tri(a,b,c,col);groundFaces.push([a,b,c])}
for(let k=0;k<13;k++)for(let i=0;i<rim.length;i++){let j=(i+1)%rim.length;groundTri(groundRows[k][i],groundRows[k+1][i],groundRows[k][j]);groundTri(groundRows[k][j],groundRows[k+1][i],groundRows[k+1][j])}
for(let i=0;i<rim.length;i++){let j=(i+1)%rim.length;tri([0,-.035,0],[groundRows[0][j][0],-.035,groundRows[0][j][2]],[groundRows[0][i][0],-.035,groundRows[0][i][2]],groundColor)}
function groundY(x,z){if(Math.max(Math.abs(x),Math.abs(z))<=40.3)return 0;for(const [a,b,c] of groundFaces){const d=(b[2]-c[2])*(a[0]-c[0])+(c[0]-b[0])*(a[2]-c[2]);if(Math.abs(d)<1e-9)continue;const u=((b[2]-c[2])*(x-c[0])+(c[0]-b[0])*(z-c[2]))/d,v=((c[2]-a[2])*(x-c[0])+(a[0]-c[0])*(z-c[2]))/d,w=1-u-v;if(Math.min(u,v,w)>=-1e-7)return u*a[1]+v*b[1]+w*c[1]}return 0}
const cg=new T.BufferGeometry();cg.setAttribute('position',new T.Float32BufferAttribute(cliff,3));cg.setAttribute('color',new T.Float32BufferAttribute(colors,3));cg.computeVertexNormals();mesh(cg,new T.MeshStandardMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide,roughness:.95}),0,0,0);
// Multi-layer polygonal pines, instanced for performance.
const trees=[];for(let i=0;i<540;i++){let x=range(-48.8,48.8),z=range(-60.8,54.8);if(Math.abs(x)<41&&Math.abs(z)<41)continue;if(Math.abs(x)<8.5&&Math.abs(z)>35||caveClear(x,z,1.2))continue;if(trees.some(p=>(p.x-x)**2+(p.z-z)**2<2.7))continue;if(!abyss&&!desert&&Math.sin(x*.19+z*.12)+Math.cos(z*.21-x*.09)<-.35)continue;trees.push({x,z,s:range(.70,1.65),r:rnd()*6.28})}
const dummy=new T.Object3D();function batch(g,m,setup){const o=new T.InstancedMesh(g,m,trees.length);o.userData.forestCount=trees.length;o.userData.forestDetail='far';trees.forEach((p,i)=>{setup(p,i);dummy.updateMatrix();o.setMatrixAt(i,dummy.matrix);o.setColorAt(i,new T.Color().setScalar(range(.83,1.12)))});o.castShadow=true;o.receiveShadow=true;frontierGroup.add(o)}
if(!desert)batch(new T.CylinderGeometry(.19,.29,1.4,6),wood,p=>{dummy.position.set(p.x,groundY(p.x,p.z)+.7*p.s,p.z);dummy.scale.setScalar(p.s);dummy.rotation.set(0,p.r,0)});
if(!desert)for(let k=0;k<3;k++){const g=new T.CylinderGeometry(.04,1.65-k*.36,2.25-k*.25,6,1);batch(g,mat((abyss?[0x302a43,0x423450,0x635077]:[0x214b35,0x315d37,0x4b7440])[k]),p=>{dummy.position.set(p.x,groundY(p.x,p.z)+(1.75+k*1.03)*p.s,p.z);dummy.scale.setScalar(p.s);dummy.rotation.set(0,p.r+k*.35,0)})}
// Rocks along cliff and forest.
const rockGeo=new T.DodecahedronGeometry(1,0);for(let i=0;i<100;i++){const s=Math.floor(rnd()*4),u=range(-48,48),v=range(42,49);let x=s%2?u:v*(s===0?1:-1),z=s%2?v*(s===1?1:-1):u;if(Math.abs(x)<7.5&&Math.abs(z)>35||caveClear(x,z,1))continue;const o=mesh(rockGeo,stone,x,groundY(x,z)+range(.12,.35),z);o.scale.set(range(.45,1.4),range(.4,1.1),range(.45,1.3));o.rotation.y=rnd()*6}
for(let i=0;i<45;i++){const p=rim[Math.floor(rnd()*rim.length)];const o=mesh(rockGeo,stone,p[0]*.99,range(-6,-1),p[1]*.99);o.scale.set(range(.4,1.5),range(.5,1.4),range(.4,1.4));o.rotation.y=rnd()*6}
// Environmental dressing, kept outside the 31x31 buildable field except flat road marks.
let ds=711;const dr=()=>{ds=(Math.imul(ds,1664525)+1013904223)>>>0;return ds/4294967296};const rr=(a,b)=>a+(b-a)*dr();
function detailBatch(geo,material,items,shadow=false){if(!items.length)return;const m=new T.InstancedMesh(geo,material,items.length);m.userData.forestCount=items.length;m.userData.forestDetail='ground';items.forEach((p,i)=>{dummy.position.set(p.pos[0],p.pos[1]+groundY(p.pos[0],p.pos[2]),p.pos[2]);dummy.rotation.set(...(p.rot||[0,0,0]));dummy.scale.set(...p.scale);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);if(p.color)m.setColorAt(i,new T.Color(p.color));});m.castShadow=shadow;m.receiveShadow=true;frontierGroup.add(m)}
const bushes=[],grassBlades=[],pebbles=[],flowers=[],reeds=[];
function safeBorder(x,z){return (Math.abs(x)>41.4||Math.abs(z)>41.4)&&Math.abs(x)<48.1&&z>-60.1&&z<54.1&&!(Math.abs(x)<8.5&&Math.abs(z)>39)&&!caveClear(x,z,.7)}
for(let i=0;i<1450;i++){const x=rr(-48,48),z=rr(-60,54);if(!safeBorder(x,z))continue;const s=rr(.22,.65);if(i%4===0){for(let j=0;j<3;j++)bushes.push({pos:[x+rr(-.35,.35),s*.6,z+rr(-.35,.35)],scale:[s,s*.8,s],rot:[0,rr(0,6.28),0],color:[0x355b32,0x466b37,0x58763b][j]});}else{for(let j=0;j<4;j++)grassBlades.push({pos:[x+rr(-.22,.22),s*.42,z+rr(-.22,.22)],scale:[.07,s,.055],rot:[rr(-.3,.3),rr(0,6.28),rr(-.3,.3)],color:i%2?0x4b7135:0x718b42});if(i%7===0)flowers.push({pos:[x,s*.65,z],scale:[.09,.09,.09],color:i%3?0xe7dfb1:0xd9b653});}if(i%5===0)pebbles.push({pos:[x,.10,z],scale:[s*.7,s*.34,s*.5],rot:[0,rr(0,6.28),0],color:i%2?0x8e8a78:0xa39a83})}

if(!desert&&!abyss){detailBatch(rockGeo,mat(0xffffff),bushes);detailBatch(new T.ConeGeometry(1,1,3),mat(0xffffff),grassBlades);}detailBatch(rockGeo,mat(0xffffff),pebbles);if(!desert&&!abyss)detailBatch(new T.IcosahedronGeometry(1,0),mat(0xffffff),flowers);detailBatch(new T.ConeGeometry(1,1,3),mat(0xffffff),reeds);
// Detached islands with grass caps, exposed soil and stone strata; slow independent motion.
const outerScenery=new T.Group(),outerFragments=[];frontierGroup.add(outerScenery);
if(!abyss){for(let k=0;k<9;k++){const a=k*6.283/9+range(-.15,.15),dx=Math.cos(a),dz=Math.sin(a),radius=1/Math.max(Math.abs(dx)/50,Math.abs(dz)/(dz<0?62:56));for(let j=0;j<2;j++){const w=j?range(.9,2.3):range(3.8,6.6),r=radius+8+w+j*4,x=dx*r-dz*j*3,z=dz*r+dx*j*3,g=new T.Group(),p=[],colors=[],rows=[];for(let t=0;t<4;t++){let row=[];for(let i=0;i<8;i++){const angle=i*Math.PI/4,scale=[1,.95,.73,.32][t]*range(.85,1.15);row.push([Math.cos(angle)*w*.5*scale,-t*w*.30,Math.sin(angle)*w*.42*scale])}rows.push(row)}function f(a,b,c,color){p.push(...a,...b,...c);const v=new T.Color(color).multiplyScalar(range(.87,1.1));for(let i=0;i<3;i++)colors.push(v.r,v.g,v.b)}for(let i=0;i<8;i++){const n=(i+1)%8;f([0,.1,0],rows[0][n],rows[0][i],desert?0xc3a16b:0x55783c);for(let t=0;t<3;t++){const color=t===0?0x8a7655:shades[(i+t)%5];f(rows[t][i],rows[t+1][i],rows[t][n],color);f(rows[t][n],rows[t+1][i],rows[t+1][n],color)}f([0,-w*1.1,0],rows[3][i],rows[3][n],shades[4])}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();const o=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide,roughness:.95}));g.add(o);const y=-range(2,8)-j*2;g.position.set(x,y,z);outerScenery.add(g);outerFragments.push({g,y,phase:range(0,6.28),speed:range(.12,.3)})}}}
const normalMist=new T.Group();frontierGroup.add(normalMist);const mistClock={value:0};const mistMat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{time:mistClock,tint:{value:new T.Color(desert?0xc4aa85:0xb2c7c6)}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 v;uniform float time;uniform vec3 tint;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){vec2 p=(v-.5)*2.;float mask=pow(max(0.,1.-dot(p,p)),2.);float d=n(v*5.+vec2(time*.035,0.))*.65+n(v*12.)*.35;gl_FragColor=vec4(tint,mask*d*.13);}`});
if(!abyss)for(let k=0;k<13;k++){const a=k*2.39996,x=Math.cos(a)*range(61,82),z=Math.sin(a)*range(65,86),o=new T.Mesh(new T.PlaneGeometry(range(22,38),range(10,18)),mistMat);o.position.set(x,-range(5,15),z);o.rotation.x=-Math.PI/2;normalMist.add(o)}


 outerScenery.traverse(o=>{if(o.isMesh)o.userData.portalDynamic=true});normalMist.traverse(o=>{if(o.isMesh)o.userData.portalDynamic=true});
 return {group:frontierGroup,debris:outerScenery,mist:normalMist,height:(x,z)=>base+scale*groundY(x/scale,z/scale),tick(t){mistClock.value=t*.001;for(const f of outerFragments){f.g.position.y=f.y+.28*Math.sin(t*.001*f.speed+f.phase);f.g.rotation.y=.045*Math.sin(t*.0001+f.phase)}}};
}
function buildStructure(T,parent,kind,{unit:S,abyss=false,desert=false}={unit:40}){
 const scene=new T.Group();parent.add(scene);
 const mat=c=>new T.MeshStandardMaterial({color:c,roughness:1,flatShading:true});
 function mesh(g,m,x,y,z){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;scene.add(o);return o}
 function box(w,h,d,m,x,y,z){return mesh(new T.BoxGeometry(w,h,d),m,x,y,z)}
 const stone=mat(abyss?0x4d485c:desert?0xa98158:0x858783),wood=mat(0x765033),rockGeo=new T.DodecahedronGeometry(1,0);
 // Biome-matched masonry keep, inspired by the original Aetheris castle.
const wall=mat(abyss?0x65616d:desert?0xc2a477:0xb0afa3),trim=mat(abyss?0x92879e:desert?0xe0c396:0xd6d3c5),roof=mat(abyss?0x51376f:0x375b85),roofLight=mat(abyss?0x75558d:0x53759b),dark=mat(0x38332c),red=mat(0x8b322b),iron=mat(0x45484a),gold=mat(0xc5a15a);
function cylinder(rt,rb,h,n,m,x,y,z){return mesh(new T.CylinderGeometry(rt,rb,h,n),m,x,y,z)}
function banner(x,y,z,m){box(.09,2.1,.09,wood,x,y,z);box(1.05,.07,.09,gold,x+.48,y+.8,z);box(.89,1.15,.045,m,x+.48,y+.2,z);box(.18,.48,.055,gold,x+.48,y+.2,z)}
const masonry=(abyss?[0x625c6c,0x726a7a,0x514c5e,0x86778e]:desert?[0xc3a375,0xb6966c,0xd0b38a,0xc9aa7c]:[0xa5a69a,0xbdbcb0,0x969b94,0xc9c7ba]).map(mat);
function blockWall(x,z,w,d,h){box(w,h,d,wall,x,h/2+.35,z);for(let row=0;row<Math.floor(h/.48);row++){const y=.59+row*.48;for(let i=0;i<Math.floor(w/.7);i++){let xx=x-w/2+.35+i*.7+(row%2)*.15;for(const sign of [-1,1])box(.65,.43,.07,masonry[(i+row*3+(sign>0?1:0))%4],xx,y,z+sign*d/2)}for(let i=0;i<Math.floor(d/.7);i++){let zz=z-d/2+.35+i*.7+(row%2)*.15;for(const sign of [-1,1])box(.07,.43,.65,masonry[(i+row*3+(sign>0?2:0))%4],x+sign*w/2,y,zz)}}}
function battlements(x,z,w,d,y){box(w+.32,.25,d+.32,trim,x,y,z);for(let i=0;i<Math.floor(w/.9);i++)for(const sign of [-1,1])box(.58,.62,.52,trim,x-w/2+.45+i*.9,y+.39,z+sign*d/2);for(let i=1;i<Math.floor(d/.9)-1;i++)for(const sign of [-1,1])box(.52,.62,.58,trim,x+sign*w/2,y+.39,z-d/2+.45+i*.9)}
function keepTower(x,z,h,r,covered){cylinder(r*1.1,r*1.15,.5,10,trim,x,.6,z);cylinder(r,r,h,10,wall,x,.35+h/2,z);for(let j=0;j<Math.floor(h/.48);j++){const y=.58+j*.48;for(let k=0;k<10;k++){const ang=(k+(j%2)*.5)*Math.PI/5;const o=box(.57,.43,.13,masonry[(j+k)%4],x+Math.sin(ang)*r*.96,y,z+Math.cos(ang)*r*.96);o.rotation.y=ang}}cylinder(r*1.17,r*1.13,.3,10,trim,x,h+.35,z);for(let k=0;k<8;k++){const ang=k*Math.PI/4;const o=box(.48,.63,.43,trim,x+Math.sin(ang)*r*1.03,h+.76,z+Math.cos(ang)*r*1.03);o.rotation.y=ang}if(covered){cylinder(r*.66,r*.98,.65,10,roof,x,h+1.0,z);cylinder(r*.34,r*.72,.65,10,roofLight,x,h+1.58,z);cylinder(0,r*.40,.85,10,roof,x,h+2.22,z)}for(let k=0;k<4;k++){const ang=k*Math.PI/2;const o=box(.24,.75,.1,dark,x+Math.sin(ang)*r*1.01,h*.68,z+Math.cos(ang)*r*1.01);o.rotation.y=ang}}

 if(kind==='keep'){const kz=0;
box(10.5,.34,9.2,stone,0,.17,kz);box(9.9,.26,8.65,trim,0,.4,kz);
blockWall(0,kz,7.6,6.3,3.4);battlements(0,kz,7.6,6.3,3.85);
blockWall(0,kz+1.35,4.4,3.55,5.9);battlements(0,kz+1.35,4.4,3.55,6.35);
for(const x of [-3.65,3.65]){keepTower(x,kz-2.75,4.7,1.2,true);keepTower(x,kz+2.65,3.7,1.12,false)}
keepTower(0,kz+1.55,6.9,1.18,true);
// Arched gate with visible stone voussoirs, recessed doorway and entrance steps.
const gz=kz-3.20;const gateShape=new T.Shape();gateShape.moveTo(-.86,.55);gateShape.lineTo(.86,.55);gateShape.lineTo(.86,2.18);gateShape.absarc(0,2.18,.86,0,Math.PI,false);gateShape.closePath();mesh(new T.ShapeGeometry(gateShape),new T.MeshBasicMaterial({color:0x302a25,side:T.DoubleSide}),0,0,gz-.09);
for(let j=0;j<8;j++){const ang=j*Math.PI/7;const o=box(.34,.40,.22,trim,Math.cos(ang)*1.02,2.18+Math.sin(ang)*1.02,gz-.15);o.rotation.z=ang-Math.PI/2}
for(const x of [-1.03,1.03])for(let j=0;j<4;j++)box(.32,.43,.24,trim,x,.78+j*.43,gz-.15);
for(let j=0;j<3;j++)box(2.5+j*.22,.15,.4,trim,0,.39-j*.11,gz-.45-j*.38);
for(const x of [-1.65,1.65]){box(.18,.52,.22,iron,x,1.75,gz-.24);mesh(new T.OctahedronGeometry(.18),new T.MeshStandardMaterial({color:0xffbb55,emissive:0xff8822,emissiveIntensity:.9}),x,2.05,gz-.28)}
banner(-1.0,6.9,kz-.65,roof);

 scene.scale.setScalar(S/2.6*.72);scene.position.z=16;
 }else{
 let caveSeed=713;const rnd=()=>{caveSeed=(Math.imul(caveSeed,1664525)+1013904223)>>>0;return caveSeed/4294967296},range=(a,b)=>a+(b-a)*rnd();
const flames=[];
// Natural cavern: continuous weathered rock arch, recessed tunnel and buried strata.
const caveZ=-48.3,caveFront=-43.0;
const colorsRock=abyss?[0x474351,0x575062,0x6a6176,0x393543,0x51495e]:desert?[0xa98256,0xb69263,0xc3a377,0x8d6948,0xb08a60]:[0x74776b,0x85877a,0x666b61,0x535b52,0x96978a];
const caveStone=colorsRock.map(mat),caveDark=new T.MeshBasicMaterial({color:0x090b09,side:T.DoubleSide});
const cv=[],cc=[];function caveTri(a,b,d,color){cv.push(...a,...b,...d);const k=new T.Color(color);for(let j=0;j<3;j++)cc.push(k.r,k.g,k.b)}
// The lower ends are vertical jambs; the upper arc is rounded, with a slightly asymmetric profile.
const inner=[[-2.15,0],[-2.22,1.15],[-2.08,2.18],[-1.68,3.02],[-.93,3.53],[-.12,3.69],[.78,3.56],[1.55,3.07],[2.01,2.30],[2.18,1.18],[2.12,0]];
const outer=[[-6.4,-.18],[-6.15,1.25],[-5.35,2.8],[-4.25,4.05],[-2.65,5.0],[-.25,5.48],[2.18,5.14],[3.8,4.42],[4.95,3.18],[5.85,1.55],[6.2,-.18]];
const front=inner.map(([x,y],i)=>[x,y,caveFront-.12+.16*Math.sin(i*1.8)]),lip=inner.map(([x,y],i)=>[x*1.22,y===0?0:y*1.13,caveFront-.30-.25*Math.sin(i*2.2)]),middle=outer.map(([x,y],i)=>[x*.88,y*.91,caveFront-1.4-.28*Math.cos(i*1.3)]),rimRock=outer.map(([x,y],i)=>[x,y,caveFront-2.8-.35*Math.sin(i*2)]),rear=outer.map(([x,y],i)=>[x*.92,y*.70,-51.9+.25*Math.sin(i*2)]),back=outer.map(([x,y],i)=>[x*.76,Math.max(-.2,y*.25),-54.0+.15*Math.sin(i)]),tunnel1=inner.map(([x,y])=>[x*.95,y*.92,-45.2]),tunnel2=inner.map(([x,y])=>[x*.69,y*.75,-49.7]);
function connect(A,B,palette){for(let i=0;i<A.length-1;i++){const j=i+1;caveTri(A[i],B[i],B[j],palette[i%palette.length]);caveTri(A[i],B[j],A[j],palette[(i+1)%palette.length])}}
connect(front,lip,colorsRock);connect(lip,middle,colorsRock.map(c=>new T.Color(c).multiplyScalar(.89)));connect(middle,rimRock,colorsRock);connect(rimRock,rear,colorsRock.map(c=>new T.Color(c).multiplyScalar(.94)));connect(rear,back,colorsRock);for(let i=0;i<back.length-1;i++)caveTri(back[i],[0,-.25,-54.2],back[i+1],colorsRock[3]);
connect(front,tunnel1,[0x42483e,0x30362d,0x383d34]);connect(tunnel1,tunnel2,[0x191d17,0x242820,0x1a1e18]);
const caveGeo=new T.BufferGeometry();caveGeo.setAttribute('position',new T.Float32BufferAttribute(cv,3));caveGeo.setAttribute('color',new T.Float32BufferAttribute(cc,3));caveGeo.computeVertexNormals();mesh(caveGeo,new T.MeshStandardMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide,roughness:1}),0,0,0);
const mouthShape=new T.Shape();mouthShape.moveTo(tunnel2[0][0],tunnel2[0][1]);for(let i=1;i<tunnel2.length;i++)mouthShape.lineTo(tunnel2[i][0],tunnel2[i][1]);mouthShape.closePath();mesh(new T.ShapeGeometry(mouthShape),caveDark,0,0,-49.72);
// Individually modelled, bevelled stone ribs around the cave mouth.
const faceColors=desert?[0xb79a75,0xc7ad8a,0x9e825f]:abyss?[0x71677e,0x877b94,0x5c5569]:[0x9a9586,0xada797,0x858376];
const faceMats=faceColors.map(color=>new T.MeshStandardMaterial({color,roughness:.94,flatShading:true}));
function archWedge(a,b,r0,r1,cy,z,depth,k){const s=new T.Shape();const pt=(t,r)=>[Math.cos(t)*r,cy+Math.sin(t)*r];s.moveTo(...pt(a,r0));s.lineTo(...pt(b,r0));s.lineTo(...pt(b,r1));s.lineTo(...pt(a,r1));s.closePath();const geo=new T.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelThickness:.075,bevelSize:.075,bevelSegments:1,steps:1});return mesh(geo,faceMats[k%3],0,0,z)}
for(let k=0;k<7;k++){const a=k*Math.PI/7+.024,b=(k+1)*Math.PI/7-.024;archWedge(a,b,2.10,k===3?3.02:2.83,1.38,-43.52,k===3?.94:.80,k)}
for(const side of [-1,1])for(let k=0;k<2;k++){const sh=new T.Shape();const x=side*2.49;sh.moveTo(x-.38,k*.73+.04);sh.lineTo(x+.38,k*.73+.04);sh.lineTo(x+.35,(k+1)*.73-.035);sh.lineTo(x-.35,(k+1)*.73-.035);sh.closePath();mesh(new T.ExtrudeGeometry(sh,{depth:.82,bevelEnabled:true,bevelThickness:.06,bevelSize:.06,bevelSegments:1}),faceMats[(k+1)%3],0,0,-43.52)}
// Darker receding ribs give the entrance a readable tunnel silhouette.
for(let rib=1;rib<=2;rib++){const z=-43.6-rib*1.03;for(let k=0;k<7;k++){const a=k*Math.PI/7+.016,b=(k+1)*Math.PI/7-.016;const o=archWedge(a,b,2.0-rib*.09,2.24-rib*.09,1.34,z,.28,k);o.material=new T.MeshStandardMaterial({color:rib===1?0x515047:0x33352f,roughness:1,flatShading:true})}}
// A solid stone tunnel floor hides the grass, with a worn dirt threshold.
const tunnelFloor=box(4.38,.12,6.9,mat(desert?0x65503a:0x30372d),0,.065,-46.5);tunnelFloor.castShadow=false;
const entry=mesh(new T.CircleGeometry(1,18),mat(desert?0xb39162:0x9a8256),0,.032,-42.1);entry.rotation.x=-Math.PI/2;entry.scale.set(2.68,1.45,1);entry.castShadow=false;
for(let k=0;k<5;k++){const o=mesh(new T.CylinderGeometry(.40+.08*(k%2),.44+.08*(k%2),.045,6),faceMats[k%3],(k%2?-.62:.55)*(k%3===0?.7:1),.071,-42.1+(k-2)*.42);o.scale.set(1.35,1,.65);o.rotation.y=k*.8}
// Layered angular rock shelves with sheared profiles, embedded into the hillside.
function slabGeo(k){const p=[],co=[],n=8,rows=[],prof=[[-.35,.83,.79,0],[.02,1,.94,0],[.50,.91,.85,.08],[.65,.78,.74,.13],[.71,.68,.64,.15]];for(let j=0;j<prof.length;j++){const [y,w,d,shift]=prof[j],row=[];for(let i=0;i<n;i++){const a=i*Math.PI/4,rad=1+.11*Math.sin(i*4.1+k*2);row.push([Math.cos(a)*w*rad+shift,y+.045*Math.sin(i*3+j*2),Math.sin(a)*d*rad])}rows.push(row)}function tri(a,b,c){p.push(...a,...b,...c);const col=new T.Color(0xffffff).multiplyScalar(.90+.15*rnd());for(let i=0;i<3;i++)co.push(col.r,col.g,col.b)}for(let j=0;j<rows.length-1;j++)for(let i=0;i<n;i++){const q=(i+1)%n;tri(rows[j][i],rows[j+1][i],rows[j][q]);tri(rows[j][q],rows[j+1][i],rows[j+1][q])}for(let i=0;i<n;i++){tri([.15,.71,0],rows[4][(i+1)%n],rows[4][i]);tri([0,-.35,0],rows[0][i],rows[0][(i+1)%n])}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(co,3));g.computeVertexNormals();return g}
const slabGeos=[0,1,2].map(slabGeo),slabMats=colorsRock.map(color=>new T.MeshStandardMaterial({color,vertexColors:true,flatShading:true,side:T.DoubleSide,roughness:.95}));
function ledge(x,y,z,sx,sy,sz,k,rot){const o=mesh(slabGeos[k%3],slabMats[k%5],x,y,z);o.scale.set(sx,sy,sz);o.rotation.set(.06*Math.sin(k),rot,.06*Math.cos(k));return o}
for(const sign of [-1,1]){ledge(sign*5.2,.15,-46.7,2.8,1.8,3.4,1,sign*.35);ledge(sign*4.35,1.05,-47.7,2.4,2.4,3.1,2,sign*.25);ledge(sign*3.7,2.45,-48.9,1.9,2.2,2.6,3,sign*.48);ledge(sign*5.4,.10,-50.8,2.65,1.5,2.2,4,sign*.14);for(let k=0;k<9;k++){const x=sign*(2.75+range(.1,3.8)),z=-43.3-range(.05,3.5),s=range(.23,.75);ledge(x,.03,z,s*1.25,s*.85,s,k,range(0,6.28))}}
ledge(-.8,3.9,-49.0,2.9,1.9,2.5,2,.2);ledge(1.6,3.55,-50.1,2.3,1.55,2.3,0,-.3);ledge(3.6,2.0,-46.9,1.5,2.0,1.65,1,-.16);ledge(-4.0,.2,-44.0,1.65,1.35,1.5,2,.26);
// Moss follows the upper rock profile; no foliage or stone blocks the mouth.
if(!desert&&!abyss){const mossMats=[mat(0x627b41),mat(0x496537),mat(0x7c884a)];const mossP=[],mossC=[];for(let i=1;i<outer.length-2;i++){const a=rimRock[i],b=rimRock[i+1],d=rear[i],e=rear[i+1];if(i===1||i===8)continue;const lift=p=>[p[0],p[1]+.07,p[2]];mossP.push(...lift(a),...lift(d),...lift(b),...lift(b),...lift(d),...lift(e));for(let k=0;k<6;k++){const col=new T.Color(i%3===0?0x647b40:0x55733b).multiplyScalar(range(.89,1.1));mossC.push(col.r,col.g,col.b)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(mossP,3));g.setAttribute('color',new T.Float32BufferAttribute(mossC,3));g.computeVertexNormals();mesh(g,new T.MeshStandardMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide,roughness:1}),0,0,0);
for(const sign of [-1,1])for(let i=0;i<8;i++){const x=sign*range(4.6,7.3),z=range(-52,-44.2),s=range(.23,.57);const o=mesh(rockGeo,mossMats[i%3],x,s*.25,z);o.scale.set(s*1.2,s*.62,s);}}
for(const x of [-3.05,3.05]){const caveScale=S/2.6*.85*1.24;const warm=new T.PointLight(0xffa34f,8*caveScale*caveScale,5*caveScale,2);warm.position.set(x,1.45,caveFront+.75);scene.add(warm);cylinder(.12,.20,.85,7,iron,x,.425,caveFront+.47);cylinder(.28,.17,.20,8,iron,x,.91,caveFront+.47);for(let j=0;j<3;j++){const o=mesh(new T.ConeGeometry(.12,.43,6),new T.MeshStandardMaterial({color:j%2?0xffdc80:0xf88332,emissive:0xf56b11,emissiveIntensity:1}),x+(j-1)*.075,1.17,caveFront+.47);flames.push(o)}}

 scene.rotation.y=Math.PI;scene.scale.setScalar(S/2.6*.85);
 // Original cave coordinates are translated to the local entrance anchor.
 const content=new T.Group();for(const o of [...scene.children])content.add(o);content.position.z=43;scene.position.z=10;scene.add(content);
 }
}


  function duneRelief(x,y,{halfField,worldHalf,unit:S,canyonHalfWidth,clearOfEndpoints,smooth}){
    const edge=Math.max(Math.abs(x),Math.abs(y))-halfField,band=worldHalf-halfField;
    if(edge<=S||Math.abs(x)<canyonHalfWidth(y)+2*S||!clearOfEndpoints(x,y,1.5*S))return 0;
    // Keep the entire city foundation and its approaches level.
    if(y>halfField-2*S&&Math.abs(x)<65*S/2+3*S)return 0;
    const sites=[];
    for(const sign of [-1,1]){
      for(const t of [-.86,-.39,.12,.59,.93])sites.push([sign*(halfField+band*.70),t*halfField,band*.40,halfField*.25,band*(.22+.045*Math.cos(t*8+sign))]);
      for(const t of [.30,.72,1.02])sites.push([sign*t*halfField,-halfField-band*.64,halfField*.22,band*.43,band*(.23+.04*Math.sin(t*9+sign))]);
      sites.push([sign*(halfField+band*.46),halfField+band*.50,band*.37,band*.42,band*.26]);
    }
    let h=0;for(const [cx,cz,w,l,v] of sites){const q=((x-cx)/w)**2+((y-cz)/l)**2;h=Math.max(h,v*Math.exp(-1.65*q))}
    const ripple=1+.07*Math.sin(x/S*.29+y/S*.13)+.035*Math.cos(y/S*.47-x/S*.18);
    return h*ripple*smooth(S,4*S,edge)*smooth(canyonHalfWidth(y)+2*S,canyonHalfWidth(y)+5*S,Math.abs(x));
  }

function buildIntegratedAbyssTop(T,parent,{rim,half,unit,base,clear,slate,dark,seed=713}){
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296},R=(a,b)=>a+(b-a)*rand(),clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
 const n=rim.length,rows=19,grid=[],positions=[],colors=[],triangles=[],top=new T.Color(slate),rock=new T.Color(dark);
 const peaks=Array.from({length:12},(_,i)=>({a:(i+R(-.28,.28))*Math.PI*2/12,h:R(.35,.72),w:R(.20,.38),r:R(.57,.80)}));
 const angle=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
 for(let j=0;j<=rows;j++){let row=[];for(let i=0;i<n;i++){const [ex,ez]=rim[i],rad=Math.max(Math.abs(ex),Math.abs(ez)),t=j/rows,inner=half/rad,x=ex*(inner+(1-inner)*t),z=ez*(inner+(1-inner)*t),a=Math.atan2(z,x),width=rad-half;
 let h=0;for(const p of peaks){const k=Math.max(0,1-Math.abs(angle(a,p.a))/p.w),r=Math.max(0,1-Math.abs(t-p.r)/.48);h=Math.max(h,p.h*width*Math.pow(k,1.3)*Math.pow(r,1.2))}
 let clearance=clear(x,z,unit*.6)?1:0;if(clearance&&!clear(x,z,unit*1.4))clearance=.30;
 h*=smooth((t-.10)/.35)*smooth((1-t)/.18)*clearance;const step=unit*.65;h=Math.floor(h/step)*step+(h%step)*.38;h*=.85+.15*Math.sin(a*37+t*16);
 if(j===0||j===rows)h=0;row.push([x,base+h,z])}grid.push(row)}
 function tri(a,b,c){const u=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),v=new T.Vector3(c[0]-a[0],c[1]-a[1],c[2]-a[2]);let normal=u.cross(v);if(normal.y<0){const tmp=b;b=c;c=tmp;normal.negate()}normal.normalize();const col=top.clone().lerp(rock,Math.min(.76,(1-normal.y)*.85)).multiplyScalar(R(.86,1.12));positions.push(...a,...b,...c);for(let k=0;k<3;k++)colors.push(col.r,col.g,col.b);triangles.push([a,b,c])}
 for(let j=0;j<rows;j++)for(let i=0;i<n;i++){const k=(i+1)%n;tri(grid[j][i],grid[j+1][i],grid[j][k]);tri(grid[j][k],grid[j+1][i],grid[j+1][k])}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.95}));mesh.castShadow=true;mesh.receiveShadow=true;mesh.userData.portalDynamic=true;parent.add(mesh);
 // Sample the actual rendered triangles so scenery is never positioned on an imaginary slope.
 return (x,z)=>{if(Math.max(Math.abs(x),Math.abs(z))<=half)return 0;for(const [a,b,c] of triangles){const den=(b[2]-c[2])*(a[0]-c[0])+(c[0]-b[0])*(a[2]-c[2]);if(Math.abs(den)<1e-9)continue;const u=((b[2]-c[2])*(x-c[0])+(c[0]-b[0])*(z-c[2]))/den,v=((c[2]-a[2])*(x-c[0])+(a[0]-c[0])*(z-c[2]))/den,w=1-u-v;if(Math.min(u,v,w)>=-1e-7)return Math.max(0,u*a[1]+v*b[1]+w*c[1]-base)}return 0};
}


global.AetherisWorld=Object.freeze({version:2,frontier,buildStructure,duneRelief,buildIntegratedAbyssTop});
})(globalThis);
