/* Direct extraction of the forest scene from test-map.html; no gameplay state. */
(function(global){
function buildForestTestScene(T,{parent,half=40.3,rotation=0,gridVisible=true}){
const scene=new T.Group();parent.add(scene);scene.scale.setScalar(half/40.3);scene.rotation.y=rotation;
const abyss=false,desert=false,crossing=false,crossingLanes=[0];
let seed=173;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};const range=(a,b)=>a+(b-a)*rnd();
const mat=c=>new T.MeshStandardMaterial({color:c,flatShading:true,roughness:.95});
const stone=mat(0x858783),wood=mat(0x765033),rockGeo=new T.DodecahedronGeometry(1,0);
function mesh(g,m,x,y,z){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;scene.add(o);return o}
function box(w,h,d,m,x,y,z){return mesh(new T.BoxGeometry(w,h,d),m,x,y,z)}
const sharedPreview=global.AetherisWorld.frontier(T,{half:40.3,creek:true,clear:(x,z,p=0)=>!(z<-40&&Math.abs(x)<8.5+p&&z>-55-p)});
scene.add(sharedPreview.group);const groundY=sharedPreview.height;
const verts=[],cols=[];for(let x=0;x<31;x++)for(let z=0;z<31;z++){const a=x*2.6-40.3,b=z*2.6-40.3;if(crossing&&z>=14&&z<=16)continue;verts.push(a,.025,b,a,.025,b+2.6,a+2.6,.025,b,a+2.6,.025,b,a,.025,b+2.6,a+2.6,.025,b+2.6);const c=sharedPreview?globalThis.AetherisWorld.grassColor(T,z*31+x):new T.Color(abyss?(desert?0x75616c:crossing?0x57586c:0x535064):desert?0xc3a16b:0x55763b).multiplyScalar(range(.84,1.10));for(let j=0;j<6;j++)cols.push(c.r,c.g,c.b)}
const gg=new T.BufferGeometry();gg.setAttribute('position',new T.Float32BufferAttribute(verts,3));gg.setAttribute('color',new T.Float32BufferAttribute(cols,3));gg.computeVertexNormals();mesh(gg,new T.MeshStandardMaterial({vertexColors:true,roughness:1}),0,0,0).castShadow=false;
const grid=new T.Group();const linePoints=[];for(let i=0;i<=31;i++){let p=-40.3+i*2.6;if(crossing){if(i<=14||i>=17)linePoints.push(-40.3,0,p,40.3,0,p);linePoints.push(p,0,-40.3,p,0,-3.9,p,0,3.9,p,0,40.3)}else linePoints.push(-40.3,0,p,40.3,0,p,p,0,-40.3,p,0,40.3)}const gridLines=new T.LineSegments(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(linePoints,3)),new T.LineBasicMaterial({color:abyss?0x9a80ba:desert?0x9a7749:0x7f9a61,transparent:true,opacity:.20}));grid.add(gridLines);grid.position.y=.06;scene.add(grid);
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
for(const x of [-3.05,3.05]){const warm=new T.PointLight(0xffa34f,8,5,2);warm.position.set(x,1.45,caveFront+.75);caveGroup.add(warm);cylinder(.12,.20,.85,7,iron,x,.425,caveFront+.47);cylinder(.28,.17,.20,8,iron,x,.91,caveFront+.47);for(let j=0;j<3;j++){const o=mesh(new T.ConeGeometry(.12,.43,6),new T.MeshStandardMaterial({color:j%2?0xffdc80:0xf88332,emissive:0xf56b11,emissiveIntensity:1}),x+(j-1)*.075,1.17,caveFront+.47);flames.push(o)}}
}
if(!abyss){const ruinMat=mat(desert?0xaa906c:0x898b7d),capMat=mat(desert?0xc2ac87:0xa6a798);for(const [x,z,rot] of [[-44,16,Math.PI/2],[44,-17,-Math.PI/2]]){const g=new T.Group();g.position.set(x,groundY(x,z)-.25,z);g.rotation.y=rot;scene.add(g);for(let j=0;j<5;j++){const h=.25+j*.22,o=new T.Mesh(new T.BoxGeometry(2.8,h,.48),j%2?ruinMat:capMat);o.position.set(0,h/2,j*.47);o.castShadow=o.receiveShadow=true;g.add(o)}for(let j=0;j<4;j++){const o=new T.Mesh(new T.BoxGeometry(.7,.55,1),ruinMat);o.position.set(-1.6,.3+j*.52,2.7);o.rotation.y=range(-.09,.09);o.castShadow=true;g.add(o)}}}
return {group:scene,grid,debris:sharedPreview.debris,mist:sharedPreview.mist,tick(t){sharedPreview.tick(t);flames.forEach((o,i)=>{o.scale.y=.8+.2*Math.sin(t*.006+i*2.1);o.rotation.z=.12*Math.sin(t*.004+i)})}};
}
function buildTacticalTestScene(T,{parent,mapId,C,S,layout,active=()=>true,rune=()=>null}){
const scene=new T.Group();parent.add(scene);const lanes=layout.lanes,half=C*S/2,edge=half+Math.max(8*S,half*.24);
 const arcane=mapId==='convergence',ruined=mapId==='labyrinth'||mapId==='siege';
 const mat=color=>new T.MeshStandardMaterial({color,roughness:1,flatShading:true});
 const rockMat=mat(arcane?0x63586f:0x858783),grassMat=mat(arcane?0x51495b:0x55783c),wallMat=mat(arcane?0x51445e:0x8e9183);
 let seed=173;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296},range=(a,b)=>a+(b-a)*rnd();
 const at=i=>[(i%C+.5)*S-half,(Math.floor(i/C)+.5)*S-half];
 function mesh(g,m,x,y,z){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;scene.add(o);return o}
 function box(w,h,d,m,x,y,z){return mesh(new T.BoxGeometry(w,h,d),m,x,y,z)}
const frontierStyled=['crossroads','triad','citadel','labyrinth','siege'].includes(mapId);
let frontierDebris=null,frontierMist=null,frontierTick=()=>{};
if(frontierStyled){
 const scale=half/40.3,entries=[...(layout.caves||lanes).map(l=>l.entry),...(layout.edgeKeep?[layout.keepTile]:[])];
 const clear=(x,z,p=0)=>entries.every(i=>{const [a,b]=at(i);return Math.hypot(x-a,z-b)>9*scale+p});
 const world=globalThis.AetherisWorld.frontier(T,{half,clear,ruins:['labyrinth','siege'].includes(mapId)});scene.add(world.group);frontierDebris=world.debris;frontierMist=world.mist;frontierTick=t=>world.tick(t);
}else{
 const p=[],co=[],rim=[],n=40;for(let side=0;side<4;side++)for(let i=0;i<n;i++){const t=-edge+2*edge*i/n,v=edge+S*(.7*Math.sin(i*1.9+side)+.4*Math.sin(i*.7));rim.push(side===0?[t,-v]:side===1?[v,t]:side===2?[-t,v]:[-v,-t])}
 function tri(a,b,c,color){p.push(...a,...b,...c);const q=new T.Color(color).multiplyScalar(range(.9,1.08));for(let j=0;j<3;j++)co.push(q.r,q.g,q.b)}
 for(let i=0;i<rim.length;i++){const j=(i+1)%rim.length,a=[rim[i][0],-3,rim[i][1]],b=[rim[j][0],-3,rim[j][1]],d=[a[0]*.96,-S*3,a[2]*.96],e=[b[0]*.96,-S*3,b[2]*.96];tri([0,-3,0],b,a,arcane?0x51495b:0x55783c);tri(a,d,b,arcane?0x393342:0x805334);tri(b,d,e,arcane?0x504559:0x936641);tri([0,-S*5,0],e,d,0x494039)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(co,3));g.computeVertexNormals();mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true}),0,0,0);
}
 const valid=Array.from({length:C*C},(_,i)=>i).filter(i=>!layout.voidTiles?.has(i));const tiles=new T.InstancedMesh(new T.BoxGeometry(S-.2,2,S-.2),new T.MeshStandardMaterial({roughness:1}),valid.length),dummy=new T.Object3D();valid.forEach((i,k)=>{const [x,z]=at(i);dummy.position.set(x,(layout.heights?.get(i)||0)-1,z);dummy.updateMatrix();tiles.setMatrixAt(k,dummy.matrix);tiles.setColorAt(k,new T.Color(arcane?0x625b6d:0x55763b).multiplyScalar(frontierStyled?range(.84,1.10):range(.92,1.08)))});tiles.receiveShadow=true;scene.add(tiles);
 for(const i of layout.ruins||[]){const [x,z]=at(i);box(S*.94,range(S*.35,S*.9),S*.8,wallMat,x,S*.2,z)}
 for(const i of layout.cliffs||[]){const [x,z]=at(i);box(S*.98,24,S*.98,wallMat,x,12,z)}
 for(const i of layout.stairs||[]){const [x,z]=at(i),h=layout.heights.get(i)||0;for(let j=0;j<4;j++)box(S*.96,Math.max(2,h+j*2),S/4,wallMat,x,Math.max(2,h+j*2)/2,z+(j-1.5)*S/4)}
function trialStructure(parent,kind){global.AetherisWorld.buildStructure(T,parent,kind,{unit:S,abyss:false,desert:false})}
 function gate(i,rotation,keep=false){const [x,z]=at(i),o=new T.Group(),s=mapId==='citadel'?1.75:mapId==='triad'?(keep?1.65:1.45):1;const off=(keep?74:60)*s;o.position.set(x+Math.sin(rotation)*off,0,z+Math.cos(rotation)*off);o.rotation.y=rotation;o.scale.setScalar((keep?1.30:1.24)*s);scene.add(o);trialStructure(o,keep?'keep':'cave')}
const portals=[];
for(const l of layout.caves||lanes){if(arcane){const [x,z]=at(l.entry),g=new T.Group();g.position.set(x,S,z);g.rotation.y=l.rotation;scene.add(g);const ring=new T.Mesh(new T.TorusGeometry(S*.83,S*.14,8,32),new T.MeshStandardMaterial({color:0x9a75cc,emissive:0x9a55ff,emissiveIntensity:1}));g.add(ring);const disk=new T.Mesh(new T.CircleGeometry(S*.75,32),new T.MeshBasicMaterial({color:0x7648c8,side:T.DoubleSide,transparent:true,opacity:.8}));g.add(disk);portals.push({ring,disk,index:lanes.indexOf(l)})}else gate(l.entry,l.rotation)}
 if(layout.edgeKeep)gate(layout.keepTile,layout.keepRotation,true);else if(arcane){mesh(new T.OctahedronGeometry(S*1.6),new T.MeshStandardMaterial({color:0xbda2ff,emissive:0x7950c8,emissiveIntensity:.8}),0,S*2+(layout.heights?.get(Math.floor(C/2)*C+Math.floor(C/2))||0),0)}else{const i=layout.objectiveTile??Math.floor(C/2)*C+Math.floor(C/2),[x,z]=at(i),o=new T.Group();o.position.set(x,0,z);if(mapId==='citadel'){o.scale.set(1.55,1.95,1.55)};scene.add(o);trialStructure(o,'keep')}
 if(!frontierStyled)for(let i=0;i<220;i++){const x=range(-edge+S,edge-S),z=range(-edge+S,edge-S);if(Math.max(Math.abs(x),Math.abs(z))<half+S*3||lanes.some(l=>{const [a,b]=at(l.entry);return Math.hypot(x-a,z-b)<S*5}))continue;const r=range(S*.35,S);if(arcane){const o=mesh(new T.OctahedronGeometry(r),rockMat,x,r*.5,z);o.scale.y=1.8}else{mesh(new T.CylinderGeometry(r*.12,r*.18,r,6),mat(0x765033),x,r*.5,z);for(let k=0;k<3;k++)mesh(new T.ConeGeometry(r*(.85-k*.18),r*1.3,6),mat([0x214b35,0x315d37,0x4b7440][k]),x,r*(1+k*.55),z)}}
return {group:scene,tick(t){frontierTick(t);for(const p of portals){const on=active(p.index);p.ring.material.emissiveIntensity=on?1:.08;p.disk.material.opacity=on?.8:.15}}};
}
function buildBastionTestScene(T,{parent,C,S,layout}){
const THREE=T,R=C,halfField=C*S/2,worldHalf=halfField+29*S,WX=halfField,WY=halfField,mapId='bastions',abyssActive=()=>false,scene=new T.Group(),lanes=layout.lanes;parent.add(scene);
const staticGroup=new THREE.Group(),scenery=new THREE.Group(),battlefieldScenery=new THREE.Group();scene.add(staticGroup);staticGroup.add(scenery,battlefieldScenery);
let seed=173;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296},range=(a,b)=>a+(b-a)*rand();
const smooth=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)};
function center(i){return [(i%C+.5)*S,(Math.floor(i/C)+.5)*S]}
function clearOfEndpoints(x,z,p=0){return lanes.every(l=>[l.entry,l.exit].every(i=>{const [a,b]=center(i);return Math.hypot(x-a+WX,z-b+WY)>200+p}))}
function canyonRiverX(y){return 22*Math.sin(y*.003)+12*Math.sin(y*.009)}
function canyonHalfWidth(y){const row=Math.max(0,Math.min(C-1,Math.round(y/S+Math.floor(C/2))));return (5+Math.round(1.1*Math.sin(row*.23)+.55*Math.cos(row*.41))+.5)*S}
  function duneFrontierRelief(x,y){
 if(globalThis.AetherisWorld)return globalThis.AetherisWorld.duneRelief(x,y,{halfField,worldHalf,unit:S,canyonHalfWidth,clearOfEndpoints,smooth});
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
function landHeight(x,y){return -220+(217+duneFrontierRelief(x,y))*smooth(115,canyonHalfWidth(y)-6,Math.abs(x))}
const cache=new Map(),mat=c=>{if(!cache.has(c))cache.set(c,new THREE.MeshStandardMaterial({color:c,roughness:.95,flatShading:true}));return cache.get(c)};
const unitBox=new THREE.BoxGeometry(1,1,1),sphereGeo=new THREE.IcosahedronGeometry(1,1),rockGeo=new THREE.DodecahedronGeometry(1,0);
function meshPart(g,geo,x,y,z,w,h,d,m){const o=new THREE.Mesh(geo,m);o.position.set(x,z,y);o.scale.set(w,h,d);o.castShadow=o.receiveShadow=true;g.add(o);return o}
function box(g,x,y,z,w,d,h,c){return meshPart(g,unitBox,x,y,z+h/2,w,h,d,mat(c))}
function cylinderAt(g,x,y,z,r,h,c,top=r,n=12){return meshPart(g,new THREE.CylinderGeometry(top,r,h,n),x,y,z+h/2,1,1,1,mat(c))}
function rock(g,x,y,z,w,h,d,c,rotation=0){const o=meshPart(g,rockGeo,x,y,z,w,h,d,mat(c));o.rotation.y=rotation;return o}
function rim(x,z){const fade=Math.pow(Math.max(0,Math.min(1,(Math.max(Math.abs(x),Math.abs(z))-halfField)/(worldHalf-halfField))),3),wave=(t,p)=>S*(.8*Math.sin(t/S*.54+p)+.4*Math.sin(t/S*1.21+p));return [x+Math.sign(x)*wave(z,1)*fade*Math.pow(Math.abs(x)/worldHalf,12),z+Math.sign(z)*wave(x,3)*fade*Math.pow(Math.abs(z)/worldHalf,12)]}
const ground=new THREE.PlaneGeometry(worldHalf*2,worldHalf*2,200,200);ground.rotateX(-Math.PI/2);const gp=ground.attributes.position,gc=[],color=new THREE.Color();for(let i=0;i<gp.count;i++){const x=gp.getX(i),z=gp.getZ(i),[a,b]=rim(x,z);gp.setXYZ(i,a,landHeight(x,z),b);const slope=Math.hypot(landHeight(x+12,z)-landHeight(x-12,z),landHeight(x,z+12)-landHeight(x,z-12))/24;color.set(0xbfa06b).lerp(new THREE.Color(0xa98158),Math.min(.65,slope*.7)).multiplyScalar(range(.94,1.07));gc.push(color.r,color.g,color.b)}ground.setAttribute('color',new THREE.Float32BufferAttribute(gc,3));ground.computeVertexNormals();const gm=new THREE.Mesh(ground,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1}));gm.receiveShadow=true;scenery.add(gm);
const cp=[],cc=[],shades=[0xa66f40,0xc08b50,0x986039,0xd0a064,0x875633],edgeRim=[],du=halfField/40.3;
for(let side=0;side<4;side++)for(let j=0;j<200;j++){const u=-worldHalf+2*worldHalf*j/200,[x,z]=side===0?[u,-worldHalf]:side===1?[worldHalf,u]:side===2?[-u,worldHalf]:[-worldHalf,-u],[a,b]=rim(x,z);edgeRim.push([a,landHeight(x,z),b])}
const rings=[edgeRim],depths=[0,1.8,4.5,8,12.5],scales=[1,.99,.96,.87,.68];
for(let k=1;k<=4;k++)rings.push(edgeRim.map(([x,y,z])=>{const s=scales[k]+range(-.012,.012);return [x*s,Math.min(y-3,-depths[k]*du+range(-.55,.55)*du),z*s]}));
function tri(a,b,c,k,v=1){cp.push(...a,...b,...c);color.set(shades[k%5]).multiplyScalar(v);for(let i=0;i<3;i++)cc.push(color.r,color.g,color.b)}
for(let i=0;i<edgeRim.length;i++){const j=(i+1)%edgeRim.length;for(let k=0;k<4;k++){const v=[1,.94,.83,.68][k]*range(.90,1.1);tri(rings[k][i],rings[k+1][i],rings[k][j],i+k,v);tri(rings[k][j],rings[k+1][i],rings[k+1][j],i+k,v*.94)}tri([0,-15*du,0],rings[4][j],rings[4][i],4)}
const cg=new THREE.BufferGeometry();cg.setAttribute('position',new THREE.Float32BufferAttribute(cp,3));cg.setAttribute('color',new THREE.Float32BufferAttribute(cc,3));cg.computeVertexNormals();scenery.add(new THREE.Mesh(cg,new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,side:THREE.DoubleSide,roughness:.95})));
const tiles=new THREE.InstancedMesh(new THREE.BoxGeometry(S-.16,2,S-.16),new THREE.MeshStandardMaterial({roughness:1}),C*C-layout.canyon.size),dummy=new THREE.Object3D();let ti=0;for(let i=0;i<C*C;i++){if(layout.canyon.has(i))continue;const [a,b]=center(i);dummy.position.set(a-WX,-1,b-WY);dummy.updateMatrix();tiles.setMatrixAt(ti,dummy.matrix);tiles.setColorAt(ti++,color.set(layout.outcrops.has(i)?0xa98256:0xc3a16b).multiplyScalar(range(.84,1.10)))}tiles.receiveShadow=true;scene.add(tiles);
const waterClock={value:0},canyonFoam=[];
  function animateRiverMaterial(m){
    m.onBeforeCompile=shader=>{
      shader.uniforms.flowTime=waterClock;
      shader.vertexShader='varying vec3 flowPos;\n'+shader.vertexShader;
      shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nflowPos=position;');
      shader.fragmentShader='uniform float flowTime; varying vec3 flowPos;\n'+shader.fragmentShader;
      shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      float ripple=sin(flowPos.z*.065-flowTime*3.0+sin(flowPos.x*.09)*1.7)*sin(flowPos.x*.16+flowTime*.9);
      float streak=pow(max(0.0,sin(flowPos.z*.035-flowTime*2.2+sin(flowPos.x*.11)*2.0)),14.0);
      diffuseColor.rgb+=vec3(.018,.035,.04)*ripple+vec3(.07,.10,.11)*streak;
      `);
    };m.customProgramCacheKey=()=> 'aetheris-flowing-water-v1';return m;
  }

global.AetherisWorld.bastionsCanyon(THREE,{staticGroup,battlefieldScenery,scenery,worldHalf,halfField,unit:S,canyonRiverX,canyonHalfWidth,landHeight,layout,center,WX,WY,rock,rand,animateRiverMaterial,canyonFoam});
const town=global.AetherisWorld.bastionsCity(THREE,{battlefieldScenery,halfField,unit:S,lanes,center,WX,box,cylinderAt,meshPart,sphereGeo,mat,rand});
function trialStructure(parent,kind){global.AetherisWorld.buildStructure(T,parent,kind,{unit:S,abyss:false,desert:true})}
for(const l of lanes){const [a,b]=center(l.entry),g=new THREE.Group();g.position.set(a-WX+Math.sin(l.rotation)*60,0,b-WY+Math.cos(l.rotation)*60);g.rotation.y=l.rotation;g.scale.setScalar(1.24);battlefieldScenery.add(g);trialStructure(g,'cave')}
for(const i of new Set(lanes.map(l=>l.exit))){const [a,b]=center(i),g=new THREE.Group();g.position.set(a-WX,0,b-WY+74);g.scale.setScalar(1.3);battlefieldScenery.add(g);trialStructure(g,'keep')}
const duneOuter=new THREE.Group();duneOuter.scale.setScalar(du);scene.add(duneOuter);
let duneTick=()=>{};
{
const abyss=false,desert=true;
// Detached islands with grass caps, exposed soil and stone strata; slow independent motion.
const outerScenery=new T.Group(),outerFragments=[];duneOuter.add(outerScenery);
if(!abyss){for(let k=0;k<9;k++){const a=k*6.283/9+range(-.15,.15),dx=Math.cos(a),dz=Math.sin(a),radius=(worldHalf/du)/Math.max(Math.abs(dx),Math.abs(dz));for(let j=0;j<2;j++){const w=j?range(.9,2.3):range(3.8,6.6),r=radius+8+w+j*4,x=dx*r-dz*j*3,z=dz*r+dx*j*3,g=new T.Group(),p=[],colors=[],rows=[];for(let t=0;t<4;t++){let row=[];for(let i=0;i<8;i++){const angle=i*Math.PI/4,scale=[1,.95,.73,.32][t]*range(.85,1.15);row.push([Math.cos(angle)*w*.5*scale,-t*w*.30,Math.sin(angle)*w*.42*scale])}rows.push(row)}function f(a,b,c,color){p.push(...a,...b,...c);const v=new T.Color(color).multiplyScalar(range(.87,1.1));for(let i=0;i<3;i++)colors.push(v.r,v.g,v.b)}for(let i=0;i<8;i++){const n=(i+1)%8;f([0,.1,0],rows[0][n],rows[0][i],desert?0xc3a16b:0x55783c);for(let t=0;t<3;t++){const color=t===0?0x8a7655:shades[(i+t)%5];f(rows[t][i],rows[t+1][i],rows[t][n],color);f(rows[t][n],rows[t+1][i],rows[t+1][n],color)}f([0,-w*1.1,0],rows[3][i],rows[3][n],shades[4])}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();const o=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide,roughness:.95}));g.add(o);const y=-range(2,8)-j*2;g.position.set(x,y,z);outerScenery.add(g);outerFragments.push({g,y,phase:range(0,6.28),speed:range(.12,.3)})}}}
const normalMist=new T.Group();duneOuter.add(normalMist);const mistClock={value:0};const mistMat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{time:mistClock,tint:{value:new T.Color(desert?0xc4aa85:0xb2c7c6)}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 v;uniform float time;uniform vec3 tint;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){vec2 p=(v-.5)*2.;float mask=pow(max(0.,1.-dot(p,p)),2.);float d=n(v*5.+vec2(time*.035,0.))*.65+n(v*12.)*.35;gl_FragColor=vec4(tint,mask*d*.13);}`});
if(!abyss)for(let k=0;k<13;k++){const a=k*2.39996,r=(worldHalf/du)/Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a)))+range(8,22),x=Math.cos(a)*r,z=Math.sin(a)*r,o=new T.Mesh(new T.PlaneGeometry(range(22,38),range(10,18)),mistMat);o.position.set(x,-range(5,15),z);o.rotation.x=-Math.PI/2;normalMist.add(o)}

duneTick=t=>{mistClock.value=t*.001;for(const f of outerFragments){f.g.position.y=f.y+.28*Math.sin(t*.001*f.speed+f.phase);f.g.rotation.y=.045*Math.sin(t*.0001+f.phase)}};
}
{
const duneSpots=[];
for(let i=0;i<1200;i++){const x=range(-worldHalf+90,worldHalf-90),z=range(-worldHalf+90,worldHalf-90);if(Math.max(Math.abs(x),Math.abs(z))<halfField+du||z>halfField-80||Math.abs(x)<canyonHalfWidth(z)+150||!clearOfEndpoints(x,z,du*2)||duneSpots.some(p=>Math.hypot(p.x-x,p.z-z)<du*1.65))continue;duneSpots.push({x,z,y:landHeight(x,z),s:range(.70,1.65),r:rand()*6.28})}
const duneStone=mat(0xb88c54),sandTop=mat(0xcfa56b),cactus=mat(0x71814b);
for(let i=0;i<duneSpots.length;i++){const p=duneSpots[i];if(i%5!==0){const o=meshPart(scenery,rockGeo,p.x,p.z,p.y+.65*du,(1.2+p.s)*du,(.8+p.s*.6)*du,(1.1+p.s)*du,i%2?duneStone:sandTop);o.rotation.y=p.r;if(i%3===0)for(let k=0;k<2;k++){const x=p.x+range(-1.7,1.7)*du,z=p.z+range(-1.7,1.7)*du,s=range(.23,.65)*du;if(Math.max(Math.abs(x),Math.abs(z))>halfField&&clearOfEndpoints(x,z,du))rock(scenery,x,z,landHeight(x,z)+s*.3,s,s*.4,s*.8,k?0xb88c54:0xcfa56b,rand()*6.28)}}else{const g=new THREE.Group();g.position.set(p.x,p.y,p.z);g.rotation.y=p.r;g.scale.setScalar(du);scenery.add(g);const h=1.5+p.s;function cy(rt,rb,h,x,y){const o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,7),cactus);o.position.set(x,y,0);o.castShadow=o.receiveShadow=true;g.add(o);return o}cy(.22,.29,h,0,h/2);for(const side of [-1,1]){cy(.12,.15,.75,side*.32,h*.57).rotation.z=side*-.9;cy(.12,.15,.55,side*.58,h*.75)}}}
}
return {group:scene,tick(t){duneTick(t);waterClock.value=t*.001;for(const f of canyonFoam){const y=((f.start+t*.001*f.speed)%(2*worldHalf)+2*worldHalf)%(2*worldHalf)-worldHalf;f.mesh.position.z=y;f.mesh.position.x=canyonRiverX(y)+f.offset}}};
}
global.AetherisTestScene=Object.freeze({buildForestTestScene,buildTacticalTestScene,buildBastionTestScene});
})(globalThis);
