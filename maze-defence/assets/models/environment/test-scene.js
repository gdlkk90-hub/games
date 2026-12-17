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
global.AetherisTestScene=Object.freeze({buildForestTestScene});
})(globalThis);
