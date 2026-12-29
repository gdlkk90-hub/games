/* Direct extraction of the forest scene from test-map.html; no gameplay state. */
(function(global){
function buildForestTestScene(T,{parent,half=40.3,rotation=0,gridVisible=true,count=31}){
const scene=new T.Group();parent.add(scene);scene.scale.setScalar(half/40.3);scene.rotation.y=rotation;
const abyss=false,desert=false,crossing=false,crossingLanes=[0];
let seed=173;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};const range=(a,b)=>a+(b-a)*rnd();
const mat=c=>new T.MeshStandardMaterial({color:c,flatShading:true,roughness:.95});
const stone=mat(0x858783),wood=mat(0x765033),rockGeo=new T.DodecahedronGeometry(1,0);
function mesh(g,m,x,y,z){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;scene.add(o);return o}
function box(w,h,d,m,x,y,z){return mesh(new T.BoxGeometry(w,h,d),m,x,y,z)}
const sharedPreview=global.AetherisWorld.frontier(T,{half:40.3,creek:true,clear:(x,z,p=0)=>!(z<-40&&Math.abs(x)<8.5+p&&z>-55-p)});
scene.add(sharedPreview.group);const groundY=sharedPreview.height;
const verts=[],cols=[];for(let x=0;x<count;x++)for(let z=0;z<count;z++){const a=x*(80.6/count)-40.3,b=z*(80.6/count)-40.3;if(crossing&&z>=14&&z<=16)continue;verts.push(a,.025,b,a,.025,b+80.6/count,a+80.6/count,.025,b,a+80.6/count,.025,b,a,.025,b+80.6/count,a+80.6/count,.025,b+80.6/count);const c=sharedPreview?globalThis.AetherisWorld.grassColor(T,z*count+x):new T.Color(abyss?(desert?0x75616c:crossing?0x57586c:0x535064):desert?0xc3a16b:0x55763b).multiplyScalar(range(.84,1.10));for(let j=0;j<6;j++)cols.push(c.r,c.g,c.b)}
const gg=new T.BufferGeometry();gg.setAttribute('position',new T.Float32BufferAttribute(verts,3));gg.setAttribute('color',new T.Float32BufferAttribute(cols,3));gg.computeVertexNormals();mesh(gg,new T.MeshStandardMaterial({vertexColors:true,roughness:1}),0,0,0).castShadow=false;
const grid=new T.Group();const linePoints=[];for(let i=0;i<=count;i++){let p=-40.3+i*80.6/count;if(crossing){if(i<=14||i>=17)linePoints.push(-40.3,0,p,40.3,0,p);linePoints.push(p,0,-40.3,p,0,-3.9,p,0,3.9,p,0,40.3)}else linePoints.push(-40.3,0,p,40.3,0,p,p,0,-40.3,p,0,40.3)}const gridLines=new T.LineSegments(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(linePoints,3)),new T.LineBasicMaterial({color:abyss?0x9a80ba:desert?0x9a7749:0x7f9a61,transparent:true,opacity:.20}));grid.add(gridLines);grid.position.y=.06;scene.add(grid);
grid.visible=gridVisible;
const wall=mat(abyss?0x65616d:desert?0xc2a477:0xb0afa3),trim=mat(abyss?0x92879e:desert?0xe0c396:0xd6d3c5),roof=mat(abyss?0x51376f:0x375b85),roofLight=mat(abyss?0x75558d:0x53759b),dark=mat(0x38332c),red=mat(0x8b322b),iron=mat(0x45484a),gold=mat(0xc5a15a);
function cylinder(rt,rb,h,n,m,x,y,z){return mesh(new T.CylinderGeometry(rt,rb,h,n),m,x,y,z)}
function banner(x,y,z,m){box(.09,2.1,.09,wood,x,y,z);box(1.05,.07,.09,gold,x+.48,y+.8,z);box(.89,1.15,.045,m,x+.48,y+.2,z);box(.18,.48,.055,gold,x+.48,y+.2,z)}
const masonry=(abyss?[0x625c6c,0x726a7a,0x514c5e,0x86778e]:desert?[0xc3a375,0xb6966c,0xd0b38a,0xc9aa7c]:[0xa5a69a,0xbdbcb0,0x969b94,0xc9c7ba]).map(mat);
function blockWall(x,z,w,d,h){box(w,h,d,wall,x,h/2+.35,z);for(let row=0;row<Math.floor(h/.48);row++){const y=.59+row*.48;for(let i=0;i<Math.floor(w/.7);i++){let xx=x-w/2+.35+i*.7+(row%2)*.15;for(const sign of [-1,1])box(.65,.43,.07,masonry[(i+row*3+(sign>0?1:0))%4],xx,y,z+sign*d/2)}for(let i=0;i<Math.floor(d/.7);i++){let zz=z-d/2+.35+i*.7+(row%2)*.15;for(const sign of [-1,1])box(.07,.43,.65,masonry[(i+row*3+(sign>0?2:0))%4],x+sign*w/2,y,zz)}}}
function battlements(x,z,w,d,y){box(w+.32,.25,d+.32,trim,x,y,z);for(let i=0;i<Math.floor(w/.9);i++)for(const sign of [-1,1])box(.58,.62,.52,trim,x-w/2+.45+i*.9,y+.39,z+sign*d/2);for(let i=1;i<Math.floor(d/.9)-1;i++)for(const sign of [-1,1])box(.52,.62,.58,trim,x+sign*w/2,y+.39,z-d/2+.45+i*.9)}
function keepTower(x,z,h,r,covered){cylinder(r*1.1,r*1.15,.5,10,trim,x,.6,z);cylinder(r,r,h,10,wall,x,.35+h/2,z);for(let j=0;j<Math.floor(h/.48);j++){const y=.58+j*.48;for(let k=0;k<10;k++){const ang=(k+(j%2)*.5)*Math.PI/5;const o=box(.57,.43,.13,masonry[(j+k)%4],x+Math.sin(ang)*r*.96,y,z+Math.cos(ang)*r*.96);o.rotation.y=ang}}cylinder(r*1.17,r*1.13,.3,10,trim,x,h+.35,z);for(let k=0;k<8;k++){const ang=k*Math.PI/4;const o=box(.48,.63,.43,trim,x+Math.sin(ang)*r*1.03,h+.76,z+Math.cos(ang)*r*1.03);o.rotation.y=ang}if(covered){cylinder(r*.66,r*.98,.65,10,roof,x,h+1.0,z);cylinder(r*.34,r*.72,.65,10,roofLight,x,h+1.58,z);cylinder(0,r*.40,.85,10,roof,x,h+2.22,z)}for(let k=0;k<4;k++){const ang=k*Math.PI/2;const o=box(.24,.75,.1,dark,x+Math.sin(ang)*r*1.01,h*.68,z+Math.cos(ang)*r*1.01);o.rotation.y=ang}}
const kz=47.4;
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
const flames=[];
for(const caveX of crossingLanes){
const caveGroup=new T.Group();scene.add(caveGroup);caveGroup.position.x=caveX;
function mesh(g,m,x,y,z){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;caveGroup.add(o);return o}
function box(w,h,d,m,x,y,z){return mesh(new T.BoxGeometry(w,h,d),m,x,y,z)}
function cylinder(rt,rb,h,n,m,x,y,z){return mesh(new T.CylinderGeometry(rt,rb,h,n),m,x,y,z)}
// Natural cavern: continuous weathered rock arch, recessed tunnel and buried strata.
const caveZ=-48.3,caveFront=-43.0;
const colorsRock=abyss?[0x474351,0x575062,0x6a6176,0x393543,0x51495e]:desert?[0xa98256,0xb69263,0xc3a377,0x8d6948,0xb08a60]:sharedPreview?[0x687886,0x87929c,0x768998,0x53636c,0x9ea6aa]:[0x74776b,0x85877a,0x666b61,0x535b52,0x96978a];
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
const faceColors=desert?[0xb79a75,0xc7ad8a,0x9e825f]:abyss?[0x71677e,0x877b94,0x5c5569]:sharedPreview?[0x8d9aa2,0xa6afb1,0x788894]:[0x9a9586,0xada797,0x858376];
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
for(const x of [-3.05,3.05]){const warm=new T.PointLight(0xffa34f,8,5,2);warm.position.set(x,1.45,caveFront+.75);caveGroup.add(warm);cylinder(.12,.20,.85,7,iron,x,.425,caveFront+.47);cylinder(.28,.17,.20,8,iron,x,.91,caveFront+.47);for(let j=0;j<3;j++){const o=mesh(new T.ConeGeometry(.12,.43,6),new T.MeshStandardMaterial({color:j%2?0xffdc80:0xf88332,emissive:0xf56b11,emissiveIntensity:1}),x+(j-1)*.075,1.17,caveFront+.47);flames.push(o)}}
}
if(!abyss){const ruinMat=mat(desert?0xaa906c:0x898b7d),capMat=mat(desert?0xc2ac87:0xa6a798);for(const [x,z,rot] of [[-44,16,Math.PI/2],[44,-17,-Math.PI/2]]){const g=new T.Group();g.position.set(x,groundY(x,z)-.25,z);g.rotation.y=rot;scene.add(g);for(let j=0;j<5;j++){const h=.25+j*.22,o=new T.Mesh(new T.BoxGeometry(2.8,h,.48),j%2?ruinMat:capMat);o.position.set(0,h/2,j*.47);o.castShadow=o.receiveShadow=true;g.add(o)}for(let j=0;j<4;j++){const o=new T.Mesh(new T.BoxGeometry(.7,.55,1),ruinMat);o.position.set(-1.6,.3+j*.52,2.7);o.rotation.y=range(-.09,.09);o.castShadow=true;g.add(o)}}}
return {group:scene,grid,debris:sharedPreview.debris,mist:sharedPreview.mist,tick(t){sharedPreview.tick(t);flames.forEach((o,i)=>{o.scale.y=.8+.2*Math.sin(t*.006+i*2.1);o.rotation.z=.12*Math.sin(t*.004+i)})}};
}
function royalCitadel(T,parent,S){
 // The Citadel reserves a 7x7 central castle precinct. Model it using a
 // compact 3-unit design and scale the detail to fit that exact footprint.
 const g=new T.Group();g.name='Citadel · Central royal castle';g.scale.set(7/3,1.81,7/3);parent.add(g);
 const mat=c=>new T.MeshStandardMaterial({color:c,roughness:.92,flatShading:true}),stone=[0xb3b8aa,0x959f95,0xc5c6b7,0xa5aea1].map(mat);
 const trim=mat(0xe0d7bd),roof=mat(0x254c8a),roof2=mat(0x4976ad),gold=mat(0xe2bf69),dark=mat(0x394841),iron=mat(0x4c5150),lantern=new T.MeshStandardMaterial({color:0xffbc54,emissive:0xe9a143,emissiveIntensity:.55});
 const put=(geo,m,x,y,z)=>{const o=new T.Mesh(geo,m);o.position.set(x*S,y*S,z*S);o.castShadow=o.receiveShadow=true;g.add(o);return o};
 const b=(w,h,d,x,y,z,m,rotation=0)=>{const o=put(new T.BoxGeometry(w*S,h*S,d*S),m,x,y,z);o.rotation.y=rotation;return o};
 const cyl=(rt,rb,h,x,y,z,m,n=8)=>put(new T.CylinderGeometry(rt*S,rb*S,h*S,n),m,x,y,z);
 const face=(rot,u,v)=>[Math.cos(rot)*u+Math.sin(rot)*v,Math.cos(rot)*v-Math.sin(rot)*u];
 b(2.96,.12,2.96,0,.06,0,stone[1]);b(2.84,.10,2.84,0,.16,0,trim);
 // Shallow stairways in all four directions connect the raised masonry
 // foundation to the battlefield while staying entirely within the 7x7.
 for(let side=0;side<4;side++){
  const rot=side*Math.PI/2;
  for(let row=0;row<3;row++){const [x,z]=face(rot,0,1.43-row*.095);b(.78,.065+row*.045,.095,x,.032+row*.025,z,stone[(row+2)%4],rot);}
 }

 // Four identical battle-facing gate walls, one for each enemy lane.
 for(let side=0;side<4;side++){
  const rot=side*Math.PI/2,part=(w,h,d,u,y,v,m)=>{const [x,z]=face(rot,u,v);return b(w,h,d,x,y,z,m,rot)};
  part(.80,1.03,.24,-.72,.73,1.21,stone[0]);part(.80,1.03,.24,.72,.73,1.21,stone[0]);
  part(2.26,.45,.26,0,1.48,1.21,stone[0]);part(2.28,.12,.34,0,1.76,1.21,trim);
  for(let row=0;row<4;row++)for(const sign of [-1,1])for(let k=0;k<2;k++)part(.23,.19,.05,sign*(.47+k*.23),.34+row*.22,1.355,stone[(row+k)%4]);
  // Small arch-shaped doorway, dark recess with actual open front.
  const sh=new T.Shape();sh.moveTo(-.31*S,.22*S);sh.lineTo(.31*S,.22*S);sh.lineTo(.31*S,.76*S);sh.absarc(0,.76*S,.31*S,0,Math.PI,false);sh.closePath();
  const [x,z]=face(rot,0,1.01);const door=put(new T.ShapeGeometry(sh),new T.MeshBasicMaterial({color:0x17201d,side:T.DoubleSide}),x,0,z);door.rotation.y=rot;
  for(let k=0;k<8;k++){const a=(k+.5)*Math.PI/8;const block=part(.13,.17,.17,Math.cos(a)*.39,.76+Math.sin(a)*.39,1.34,trim);block.rotation.set(0,rot,a-Math.PI/2,'YXZ')}
  for(const sign of [-1,1]){
   part(.14,.18,.11,sign*.40,.42,1.37,trim);part(.14,.18,.11,sign*.40,.64,1.37,trim);
   part(.075,.18,.11,sign*.58,.87,1.36,iron);part(.085,.10,.10,sign*.58,1.02,1.36,lantern);
  }
  for(let k=0;k<7;k++)part(.20,.25,.24,-.94+k*.315,1.94,1.21,trim);
  part(.84,.04,.24,0,.218,1.29,stone[2]);
 }
 // Fortress interior rises into a many-tiered royal hall supported by
 // four round corner turrets. The roof and banners echo the tower family.
 b(1.58,2.13,1.58,0,1.34,0,stone[0]);
 b(1.63,.14,1.63,0,2.43,0,trim);
 b(1.10,1.52,1.10,0,3.20,0,stone[2]);b(1.18,.12,1.18,0,4.00,0,trim);
 for(let side=0;side<4;side++){
  const rot=side*Math.PI/2,part=(w,h,d,u,y,v,m)=>{const [x,z]=face(rot,u,v);return b(w,h,d,x,y,z,m,rot)};
  for(let row=0;row<5;row++)for(let k=0;k<4;k++)part(.33,.21,.045,-.51+k*.34+.03*(row%2),.62+row*.29,.80,stone[(row+k+side)%4]);
  for(let row=0;row<4;row++)for(let k=0;k<3;k++)part(.31,.24,.045,-.33+k*.33,2.72+row*.28,.56,stone[(row+k)%4]);
  part(.20,.49,.03,0,3.58,.581,dark);part(.29,.06,.095,0,3.30,.59,trim);
  for(let k=0;k<4;k++)part(.19,.23,.21,-.45+k*.30,4.16,.56,trim);
  // Long royal heraldic standards, inset lancet and gold-edged crest.
  part(.48,.77,.035,0,2.13,.825,roof);part(.57,.042,.11,0,2.54,.835,gold);
  part(.035,.68,.041,-.219,2.13,.85,gold);part(.035,.68,.041,.219,2.13,.85,gold);
  part(.075,.30,.048,0,2.17,.85,gold);part(.21,.07,.050,0,2.18,.85,gold);
  part(.20,.52,.038,0,3.55,.578,dark);
  part(.29,.065,.091,0,3.27,.60,trim);
  part(.055,.48,.06,-.142,3.56,.60,trim);part(.055,.48,.06,.142,3.56,.60,trim);
 }
 // Tall hipped royal spire, supported by a highlighted parapet.
 const top=put(new T.ConeGeometry(.78*S,1.60*S,4),roof,0,4.94,0);top.rotation.y=Math.PI/4;
 const topRidge=put(new T.ConeGeometry(.11*S,.28*S,4),gold,0,5.77,0);topRidge.rotation.y=Math.PI/4;
 const roofBase=.78/Math.sqrt(2);
 for(const side of [-1,1]){
  b(roofBase*2,.035,.045,0,4.14,side*roofBase,gold);
  b(.045,.035,roofBase*2,side*roofBase,4.14,0,gold);
 }
 b(.055,.45,.055,0,5.96,0,gold);b(.50,.24,.034,.25,6.10,0,roof);b(.07,.16,.045,.23,6.10,0,gold);
 for(const sx of [-1,1])for(const sz of [-1,1]){
  const x=sx*1.055,z=sz*1.055,r=.365,h=2.86;
  cyl(.40,.42,.21,x,.31,z,trim);cyl(r,r,h,x,.39+h/2,z,stone[0]);
  for(let row=0;row<11;row++)for(let k=0;k<8;k++){
   const a=(k+(row%2)*.5)*Math.PI/4;b(.25,.22,.053,x+Math.sin(a)*r*.95,.55+row*.24,z+Math.cos(a)*r*.95,stone[(row+k)%4],a);
  }
  cyl(.42,.40,.15,x,3.28,z,trim);
  for(let k=0;k<8;k++){const a=k*Math.PI/4;b(.14,.22,.15,x+Math.sin(a)*.37,3.43,z+Math.cos(a)*.37,trim,a)}
  cyl(.25,.39,.43,x,3.70,z,roof);cyl(.11,.27,.37,x,4.07,z,roof2);cyl(0,.13,.35,x,4.42,z,roof);
  cyl(.389,.39,.033,x,3.50,z,gold);cyl(.245,.249,.027,x,3.91,z,gold);
  for(const a of [0,Math.PI/2,Math.PI,Math.PI*1.5]){
   const xx=x+Math.sin(a)*.37,zz=z+Math.cos(a)*.37;
   b(.10,.35,.042,xx,2.53,zz,dark,a);b(.17,.07,.077,xx,2.32,zz,trim,a);
  }

  b(.055,.40,.055,x,4.68,z,gold);b(.26,.14,.028,x-sx*.13,4.79,z,roof);b(.035,.10,.035,x-sx*.14,4.79,z,gold);
 }
 return g;
}
// An original woodland ruin set, separate from the Frontier and Citadel caves.
function labyrinthEntrance(T,g,S,index){
 const stone=[0x8c9182,0xaba99a,0x6f7f74,0x999b8a,0xb8b3a0].map(color=>new T.MeshStandardMaterial({color,roughness:1,flatShading:true})),moss=new T.MeshStandardMaterial({color:0x658b42,roughness:1}),dark=new T.MeshStandardMaterial({color:0x18241f,roughness:1}),gold=new T.MeshStandardMaterial({color:0xffc879,emissive:0xffa53d,emissiveIntensity:.9});
 const put=(geo,mat,x,y,z)=>{const m=new T.Mesh(geo,mat);m.position.set(x*S,y*S,z*S);m.castShadow=true;m.receiveShadow=true;g.add(m);return m};
 const b=(w,h,d,x,y,z,m)=>put(new T.BoxGeometry(w*S,h*S,d*S),m,x,y,z),pick=k=>stone[(k+index)%stone.length];
 // Old paving and an open, deep, stepped doorway. The geometry is hollow,
 // with no face crossing the route; a dark chamber lies behind the arch.
 for(let k=0;k<5;k++)for(let j=-1;j<=1;j++)b(.63,.05,.58,j*.65,.025,1.08+k*.61,pick(k+j+6));
 for(const side of [-1,1]){
  const x=side*1.43;
  b(1.10,.22,2.80,x,.11,2.72,stone[2]);
  for(let k=0;k<5;k++){
   const w=.85+(k<2?.16:0),dx=x+side*.06*Math.sin(k+index);
   b(w,.43,2.40,dx,.43+k*.45,2.82,pick(k));
   b(w+.18,.36,.38,dx,.40+k*.45,1.72,pick(k+2));
  }
  b(1.15,.17,2.45,x,2.52,2.82,pick(2));
  b(.57,.12,.71,x,2.66,1.89,moss);
  // Broken wings and toppled masonry blend the formal entrance into the hill.
  for(let k=0;k<3;k++){const w=.55+.12*Math.sin(k+side+index),h=.43+(2-k)*.29;
   b(w,h,1.08,side*(2.13+k*.52),h*.5,2.68+k*.34,pick(k+3));if(k!==1)b(w*.90,.075,.76,side*(2.13+k*.52),h+.04,2.68+k*.34,moss);}
  b(.31,.16,.31,side*1.98,.08,1.16,stone[2]);b(.15,.70,.15,side*1.98,.51,1.16,stone[2]);
  b(.24,.23,.24,side*1.98,.96,1.16,gold);b(.34,.09,.34,side*1.98,1.11,1.16,stone[1]);
 }
 // Ancient corbelled arch with a recessed keystone and a fractured roof.
 for(let k=0;k<3;k++)for(const side of [-1,1])b(.87,.34,2.46,side*(1.11-k*.28),2.53+k*.32,2.82,pick(k+1));
 b(1.40,.38,2.44,0,3.43,2.82,pick(4));b(2.80,.19,2.20,0,3.72,2.91,pick(1));
 b(1.78,.12,1.53,-.25,3.88,3.02,moss);b(.58,.32,.61,.69,3.89,3.27,pick(3));b(.49,.15,.48,.69,4.12,3.27,moss);
 b(.45,.53,.18,0,3.21,1.45,stone[1]);
 b(.17,.17,.035,0,3.21,1.34,gold).rotation.z=Math.PI/4;
 b(2.18,2.58,.18,0,1.29,4.05,dark);
 // Stone backing on the exterior, not an opening when viewed from behind.
 for(let r=0;r<6;r++)for(let k=0;k<5;k++)b(.71,.42,.46,-1.42+k*.71,.23+r*.43,4.24,pick(r+k));
 b(3.76,.19,.72,0,2.76,4.27,pick(1));
 b(2.88,.64,1.26,-.27,3.10,4.29,pick(2));
 b(2.80,.12,1.24,-.27,3.48,4.29,moss);
 for(const side of [-1,1]){b(.86,.13,1.55,side*1.45,2.71,3.58,moss);b(.60,.38,.62,side*1.31,2.91,3.78,pick(4));}
 
 // Rear walls are hidden from the front by the hollow arch, never a
 // floating backdrop, and the whole structure stays outside the grid.
 b(3.75,.18,2.55,0,.09,3,stone[2]);
 for(const side of [-1,1]){
  b(.56,.18,.66,side*2.34,.09,1.83,stone[2]);
  b(.45,1.42,.43,side*2.34,.89,1.83,stone[1]);
  b(.62,.15,.58,side*2.34,1.67,1.83,stone[2]);
  b(.36,.26,.34,side*2.34,1.87,1.83,moss);
  for(let j=0;j<4;j++){const m=b(.26+.055*Math.sin(j),.13,.42,side*(1.65+j*.29),2.69+j*.14,2.17+j*.23,moss);m.rotation.y=.10*j;}
 }
 for(let j=0;j<5;j++){const offset=(j-2)*.38;b(.31,.14,.43,offset,3.88+.07*Math.sin(j+index),2.02,moss);}

}
function labyrinthSanctuary(T,g,S){
 g.name='The Sanctuary · Emerald heart of the ancient temple';
 const a=new T.MeshStandardMaterial({color:0xc0baa6,roughness:1,flatShading:true}),b=new T.MeshStandardMaterial({color:0x72867c,roughness:1,flatShading:true}),moss=new T.MeshStandardMaterial({color:0x709e4e,roughness:1}),gold=new T.MeshStandardMaterial({color:0xe4bc76,metalness:.18,roughness:.55}),gem=new T.MeshStandardMaterial({color:0x9aefbd,emissive:0x2ddb8a,emissiveIntensity:1.65,roughness:.30,flatShading:true}),dark=new T.MeshStandardMaterial({color:0x435e58,roughness:1});
 const put=(geo,mat,x,y,z)=>{const m=new T.Mesh(geo,mat);m.position.set(x*S,y*S,z*S);m.castShadow=true;m.receiveShadow=true;g.add(m);return m};
 const box=(w,h,d,x,y,z,m)=>put(new T.BoxGeometry(w*S,h*S,d*S),m,x,y,z);
 // A taller silhouette, within the original reserved square; the four
 // cardinal gates stay readable and the low plaza is still walkable.
 box(2.94,.14,2.94,0,.07,0,b);box(2.72,.13,2.72,0,.205,0,a);
 for(let i=0;i<4;i++){
  const q=i*Math.PI/2,u=Math.sin(q),v=Math.cos(q);
  box(.96,.07,.48,u*1.26,.04,v*1.26,a).rotation.y=q;
  box(.78,.035,.13,u*1.23,.29,v*1.23,gold).rotation.y=q;
  box(.43,.27,.25,-v*1.10+u*1.34,.43,u*1.10+v*1.34,dark).rotation.y=q;
 }
 for(const x of [-1,1])for(const z of [-1,1]){
  box(.75,.20,.75,x,.36,z,b);box(.65,.16,.65,x,.54,z,a);
  const H=2.38+.23*x-.13*z;
  put(new T.CylinderGeometry(.22*S,.27*S,H*S,8),a,x,.62+H/2,z);
  for(let k=0;k<3;k++){put(new T.CylinderGeometry(.28*S,.28*S,.075*S,8),b,x,.76+H*(k+.16)/3,z);}
  box(.65,.17,.65,x,.69+H,z,a);box(.52,.13,.52,x,.84+H,z,b);
  if(x===z){box(.33,.25,.33,x,.98+H,z,moss)}
  else{const c=put(new T.OctahedronGeometry(.21*S,0),gem,x,1.12+H,z);c.scale.y=1.35}
  box(.11,.31,.052,x,1.30,z+.24,gold);
 }
 // Layered octagonal stone spire below the conspicuous emerald heart.
 put(new T.CylinderGeometry(.94*S,1.16*S,.30*S,8),b,0,.46,0);
 put(new T.CylinderGeometry(.83*S,.99*S,.55*S,8),a,0,.89,0);
 put(new T.CylinderGeometry(.70*S,.82*S,.20*S,8),gold,0,1.26,0);
 put(new T.CylinderGeometry(.52*S,.73*S,1.64*S,8),a,0,2.18,0);
 for(let i=0;i<4;i++){
  const q=i*Math.PI/2,u=Math.sin(q),v=Math.cos(q);
  box(.24,.68,.09,u*.586,2.05,v*.586,dark).rotation.y=q;
  box(.09,.41,.054,u*.652,2.05,v*.652,gold).rotation.y=q;
 }
 put(new T.CylinderGeometry(.85*S,.62*S,.24*S,8),b,0,3.12,0);
 put(new T.CylinderGeometry(.86*S,.79*S,.11*S,8),gold,0,3.30,0);
 const crystal=put(new T.OctahedronGeometry(.97*S,0),gem,0,4.55,0);crystal.scale.set(1,1.65,1);crystal.rotation.y=Math.PI/4;
 for(let i=0;i<3;i++){const ring=put(new T.TorusGeometry((.78+i*.085)*S,.046*S,5,32),i===1?gem:gold,0,3.52+i*.39,0);ring.rotation.x=Math.PI/2;}
 return crystal;
}
function labyrinthRuneTiles(T,scene,C,S,layout){
 const g=new T.Group();g.name='Twenty-four enchanted floor tiles';scene.add(g);
 const half=C*S/2,slate=new T.MeshStandardMaterial({color:0xffffff,roughness:1}),shapes={
  might:[[-.2,-.24,.20,.24],[-.21,.01,.03,.25],[-.20,-.24,-.08,-.21],[-.20,-.24,-.17,-.10]],
  sorcery:[[0,-.26,.20,.17],[.20,.17,-.20,.17],[-.20,.17,0,-.26],[-.24,0,.24,0]],
  haste:[[-.22,-.2,0,.0],[0,0,-.22,.2],[.02,-.2,.24,0],[.24,0,.02,.2]],
  reach:[[0,-.24,0,.24],[-.24,0,.24,0],[-.14,-.14,-.24,0],[-.24,0,-.14,.14],[.14,-.14,.24,0],[.24,0,.14,.14]],
  precision:[[0,-.25,.22,0],[.22,0,0,.25],[0,.25,-.22,0],[-.22,0,0,-.25],[-.07,0,.07,0]],
  fortune:[[-.16,-.21,.16,-.21],[.16,-.21,.24,0],[.24,0,.16,.21],[.16,.21,-.16,.21],[-.16,.21,-.24,0],[-.24,0,-.16,-.21],[0,-.14,0,.14]]
 };
 const materials=Object.fromEntries(Object.entries(labyrinthRuneTypes).map(([k,r])=>[k,new T.MeshBasicMaterial({color:r.color,toneMapped:false})]));
 const geo=new T.BoxGeometry(1,1,1),tiles=new T.InstancedMesh(geo,slate,layout.runes.size),dummy=new T.Object3D(),pieces={};
 let n=0;for(const [i,key] of layout.runes){
  const x=(i%C+.5)*S-half,z=(Math.floor(i/C)+.5)*S-half;
  dummy.position.set(x,.032*S,z);dummy.scale.set(.97*S,.064*S,.97*S);dummy.updateMatrix();tiles.setMatrixAt(n,dummy.matrix);tiles.setColorAt(n++,new T.Color(labyrinthRuneTypes[key].color).lerp(new T.Color(0x273b31),.64));
  const a=pieces[key]??=[];
  const line=(x0,z0,x1,z1,w=.045)=>a.push([x+(x0+x1)/2*S,z+(z0+z1)/2*S,Math.hypot(x1-x0,z1-z0)*S,w*S,-Math.atan2(z1-z0,x1-x0)]);
  for(const u of [-1,1])for(const v of [-1,1]){line(u*.43,v*.43,u*.12,v*.43,.095);line(u*.43,v*.43,u*.43,v*.12,.095);}
  for(const v of shapes[key])line(...v.map(x=>x*1.15),.095);
 }
 tiles.receiveShadow=true;g.add(tiles);
 for(const [key,data] of Object.entries(pieces)){const mesh=new T.InstancedMesh(geo,materials[key],data.length);
  data.forEach(([x,z,w,d,yaw],j)=>{dummy.position.set(x,.078*S,z);dummy.scale.set(w,.026*S,d);dummy.rotation.set(0,yaw,0);dummy.updateMatrix();mesh.setMatrixAt(j,dummy.matrix)});g.add(mesh);}
}
function buildTacticalTestScene(T,{parent,mapId,C,S,layout,active=()=>true,rune=()=>null}){
const scene=new T.Group();parent.add(scene);const lanes=layout.lanes,half=C*S/2,edge=half+Math.max(8*S,half*.24);
 const arcane=mapId==='convergence',cross=mapId==='crossroads',highland=mapId==='triad',royal=mapId==='citadel',lab=mapId==='labyrinth',divide=mapId==='divide',hillCaves=cross||highland||royal||divide,ruined=mapId==='labyrinth'||mapId==='siege';
 const mat=color=>new T.MeshStandardMaterial({color,roughness:1,flatShading:true});
 const rockMat=mat(arcane?0x63586f:0x858783),grassMat=mat(arcane?0x51495b:0x55783c),wallMat=mat(arcane?0x51445e:0x8e9183);
 let seed=173;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296},range=(a,b)=>a+(b-a)*rnd();
 const at=i=>[(i%C+.5)*S-half,(Math.floor(i/C)+.5)*S-half];
 function mesh(g,m,x,y,z){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;scene.add(o);return o}
 function box(w,h,d,m,x,y,z){return mesh(new T.BoxGeometry(w,h,d),m,x,y,z)}
const frontierStyled=true; // All tactical maps use biome-specific square rims.
let frontierDebris=null,frontierMist=null,frontierTick=()=>{};
if(frontierStyled){
 const keepTiles=layout.keeps?.map(k=>k.tile)||(layout.edgeKeep?[layout.keepTile]:[]),caveTiles=(layout.caves||lanes).map(l=>l.entry);
 const entries=[...caveTiles,...keepTiles,...(mapId==='siege'?[layout.objectiveTile]:[])];
 function polar(i,x,z){const [a,b]=at(i),dx=x-a,dz=z-b,len=Math.hypot(a,b)||1,nx=divide?0:a/len,nz=divide?Math.sign(b):b/len;return {dist:Math.hypot(dx,dz),out:dx*nx+dz*nz,lat:Math.abs(dx*nz-dz*nx)}}
 const clear=(x,z,p=0)=>entries.every(i=>{const v=polar(i,x,z);return lab?v.dist>8.7*S+p&&(v.out<0||v.lat>5.85*S+p||v.out>10.1*S+p):v.dist>S*(hillCaves?5.4:4.8)+p&&(v.out<0||v.lat>S*(highland&&keepTiles.includes(i)?11.45:highland?5.4:royal?4.50:hillCaves?3.6:3.10)+p||(hillCaves&&caveTiles.includes(i)&&v.out>(highland?12.3:royal?10.8:8.3)*S+p))});
 // Keep a full level apron under the large castles. Grassy cave hills can rise
 // BEHIND the actual portals while their entrances remain open at ground level.
 const terrainClear=lab?(x,z,p=0)=>caveTiles.every(i=>{const v=polar(i,x,z);return v.out<0||v.out>7.55*S+p||v.lat>5.85*S+p}):hillCaves?(x,z,p=0)=>keepTiles.every(i=>{const v=polar(i,x,z);return v.out<0||v.lat>(highland?11.65:divide?5.0:5.1)*S+p;})&&caveTiles.every(i=>{const v=polar(i,x,z);return v.out<0||v.out>(highland?3.0:royal?2.50:divide?1.75:2.0)*S+p||v.lat>(highland?5.25:royal?2.35:3.5)*S+p;}):clear;
 const world=global.AetherisBiomeKit.rim(T,{parent:scene,id:mapId,C,S,layout,clear,terrainClear,bandTiles:highland?16:cross?10:mapId==='citadel'?12:lab?12:divide?10:undefined});frontierTick=t=>world.tick(t);
 if(cross){
  // Worn stone approaches visually connect each entrance to the playable grid.
  for(const i of keepTiles){const [x,z]=at(i),len=Math.hypot(x,z),nx=x/len,nz=z/len;
   const g=new T.Group();g.rotation.y=Math.atan2(nx,nz);g.position.set(x,0,z);scene.add(g);
   for(let r=0;r<7;r++)for(let c=-1;c<=1;c++){const w=.61*S,stone=mat([0xaaa99b,0xb8b6a8,0x9ea394][(r+c+6)%3]);const o=new T.Mesh(new T.BoxGeometry(w,.055*S,.77*S),stone);o.position.set(c*w,.028*S,(r*.79+.74)*S);o.receiveShadow=true;g.add(o)}
  }
 }
 if(!arcane){const floor=mesh(new T.BoxGeometry(C*S,S*.15,C*S),new T.MeshStandardMaterial({color:global.AetherisBiomeKit.theme(mapId).ground[0],roughness:1}),0,-S*.075-1.8,0);floor.castShadow=false;floor.name='Continuous square battlefield foundation';}
}else{
 const p=[],co=[],rim=[],n=40;for(let side=0;side<4;side++)for(let i=0;i<n;i++){const t=-edge+2*edge*i/n,v=edge+S*(.7*Math.sin(i*1.9+side)+.4*Math.sin(i*.7));rim.push(side===0?[t,-v]:side===1?[v,t]:side===2?[-t,v]:[-v,-t])}
 function tri(a,b,c,color){p.push(...a,...b,...c);const q=new T.Color(color).multiplyScalar(range(.9,1.08));for(let j=0;j<3;j++)co.push(q.r,q.g,q.b)}
 for(let i=0;i<rim.length;i++){const j=(i+1)%rim.length,a=[rim[i][0],-3,rim[i][1]],b=[rim[j][0],-3,rim[j][1]],d=[a[0]*.96,-S*3,a[2]*.96],e=[b[0]*.96,-S*3,b[2]*.96];tri([0,-3,0],b,a,arcane?0x51495b:0x55783c);tri(a,d,b,arcane?0x393342:0x805334);tri(b,d,e,arcane?0x504559:0x936641);tri([0,-S*5,0],e,d,0x494039)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(co,3));g.computeVertexNormals();mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true}),0,0,0);
}
 // Give the actual cross-shaped landmass a layered rock foundation without filling its voids.
 if(arcane){
  const runs=[];for(let j=0;j<C;j++){let a=-1;for(let i=0;i<=C;i++){const on=i<C&&!layout.voidTiles?.has(j*C+i);if(on&&a<0)a=i;if(!on&&a>=0){runs.push([a,i,j]);a=-1}}}
  const m=new T.MeshStandardMaterial({roughness:1,flatShading:true}),base=new T.InstancedMesh(new T.BoxGeometry(1,1,1),m,runs.length*3),o=new T.Object3D(),palette=[0x66627c,0x4c4e69,0x373c56],layers=[[-1.85,-S*.58],[-S*.58,-S*1.45],[-S*1.45,-S*2.9]];
  let k=0;for(const [a,b,j] of runs)for(let n=0;n<3;n++){const [top,bottom]=layers[n];o.position.set((a+b)*S/2-half,(top+bottom)/2,(j+.5)*S-half);o.scale.set((b-a)*S,top-bottom,S);o.updateMatrix();base.setMatrixAt(k,o.matrix);base.setColorAt(k++,new T.Color(palette[n]).multiplyScalar(.94+.10*(.5+.5*Math.sin(j*1.7+a))));}
  base.instanceMatrix.needsUpdate=true;base.receiveShadow=true;base.castShadow=false;base.name='Cross-shaped layered arcane foundation';scene.add(base);
 }
 const valid=Array.from({length:C*C},(_,i)=>i).filter(i=>!layout.voidTiles?.has(i));const tiles=new T.InstancedMesh(new T.BoxGeometry(S-.2,2,S-.2),new T.MeshStandardMaterial({roughness:1}),valid.length),dummy=new T.Object3D();valid.forEach((i,k)=>{const [x,z]=at(i);dummy.position.set(x,(layout.heights?.get(i)||0)-1,z);dummy.updateMatrix();tiles.setMatrixAt(k,dummy.matrix);tiles.setColorAt(k,global.AetherisBiomeKit.tileColor(T,mapId,x,z,S,C))});tiles.receiveShadow=true;scene.add(tiles);
 if(!lab&&!divide)for(const i of layout.ruins||[]){const [x,z]=at(i);box(S*.94,range(S*.35,S*.9),S*.8,wallMat,x,S*.2,z)}
 global.AetherisBiomeKit.ruinDressing(T,{parent:scene,id:mapId,C,S,layout,height:i=>layout.heights?.get(i)||0});
 for(const i of layout.cliffs||[]){const [x,z]=at(i);box(S*.98,24,S*.98,wallMat,x,12,z)}
 for(const i of layout.stairs||[]){const [x,z]=at(i),h=layout.heights.get(i)||0;for(let j=0;j<4;j++)box(S*.96,Math.max(2,h+j*2),S/4,wallMat,x,Math.max(2,h+j*2)/2,z+(j-1.5)*S/4)}
function trialStructure(parent,kind){global.AetherisWorld.buildStructure(T,parent,kind,{unit:S,abyss:false,desert:false})}
 function gate(i,rotation,keep=false){const [x,z]=at(i),o=new T.Group();if(lab&&!keep){o.name='Labyrinth · Ruined corner entrance';o.position.set(x,0,z);o.rotation.y=rotation;o.userData.endpoint=i;scene.add(o);labyrinthEntrance(T,o,S*1.65,lanes.findIndex(l=>l.entry===i));return}const s=mapId==='citadel'?1.75:mapId==='triad'?(keep?1.65:1.45):1;const off=highland?(keep?5.15:1.40)*S:divide?(keep?3.15:1.40)*S:cross?(keep?3.05:1.40)*S:(keep?74:60)*s;o.position.set(x+Math.sin(rotation)*off,0,z+Math.cos(rotation)*off);o.rotation.y=rotation;o.scale.setScalar(highland?(keep?3.35:1.72):divide?(keep?2.0:1):cross?(keep?2.12:1.72):(keep?1.30:1.24)*s);o.name=keep?'Castle objective':hillCaves?'Square hillside cave entrance':'Cave entrance';o.userData.endpoint=i;scene.add(o);
  if(hillCaves&&!keep){
   // A real hollow tunnel remains in the block hill. Weathered, angular
   // Frontier-like stonework wraps its mouth, blending naturally into the sod.
   o.name='Weathered hillside cave entrance';o.scale.setScalar(highland?1.5:royal?1.25:1);o.position.set(x,0,z);
   const R=(a,b,k)=>a+(b-a)*(.5+.5*Math.sin(k*7.23+i*.091));
   const variant=Math.round((rotation+Math.PI*2)/(Math.PI/2))%4;
   const stone=royal?[[0xaaa18e,0xb9b39d,0x83867b,0xa6a48e,0x737f70],[0x879690,0xb4b6a6,0x697e79,0x9ba99d,0x6b7873],[0x9f927c,0xc0b49d,0x857c6e,0xa69e88,0x747863],[0x9b9c8a,0xb6b7a4,0x7a8278,0x9fa794,0x687968]][variant]:[0x8d8c7e,0xa5a193,0x787d73,0x95988a,0x6e776c];
   const mats=stone.map(color=>new T.MeshStandardMaterial({color,roughness:1,flatShading:true}));
   const moss=[0x637948,0x7e9250,0x536b42].map(color=>new T.MeshStandardMaterial({color,roughness:1,flatShading:true}));
   const b=(w,h,d,x,y,z,material)=>{const m=new T.Mesh(new T.BoxGeometry(w*S,h*S,d*S),material);m.position.set(x*S,y*S,z*S);m.castShadow=true;m.receiveShadow=true;o.add(m);return m;};
   const outline=(points)=>{const p=new T.Shape();points.forEach(([x,y],j)=>j?p.lineTo(x*S,y*S):p.moveTo(x*S,y*S));p.closePath();return p};
   const extrude=(shape,depth,z,material,bevel=.04)=>{const g=new T.ExtrudeGeometry(shape,{depth:depth*S,bevelEnabled:bevel>0,bevelThickness:bevel*S,bevelSize:bevel*S,bevelSegments:1,steps:1});const m=new T.Mesh(g,material);m.position.z=z*S;m.castShadow=true;m.receiveShadow=true;o.add(m);return m;};
   const radius=1.22,cy=1.16;
   const archPoint=(angle,r)=>[Math.cos(angle)*r,cy+Math.sin(angle)*r];
   const inner=Array.from({length:9},(_,j)=>archPoint(Math.PI*j/8,radius));
   const hole=[[radius,.025],...inner,[-radius,.025]];
   const face=outline([[-2.48,0],[-2.50,.48],[-2.27,1.18],[-2.13,2.04],[-1.83,2.64],[-1.33,3.01],[-.72,3.15],[-.18,3.29],[.48,3.19],[1.23,3.10],[1.70,2.84],[2.12,2.31],[2.32,1.50],[2.47,.82],[2.68,.11],[2.27,0]]);
   const h=new T.Path();hole.forEach(([x,y],j)=>j?h.lineTo(x*S,y*S):h.moveTo(x*S,y*S));h.closePath();face.holes.push(h);
   extrude(face,.46,1.72,mats[4],.025);
   // Irregular individually bevelled voussoirs, with deeper side jambs.
   for(let k=0;k<8;k++){
    const a=k*Math.PI/8+.018,beta=(k+1)*Math.PI/8-.018,outer=R(1.67,1.92,k);
    const mid=(a+beta)/2,pts=[archPoint(a,radius+.065),archPoint(beta,radius+.065),archPoint(beta,outer-.07),archPoint(mid,outer+.12),archPoint(a,outer)];
    extrude(outline(pts),R(.28,.48,k+20),R(1.45,1.59,k+8),mats[(k+1)%mats.length],.045);
   }
   for(const side of [-1,1]){
    for(let k=0;k<3;k++){
     const y=.18+k*.43,innerX=side*(radius+.07),outerX=side*R(1.87,2.12,k+side*3);
     extrude(outline([[innerX,y-.16],[outerX,y-.19],[outerX+side*.12,y+.06],[outerX-side*.05,y+.28],[innerX,y+.26]]),R(.32,.52,k+side*10),R(1.42,1.57,k+side*9),mats[(k+(side>0?2:0))%mats.length],.05);
    }
    // Large irregular flank stones break up the exposed square cliff face.
    for(let k=0;k<3;k++){
     const px=side*R(2.12,2.87,k+side*37),y=[.41,1.10,2.02][k],w=R(.31,.49,k+side*21);
     const m=new T.Mesh(new T.IcosahedronGeometry(1,0),mats[(k+3)%mats.length]);m.scale.set(w*S,R(.35,.59,k+25)*S,R(.23,.34,k+29)*S);m.rotation.set(.06,R(-.6,.6,k),R(-.25,.25,k+4));m.position.set(px*S,y*S,R(1.59,1.82,k+37)*S);m.castShadow=true;m.receiveShadow=true;o.add(m);
    }
    // Weathered slates and scattered rubble skirt the broad hillside face.
    for(let k=0;k<4;k++){
     const px=side*R(1.95,2.47,k+7*side),y=R(.18,2.02,k+side*4),w=R(.24,.52,k+side*8);
     const m=new T.Mesh(new T.IcosahedronGeometry(1,0),mats[(k+2)%mats.length]);m.scale.set(w*S,R(.18,.36,k+13)*S,R(.19,.31,k+19)*S);m.rotation.set(0,R(-.6,.6,k),R(-.25,.25,k+1));m.position.set(px*S,y*S,R(1.46,1.62,k+12)*S);m.castShadow=true;m.receiveShadow=true;o.add(m);
    }
    // Moss runs over the crown edges and flanks, never across the tunnel.
    for(let k=0;k<7;k++){
     const px=side*R(1.49,2.18,k+side*11),py=R(1.57,2.62,k+side*28);
     const m=b(R(.15,.27,k),R(.08,.20,k+3),.10,px,py,1.40,moss[k%3]);m.rotation.z=R(-.22,.22,k+14);
    }
    const dark=new T.MeshStandardMaterial({color:0x594b38,roughness:1}),light=new T.MeshStandardMaterial({color:0xffbe54,emissive:0xf5a43b,emissiveIntensity:.95,roughness:.4});
    b(.45,.23,.48,side*2.13,.115,1.07,mats[2]);
    b(.17,.68,.17,side*2.13,.56,1.07,dark);
    b(.31,.24,.31,side*2.13,1.02,1.07,light);
    b(.36,.10,.36,side*2.13,1.19,1.07,dark);
    if(royal){
     // Broken limestone ribs or mossy stones distinguish the four mouths.
     // All are located along the flanks, never across the passage or grid.
     const count=1+(variant+ (side<0?1:0))%3;
     for(let j=0;j<count;j++){
      const h=.20+j*.34,x=side*(2.55+(variant%2)*.08);
      const chip=b(.48-j*.055,.31,.36,x,h,1.46+j*.08,mats[(variant+j+1)%5]);chip.rotation.y=R(-.16,.16,j+11);chip.rotation.z=side*.07*j;
     }
     if(variant===1||variant===3){
      for(let j=0;j<3;j++)b(.14,.20,.09,side*(1.82+j*.17),2.6-j*.21,1.57,moss[j]);
     }
    }
   }
  }else{
   trialStructure(o,keep?'keep':'cave');
   if(highland&&keep){
    // Keep is still the single original objective. The wings, towers and
    // courtyard are exterior-only scenery anchored to its selected side.
    const g=new T.Group();g.name='Highland fortress curtain walls';g.position.set(x,0,z);g.rotation.y=rotation;g.scale.set(1.24,1.32,1.24);scene.add(g);
    const stone=[0x9aa69f,0xbbc1b6,0x89978f,0xaeb6ab].map(mat),slate=mat(0x475d6f),blue=mat(0x375b85),trim=mat(0xd1d1bd),dark=mat(0x4b5451);
    const put=(geom,m,dx,y,dz)=>{const n=new T.Mesh(geom,m);n.position.set(dx*S,y*S,dz*S);n.castShadow=n.receiveShadow=true;g.add(n);return n};
    const block=(w,h,d,dx,y,dz,m)=>put(new T.BoxGeometry(w*S,h*S,d*S),m,dx,y,dz);
    for(const side of [-1,1]){
     block(4.40,.24,2.4,side*6.20,.12,4.15,stone[2]);
     block(4.40,1.58,.74,side*6.20,.89,3.42,stone[0]);
     block(4.46,.18,.91,side*6.20,1.69,3.42,trim);
     for(let k=0;k<7;k++)block(.37,.42,.67,side*(4.28+k*.62),1.95,3.42,stone[1]);
     for(let row=0;row<4;row++)for(let k=0;k<9;k++)block(.45,.32,.075,side*(4.15+k*.47+(row%2)*.08),.36+row*.33,3.018,stone[(row+k)%4]);
     const dx=side*8.25,dz=3.42;
     put(new T.CylinderGeometry(.87*S,.99*S,2.65*S,8),stone[2],dx,1.325,dz);
     put(new T.CylinderGeometry(.98*S,.88*S,.20*S,8),trim,dx,2.72,dz);
     for(let k=0;k<8;k++){const a=k*Math.PI/4,n=block(.34,.41,.36,dx+Math.cos(a)*.84,2.94,dz+Math.sin(a)*.84,stone[1]);n.rotation.y=-a}
     put(new T.ConeGeometry(.86*S,1.27*S,8),blue,dx,3.43,dz);
     block(.20,.58,.08,dx,1.75,dz-.89,dark);
     block(.16,.49,.12,dx+.1,3.96,dz,slate);
    }
    // Return the curtain walls around the rear of the keep to form
    // a complete fortified compound, not disconnected decorative wings.
    for(const side of [-1,1]){
     block(.74,1.30,7.28,side*8.25,.72,7.27,stone[0]);
     block(.92,.16,7.35,side*8.25,1.44,7.27,trim);
     for(let k=0;k<10;k++)block(.67,.33,.40,side*8.25,1.68,3.94+k*.69,stone[1]);
     const dx=side*6.0,dz=8.02;
     block(2.06,.16,1.98,dx,.08,dz,stone[2]);block(1.86,1.43,1.74,dx,.86,dz,stone[0]);
     for(let k=0;k<3;k++)block(.58,.27,.06,dx-.59+.59*k,.54,dz-.89,stone[(k+1)%4]);
     const roof=put(new T.ConeGeometry(1.53*S,.77*S,4),blue,dx,1.94,dz);roof.rotation.y=Math.PI/4;
     block(.40,.63,.07,dx,.47,dz-.93,dark);
     // A small supply stack in the tucked-away side courtyard.
     for(let k=0;k<3;k++)block(.34,.38,.42,dx+side*(.16+k*.36),.23,dz-1.36,mat(k%2?0x94734c:0x765a3a));
    }
    block(16.50,1.30,.74,0,.72,10.94,stone[0]);
    block(16.62,.16,.92,0,1.44,10.94,trim);
    for(let k=0;k<23;k++)block(.40,.33,.68,-7.94+k*.72,1.68,10.94,stone[1]);
    for(let k=0;k<20;k++)for(let row=0;row<3;row++)block(.73,.34,.075,-7.72+k*.80+.05*(row%2),.33+row*.34,11.345,stone[(k+row)%4]);
    // Tall rear watchtowers anchor the skyline above the perimeter walls.
    for(const side of [-1,1]){
     const dx=side*8.25,dz=10.94;
     put(new T.CylinderGeometry(.83*S,.96*S,3.30*S,8),stone[2],dx,1.65,dz);
     put(new T.CylinderGeometry(.96*S,.86*S,.22*S,8),trim,dx,3.39,dz);
     for(let k=0;k<8;k++){const a=k*Math.PI/4,m=block(.34,.41,.36,dx+Math.cos(a)*.82,3.64,dz+Math.sin(a)*.82,stone[1]);m.rotation.y=-a}
     put(new T.ConeGeometry(.86*S,1.48*S,8),blue,dx,4.19,dz);
     block(.22,.72,.08,dx,2.4,dz-.85,dark);
    }
    // Level stone courtyard with a readable path to the original keep gate.
    for(let row=0;row<5;row++)for(let j=-3;j<=3;j++)block(.68,.055,.56,j*.70,.028,.83+row*.58,stone[(row+j+8)%4]);
   }
  }}
const portals=[];
for(const l of layout.caves||lanes){if(arcane){const [x,z]=at(l.entry),g=new T.Group();g.position.set(x,S,z);g.rotation.y=l.rotation;scene.add(g);const ring=new T.Mesh(new T.TorusGeometry(S*.83,S*.14,8,32),new T.MeshStandardMaterial({color:0x9a75cc,emissive:0x9a55ff,emissiveIntensity:1}));g.add(ring);const disk=new T.Mesh(new T.CircleGeometry(S*.75,32),new T.MeshBasicMaterial({color:0x7648c8,side:T.DoubleSide,transparent:true,opacity:.8}));g.add(disk);portals.push({ring,disk,index:lanes.indexOf(l)})}else gate(l.entry,l.rotation)}
 if(layout.keeps?.length)for(const k of layout.keeps)gate(k.tile,k.rotation,true);else if(layout.edgeKeep)gate(layout.keepTile,layout.keepRotation,true);else if(arcane){mesh(new T.OctahedronGeometry(S*1.6),new T.MeshStandardMaterial({color:0xbda2ff,emissive:0x7950c8,emissiveIntensity:.8}),0,S*2+(layout.heights?.get(Math.floor(C/2)*C+Math.floor(C/2))||0),0)}else{const i=layout.objectiveTile??Math.floor(C/2)*C+Math.floor(C/2),[x,z]=at(i),o=new T.Group();o.position.set(x,0,z);scene.add(o);if(mapId==='citadel')royalCitadel(T,o,S);else if(lab)labyrinthSanctuary(T,o,S);else trialStructure(o,'keep')}
 if(!frontierStyled)for(let i=0;i<220;i++){const x=range(-edge+S,edge-S),z=range(-edge+S,edge-S);if(Math.max(Math.abs(x),Math.abs(z))<half+S*3||lanes.some(l=>{const [a,b]=at(l.entry);return Math.hypot(x-a,z-b)<S*5}))continue;const r=range(S*.35,S);if(arcane){const o=mesh(new T.OctahedronGeometry(r),rockMat,x,r*.5,z);o.scale.y=1.8}else{mesh(new T.CylinderGeometry(r*.12,r*.18,r,6),mat(0x765033),x,r*.5,z);for(let k=0;k<3;k++)mesh(new T.ConeGeometry(r*(.85-k*.18),r*1.3,6),mat([0x214b35,0x315d37,0x4b7440][k]),x,r*(1+k*.55),z)}}
if(lab&&layout.runes)labyrinthRuneTiles(T,scene,C,S,layout);
return {group:scene,grid:tiles,debris:frontierDebris,mist:frontierMist,tick(t){frontierTick(t);for(const p of portals){const on=active(p.index);p.ring.material.emissiveIntensity=on?1:.08;p.disk.material.opacity=on?.8:.15}}};
}
function buildBastionTestScene(T,{parent,C,S,layout}){
 // All positions below use tile units. The playable geometry is precisely the
 // original 101×101 layout; the city, camps and mesas are beyond its edges.
 const scene=new T.Group();parent.add(scene);const art=new T.Group();art.scale.setScalar(S);scene.add(art);
 const half=C/2,extent=half+25,riverEnd=extent,lanes=layout.lanes;
 let seed=71931;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296},range=(a,b)=>a+(b-a)*rand(),pick=a=>a[Math.floor(rand()*a.length)];
 const palette={sand:[0xd89d60,0xc99559,0xb67643,0xe1b780],cliff:[0x854634,0xb56843,0xcd8b52,0x9d543c,0xca8050,0xe3ad73],stone:[0xc3a279,0xd9bd91,0xf0d5ac,0xa58160],trim:0xf3dcba,blue:0x225b83,blue2:0x347a9c,dark:0x554032,wood:0x815739,green:[0x466d49,0x658850,0x8b9b59],red:0xa85443};
 const sandTile=new T.PlaneGeometry(1,1);sandTile.rotateX(-Math.PI/2);const cube=new T.BoxGeometry(1,1,1),rockGeo=new T.IcosahedronGeometry(1,0),column=new T.CylinderGeometry(.83,1,1,8),cone=new T.ConeGeometry(1,1,8),dome=new T.SphereGeometry(1,12,7,0,Math.PI*2,0,Math.PI/2),dummy=new T.Object3D();
 const buckets=new Map();
 function add(group,geo,col,x,y,z,w,h,d,ry=0,rz=0,rx=0,shadow=true){
  const key=group.uuid+'|'+geo.uuid+'|'+Number(shadow),b=buckets.get(key)||{group,geo,shadow,rows:[]};buckets.set(key,b);
  dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz);dummy.scale.set(w,h,d);dummy.updateMatrix();b.rows.push({matrix:dummy.matrix.clone(),color:new T.Color(col)});
 }
 function group(name,x=0,y=0,z=0,ry=0){const g=new T.Group();g.name=name;g.position.set(x,y,z);g.rotation.y=ry;art.add(g);return g}
 const land=group('Twin Bastions · Layered canyon banks'),city=group('Twin Bastions · One fortified sandstone city',0,.13,.10),rim=group('Twin Bastions · Sandstone mesas'),flora=group('Twin Bastions · Desert flora'),water=group('Twin Bastions · Turquoise canyon river'),props=group('Twin Bastions · Blocked outcrops');
 const box=(g,col,x,y,z,w,h,d,ry=0,rz=0)=>add(g,cube,col,x,y+h/2,z,w,h,d,ry,rz);
 const rock=(g,col,x,y,z,w,h,d,ry=0)=>add(g,rockGeo,col,x,y+h*.33,z,w,h,d,ry);
 const cyl=(g,col,x,y,z,r,h,rt=1)=>add(g,column,col,x,y+h/2,z,r*rt,h,r*rt);
 const center=i=>[(i%C+.5)-half,(Math.floor(i/C)+.5)-half];
 const rowWidth=z=>{const y=Math.max(0,Math.min(C-1,Math.floor(z+half)));return 5+Math.round(1.1*Math.sin(y*.23)+.55*Math.cos(y*.41))+.5};
 const riverX=z=>.67*Math.sin(z*.13)+.30*Math.sin(z*.33),riverW=z=>Math.min(rowWidth(z)-Math.abs(riverX(z))-.40,3.38+.48*Math.cos(z*.20)+.22*Math.sin(z*.49));
 const height=-6.0;
 // A broad river sits low inside the original canyon. The walls have
 // weathered, irregular strata rather than identical thin brown stripes.
 for(let row=-25;row<C+25;row++){
  const z=row+.5-half,w=rowWidth(z),outer=extent,rx=riverX(z),rw=riverW(z);
  for(const side of [-1,1]){
   const bank=(outer-w)/2,cx=side*(w+bank);
   box(land,0xcd985d,cx,-.60,z,2*bank,.60,1.0);
   box(land,0xae714a,cx,-2.4,z,2*bank,1.8,1.001);
   box(land,0x865441,cx,height-1,z,2*bank,4.6,1.001);
   const base=rw+side*rx+.14;
   const ledges=[[-6.0,-4.5,.03],[-4.5,-3.7,.24],[-3.7,-2.3,.46],[-2.3,-1.20,.65],[-1.20,-.42,.82],[-.42,0,.98]];
   const wobble=.27*Math.sin(z*.37+side*2)+.15*Math.cos(z*.85+side);
   for(let j=0;j<ledges.length;j++){
    const [y0,y1,k]=ledges[j],f=Math.max(0,Math.min(1,k+wobble*.3*Math.sin(Math.PI*k))),inner=Math.min(w,base+(w-base)*f),d=w-inner;
    if(d>.004)box(land,new T.Color(palette.cliff[(j+side+7)%palette.cliff.length]).multiplyScalar(.88+.17*rand()),side*(inner+d/2),y0,z,d,y1-y0,1.001);
   }
   // Big angular buttresses, safely contained within the blocked strip.
   if(row%3===0&&w-base>1.1){
    const x=side*(w-.55),h=range(.45,1.25);
    rock(land,pick(palette.cliff),x,-1.25,z,.38,h,range(.55,1.10),rand()*6.28);
   }
  }
  box(land,0x946347,0,height-1,z,2*w,1.0,1.001);
  box(water,0x68c7be,rx,height+.48,z,rw*2,.065,1.001);
  box(water,0x279da7,rx,height+.553,z,rw*1.68,.053,1.001);
  box(water,0x227f99,rx,height+.62,z,rw*.86,.044,1.001);
 }
 // Exact tile-coloured flat playable board. No raised terrain on buildable cells.
 const tiles=new T.InstancedMesh(sandTile,new T.MeshStandardMaterial({roughness:1}),C*C-layout.canyon.size);let ti=0;
 for(let i=0;i<C*C;i++){if(layout.canyon.has(i))continue;const [x,z]=center(i);dummy.position.set(x,.007,z);dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1);dummy.updateMatrix();tiles.setMatrixAt(ti,dummy.matrix);tiles.setColorAt(ti++,global.AetherisBiomeKit.tileColor(T,'bastions',x,z,1,C));}tiles.receiveShadow=true;tiles.name='Twin Bastions · Exact playable banks';art.add(tiles);
 // Low, terraced cliff-top outcrops occupy only the original blocked tiles.
 for(const i of layout.outcrops){const [x,z]=center(i);const h=range(1.15,2.75);box(props,palette.cliff[1],x,.02,z,.91,.53,.91);rock(props,pick(palette.sand),x,.47,z,range(.37,.48),h,.45,rand()*6.28);}
 function palm(g,x,y,z,s=1){
  const h=3.35*s;for(let j=0;j<5;j++)add(g,column,j%2?0x9b754b:0x79553d,x+.08*s*j,y+(j+.5)*h/5,z,.14*s,h/5+.04*s,.14*s,0,-.06);
  const tx=x+.35*s,ty=y+h;
  for(let k=0;k<7;k++){const a=k*6.283/7;for(let j=0;j<2;j++){const r=(.55+j*.62)*s;add(g,rockGeo,pick(palette.green),tx+Math.sin(a)*r,ty+(.05-j*.18)*s,z+Math.cos(a)*r,.34*s,.15*s,.80*s,a,0,j*.18)}}
 }
 function cactus(g,x,y,z,s=1){cyl(g,0x738d56,x,y,z,.16*s,1.25*s);for(const a of [-1,1]){box(g,0x69814d,x+a*.21*s,y+.43*s,z,.48*s,.18*s,.18*s);cyl(g,0x80965a,x+a*.40*s,y+.49*s,z,.115*s,.46*s)}}
 function bush(g,x,y,z,s=1){for(let k=0;k<3;k++)rock(g,pick(palette.green),x+range(-.3,.3)*s,y,z+range(-.3,.3)*s,.28*s,.26*s,.32*s,range(0,6));}
 const endpoints=lanes.map(l=>center(l.entry));
 const clear=(x,z,r=0)=>endpoints.every(([a,b])=>Math.hypot(x-a,z-b)>8+r)&&Math.abs(x)>rowWidth(z)+2+r;
 // Larger camp compounds have reserved scenic clearings outside the map.
 function campClear(x,z,r=0){
  return lanes.every(l=>{const [a,b]=center(l.entry),d=l.direction,dx=d==='W'?-1:d==='E'?1:0,dz=d==='N'?-1:0;return Math.hypot(x-a-dx*7.6,z-b-dz*7.6)>9.6+r;});
 }
 function oasisClear(x,z,r=0){return [-1,1].every(s=>Math.hypot(x-s*14,z+half+12.5)>7.9+r)&&Math.hypot(x-(rowWidth(-half-10)+2.1),z+half+10)>4.5+r;}
 // Connected mesa ridges and eroded buttes wrap the battlefield.
 // Heightfield never extends onto buildable tiles; all silhouettes remain blocky.
 const mesaSites=[];
 for(const side of [-1,1]){
  for(const [z,w,d,h] of [[-46,17,21,11.5],[-23,16,21,9.6],[2,19,21,15.5],[24,17,23,12.4],[46,20,19,16.5]]){
   const x=side*(half+14.7);mesaSites.push({x,z,w,d,h});mesaSites.push({x:x+side*3,z:z+6,w:w*.60,d:d*.64,h:h*.76});
  }
  for(const [x,w,d,h] of [[10,9,16,10],[30,13,17,15],[49,19,22,16.0]])mesaSites.push({x:x*side,z:-half-15,w,d,h});
 }
 function ridgeHeight(x,z){
  if(Math.max(Math.abs(x),Math.abs(z))<half+1.5||z>half+2||!clear(x,z,.65)||!campClear(x,z,1.0)||!oasisClear(x,z,.85))return 0;
  let h=0;
  for(const p of mesaSites){const dx=(x-p.x)/(p.w*.63),dz=(z-p.z)/(p.d*.66),r=Math.pow(Math.abs(dx)**3+Math.abs(dz)**3,1/3);
   const edge=1+.12*Math.sin(x*.50+z*.37)+.09*Math.cos(z*.68-x*.22);
   if(r<edge){const shape=Math.min(1,Math.max(0,(1-r/edge)*2.25));h=Math.max(h,p.h*(.24+.76*shape));}
  }
  // more uneven flat caps with terraces and fault lines.
  h*=.84+.16*Math.sin(x*.29+z*.19)**2;
  // Taper the last cliffs down to the southern oasis banks so the pools
  // read clearly from the default north-facing camera, rather than behind rock.
  if(z>half-11)h*=1-.68*Math.min(1,(z-(half-11))/13);
  return Math.floor(h/1.7)*1.7;
 }
 // Only exposed column faces are rendered, with vertex-painted strata.
 const step=1.65,N=Math.floor(2*extent/step)-1,offset=-extent+step*.5,heights=new Map();
 const hp=(ix,iz)=>heights.get(iz*N+ix)||0;
 for(let iz=0;iz<N;iz++)for(let ix=0;ix<N;ix++){const x=offset+ix*step,z=offset+iz*step,h=ridgeHeight(x,z);if(h)heights.set(iz*N+ix,h);}
 const positions=[],colors=[];
 function quad(a,b,c,d,col){for(const v of [a,b,c,a,c,d]){positions.push(...v);colors.push(col.r,col.g,col.b);}}
 for(const [i,h] of heights){
  const ix=i%N,iz=Math.floor(i/N),x=offset+ix*step,z=offset+iz*step,l=x-step/2,r=x+step/2,n=z-step/2,f=z+step/2;
  quad([l,h,n],[l,h,f],[r,h,f],[r,h,n],new T.Color(0xc98955).multiplyScalar(range(.89,1.05)));
  for(const [dx,dz,A,B] of [[-1,0,[l,n],[l,f]],[1,0,[r,f],[r,n]],[0,-1,[r,n],[l,n]],[0,1,[l,f],[r,f]]]){
   const other=ix+dx<0||ix+dx>=N||iz+dz<0||iz+dz>=N?0:hp(ix+dx,iz+dz);
   for(let y=other;y<h-.001;y+=1.7){const k=Math.round(y/1.7),top=Math.min(h,y+1.7);
    const tone=new T.Color(palette.cliff[k%palette.cliff.length]).lerp(new T.Color(0xbf8053),.10).multiplyScalar(.91+.14*Math.sin(x*.31+z*.82+k*.9)**2);
    quad([A[0],y,A[1]],[B[0],y,B[1]],[B[0],top,B[1]],[A[0],top,A[1]],tone);
   }
  }
  if(rand()<.12)rock(rim,pick(palette.stone),x,h,z,range(.32,.63),range(.34,.72),range(.36,.68),rand()*6.28);
 }
 const ridgeGeo=new T.BufferGeometry();ridgeGeo.setAttribute('position',new T.Float32BufferAttribute(positions,3));ridgeGeo.setAttribute('color',new T.Float32BufferAttribute(colors,3));ridgeGeo.computeVertexNormals();
 const ridgeMesh=new T.Mesh(ridgeGeo,new T.MeshStandardMaterial({vertexColors:true,roughness:.98,side:T.DoubleSide,flatShading:true}));ridgeMesh.castShadow=ridgeMesh.receiveShadow=true;rim.add(ridgeMesh);
 // Mottled outer sand tiles blend into the flat playable board, with no stripes.
 for(let z=-extent+.5;z<extent;z+=1)for(let x=-extent+.5;x<extent;x+=1){
   if(Math.max(Math.abs(x),Math.abs(z))<half+.01||Math.abs(x)<rowWidth(z)+.10)continue;
   const c=global.AetherisBiomeKit.tileColor(T,'bastions',x,z,1,C);add(rim,sandTile,c,x,.028,z,.996,1,.996,0,0,0,false);
 }
 // Warm rocky scree, palms, cacti and foliage in the terraced peripheral band.
 for(let j=0;j<1800;j++){
  const x=range(-extent+1,extent-1),z=range(-extent+1,half+7);
  if(Math.max(Math.abs(x),Math.abs(z))<half+1.6||!clear(x,z,1.5)||ridgeHeight(x,z)>0||!campClear(x,z,.9)||!oasisClear(x,z,.7)||z>half-1)continue;
  // Keep the sides of prominent mesa formations and all camps readable.
  if(Math.abs(x)>half+9&&Math.abs(z)<half+5&&rand()<.40)continue;
  if(rand()<.23)palm(flora,x,0,z,range(.85,1.5));else if(rand()<.36)cactus(flora,x,0,z,range(.85,1.5));else if(rand()<.3)bush(flora,x,0,z);else rock(flora,pick(palette.sand),x,0,z,range(.45,1.8),range(.45,1.65),range(.45,1.55),rand()*6.28);
 }
 // Two natural oasis groves, outside the four enemy paths.
 for(const side of [-1,1]){
  const x=side*14,z=-half-12.5,w=5.5,d=4.2;
  for(let dz=-5;dz<=5;dz++)for(let dx=-6;dx<=6;dx++){
   const r=Math.hypot(dx/w,dz/d),edge=1+.13*Math.sin(dx*.8+dz*.6);
   if(r>edge+.24)continue;
   box(rim,r>edge?0x9a9c61:r>.76?0x63b9ad:0x3196a4,x+dx,.035,z+dz,1.002,r>edge?.07:.105,1.002);
  }
  for(let j=0;j<15;j++){const a=j*6.283/15,xx=x+Math.sin(a)*(w+1.1),zz=z+Math.cos(a)*(d+1.2);rock(flora,pick(palette.stone),xx,.05,zz,.65,.52,.63);if(j%2===0)palm(flora,xx,.1,zz,range(1.0,1.55));else bush(flora,xx,.05,zz,1.25);}
 }
 // Large southern corner oases, flanking the city. These occupy the formerly
 // empty exterior corners, completely beyond the playable 101x101 grid.
 const cornerOases=[];
 for(const side of [-1,1]){
  const cx=side*(half+10),cz=half+12.3,grove=group('Twin Bastions · '+(side<0?'Western':'Eastern')+' royal oasis',cx,0,cz);
  const w=9.35,d=6.9,step=.76;
  const contour=(x,z)=>{
   const nx=x/(w*(side<0?1:.91)),nz=z/(d*(side<0?.94:1.05));
   const r=Math.hypot(nx+.08*Math.sin(nz*3.0+side),nz+.07*Math.cos(nx*4.5));
   return r-(1+.09*Math.sin(x*.73+z*.43+side)+.055*Math.cos(z*.83-x*.33));
  };
  const inside=(x,z,p=0)=>Math.abs(cx+x)>44.8+p&&Math.abs(cx+x)<extent-.65-p&&cz+z>half+.8+p&&cz+z<extent-.65-p;
  // Azure water with stepped natural banks, reed-coloured grass and sand;
  // use a smooth colour gradient across each cell for a lush, non-uniform shore.
  for(let j=-14;j<=14;j++)for(let k=-18;k<=18;k++){
   const x=k*step,z=j*step;if(!inside(x,z,step*.51))continue;
   const r=contour(x,z);if(r>.36)continue;
   let color,h;
   if(r>.23){color=new T.Color(0x94a36a).lerp(new T.Color(0xcbb07a),range(.10,.54));h=.045;}
   else if(r>.02){color=new T.Color(0x619951).lerp(new T.Color(0x9bb55d),range(.05,.72));h=.063;}
   else if(r>-.11){color=new T.Color(0xcabc85).lerp(new T.Color(0x9ac5aa),range(.1,.5));h=.080;}
   else if(r>-.31){color=new T.Color(0x59c8c0).lerp(new T.Color(0x399ea8),range(.08,.45));h=.096;}
   else{color=new T.Color(0x2e9eaf).lerp(new T.Color(0x176c97),Math.min(.8,(-r-.31)*1.18));color.multiplyScalar(range(.93,1.07));h=.105;}
   // The cell surface remains a 3D tile with a small visible wet edge.
   box(grove,color,x,.029,z,step+.006,h,step+.006);
  }
  // Tall palms arranged in asymmetric groves; the pool stays open and readable.
  const palms=[];
  for(let j=0;j<105&&palms.length<19;j++){
   const a=range(0,Math.PI*2),r=range(1.03,1.30),x=Math.cos(a)*w*r,z=Math.sin(a)*d*r;
   if(!inside(x,z,2.35)||contour(x,z)<.025||palms.some(p=>Math.hypot(p[0]-x,p[1]-z)<2.45))continue;
   palms.push([x,z]);palm(grove,x,.10,z,range(1.45,2.10));
  }
  for(let j=0;j<125;j++){
   const a=rand()*Math.PI*2,x=Math.cos(a)*w*range(.94,1.29),z=Math.sin(a)*d*range(.94,1.30),r=contour(x,z);
   if(!inside(x,z,.38)||r<-.09||r>.33||palms.some(p=>Math.hypot(p[0]-x,p[1]-z)<.60))continue;
   if(rand()<.46)bush(grove,x,.10,z,range(.95,1.55));
   else if(rand()<.55)rock(grove,pick(palette.stone),x,.10,z,range(.36,.86),range(.30,.87),range(.35,.75),rand()*6.28);
   else{for(let k=0;k<3;k++)add(grove,cone,pick(palette.green),x+range(-.27,.27),.24,z+range(-.27,.27),.11,range(.35,.62),.11,0,range(-.25,.25));}
  }
  // Stone spring set into the exterior bank. A few stepped shelves feed the oasis.
  const sx=side*4.8,sz=4.8;
  if(inside(sx,sz,2.6)){
   for(let k=0;k<3;k++){
    const t=k/3;box(grove,palette.cliff[(k+2)%palette.cliff.length],sx+side*k*.33,.08+k*.72,sz+k*.43,4.3-t*1.9,.72,3.7-t*1.0);
   }
   const topX=sx+side*.66,topZ=sz+.86;
   box(grove,0x55b8b5,topX,2.25,topZ,1.40,.10,1.4);
   // Overlapping narrow sheets form a visibly connected cascade.
   for(let k=0;k<3;k++){
    const z=sz+(.86-k*.78),y=2.20-k*.72;
    box(grove,0x61c6ca,topX-side*k*.24,y-.37,z,.95,.78,.095);
    box(grove,0xc5f1e5,topX-side*k*.24-.22,y-.30,z-.06,.065,.62,.04);
    box(grove,0x4db7bf,topX-side*k*.24,y-.73,z-.38,1.12,.075,.87);
   }
  }
  // Water glints are kept only inside the blue/deep-water cells.
  const shimmer=new T.InstancedMesh(cube,new T.MeshBasicMaterial({color:0xcaf5e9,transparent:true,opacity:.57,depthWrite:false}),42),spots=[];
  for(let j=0;j<320&&spots.length<42;j++){
   const x=range(-w*.82,w*.82),z=range(-d*.83,d*.83);
   if(contour(x,z)>-.28||!inside(x,z,.65))continue;
   spots.push({x,z,w:range(.16,.52),d:range(.025,.11),phase:rand()*6.28});
  }
  shimmer.count=spots.length;grove.add(shimmer);cornerOases.push({shimmer,spots});
 }
 // A pair of springs spill from rocky shelves into the canyon.
 const spill=group('Twin Bastions · Canyon spring and waterfall');
 for(const [side,fallZ] of [[1,-half-10],[-1,3.5]]){
  const lip=Math.min(rowWidth(fallZ-1.2),rowWidth(fallZ),rowWidth(fallZ+1.2))-(Math.abs(fallZ)>half?0:.15),base=Math.min(lip-.22,riverW(fallZ)+side*riverX(fallZ)+.14);
  const outer=Math.abs(fallZ)>half, x=side*(lip+2.1);
  if(outer){
   box(spill,0x776749,x,.03,fallZ,4.6,.24,4.1);
   box(spill,0x4aaab3,x,.28,fallZ,3.85,.1,3.55);
   box(spill,0x4aaab3,side*(lip+.43),.25,fallZ,1.7,.105,2.3);
  }else{
   const poolX=side*(lip-.34);box(spill,0x67b8b3,poolX,-.21,fallZ,.58,.08,2.0);
  }
  let last=outer?lip+.05:lip-.09;
  const drops=[[outer?.22:-.13,-.42,.98],[-.42,-1.20,.82],[-1.20,-2.3,.65],[-2.3,-3.7,.46],[-3.7,-4.5,.24],[-4.5,-5.35,.03]];
  for(const [hi,lo,f] of drops){
   const x0=base+(lip-base)*f-.10;
   box(spill,0x69cbd0,side*(x0+last)/2,hi-.05,fallZ,Math.max(.10,Math.abs(last-x0)),.095,2.1);
   box(spill,0x49afbd,side*(x0-.06),lo,fallZ,.16,hi-lo,2.15);
   for(let k=0;k<6;k++)box(spill,0xc8f4ed,side*(x0-.15),lo+.12,fallZ-.9+k*.36,.04,(hi-lo)*.69,.07);
   last=x0;
  }
  for(let k=0;k<22;k++)rock(spill,0xc0eee2,riverX(fallZ)+range(-1.8,1.8),height+.69,fallZ+range(-1.65,1.65),range(.12,.29),.07,range(.12,.30));
  if(outer)for(const dz of [-2.6,2.6]){palm(flora,side*(lip+3.6),.02,fallZ+dz,1.4);rock(flora,pick(palette.cliff),side*(lip+1.3),.05,fallZ+dz,.75,.65,.8);}
 }
 // Erosion talus and reeds along the submerged edge of the canyon.
 for(let j=0;j<205;j++){
  const z=range(-extent+.8,extent-.8),side=rand()<.5?-1:1,w=rowWidth(z),x=side*(riverW(z)+Math.abs(riverX(z))+.35+range(0,.28));
  if(Math.abs(x)+.4>w)continue;
  if(rand()<.43)bush(flora,x,height+.69,z,range(.7,1.2));
  else rock(land,pick(palette.cliff),x,height+.64,z,range(.24,.60),range(.24,.74),range(.3,.66),rand()*6.28);
 }
 // Four monster camps. Their open mouths meet the exact spawn squares.
 // Local +Z faces out into the battlefield; no wall or prop crosses a lane.
 for(const [idx,l] of lanes.entries()){
  const [x,z]=center(l.entry),d=l.direction,dx=d==='W'?-1:d==='E'?1:0,dz=d==='N'?-1:0;
  const yaw=d==='W'?Math.PI/2:d==='E'?-Math.PI/2:0,g=group('Twin Bastions · Open monster camp '+(idx+1),x+dx*1.40,0,z+dz*1.40,yaw);g.scale.setScalar(1.47);
  box(g,0xb0784c,0,.015,-4.6,10.2,.055,9.2);
  // Tall sandstone gate pillars with dark metal and red banners. The opening stays clear.
  for(const sx of [-1,1]){
   box(g,0x996347,sx*2.55,0,-.63,1.35,4.6,1.3);
   box(g,0xd5a56c,sx*2.55,4.6,-.63,1.62,.34,1.6);
   add(g,cone,0x8d4435,sx*2.55,5.35,-.63,.96,1.15,.96,Math.PI/4);
   box(g,0x913f35,sx*2.55,2.7,.035,.60,1.45,.055);
   // Rough stone footings and supply bundles.
   rock(g,0xb07a52,sx*3.25,0,-.50,.65,.75,.75,rand()*6.28);
  }
  box(g,0x7c503d,0,3.6,-.65,4.8,.75,1.05);box(g,0xb45c42,0,4.35,-.65,5.2,.32,1.35);
  for(const sx of [-1,1]){
   const xx=sx*3.9,zz=-8.1;
   box(g,0xa87953,xx,0,zz,1.65,3.7,1.65);box(g,0x6d4633,xx,3.7,zz,1.95,.25,1.95);
   add(g,cone,0xa54732,xx,4.65,zz,1.32,1.7,1.32,Math.PI/4);
  }
  for(const sx of [-1,1]){
   const a=sx*2.1;box(g,0x704d34,a,0,-.5,.8,3.6,.8);box(g,0xbb8b55,a,2.9,-.5,1.28,.25,1.1);
   add(g,cone,0x63402e,a,3.85,-.5,.85,.78,.85);
   for(let k=0;k<8;k++){const zz=-1.9-k*.82,xx=sx*(4.5+.15*Math.sin(k*2));box(g,0x94633e,xx,0,zz,.45,range(1.6,2.25),.43);add(g,cone,0x9f774c,xx,2.12,zz,.31,.48,.31);}
   box(g,0x755139,sx*4.5,.72,-4.7,.24,.25,7.6);
   for(let k=0;k<2;k++){const xx=sx*(2.6+k*1.1),zz=-4.1-k*1.6;box(g,0xa77a4e,xx,0,zz,.75,.75,.77);box(g,0x6d4a32,xx,.25,zz,.8,.09,.8);}
   // burnt orange hide tents with a dark open front, exterior only
   const tx=sx*2.1,tz=-7.1;box(g,0x7d4e35,tx,0,tz,2.5,.18,2.4);add(g,cube,0xa94f3d,tx-.64,1.22,tz,1.62,.12,2.6,0,.72);add(g,cube,0xcc8052,tx+.64,1.22,tz,1.62,.12,2.6,0,-.72);
  }
  box(g,0x815739,0,3.05,-.50,5.0,.6,.7);box(g,0xa34f3e,0,3.65,-.54,4.6,.43,.6);
  for(let k=0;k<5;k++){const xx=-1.8+.9*k;add(g,cone,0xe3bb8b,xx,3.28,.14,.13,.65,.15,0,Math.PI);}
  for(const sx of [-1,1]){const xx=sx*1.65;box(g,0x493428,xx,.0,.38,.2,1.3,.2);add(g,rockGeo,0xffbd55,xx,1.42,.38,.22,.33,.22);}
  box(g,0x733e32,0,0,-9,9.1,1.8,.46);
 }
 // Two independent sandstone bastions form one fortified city, joined by
 // a real masonry arch bridge. Every structure is beyond the original exits.
 const exits=[...new Set(lanes.map(l=>l.exit))].map(i=>center(i)[0]).sort((a,b)=>a-b);
 const front=half+2.5,back=half+22.3,mid=(front+back)/2,stone=palette.stone,trim=palette.trim;
 const mortar=0x9f8060,ashlar=[0xbda07c,0xcbb18d,0xdac099,0xe6cca4,0xc3a783],gold=0xe4bb65;
 function masonry(x,y,z,w,h,d){
  box(city,mortar,x,y,z,w,h,d);
  const course=.67,rows=Math.ceil(h/course);
  for(let j=0;j<rows;j++){
   const oy=j*h/rows,hh=h/rows-.044;
   for(const side of [-1,1])for(const axis of ['x','z']){
    const L=axis==='x'?w:d,n=Math.max(1,Math.round(L/1.18));
    for(let k=-1;k<n;k++){
     const a=Math.max(-L/2,-L/2+(k+(j%2)*.5)*L/n),b=Math.min(L/2,-L/2+(k+1+(j%2)*.5)*L/n);
     if(b-a<.10)continue;
     const m=(a+b)/2,col=ashlar[(j*7+k*3+side+25)%ashlar.length];
     box(city,col,x+(axis==='x'?m:side*(w/2+.035)),y+oy+.02,z+(axis==='z'?m:side*(d/2+.035)),axis==='x'?b-a-.035:.085,hh,axis==='z'?b-a-.035:.085);
    }
   }
  }
 }
 function battlements(x,z,y,w,d,all=true){
  box(city,trim,x,y,z,w+.28,.24,d+.28);
  for(const side of [-1,1]){
   const n=Math.max(2,Math.floor(w/.89));for(let k=0;k<n;k++)box(city,ashlar[k%5],x+(k+.5)*w/n-w/2,y+.24,z+side*d/2,.50,.64,.54);
   if(all){const m=Math.max(2,Math.floor(d/.89));for(let k=1;k<m-1;k++)box(city,ashlar[(k+2)%5],x+side*w/2,y+.24,z+(k+.5)*d/m-d/2,.54,.64,.50);}
  }
 }
 function fortWall(x,z,w,d,h=4.2,y=0){
  masonry(x,y,z,w,h,d);
  box(city,stone[3],x,y,z,w+.27,.34,d+.27);
  battlements(x,z,y+h,w,d,true);
 }
 function tower(x,z,h=8.7,r=1.68,roof=true,y=0){
  const w=r*2;
  box(city,stone[3],x,y,z,w+.46,.38,w+.46);masonry(x,y+.38,z,w,h-.38,w);
  box(city,stone[1],x,y+h-1.0,z,w+.28,.27,w+.28);
  for(const side of [-1,1])for(let j=-1;j<=1;j++){
   box(city,stone[1],x+j*r*.58,y+h-.74,z+side*(r+.07),.39,.62,.39);
   box(city,stone[1],x+side*(r+.07),y+h-.74,z+j*r*.58,.39,.62,.39);
  }
  battlements(x,z,y+h,w+.34,w+.34);
  for(const side of [-1,1]){
   box(city,0x5c4d3c,x,y+h*.61,z+side*(r+.085),.32,.97,.075);
   box(city,0x5c4d3c,x+side*(r+.085),y+h*.61,z,.075,.97,.32);
  }
  if(roof){
   box(city,stone[1],x,y+h+.26,z,r*1.32,.68,r*1.32);
   add(city,cone,palette.blue,x,y+h+2.12,z,r*1.30,2.42,r*1.30,Math.PI/8);
   cyl(city,gold,x,y+h+3.30,z,.085,.61);
  }
 }
 // Reusable extruded flat-faced wedge. These are true arch stones, not
 // blocks placed in a half-circle; the inner rim leaves an open passage.
 function archWedge(inner,outer,depth,step){
  const sh=new T.Shape(),a=step*.46;
  sh.moveTo(inner*Math.cos(-a),inner*Math.sin(-a));sh.lineTo(outer*Math.cos(-a),outer*Math.sin(-a));
  sh.lineTo(outer*Math.cos(a),outer*Math.sin(a));sh.lineTo(inner*Math.cos(a),inner*Math.sin(a));sh.closePath();
  const g=new T.ExtrudeGeometry(sh,{depth,bevelEnabled:false,curveSegments:1});g.translate(0,0,-depth/2);return g;
 }
 const gateStone=archWedge(2.31,2.95,.63,Math.PI/13);
 function gate(x,side){
  const gz=front+.95,r=2.31,spring=2.35;
  // Flanking towers stand clear of the full-width enemy entrance.
  tower(x-4.05,gz,9.15+(side<0?.4:0),1.65,true);
  tower(x+4.05,gz,9.15+(side>0?.4:0),1.65,true);
  for(const s of [-1,1]){
   masonry(x+s*2.73,0,gz,.86,spring,2.7);
   box(city,trim,x+s*2.73,spring-.21,gz,.99,.23,2.86);
  }
  for(let j=0;j<13;j++)add(city,gateStone,j===6?trim:ashlar[j%5],x,spring,front-.42,1,1,1,0,(j+.5)*Math.PI/13);
  // Solid masonry above the arch; the hollow interior is open from both sides.
  const sh=new T.Shape();sh.moveTo(-3.18,5.95);sh.lineTo(3.18,5.95);sh.lineTo(3.18,spring);sh.lineTo(r,spring);
  for(let j=1;j<=24;j++){const a=j*Math.PI/24;sh.lineTo(r*Math.cos(a),spring+r*Math.sin(a))}
  sh.lineTo(-3.18,spring);sh.closePath();
  const g=new T.ExtrudeGeometry(sh,{depth:2.36,bevelEnabled:false});g.translate(0,0,-1.18);add(city,g,stone[1],x,0,gz,1,1,1);
  masonry(x,5.95,gz,6.36,1.69,2.36);battlements(x,gz,7.64,6.55,2.42);
  box(city,palette.blue,x,5.43,front-.32,1.06,1.88,.09);
  box(city,gold,x,6.08,front-.38,.60,.12,.08);
  for(const s of [-1,1]){
   box(city,palette.dark,x+s*2.98,1.48,front-.69,.18,.68,.24);
   box(city,0xffce76,x+s*2.98,2.12,front-.69,.38,.46,.38);
   box(city,stone[3],x+s*2.98,2.59,front-.69,.48,.13,.48);
   box(city,palette.blue,x+s*4.05,4.25,gz-1.78,.62,1.59,.09);
  }
  box(city,0xe6cfa7,x,.004,half+1.24,4.53,.075,2.48);
  box(city,0xd2b990,x,.015,front+4.4,4.53,.09,8.8);
 }
 // Bridge at the city's central avenue, with its own low parapets. The
 // canyon runs visibly through the tall opening below the deck.
 const bridgeZ=front+8.95,bridgeW=18.6,bridgeD=6.1,span=6.72,spring=-5.66,rise=9.26,deck=4.45,midLevel=deck+.10,upperLevel=9.65;
 const archProfile=new T.Shape();
 archProfile.moveTo(-bridgeW/2,deck);archProfile.lineTo(bridgeW/2,deck);
 archProfile.lineTo(bridgeW/2,spring);archProfile.lineTo(span,spring);
 for(let j=1;j<=32;j++){const a=j*Math.PI/32;archProfile.lineTo(span*Math.cos(a),spring+rise*Math.sin(a))}
 archProfile.lineTo(-bridgeW/2,spring);archProfile.closePath();
 const bridgeGeo=new T.ExtrudeGeometry(archProfile,{depth:bridgeD,bevelEnabled:false});bridgeGeo.translate(0,0,-bridgeD/2);
 add(city,bridgeGeo,stone[1],0,0,bridgeZ,1,1,1);
 for(const s of [-1,1]){
  box(city,stone[3],s*8.08,height-.6,bridgeZ,2.48,1.05,bridgeD+.40);
  // Stone bands follow the face of the central voussoir ring.
  // The elliptical ring stones must rotate before scaling, so use a
  // dedicated face geometry for each angled stone.
  for(let j=0;j<19;j++){
   const a=j*Math.PI/19+.011,b=(j+1)*Math.PI/19-.011,sh=new T.Shape();
   sh.moveTo(span*Math.cos(a),rise*Math.sin(a));sh.lineTo((span+.62)*Math.cos(a),(rise+.62)*Math.sin(a));sh.lineTo((span+.62)*Math.cos(b),(rise+.62)*Math.sin(b));sh.lineTo(span*Math.cos(b),rise*Math.sin(b));sh.closePath();
   const g=new T.ExtrudeGeometry(sh,{depth:.25,bevelEnabled:false});g.translate(0,0,-.125);add(city,g,j===9?trim:ashlar[j%5],0,spring,bridgeZ+s*(bridgeD/2+.25),1,1,1);
  }
  box(city,stone[3],0,deck-.12,bridgeZ+s*(bridgeD/2+.04),bridgeW,.23,.55);
  box(city,stone[0],0,deck+.10,bridgeZ+s*(bridgeD/2-.22),bridgeW,.98,.48);
  box(city,trim,0,deck+1.08,bridgeZ+s*(bridgeD/2-.22),bridgeW+.12,.18,.65);
  for(let j=0;j<18;j++)box(city,stone[j%3],(j-8.5)*1.02,deck+1.26,bridgeZ+s*(bridgeD/2-.22),.57,.52,.60);
 }
 box(city,0xddc39b,0,deck,bridgeZ,bridgeW,.10,bridgeD);
 for(let j=-8;j<=8;j++)box(city,0xb9a07e,j*1.02,deck+.10,bridgeZ,.045,.014,bridgeD-.65);
 for(const x of [-9.65,9.65])for(const s of [-1,1])tower(x,bridgeZ+s*2.82,4.0,1.13,false,deck);
 // Cliff citadels: both banks have a real terraced sandstone massif below
 // the town, from the desert floor to the bridge avenue, then to the royal keep.
 // Grid geometry emits only exposed faces, so the larger cliffs stay inexpensive.
 const cliffPositions=[],cliffColors=[];
 function cliffQuad(a,b,c,d,col){for(const v of [a,b,c,a,c,d]){cliffPositions.push(...v);cliffColors.push(col.r,col.g,col.b)}}
 const hillStepX=1.28,hillStepZ=1.0,hillX=8.3,hillZ=front+4.45,hillW=27,hillD=18;
 const strata=[0x8d5038,0xb66d46,0xd38f58,0x9f583d,0xc68150,0xe1a46a];
 function cliffHeight(ix,iz,x){
  if(ix<0||ix>=hillW||iz<0||iz>=hillD)return 0;
  const xx=hillX+(ix+.5)*hillStepX,z=hillZ+(iz+.5)*hillStepZ;
  const side=Math.sign(x),gateDist=Math.abs(xx-Math.abs(x));
  let h=0;
  if(iz>=2||(ix<4&&iz>=1))h=midLevel;
  else if(gateDist>3.8){const n=.5+.5*Math.sin(xx*.83+side*2+iz*.8);h=(iz===1?1.9:1.05)+n*(iz===1?1.05:.85);}
  // Smooth step-ups at the two ends of the bridge; no rock projects over water.
  if(ix===0&&Math.abs(z-bridgeZ)>3.6)h=Math.max(0,h-(iz>=7?.8:1.25));
  // Taller rear terrace: irregular exposed russet escarpment, broad enough
  // for the entire palace and the rear city walls. Its plateau is flat.
  if(iz>=7&&ix>=3)h=upperLevel;
  else if(iz===6&&ix>=3&&Math.abs(xx-(Math.abs(x)+2.2))>3.0){
   const n=.5+.5*Math.sin(xx*.56+side*2.2);
   h=midLevel+1.15+Math.floor(n*2.1)*.58;
  }
  if(ix<=1&&iz>=7)h=midLevel;
  // High natural spine behind the fortresses. The final rear cells climb
  // into irregular red-rock shoulders; this is a cliff settlement, not a
  // masonry plinth. Leave the river edge and tower footprints open.
  const crag=.5+.5*Math.sin(xx*.41+side*1.1),notch=.5+.5*Math.sin(xx*.87-side*.8);
  if(ix>=4&&ix<=25&&iz===17)h=upperLevel+1.5+Math.floor((crag*.75+notch*.25)*5.1)*1.22;
  if(ix>=5&&ix<=24&&iz===16&&crag>.65)h=Math.max(h,upperLevel+.9+Math.floor(notch*2.2)*.66);
  if(ix===26&&iz>=9&&iz<=15)h=upperLevel+.7+Math.floor((.5+.5*Math.sin(z*.72+side*2))*2.9)*.79;
  return h;
 }
 for(const x of exits){
  const side=Math.sign(x),outer=side*40.7,inner=side*9.55,left=Math.min(outer,inner),right=Math.max(outer,inner),w=right-left,localMid=(left+right)/2;
  // The cliff faces sit behind the city gates, entirely outside play.
  for(let iz=0;iz<hillD;iz++)for(let ix=0;ix<hillW;ix++){
   const h=cliffHeight(ix,iz,x);if(!h)continue;
   const x0=side*(hillX+ix*hillStepX),x1=side*(hillX+(ix+1)*hillStepX),l=Math.min(x0,x1),r=Math.max(x0,x1),n=hillZ+iz*hillStepZ,f=n+hillStepZ,xx=(l+r)/2,z=(n+f)/2;
   const top=new T.Color(0xd69b64).multiplyScalar(.90+.12*Math.sin(xx*.41+z*.59)**2);
   cliffQuad([l,h,n],[l,h,f],[r,h,f],[r,h,n],top);
   const ld=side===1?-1:1,rd=-ld;
   for(const [dx,dz,A,B] of [[ld,0,[l,n],[l,f]],[rd,0,[r,f],[r,n]],[0,-1,[r,n],[l,n]],[0,1,[l,f],[r,f]]]){
    const other=cliffHeight(ix+dx,iz+dz,x);
    for(let yy=other;yy<h-.001;){
     const k=Math.floor((yy+.002)/1.15),t=Math.min(h,Math.max(yy+.04,(k+1)*1.15));
     const col=new T.Color(strata[(k+Math.floor(.5+.5*Math.sin(xx*.49+z*.18)))%strata.length]).multiplyScalar(.91+.14*Math.sin(xx*.88+z*.72+k*1.7)**2);
     cliffQuad([A[0],yy,A[1]],[B[0],yy,B[1]],[B[0],t,B[1]],[A[0],t,A[1]],col);yy=t;
    }
   }
   // Naturally fractured rock buttresses projecting out from the terrace.
   // Break the long straight cliff face; stay clear of the palace staircase.
   if(iz===6&&ix>=4&&ix<=25&&ix%3===0&&Math.abs(xx-(x+side*2.2))>4.05){
    const hh=range(1.65,2.85);
    rock(city,pick([0xaf6a45,0xc48253,0xd79a64]),xx,midLevel+.12,z+.15,range(.70,1.05),hh,range(.42,.68),rand()*6.28);
   }
   if(iz===17&&ix>=4&&ix<=24&&ix%4===0)
    rock(city,pick(palette.cliff),xx,h-.25,z-.05,range(.45,.65),range(.60,1.20),.36,rand()*6.28);
   // Loose angular debris at the foot of the cliff, not in the stairway.
   if(iz===0&&Math.abs(xx-Math.abs(x))>5&&ix>1&&ix<hillW-1&&ix%3===0)
    rock(city,pick(palette.cliff),xx,.03,z-.65,range(.35,.72),range(.45,.85),range(.37,.61),rand()*6.28);
  }
  // Lower gate district on the desert floor; preserve the exact exits.
  box(city,0xbd996e,localMid,-.35,front+2.55,w+.5,.36,6.8);
  gate(x,side);
  const gateLeft=x-5.73,gateRight=x+5.73;
  if(gateLeft>left)fortWall((left+gateLeft)/2,front,gateLeft-left,1.13,4.0);
  if(gateRight<right)fortWall((gateRight+right)/2,front,right-gateRight,1.13,4.0);
  for(const xx of [outer,inner])tower(xx,front+.40,7.7,1.45,true);
  // Curtain walls and watchtowers follow the different cliff levels.
  for(const xx of [outer,inner])fortWall(xx,front+3.15,1.12,6.3,3.65);
  fortWall(outer,(front+6.45+front+11.45)/2,1.16,5,2.65,midLevel);
  fortWall(outer,(front+11.45+back)/2,1.18,back-(front+11.45),3.0,upperLevel);
  fortWall(inner,(bridgeZ+3.65+back)/2,1.12,back-(bridgeZ+3.65),3.1,midLevel);
  fortWall(side*10.95,back,2.8,1.16,3.2,midLevel);
  const rearLeft=12.25,rearRight=40.7;
  fortWall(side*(rearLeft+rearRight)/2,back,rearRight-rearLeft,1.16,3.7,upperLevel);
  tower(outer,front+7.75,5.35,1.38,true,midLevel);
  tower(outer,back-.35,6.5,1.45,true,upperLevel);
  tower(side*13.8,back-.35,7.0,1.45,true,upperLevel);
  tower(inner,back-.35,5.4,1.32,true,midLevel);
  // Wide lower stair cut into the first sandstone terrace. A tall retaining
  // wall is never allowed to cover either original enemy objective.
  const steps=13,loZ=front+3.4,hiZ=front+6.76;
  for(let j=0;j<steps;j++){
   const z=loZ+(j+.5)*(hiZ-loZ)/steps,hh=midLevel*(j+1)/steps;
   box(city,0xd5b588,x,0,z,4.45,hh,(hiZ-loZ)/steps+.01);
  }
  for(const ss of [-1,1]){
   const xx=x+ss*2.43;
   for(let j=0;j<6;j++){const z=loZ+(j+.5)*(hiZ-loZ)/6;box(city,stone[3],xx,0,z,.36,midLevel*(j+1)/6+.34,(hiZ-loZ)/6+.015)}
  }
  // Bridge avenue is level with the first cliff shelf. No floating deck.
  box(city,0xdcc49e,localMid,midLevel+.018,bridgeZ,w-.65,.095,4.55);
  for(let j=0;j<9;j++)box(city,0xb89b76,side*(10.4+j*1.53),midLevel+.113,bridgeZ,.055,.016,4.47);
  // On the upper level: keep built directly onto living sandstone.
  const kz=back-4.10,kx=x+side*2.2,Y=upperLevel;
  // Upper stair ascending from the bridge avenue to the raised palace.
  const u0=bridgeZ-.1,u1=front+11.65,N=13;
  for(let j=0;j<N;j++){const z=u0+(j+.5)*(u1-u0)/N,hh=(Y-midLevel)*(j+1)/N;
   box(city,0xdec39a,kx,midLevel,z,3.8,hh,(u1-u0)/N+.012);
   for(const ss of [-1,1])box(city,stone[3],kx+ss*2.06,midLevel,z,.28,hh+.36,(u1-u0)/N+.015);
  }
  box(city,stone[3],kx,Y,kz,12.3,.42,8.2);box(city,stone[1],kx,Y+.42,kz,11.8,.40,7.9);
  masonry(kx,Y+.82,kz,8.35,6.35,6.5);battlements(kx,kz,Y+7.17,8.6,6.8);
  masonry(kx,Y+7.17,kz,5.15,3.4,4.7);box(city,trim,kx,Y+10.57,kz,5.65,.26,5.20);
  add(city,cone,palette.blue,kx,Y+12.48,kz,4.11,3.3,4.11,Math.PI/4);cyl(city,gold,kx,Y+14.1,kz,.12,.85);
  for(const ss of [-1,1]){
   tower(kx+ss*4.39,kz+2.48,8.4+(side===ss?.75:0),1.30,true,Y+.82);
   tower(kx+ss*4.39,kz-2.48,6.82,1.22,false,Y+.82);
   box(city,0x524739,kx+ss*1.50,Y+8.51,kz-2.39,.52,1.15,.08);
   box(city,palette.blue,kx+ss*2.48,Y+3.85,kz-3.31,.86,1.85,.09);
  }
  box(city,palette.dark,kx,Y+1.05,kz-3.31,1.48,2.44,.10);
  for(let j=0;j<3;j++)box(city,stone[2],kx,Y+.1+j*.21,kz-4.55+j*.30,3.64,.23,.66);
  // Smaller stone buildings occupy the separate terraces; distinct levels
  // create a cliffside town silhouette rather than two flat rectangles.
  function cliffHouse(xx,z,y){
   const ww=range(3.1,3.7),dd=range(2.6,3.05),h=range(2.55,3.65);
   masonry(xx,y,z,ww,h,dd);box(city,trim,xx,y+h,z,ww+.18,.20,dd+.18);
   if(rand()<.56){box(city,stone[1],xx,y+h+.21,z,ww*.61,.54,dd*.61);add(city,dome,pick([palette.blue,palette.blue2,0x78a5ab]),xx,y+h+.75,z,ww*.39,ww*.43,dd*.42)}
   else{for(const ss of [-1,1])box(city,stone[1],xx+ss*ww*.46,y+h+.20,z,.24,.32,dd);box(city,stone[1],xx,y+h+.20,z+dd*.46,ww,.32,.23)}
   box(city,palette.dark,xx,y+.035,z-dd/2-.09,.66,1.03,.09);
   for(const ss of [-1,1])box(city,palette.dark,xx+ss*ww*.31,y+h*.58,z-dd/2-.09,.32,.55,.09);
  }
  cliffHouse(x+side*10.6,front+2.9,0);
  cliffHouse(x-side*8.1,front+2.9,0);
  cliffHouse(side*17.2,bridgeZ-1.10,midLevel);
  cliffHouse(side*36.3,bridgeZ+.2,midLevel);
  cliffHouse(side*18.1,back-3.9,Y);
  cliffHouse(side*36.85,back-3.25,Y);
  // Small palace courtyard and green palms soften the rock-and-masonry edge.
  const px=side*15.9,pz=back-3.9;
  cyl(city,stone[3],px,Y+.03,pz,1.38,.29);cyl(city,0x39a3b0,px,Y+.33,pz,1.20,.10);cyl(city,trim,px,Y+.42,pz,.26,.83);cyl(city,palette.blue2,px,Y+1.26,pz,.51,.16);
  for(const xx of [x-side*9.0,x+side*10.7]){
   const z=front+5.05;
   if(Math.abs(xx)<39)palm(city,xx,0,z,.87);
  }
  palm(city,side*38.5,Y,back-1.1,.90);
  palm(city,side*14.2,Y,back-2.85,.87);
 }
 const cliffGeo=new T.BufferGeometry();
 cliffGeo.setAttribute('position',new T.Float32BufferAttribute(cliffPositions,3));
 cliffGeo.setAttribute('color',new T.Float32BufferAttribute(cliffColors,3));cliffGeo.computeVertexNormals();
 const cliffMesh=new T.Mesh(cliffGeo,new T.MeshStandardMaterial({vertexColors:true,roughness:.99,side:T.DoubleSide,flatShading:true}));
 cliffMesh.name='Twin Bastions · Natural cliff terraces supporting the city';cliffMesh.castShadow=cliffMesh.receiveShadow=true;city.add(cliffMesh);
 // Thin animated glints follow the river and never become walkable geometry.
 const glints=new T.InstancedMesh(cube,new T.MeshBasicMaterial({color:0xc0f1e6,transparent:true,opacity:.70}),220),flow=[];
 for(let j=0;j<glints.count;j++)flow.push({z:range(-riverEnd,riverEnd),off:range(-.78,.78),speed:range(.65,1.5),w:range(.05,.20),d:range(.30,1.05)});
 water.add(glints);
 for(const b of buckets.values()){
  const mesh=new T.InstancedMesh(b.geo,new T.MeshStandardMaterial({color:0xffffff,roughness:.91,flatShading:true}),b.rows.length);
  b.rows.forEach((p,i)=>{mesh.setMatrixAt(i,p.matrix);mesh.setColorAt(i,p.color)});mesh.castShadow=b.shadow;mesh.receiveShadow=true;b.group.add(mesh);
 }
 function tick(t){for(let i=0;i<flow.length;i++){const p=flow[i],z=((p.z+riverEnd+t*.001*p.speed)%(riverEnd*2)+riverEnd*2)%(riverEnd*2)-riverEnd;dummy.position.set(riverX(z)+p.off*riverW(z),height+.68,z);dummy.rotation.set(0,0,0);dummy.scale.set(p.w,.025,p.d);dummy.updateMatrix();glints.setMatrixAt(i,dummy.matrix)}glints.instanceMatrix.needsUpdate=true;
  for(const {shimmer,spots} of cornerOases){for(let i=0;i<spots.length;i++){const p=spots[i],a=t*.001+p.phase;
   dummy.position.set(p.x+.20*Math.sin(a*.8),.153,p.z+.17*Math.cos(a*.6));dummy.rotation.set(0,.10*Math.sin(a),0);dummy.scale.set(p.w*(.72+.28*Math.sin(a*1.2)),.010,p.d);dummy.updateMatrix();shimmer.setMatrixAt(i,dummy.matrix);}
   shimmer.instanceMatrix.needsUpdate=true;}
 }
 tick(0);return {group:scene,grid:tiles,city,tick};
}
function buildCrossingTestScene(T,{parent,C,S,layout}){
const scene=new T.Group();parent.add(scene);const half=C*S/2,scale=half/40.3,lanes=layout.lanes,abyss=false,desert=false,crossing=true,sharedPreview=null;
const mat=c=>new T.MeshStandardMaterial({color:c,roughness:.95,flatShading:true});
function mesh(g,m,x,y,z){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;scene.add(o);return o}
const at=i=>[(i%C+.5)*S-half,(Math.floor(i/C)+.5)*S-half],world=global.AetherisWorld.frontier(T,{half,clear:(x,z,p=0)=>lanes.every(l=>[l.entry,l.exit].every(i=>{const [a,b]=at(i);return Math.hypot(x-a,z-b)>S*3+p}))});scene.add(world.group);
// The test river runs along local X; rotate it to match the game's north-south water tiles.
const river=new T.Group();river.rotation.y=Math.PI/2;river.scale.setScalar(scale);scene.add(river);
const riverZ=x=>0;
const riverW=x=>3*S/scale;
function ribbon(fn,start,end,width,y,m){const p=[],uv=[],idx=[];for(let i=0;i<=192;i++){let x=start+(end-start)*i/192,z=fn(x),w=typeof width==='function'?width(x):width;p.push(x,y,z-w/2,x,y,z+w/2);uv.push(i/192,0,i/192,1);if(i<192){let k=i*2;idx.push(k,k+1,k+2,k+1,k+3,k+2)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();const o=new T.Mesh(g,m);river.add(o);return o}
if(!desert&&!sharedPreview)ribbon(riverZ,crossing?-49:-48,crossing?49:48,x=>riverW(x)+1.5,.045,mat(abyss?0x625368:0x93866a)).castShadow=false;
if(!desert&&!sharedPreview)ribbon(riverZ,crossing?-49:-48,crossing?49:48,x=>riverW(x)+.55,.065,mat(abyss?0x62467e:0x497f70)).castShadow=false;
const waterMat=new T.ShaderMaterial({
 uniforms:{uTime:{value:0},uAbyss:{value:abyss?1:0}},
 vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
 fragmentShader:`varying vec2 vUv;uniform float uTime;uniform float uAbyss;
 void main(){
 vec2 p=vec2(vUv.x*96.,vUv.y*5.);
 float edge=abs(vUv.y-.5)*2.;
 float shallow=smoothstep(.43,.99,edge);
 vec3 col=mix(vec3(.025,.19,.32),vec3(.065,.59,.58),shallow);
 float x=p.x-uTime*.85;
 float w=sin(x*2.1+p.y*3.7+sin(p.y*2.+x*.25)*1.4);
 float w2=sin(x*.92-p.y*5.2+sin(x*.42)*1.7);
 float ripple=pow(max(0.,w*.6+w2*.4),8.);
 col+=vec3(.22,.42,.46)*ripple*.52;
 float caustic=pow(max(0.,sin(x*3.2+p.y*5.+sin(x*1.4-p.y*2.)*2.)),12.)*pow(max(0.,cos(x*.9-p.y*3.)),2.);
 col+=vec3(.12,.35,.29)*caustic*shallow;
 float foam=smoothstep(.91,.99,edge+.018*sin(x*2.8)+.009*sin(x*6.));
 col=mix(col,vec3(.58,.85,.83),foam*.63);
 float glint=pow(max(0.,sin(x*1.25+p.y*1.9)),18.)*pow(max(0.,cos(x*.36-p.y*2.7)),9.);
 col+=vec3(.35,.44,.46)*glint;
 col=mix(col,vec3(col.b*.65+col.r*.35,col.g*.22,col.b*.92+col.g*.28),uAbyss);gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`
});
if(!desert&&!sharedPreview){const water=ribbon(riverZ,crossing?-49:-48,crossing?49:48,riverW,.085,waterMat);water.castShadow=false;}
// Maze defence: uninterrupted buildable grass; no prebuilt road.
river.position.y=.08;
const valid=Array.from({length:C*C},(_,i)=>i).filter(i=>!layout.water?.has(i)&&!layout.bridges?.has(i));
const tiles=global.AetherisWorld.createBattleTiles(T,{unit:S,count:valid.length,material:mat(0xffffff),position:k=>{const [x,z]=at(valid[k]);return [x,-1,z]}});scene.add(tiles);
const box=(g,x,z,y,w,d,h,c)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),mat(c));o.position.set(x,y+h/2,z);o.castShadow=o.receiveShadow=true;g.add(o);return o};
for(const row of new Set([...layout.bridges].map(i=>Math.floor(i/C)))){const [x,z]=at(row*C+Math.floor(C/2)),g=new T.Group();g.position.set(x,0,z);scene.add(g);global.AetherisWorld.crossingBridge(T,g,{unit:S,box,mat,abyss:false,widthScale:1.25,spanTiles:4.25,rise:24,archFoot:-12,archRise:27})}
function gate(i,rotation,keep){const [x,z]=at(i),g=new T.Group(),off=keep?74:60;g.position.set(x+Math.sin(rotation)*off,0,z+Math.cos(rotation)*off);g.rotation.y=rotation;g.scale.setScalar(keep?1.3:1.24);scene.add(g);global.AetherisWorld.buildStructure(T,g,keep?'keep':'cave',{unit:S})}
for(const l of lanes)gate(l.entry,l.rotation,false);for(const i of new Set(lanes.map(l=>l.exit)))gate(i,Math.PI/2,true);
return {group:scene,tick(t){world.tick(t);waterMat.uniforms.uTime.value=t*.001}};
}
// The ten depths keep identical game lanes and tile rules. Only these art
// palettes, flat pavement treatments and exterior landmarks change.
const abyssThemes=[
 {name:'Forgotten Crypt',accent:'#b68afa',slate:'#62606c',dark:'#383443',sky:0x21202a,style:'crypt'},
 {name:'Hollow Catacombs',accent:'#75d8cb',slate:'#52676a',dark:'#26383e',sky:0x13272b,style:'catacombs'},
 {name:'Corrupted Depths',accent:'#df60ff',slate:'#5c3d70',dark:'#301c43',sky:0x25172f,style:'crystal'},
 {name:'Infernal Vault',accent:'#ff943d',slate:'#625248',dark:'#30272a',sky:0x30201c,style:'lava'},
 {name:'Heart of the Abyss',accent:'#ff4769',slate:'#633e53',dark:'#361d38',sky:0x2d1525,style:'heart'},
 {name:'Ashen Dominion',accent:'#f6c47c',slate:'#77716b',dark:'#3f3b40',sky:0x343036,style:'ash'},
 {name:'Obsidian Hell',accent:'#b77aff',slate:'#41434f',dark:'#191822',sky:0x151421,style:'obsidian'},
 {name:'Crimson Purgatory',accent:'#f33b48',slate:'#644246',dark:'#311e24',sky:0x2c151a,style:'prison'},
 {name:'The Devouring Void',accent:'#aa77ff',slate:'#413a64',dark:'#211b3b',sky:0x171328,style:'void'},
 {name:'Eternal Damnation',accent:'#ff632e',slate:'#524346',dark:'#211a23',sky:0x241315,style:'inferno'}
];
const abyssThemeFor=d=>abyssThemes[Math.max(0,Math.min(9,Math.floor(+d||1)-1))];
// The descent is authored as ten separate landforms, not ten palette swaps.
// All dimensions are native scene units. Each ridge band uses [along, width,
// peakHeight]; the perpendicular width/exponent determine its silhouette.
const abyssLandscapeStyles=[
 {floor:[0x514650,0x786c70,0x352a3b],cap:0x837874,cliff:0x403640,sky:0x24202e,ambient:0xe2d6ea,ground:0x574358,sun:0xf0dfe0,base:-9,style:'crypt',band:[[-36,15,7],[-8,20,5.8],[25,16,6.4]],width:9,exp:3.8,slope:1.65,pads:[1,1,2,1,1,2],pools:[[55,-12,3.4,7],[-56,13,3.4,7],[26,55,7,3.4]],motif:'tombs',amount:25},
 {floor:[0x394e4a,0x5a6960,0x233b39],cap:0x68796a,cliff:0x253a38,sky:0x122522,ambient:0xcbe9d7,ground:0x285448,sun:0xe3efc4,base:-12,style:'catacombs',band:[[-34,13,11],[-12,8,8],[12,11,10],[38,10,12]],width:7,exp:5.5,slope:2.5,pads:[2,2,1,2,2,1],pools:[[55,-10,3.9,10],[-54,13,4.8,12],[-24,54,12,5],[28,-55,12,4]],motif:'shale',amount:24},
 {floor:[0x483357,0x725c83,0x332343],cap:0x766285,cliff:0x372747,sky:0x201329,ambient:0xe4d4f8,ground:0x563779,sun:0xf2d1f8,base:-10,style:'crystal',band:[[-36,9,12],[-19,5.5,8],[-4,6,12],[14,6,9],[31,10,14]],width:7.5,exp:3.2,slope:1.95,pads:[2,3,2,2,1,2],pools:[[55,-5,3.2,9],[-55,8,3.8,9],[30,54,7,4]],motif:'crystal',amount:27},
 {floor:[0x564448,0x74554a,0x382326],cap:0x916847,cliff:0x40282c,sky:0x301713,ambient:0xf4d0aa,ground:0x6e2c18,sun:0xffdfaa,base:-12,style:'lava',band:[[-36,16,12],[-6,14,14],[25,15,11]],width:10,exp:4.4,slope:2.4,pads:[2,1,2,3,2,1],pools:[[55,-11,6,9],[52,-2,3.7,10],[-55,7,5.2,13],[25,-54,12,5],[-27,55,11,4.4]],motif:'volcano',amount:28},
 {floor:[0x553042,0x774956,0x352235],cap:0x78434f,cliff:0x341e2c,sky:0x2a111c,ambient:0xf5d3dc,ground:0x6a2844,sun:0xffc5b3,base:-11,style:'heart',band:[[-33,9,11],[-19,8,13],[18,8,12],[33,10,13]],width:8,exp:4.8,slope:2.5,pads:[3,2,2,3,2,3],pools:[[27,-54,13,5],[-27,54,12,5],[55,-9,4.6,8],[-56,14,4.5,7]],motif:'fang',amount:24},
 {floor:[0x57565a,0x817b78,0x39353b],cap:0x827c78,cliff:0x423d40,sky:0x302d30,ambient:0xe4dfe0,ground:0x584344,sun:0xf4ddc0,base:-9,style:'ash',band:[[-39,18,6],[-9,17,9],[19,20,5.5]],width:11,exp:3.0,slope:1.5,pads:[1,2,1,1,1,2],pools:[[55,-12,3.8,5.5],[-55,14,3.8,6],[-22,-55,5,3.1]],motif:'cinders',amount:26},
 {floor:[0x414052,0x5a5969,0x262431],cap:0x484653,cliff:0x201e29,sky:0x15121e,ambient:0xdedaf8,ground:0x422653,sun:0xeee0f8,base:-13,style:'obsidian',band:[[-37,7,13],[-20,8,16],[-4,5,11],[9,6,14],[27,9,16]],width:7,exp:7.0,slope:3.4,pads:[3,2,3,2,3,2],pools:[[55,-12,4.7,9],[-55,14,4.7,10],[-25,-55,12,4],[26,55,12,4]],motif:'glass',amount:32},
 {floor:[0x5a393d,0x86534b,0x391e26],cap:0x87564a,cliff:0x43262b,sky:0x30151a,ambient:0xffd2c6,ground:0x66262c,sun:0xffd3b0,base:-12,style:'prison',band:[[-30,16,12],[-7,10,11],[16,10,12],[37,13,14]],width:8,exp:7,slope:2.7,pads:[2,3,2,3,3,2],pools:[[29,-54,13,5.3],[-29,54,13,5.3],[55,-13,4.8,9],[-55,13,4.8,8]],motif:'iron',amount:25},
 {floor:[0x443d63,0x645a82,0x292241],cap:0x655782,cliff:0x28213d,sky:0x100d20,ambient:0xcfd4ff,ground:0x362864,sun:0xe4d9ff,base:-15,style:'void',band:[[-36,8,13],[-17,7,8],[1,7,13],[21,9,10],[40,7,14]],width:7,exp:5.5,slope:3.3,pads:[3,2,3,2,2,3],pools:[[56,-13,5,10],[-55,13,5,11],[28,-55,12,5.5],[-28,55,12,5.5],[55,38,4,6],[-55,-38,4,6]],motif:'rift',amount:23},
 {floor:[0x534044,0x815447,0x311c22],cap:0x925741,cliff:0x3c1f24,sky:0x2b100e,ambient:0xffd4b2,ground:0x822b13,sun:0xffd5a0,base:-14,style:'inferno',band:[[-36,14,16],[-14,11,14],[14,11,15],[34,15,17]],width:10,exp:6.4,slope:3.0,pads:[3,3,3,3,2,3],pools:[[55,-12,5.6,11],[54,0,4,8],[-55,13,5.8,13],[-27,54,14,5.6],[27,-54,14,5.6],[28,55,10,4],[-28,-55,10,4]],motif:'infernal',amount:34}
];
const abyssLandscapeFor=d=>abyssLandscapeStyles[Math.max(0,Math.min(9,Math.floor(+d||1)-1))];
function abyssBattlefieldColor(T,depth,x,z,S=2){
 const art=abyssLandscapeFor(depth),u=x/S,v=z/S;
 const clamp=x=>Math.max(0,Math.min(1,x)),a=.5+.5*Math.sin(u*.31+Math.cos(v*.35+depth)*1.45)*Math.cos(v*.29+u*.16);
 const grain=.5+.5*Math.sin(u*2.59+v*3.12+depth*7.19),m=.5+.5*Math.sin(u*.16+v*.21+Math.sin(v*.27+depth)*1.6);
 let c=new T.Color(art.floor[0]).lerp(new T.Color(art.floor[1]),clamp(.20+.58*a+.13*grain)),stain=new T.Color(art.floor[2]);
 let patch=0;
 if(depth===1)patch=.16+.33*(.5+.5*Math.cos(u*.54)*Math.sin(v*.42));
 if(depth===2)patch=.14+.39*Math.pow(.5+.5*Math.sin(v*.58+Math.sin(u*.42)),3);
 if(depth===3)patch=.19+.39*Math.pow(.5+.5*Math.sin(u*.43+v*.38+Math.cos(u*.21)),3);
 if(depth===4)patch=.14+.48*Math.pow(m,2.4);
 if(depth===5)patch=.20+.47*Math.pow(.5+.5*Math.sin(v*.24-u*.37+Math.cos(v*.3)),2.5);
 if(depth===6)patch=.10+.44*Math.pow(.5+.5*Math.sin(u*.23+v*.31+Math.sin(v*.30)),4);
 if(depth===7)patch=.12+.41*Math.pow(.5+.5*Math.sin(u*.51-v*.23+Math.cos(v*.61)),3);
 if(depth===8)patch=.12+.42*Math.pow(.5+.5*Math.cos(v*.32)*Math.sin(u*.22+v*.13),2);
 if(depth===9)patch=.18+.50*Math.pow(.5+.5*Math.sin(Math.hypot(u*.86,v)*.60+Math.atan2(v,u)*2),3);
 if(depth===10)patch=.14+.48*Math.pow(m,2.1);
 return c.lerp(stain,patch).multiplyScalar(.92+.14*grain);
}


// Substantial landmarks for each biome. They are anchored to sampled terrain
// on the exterior ledges; all instances stay well beyond the 41x41 build grid.
// Each floor uses the same efficient instanced primitive/material vocabulary.
// Procedural animated lava / abyssal energy. Coordinates are local terrain
// units rather than tile UVs, so the pattern flows across the square tiles
// and down waterfall faces without visible texture seams or extra assets.
function createAbyssLiquidMaterial(T,accent,molten=true,depth=0){
 const tint=new T.Color(accent);
 return new T.ShaderMaterial({side:T.DoubleSide,vertexColors:true,uniforms:{tint:{value:tint},time:{value:0},molten:{value:molten?1:0},depth:{value:depth}},
 vertexShader:`
 varying vec3 vP; varying vec3 vN;
 void main(){
  vec4 p=vec4(position,1.);vec3 n=normal;
  #ifdef USE_INSTANCING
  p=instanceMatrix*p;n=mat3(instanceMatrix)*n;
  #endif
  vP=p.xyz;vN=normalize(n);
  gl_Position=projectionMatrix*modelViewMatrix*p;
 }`,
 fragmentShader:`
 uniform vec3 tint;uniform float time;uniform float molten;uniform float depth;
 varying vec3 vP;varying vec3 vN;
 vec2 hash2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x),u.y);}
 // The first and second closest moving cells give a naturally broken,
 // dark crust with branching bright molten seams.
 vec2 cells(vec2 p){
  vec2 ip=floor(p),fp=fract(p);float d1=9.,d2=9.,seed=0.;
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
   vec2 g=vec2(float(i),float(j)),h=hash2(ip+g),o=.5+.42*sin(6.283*h+time*.33);
   vec2 v=g+o-fp;float d=dot(v,v);
   if(d<d1){d2=d1;d1=d;seed=h.x;}else if(d<d2){d2=d;}
  }
  return vec2(sqrt(d2)-sqrt(d1),seed);
 }
 void main(){
  bool wall=abs(vN.y)<.5;
  vec2 p=wall?vec2(abs(vN.x)>.5?vP.z:vP.x,vP.y):vP.xz;
  // On a fall the pattern travels downward. Tops use a slower drifting flow.
  vec2 drift=wall?vec2(.04*time,.95*time):vec2(.16*time,-.105*time);
  vec2 q=p*(wall?vec2(.92,.33):vec2(.69,.69))+drift;
  float n=noise(q*1.8+vec2(time*.09,-time*.06));
  vec3 c;
  if(molten>.5){
   q+=vec2(noise(q*.83),noise(q*.83+5.7))*.58;
   vec2 v=cells(q);float edge=1.-smoothstep(.025,.20,v.x),core=1.-smoothstep(.018,.065,v.x);
   float fluid=smoothstep(.29,.76,n);float crust=smoothstep(.14,.34,v.x)*(.35+.36*v.y);
   // Relative brightness is HDR; hot yellow and orange are distinct from
   // the cooling dark red skin and near-black basalt rafts.
   vec3 cool=vec3(.055,.013,.007),red=vec3(.64,.065,.009),orange=vec3(2.0,.31,.018),yellow=vec3(3.4,1.36,.105);
   c=mix(red,orange,fluid*.88);
   c=mix(c,cool,crust);
   c=mix(c,orange,edge*.72);c=mix(c,yellow,core*.98);
   if(wall){float streak=pow(.5+.5*sin(p.x*9.+noise(q*2.)*5.+sin(p.y*.6+time*1.6)),5.);c+=vec3(.60,.12,.018)*streak*(.5+.5*fluid);}
   // A sparse moving fleck/bubble highlights the liquid, not the rock.
   float bubble=pow(max(0.,1.-length(fract(q*2.3)-.5)*2.8),6.)*step(.83,hash(floor(q*2.3)));
   c+=vec3(1.8,.63,.07)*bubble*(.5+.5*sin(time*1.7+v.y*6.283));
  }else{
   // Non-volcanic floors retain spectral pools, with ribbons of flowing light.
   float ripple=pow(.5+.5*sin(q.x*3.+q.y*2.+noise(q*1.8)*5.-time*.35),5.);
   float w=pow(.5+.5*sin(q.x*4.1-q.y*2.8+noise(q)*6.+time*.38),7.);
   if(depth>8.5&&depth<9.5){
    // Deep rift: black-violet space, soft spectral wisps rather than a
    // bright solid purple waterfall. Accent highlights only the currents.
    c=mix(vec3(.013,.008,.035),tint*.44,pow(n,2.0)) + tint*(.28*ripple+.18*w);
   }else if(depth>1.5&&depth<2.5){
    c=tint*(.08+.48*n+.36*ripple)+mix(tint,vec3(.44,.85,.2),.35)*w*.32;
   }else if(depth>0.5&&depth<1.5){
    c=tint*(.14+.38*n+.24*ripple)+tint*w*.22;
   }else{
    c=tint*(.20+.56*n+.38*ripple)+mix(tint,vec3(1.),.16)*w*.32;
   }
  }
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`});
}

function abyssDepthLandmarks(T,{parent,theme,depth,ground,half,worldHalf}){
 const g=new T.Group();g.name='Abyss B'+depth+' · '+theme.name+' · exterior landmarks';parent.add(g);
 let seed=92731+depth*1927;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296},R=(a,b)=>a+(b-a)*random(),pick=a=>a[Math.floor(random()*a.length)];
 const accent=new T.Color(theme.accent),stone=new T.Color(theme.slate),dark=new T.Color(theme.dark),pale=stone.clone().lerp(new T.Color(0xc5b9aa),.60),muted=stone.clone().multiplyScalar(.76),white=accent.clone().lerp(new T.Color(0xffe9c4),.62),basalt=new T.Color(0x28242e);
 const geometries={box:new T.BoxGeometry(1,1,1),rock:new T.DodecahedronGeometry(1,0),hex:new T.CylinderGeometry(.84,1,1,6),pyramid:new T.ConeGeometry(1,1,4),spire:new T.ConeGeometry(1,1,6),gem:new T.OctahedronGeometry(1,0),ring:new T.TorusGeometry(1,.105,5,28),sphere:new T.IcosahedronGeometry(1,1)};
 const batches=new Map(),dummy=new T.Object3D(),solid=new T.MeshStandardMaterial({color:0xffffff,roughness:.92,flatShading:true}),lit=new T.MeshStandardMaterial({color:0xffffff,emissive:accent,emissiveIntensity:.64,roughness:.58,flatShading:true});
 const lavaMat=depth===4?createAbyssLiquidMaterial(T,theme.accent,true):null;
 let cx=0,cz=0,cy=0,yaw=0,variant=1;
 function put(kind,c,x,y,z,w,h,d,ry=0,rz=0,rx=0,em=false){
  const geo=geometries[kind],key=kind+'_'+String(em),b=batches.get(key)||{geo,em,rows:[]};batches.set(key,b);
  const wx=cx+(Math.cos(yaw)*x+Math.sin(yaw)*z)*variant,wz=cz+(-Math.sin(yaw)*x+Math.cos(yaw)*z)*variant;
  dummy.position.set(wx,cy+y*variant,wz);dummy.rotation.set(rx,ry,rz);dummy.rotateOnWorldAxis(new T.Vector3(0,1,0),yaw);dummy.scale.set(w*variant,h*variant,d*variant);dummy.updateMatrix();
  // Even the largest setpieces are bounded by the playable square.
  b.rows.push({matrix:dummy.matrix.clone(),color:new T.Color(c)});
 }
 const box=(c,x,y,z,w,h,d,ry=0,rz=0)=>put('box',c,x,y+h/2,z,w,h,d,ry,rz);
 const rune=(x,y,z,w,h,d,ry=0)=>put('box',accent,x,y+h/2,z,w,h,d,ry,0,0,true);
 const rock=(x,y,z,w,h,d,c=stone,ry=0)=>put('rock',c,x,y+h*.38,z,w,h*.62,d,ry);
 function beam(c,a,b,w,d,em=false){
  const p=new T.Vector3(...a),q=new T.Vector3(...b),v=q.clone().sub(p),mid=p.add(q).multiplyScalar(.5);
  const rot=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize()),e=new T.Euler().setFromQuaternion(rot);
  put('box',c,mid.x,mid.y,mid.z,w,v.length(),d,e.y,e.z,e.x,em);
 }
 function pedestal(w,d,h=.9){box(dark,0,-2.6,0,w,2.6+h,d);box(stone,0,h-.13,0,w+.16,.22,d+.16);box(muted,0,h+.09,0,w-.45,.22,d-.45);}
 function column(x,z,y,h,r=.65,c=stone,top=true){put('hex',muted,x,y+.23,z,r*1.35,.46,r*1.35);put('hex',c,x,y+h*.51+.26,z,r,h,r);for(let k=1;k<Math.floor(h/1.2);k++)put('hex',dark,x,y+k*1.2,z,r*1.02,.08,r*1.02);if(top){put('hex',pale,x,y+h+.48,z,r*1.27,.44,r*1.27);put('hex',muted,x,y+h+.78,z,r*1.08,.23,r*1.08)}}
 function crystal(x,y,z,w,h,tilt=0){
  rock(x,y,z,w*1.18,.8,w*1.05,dark);put('hex',accent,x,y+h*.35,z,w,h*.70,w,0,tilt,0,true);put('spire',white,x,y+h*.85,z,w,h*.48,w,0,tilt,0,true);
 }
 function arch(x,z,y,w,h,c=pale){
  const r=w*.38,spring=h*.54;
  for(const s of [-1,1]){for(let j=0;j<Math.ceil(spring/.65);j++)box(j%3?c:stone,x+s*r,y+j*.62,z,.92,.59,1.2);}
  for(let i=0;i<11;i++){const a=(i+.5)*Math.PI/11;put('box',i===5?pale:c,x+r*Math.cos(a),y+spring+r*Math.sin(a),z,.68,.88,1.24,0,a-Math.PI/2)}
 }
 function brazier(x,y,z){column(x,z,y,.65,.36,muted);put('hex',dark,x,y+1.25,z,.57,.32,.57);put('gem',accent,x,y+1.65,z,.35,.60,.35,0,.11,0,true);}
 function lavaPool(y,r=3.5){
  put('hex',basalt,0,y+.05,0,r+.75,.50,r+.75,Math.PI/6);
  put('hex',accent,0,y+.35,0,r,.16,r,Math.PI/6,0,0,'lava');
  for(let j=0;j<9;j++){const a=j*Math.PI*2/9;rock(Math.cos(a)*(r+.2),y+.28,Math.sin(a)*(r+.2),R(.58,1.05),R(.46,.95),R(.52,.93),pick([basalt,dark,muted]),a)}
  for(let j=0;j<9;j++){const a=R(0,6.28),rr=R(r*.70,r*.89);rock(Math.cos(a)*rr,y+.42,Math.sin(a)*rr,R(.19,.45),R(.18,.38),R(.22,.49),basalt,a)}
 }
 // Four corner setpieces and two side landmarks. Even on the shortest
 // rim, their radius never overlaps the level playable area or objectives.
 const sites=[[-50,-50],[50,-50],[-50,50],[50,50],[-50,-26],[50,26]];
 for(let i=0;i<sites.length;i++){
  [cx,cz]=sites[i];variant=i<4?[1.12,.71,.94,.65][(i+depth)%4]:[.85,.72][(i+depth)%2];yaw=Math.atan2(-cx,-cz)+.12*Math.sin(i*2.1+depth);const ySamples=[ground(cx,cz),ground(cx-3,cz),ground(cx+3,cz),ground(cx,cz-3),ground(cx,cz+3)];cy=Math.max(...ySamples)-.22;
  const corner=i<4,style=theme.style;
  // varied dark rock skirts connect masonry to the existing low-poly cliff.
  for(let k=0;k<8;k++){const a=k*Math.PI/4+R(-.2,.2),r=R(3.5,4.5);box(pick([stone,dark,muted]),Math.cos(a)*r,-1.25,Math.sin(a)*r,R(.9,1.65),R(1.3,2.5),R(.9,1.65),0);}
  if(style==='crypt'){
   // Mossy ruined mausoleums with graves, broken colonnades and violet braziers.
   pedestal(8.0,6.7,.55);
   box(stone,0,.80,-.8,5.7,3.0,3.3);box(dark,0,.83,.93,2.4,2.9,.17);arch(0,1.12,.85,3.3,2.9,pale);
   put('pyramid',muted,0,5.0,-.8,4.55,2.45,3.0,Math.PI/4);
   box(pale,0,3.78,-.8,6.1,.32,3.68);
   for(const ss of [-1,1]){column(ss*2.75,.9,.8,2.8,.37,pale);brazier(ss*3.0,.78,2.8);for(let k=0;k<2;k++){
    const xx=ss*(1.8+k*1.3),zz=2.1+k*.40;box(muted,xx,.78,zz,.92,.27,1.16);box(stone,xx,1.05,zz-.40,.58,1.02,.25);box(pale,xx,2.05,zz-.40,.71,.22,.32);
   }}
  }else if(style==='catacombs'){
   pedestal(8.1,7.1,.55);box(dark,0,.76,-1.1,7.4,4.75,3.1);
   for(let k=0;k<4;k++)box(stone,0,5.51+k*.55,-1.15,7.7-k*1.35,.55,3.45-k*.40);
   for(let k=-1;k<=1;k++){const xx=k*2.23;box(0x141e25,xx,.88,.58,1.52,2.6,.10);arch(xx,.72,.86,2.05,2.55,pale);rune(xx,3.85,.61,.44,.28,.08);}
   for(const ss of [-1,1]){column(ss*3.75,1.05,.8,4.1,.46,muted);brazier(ss*2.65,.82,2.75);}
   for(let k=0;k<5;k++){box(stone,0,.08+k*.13,3.4-k*.47,3.95,.55, .48);}
  }else if(style==='crystal'){
   // Tall asymmetric crystal forests embedded in fractured rock.
   for(let k=0;k<7;k++){const a=k*2.399,rr=k?R(1.25,3.6):0;crystal(Math.cos(a)*rr,-.15,Math.sin(a)*rr,k?R(.43,.92):1.50,k?R(2.5,6.6):9.1,R(-.20,.20));}
   for(let k=0;k<6;k++)rock(R(-3.5,3.5),-.1,R(-3.5,3.5),R(.55,1.3),R(.4,1.3),R(.55,1.1),dark);
  }else if(style==='lava'){
   // Jagged volcanic caldera, lava pool and basalt fissures.
   lavaPool(.35,3.6);
   for(let j=0;j<10;j++){const a=j*6.28/10,xx=Math.cos(a)*3.25,zz=Math.sin(a)*3.25;if(Math.cos(a)>.55)continue;const h=R(2.3,6.5);
    put('hex',basalt,xx,h*.45,zz,R(.68,1.24),h,R(.68,1.24),a);put('spire',muted,xx,h*.94,zz,.76,1.5,.75,a, R(-.2,.2));rune(xx,h*.52,zz+.85,.13,h*.45,.06);
   }
   for(let k=0;k<4;k++){const z=2.2+k*.91;box(dark,0,.0,z,2.0,.55,1.0);rune(0,.56,z,1.28,.11,1.0);}
  }else if(style==='heart'){
   pedestal(7.7,7.6,.58);put('hex',muted,0,1.02,0,2.8,.60,2.8,Math.PI/6);put('gem',accent,0,4.6,0,1.9,3.2,1.7,0,0,0,true);put('gem',white,0,4.5,0,.75,1.55,.73,Math.PI/4,0,0,true);
   for(let j=0;j<6;j++){const a=j*Math.PI/3,xx=Math.cos(a),zz=Math.sin(a);rock(xx*3.1,.5,zz*3.1,1.05,2.25,1.05,dark,a);beam(dark,[xx*3.0,1.2,zz*3.0],[xx*2.05,4.0,zz*2.05],.72,.74);beam(stone,[xx*2.05,4.0,zz*2.05],[xx*.85,7.1,zz*.85],.59,.67);rune(xx*3.25,1.20,zz*3.25,.28,.90,.28);}
   put('ring',accent,0,3.9,0,2.98,2.98,2.98,0,0,-Math.PI/2,true);
  }else if(style==='ash'){
   // Pale broken temple, fallen lintels, ash-covered rubble and amber lamps.
   pedestal(8.5,6.6,.47);
   for(const ss of [-1,1])for(let k=0;k<3;k++){let xx=ss*2.9,zz=-2.1+k*2.05,h=k===1&&!corner?2.0:R(3.5,5.6);column(xx,zz,.75,h,.53,pale,k!==2);if(k%2===0)brazier(xx*.69,.77,zz);}
   box(pale,0,5.18,-2.06,7.1,.48,1.38);box(muted,0,5.65,-2.06,6.8,.27,1.27);
   beam(pale,[-2.0,1.0,1.25],[.7,1.65,2.85],.92,.80);
   for(let k=0;k<9;k++)rock(R(-3.4,3.4),.6,R(-2.8,2.8),R(.36,.82),R(.32,1.12),R(.36,.8),pick([pale,stone,muted]));
  }else if(style==='obsidian'){
   // Vertical dark volcanic glass blades and violet veins, not round crystals.
   for(let k=0;k<8;k++){const a=k*2.399,rr=k?R(1.25,3.6):0,xx=Math.cos(a)*rr,zz=Math.sin(a)*rr,h=k?R(3,8.1):11.1,w=k?R(.60,1.05):1.38,lean=R(-.17,.17);
    put('hex',pick([basalt,dark,muted]),xx,h*.39,zz,w,h*.78,w,a,lean);put('spire',dark,xx,h*.91,zz,w,h*.40,w,a,lean);put('box',accent,xx,h*.40,zz+w*.85,.13,h*.52,.06,a,lean,0,true);rock(xx,-.10,zz,w*1.22,.8,w*1.22,dark,a);
   }
  }else if(style==='prison'){
   // Crimson penal ruins: heavy cells and iron bars, no gore.
   pedestal(8.2,6.9,.60);
   for(const ss of [-1,1]){column(ss*3.15,-2.5,.87,5.1,.58,basalt);column(ss*3.15,2.4,.87,5.1,.58,basalt);box(muted,ss*3.15,6.3,0,1.5,.44,5.8);put('spire',dark,ss*3.15,7.27,0,.80,1.53,.80);}
   for(let k=-3;k<=3;k++){box(basalt,k*.77,.89,-2.35,.19,4.6,.21);if(k!==0)box(basalt,k*.77,.89,2.35,.19,4.6,.21);}
   for(let k=0;k<5;k++)for(const ss of [-1,1])box(basalt,ss*3.0,.88,-1.77+k*.86,.19,4.6,.21);
   box(stone,0,5.5,0,6.6,.44,5.5);box(dark,0,5.93,0,6.0,.35,4.8);
   put('gem',accent,0,2.82,0,.88,1.45,.89,0,0,0,true);for(const ss of [-1,1])brazier(ss*3,.83,3.1);
  }else if(style==='void'){
   // Floating angular slabs, unstable cosmic rings and a suspended crystal.
   put('hex',dark,0,.15,0,3.45,.65,3.45,Math.PI/6);
   for(let j=0;j<3;j++){const a=j*2.1;put('rock',stone,Math.cos(a)*1.4,2.8+j*.42,Math.sin(a)*1.4,1.46,1.18,1.45,a,.20);put('gem',accent,Math.cos(a)*1.4,4.6+j*.42,Math.sin(a)*1.4,.56,1.1,.56,a,0,0,true);}
   put('gem',accent,0,6.7,0,1.38,2.9,1.38,Math.PI/4,.14,0,true);
   put('ring',pale,0,6.4,0,3.4,3.4,3.4,.55,.54,.8,true);
   put('ring',accent,0,6.4,0,3.05,3.05,3.05,1.82,-.55,.57,true);
   for(let j=0;j<9;j++){const a=j*2.4,rr=R(2.9,4.3);put('rock',stone,Math.cos(a)*rr,R(2.1,5.2),Math.sin(a)*rr,R(.32,.62),R(.35,.8),R(.32,.62),a,.3)}
  }else{
   // Final depth: imposing twin pointed infernal towers, furnace and fire.
   pedestal(8.4,7.6,.63);
   for(const ss of [-1,1]){
    const xx=ss*2.75;
    put('hex',dark,xx,3.65,-1.1,1.65,5.7,1.65);put('hex',stone,xx,6.48,-1.1,1.89,.40,1.89);put('spire',basalt,xx,8.80,-1.1,1.42,4.1,1.42);
    put('gem',accent,xx,11.0,-1.1,.39,.76,.39,0,0,0,true);rune(xx,2.0,.52,.28,3.8,.08);brazier(xx,.85,2.6);
   }
   box(dark,0,.85,-1.15,4.4,4.7,2.7);box(0x180d14,0,.88,.27,2.5,2.7,.18);arch(0,.43,.87,3.3,3.2,stone);rune(0,1.2,.36,1.35,2.3,.10);
   put('pyramid',basalt,0,6.65,-1.15,3.45,2.1,2.55,Math.PI/4);put('gem',accent,0,8.1,-1.15,.7,1.55,.7,0,0,0,true);
   for(let k=0;k<5;k++)rune(0,.79,1.45+k*.46,1.45,.07,.47);
  }
 }
 for(const {geo,em,rows} of batches.values()){
  const mesh=new T.InstancedMesh(geo,em==='lava'?lavaMat:em?lit:solid,rows.length);mesh.castShadow=!em;mesh.receiveShadow=true;rows.forEach((p,i)=>{mesh.setMatrixAt(i,p.matrix);mesh.setColorAt(i,p.color)});mesh.computeBoundingBox();g.add(mesh);
 }
 g.userData.lavaMaterial=lavaMat;return g;
}
// Squared, stratified terrain in the same exposed-face / block-top vocabulary
// as the Aetheris overworld. The original 41×41 battlefield is exactly flat.
// Paint deep fractured obsidian into the flat play surface with shaped,
 // tapered, branching ribbons. These are render-only: never alter the grid,
 // pathfinder, costs, raycast plane, terrace heights or tower placement.
function buildAbyssGroundFissures(T,{parent,theme,depth,half,S}){
 const root=new T.Group();root.name='Abyss · flat obsidian fault network';parent.add(root);
 let seed=90173+depth*15361;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296},R=(a,b)=>a+(b-a)*rand();
 const accent=new T.Color(theme.accent),dark=new T.Color(theme.dark),slate=new T.Color(theme.slate),black=dark.clone().lerp(new T.Color(0x090810),.76),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const layers={fracture:{p:[],c:[]},seam:{p:[],c:[]},facets:{p:[],c:[]},edgeGlow:{p:[],c:[]}};
 // Use a built-in unlit vertex-alpha material, not a fragile thin custom
 // shader or full-screen bloom. Black crack interiors remain visible.
 const glowTint=depth===7?new T.Color('#be42ff'):accent.clone().lerp(new T.Color(0xffffff),.06);
 const settings=[
  {count:3,width:.64,glow:.55,branch:1},{count:4,width:.75,glow:.68,branch:1},
  {count:5,width:.95,glow:.92,branch:2},{count:5,width:1.12,glow:1.10,branch:2},
  {count:5,width:1.10,glow:1.12,branch:2},{count:4,width:.72,glow:.56,branch:1},
  {count:6,width:1.30,glow:1.0,branch:2},{count:6,width:1.22,glow:1.18,branch:2},
  {count:6,width:1.36,glow:1.02,branch:2},{count:7,width:1.46,glow:1.28,branch:2}
 ][depth-1];
 // A bounded interior margin keeps the fault network from protruding
 // past the exact square battlefield. Entrances and keep approaches stay clean.
 const extent=half-S*.65;
 const bounded=(x,z)=>Math.abs(x)<extent&&Math.abs(z)<extent&&!(Math.abs(z)>half-5*S&&Math.abs(x)<4*S);
 function triangle(g,a,b,c,y,col){for(const p of [a,b,c]){g.p.push(p[0],y,p[1]);g.c.push(col.r,col.g,col.b)}}
 function quad(g,a,b,c,d,y,col){triangle(g,a,b,c,y,col);triangle(g,a,c,d,y,col)}
 // Mitered offset at each vertex means there are no visible gaps or round
 // rope-like joins, with varying thickness to resemble broken stone.
 function offset(points,i,w,sign){
  const a=points[Math.max(0,i-1)],p=points[i],b=points[Math.min(i+1,points.length-1)];
  const d1=new T.Vector2(p[0]-a[0],p[1]-a[1]),d2=new T.Vector2(b[0]-p[0],b[1]-p[1]);
  if(d1.lengthSq()<1e-8)d1.copy(d2);if(d2.lengthSq()<1e-8)d2.copy(d1);d1.normalize();d2.normalize();
  const n1=new T.Vector2(-d1.y,d1.x),n2=new T.Vector2(-d2.y,d2.x),m=n1.clone().add(n2).normalize();
  const k=Math.min(1.65,1/Math.max(.4,Math.abs(m.dot(n2))));return [clamp(p[0]+m.x*w*k*sign,-half+.04,half-.04),clamp(p[1]+m.y*w*k*sign,-half+.04,half-.04)];
 }
 const networks=[];
 function fault(start,angle,length,width,branch=false){
  let pts=[start],heading=angle;
  const n=Math.max(4,Math.floor(length/R(2.3,3.25))),step=length/n;
  for(let i=1;i<=n;i++){
   // Short angular doglegs, biased toward the fissure's original heading.
   heading=angle+Math.sin(i*1.89+depth)*R(.18,.53)+R(-.42,.42);
   const p=pts[pts.length-1],q=[p[0]+Math.cos(heading)*step*R(.74,1.18),p[1]+Math.sin(heading)*step*R(.76,1.20)];
   if(!bounded(...q))break;pts.push(q);
  }
  if(pts.length<3)return;
  const widths=pts.map((p,i)=>width*R(.69,1.30)*Math.max(.06,Math.sin(Math.PI*(i+.38)/(pts.length-.2))**.62));
  // Branches begin at the body of the first crack; they narrow toward fine tips.
  widths[0]=width*(branch?.65:.84);
  const cols=[
   ['fracture',.037,1.35,black.clone().lerp(slate,.28)],
   ['seam',.042,.91,black],
   ['hot',.047,.30,accent.clone().lerp(black,.43)],
   ['core',.052,.105,accent.clone().lerp(new T.Color(0xfff4d5),.10)]
  ];
  for(const [name,y,mul,col] of cols){
   for(let i=0;i<pts.length-1;i++){
    const a=offset(pts,i,widths[i]*mul,-1),b=offset(pts,i,widths[i]*mul,1),c=offset(pts,i+1,widths[i+1]*mul,1),d=offset(pts,i+1,widths[i+1]*mul,-1);
    // Consume the original random sequence so fissure paths, widths and
    // splinters stay exactly where they were in V37.
    const tone=name==='core'&&i%5===3?.66:R(.84,1.11);
    if(layers[name])quad(layers[name],a,b,c,d,y,col.clone().multiplyScalar(tone));
   }
  }
  // A few angular obsidian splinters remain flush with the floor alongside
  // the fault; small asymmetric triangles make the fracture look natural.
  for(let i=1;i<pts.length-1;i++){
   if(rand()<.22)continue;
   for(const sign of [-1,1]){
    if(rand()<.34)continue;
    const a=offset(pts,i,widths[i]*.85,sign),b=offset(pts,i+1,widths[i+1]*.80,sign),tip=offset(pts,i,widths[i]*R(1.5,2.7),sign);
    if(bounded(...tip))triangle(layers.facets,a,b,tip,.036,slate.clone().lerp(black,R(.38,.73)));
   }
  }
  // Glow emanates from the jagged lips, leaving the wide interior dark.
  // The strongest saturated band hugs the seam; its transparent gradient
  // extends onto nearby stone. Draw above the fracture/grid but below the
  // route guides (native y=.125) and scene objects.
  const profile=[[.79,0],[.94,.86],[1.06,1],[1.23,.46],[1.49,.18],[1.80,.05],[2.12,0]];
  const light=layers.edgeGlow,vertex=(v,alpha)=>{light.p.push(v[0],.106,v[1]);light.c.push(glowTint.r,glowTint.g,glowTint.b,alpha)};
  for(const sign of [-1,1])for(let i=0;i<pts.length-1;i++){
    // Small, deterministic variation in the lip brightness, without gaps.
    const aTone=.79+.21*(.5+.5*Math.sin(i*2.17+pts[i][0]*.24+depth));
    const bTone=.79+.21*(.5+.5*Math.sin((i+1)*2.17+pts[i+1][0]*.24+depth));
    for(let k=0;k<profile.length-1;k++){
      const [r1,a1]=profile[k],[r2,a2]=profile[k+1];
      const a=offset(pts,i,widths[i]*r1,sign),b=offset(pts,i,widths[i]*r2,sign),c=offset(pts,i+1,widths[i+1]*r2,sign),d=offset(pts,i+1,widths[i+1]*r1,sign);
      vertex(a,a1*aTone);vertex(b,a2*aTone);vertex(c,a2*bTone);vertex(a,a1*aTone);vertex(c,a2*bTone);vertex(d,a1*bTone);
    }
  }
  networks.push({points:pts,width,branch});
  if(!branch){
   for(let k=0;k<settings.branch;k++){
    const i=Math.min(pts.length-2,Math.max(1,Math.floor(pts.length*(k===0?R(.26,.46):R(.57,.75)))));
    const p=pts[i],q=pts[i+1],a=Math.atan2(q[1]-p[1],q[0]-p[0]),side=k===0?(rand()<.5?-1:1):1;
    fault(p,a+side*R(.65,1.30),length*R(.30,.48),width*R(.35,.57),true);
   }
  }
 }
 // Distributed, independent asymmetric faults. The denser lower floors get
 // more branching fractures, but they never become mandatory routes.
 const sites=[[-.91,-.50,.06], [.91,.51,Math.PI+.10],[-.86,.48,-.24],[.87,-.50,Math.PI+.28],[-.48,-.89,1.14],[.49,.89,-1.98],[.23,-.88,1.73]];
 // Rotate which banks are active per depth, maintaining varied silhouettes.
 for(let i=0;i<settings.count;i++){
  const [x,z,a]=sites[(i+(depth%2?0:2))%sites.length];
  const start=Math.abs(x)>Math.abs(z)?[Math.sign(x)*(half-.23),z*extent+R(-1.0,1.0)]:[x*extent+R(-1.0,1.0),Math.sign(z)*(half-.23)];
  fault(start,a+R(-.20,.20),R(24,37)+(depth>=7?R(4,7):0),settings.width*R(.78,1.10));
 }
 // Four lightweight render batches. The luminous edge gradient is a
 // standard Three.js material with explicit vertex alpha, not lit stone.
 const materials={
  facets:new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.94,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),
  fracture:new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.94,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),
  seam:new T.MeshBasicMaterial({color:black,side:T.DoubleSide,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),
  edgeGlow:new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,depthTest:true,blending:T.AdditiveBlending,toneMapped:false,opacity:.52,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-3})
 };
 for(const key of ['facets','fracture','seam','edgeGlow']){
  const g=layers[key],geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(g.p,3));geometry.setAttribute('color',new T.Float32BufferAttribute(g.c,key==='edgeGlow'?4:3));geometry.computeVertexNormals();
  const o=new T.Mesh(geometry,materials[key]);o.name='Obsidian fissures · '+key;o.castShadow=false;o.receiveShadow=key==='facets'||key==='fracture';if(key==='seam')o.renderOrder=1;if(key==='edgeGlow')o.renderOrder=1;root.add(o);
 }
 return {root,networks,tick(t){materials.edgeGlow.opacity=(.52+.045*Math.sin(t*.00135+depth*.32))*(.92+.08*Math.min(1,settings.glow))}};

}

function buildAbyssBlockTerrain(T,{parent,theme,depth,half,worldHalf,clear}){
 const root=new T.Group();root.name='Abyss · square terraced stone terrain';parent.add(root);
 const art=abyssLandscapeFor(depth),step=2,N=57,edge=57,base=art.base,rise=1.25;
 const stone=new T.Color(art.cap),dark=new T.Color(art.cliff),accent=new T.Color(theme.accent),ash=stone.clone().lerp(new T.Color(0xb6afa7),depth===6?.48:.19);
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),cells=new Map(),key=(i,j)=>j*N+i;
 let seed=10531+depth*113;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const padSites=[[-50,-50],[50,-50],[-50,50],[50,50],[-50,-26],[50,26]].map(([x,z],i)=>({x,z,h:rise*art.pads[i]}));
 // Four differently phased authored bands. Flat tops, tall basalt towers,
 // gentle ash hills, and cliff shelves have different shapes and heights.
 const hills=[],sideHeights=[[.91,.77,1.04,.72],[1.16,.92,.67,1.04],[1.17,.75,.95,.91],[1.20,.75,.84,1.02],[1.14,.80,1.0,.76],[.82,1.06,.72,.85],[1.13,.92,1.02,.71],[1.17,1.04,.72,.86],[1.12,.76,1.01,.82],[1.15,1.06,.70,.93]][depth-1];
 for(let side=0;side<4;side++){
  const sign=side<2?-1:1,alongX=side%2===0,flip=(side+depth)%2?-1:1;
  for(let k=0;k<art.band.length;k++){
   let [along,w,h]=art.band[k];along=along*flip+Math.round((rand()-.5)*4);
   const center=sign*(52.5+rand()*2.5),width=art.width*(.86+rand()*.26),peak=h*(.86+rand()*.18)*sideHeights[side];
   hills.push(alongX?{x:along,z:center,w,d:width,h:peak}:{x:center,z:along,w:width,d:w,h:peak});
  }
 }
 const pools=art.pools;
 const inside=(i,j)=>i>=0&&j>=0&&i<N&&j<N;
 function at(i,j){return inside(i,j)?cells.get(key(i,j)):null}
 const lookup=(x,z)=>at(Math.floor((x+edge)/step),Math.floor((z+edge)/step));
 function entrance(x,z){return Math.abs(x)<10.2&&Math.abs(z)>half-.5;}
 function reserved(x,z){return !clear(x,z,1.4)||entrance(x,z);}
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const x=-edge+(i+.5)*step,z=-edge+(j+.5)*step,dist=Math.max(Math.abs(x),Math.abs(z))-half,field=dist<0;
  if(field){cells.set(key(i,j),{i,j,x,z,y:0,field:true,pool:false});continue;}
  const pad=padSites.find(p=>Math.max(Math.abs(x-p.x),Math.abs(z-p.z))<=6);
  let y=0;
  for(const p of hills){
   const dx=(x-p.x)/p.w,dz=(z-p.z)/p.d,r=Math.pow(Math.abs(dx)**art.exp+Math.abs(dz)**art.exp,1/art.exp);
   const uneven=1+.095*Math.sin(x*.49+z*.32+depth)+.055*Math.cos(z*.71-x*.31);
   if(r<uneven)y=Math.max(y,p.h*clamp((1-r/uneven)*art.slope));
  }
  y*=clamp((dist-.7)/4.9);
  // Portal/keep and historical props are on level terraces; landmark foundations
  // are gently raised. No visible scenery geometry intrudes on the build grid.
  if(pad)y=pad.h;
  else if(reserved(x,z))y=0;
  const pool=!pad&&!reserved(x,z)&&dist>3&&pools.some(([a,b,w,h])=>{
   const dx=Math.abs(x-a),dz=Math.abs(z-b);
   return dx<=w&&dz<=h&&dx/w+dz/h<1.8;
  });
  if(pool)y=depth===9?-6.25:depth===7?-3.75:-2.5;else y=Math.round(y/rise)*rise;
  cells.set(key(i,j),{i,j,x,z,y,field:false,pool});
 }
 const height=(x,z)=>lookup(x,z)?.y??0,land=(x,z)=>!lookup(x,z)?.pool;
 const geo={p:[],c:[]},liquid={p:[],c:[]},edges={p:[],c:[]},shore={p:[],c:[]};
 function quad(g,a,b,c,d,col){for(const v of [a,b,c,a,c,d]){g.p.push(...v);g.c.push(col.r,col.g,col.b)}}
 function surface(g,name,material,shadow=true){
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(g.p,3));geometry.setAttribute('color',new T.Float32BufferAttribute(g.c,3));geometry.computeVertexNormals();
  const mesh=new T.Mesh(geometry,material);mesh.name=name;mesh.castShadow=shadow;mesh.receiveShadow=true;root.add(mesh);return mesh;
 }
 const colored=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide,roughness:.92});
 const molten=depth===4||depth===6||depth===8||depth===10;const wet=createAbyssLiquidMaterial(T,accent,molten,depth);
 const veinMat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,emissive:accent,emissiveIntensity:.43,roughness:.68});
 
 for(const c of cells.values()){
  const {i,j,x,z,y,field,pool}=c,l=x-step/2,r=x+step/2,n=z-step/2,f=z+step/2,tone=.87+.19*rand(),patch=.5+.5*Math.sin(x*.29+z*.31+depth)*Math.cos(z*.17-x*.21);
  const cap=stone.clone().lerp(ash,patch*(depth===6?.76:.42)).lerp(dark,Math.max(0,(1-patch)*.18)).multiplyScalar(tone);
  if(!field)quad(geo,[l,y,n],[l,y,f],[r,y,f],[r,y,n],pool?dark:cap);
  if(pool){
   const wy=depth===9?-4.9:depth===7?-2.1:-1.0,col=accent.clone().lerp(new T.Color(0x15101c),.10+.31*rand());
   quad(liquid,[l,wy,n],[l,wy,f],[r,wy,f],[r,wy,n],col);
   if(rand()<.48){rand();rand();rand();}
   // A narrow rough cooled-rock lip. Only between land/pool cells;
   // exterior openings remain available for the falling lava.
   for(const [di,dj,A,B] of [[-1,0,[l,f],[l,n]],[1,0,[r,n],[r,f]],[0,-1,[l,n],[r,n]],[0,1,[r,f],[l,f]]]){
    const other=at(i+di,j+dj);if(!other||other.pool)continue;
    const y=wy+.045,w1=.14+.14*Math.abs(Math.sin(x*2.1+z*.9)),w2=.12+.18*Math.abs(Math.cos(x*.8+z*1.3)),innerA=[A[0]-di*w1,y,A[1]-dj*w1],innerB=[B[0]-di*w2,y,B[1]-dj*w2];
    quad(shore,[A[0],y,A[1]],[B[0],y,B[1]],innerB,innerA,dark.clone().lerp(new T.Color(0x0b090a),.68));
   }
  }
  for(const [di,dj,A,B] of [[-1,0,[l,f],[l,n]],[1,0,[r,n],[r,f]],[0,-1,[l,n],[r,n]],[0,1,[r,f],[l,f]]]){
   const other=at(i+di,j+dj),bottom=other?.y??base;if(y<=bottom+.01)continue;
   // Exposed square faces are divided into masonry-sized stone strata.
   let start=bottom;
   while(start<y-.001){
    const top=Math.min(y,start+(start<0?1.65:rise)),upper=top>=y-.01,layer=Math.floor(start/rise),light=.82+.19*rand();
    const band=(layer%4+4)%4;const col=dark.clone().lerp(stone,upper?.72:depth===7?.10+.12*band:.16+.16*band).multiplyScalar(light);if((depth===4||depth===10)&&band===1)col.lerp(new T.Color(0x6c3025),.20);if(depth===9&&band===2)col.lerp(new T.Color(0x5b4777),.19);
    quad(geo,[A[0],start,A[1]],[B[0],start,B[1]],[B[0],top,B[1]],[A[0],top,A[1]],col);
    // Inlaid shallow veins on selected exterior faces; never diagonal/floating strips.
    if(!other&&start<-.5&&rand()<(depth>=7?.065:.040)){
     const u=.16+rand()*.58,v=Math.min(.91,u+.10+rand()*.15),a=[A[0]+(B[0]-A[0])*u+di*.025,A[1]+(B[1]-A[1])*u+dj*.025],b=[A[0]+(B[0]-A[0])*v+di*.025,A[1]+(B[1]-A[1])*v+dj*.025];
     quad(edges,[a[0],start+.12,a[1]],[b[0],start+.12,b[1]],[b[0],top-.1,b[1]],[a[0],top-.1,a[1]],accent.clone().multiplyScalar(.74));
    }
    start=top;
   }
   // A glowing fall where a liquid-cut channel terminates at the outer wall.
   if(pool&&!other){const waterY=depth===9?-4.9:depth===7?-2.1:-1.0;quad(liquid,[A[0]+di*.035,base+.3,A[1]+dj*.035],[B[0]+di*.035,base+.3,B[1]+dj*.035],[B[0]+di*.035,waterY,B[1]+dj*.035],[A[0]+di*.035,waterY,A[1]+dj*.035],accent.clone().multiplyScalar(.77))}
  }
 }
 // The whole square slab has a closed flat bottom; no hanging spikes.
 quad(geo,[-edge,base,-edge],[edge,base,-edge],[edge,base,edge],[-edge,base,edge],dark.clone().multiplyScalar(.5));
 const ground=surface(geo,'Square layered stone cliffs and stepped hills',colored);
 const flow=surface(liquid,'Animated flowing abyssal pools and falls',wet,false);flow.receiveShadow=false;
 const cooledLip=surface(shore,'Cooled stone shore',colored,false);
 const fissures=surface(edges,'Glowing stone inlays',veinMat,false);
 // Small square chips on dry terraces provide the readable tiled texture of
 // the normal maps; they are cheap instanced geometry and never cover a lane.
 const rows=[];
 for(const c of cells.values())if(!c.field&&!c.pool&&!reserved(c.x,c.z)&&!padSites.some(p=>Math.max(Math.abs(c.x-p.x),Math.abs(c.z-p.z))<6.5)&&rand()<.32){
  const w=.3+rand()*.75,d=.35+rand()*.70,h=.09+rand()*.35;
  rows.push([c.x+(rand()-.5)*.7,c.y+h/2,c.z+(rand()-.5)*.7,w,h,d,stone.clone().lerp(ash,.15+rand()*.45).multiplyScalar(.8+rand()*.24)]);
 }
 const chips=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({color:0xffffff,roughness:.92}),rows.length),o=new T.Object3D();
 rows.forEach(([x,y,z,w,h,d,col],i)=>{o.position.set(x,y,z);o.scale.set(w,h,d);o.updateMatrix();chips.setMatrixAt(i,o.matrix);chips.setColorAt(i,col)});chips.castShadow=true;chips.receiveShadow=true;root.add(chips);
 return {root,height,land,ground,flow,fissures,cells,padSites,art,tick(t){wet.uniforms.time.value=t*.001;veinMat.emissiveIntensity=.43+.10*Math.sin(t*.0011)}};
}

// Terrain-attached regional formations, instanced by geometry and material.
// They sit on solid stepped cells; no pillars or props on the build field.
function addAbyssRimFormations(T,{parent,terrain,theme,depth,half,clear}){
 const art=terrain.art,group=new T.Group();group.name='Abyss · '+art.motif+' formations';parent.add(group);
 const geos={block:new T.BoxGeometry(1,1,1),shard:new T.ConeGeometry(1,1,4),hex:new T.CylinderGeometry(.78,1,1,6),stone:new T.DodecahedronGeometry(1,0),gem:new T.OctahedronGeometry(1,0)};
 const mats={stone:new T.MeshStandardMaterial({color:0xffffff,flatShading:true,roughness:.9}),glow:new T.MeshStandardMaterial({color:0xffffff,emissive:new T.Color(theme.accent),emissiveIntensity:.40,roughness:.75})};
 const dark=new T.Color(art.cliff),cap=new T.Color(art.cap),bright=new T.Color(theme.accent),black=dark.clone().lerp(new T.Color(0x101016),.55),ash=cap.clone().lerp(new T.Color(0xb7a291),.36);
 const buckets=new Map(),obj=new T.Object3D(),bb=new T.Box3(),ground=terrain.height,sites=[];
 let seed=79129+depth*3291;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296},R=(a,b)=>a+(b-a)*rand();
 for(const g of Object.values(geos))g.computeBoundingBox();
 function add(kind,col,x,y,z,w,h,d,ry=0,rz=0,glow=false){
  obj.position.set(x,y,z);obj.rotation.set(0,ry,rz);obj.scale.set(w,h,d);obj.updateMatrix();bb.copy(geos[kind].boundingBox).applyMatrix4(obj.matrix);
  // Full transformed bounds are checked, not just the instance center.
  if(!(bb.min.x>=half+.20||bb.max.x<=-half-.20||bb.min.z>=half+.20||bb.max.z<=-half-.20))return;
  if(Math.max(Math.abs(bb.min.x),Math.abs(bb.max.x),Math.abs(bb.min.z),Math.abs(bb.max.z))>57.15)return;
  const key=kind+(glow?' glow':' stone'),b=buckets.get(key)||{geo:geos[kind],mat:glow?mats.glow:mats.stone,rows:[]};buckets.set(key,b);b.rows.push({matrix:obj.matrix.clone(),color:new T.Color(col)});
 }
 const available=[...terrain.cells.values()].filter(c=>!c.field&&!c.pool&&c.y>=0&&Math.max(Math.abs(c.x),Math.abs(c.z))>=46&&Math.max(Math.abs(c.x),Math.abs(c.z))<=54&&clear(c.x,c.z,1.6)&&!terrain.padSites.some(p=>Math.max(Math.abs(c.x-p.x),Math.abs(c.z-p.z))<=6.4));
 // Prefer high ridges with small clusters, leaving empty spaces to read the
 // lava channels and tiered cliffs. Density stays deliberately bounded.
 available.forEach(c=>c.priority=rand()+(c.y/18)*.30+.14*Math.sin(c.x*.4+c.z*.23+depth));
 available.sort((a,b)=>b.priority-a.priority);
 for(const c of available){
  if(sites.length>=art.amount)break;if(sites.some(p=>Math.hypot(c.x-p.x,c.z-p.z)<3.0))continue;
  sites.push(c);const {x,z,y}=c,a=R(0,6.28),d=art.motif,r=R(.60,1.0);
  const put=(kind,col,dx,dy,dz,w,h,dd,ry=a,rz=0,glow=false)=>add(kind,col,x+dx,y+dy,z+dz,w,h,dd,ry,rz,glow);
  if(d==='tombs'){
   const h=R(.9,2.6);put('block',dark,0,.17,0,1.48,.34,1.85);put('block',cap,0,h/2+.29,-.35,.72,h,.54,0,R(-.10,.10));put('block',ash,.2,.40,.46,.85,.20,1.02,0);if(rand()<.40)put('gem',bright,.5,.68,-.12,.20,.39,.20,0,0,true);
  }else if(d==='shale'){
   const h=R(1.8,4.5);put('block',dark,0,h/2,0,r,h,r*1.22,0);put('block',cap,0,h+.30,0,r*1.25,.6,r*1.52,0);put('block',black,-.58,.65,.43,.52,1.30,.57,0);if(rand()<.60)put('gem',bright,.67,.45,.56,.30,.68,.29,a,0,true);
  }else if(d==='crystal'){
   put('stone',black,0,.42,0,1.05,.66,1.15,a);for(let k=0;k<3;k++){const theta=a+k*2.09,rr=k?.64:0,hh=k?R(1.0,2.6):R(2.6,5.0),w=k?R(.30,.49):R(.62,.83);put('hex',bright,Math.cos(theta)*rr,hh*.35,Math.sin(theta)*rr,w,hh*.70,w,theta,R(-.19,.19),true);put('shard',bright,Math.cos(theta)*rr,hh*.83,Math.sin(theta)*rr,w*.91,hh*.40,w*.91,theta+Math.PI/4,0,true);}
  }else if(d==='volcano'||d==='infernal'){
   const tall=d==='infernal',h=R(tall?2.8:1.5,tall?6.8:4.3),rr=R(.54,1.0);
   put('block',black,0,h*.39,0,rr,h*.78,rr,0);put('block',dark,.34,h*.17,.53,.66,.34*h,.68,0);put('block',cap,-.14,h*.82,0,rr*1.04,.16,rr*1.04,0);put('shard',dark,0,h*.86+.55,0,rr*.77,1.35,rr*.77,Math.PI/4,.07);put('block',bright,.08,h*.45,rr*.52,.12,h*.38,.07,0,0,true);
   if(tall&&rand()<.55)put('gem',bright,0,h+.75,0,.28,.72,.28,a,0,true);
  }else if(d==='fang'){
   const h=R(2.3,4.6);put('block',dark,0,.32,0,1.55,.64,1.48,0);put('hex',black,0,h*.36,0,.57,h*.72,.63,a,-.22);put('shard',dark,-.70,h*.80,0,.61,h*.58,.67,a,-.24);put('gem',bright,.61,.62,.38,.22,.55,.22,a,0,true);
  }else if(d==='cinders'){
   const h=R(1.2,2.8);put('block',ash,0,.26,0,1.42,.52,1.36,0);put('block',black,0,h*.45,0,.25,h*.9,.33,a,-.18);put('block',dark,-.30,h*.62,0,.20,h*.53,.22,a,.67);put('block',cap,.61,.19,.35,.62,.38,.53,a);if(rand()<.7)put('gem',bright,.33,.45,.61,.19,.33,.20,a,0,true);
  }else if(d==='glass'){
   const h=R(3.5,7.4),w=R(.53,.88);put('hex',black,0,h*.40,0,w,h*.80,w,a,.04);put('shard',dark,0,h*.91,0,w,h*.37,w,a+.32,.07);put('hex',cap,.73,h*.25,.36,w*.77,h*.46,w*.7,a,-.08);put('block',bright,0,h*.39,w*.80,.075,h*.43,.075,0,0,true);
  }else if(d==='iron'){
   const h=R(2.3,4.0);put('block',dark,0,h*.5,0,.93,h,.94,0);put('block',cap,0,h-.15,0,1.16,.22,1.13,0);put('shard',black,0,h+.4,0,.77,.93,.77,Math.PI/4);put('block',black,.7,.9,.1,.14,1.8,.15,0);put('block',bright,-.47,h*.53,.21,.1,h*.24,.08,0,0,true);
  }else{
   const h=R(1.8,4.2);put('block',dark,0,.44,0,1.6,.88,1.6,0);put('block',cap,0,h*.54,0,.94,.52,.92,a,.12);put('block',black,.15,h*.70,.12,.58,.54,.51,a,.26);put('gem',bright,0,h,0,.28,.66,.28,a,.12,true);
  }
 }
 for(const [key,b] of buckets){const mesh=new T.InstancedMesh(b.geo,b.mat,b.rows.length);mesh.name=group.name+' · '+key;mesh.castShadow=b.mat===mats.stone;mesh.receiveShadow=true;b.rows.forEach((r,i)=>{mesh.setMatrixAt(i,r.matrix);mesh.setColorAt(i,r.color)});mesh.computeBoundingBox();group.add(mesh)}
 return group;
}

function buildAbyssTestScene(T,{parent,halfField:gameHalf,depth=1,layout,C:gameC,S:gameS,kitModule,camera}){
const scene=new T.Group();parent.add(scene);scene.scale.setScalar(gameHalf/41);
const {createAbyssEnvironmentKit,assembleAbyssMassifs}=kitModule;
const theme=abyssThemeFor(depth),{name,accent,slate,dark}=theme;
depth=Math.max(1,Math.min(10,Math.floor(+depth||1)));
scene.name='Abyssal Ruins · B'+depth+' '+name;
let seed=491+depth*117;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296},R=(a,b)=>a+(b-a)*rnd();
const color=new T.Color(accent),half=41,edge=58;
const stoneColors=[slate,dark,abyssLandscapeFor(depth).cap,abyssLandscapeFor(depth).cliff,'#292432'].map(c=>new T.Color(c));
function texture(){const canvas=document.createElement('canvas');canvas.width=canvas.height=512;const c=canvas.getContext('2d');c.fillStyle='#777';c.fillRect(0,0,512,512);const im=c.getImageData(0,0,512,512);for(let y=0;y<512;y++)for(let x=0;x<512;x++){let i=(y*512+x)*4,n=132+4*Math.sin(x*.12+y*.08)+9*Math.sin(x*.031-y*.067)+R(-9,9);im.data[i]=im.data[i+1]=im.data[i+2]=n;im.data[i+3]=255}c.putImageData(im,0,0);for(let i=0;i<170;i++){c.strokeStyle='rgba(20,20,20,.15)';c.lineWidth=R(.5,2);let x=R(0,512),y=R(0,512);c.beginPath();c.moveTo(x,y);for(let j=0;j<3;j++){x+=R(-10,20);y+=R(-15,15);c.lineTo(x,y)}c.stroke()}const t=new T.CanvasTexture(canvas);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;return t}const tex=texture();
const mat=(c,extra={})=>new T.MeshStandardMaterial({color:c,roughness:.92,...extra});
const masonry=mat(new T.Color(slate).lerp(new T.Color(0xa6a1aa),.42),{map:tex,bumpMap:tex,bumpScale:.15}),rockMat=mat('#ffffff',{vertexColors:true,flatShading:true}),metal=mat('#5e626e',{metalness:.45,roughness:.65}),glow=mat(accent,{emissive:accent,emissiveIntensity:1.8,roughness:.35}),black=mat('#12131a');
const geo={box:new T.BoxGeometry(1,1,1),rock:new T.DodecahedronGeometry(1,0),shard:new T.OctahedronGeometry(1,0),pillar:new T.CylinderGeometry(.82,1,1,7),spire:new T.ConeGeometry(1,1,6)};
const buckets=new Map(),dummy=new T.Object3D();function item(kind,m,x,y,z,w,h,d,ry=0,rz=0,c=null){let k=kind+'-'+m.uuid;if(!buckets.has(k))buckets.set(k,{kind,m,a:[]});buckets.get(k).a.push({x,y,z,w,h,d,ry,rz,c})}
function mesh(g,m,x,y,z,parent=scene){let o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
// Main-game Abyss terrain baseline, adapted to this standalone 41x41 preview.
const S=82/gameC,C=gameC,abyssTier=depth,halfField=half,worldHalf=half+Math.max(8*S,half*.24);
const landmarks=[[0,-48,9,6],[0,48,9,7],[-47,-8,5,6],[46,10,5,6],[-17,-46,5,5],[18,46,5,5]];
function clearOfEndpoints(x,z,p=0){return !landmarks.some(([a,b,w,h])=>Math.abs(x-a)<w+p&&Math.abs(z-b)<h+p)}
const blockTerrain=buildAbyssBlockTerrain(T,{parent:scene,theme,depth,half,worldHalf,clear:clearOfEndpoints});
const ridgeHeight=blockTerrain.height,u=S/2.6;
const rimFormations=addAbyssRimFormations(T,{parent:scene,terrain:blockTerrain,theme,depth,half,clear:clearOfEndpoints});
const floorGeo=new T.BoxGeometry(S*.9925,.18,S*.9925),floorMat=mat('#ffffff'),floor=new T.InstancedMesh(floorGeo,floorMat,C*C),tileColor=new T.Color(),dummyTile=new T.Object3D();
for(let i=0;i<C*C;i++){let x=(i%C)*S-half+S/2,z=Math.floor(i/C)*S-half+S/2;dummyTile.position.set(x,-.055,z);dummyTile.updateMatrix();floor.setMatrixAt(i,dummyTile.matrix);tileColor.copy(abyssBattlefieldColor(T,depth,x,z,S));floor.setColorAt(i,tileColor)}floor.receiveShadow=true;scene.add(floor);
const groundFissures=buildAbyssGroundFissures(T,{parent:scene,theme,depth,half,S});
const gridPts=[];for(let i=0;i<=C;i++){let x=-half+i*S;gridPts.push(x,.045,-half,x,.045,half,-half,.045,x,half,.045,x)}const grid=new T.LineSegments(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(gridPts,3)),new T.LineBasicMaterial({color:'#8f9ab2',transparent:true,opacity:.09}));scene.add(grid);
const kit=createAbyssEnvironmentKit(T,{slate,dark,accent,seed:491+depth*117}),modules=new T.Group();
function safe(x,z,p=0){return Math.max(Math.abs(x),Math.abs(z))>half+p&&Math.max(Math.abs(x),Math.abs(z))<worldHalf-p&&clearOfEndpoints(x,z,p)&&blockTerrain.land(x,z)&&!blockTerrain.padSites.some(q=>Math.max(Math.abs(x-q.x),Math.abs(z-q.z))<6.8)}
function place(kind,index,x,z,sx,sy,sz,rotation,sink=.2){const o=kit.make(kind,index);o.position.set(x,ridgeHeight(x,z)-sink,z);o.scale.set(sx,sy,sz);o.rotation.y=rotation;modules.add(o)}
// Match the main game's seeded perimeter rock distribution; add restrained crystal deposits.
for(let side=0;side<4;side++){const pos=(t,d)=>side===0?[t,-d]:side===1?[d,t]:side===2?[-t,d]:[-d,-t];for(let t=-worldHalf+2*u;t<worldHalf-2*u;t+=R(3.4,6.5)*u){const [x,z]=pos(t,half+(worldHalf-half)*R(.68,.88));if(!safe(x,z,1.4*u))continue;const h=R(.65,2.5)*u,w=R(.8,2.5)*u;place('rock',Math.floor(R(0,5)),x,z,w*1.4,h,w*1.1,R(0,6.28),.1)}
for(let t=-half;t<half;t+=R(11,16)*u){const [x,z]=pos(t,half+(worldHalf-half)*R(.28,.58));if(!safe(x,z,2.2))continue;const s=R(1.2,1.8);place('crystal',Math.floor(R(0,3)),x,z,s,s,s,R(0,6.28),.2)}}
for(const [i,x,z,s] of (depth===1||depth===6?[[0,18,46,2.6],[1,-17,-46,2.7],[2,-45,36,2.3],[0,45,-37,2.3],[1,-45,3,1.9],[2,45,-5,2.1]]:[]))if(Math.max(Math.abs(x),Math.abs(z))<worldHalf-1)place('tree',i,x,z,s,s,s,R(0,6.28),0);
scene.add(kit.merge(modules));
const fissureGroup=new T.Group();fissureGroup.name='Abyssal fault lines';scene.add(fissureGroup);fissureGroup.attach(blockTerrain.fissures);fissureGroup.add(groundFissures.root);
// Ruined precincts: offset wall fragments, broken archways, sarcophagi and rubble.
const ruins=new T.Group();scene.add(ruins);function localBox(g,x,y,z,w,h,d,m=masonry){return mesh(new T.BoxGeometry(w,h,d),m,x,y,z,g)}
function ruin(x,z,angle,kind){let g=new T.Group();g.position.set(x,ridgeHeight(x,z),z);g.rotation.y=angle;ruins.add(g);localBox(g,0,.15,0,8,.3,5,black);for(let i=0;i<10;i++){let xx=R(-3.5,3.5),zz=R(-2.1,2.1);localBox(g,xx,.28,zz,R(.4,1.1),R(.2,.4),R(.4,1.1))}
if(kind==='tomb'){throw Error('Unexpected tomb scenery')}else{for(let side of [-1,1]){let h=side===1&&rnd()<.4?3:6;for(let j=0;j<h;j++)localBox(g,side*2.3+R(-.05,.05),.48+j*.82,0,1.38,.78,1.65);localBox(g,side*2.3,h*.82+.15,0,1.8,.3,1.9,metal)}for(let i=0;i<9;i++){if(i>5&&rnd()<.65)continue;let a=(i+.5)*Math.PI/9;let o=localBox(g,2.3*Math.cos(a),5.02+2.25*Math.sin(a),0,.77,.91,1.7);o.rotation.z=a-Math.PI/2}for(let j=0;j<5;j++)for(let k=0;k<3-j%3;k++)localBox(g,-3+j*.85,.35+k*.63,1.8,.8,.59,.8);}
}
if(depth===1||depth===2||depth===6){ruin(-47,-8,.12,'arch');ruin(46,10,Math.PI+.25,'arch');if(depth===2){ruin(18,46,Math.PI/2,'arch');ruin(-17,-46,-Math.PI/2,'arch')}}
// Ancient stone stairs: solid chipped treads leading to short raised ruin terraces.
const stairGroup=new T.Group();scene.add(stairGroup);
const stepMats=[mat('#655c70'),mat('#595164'),mat('#706579'),mat('#514858')];
function stairway(x,z,rot,width=3.6,count=6){const g=new T.Group();g.position.set(x,0,z);g.rotation.y=rot;stairGroup.add(g);const run=.64,rise=.29;const samples=[];for(let k=0;k<count;k++){const zz=k*run,wx=x+Math.sin(rot)*zz,wz=z+Math.cos(rot)*zz;samples.push(ridgeHeight(wx,wz))}const base=Math.max(...samples)+.06;
for(let k=0;k<count;k++){const top=base+(k+1)*rise,zz=k*run;const h=top-Math.min(0,...samples)+.25;const tread=localBox(g,R(-.045,.045),top-h/2,zz,width+R(-.13,.13),h,run+.07,stepMats[k%4]);tread.rotation.y=R(-.025,.025);for(let p=0;p<3;p++){const xx=(p-1)*width/3;localBox(g,xx,top+.025,zz,width/3-.035,.055,run-.055,stepMats[(k+p+1)%4])}}
const top=base+count*rise;localBox(g,0,top-1.2,count*run+.85,width+.65,2.4,2.3,stepMats[1]);for(const side of [-1,1]){localBox(g,side*(width/2+.28),top-.68,count*run+.5,.48,1.35,1.5,stepMats[3]);}return g}
if([1,2,6,8,10].includes(depth)){for(const [x,z,rot,w,count] of [[-47,-14,Math.PI/2,3.1,5],[47,17,-Math.PI/2,3.2,5],[-23,49,Math.PI/2,3.4,6],[24,-49,-Math.PI/2,3.3,6]])if(blockTerrain.land(x,z)&&blockTerrain.land(x+Math.sin(rot)*3.5,z+Math.cos(rot)*3.5))stairway(x,z,rot,w,count);}
// Grand portal: carved arch, individual voussoirs, animated dimensional surface.
const portalUniforms={time:{value:0},tint:{value:color}};
const portalMat=new T.ShaderMaterial({uniforms:portalUniforms,side:T.DoubleSide,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 v;uniform float time;uniform vec3 tint;void main(){vec2 p=(v-.5)*2.;float r=length(p),a=atan(p.y,p.x);float s=pow(.5+.5*sin(a*4.-r*13.+time*1.5+sin(r*9.-time)),5.);float edge=smoothstep(.65,1.,r);vec3 col=tint*(.12+s*.95+edge*.9)+vec3(.35)*s;gl_FragColor=vec4(col,1.);}`});
function portal(x,z,rot){const g=new T.Group();g.position.set(x,0,z);g.rotation.y=rot;scene.add(g);for(let j=0;j<3;j++)localBox(g,0,.18+j*.28,-j*.16,12-j*1.1,.35,7-j*.8, j%2?metal:masonry);
for(const k of [-1,1]){for(let j=0;j<6;j++)localBox(g,k*4.2,1.1+j*.85,0,1.8,.8,2.5);localBox(g,k*4.2,6,0,2.3,.5,2.9,metal);const sp=mesh(new T.OctahedronGeometry(.8),glow,k*4.2,7.2,0,g);sp.scale.y=1.8}
let ring=mesh(new T.TorusGeometry(4.15,.8,6,32),masonry,0,6.3,0,g);ring.scale.y=1.16;
for(let j=0;j<14;j++){let a=j*Math.PI/7,o=localBox(g,4.15*Math.cos(a),6.3+4.8*Math.sin(a),0,.95,1.05,2.2);o.rotation.z=a;localBox(g,4.15*Math.cos(a),6.3+4.8*Math.sin(a),1.18,.12,.4,.08,glow)}
let rim=mesh(new T.TorusGeometry(3.42,.12,6,64),glow,0,6.3,1.15,g);rim.scale.y=1.16;let surface=mesh(new T.CircleGeometry(3.43,64),portalMat,0,6.3,0,g);surface.scale.y=1.16;surface.castShadow=false;let light=new T.PointLight(accent,40,22,2);light.position.set(0,5,3);g.add(light)}
portal(0,-48,0);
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
const keep=new T.Group();keep.position.set(0,0,48);scene.add(keep);buildAbyssCitadel(T,keep,.115,accent);keep.name='Abyss objective';
const depthLandmarks=abyssDepthLandmarks(T,{parent:scene,theme,depth,ground:ridgeHeight,half,worldHalf});
for(const {kind,m,a} of buckets.values()){const inst=new T.InstancedMesh(geo[kind],m,a.length);a.forEach((p,i)=>{dummy.position.set(p.x,p.y,p.z);dummy.rotation.set(0,p.ry,p.rz);dummy.scale.set(p.w,p.h,p.d);dummy.updateMatrix();inst.setMatrixAt(i,dummy.matrix);if(p.c)inst.setColorAt(i,p.c)});inst.castShadow=true;inst.receiveShadow=true;scene.add(inst)}
// Layered procedural mist: billboards in the outer void, not over the playable grid.
const mist=new T.Group();scene.add(mist);
const mistMat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{time:portalUniforms.time,tint:{value:new T.Color(accent).lerp(new T.Color(dark),.48)}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 v;uniform float time;uniform vec3 tint;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float n=0.,a=.5;for(int i=0;i<4;i++){n+=a*noise(p);p=p*2.03+vec2(13.1,7.7);a*=.5;}return n;}
void main(){vec2 p=(v-.5)*2.;float mask=pow(max(0.,1.-dot(p,p)),1.7);float n=fbm(v*vec2(6.,3.)+vec2(time*.035,-time*.018));float w=smoothstep(.28,.76,n);gl_FragColor=vec4(tint*(.38+w*.34),mask*w*.35);}`});
const mistClouds=[];for(let k=0;k<26;k++){let a=k*2.39996,r=R(67,95),x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.max(Math.abs(x),Math.abs(z))<62){const q=63/Math.max(Math.abs(x),Math.abs(z));x*=q;z*=q}let o=new T.Mesh(new T.PlaneGeometry(R(21,40),R(9,21)),mistMat);o.position.set(x,R(-32,-12),z);mist.add(o);mistClouds.push({o,x,y:o.position.y,z,phase:R(0,6.28)})}
for(let k=0;k<12;k++){let a=k*Math.PI/6,x=Math.cos(a)*69,z=Math.sin(a)*69,q=Math.max(1,61/Math.max(Math.abs(x),Math.abs(z)));let o=new T.Mesh(new T.PlaneGeometry(18,9),mistMat);o.position.set(x*q,-3.5,z*q);o.rotation.x=-Math.PI/2;mist.add(o)}
// Only the void floor has detached block-shaped debris.
const floating=new T.Group();scene.add(floating);const fragments=[];
if(depth===9)for(let k=0;k<15;k++){const a=k*2.39996,r=63+R(1,8),x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.max(Math.abs(x),Math.abs(z))<59)continue;const o=new T.Group();o.position.set(x,R(-15,-4),z);const w=R(.9,3.8);for(let j=0;j<3;j++){const o2=new T.Mesh(new T.BoxGeometry(w*(1-j*.20),w*.31,w*(1-j*.20)),masonry);o2.position.y=-j*w*.3;o.add(o2)}floating.add(o);fragments.push({g:o,y:o.position.y,phase:R(0,6.28),speed:.21,amp:.45,yaw:0})}
global.AetherisBiomeKit.props(T,{parent:scene,id:'abyss',C,S,half,extent:worldHalf,height:ridgeHeight,clear:clearOfEndpoints,land:blockTerrain.land,accent,limit:36,seed:491+depth*117});
return {group:scene,grid,mist,debris:floating,fissures:fissureGroup,stairs:stairGroup,depthLandmarks,rimFormations,blockTerrain,groundFissures,depthName:name,tick(t){const s=t*.001;portalUniforms.time.value=s;blockTerrain.tick(t);groundFissures.tick(t);if(depthLandmarks.userData.lavaMaterial)depthLandmarks.userData.lavaMaterial.uniforms.time.value=s;for(const f of fragments){f.g.position.y=f.y+Math.sin(s*f.speed+f.phase)*f.amp;f.g.rotation.y=f.yaw+Math.sin(s*.08+f.phase)*.12;f.g.rotation.z=Math.sin(s*.12+f.phase)*.035}for(const p of mistClouds){p.o.position.x=p.x+Math.sin(s*.06+p.phase)*3;p.o.position.z=p.z+Math.cos(s*.05+p.phase)*2;if(camera)p.o.quaternion.copy(camera.quaternion)}}};
}
// Original preview scene geometry, copied verbatim from test-map.html, without showcase towers or UI.
// Frontier's landscape is deliberately independent of the gameplay grid.
// Raised terraces, trees, water and boulders are exterior-only scenery.
function buildEmeraldWilderness(T){
 const group=new T.Group();group.name='Emerald Wilderness · Blockwood valley';
 const step=1.3,H=40.3,low=-7.2;
 let seed=104729;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296},r=(a,b)=>a+(b-a)*random();
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
 const tint=(c,f=1)=>new T.Color(c).multiplyScalar(f);
 const mat=(c,extra={})=>new T.MeshStandardMaterial({color:c,roughness:.9,flatShading:true,...extra});
 const solid=(geo,material,x=0,y=0,z=0)=>{const o=new T.Mesh(geo,material);o.position.set(x,y,z);o.receiveShadow=true;group.add(o);return o};
 const dummy=new T.Object3D(),cube=new T.BoxGeometry(1,1,1),sodGeo=new T.BoxGeometry(1,1,1),cone=new T.ConeGeometry(1,1,7),trunk=new T.CylinderGeometry(.70,1,1,6),stoneGeo=new T.DodecahedronGeometry(1,0),tinyGeo=new T.IcosahedronGeometry(1,0),batches=new Map();
 {const index=sodGeo.index.array,normal=sodGeo.attributes.normal;const faces=[];for(let k=0;k<index.length;k+=3)if(normal.getY(index[k])>-.99)faces.push(index[k],index[k+1],index[k+2]);sodGeo.setIndex(faces)}
 function add(key,geo,x,y,z,sx,sy,sz,c,ry=0,rx=0,rz=0,shadow=true){
  if(!batches.has(key))batches.set(key,{geo,items:[],shadow});
  batches.get(key).items.push({x,y,z,sx,sy,sz,c,ry,rx,rz});
 }
 const box=(key,x,y,z,w,h,d,c,ry=0,shadow=true)=>add(key,cube,x,y,z,w,h,d,c,ry,0,0,shadow);
 const terrain=new Map(),key=(i,j)=>i+','+j,cellAt=(x,z)=>terrain.get(key(Math.floor(x/step),Math.floor(z/step)));
 const at=(i,j)=>terrain.get(key(i,j));
 const field=(x,z)=>Math.max(Math.abs(x),Math.abs(z))<=H;
 const safe=(x,z,m=0)=>Math.max(Math.abs(x),Math.abs(z))>H+m;
 const gate=(x,z,m=0)=>Math.abs(x)<9.5+m&&Math.abs(z)>H-m;
 const riverX=z=>50.6+2.7*Math.sin(z*.107)+1.12*Math.sin(z*.238+.4);
 const riverHalf=z=>2.65+.67*Math.sin(z*.16+1.2);
 const fallZ=-19.5,waterY=z=>z<fallZ?1.02:-1.52;
 // Broad connected meadow shelves, with several overlapping grass-covered hills.
 const hills=[[-48,-48,12,14,5.8],[-30,-53,14,9,4.1],[-53,-19,10,13,4.3],[-52,11,8,15,3.6],[-47,39,10,12,5.2],[31,-53,13,9,4.7],[57,-29,7,13,4.4],[57,24,7,12,3.7],[27,51,15,9,3.3],[-24,52,12,8,2.6]];
 const inside=(x,z)=>{
  const west=58.5+.75*Math.sin(z*.13)+.65*Math.cos(z*.27),east=58.5+.75*Math.cos(z*.15)+.65*Math.sin(z*.23),
   north=58.5+.77*Math.cos(x*.118)+.60*Math.sin(x*.23),south=58.5+.78*Math.sin(x*.14)+.58*Math.cos(x*.32);
  // Keep the river open through the front edge; trim corner shelves naturally.
  return x>=-west&&x<=east&&z>=-north&&z<=south;
 };
 for(let j=-49;j<46;j++)for(let i=-46;i<49;i++){
  const x=(i+.5)*step,z=(j+.5)*step;
  if(field(x,z)){terrain.set(key(i,j),{i,j,x,z,y:0,field:true,water:false});continue}
  if(!inside(x,z))continue;
  const distance=Math.max(Math.abs(x),Math.abs(z))-H;
  const gx=gate(x,z)?0:clamp((Math.abs(x)-9.5)/4,0,1);
  let h=0;for(const [cx,cz,rx,rz,amp] of hills){const q=((x-cx)/rx)**2+((z-cz)/rz)**2;h=Math.max(h,amp*Math.exp(-q*1.2))}
  const water=Math.abs(x-riverX(z))<riverHalf(z)&&x>H+3.5;
  const bank=Math.abs(x-riverX(z))<riverHalf(z)+2.0&&x>H+3.0;
  h*=clamp((distance-1.1)/4.4,0,1)*(Math.abs(z)>H-1?gx:1);
  let y=Math.round(h/.65)*.65;
  if(bank&&!water)y=z<fallZ?Math.max(2.6,y):Math.max(0,Math.min(1.3,y));
  if(water)y=waterY(z)-1.45;
  if(gate(x,z))y=0;
  terrain.set(key(i,j),{i,j,x,z,y,water,gate:gate(x,z),field:false});
 }
 const height=(x,z)=>cellAt(x,z)?.y??0;
 const landGeo={p:[],c:[]},waterGeo={p:[],c:[]};
 const tri=(g,a,b,c,col)=>{g.p.push(...a,...b,...c);for(let n=0;n<3;n++)g.c.push(col.r,col.g,col.b)};
 const quad=(g,a,b,c,d,col)=>{tri(g,a,b,c,col);tri(g,a,c,d,col)};
 const surface=(g,name,extra={})=>{const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(g.p,3));geo.setAttribute('color',new T.Float32BufferAttribute(g.c,3));geo.computeVertexNormals();const o=solid(geo,mat(0xffffff,{vertexColors:true,side:T.DoubleSide,...extra.Material}));o.name=name;o.castShadow=extra.castShadow??true;return o};
 const grassColor=(x,z,y)=>new T.Color(0x79ad44).lerp(new T.Color(0xa5ce58),clamp(.53+.20*Math.sin(x*.19+z*.16)+.16*Math.cos(x*.41-z*.19)+.026*y,0,1)).multiplyScalar(.94+.07*Math.sin(x*.81+z*.95));
 const cliffColors=[0x9ba3a4,0x8296a2,0x9aa7b1,0x919c9b,0x788c99];
 // Build only exposed faces, not individual stacks of overlapping cubes.
 // The original grass mesh covers the entire playfield at y=.025.
 function cliff(c,x0,z0,x1,z1,bottom){
  const top=c.y,drop=top-bottom;
  if(drop<=.015)return;
  const layers=[{y:top,col:0x75a343},{y:Math.max(bottom,top-.42),col:0x947852},{y:Math.max(bottom,top-1.00),col:cliffColors[(Math.abs(c.i*11+c.j*7))%5]}];
  if(drop>2.4)layers.push({y:Math.max(bottom,top-2.25),col:0x8498a3});if(drop>4.8)layers.push({y:Math.max(bottom,top-4.15),col:0x6f8494});
  layers.push({y:bottom,col:0x6c8193});
  for(let k=0;k<layers.length-1;k++){
   const a=layers[k],b=layers[k+1];if(a.y-b.y<.001)continue;
   const col=tint(c.water?0x587787:a.col,r(.92,1.06));
   quad(landGeo,[x0,a.y,z0],[x1,a.y,z1],[x1,b.y,z1],[x0,b.y,z0],col);
  }
 }
 for(const c of terrain.values()){
  const {i,j,x,z,y}=c,l=x-step/2,u=x+step/2,b=z-step/2,t=z+step/2;
  if(!c.field){
   const col=c.water?tint(0x66838a,.95):grassColor(x,z,y);
   quad(landGeo,[l,y,b],[l,y,t],[u,y,t],[u,y,b],col);
   if(c.water){const wy=waterY(z),center=Math.abs(x-riverX(z))/riverHalf(z);
    const wcol=tint(center>.75?0x25b9cf:0x169ec9,r(.96,1.05));
    quad(waterGeo,[l,wy,b],[l,wy,t],[u,wy,t],[u,wy,b],wcol);
   }
  }
  for(const [di,dj,x0,z0,x1,z1] of [[-1,0,l,t,l,b],[1,0,u,b,u,t],[0,-1,l,b,u,b],[0,1,u,t,l,t]]){
   const n=at(i+di,j+dj);if(!n||n.y<y)cliff(c,x0,z0,x1,z1,n?.y??low);
  }
 }
 // Closed cutaway underside (concealed under the ground during normal play).
 box('underside',0,low-.35,0,80.6,.7,80.6,0x4d6173,0,false);
 surface(landGeo,'Connected grass terraces and stone cliffs');
 const water=surface(waterGeo,'Exterior winding creek',{castShadow:false,Material:{roughness:.30,metalness:.09,emissive:0x087f9b,emissiveIntensity:.12}});
 // Whitewater meshes and two cascading faces.
 const foam=[],falls=[],foamMat=mat(0xd8fbfa,{emissive:0x80c7d6,emissiveIntensity:.3});
 const waterMat=mat(0x23b8de,{roughness:.27,metalness:.1,emissive:0x0d7295,emissiveIntensity:.20});
 const lip=(cells,z,yTop,yBottom,outer=false)=>{
  if(!cells.length)return;
  const x0=Math.min(...cells.map(c=>c.x))-step*.5,x1=Math.max(...cells.map(c=>c.x))+step*.5,x=(x0+x1)/2,w=x1-x0,h=yTop-yBottom;
  const mesh=solid(new T.BoxGeometry(w,h,.19),waterMat,x,(yTop+yBottom)/2,z+.08);mesh.castShadow=false;
  for(let k=0;k<7;k++){const o=solid(cube,mat(k%2?0x94ecf3:0x3dc8e2,{emissive:0x45a6b8,emissiveIntensity:.24}),x0+(k+.5)*w/7,yTop-r(0,h),z+.21);o.scale.set(r(.045,.15),r(.32,.8),.065);falls.push({o,yTop,h,phase:r(0,h),speed:r(1.3,2.9)})}
  for(let k=0;k<12;k++){const s=r(.12,.36);add('waterfall-foam',tinyGeo,r(x0,x1),yBottom+.06,z+r(.18,.85),s,.13,s,0xc6f5f3,0,0,0,false)}
  if(outer){box('waterfall rock shelf',x,yBottom-.9,z+1.1,w+2.9,1.35,4.5,0x708293);box('waterfall silt',x,yBottom-.26,z+1.1,w+2.6,.17,4.2,0x8ca6a0);const pool=solid(new T.BoxGeometry(w+1.5,.18,3.5),waterMat,x,yBottom-.115,z+1.45);pool.castShadow=false;for(const sign of [-1,1])for(let k=0;k<3;k++){const s=r(.4,.68);add('waterfall rocks',stoneGeo,x+sign*(w*.5+r(.35,.8)),yBottom+s*.3,z+.6+k*.75,s,s*.7,s,tint(0x9da8af,r(.94,1.08)),r(0,6.28))}}
 };
 const upper=Array.from(terrain.values()).filter(c=>c.water&&c.z<fallZ&&c.z+step>=fallZ);
 lip(upper,fallZ,1.02,-1.52);
 const channel=Array.from(terrain.values()).filter(c=>c.water),exit=channel.filter(c=>!at(c.i,c.j+1));
 // Exit is the outer south rim, not the inside turns of the creek.
 const maxJ=Math.max(...channel.map(c=>c.j)),end=exit.filter(c=>c.j>=maxJ-1);
 if(end.length){const z=Math.max(...end.map(c=>c.z))+step/2;lip(end,z,-1.52,low+.25,true)}
 for(const c of channel){if(random()<.31){foam.push({x:c.x+r(-.35,.35),z:c.z+r(-.35,.35),y:waterY(c.z)+.035,phase:r(0,6.28),len:r(.30,.75)})}}
 const ripples=new T.InstancedMesh(new T.BoxGeometry(1,.035,1),foamMat,foam.length);ripples.frustumCulled=false;group.add(ripples);
 // Decorative bridge across a lower section, never a gameplay crossing.
 const bridgeZ=12.2,bridgeX=riverX(bridgeZ),bridgeW=2*riverHalf(bridgeZ)+2.8;
 const deckY=.37;
 for(let k=0;k<12;k++)box('timber deck',bridgeX-bridgeW/2+(k+.5)*bridgeW/12,deckY,bridgeZ,bridgeW/12-.04,.25,2.45,tint(0xb9854c,r(.86,1.1)));
 for(const side of [-1,1]){
  box('bridge underbeam',bridgeX,deckY-.25,bridgeZ+side*.80,bridgeW,.27,.23,0x69492f);
  for(const end of [-1,1]){box('bridge stone',bridgeX+end*(bridgeW/2-.30),deckY-.39,bridgeZ+side*1.04,.7,1.2,.7,0x9aa5ab);box('bridge post',bridgeX+end*(bridgeW/2-.46),deckY+.55,bridgeZ+side*1.09,.20,1.3,.20,0x825d37);}
  box('bridge rail',bridgeX,deckY+.86,bridgeZ+side*1.09,bridgeW-.9,.14,.14,0x926238);
 }
 const bridgeClear=(x,z,m=0)=>Math.abs(z-bridgeZ)<2+m&&Math.abs(x-bridgeX)<bridgeW/2+1+m;
 // Forest groves, with taller conifers at the rear, shorter ones near the grid.
 const trees=[],mountainZones=[[-46,-53,12,8],[-31,-54,10,7],[-18,-54,8,7],[-4,-54,12,8],[12,-54,9,7],[27,-53,10,7],[41,-52,8,7],[-52,-27,7,10]];
 const inMountain=(x,z)=>mountainZones.some(([a,b,w,d])=>((x-a)/w)**2+((z-b)/d)**2<.72);
 function stableLand(x,z,radius){
  const c=cellAt(x,z);return c&&!c.field&&!c.water&&!c.gate&&[[radius,0],[-radius,0],[0,radius],[0,-radius]].every(([dx,dz])=>{const n=cellAt(x+dx,z+dz);return n&&!n.water&&!n.field&&Math.abs(n.y-c.y)<=.65;});
 }
 // Several faceted rings on each tree layer add chunky bough detail.
 const foliageGeo=(()=>{const p=[],c=[],ring=[],n=7;
  const profile=[[-.50,1],[-.22,.84],[.04,.64],[.5,.025]];
  for(let j=0;j<profile.length;j++){const [y,rad]=profile[j];ring.push(Array.from({length:n},(_,i)=>{const a=i*Math.PI*2/n+(j%2)*.11;return [Math.cos(a)*rad*(1+.08*Math.sin(i*3.7+j)),y,Math.sin(a)*rad*(1+.08*Math.sin(i*3.7+j))]}))}
  const tri=(a,b,d,k)=>{p.push(...a,...b,...d);const v=.87+.13*(.5+.5*Math.sin(k*2.7));for(let e=0;e<3;e++)c.push(v,v,v)};
  for(let j=0;j<ring.length-1;j++)for(let i=0;i<n;i++){const k=(i+1)%n;tri(ring[j][i],ring[j+1][i],ring[j][k],j*n+i);tri(ring[j][k],ring[j+1][i],ring[j+1][k],j*n+i+2)}
  for(let i=0;i<n;i++)tri([0,-.5,0],ring[0][(i+1)%n],ring[0][i],i);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();return g
 })();
 function tree(x,z,s){
  const y=height(x,z),ry=r(0,6.28),tone=r(.89,1.12),isSlim=random()<.32;
  add('tree bark',trunk,x,y+.51*s,z,.29*s,1.02*s,.29*s,0x6a4c32,ry);
  const widths=isSlim?[1.12,.88,.62]:[1.71,1.35,.91],hs=isSlim?[2.55,2.06,1.84]:[2.12,1.98,1.90],ys=isSlim?[1.90,3.04,4.15]:[1.67,2.79,3.82];
  const palette=[[0x265d2b,0x3a7f32,0x62a941],[0x2b6a3c,0x487f43,0x6ca24b],[0x3f7030,0x5f9339,0x81b54b]][Math.floor(random()*3)];
  for(let k=0;k<3;k++)add('pine layer '+k,foliageGeo,x,y+ys[k]*s,z,widths[k]*s,hs[k]*s,widths[k]*s,tint(palette[k],tone),ry+k*.36);
  trees.push({x,z,s});
 }
 for(let k=0;k<3300&&trees.length<185;k++){
  const x=r(-59,61),z=r(-61,55),d=Math.max(Math.abs(x),Math.abs(z))-H,c=cellAt(x,z);
  if(d<3.0||!c||c.water||c.gate||gate(x,z,1.4)||bridgeClear(x,z,2)||inMountain(x,z))continue;
  if(Math.sin(x*.24+z*.17)+Math.cos(z*.27-x*.13)<-.55&&random()<.80)continue;
  const s=r(.68,d>10?1.55:1.19);
  if(!stableLand(x,z,1.05*s)||trees.some(p=>Math.hypot(p.x-x,p.z-z)<(p.s+s)*1.43))continue;
  tree(x,z,s);
 }
 // Rocks along river banks, rocky crags at tier edges, moss, tufts and flowers.
 const flowers=[0xf4d65f,0xf2ece0,0xaa8ccc,0xf08b73];
 for(let k=0;k<2250;k++){
  const x=r(-59,61),z=r(-61,55),c=cellAt(x,z);
  if(!c||c.field||c.water||c.gate||!safe(x,z,.40)||gate(x,z,.8)||bridgeClear(x,z,.9)||inMountain(x,z)||trees.some(p=>Math.hypot(p.x-x,p.z-z)<p.s*.88))continue;
  const edge= Math.abs(x-riverX(z))-riverHalf(z),y=c.y;
  if(random()<.24||edge<1.4&&edge>=0){const s=edge<1.4?r(.23,.71):r(.37,1.12);const col=random()<.27?0xb77d57:0x9ca5aa;if(safe(x,z,s*1.3)&&stableLand(x,z,.2))add('angular boulder',stoneGeo,x,y+s*.47,z,s*r(.95,1.35),s*r(.72,1.03),s,tint(col,r(.86,1.10)),r(0,6.28));}
  else if(random()<.21){for(let j=0;j<3;j++){const dx=r(-.18,.18),dz=r(-.18,.18),h=r(.26,.52);if(safe(x+dx,z+dz,.28))add('grass tuft',cone,x+dx,y+h*.4,z+dz,.10,h,.13,j%2?0x618d34:0x4b8537,r(0,6.28),r(-.28,.28),r(-.28,.28),false)}}
  else if(random()<.11&&safe(x,z,.5)){const col=flowers[Math.floor(random()*flowers.length)];for(let j=0;j<3;j++){const dx=r(-.23,.23),dz=r(-.23,.23);add('wildflowers',tinyGeo,x+dx,y+.13,z+dz,.10,.10,.10,col,0,0,0,false)}}
 }
 // Square grass caps and broken sod blocks, arranged in patches rather
 // than a perfectly even surface. The edge silhouette stays square.
 for(const c of terrain.values()){
  if(c.field||c.water||c.gate||gate(c.x,c.z,.5)||bridgeClear(c.x,c.z,.5)||inMountain(c.x,c.z)||!safe(c.x,c.z,.65))continue;
  const patch=.5+.22*Math.sin(c.x*.31+c.z*.19)+.18*Math.cos(c.z*.33-c.x*.21);
  if(random()<.48+patch*.25){
   const w=r(.65,1.25),d=r(.58,1.20),h=r(.115,.29),x=c.x+r(-.065,.065),z=c.z+r(-.065,.065);
   add('broken turf caps',sodGeo,x,c.y+h*.49,z,w,h,d,grassColor(x,z,c.y).multiplyScalar(r(.93,1.13)),r(-.06,.06));
   if(random()<.22){const e=r(.18,.36);add('small grass blocks',sodGeo,x+r(-.27,.27),c.y+h+e*.21,z+r(-.27,.27),e*1.23,e*.42,e,0x78a942,r(-.2,.2),0,0,false)}
  }
  if(random()<.12&&Math.abs(c.x-riverX(c.z))<riverHalf(c.z)+1.65){
   for(let k=0;k<3;k++){const h=r(.40,.82);add('river reeds',cone,c.x+r(-.34,.34),c.y+h*.4,c.z+r(-.28,.28),.09,h,.08,tint(0x658c3a,r(.83,1.13)),r(0,6.28),r(-.26,.26),r(-.23,.23),false)}
  }
 }
 // Exposed river pebbles and stone clusters break up the water's edge.
 for(let k=0;k<34;k++){
  const z=r(-38,49),x=riverX(z)+(random()<.5?-1:1)*riverHalf(z)*r(.62,.89),c=cellAt(x,z),q=r(.24,.57);
  if(c?.water&&!bridgeClear(x,z,1.5)&&Math.abs(z-fallZ)>2)add('river pebbles',stoneGeo,x,waterY(z)-q*.14,z,q,q*.56,q*.93,tint(0x9ca5aa,r(.94,1.12)),r(0,6.28),0,0,false)
 }
 // Exposed angular stone ribs break up long vertical cliff bands.
 for(const c of terrain.values()){
  if(c.field||c.water||c.gate||!safe(c.x,c.z,.9)||random()>.40)continue;
  for(const [di,dj] of [[-1,0],[1,0],[0,-1],[0,1]]){
   const n=at(c.i+di,c.j+dj);if(!n||c.y-n.y<1.24||n.field||n.water)continue;
   const x=c.x+di*.46,z=c.z+dj*.46,h=c.y-n.y,s=r(.42,.70);
   if(safe(x,z,s*1.3))add('cliff ribs',stoneGeo,x,n.y+h*.48,z,s,h*.58,s,tint(0x8c969b,r(.92,1.08)),r(0,6.28));break;
  }
 }
 // Connected mountain massifs. Overlapping peaks share an irregular triangulated
 // surface and snowline; the broad, mossy foothills descend into the terraces.
 function massif(name,bounds,peaks,snowHeight,cavern=false){
  const [xmin,xmax,zmin,zmax]=bounds,g={p:[],c:[]},rows=[],edges=new Map(),s=1.85;
  const nx=Math.ceil((xmax-xmin)/s),nz=Math.ceil((zmax-zmin)/s);
  const slate=[0x687886,0x87929c,0x9ea6aa,0x768998,0x8998a1],snow=[0xf1f2e8,0xe0e9e9,0xcddce0];
  function rise(x,z){
   let sum=0;
   for(const [cx,cz,w,d,h] of peaks){const q=Math.hypot((x-cx)/w,(z-cz)/d),e=h*Math.pow(Math.max(0,1-q),.72);sum+=e**3}
   const v=Math.cbrt(sum);return v*(1+.075*Math.sin(x*.77+z*.56)+.055*Math.cos(z*.95-x*.35))
  }
  for(let j=0;j<=nz;j++){
   const row=[];for(let i=0;i<=nx;i++){
    const x=mix(xmin,xmax,i/nx)+(i===0||i===nx?0:r(-.41,.41)),z=mix(zmin,zmax,j/nz)+(j===0||j===nz?0:r(-.41,.41));
    const c=cellAt(x,z);
    // Behind the entrance only, the ridge may overlap the cave's existing rock
    // arch. The flat spawn threshold in front of z=-43 stays completely clear.
    const overCave=cavern&&z<=-44.4&&Math.abs(x)<10.6;
    if(!c||c.field||c.water||(c.gate&&!overCave)||!safe(x,z,.25)){row.push(null);continue}
    let lift=rise(x,z);
    if(overCave&&Math.abs(x)<6.1){
     // The lowest lip meets the existing roof; the actual tunnel remains below.
     const t=clamp((-z-44.4)/6.0,0,1),roof=3.3+1.7*(1-Math.min(1,Math.abs(x)/6.1));
     lift=Math.max(roof,mix(roof,lift,t));
    }
    row.push({p:[x,c.y-.12+lift,z],lift,x,z,key:i+','+j,ground:c.y});
   }rows.push(row)
  }
  function face(a,b,c){
   if(!a||!b||!c)return;const avg=(a.lift+b.lift+c.lift)/3;if(avg<.15)return;
   const x=(a.x+b.x+c.x)/3,z=(a.z+b.z+c.z)/3;
   const snowline=snowHeight+1.8*Math.sin(x*.25-z*.44)+.82*Math.cos(z*.95);
   const col=avg>snowline?snow[Math.floor(random()*snow.length)]:avg<2.1?0x87b849:avg<4.5?0x78935f:slate[Math.floor(random()*slate.length)];
   tri(g,a.p,b.p,c.p,tint(col,r(.93,1.07)));
   if(cavern)for(const [u,v] of [[a,b],[b,c],[c,a]]){const k=[u.key,v.key].sort().join('|');if(edges.has(k))edges.delete(k);else edges.set(k,[u,v])}
  }
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
   const [a,b,c,d]=[rows[j][i],rows[j+1][i],rows[j+1][i+1],rows[j][i+1]];
   if((i+j)%2){face(a,b,d);face(b,c,d)}else{face(a,b,c);face(a,c,d)}
  }
  if(cavern)for(const [a,b] of edges.values()){
   const x=(a.x+b.x)/2,z=(a.z+b.z)/2;
   if(Math.max(a.lift,b.lift)<.18)continue;
   // Close the roof's exposed base edges, but stop above the monster
   // tunnel. The existing sculpted cave arch hides the central seam.
   const foot=v=>[v.x,Math.min(v.p[1],Math.abs(v.x)<3.5&&v.z>-51?3.95:v.ground-.12),v.z];
   const c=foot(b),d=foot(a);
   quad(g,a.p,b.p,c,d,tint(slate[Math.floor(random()*slate.length)],r(.90,1.0)));
  }
  surface(g,name,{castShadow:false});
 }
 // One uninterrupted, multi-peak ridge behind the monster spawn. The
 // middle summit grows directly out of the cavern's stone roof.
 massif('Emerald Cavern Ridge',[-58.2,48.4,-60.0,-41.3],[
  [-47.2,-54.2,14.6,10.0,15.7],[-36.0,-54.0,16.0,9.9,18.1],
  [-22.0,-53.7,16.5,9.8,9.4],[-9.8,-54.6,17.0,11.2,12.5],
  [1.0,-53.7,16.0,11.0,20.3],[15.1,-54.2,17.0,10.6,9.5],
  [29.3,-53.0,15.4,10.1,14.1],[40.8,-51.8,10.9,8.4,7.9]
 ],12.1,true);
 massif('Western grassy crags',[-57.5,-42.0,-39.3,-15.2],[[-53.0,-27.0,7.0,13.0,8.2],[-51.0,-21.0,6.5,8.0,5.4]],99);
 // A few fallen logs and flowers give the terraces a hand-dressed feel.
 const logGeo=new T.CylinderGeometry(.24,.32,1,7);
 for(const [x,z,angle] of [[-45,20,1.1],[-24,44,2.1],[44,-42,.6],[-18,-45,.2]]){
  if(stableLand(x,z,1.2)&&safe(x,z,2)&&!gate(x,z,1)&&!bridgeClear(x,z,1)){
   add('fallen timber',logGeo,x,height(x,z)+.23,z,1,2.0,1,0x8f633b,angle,Math.PI/2,0);
  }
 }
 for(const [name,b] of batches){
  const mesh=new T.InstancedMesh(b.geo,mat(0xffffff,{vertexColors:!!b.geo.getAttribute('color'),side:T.DoubleSide}),b.items.length);mesh.name='Emerald '+name;
  b.items.forEach((p,i)=>{dummy.position.set(p.x,p.y,p.z);dummy.rotation.set(p.rx,p.ry,p.rz);dummy.scale.set(p.sx,p.sy,p.sz);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,new T.Color(p.c))});
  mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;mesh.castShadow=b.shadow;mesh.receiveShadow=true;group.add(mesh);
 }
 function tick(t){const sec=t*.001;foam.forEach((f,i)=>{dummy.position.set(f.x+.12*Math.sin(sec+f.phase),f.y,f.z+.19*Math.sin(sec*.8+f.phase));dummy.rotation.set(0,0,0);dummy.scale.set(f.len,1,.085);dummy.updateMatrix();ripples.setMatrixAt(i,dummy.matrix)});ripples.instanceMatrix.needsUpdate=true;for(const f of falls)f.o.position.y=f.yTop-((f.phase+sec*f.speed)%f.h)}
 tick(0);
 return {group,height,debris:null,mist:null,tick};
}

function buildExactPreviewScene(T,{parent,variant='river',unit=48,terrainFlip=false}){
const abyss=false,desert=variant==='desert',crossing=variant==='river';
const scene=new T.Group();parent.add(scene);scene.scale.setScalar(unit/2.6);
let seed=173;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};const range=(a,b)=>a+(b-a)*rnd();
const mat=c=>new T.MeshStandardMaterial({color:c,flatShading:true,roughness:.95});
const grass=mat(0x55783c),earth=mat(0x89603d),stone=mat(abyss?(desert?0x63505c:0x4d485c):desert?0xa98158:0x858783),wood=mat(0x765033),sand=mat(0xd7ae6b);
function mesh(g,m,x,y,z){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;scene.add(o);return o}
function box(w,h,d,m,x,y,z){return mesh(new T.BoxGeometry(w,h,d),m,x,y,z)}
const crossingLanes=crossing?[-23.4,0,23.4]:[0];
const caveClear=(x,z,p=0)=>z<-40&&crossingLanes.some(v=>Math.abs(x-v)<(crossing?4.6:8.5)+p)&&z>(crossing?-48.2:-55)-p;
const sharedPreview=variant==='forest'?buildEmeraldWilderness(T):null;
// Leave the actual tunnel and castle forecourt open; the rear of the
// rocky caverns is embedded in a much taller continuous wooded hillside.
const scenicClear=(x,z,p=0)=>!caveClear(x,z,p)&&!(Math.abs(x)<9+p&&z>39-p&&(!crossing||z<54+p))&&(!crossing||Math.abs(z)>5.0+p);
const crossingTerrainClear=(x,z,p=0)=>{
 if(Math.abs(z)<3.9+p)return false;
 if(Math.abs(x)<7.0+p&&z>39-p&&z<53.0+p)return false;
 return true;
};
const rimKit=sharedPreview?null:global.AetherisBiomeKit.rim(T,{parent:scene,id:desert?'desert':'crossing',C:31,S:2.6,river:crossing,clear:scenicClear,...(crossing?{bandTiles:9,terrainClear:crossingTerrainClear}:{})});
let groundY,rim,shades;
if(sharedPreview){if(terrainFlip)sharedPreview.group.rotation.y=Math.PI;scene.add(sharedPreview.group);groundY=terrainFlip?(x,z)=>sharedPreview.height(-x,-z):sharedPreview.height;}else if(rimKit){groundY=rimKit.height;rim=[];shades=[];}else{
// The normal Frontier preview consumes the same world library as the campaign.
const sharedPreview=variant==='forest'&&globalThis.AetherisWorld?globalThis.AetherisWorld.frontier(T,{half:40.3,creek:true,clear:(x,z,p=0)=>!caveClear(x,z,p)&&!(Math.abs(x)<9+p&&z>39-p)}):null;
if(sharedPreview)scene.add(sharedPreview.group);
// Irregular perimeter, with a continuous triangulated cliff and bottom.
rim=[];for(let s=0;s<4;s++){for(let i=0;i<24;i++){let u=-50+i*100/24,v=50+range(-1.1,1.1);rim.push(s===0?[u,-v-12]:s===1?[v,u-12*(50-u)/100+6*(50+u)/100]:s===2?[-u,v+6]:[-v,-u-12*(50+u)/100+6*(50-u)/100])}}
// Natural terrain: a continuous irregular apron and layered cliff share their outer vertices.
const cliff=[],colors=[];shades=abyss?[0x40384d,0x51435e,0x302939,0x62506e,0x292330]:desert?[0xa66f40,0xc08b50,0x986039,0xd0a064,0x875633]:[0x766b58,0x91816a,0x655b4d,0x85735a,0x524b43];
const normalHills=[[-47,-39,5,11,3.4],[46,-28,5,13,3.1],[-45,23,5,13,3.5],[43,46,10,6,3.6],[-29,48,10,6,2.9],[25,-46,11,5,2.4]];
const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
function outerHeight(x,z){if(abyss)return 0;const d=Math.max(Math.abs(x),Math.abs(z));if(d<=41||caveClear(x,z,1.5)||Math.abs(x)<10&&Math.abs(z)>35)return 0;if(!desert){const rz=crossing?0:-57.1+1.3*Math.sin(x*.13)+.55*Math.sin(x*.29);if(Math.abs(z-rz)<(crossing?5.8:4.8))return 0}let h=0;for(const [a,b,w,l,v] of normalHills){h=Math.max(h,v*Math.exp(-1.65*(((x-a)/w)**2+((z-b)/l)**2)))}return h*ease((d-41)/3)*(desert?1.3:1)}
for(const p of rim){p[0]*=1+.013*Math.sin(p[1]*.41);p[1]*=1+.012*Math.sin(p[0]*.33)}
const rings=[rim.map(([x,z])=>[x,outerHeight(x,z),z])];for(let k=1;k<=4;k++)rings.push(rim.map(([x,z],i)=>{const scale=[1,.99,.96,.87,.68][k]+range(-.012,.012);return [x*scale,-[0,1.8,4.5,8.0,12.5][k]+range(-.55,.55),z*scale]}));
function tri(a,b,c,col){cliff.push(...a,...b,...c);const k=new T.Color(col);for(let i=0;i<3;i++)colors.push(k.r,k.g,k.b)}
for(let i=0;i<rim.length;i++){const j=(i+1)%rim.length;for(let k=0;k<4;k++){const base=(!abyss&&!desert&&k===0)?new T.Color(0x8a7655):new T.Color(shades[(i+k)%5]);base.multiplyScalar([1,.94,.83,.68][k]*range(.90,1.1));tri(rings[k][i],rings[k+1][i],rings[k][j],base);tri(rings[k][j],rings[k+1][i],rings[k+1][j],base.clone().multiplyScalar(.94))}tri([0,-15,0],rings[4][j],rings[4][i],shades[4])}
const groundRows=[],groundFaces=[];for(let k=0;k<=13;k++){let row=[];for(let i=0;i<rim.length;i++){const [ex,ez]=rim[i],q=40.3/Math.max(Math.abs(ex),Math.abs(ez)),s=q+(1-q)*k/13,x=ex*s,z=ez*s;row.push([x,outerHeight(x,z),z])}groundRows.push(row)}
const groundColor=new T.Color(abyss?(desert?0x66515c:0x4b465e):desert?0xbfa06b:0x55783c),soilColor=new T.Color(desert?0xa98158:0x85785e);
function groundTri(a,b,c){const n=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).cross(new T.Vector3(c[0]-a[0],c[1]-a[1],c[2]-a[2])).normalize();if(n.y<0){[b,c]=[c,b];n.negate()}const col=groundColor.clone().lerp(soilColor,Math.min(.65,(1-n.y)*1.4)).multiplyScalar(range(.94,1.07));tri(a,b,c,col);groundFaces.push([a,b,c])}
for(let k=0;k<13;k++)for(let i=0;i<rim.length;i++){let j=(i+1)%rim.length;groundTri(groundRows[k][i],groundRows[k+1][i],groundRows[k][j]);groundTri(groundRows[k][j],groundRows[k+1][i],groundRows[k+1][j])}
for(let i=0;i<rim.length;i++){let j=(i+1)%rim.length;tri([0,-.035,0],[groundRows[0][j][0],-.035,groundRows[0][j][2]],[groundRows[0][i][0],-.035,groundRows[0][i][2]],groundColor)}
groundY=function(x,z){if(Math.max(Math.abs(x),Math.abs(z))<=40.3)return 0;for(const [a,b,c] of groundFaces){const d=(b[2]-c[2])*(a[0]-c[0])+(c[0]-b[0])*(a[2]-c[2]);if(Math.abs(d)<1e-9)continue;const u=((b[2]-c[2])*(x-c[0])+(c[0]-b[0])*(z-c[2]))/d,v=((c[2]-a[2])*(x-c[0])+(a[0]-c[0])*(z-c[2]))/d,w=1-u-v;if(Math.min(u,v,w)>=-1e-7)return u*a[1]+v*b[1]+w*c[1]}return 0};
const cg=new T.BufferGeometry();cg.setAttribute('position',new T.Float32BufferAttribute(cliff,3));cg.setAttribute('color',new T.Float32BufferAttribute(colors,3));cg.computeVertexNormals();if(!sharedPreview)mesh(cg,new T.MeshStandardMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide,roughness:.95}),0,0,0);

}
// Each gameplay tile is flat underneath a decorative half-tile turf
// surface. Small square panels give the meadow the same visual language
// as the surrounding chunky grass blocks.
const verts=[],cols=[],fieldColor=(x,z)=>{
 const patch=.47+.20*Math.sin(x*.16+z*.11)+.14*Math.cos(z*.22-x*.13)+.11*Math.sin(x*.51-z*.35);
 return new T.Color(0x83b64c).lerp(new T.Color(0xa5cb59),Math.max(0,Math.min(1,patch))).multiplyScalar(.95+.085*Math.sin(x*1.49+z*1.81));
};
if(sharedPreview||rimKit){
 const n=crossing?124:62,step=80.6/n;
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){
  const a=i*step-40.3,b=j*step-40.3;if(crossing&&j>=n*14/31&&j<n*17/31)continue;const c=sharedPreview?fieldColor(a+step/2,b+step/2):global.AetherisBiomeKit.tileColor(T,desert?'desert':'crossing',a+step/2,b+step/2,2.6,31);
  verts.push(a,.025,b,a,.025,b+step,a+step,.025,b,a+step,.025,b,a,.025,b+step,a+step,.025,b+step);
  for(let k=0;k<6;k++)cols.push(c.r,c.g,c.b);
 }
}else for(let x=0;x<31;x++)for(let z=0;z<31;z++){const a=x*2.6-40.3,b=z*2.6-40.3;if(crossing&&z>=14&&z<=16)continue;verts.push(a,.025,b,a,.025,b+2.6,a+2.6,.025,b,a+2.6,.025,b,a,.025,b+2.6,a+2.6,.025,b+2.6);const c=new T.Color(abyss?(desert?0x75616c:crossing?0x57586c:0x535064):desert?0xc3a16b:0x55763b).multiplyScalar(range(.84,1.10));for(let j=0;j<6;j++)cols.push(c.r,c.g,c.b)}
const gg=new T.BufferGeometry();gg.setAttribute('position',new T.Float32BufferAttribute(verts,3));gg.setAttribute('color',new T.Float32BufferAttribute(cols,3));gg.computeVertexNormals();mesh(gg,new T.MeshStandardMaterial({vertexColors:true,roughness:1}),0,0,0).castShadow=false;
// Fully instanced, non-colliding battlefield dressing. Each object's
// parent tile is tracked so towers, walls and active routes clear it.
function makeDressing(){
 let seed=71491;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296},r=(a,b)=>a+(b-a)*rand(),items=new Map(),d=new T.Object3D();
 const cube=new T.BoxGeometry(1,1,1),pebble=new T.IcosahedronGeometry(1,0),flower=new T.OctahedronGeometry(1);
 {const index=cube.index.array,normal=cube.attributes.normal,faces=[];for(let k=0;k<index.length;k+=3)if(normal.getY(index[k])>-.99)faces.push(index[k],index[k+1],index[k+2]);cube.setIndex(faces)}
 const tuft=(()=>{const v=[];for(let i=0;i<5;i++){const a=i*Math.PI*2/5+.35,dx=Math.cos(a),dz=Math.sin(a),x=dx*.14,z=dz*.14,h=.52+.40*Math.sin(i*1.8+.6)**2;v.push(x-dz*.07,0,z+dx*.07,x+dx*.24,h,z+dz*.24,x+dz*.07,0,z-dx*.07)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();return g})();
 function add(name,geo,i,x,y,z,sx,sy,sz,c,rot=0){
  if(!items.has(name))items.set(name,{geo,rows:[]});
  d.position.set(x,y,z);d.rotation.set(0,rot,0);d.scale.set(sx,sy,sz);d.updateMatrix();items.get(name).rows.push({tile:i,m:d.matrix.clone(),color:new T.Color(c),hidden:false});
 }
 for(let j=0;j<31;j++)for(let i=0;i<31;i++){
  const tile=j*31+i,x=(i+.5)*2.6-40.3,z=(j+.5)*2.6-40.3,edge=Math.max(Math.abs(x),Math.abs(z)),p=.5+.23*Math.sin(x*.20+z*.15)+.18*Math.cos(z*.27-x*.18);
  if((j===0||j===30)&&i===15)continue;
  // Small raised chips are under 0.11 units high: purely visual turf.
  if(rand()<.77){
   for(let k=0;k<1+(rand()<.28?1:0);k++){
    const px=x+r(-.77,.77),pz=z+r(-.77,.77),w=r(.32,.87),h=r(.036,.103),dep=r(.27,.86),color=fieldColor(px,pz).multiplyScalar(r(.86,1.14));
    add('Grass sod chips',cube,tile,px,.025+h*.48,pz,w,h,dep,color,r(-.11,.11));
   }
  }
  if(rand()<.28+p*.42+(edge>32?.10:0)){
   for(let k=0;k<(rand()<.52?2:1);k++){
    const px=x+r(-.91,.91),pz=z+r(-.91,.91),q=r(.25,.58),hh=r(.22,.47);
    add('Meadow grass tufts',tuft,tile,px,.027,pz,q,hh,q,[0x507d32,0x648d37,0x759c3e][Math.floor(rand()*3)],r(0,6.28));
   }
  }
  if(rand()<.125){const px=x+r(-.85,.85),pz=z+r(-.85,.85),q=r(.10,.22);add('Meadow pebbles',pebble,tile,px,.026+q*.32,pz,q*1.35,q*.70,q,[0xa19c7e,0x969d90,0xb58b62][Math.floor(rand()*3)],r(0,6.28))}
  if(rand()<.09+p*.07){const px=x+r(-.72,.72),pz=z+r(-.72,.72),c=[0xf1d060,0xf6edc8,0xa88ace,0xe79c6e][Math.floor(rand()*4)];
   for(let k=0;k<3;k++){const dx=r(-.14,.14),dz=r(-.14,.14),h=r(.10,.19);add('Small meadow flowers',flower,tile,px+dx,.04+h,pz+dz,.056,.065,.056,c,r(0,6.28))}
   add('Meadow grass tufts',tuft,tile,px,.029,pz,.32,.26,.32,0x5e8a38,r(0,6.28));
  }
 }
 const batches=[];
 for(const [name,b] of items){const m=new T.InstancedMesh(b.geo,new T.MeshStandardMaterial({color:0xffffff,roughness:1,flatShading:true,side:T.DoubleSide}),b.rows.length);m.name=name;m.castShadow=false;m.receiveShadow=true;m.frustumCulled=false;for(let k=0;k<b.rows.length;k++){m.setMatrixAt(k,b.rows[k].m);m.setColorAt(k,b.rows[k].color)}m.instanceMatrix.needsUpdate=true;scene.add(m);batches.push({mesh:m,rows:b.rows})}
 const hiddenMatrix=new T.Matrix4().makeScale(.0001,.0001,.0001);hiddenMatrix.setPosition(0,-40,0);
 function sync(occupied,layout,routes=[]){
  const reverse=layout?.baseDirection==='N',hidden=new Set();
  for(let i=0;i<occupied.length;i++)if(occupied[i])hidden.add(reverse?960-i:i);
  for(const path of routes)for(const tile of path)hidden.add(reverse?960-tile:tile);
  for(const b of batches){let changed=false;for(let k=0;k<b.rows.length;k++){const row=b.rows[k],hide=hidden.has(row.tile);if(hide===row.hidden)continue;row.hidden=hide;b.mesh.setMatrixAt(k,hide?hiddenMatrix:row.m);changed=true}if(changed)b.mesh.instanceMatrix.needsUpdate=true}
 }
 return {sync,batches};
}
const fieldDressing=sharedPreview?makeDressing():null;
const grid=new T.Group();const linePoints=[];for(let i=0;i<=31;i++){let p=-40.3+i*2.6;if(crossing){if(i<=14||i>=17)linePoints.push(-40.3,0,p,40.3,0,p);linePoints.push(p,0,-40.3,p,0,-3.9,p,0,3.9,p,0,40.3)}else linePoints.push(-40.3,0,p,40.3,0,p,p,0,-40.3,p,0,40.3)}const gridLines=new T.LineSegments(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(linePoints,3)),new T.LineBasicMaterial({color:abyss?0x9a80ba:desert?0x9a7749:variant==='forest'?0x416d2c:0x7f9a61,transparent:true,opacity:variant==='forest'?.22:.20}));grid.add(gridLines);grid.position.y=.06;scene.add(grid);
// Stylised flowing river: shallow turquoise banks, deep blue centre, soft animated caustics and ripples.
const riverZ=x=>crossing?.43*Math.sin(x*.15)+.18*Math.sin(x*.37):-57.1+1.3*Math.sin(x*.13)+.55*Math.sin(x*.29);
const riverW=x=>crossing?Math.min(2*(3.67-Math.abs(riverZ(x))),6.23+.68*Math.sin(x*.22)+.27*Math.sin(x*.68)):4.8+.45*Math.sin(x*.19)+.22*Math.cos(x*.41);
const waterY=crossing?-.34:.085;
const waterExtent=rimKit?.extent||49;
function ribbon(fn,start,end,width,y,m){const p=[],uv=[],idx=[];for(let i=0;i<=192;i++){let x=start+(end-start)*i/192,z=fn(x),w=typeof width==='function'?width(x):width;p.push(x,y,z-w/2,x,y,z+w/2);uv.push(i/192,0,i/192,1);if(i<192){let k=i*2;idx.push(k,k+1,k+2,k+1,k+3,k+2)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return mesh(g,m,0,0,0)}
if(crossing)global.AetherisBiomeKit.crossingBanks(T,{parent:scene,extent:waterExtent,half:40.3,S:2.6,riverZ,riverW,waterY,bridges:crossingLanes});
else if(!desert&&!sharedPreview){
 ribbon(riverZ,-48,48,x=>riverW(x)+1.5,.045,mat(abyss?0x625368:0x93866a)).castShadow=false;
 ribbon(riverZ,-48,48,x=>riverW(x)+.55,.065,mat(abyss?0x62467e:0x497f70)).castShadow=false;
}
const waterMat=new T.ShaderMaterial({
 uniforms:{uTime:{value:0},uAbyss:{value:abyss?1:0},uCrossing:{value:crossing?1:0}},
 vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
 fragmentShader:`varying vec2 vUv;uniform float uTime;uniform float uAbyss;uniform float uCrossing;
 void main(){
 vec2 p=vec2(vUv.x*96.,vUv.y*5.);
 float edge=abs(vUv.y-.5)*2.;
 float shallow=smoothstep(.43,.99,edge);
 vec3 col=mix(vec3(.025,.19,.32),vec3(.065,.59,.58),shallow);
 float pools=.5+.5*sin(vUv.x*30.+sin(vUv.y*6.)*1.8);
 col=mix(col,mix(vec3(.025,.24,.39),vec3(.075,.55,.56),shallow*.86+.13*pools),uCrossing);
 float x=p.x-uTime*.85;
 float w=sin(x*2.1+p.y*3.7+sin(p.y*2.+x*.25)*1.4);
 float w2=sin(x*.92-p.y*5.2+sin(x*.42)*1.7);
 float ripple=pow(max(0.,w*.6+w2*.4),8.);
 col+=vec3(.22,.42,.46)*ripple*.52;
 float caustic=pow(max(0.,sin(x*3.2+p.y*5.+sin(x*1.4-p.y*2.)*2.)),12.)*pow(max(0.,cos(x*.9-p.y*3.)),2.);
 col+=vec3(.12,.35,.29)*caustic*shallow;
 float foam=smoothstep(.91,.99,edge+.018*sin(x*2.8)+.009*sin(x*6.));
 col=mix(col,vec3(.58,.85,.83),foam*.63);
 float flecks=pow(max(0.,sin(x*1.63+p.y*4.2+sin(x*.35))),10.)*smoothstep(.54,.96,edge);
 col+=vec3(.19,.28,.25)*flecks*uCrossing*.65;
 float glint=pow(max(0.,sin(x*1.25+p.y*1.9)),18.)*pow(max(0.,cos(x*.36-p.y*2.7)),9.);
 col+=vec3(.35,.44,.46)*glint;
 col=mix(col,vec3(col.b*.65+col.r*.35,col.g*.22,col.b*.92+col.g*.28),uAbyss);gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`
});
if(!desert&&!sharedPreview){const water=ribbon(riverZ,crossing?-waterExtent:-48,crossing?waterExtent:48,riverW,waterY,waterMat);water.name=crossing?'crossing · Flowing water surface':'River';water.castShadow=false;}
// Maze defence: uninterrupted buildable grass; no prebuilt road.
const trees=[],dummy=new T.Object3D(),rockGeo=new T.DodecahedronGeometry(1,0);
if(!sharedPreview&&!rimKit){// Multi-layer polygonal pines, instanced for performance.
for(let i=0;i<540;i++){let x=range(-48.8,48.8),z=range(-60.8,54.8);if(Math.abs(x)<41&&Math.abs(z)<41)continue;if(Math.abs(x)<8.5&&Math.abs(z)>35||caveClear(x,z,1.2))continue;if(!desert&&Math.abs(z-riverZ(x))<riverW(x)/2+1.2)continue;if(trees.some(p=>(p.x-x)**2+(p.z-z)**2<2.7))continue;if(!abyss&&!desert&&Math.sin(x*.19+z*.12)+Math.cos(z*.21-x*.09)<-.35)continue;trees.push({x,z,s:range(.70,1.65),r:rnd()*6.28})}
function batch(g,m,setup){const o=new T.InstancedMesh(g,m,trees.length);trees.forEach((p,i)=>{setup(p,i);dummy.updateMatrix();o.setMatrixAt(i,dummy.matrix);o.setColorAt(i,new T.Color().setScalar(range(.83,1.12)))});o.castShadow=true;o.receiveShadow=true;scene.add(o)}
if(!desert&&!sharedPreview)batch(new T.CylinderGeometry(.19,.29,1.4,6),wood,p=>{dummy.position.set(p.x,groundY(p.x,p.z)+.7*p.s,p.z);dummy.scale.setScalar(p.s);dummy.rotation.set(0,p.r,0)});
if(!desert&&!sharedPreview)for(let k=0;k<3;k++){const g=new T.CylinderGeometry(.04,1.65-k*.36,2.25-k*.25,6,1);batch(g,mat((abyss?[0x302a43,0x423450,0x635077]:[0x214b35,0x315d37,0x4b7440])[k]),p=>{dummy.position.set(p.x,groundY(p.x,p.z)+(1.75+k*1.03)*p.s,p.z);dummy.scale.setScalar(p.s);dummy.rotation.set(0,p.r+k*.35,0)})}
// Rocks along cliff and forest.
for(let i=0;i<(sharedPreview?0:100);i++){const s=Math.floor(rnd()*4),u=range(-48,48),v=range(42,49);let x=s%2?u:v*(s===0?1:-1),z=s%2?v*(s===1?1:-1):u;if(Math.abs(x)<7.5&&Math.abs(z)>35||caveClear(x,z,1))continue;if(!desert&&Math.abs(z-riverZ(x))<riverW(x)/2+1)continue;const o=mesh(rockGeo,stone,x,groundY(x,z)+range(.12,.35),z);o.scale.set(range(.45,1.4),range(.4,1.1),range(.45,1.3));o.rotation.y=rnd()*6}
for(let i=0;i<(sharedPreview?0:45);i++){const p=rim[Math.floor(rnd()*rim.length)];const o=mesh(rockGeo,stone,p[0]*.99,range(-6,-1),p[1]*.99);o.scale.set(range(.4,1.5),range(.5,1.4),range(.4,1.4));o.rotation.y=rnd()*6}
}
// Biome-matched masonry keep, inspired by the original Aetheris castle.
const wall=mat(abyss?0x65616d:desert?0xc2a477:0xb0afa3),trim=mat(abyss?0x92879e:desert?0xe0c396:0xd6d3c5),roof=mat(abyss?0x51376f:0x375b85),roofLight=mat(abyss?0x75558d:0x53759b),dark=mat(0x38332c),red=mat(0x8b322b),iron=mat(0x45484a),gold=mat(0xc5a15a);
function cylinder(rt,rb,h,n,m,x,y,z){return mesh(new T.CylinderGeometry(rt,rb,h,n),m,x,y,z)}
function banner(x,y,z,m){box(.09,2.1,.09,wood,x,y,z);box(1.05,.07,.09,gold,x+.48,y+.8,z);box(.89,1.15,.045,m,x+.48,y+.2,z);box(.18,.48,.055,gold,x+.48,y+.2,z)}
const masonry=(abyss?[0x625c6c,0x726a7a,0x514c5e,0x86778e]:desert?[0xc3a375,0xb6966c,0xd0b38a,0xc9aa7c]:[0xa5a69a,0xbdbcb0,0x969b94,0xc9c7ba]).map(mat);
function blockWall(x,z,w,d,h){box(w,h,d,wall,x,h/2+.35,z);for(let row=0;row<Math.floor(h/.48);row++){const y=.59+row*.48;for(let i=0;i<Math.floor(w/.7);i++){let xx=x-w/2+.35+i*.7+(row%2)*.15;for(const sign of [-1,1])box(.65,.43,.07,masonry[(i+row*3+(sign>0?1:0))%4],xx,y,z+sign*d/2)}for(let i=0;i<Math.floor(d/.7);i++){let zz=z-d/2+.35+i*.7+(row%2)*.15;for(const sign of [-1,1])box(.07,.43,.65,masonry[(i+row*3+(sign>0?2:0))%4],x+sign*w/2,y,zz)}}}
function battlements(x,z,w,d,y){box(w+.32,.25,d+.32,trim,x,y,z);for(let i=0;i<Math.floor(w/.9);i++)for(const sign of [-1,1])box(.58,.62,.52,trim,x-w/2+.45+i*.9,y+.39,z+sign*d/2);for(let i=1;i<Math.floor(d/.9)-1;i++)for(const sign of [-1,1])box(.52,.62,.58,trim,x+sign*w/2,y+.39,z-d/2+.45+i*.9)}
function keepTower(x,z,h,r,covered){cylinder(r*1.1,r*1.15,.5,10,trim,x,.6,z);cylinder(r,r,h,10,wall,x,.35+h/2,z);for(let j=0;j<Math.floor(h/.48);j++){const y=.58+j*.48;for(let k=0;k<10;k++){const ang=(k+(j%2)*.5)*Math.PI/5;const o=box(.57,.43,.13,masonry[(j+k)%4],x+Math.sin(ang)*r*.96,y,z+Math.cos(ang)*r*.96);o.rotation.y=ang}}cylinder(r*1.17,r*1.13,.3,10,trim,x,h+.35,z);for(let k=0;k<8;k++){const ang=k*Math.PI/4;const o=box(.48,.63,.43,trim,x+Math.sin(ang)*r*1.03,h+.76,z+Math.cos(ang)*r*1.03);o.rotation.y=ang}if(covered){cylinder(r*.66,r*.98,.65,10,roof,x,h+1.0,z);cylinder(r*.34,r*.72,.65,10,roofLight,x,h+1.58,z);cylinder(0,r*.40,.85,10,roof,x,h+2.22,z)}for(let k=0;k<4;k++){const ang=k*Math.PI/2;const o=box(.24,.75,.1,dark,x+Math.sin(ang)*r*1.01,h*.68,z+Math.cos(ang)*r*1.01);o.rotation.y=ang}}
const kz=47.4;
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
const flames=[];
for(const caveX of crossingLanes){
const caveGroup=new T.Group();scene.add(caveGroup);caveGroup.position.x=caveX;
if(crossing){
 // Carved entrance at z=-44.2, matching the rim's half-tile tunnel void.
 // The mossy rock surround is shallow. The solid cave roof belongs to
 // the terrain itself, rather than a second boulder sitting in a notch.
 caveGroup.name='Crossing · Carved cavern '+(crossingLanes.indexOf(caveX)+1);
 const p=[],col=[],phase=caveX*.093,front=-44.2,noise=(i,k)=>Math.sin(i*2.47+k*1.81+phase),palette=[0x7f8981,0x90978a,0x6d7973,0x848d81,0x9c9f90];
 function tri(a,b,c,color,tone=1){p.push(...a,...b,...c);const q=new T.Color(color).multiplyScalar(tone);for(let k=0;k<3;k++)col.push(q.r,q.g,q.b)}
 function strip(a,b,colors,tone=1){for(let i=0;i<a.length-1;i++){const j=i+1;tri(a[i],b[i],b[j],colors[i%colors.length],tone*(.94+.07*noise(i,1)));tri(a[i],b[j],a[j],colors[(i+1)%colors.length],tone*(.97+.05*noise(i,2)));}}
 const opening=[[-2.13,0],[-2.18,1.1],[-2.13,2.06],[-1.74,2.99],[-.96,3.55],[-.12,3.71],[.82,3.57],[1.69,3.03],[2.12,2.12],[2.18,1.10],[2.13,0]];
 const rockOutline=[[-3.15,0],[-3.19,1.25],[-3.05,2.55],[-2.98,4.41],[-1.57,4.68],[-.05,4.87],[1.40,4.66],[2.98,4.43],[3.15,2.62],[3.16,1.21],[3.12,0]];
 const lip=opening.map(([x,y],i)=>[x*(1+.022*noise(i,1)),y===0?0:y*(1+.024*noise(i,2)),front+.26+.09*noise(i,3)]);
 const trim=opening.map(([x,y],i)=>[x*1.18,y===0?0:y*1.11+.04,front+.06+.10*noise(i,4)]);
 const edge=rockOutline.map(([x,y],i)=>[x*(1+.025*noise(i,5)),y===0?0:y*(1+.018*noise(i,6)),front+.02+.04*noise(i,7)]);
 const inner=opening.map(([x,y],i)=>[x*.96,y*.96,front-.58-.11*noise(i,8)]);
 const deeper=opening.map(([x,y],i)=>[x*.79,y*.82,front-2.65-.13*noise(i,9)]);
 strip(lip,trim,[0x969b8d,0xa1a599,0x878f84,0x93998d],1.04);strip(trim,edge,palette,.95);
 strip(lip,inner,[0x58645b,0x46524c,0x657168],.89);strip(inner,deeper,[0x303d35,0x37443a,0x242e28],.84);
 // Subtle seams keep the entrance like worn stone rather than an ornate
 // man-made building; moss on the upper stone joins the turf.
 for(let i=2;i<8;i++){const a=trim[i],b=trim[i+1],c=edge[i],d=edge[i+1],lerp=(a,b,t)=>a.map((v,k)=>v+(b[k]-v)*t);if(i%3===1)continue;
  const m1=lerp(a,c,.52),m2=lerp(b,d,.47),m3=lerp(a,c,.90),m4=lerp(b,d,.88);for(const v of [m1,m2,m3,m4])v[2]+=.028;
  tri(m1,m3,m2,0x667e46,.96);tri(m2,m3,m4,0x7b8e50,.96);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();
 const surround=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide,roughness:1}));surround.name='Mossy natural stone opening';surround.castShadow=true;surround.receiveShadow=true;caveGroup.add(surround);
 const door=new T.Shape();door.moveTo(deeper[0][0],deeper[0][1]);for(let i=1;i<deeper.length;i++)door.lineTo(deeper[i][0],deeper[i][1]);door.closePath();const shadow=new T.Mesh(new T.ShapeGeometry(door),new T.MeshBasicMaterial({color:0x111811,side:T.DoubleSide}));shadow.position.z=front-2.82;caveGroup.add(shadow);
 function add(geo,material,x,y,z){const o=new T.Mesh(geo,material);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;caveGroup.add(o);return o}
 const threshold=add(new T.CircleGeometry(1,18),mat(0x887e5f),0,.053,front+1.75);threshold.rotation.x=-Math.PI/2;threshold.scale.set(2.61,1.46,1);threshold.castShadow=false;
 // Distinct worn voussoir stones follow the irregular rock-cut arch
 // instead of the previous giant angular shell. Small relief catches light.
 const archMat=[0x9b9e90,0xa7aa9b,0x8c9589,0x969f91].map(mat);
 for(let i=0;i<lip.length-1;i++){
  const pts=[lip[i],lip[i+1],trim[i+1],trim[i]],cx=pts.reduce((n,v)=>n+v[0],0)/4,cy=pts.reduce((n,v)=>n+v[1],0)/4;
  const sh=new T.Shape();pts.forEach((v,k)=>{const x=cx+(v[0]-cx)*.91,y=cy+(v[1]-cy)*.91;k?sh.lineTo(x,y):sh.moveTo(x,y)});sh.closePath();
  const geo=new T.ExtrudeGeometry(sh,{depth:.24+.034*noise(i,3),bevelEnabled:true,bevelThickness:.035,bevelSize:.036,bevelSegments:1,steps:1});
  const stone=add(geo,archMat[(i+crossingLanes.indexOf(caveX))%4],0,0,front+.23+.05*noise(i,4));stone.name='Weathered arch stone';
 }
 const rockMaterials=[0x8c9688,0x737d73,0x9c9f90,0x78876c].map(mat);
 for(let k=0;k<7;k++){const x=(k%3-1)*1.19+.18*noise(k,0),z=front+.72+(Math.floor(k/3))*.55,w=.36+.13*(.5+.5*noise(k,4));const a=add(new T.CylinderGeometry(w,w*1.05,.07,6),rockMaterials[k%4],x,.093,z);a.scale.set(1.28,1,.75);a.rotation.y=.4*noise(k,3);}
 for(const side of [-1,1]){
  for(let k=0;k<4;k++){const x=side*(2.71+.29*k),z=front+.42+.25*noise(k,side+2),ground=groundY(caveX+x,z),w=.30+.25*(.5+.5*noise(k,side+5));const o=add(rockGeo,rockMaterials[k%4],x,ground+w*.28,z);o.scale.set(w*1.42,w*.65,w);o.rotation.y=noise(k,side+4);}
  const x=side*2.73,z=front+.91,y=groundY(caveX+x,z),metal=iron;
  add(new T.CylinderGeometry(.15,.20,.78,7),metal,x,y+.39,z);add(new T.CylinderGeometry(.25,.16,.17,8),metal,x,y+.83,z);
  const f=add(new T.ConeGeometry(.14,.42,6),new T.MeshStandardMaterial({color:0xffc774,emissive:0xf69b37,emissiveIntensity:.88}),x,y+1.08,z);flames.push(f);
  const light=new T.PointLight(0xffb45b,5,4.2,2);light.position.set(x,y+1.21,z+.15);caveGroup.add(light);
 }
 continue;
}
function mesh(g,m,x,y,z){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;caveGroup.add(o);return o}
function box(w,h,d,m,x,y,z){return mesh(new T.BoxGeometry(w,h,d),m,x,y,z)}
function cylinder(rt,rb,h,n,m,x,y,z){return mesh(new T.CylinderGeometry(rt,rb,h,n),m,x,y,z)}
// Natural cavern: continuous weathered rock arch, recessed tunnel and buried strata.
const caveZ=-48.3,caveFront=-43.0;
const colorsRock=abyss?[0x474351,0x575062,0x6a6176,0x393543,0x51495e]:desert?[0xa98256,0xb69263,0xc3a377,0x8d6948,0xb08a60]:[0x74776b,0x85877a,0x666b61,0x535b52,0x96978a];
const caveStone=colorsRock.map(mat),caveDark=new T.MeshBasicMaterial({color:0x090b09,side:T.DoubleSide});
const cv=[],cc=[];function caveTri(a,b,d,color){cv.push(...a,...b,...d);const k=new T.Color(color);for(let j=0;j<3;j++)cc.push(k.r,k.g,k.b)}
// The lower ends are vertical jambs; the upper arc is rounded, with a slightly asymmetric profile.
const inner=[[-2.15,0],[-2.22,1.15],[-2.08,2.18],[-1.68,3.02],[-.93,3.53],[-.12,3.69],[.78,3.56],[1.55,3.07],[2.01,2.30],[2.18,1.18],[2.12,0]];
const outer=[[-6.4,-.18],[-6.15,1.25],[-5.35,2.8],[-4.25,4.05],[-2.65,5.0],[-.25,5.48],[2.18,5.14],[3.8,4.42],[4.95,3.18],[5.85,1.55],[6.2,-.18]].map(([x,y],i)=>crossing?[x*(1+.045*Math.sin(i*.9+caveX*.12)),y*(1+.095*Math.cos(i*.82+caveX*.11))]:[x,y]);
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
for(const x of [-3.05,3.05]){const warm=new T.PointLight(0xffa34f,8,5,2);warm.position.set(x,1.45,caveFront+.75);caveGroup.add(warm);cylinder(.12,.20,.85,7,iron,x,.425,caveFront+.47);cylinder(.28,.17,.20,8,iron,x,.91,caveFront+.47);for(let j=0;j<3;j++){const o=mesh(new T.ConeGeometry(.12,.43,6),new T.MeshStandardMaterial({color:j%2?0xffdc80:0xf88332,emissive:0xf56b11,emissiveIntensity:1}),x+(j-1)*.075,1.17,caveFront+.47);flames.push(o)}}
}
if(!sharedPreview&&!rimKit){
// Environmental dressing, kept outside the 31x31 buildable field except flat road marks.
let ds=711;const dr=()=>{ds=(Math.imul(ds,1664525)+1013904223)>>>0;return ds/4294967296};const rr=(a,b)=>a+(b-a)*dr();
function detailBatch(geo,material,items,shadow=false){if(sharedPreview||!items.length)return;const m=new T.InstancedMesh(geo,material,items.length);items.forEach((p,i)=>{dummy.position.set(p.pos[0],p.pos[1]+groundY(p.pos[0],p.pos[2]),p.pos[2]);dummy.rotation.set(...(p.rot||[0,0,0]));dummy.scale.set(...p.scale);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);if(p.color)m.setColorAt(i,new T.Color(p.color));});m.castShadow=shadow;m.receiveShadow=true;scene.add(m)}
const bushes=[],grassBlades=[],pebbles=[],flowers=[],reeds=[];
function safeBorder(x,z){return (Math.abs(x)>41.4||Math.abs(z)>41.4)&&Math.abs(x)<48.1&&z>-60.1&&z<54.1&&!(Math.abs(x)<8.5&&Math.abs(z)>39)&&!caveClear(x,z,.7)&&(desert||Math.abs(z-riverZ(x))>riverW(x)/2+.85)}
for(let i=0;i<1450;i++){const x=rr(-48,48),z=rr(-60,54);if(!safeBorder(x,z))continue;const s=rr(.22,.65);if(i%4===0){for(let j=0;j<3;j++)bushes.push({pos:[x+rr(-.35,.35),s*.6,z+rr(-.35,.35)],scale:[s,s*.8,s],rot:[0,rr(0,6.28),0],color:[0x355b32,0x466b37,0x58763b][j]});}else{for(let j=0;j<4;j++)grassBlades.push({pos:[x+rr(-.22,.22),s*.42,z+rr(-.22,.22)],scale:[.07,s,.055],rot:[rr(-.3,.3),rr(0,6.28),rr(-.3,.3)],color:i%2?0x4b7135:0x718b42});if(i%7===0)flowers.push({pos:[x,s*.65,z],scale:[.09,.09,.09],color:i%3?0xe7dfb1:0xd9b653});}if(i%5===0)pebbles.push({pos:[x,.10,z],scale:[s*.7,s*.34,s*.5],rot:[0,rr(0,6.28),0],color:i%2?0x8e8a78:0xa39a83})}
if(!desert)for(let i=0;i<65;i++){const x=rr(-46,46),side=i%2?1:-1,z=riverZ(x)+side*(riverW(x)/2+rr(.38,.70));if(Math.abs(x)<8)continue;for(let j=0;j<4;j++)reeds.push({pos:[x+rr(-.18,.18),.32,z+rr(-.16,.16)],scale:[.06,rr(.35,.70),.07],rot:[0,rr(0,6.28),rr(-.2,.2)],color:0x7d9541})}
if(!desert&&!abyss){detailBatch(rockGeo,mat(0xffffff),bushes);detailBatch(new T.ConeGeometry(1,1,3),mat(0xffffff),grassBlades);}detailBatch(rockGeo,mat(0xffffff),pebbles);if(!desert&&!abyss)detailBatch(new T.IcosahedronGeometry(1,0),mat(0xffffff),flowers);detailBatch(new T.ConeGeometry(1,1,3),mat(0xffffff),reeds);
}
// Desert scenery and stone bridge, with no roads through either maze.
if(desert){
 const sandstone=mat(abyss?0x745766:0xb88c54),sandTop=mat(abyss?0x947482:0xcfa56b),cactus=mat(abyss?0x594257:0x71814b);
 for(let i=0;i<35;i++){const p=trees[i];if(!p)break;const o=mesh(rockGeo,i%2?sandstone:sandTop,p.x,groundY(p.x,p.z)+.65,p.z);o.scale.set(1.2+p.s,.8+p.s*.6,1.1+p.s);o.rotation.y=p.r;}
 for(let i=35;i<60;i++){const p=trees[i];if(!p)break;const h=1.5+p.s; cylinder(.22,.29,h,7,cactus,p.x,h/2,p.z);for(const side of [-1,1]){const arm=cylinder(.12,.15,.75,6,cactus,p.x+side*.32,h*.57,p.z);arm.rotation.z=side*-.9;cylinder(.12,.15,.55,6,cactus,p.x+side*.58,h*.75,p.z)}}
}
if(crossing){
 // Direct port of the main-game bridge mesh. Preserve its longitudinal profile and increase width by 25%.
 const THREE=T,S=40;
 function box(g,x,z,y,w,d,h,color){const o=new T.Mesh(new T.BoxGeometry(w,h,d),mat(color));o.position.set(x,y+h/2,z);o.castShadow=true;o.receiveShadow=true;g.add(o);return o}
    const stone=['#777b77','#989a91','#aaa99e','#c0bbae'],cap='#d2c9b6',mortar='#535954';
    const bridgeWidth=(S-1)*1.25,span=S*4.25,half=span/2;
    for(const bx of crossingLanes){
      const g=new THREE.Group();g.position.set(bx,0,0);g.rotation.y=Math.PI/2;g.scale.setScalar(2.6/S);scene.add(g);
      if(globalThis.AetherisWorld?.crossingBridge){globalThis.AetherisWorld.crossingBridge(THREE,g,{unit:S,box,mat,abyss,widthScale:1.25,spanTiles:4.25,rise:24,archFoot:-12,archRise:27});continue}
      const deckY=x=>.35+24*Math.max(0,1-(x/half)**2);
      // Deep masonry arch, with a visibly open channel beneath the deck.
      const inner=half-14,archY=x=>-12+27*Math.sqrt(Math.max(0,1-(x/inner)**2));
      for(const side of [-1,1]){
        const z=side*(bridgeWidth/2-4);
        const shape=new THREE.Shape();shape.moveTo(-half,-12);for(let k=0;k<=40;k++){const x=-half+2*half*k/40;shape.lineTo(x,deckY(x)-1)}shape.lineTo(half,-12);shape.lineTo(inner,-12);
        for(let j=0;j<=32;j++){const x=inner*(1-2*j/32);shape.lineTo(x,archY(x))}
        shape.lineTo(-half,-12);shape.closePath();
        if(side===-1){const arch=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:bridgeWidth,bevelEnabled:false}),mat(stone[0]));arch.position.z=-bridgeWidth/2;arch.castShadow=true;arch.receiveShadow=true;g.add(arch);}
        for(let j=0;j<17;j++){
          const a=j*Math.PI/17,b=(j+1)*Math.PI/17,sh=new THREE.Shape();
          const point=(t,r)=>[Math.cos(t)*(inner+r),-12+Math.sin(t)*(27+r)];
          sh.moveTo(...point(a+.012,0));sh.lineTo(...point(b-.012,0));sh.lineTo(...point(b-.012,5));sh.lineTo(...point(a+.012,5));sh.closePath();
          const m=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:1.8,bevelEnabled:false}),mat(stone[j%3+1]));m.position.z=side*bridgeWidth/2-(side<0?1.8:0);m.castShadow=true;g.add(m);
        }
        for(const x of [-half+6,half-6]){box(g,x,z,-28,12,10,30,stone[0]);box(g,x,z,-12,14,11,3,stone[2]);}
      }
      // Subtle curved deck, individual staggered flagstones and a central clear walking lane.
      const n=18,dx=span/n;
      for(let j=0;j<n;j++){
        const x=-half+(j+.5)*dx,y=deckY(x),slope=Math.atan((deckY(x+dx/2)-deckY(x-dx/2))/dx);
        const slab=box(g,x,0,y-2.1,dx+.12,bridgeWidth,2.2,mortar);slab.rotation.z=slope;
        const usable=bridgeWidth-10,cols=5;
        for(let k=0;k<cols;k++){const zz=-usable/2+(k+.5)*usable/cols;const p=box(g,x,zz,y,dx-.38,usable/cols-.35,1.05,stone[(j*7+k*3)%4]);p.rotation.z=slope;}
        for(const side of [-1,1]){
          const zz=side*(bridgeWidth/2-3.4);
          const wall=box(g,x,zz,y,dx-.25,6.2,10.5,stone[(j+2)%4]);wall.rotation.z=slope;
          const coping=box(g,x,zz,y+10.2,dx-.12,8,2.5,cap);coping.rotation.z=slope;
          if(j%3===1){box(g,x,zz,y,7.2,8,13,stone[1]);box(g,x,zz,y+13,9,9.5,2.1,cap);}
        }
      }
      // Four substantial gateway pillars, stone plinths, royal blue shields and lanterns.
      for(const side of [-1,1])for(const x of [-half+5,half-5]){
        const z=side*(bridgeWidth/2-4);
        box(g,x,z,0,10,10,3,stone[0]);box(g,x,z,3,8.5,8.5,18,stone[1]);box(g,x,z,10,9,9,2,stone[2]);box(g,x,z,21,11,11,3,cap);
        box(g,x,z,24,7.5,7.5,2,'#3b4144');
        const glow=new THREE.Mesh(new THREE.BoxGeometry(5.7,8.5,5.7),new THREE.MeshStandardMaterial({color:'#ffe4a0',emissive:'#ffb844',emissiveIntensity:1.5,roughness:.6}));glow.position.set(x,30.25,z);g.add(glow);
        for(const dx of [-3,3])for(const dz of [-3,3])box(g,x+dx,z+dz,26,.9,.9,8.5,'#3b4144');
        box(g,x,z,34.5,8.3,8.3,1.5,'#3b4144');const roof=new THREE.Mesh(new THREE.ConeGeometry(6,5,4),mat('#41474b'));roof.position.set(x,38.5,z);roof.rotation.y=Math.PI/4;g.add(roof);
        box(g,x,z,41,1.6,1.6,2,'#c5a15a');
        const shield=new THREE.Shape();shield.moveTo(-3.5,4);shield.lineTo(3.5,4);shield.lineTo(3.5,-1);shield.lineTo(0,-4);shield.lineTo(-3.5,-1);shield.closePath();
        const badge=new THREE.Mesh(new THREE.ShapeGeometry(shield),new THREE.MeshStandardMaterial({color:abyss?0x59427e:0x315b89,side:THREE.DoubleSide}));badge.position.set(x,13,z+side*4.5);g.add(badge);
        box(g,x,z+side*4.8,12,1,.5,5,'#d5ad5c');
      }
      // Flared bank-side stone aprons, outside the reserved water strip and not raised above walking level.
      for(const sign of [-1,1])for(let j=0;j<2;j++){const x=sign*(half+3+j*5);for(let k=0;k<5;k++)box(g,x,(k-2)*(bridgeWidth+4+j*2)/5,-1,4.7,(bridgeWidth+4+j*2)/5-.4,1,stone[(j+k)%4]);}
    }

 // Shoreline geometry and attached cut faces are provided by crossingBanks.
 // Stone fragments still frame each bridge without narrowing the lane.
 for(const bx of crossingLanes)for(const side of [-1,1])for(const flank of [-1,1]){
  const x=bx+flank*2.11,z=side*3.73,q=mesh(new T.DodecahedronGeometry(.38,0),mat(0x9da69b),x,-.03,z);q.scale.set(1.30,.80,1.10);q.rotation.y=range(0,6.28);
 }

}

let outerScenery,normalMist;const outerFragments=[],mistClock={value:0};
if(sharedPreview||rimKit){outerScenery=sharedPreview?.debris||null;normalMist=sharedPreview?.mist||null;}else{
// Detached islands with grass caps, exposed soil and stone strata; slow independent motion.
outerScenery=new T.Group();scene.add(outerScenery);
if(!abyss&&!sharedPreview){for(let k=0;k<9;k++){const a=k*6.283/9+range(-.15,.15),dx=Math.cos(a),dz=Math.sin(a),radius=1/Math.max(Math.abs(dx)/50,Math.abs(dz)/(dz<0?62:56));for(let j=0;j<2;j++){const w=j?range(.9,2.3):range(3.8,6.6),r=radius+8+w+j*4,x=dx*r-dz*j*3,z=dz*r+dx*j*3,g=new T.Group(),p=[],colors=[],rows=[];for(let t=0;t<4;t++){let row=[];for(let i=0;i<8;i++){const angle=i*Math.PI/4,scale=[1,.95,.73,.32][t]*range(.85,1.15);row.push([Math.cos(angle)*w*.5*scale,-t*w*.30,Math.sin(angle)*w*.42*scale])}rows.push(row)}function f(a,b,c,color){p.push(...a,...b,...c);const v=new T.Color(color).multiplyScalar(range(.87,1.1));for(let i=0;i<3;i++)colors.push(v.r,v.g,v.b)}for(let i=0;i<8;i++){const n=(i+1)%8;f([0,.1,0],rows[0][n],rows[0][i],desert?0xc3a16b:0x55783c);for(let t=0;t<3;t++){const color=t===0?0x8a7655:shades[(i+t)%5];f(rows[t][i],rows[t+1][i],rows[t][n],color);f(rows[t][n],rows[t+1][i],rows[t+1][n],color)}f([0,-w*1.1,0],rows[3][i],rows[3][n],shades[4])}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();const o=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide,roughness:.95}));g.add(o);const y=-range(2,8)-j*2;g.position.set(x,y,z);outerScenery.add(g);outerFragments.push({g,y,phase:range(0,6.28),speed:range(.12,.3)})}}}
normalMist=new T.Group();scene.add(normalMist);const mistMat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{time:mistClock,tint:{value:new T.Color(desert?0xc4aa85:0xb2c7c6)}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 v;uniform float time;uniform vec3 tint;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){vec2 p=(v-.5)*2.;float mask=pow(max(0.,1.-dot(p,p)),2.);float d=n(v*5.+vec2(time*.035,0.))*.65+n(v*12.)*.35;gl_FragColor=vec4(tint,mask*d*.13);}`});
if(!abyss&&!sharedPreview)for(let k=0;k<13;k++){const a=k*2.39996,x=Math.cos(a)*range(61,82),z=Math.sin(a)*range(65,86),o=new T.Mesh(new T.PlaneGeometry(range(22,38),range(10,18)),mistMat);o.position.set(x,-range(5,15),z);o.rotation.x=-Math.PI/2;normalMist.add(o)}
}
// Small weathered ruin terraces away from water and entrance structures.
if(!abyss&&!sharedPreview){const ruinMat=mat(desert?0xaa906c:0x898b7d),capMat=mat(desert?0xc2ac87:0xa6a798);for(const [x,z,rot] of [[-44,16,Math.PI/2],[44,-17,-Math.PI/2]]){const g=new T.Group();g.position.set(x,groundY(x,z)-.25,z);g.rotation.y=rot;scene.add(g);for(let j=0;j<5;j++){const h=.25+j*.22,o=new T.Mesh(new T.BoxGeometry(2.8,h,.48),j%2?ruinMat:capMat);o.position.set(0,h/2,j*.47);o.castShadow=o.receiveShadow=true;g.add(o)}for(let j=0;j<4;j++){const o=new T.Mesh(new T.BoxGeometry(.7,.55,1),ruinMat);o.position.set(-1.6,.3+j*.52,2.7);o.rotation.y=range(-.09,.09);o.castShadow=true;g.add(o)}}}
// The castle and cave reuse many identical masonry blocks. Instance those
// static pieces only on this test map to avoid hundreds of individual draws.
// World-space transformations are converted back to scene-local coordinates.
if(variant==='forest'){
 scene.updateWorldMatrix(true,true);const inverse=scene.matrixWorld.clone().invert(),groups=new Map();
 scene.traverse(o=>{
  if(!o.isMesh||o.isInstancedMesh||o.geometry?.type!=='BoxGeometry'||Array.isArray(o.material)||!o.visible)return;
  // Leave the exterior kit alone; it already uses its own batches.
  for(let p=o;p;p=p.parent)if(p===sharedPreview.group)return;
  const p=o.geometry.parameters,k=[o.material.uuid,p.width,p.height,p.depth,p.widthSegments,p.heightSegments,p.depthSegments,o.castShadow,o.receiveShadow].join('|');
  if(!groups.has(k))groups.set(k,[]);groups.get(k).push(o);
 });
 for(const list of groups.values()){
  if(list.length<4)continue;
  const first=list[0],m=new T.InstancedMesh(first.geometry,first.material,list.length),matrix=new T.Matrix4();
  m.name='Frontier static masonry';m.castShadow=first.castShadow;m.receiveShadow=first.receiveShadow;
  list.forEach((o,i)=>{matrix.multiplyMatrices(inverse,o.matrixWorld);m.setMatrixAt(i,matrix)});
  m.instanceMatrix.needsUpdate=true;
  for(const o of list){o.removeFromParent();if(o.geometry!==first.geometry)o.geometry.dispose()}
  scene.add(m);
 }
}
return {group:scene,grid,fieldDressing,debris:sharedPreview?.debris||outerScenery,mist:sharedPreview?.mist||normalMist,tick(t){sharedPreview?.tick(t);rimKit?.tick(t);mistClock.value=t*.001;for(const f of outerFragments){f.g.position.y=f.y+.28*Math.sin(t*.001*f.speed+f.phase);f.g.rotation.y=.045*Math.sin(t*.0001+f.phase)}waterMat.uniforms.uTime.value=t*.001;flames.forEach((o,i)=>{o.scale.y=.8+.2*Math.sin(t*.006+i*2.1);o.rotation.z=.12*Math.sin(t*.004+i)})}};
}

function profile(id,C,unit=48,depth=1){
 const exact=['frontier','crossing','desert'].includes(id),abyss=id==='abyss',bastion=id==='bastions';
 const native=exact?2.6:abyss?2:40,scale=unit/native,half=C*native/2,edge=half+Math.max(8*native,half*.24);
 const pos=exact?[105,105,125]:abyss?[116,105,132]:bastion?[7000,7800,8400]:[edge*2,edge*2.1,edge*2.3];
 const h=id==='crossing'?76:exact?65:abyss?76:bastion?(half+25*native)*1.15:id==='crossroads'?(half+10*native)*1.18:id==='triad'?(half+16*native)*1.18:id==='citadel'?(half+12*native)*1.20:id==='labyrinth'?(half+12*native)*1.19:id==='divide'?(half+10*native)*1.24:edge*1.15;
 return {native,scale,h:h*scale,zoom:exact?.9:abyss?.94:1,yaw:bastion?Math.PI*.87:Math.atan2(pos[0],pos[2]),pitch:id==='crossing'?Math.PI*47/180:abyss?Math.PI*48/180:id==='bastions'?Math.PI*49/180:id==='triad'?Math.PI*42/180:id==='crossroads'?Math.PI*50/180:id==='citadel'?Math.PI*58/180:id==='labyrinth'?Math.PI*57/180:id==='divide'?Math.PI*53/180:Math.atan2(pos[1],Math.hypot(pos[0],pos[2])),distance:Math.hypot(...pos)*scale,ambient:id==='abyss'?abyssLandscapeFor(depth).ambient:null,groundLight:id==='abyss'?abyssLandscapeFor(depth).ground:null,sunLight:id==='abyss'?abyssLandscapeFor(depth).sun:null,background:id==='abyss'?abyssLandscapeFor(depth).sky:id==='frontier'?0x83b9c4:global.AetherisBiomeKit.theme(id).sky,exposure:abyss?.99:bastion||!exact||id==='desert'||id==='frontier'?1:.92};
}
function buildSharedScene(T,{parent,id,C,unit=48,layout,depth=1,kitModule,camera,active=()=>true}){
 const p=profile(id,C,unit,depth);let built;
 if(['frontier','crossing','desert'].includes(id)){
  if(C!==31)throw Error('Reference preview requires its original 31×31 grid');
  const anchor=new T.Group();parent.add(anchor);if((id==='frontier'||id==='desert')&&layout.baseDirection==='N')anchor.rotation.y=Math.PI;
  built=buildExactPreviewScene(T,{parent:anchor,variant:id==='crossing'?'river':id==='desert'?'desert':'forest',unit,terrainFlip:false});
  if(id!=='frontier'){built.fieldDressing=global.AetherisBiomeKit.fieldDressing(T,{parent:built.group,id,C,S:2.6,layout,reverse:id==='desert'&&layout.baseDirection==='N',floorOffset:.034});global.AetherisBiomeKit.batchMasonry(T,built.group);}
  return built;
 }
 const root=new T.Group();parent.add(root);root.scale.setScalar(p.scale);
 if(id==='abyss')built=buildAbyssTestScene(T,{parent:root,halfField:41,C:41,S:2,depth,layout,kitModule,camera});
 else if(id==='bastions')built=buildBastionTestScene(T,{parent:root,C,S:40,layout});
 else built=buildTacticalTestScene(T,{parent:root,mapId:id,C,S:40,layout,active});
 const accent=id==='abyss'?abyssThemeFor(depth).accent:undefined;
 built.fieldDressing=global.AetherisBiomeKit.fieldDressing(T,{parent:built.group,id,C,S:p.native,layout,height:i=>id==='convergence'?(layout.heights?.get(i)||0):0,accent});
 if(id==='abyss'){
  for(const batch of built.fieldDressing.batches){
   const isCrystal=batch.mesh.name.includes('crystal');
   batch.rows.forEach((row,i)=>{
    const x=(row.tile%C+.5)*p.native-C*p.native/2,z=(Math.floor(row.tile/C)+.5)*p.native-C*p.native/2;
    const col=abyssBattlefieldColor(T,depth,x,z,p.native).multiplyScalar(isCrystal?.72:.91).lerp(row.color,isCrystal?.23:.13);
    batch.mesh.setColorAt(i,col);
   });batch.mesh.instanceColor.needsUpdate=true;
  }
 }
 global.AetherisBiomeKit.batchMasonry(T,built.group);
 return built;
}
global.AetherisTestScene=Object.freeze({profile,abyssThemes,abyssThemeFor,buildSharedScene,buildExactPreviewScene,buildForestTestScene,buildTacticalTestScene,buildBastionTestScene,buildCrossingTestScene,buildAbyssTestScene});
})(globalThis);


