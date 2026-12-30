// The approved studio geometry, extracted without DOM labels or GLB loaders.
export function createStudioFactory(T){
const abyss=false,desert=false,mat=c=>new T.MeshStandardMaterial({color:c,flatShading:true,roughness:.95}),floatingGems=[];
const towerPalette={
 stone:mat(abyss?0x655b70:desert?0x9b856e:0x777570),
 edge:mat(abyss?0x92849e:desert?0xc2a88b:0xa7a199),
 blocks:(abyss?[0x685e73,0x756a7c,0x5d5368]:desert?[0xa38d75,0xb09a80,0x927d68]:[0x7c7974,0x89857e,0x706e69]).map(mat),
 iron:mat(0x343b42),steel:mat(0x777e82),
 gold:mat(abyss?0x9b7ca9:0xb69a58),goldHi:mat(abyss?0xb99bc8:0xd4b776)
};
// Invisible firing sockets are exported with the geometry, so FX never depend on guessed tower heights.
function socket(parent,x,y,z){const p=new T.Object3D();p.name='BattleMuzzle';p.position.set(x,y,z);parent.add(p);return p}
const timber=mat(0x67452e),oak=mat(0xa47945),steel=mat(0x424b53),steelEdge=mat(0x78848b),brass=mat(0xb18b4f),blue=mat(0x355e90),stringMat=mat(0xe0c9a0);
function buildPrototype(family,tier,x,z){
 const g=new T.Group();g.position.set(x,.035,z);
 const base=new T.Group(),head=new T.Group();base.name='Tower_Base';head.name='Weapon_Head';g.add(base,head);let dest=base;
 const arrow=family==='arrow',idx=tier-1;
 const gold=towerPalette.gold,goldHi=towerPalette.goldHi;
 const herald=mat(abyss?0x61467e:0x355b89),heraldEdge=mat(abyss?0x9270aa:0x5d7fa7);
 const iron=towerPalette.iron,metal=towerPalette.steel,woodDark=mat(0x493728);
 const gunStone=towerPalette.stone,gunEdge=towerPalette.edge;
 const blocks=towerPalette.blocks;
 function mesh(g,m,x,y,z){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;dest.add(o);return o}
 function box(w,h,d,m,x,y,z){return mesh(new T.BoxGeometry(w,h,d),m,x,y,z)}
 function cyl(rt,rb,h,m,x,y,z,n=8){return mesh(new T.CylinderGeometry(rt,rb,h,n),m,x,y,z)}
 function rod(a,b,r,m,r2=r){const u=new T.Vector3(...a),v=new T.Vector3(...b).sub(u);const o=cyl(r2,r,v.length(),m,...u.addScaledVector(v,.5).toArray(),8);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o}
 function radialBox(w,h,d,m,a,r,y){const o=box(w,h,d,m,Math.sin(a)*r,y,Math.cos(a)*r);o.rotation.y=a;return o}
 function panelShape(w,h){const sh=new T.Shape();sh.moveTo(-w/2,h*.5);sh.lineTo(w/2,h*.5);sh.lineTo(w/2,-h*.27);sh.lineTo(0,-h*.55);sh.lineTo(-w/2,-h*.27);sh.closePath();return sh}
 function banner(a,r,y,w,h,cannon){
  const group=new T.Group();group.rotation.y=a;dest.add(group);const old=dest;dest=group;
  const sh=panelShape(w,h);mesh(new T.ShapeGeometry(sh),new T.MeshStandardMaterial({color:gold.color,side:T.DoubleSide,roughness:.85}),0,y,r);
  const cloth=mesh(new T.ShapeGeometry(sh),new T.MeshStandardMaterial({color:herald.color,side:T.DoubleSide,roughness:.9}),0,y,r+.018);cloth.scale.set(.84,.86,1);
  rod([-w*.60,y+h*.48,r+.035],[w*.60,y+h*.48,r+.035],.045,goldHi);
  const white=mat(0xe1ded0);
  if(cannon){const barrel=box(w*.43,h*.095,.035,white,0,y+.045,r+.035);barrel.rotation.z=.38;for(const s of [-1,1]){const wheel=cyl(w*.085,w*.085,.04,white,s*w*.12,y-h*.105,r+.04,10);wheel.rotation.x=Math.PI/2;}}
  else{rod([-w*.23,y-h*.16,r+.04],[w*.23,y+h*.17,r+.04],.026,white);rod([-w*.23,y+h*.17,r+.04],[w*.23,y-h*.16,r+.04],.026,white);}
  dest=old;
 }
 let top;
 if(!arrow){
  // Reference-inspired eight-sided tapered bastion. Broad feet and stepped armour bands.
  const r=[.84,.88,.94,.98][idx],h=[1.34,1.48,1.63,1.72][idx];top=h+.40;
  cyl(1.17,1.27,.18,gunStone,0,.09,0);cyl(1.08,1.17,.16,gunEdge,0,.26,0);
  cyl(r*.85,r*1.17,h-.24,gunStone,0,.34+(h-.24)/2,0);
  const courses=4+idx,rh=(h-.24)/courses;
  for(let j=0;j<courses;j++){const t=(j+.5)/courses,rr=r*(1.17-.32*t)*Math.cos(Math.PI/8);
   for(let k=0;k<8;k++){const a=k*Math.PI/4,ww=rr*.76;radialBox(ww-.022,rh-.022,.07,blocks[(k+j)%3],a,rr,.34+(j+.5)*rh)}
  }
  // External triangular ribs are part of the tower, rather than an added square shaft.
  for(let k=0;k<8;k++){
   const a=k*Math.PI/4+.0;
   const rib=new T.Shape();rib.moveTo(0,.12);rib.lineTo(.33,.12);rib.lineTo(.09,h-.04);rib.lineTo(0,h-.04);rib.closePath();
   const o=mesh(new T.ExtrudeGeometry(rib,{depth:.19,bevelEnabled:false}),gunEdge,Math.sin(a)*r*.78,.16,Math.cos(a)*r*.78);o.rotation.y=Math.PI/2-a;
   if(k%2===0){radialBox(.30,.18,.27,gold,a,r*1.07,.36);radialBox(.26,.075,.25,goldHi,a,r*1.07,.48);}
  }
  cyl(1.05,r*.83,.22,gunEdge,0,h+.18,0,8);cyl(1.08,1.05,.14,gunStone,0,h+.35,0,8);
  for(let k=0;k<8;k++){const a=k*Math.PI/4;radialBox(.31,.30,.25,tier===1&&k%2?gunEdge:gold,a,.99,h+.34);radialBox(.32,.075,.26,goldHi,a,.99,h+.51);}
  banner(0,r*.98,h*.58,.58,.75,true);banner(Math.PI,r*.98,h*.58,.58,.75,true);
  if(tier>=3)for(const a of [Math.PI/2,Math.PI*1.5])banner(a,r*.98,h*.58,.49,.65,true);
  // Cannon cradled by the rotating circular upper assembly.
  dest=head;cyl(.64,.73,.18,iron,0,top+.03,0,12);cyl(.64,.64,.10,gold,0,top+.14,0,12);
  const rad=[.23,.30,.37,.53][idx],len=[1.20,1.52,1.82,1.16][idx],angle=[.11,.16,.19,.55][idx];
  const pivot=new T.Group();pivot.name='BattleCannonBarrel';pivot.position.set(0,top+.43+rad*.45,.12);head.add(pivot);
  for(const s of [-1,1]){const xx=s*(rad+.16);
   const sh=new T.Shape();sh.moveTo(-.46,0);sh.lineTo(.46,0);sh.lineTo(.38,.33+rad*.45);sh.lineTo(.04,.61+rad*.45);sh.lineTo(-.28,.36);sh.closePath();
   const cheek=mesh(new T.ExtrudeGeometry(sh,{depth:.20,bevelEnabled:false}),gunStone,xx-s*.10,top+.18,0);cheek.rotation.y=Math.PI/2;
   rod([xx,top+.23,.47],[xx,top+.79+rad*.45,.03],.068,gold);rod([xx,top+.79+rad*.45,.03],[xx,top+.49,-.43],.068,gold);
   const bolt=cyl(.12,.12,.11,metal,xx+s*.12,top+.43+rad*.45,.12,6);bolt.rotation.z=Math.PI/2;
  }
  dest=pivot;
  function tube(a,b,h,z,m){const o=cyl(a,b,h,m,0,0,z,16);o.rotation.x=Math.PI/2;return o}
  const rear=.32,front=rear-len;
  tube(rad*.90,rad*1.03,len,(front+rear)/2,iron);
  tube(rad*1.07,rad*1.10,.14,rear-.12,gold);
  if(tier>=2)tube(rad*1.07,rad*1.07,.14,front+len*.43,gold);
  if(tier===3)for(const t of [.22,.65])tube(rad*1.07,rad*1.07,.11,front+len*t,metal);
  const sh=new T.Shape();sh.absarc(0,0,rad*1.14,0,Math.PI*2,false);const hole=new T.Path();hole.absarc(0,0,rad*.73,0,Math.PI*2,true);sh.holes.push(hole);
  mesh(new T.ExtrudeGeometry(sh,{depth:.14,bevelEnabled:false,curveSegments:16}),metal,0,0,front-.13);
  mesh(new T.CircleGeometry(rad*.74,16),new T.MeshBasicMaterial({color:0x111319,side:T.DoubleSide}),0,0,front+.01);
  if(tier>=3)tube(rad*1.16,rad*1.16,.12,front+.12,gold);
  const rearCap=mesh(new T.SphereGeometry(rad*.75,10,6),iron,0,0,rear+.03);rearCap.scale.z=.65;
  socket(pivot,0,0,front-.12);pivot.rotation.x=angle;
 }else{
  // A square medieval guard tower: chunky stonework, an open firing deck,
  // modest blue heraldry and tiered timber/stone fortification.
  const h=[1.60,1.64,1.72,1.80][idx],w=[1.49,1.55,1.62,1.69][idx];top=h+.19;
  const guardStone=towerPalette.stone,guardEdge=towerPalette.edge,guardBlocks=towerPalette.blocks;
  const mortar=mat(0x696861),dark=mat(0x33383c),lightStone=mat(0xaaa59a);
  box(2.06,.18,2.06,guardStone,0,.09,0);
  box(1.93,.14,1.93,guardEdge,0,.25,0);
  box(w,h-.32,w,mortar,0,.32+(h-.32)/2,0);
  // Offset masonry courses with visible recessed mortar and lighter corner quoins.
  const rows=5+idx,rh=(h-.32)/rows;
  for(let j=0;j<rows;j++){
   const yy=.32+(j+.5)*rh;
   for(const side of [-1,1])for(let k=0;k<3;k++){
    const bw=w/3,xx=-w/2+bw*(k+.5);
    box(bw-.023,rh-.026,.045,guardBlocks[(j+k+(side>0?1:0))%3],xx,yy,side*(w/2+.009));
    box(.045,rh-.026,bw-.023,guardBlocks[(j+2*k+(side>0?1:0))%3],side*(w/2+.009),yy,xx);
   }
   for(const x of [-1,1])for(const z of [-1,1]){
    const q=j%2?.25:.30;box(q,rh-.012,q,guardEdge,x*(w/2-.05),yy,z*(w/2-.05));
   }
  }
  // One recessed-look doorway and small arrow slits on the remaining walls.
  const doorY=.35+.36,doorZ=w/2+.04;
  box(.34,.66,.037,dark,0,doorY,doorZ);
  const arch=mesh(new T.CircleGeometry(.17,10),dark,0,doorY+.30,doorZ+.002);
  box(.30,.51,.035,timber,0,doorY-.05,doorZ+.027);
  for(const x of [-.19,.19])box(.10,.62,.11,guardEdge,x,doorY-.02,doorZ+.015);
  box(.45,.09,.12,lightStone,0,.35,doorZ+.04);
  const archBand=new T.Shape();archBand.absarc(0,0,.23,0,Math.PI,false);archBand.lineTo(-.17,0);archBand.absarc(0,0,.17,Math.PI,0,true);archBand.closePath();
  mesh(new T.ExtrudeGeometry(archBand,{depth:.035,bevelEnabled:false,curveSegments:8}),guardEdge,0,doorY+.30,doorZ+.02);
  for(const a of [Math.PI,Math.PI*.5,Math.PI*1.5]){
   radialBox(.115,.35,.037,dark,a,w/2+.037,h*.64);
   radialBox(.24,.065,.09,lightStone,a,w/2+.025,h*.64-.20);
  }
  // Strong corbels and a square walkable deck. The rotating weapon is separate.
  for(const x of [-1,1])for(const z of [-1,1])box(.29,.24,.29,guardEdge,x*(w/2-.04),h-.04,z*(w/2-.04));
  box(w+.23,.13,w+.23,guardEdge,0,h+.035,0);
  const deck=2.01+(tier>=3?.08:0);
  box(deck,.15,deck,guardStone,0,top-.025,0);
  for(let j=0;j<7;j++)box(deck-.14,.035,(deck-.15)/7-.015,j%2?oak:timber,0,top+.065,-(deck-.15)/2+(j+.5)*(deck-.15)/7);
  const corner=deck/2-.17;
  for(const x of [-1,1])for(const z of [-1,1]){
   box(.29,.30,.29,guardStone,x*corner,top+.18,z*corner);
   box(.33,.065,.33,lightStone,x*corner,top+.355,z*corner);
  }
  // Low battlements keep the crossbow silhouette clear at every aim angle.
  for(const a of [0,Math.PI/2,Math.PI,Math.PI*1.5]){
   radialBox(.70,.13,.18,guardStone,a,deck/2-.105,top+.135);
   if(tier>=3)for(const u of [-.32,.32]){const b=radialBox(.20,.16,.19,guardEdge,a,deck/2-.1,top+.235);b.position.x+=Math.cos(a)*u;b.position.z-=Math.sin(a)*u}
  }
  banner(Math.PI,w/2+.06,h*.52,.47,.66,false);
  banner(Math.PI/2,w/2+.06,h*.52,.47,.66,false);
  if(tier>=2){
   const postY=top+.32,roofY=top+[0,1.05,1.13,1.21][idx],post=tier===2?.15:.19;
   for(const x of [-1,1])for(const z of [-1,1]){
    box(post,roofY-postY,post,tier===2?timber:guardEdge,x*corner,(roofY+postY)/2,z*corner);
    box(post+.045,.10,post+.045,oak,x*corner,roofY-.07,z*corner);
    if(tier>=3){box(.24,.15,.24,guardStone,x*corner,top+.48,z*corner)}
   }
   const eave=deck+.13;
   box(eave,.105,eave,woodDark,0,roofY,0);
   // Blue hipped roof, built in four square shingle courses rather than a round cone.
   const roofH=[0,.43,.50,.56][idx],levels=[eave*.71,eave*.55,eave*.39,eave*.22,.085];
   for(let j=0;j<4;j++){
    const roofGeometry=new T.CylinderGeometry(levels[j+1],levels[j],roofH/4+.024,4).rotateY(Math.PI/4);mesh(roofGeometry,j%2?heraldEdge:herald,0,roofY+.06+(j+.5)*roofH/4,0);
   }
   box(.15,.085,.15,gold,0,roofY+.09+roofH,0);
   if(tier===4){cyl(.035,.055,.25,iron,0,roofY+.20+roofH,0,6);box(.38,.19,.032,herald,.17,roofY+.28+roofH,0);}
  }
  // Bow assembly sits in the firing gallery under the roof, projecting through the open front.
  dest=head;const y=top+(tier===1?.31:.48),len=[1.05,1.32,1.47,1.68][idx],span=[.72,.78,.87,.99][idx];
  cyl(.32,.39,.13,iron,0,top+.19,-.26,10);box(.29,.23,.43,woodDark,0,y-.13,-.27);
  box(tier===3?.53:.31,.17,len,timber,0,y,-.30);box(tier===3?.48:.23,.06,len*.94,oak,0,y+.11,-.30);
  const bz=-.30-len*.34;
  for(const side of [-1,1]){const a=[0,y+.13,bz],b=[side*span*.45,y+.13,bz-.08],d=[side*span*.86,y+.13,bz+.10],q=[side*span,y+.13,bz+.23];rod(a,b,tier===4?.105:.07,oak);rod(b,d,.07,timber);rod(d,q,.05,gold);rod(q,[0,y+.13,-.10],.016,stringMat);}
  const rack=new T.Group();rack.name='BattleLoadedBolts';head.add(rack);dest=rack;for(const xx of tier===3?[-.17,0,.17]:[0]){rod([xx,y+.19,.10],[xx,y+.19,-.30-len*.58],tier===4?.04:.028,oak);rod([xx,y+.19,-.30-len*.58],[xx,y+.19,-.48-len*.58],.055,metal,.002);}dest=head;socket(head,0,y+.19,-.48-len*.58);
  if(tier===3){box(.53,.23,.34,iron,0,y+.23,.12);for(let k=0;k<3;k++)box(.10,.06,.28,oak,-.17+k*.17,y+.37,.12);}
  if(tier===4)for(const side of [-1,1]){const o=cyl(.17,.17,.28,gold,side*.30,y-.04,.03,10);o.rotation.z=Math.PI/2;}
 }
 return g;
 const label=document.createElement('div');label.className='tower-tag';label.textContent='T'+tier+' '+towerNames[(arrow?0:4)+idx];document.body.appendChild(label);labelNodes.push({label,g,height:bound.max.y+.37});
}
function buildIntegratedFlame(tier,x,z){
 const g=new T.Group();g.position.set(x,.035,z);
 const fixed=new T.Group(),head=new T.Group();fixed.name='Tower_Base';head.name='Weapon_Head';g.add(fixed,head);let dest=fixed;
 const stone=towerPalette.stone,edge=towerPalette.edge,iron=towerPalette.iron,steel=towerPalette.steel,gold=towerPalette.gold,hi=towerPalette.goldHi,red=mat(0x952822);
 const glow=new T.MeshStandardMaterial({color:0xffa324,emissive:0xff6808,emissiveIntensity:.9,roughness:.38});
 const black=new T.MeshBasicMaterial({color:0x151216,side:T.DoubleSide});
 function m(geo,ma,x,y,z){const o=new T.Mesh(geo,ma);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;dest.add(o);return o}
 function b(w,h,d,ma,x,y,z){return m(new T.BoxGeometry(w,h,d),ma,x,y,z)}
 function cy(rt,rb,h,ma,x,y,z,n=8){return m(new T.CylinderGeometry(rt,rb,h,n),ma,x,y,z)}
 function rad(w,h,d,ma,a,r,y){const o=b(w,h,d,ma,Math.sin(a)*r,y,Math.cos(a)*r);o.rotation.y=a;return o}
 function pipe(pts,r,ma){return m(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),16,r,8,false),ma,0,0,0)}
 function ring(ro,ri,d,ma,x,y,z,n=12){const sh=new T.Shape();sh.absarc(0,0,ro,0,Math.PI*2,false);const hole=new T.Path();hole.absarc(0,0,ri,0,Math.PI*2,true);sh.holes.push(hole);return m(new T.ExtrudeGeometry(sh,{depth:d,bevelEnabled:false,curveSegments:n}),ma,x,y,z)}
 const h=[1.30,1.39,1.49,1.58][tier-1],top=h+.24;
 cy(1.15,1.28,.20,stone,0,.10,0);cy(1.04,1.15,.13,edge,0,.265,0);cy(.70,1.00,h-.30,stone,0,.33+(h-.30)/2,0);
 for(let k=0;k<8;k++){const a=k*Math.PI/4;rad(.51,.20,.22,stone,a,1.10,.14);rad(.33,.25,.33,edge,a,1.00,.31);rad(.28,.11,.28,gold,a,1.00,.47);
 const o=rad(.23,h*.68,.20,edge,a,.81,.51+h*.22);o.rotation.x=.12;
 if(tier>1&&k%2){rad(.23,.48,.095,iron,a,.85,.80);rad(.12,.37,.10,glow,a,.91,.80);}}
 cy(1.04,.74,.22,edge,0,h+.09,0);cy(1.09,1.04,.14,stone,0,top,0);
 for(let k=0;k<8;k++)rad(.30,.27,.25,k%2?edge:gold,k*Math.PI/4,1.00,top);
 for(const a of [0,Math.PI]){const group=new T.Group();group.rotation.y=a;fixed.add(group);dest=group;const sh=new T.Shape();sh.moveTo(-.30,.43);sh.lineTo(.30,.43);sh.lineTo(.30,-.23);sh.lineTo(0,-.46);sh.lineTo(-.30,-.23);sh.closePath();m(new T.ShapeGeometry(sh),new T.MeshStandardMaterial({color:gold.color,side:T.DoubleSide}),0,h*.65,.94);const cloth=m(new T.ShapeGeometry(sh),new T.MeshStandardMaterial({color:red.color,side:T.DoubleSide}),0,h*.65,.956);cloth.scale.set(.84,.86,1);
 const fire=new T.Shape();fire.moveTo(0,-.19);fire.quadraticCurveTo(-.23,-.08,-.13,.12);fire.lineTo(-.065,.04);fire.quadraticCurveTo(-.07,.16,.05,.25);fire.quadraticCurveTo(.02,.12,.15,.04);fire.quadraticCurveTo(.23,-.10,0,-.19);m(new T.ShapeGeometry(fire),new T.MeshBasicMaterial({color:0xffce65,side:T.DoubleSide}),0,h*.65,.98);dest=fixed;}
 dest=head;cy(.58,.68,.16,iron,0,top+.16,0,12);cy(.65,.65,.12,steel,0,top+.28,0,12);
 const y=top+.77,rr=[.46,.53,.58,.64][tier-1];
 cy(rr,rr,.86,iron,0,y+.10,0,12);cy(rr+.06,rr+.06,.13,gold,0,y+.11,0,12);cy(rr+.025,rr+.025,.10,steel,0,y+.54,0,12);cy(.23,rr+.02,.21,gold,0,y+.68,0,12);cy(0,.23,.14,hi,0,y+.86,0,8);
 function tank(x,z){cy(.235,.235,.54,glow,x,y-.09,z,12);for(const s of [-1,1]){cy(.28,.28,.12,iron,x,y-.09+s*.29,z,12);cy(.26,.26,.065,gold,x,y-.09+s*.36,z,12);for(let k=0;k<6;k++){const a=k*Math.PI/3;m(new T.SphereGeometry(.033,6,4),hi,x+Math.cos(a)*.28,y-.09+s*.29,z+Math.sin(a)*.28)}}pipe([[x,y+.29,z],[x,y+.52,z],[x*.65,y+.60,z*.5],[x*.38,y+.48,.05]],.105,iron);}
 if(tier===1)tank(.64,.26);else{tank(-.76,.27);tank(.76,.27)}
 function nozzle(xx,angle,heavy=false){const group=new T.Group();group.position.set(xx,y,-rr*.65);group.rotation.y=angle;head.add(group);dest=group;const r=heavy?.32:tier===1?.24:.22,len=heavy?.84:.49;
 function tube(rt,rb,h,z,ma,n=12){const o=cy(rt,rb,h,ma,0,0,z,n);o.rotation.x=Math.PI/2;return o}
 tube(r*1.38,r*1.38,.24,-.10,gold,8);tube(r,r,len,-.25-len/2,steel,heavy?8:12);
 const front=-.25-len;socket(group,0,0,front-.10);ring(r*1.06,r*.76,.09,heavy?gold:steel,0,0,front-.08,heavy?8:12);m(new T.CircleGeometry(r*.75,12),black,0,0,front+.01);
 if(heavy){for(let j=-2;j<=2;j++)b(.038,r*1.38,.04,iron,j*.085,0,front-.015);for(const s of [-1,1])for(let j=0;j<3;j++)b(.018,.10,.10,black,s*r,.04,-.38-j*.16);}
 else{for(let k=0;k<6;k++){const a=k*Math.PI/3;const hole=m(new T.CircleGeometry(.045,8),black,Math.cos(a)*r*.42,Math.sin(a)*r*.42,front-.007);for(let j=0;j<2;j++){const o=m(new T.CircleGeometry(.042,8),black,Math.cos(a)*r*1.006,Math.sin(a)*r*1.006,-.39-j*.17);o.rotation.set(0,0,0);o.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(Math.cos(a),Math.sin(a),0));}}}
 dest=head;}
 if(tier===1)nozzle(0,0);else if(tier===2){nozzle(-.32,.20);nozzle(.32,-.20);ring(.21,.15,.06,gold,0,y,-rr-.03,8);for(let j=-1;j<=1;j++)b(.27,.035,.04,iron,0,y+j*.075,-rr-.04);}else if(tier===3){nozzle(-.43,.28);nozzle(0,0);nozzle(.43,-.28);}else nozzle(0,0,true);
 if(tier>=2)for(const s of [-1,1])pipe([[s*.28,y-.22,-.30],[s*.55,y-.32,-.35],[s*.66,y-.19,-.14],[s*.66,y+.04,.10]],.09,iron);
 return g;
}
function buildMagicTower(family,tier,x,z){
 const sunFamily=family==='sun',i=tier-1;
 const root=new T.Group();root.position.set(x,.035,z);
 const base=new T.Group(),head=new T.Group();base.name='Tower_Base';head.name='Weapon_Head';root.add(base,head);let dest=base;
 const gold=towerPalette.gold,goldLight=towerPalette.goldHi;
 const stoneBody=towerPalette.stone;
 const edge=towerPalette.edge;
 const stones=towerPalette.blocks;
 const cloth=mat(sunFamily?0x264b81:0x623b85);
 const glowColor=sunFamily?0xffba35:0xb45aff;
 const gemMaterials=(sunFamily?[0xffe278,0xffb325,0xed8a16,0xffcf46]:[0xda8dff,0xa44bea,0x7830c4,0xc16cfa]).map(v=>new T.MeshStandardMaterial({color:v,emissive:v,emissiveIntensity:.48,roughness:.36,flatShading:true}));
 const glow=new T.MeshStandardMaterial({color:glowColor,emissive:glowColor,emissiveIntensity:1.05,roughness:.65});
 function mesh(geo,m,x,y,z){const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;dest.add(o);return o}
 function box(w,h,d,m,x,y,z){return mesh(new T.BoxGeometry(w,h,d),m,x,y,z)}
 function cyl(rt,rb,h,m,x,y,z,n=8){return mesh(new T.CylinderGeometry(rt,rb,h,n),m,x,y,z)}
 function rad(w,h,d,m,a,r,y){const o=box(w,h,d,m,Math.sin(a)*r,y,Math.cos(a)*r);o.rotation.y=a;return o}
 function beam(a,b,w,d,m){const p=new T.Vector3(...a),q=new T.Vector3(...b),v=q.clone().sub(p),mid=p.add(q).multiplyScalar(.5);const o=box(w,v.length(),d,m,mid.x,mid.y,mid.z);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o}
 function ring(r1,r2,height,y,m,n=8){const sh=new T.Shape(),hole=new T.Path();for(let k=0;k<n;k++){const a=k*2*Math.PI/n;const x=Math.cos(a)*r1,z=Math.sin(a)*r1;k?sh.lineTo(x,z):sh.moveTo(x,z)}sh.closePath();for(let k=n-1;k>=0;k--){const a=k*2*Math.PI/n;const x=Math.cos(a)*r2,z=Math.sin(a)*r2;k===n-1?hole.moveTo(x,z):hole.lineTo(x,z)}hole.closePath();sh.holes.push(hole);const o=mesh(new T.ExtrudeGeometry(sh,{depth:height,bevelEnabled:false}),m,0,y+height/2,0);o.rotation.x=Math.PI/2;return o}
 function gem(w,h,x,y,z){
  const pts=[],faces=[],n=6;for(let k=0;k<n;k++){const a=k*Math.PI*2/n;pts.push(Math.cos(a)*w,0,Math.sin(a)*w);}
  const vertices=[];const geo=new T.BufferGeometry();
  function tri(a,b,c,mi){const st=vertices.length/3;vertices.push(...a,...b,...c);geo.addGroup(st,3,mi);}
  for(let k=0;k<n;k++){const a=pts.slice(k*3,k*3+3),j=(k+1)%n,b=pts.slice(j*3,j*3+3);tri([0,h*.60,0],b,a,k%4);tri([0,-h*.40,0],a,b,(k+2)%4);}
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.computeVertexNormals();return mesh(geo,gemMaterials,x,y,z);
 }
 function shield(a,r,y,w,h,iconOnly=false){
  const group=new T.Group();group.rotation.y=a;dest.add(group);const old=dest;dest=group;
  const sh=new T.Shape();sh.moveTo(-w/2,h*.5);sh.lineTo(w/2,h*.5);sh.lineTo(w/2,-h*.25);sh.lineTo(0,-h*.55);sh.lineTo(-w/2,-h*.25);sh.closePath();
  mesh(new T.ShapeGeometry(sh),new T.MeshStandardMaterial({color:gold.color,side:T.DoubleSide}),0,y,r);
  const o=mesh(new T.ShapeGeometry(sh),new T.MeshStandardMaterial({color:cloth.color,side:T.DoubleSide}),0,y,r+.015);o.scale.set(.83,.83,1);
  if(sunFamily){mesh(new T.CircleGeometry(w*.16,12),new T.MeshBasicMaterial({color:0xffc747,side:T.DoubleSide}),0,y+.04,r+.035);for(let k=0;k<8;k++){const t=k*Math.PI/4;const p=box(w*.075,w*.13,.024,goldLight,Math.sin(t)*w*.23,y+.04+Math.cos(t)*w*.23,r+.038);p.rotation.z=-t;}}
  else{const white=mat(0xe4ddeb);for(const s of [-1,1]){const p=mesh(new T.TorusGeometry(w*.115,w*.035,5,8),white,s*w*.10,y+s*w*.12,r+.04);p.scale.y=1.6;p.rotation.z=-.70;}}
  dest=old;
 }
 const h=[1.35,1.44,1.60,1.76][i],r=[.88,.91,.95,.99][i],top=h+.25;
 cyl(1.17,1.28,.19,stoneBody,0,.095,0);cyl(1.08,1.17,.13,edge,0,.255,0);
 cyl(r*.80,r*1.16,h-.30,stoneBody,0,.32+(h-.30)/2,0);
 const rows=4+Math.floor(i/2),rh=(h-.30)/rows;
 for(let j=0;j<rows;j++){const rr=r*(1.16-.36*(j+.5)/rows)*Math.cos(Math.PI/8);for(let k=0;k<8;k++)rad(rr*.75-.022,rh-.02,.08,stones[(k+j)%3],k*Math.PI/4,rr,.32+(j+.5)*rh);}
 for(let k=0;k<8;k++){const a=k*Math.PI/4;rad(.36,.30,.32,stoneBody,a,1.06,.29);rad(.29,.13,.28,gold,a,1.00,.49);
  if(k%2===0){const p=rad(tier>=3?.27:.21,h*.62,.22,tier>=3?gold:edge,a,r*.87,.52+h*.22);p.rotation.x=.12;}
  else if(tier>=2||!sunFamily){rad(.23,.57,.09,edge,a,r*.89,.79);rad(.13,.42,.095,glow,a,r*.96,.79);}
 }
 cyl(1.04,r*.80,.22,edge,0,h+.08,0);ring(1.10,.64,.21,top,stoneBody);
 for(let k=0;k<8;k++){const a=k*Math.PI/4;rad(.33,.29,.27,(sunFamily&&tier===1)?edge:(k%2===0?gold:edge),a,.99,top+.05);}
 shield(0,r*.98,h*.59,.61,.80);shield(Math.PI,r*.98,h*.59,.61,.80);
 dest=head;cyl(.48,.53,.14,stoneBody,0,top+.18,0);cyl(.38,.47,.13,gold,0,top+.315,0);
 const centerY=top+[.78,.94,1.09,1.21][i],size=[.30,.36,.40,.44][i],height=[.76,.89,1.03,1.16][i];
 const crystal=gem(size,height,0,centerY,0);crystal.name='StudioFloatingGem';crystal.userData.studioFloatY=centerY;socket(head,0,centerY,0);
 // Solar cup / binding prongs. Each tier has a distinct crown geometry.
 const count=sunFamily?(tier===1?4:tier===4?6:4):(tier===1?2:tier===4?4:4);
 const cageRadius=sunFamily?(tier===1?.44:.72):.74;
 for(let k=0;k<count;k++){const a=k*Math.PI*2/count+(sunFamily?Math.PI/4:Math.PI/2);
  const at=(r,y)=>[Math.sin(a)*r,y,Math.cos(a)*r];
  const y0=top+.36,outer=cageRadius+(tier===4?.10:0);
  const y1=top+(tier===1?.57:.76),y2=top+(tier===1?.80:tier===2?1.28:tier===3?1.22:1.54);
  const w=tier===1?.15:tier>=3?.25:.21;
  beam(at(.35,y0),at(outer,y1),w,.20,sunFamily?gold:stoneBody);
  beam(at(outer,y1),at(outer,y2-.22),w,.22,sunFamily?gold:edge);
  beam(at(outer,y2-.22),at(outer-.13,y2),w+.035,.24,goldLight);
 }
 if(!sunFamily&&tier>=2){ring(.81,.62,.18,top+.77+(tier===3?.12:0),edge);for(let k=0;k<4;k++)rad(.23,.21,.20,gold,k*Math.PI/2,.80,top+.78+(tier===3?.12:0));}
 if(sunFamily&&tier>=3){dest=base;shield(0,1.13,top+.10,.53,.54,true);}
 if(!sunFamily&&tier>=3){dest=base;const q=gem(.14,.30,0,top+.08,1.15);q.rotation.z=Math.PI/4;}
 return root;
}
function buildElemental(family,tier,x,z){
 const ice=family==='ice',i=tier-1,root=new T.Group();root.position.set(x,.035,z);
 const base=new T.Group(),head=new T.Group();base.name='Tower_Base';head.name='Weapon_Head';root.add(base,head);let dest=base;
 const stone=towerPalette.stone,edge=towerPalette.edge,dark=towerPalette.iron,gold=towerPalette.gold,goldHi=towerPalette.goldHi,cloth=mat(ice?0x234b8c:0x375c22);
 const colors=towerPalette.blocks;
 const glow=new T.MeshStandardMaterial({color:ice?0x36c7ff:0x8bdc19,emissive:ice?0x168cdd:0x64af04,emissiveIntensity:.85,roughness:.45});
 const crystalMat=new T.MeshStandardMaterial({color:0x42c9ff,emissive:0x168dcc,emissiveIntensity:.45,roughness:.27,flatShading:true});
 function m(geo,ma,x,y,z){const o=new T.Mesh(geo,ma);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;dest.add(o);return o}
 function b(w,h,d,ma,x,y,z){return m(new T.BoxGeometry(w,h,d),ma,x,y,z)}
 function cy(rt,rb,h,ma,x,y,z,n=8){return m(new T.CylinderGeometry(rt,rb,h,n),ma,x,y,z)}
 function rad(w,h,d,ma,a,r,y){const o=b(w,h,d,ma,Math.sin(a)*r,y,Math.cos(a)*r);o.rotation.y=a;return o}
 function beam(a,b1,w,d,ma){const p=new T.Vector3(...a),q=new T.Vector3(...b1),v=q.clone().sub(p),mid=p.add(q).multiplyScalar(.5);const o=b(w,v.length(),d,ma,mid.x,mid.y,mid.z);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o}
 function ring(ro,ri,h,y,ma,n=8){const s=new T.Shape(),hole=new T.Path();for(let k=0;k<n;k++){const a=k*2*Math.PI/n;k?s.lineTo(Math.cos(a)*ro,Math.sin(a)*ro):s.moveTo(Math.cos(a)*ro,Math.sin(a)*ro)}s.closePath();for(let k=n-1;k>=0;k--){const a=k*2*Math.PI/n;k===n-1?hole.moveTo(Math.cos(a)*ri,Math.sin(a)*ri):hole.lineTo(Math.cos(a)*ri,Math.sin(a)*ri)}hole.closePath();s.holes.push(hole);const o=m(new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false}),ma,0,y+h/2,0);o.rotation.x=Math.PI/2;return o}
 function shard(x,y,z,r,h,tilt=0){const g=new T.Group();g.position.set(x,y,z);g.rotation.z=tilt;dest.add(g);const old=dest;dest=g;cy(r,r*.72,h*.48,crystalMat,0,0,0,6);cy(0,r,h*.52,crystalMat,0,h*.50,0,6);dest=old;return g}
 function pipe(pts,r,ma){const curve=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));return m(new T.TubeGeometry(curve,12,r,8,false),ma,0,0,0)}
 function banner(a,r,y){const g=new T.Group();g.rotation.y=a;dest.add(g);const old=dest;dest=g;const s=new T.Shape();s.moveTo(-.29,.39);s.lineTo(.29,.39);s.lineTo(.29,-.22);s.lineTo(0,-.43);s.lineTo(-.29,-.22);s.closePath();m(new T.ShapeGeometry(s),new T.MeshStandardMaterial({color:gold.color,side:T.DoubleSide}),0,y,r);const o=m(new T.ShapeGeometry(s),new T.MeshStandardMaterial({color:cloth.color,side:T.DoubleSide}),0,y,r+.016);o.scale.set(.83,.83,1);const white=new T.MeshBasicMaterial({color:0xf0ebd8,side:T.DoubleSide});if(ice){for(let k=0;k<6;k++){const a=k*Math.PI/3,p=b(.028,.33,.018,white,0,y,r+.035);p.rotation.z=a;for(const s of [-1,1]){const q=b(.022,.10,.018,white,-Math.sin(a)*.115+Math.cos(a)*s*.038,y+Math.cos(a)*.115+Math.sin(a)*s*.038,r+.038);q.rotation.z=a+s*.65}}}else{m(new T.CircleGeometry(.13,12),white,0,y+.035,r+.035);b(.16,.10,.02,white,0,y-.085,r+.036);const eye=new T.MeshBasicMaterial({color:cloth.color,side:T.DoubleSide});for(const s of [-1,1])m(new T.CircleGeometry(.037,8),eye,s*.053,y+.032,r+.045);for(let j=-1;j<=1;j++)b(.022,.055,.022,white,j*.047,y-.14,r+.04)}dest=old}
 const h=[1.34,1.44,1.55,1.66][i],r=[.86,.89,.93,.96][i],top=h+.24;
 cy(1.15,1.27,.20,stone,0,.10,0);cy(1.05,1.15,.13,edge,0,.265,0);cy(r*.80,r*1.15,h-.30,stone,0,.33+(h-.30)/2,0);
 const rows=5,rh=(h-.30)/rows;
 for(let j=0;j<rows;j++){const rr=r*(1.15-.35*(j+.5)/rows)*Math.cos(Math.PI/8);for(let k=0;k<8;k++)rad(rr*.75-.024,rh-.02,.08,colors[(j+k)%3],k*Math.PI/4,rr,.33+(j+.5)*rh)}
 for(let k=0;k<8;k++){const a=k*Math.PI/4;rad(.34,.30,.32,stone,a,1.06,.29);rad(.28,.12,.27,gold,a,.99,.48);if(k%2===0){const o=rad(.20,h*.63,.20,edge,a,r*.88,.53+h*.22);o.rotation.x=.10}else{rad(.23,.59,.09,dark,a,r*.88,.80);rad(.14,.43,.10,glow,a,r*.94,.80);if(ice&&tier>=2){const g=shard(Math.sin(a)*1.01,.67,Math.cos(a)*1.01,.105,.32);g.rotation.y=a}}}
 cy(1.04,r*.79,.19,edge,0,h+.08,0);ring(1.10,.65,.19,top,stone);for(let k=0;k<8;k++)rad(.28,.25,.24,k%2===0?gold:edge,k*Math.PI/4,.99,top);
 banner(0,r*.99,h*.59);banner(Math.PI,r*.99,h*.59);
 dest=head;cy(.55,.63,.15,dark,0,top+.16,0);cy(.51,.55,.10,gold,0,top+.28,0);
 if(ice){
  const yy=top+.86;socket(head,0,tier===2?top+1.25:tier===4?top+1.55:yy,0);
  if(tier===1||tier===3){const orb=m(new T.IcosahedronGeometry(tier===1?.39:.45,1),crystalMat,0,yy,0);orb.name='StudioFloatingGem';orb.userData.studioFloatY=yy;}
  if(tier===1){for(const s of [-1,1]){const pts=[[s*.28,top+.32,0],[s*.56,top+.52,0],[s*.66,top+.85,0],[s*.52,top+1.16,0],[s*.35,top+1.33,0]];for(let j=0;j<4;j++)beam(pts[j],pts[j+1],.19,.21,j===3?goldHi:edge);}}
  if(tier===2||tier===4){shard(0,top+.78,0,tier===2?.34:.40,tier===2?1.05:1.30);for(let k=0;k<(tier===2?3:5);k++){const a=k*Math.PI*2/(tier===2?3:5);const o=shard(Math.sin(a)*.53,top+.59,Math.cos(a)*.53,.19,.66);o.rotation.set(Math.cos(a)*.27,0,-Math.sin(a)*.27)}}
  if(tier>=3){ring(.91,.68,.18,top+.80,edge);for(let k=0;k<4;k++){const a=k*Math.PI/2;rad(.26,.25,.23,gold,a,.83,top+.81);beam([Math.sin(a)*.40,top+.31,Math.cos(a)*.40],[Math.sin(a)*.80,top+.78,Math.cos(a)*.80],.22,.22,edge);if(tier===3)shard(Math.sin(a)*.82,top+1.03,Math.cos(a)*.82,.17,.52);else beam([Math.sin(a)*.78,top+.81,Math.cos(a)*.78],[Math.sin(a)*.64,top+1.45,Math.cos(a)*.64],.20,.23,goldHi);}}
 }else{
  function tank(x,z,y,hh){cy(.22,.22,hh,glow,x,y,z,10);for(const s of [-1,1]){cy(.27,.27,.13,gold,x,y+s*hh/2,z,8);cy(.20,.25,.10,dark,x,y+s*(hh/2+.09),z,8)}}
  if(tier===1||tier===4){
   const yy=top+.64,rr=tier===4?.82:.72;socket(head,0,yy+.33,0);
   cy(rr,.42,.55,dark,0,yy,0);ring(rr+.08,rr-.08,.17,yy+.27,edge);cy(rr-.095,rr-.095,.025,glow,0,yy+.29,0,16);
   for(let k=0;k<4;k++){const a=Math.PI/4+k*Math.PI/2;rad(.23,.22,.21,gold,a,rr,yy+.28);if(tier===4){const spike=cy(0,.17,.34,goldHi,Math.sin(a)*rr,yy+.48,Math.cos(a)*rr,4);spike.rotation.z=-Math.sin(a)*.20;}}
   for(const s of [-1,1]){if(tier===1){tank(s*.94,0,top+.12,.47);pipe([[s*.52,yy-.09,0],[s*.95,yy-.09,0],[s*.95,top+.39,0]],.13,dark);pipe([[s*.95,top-.15,0],[s*.83,top-.30,0],[s*.50,top-.27,0]],.12,dark);}else{pipe([[s*.62,yy+.03,0],[s*.99,yy-.08,0],[s*1.02,top+.03,0],[s*.71,top-.06,0]],.14,glow);cy(.20,.20,.14,gold,s*.99,yy-.08,0);}}
  }else{
   const yy=top+.61,rr=tier===2?.59:.64;
   if(tier===2){cy(rr,rr,.58,glow,0,yy,0,12);for(let k=0;k<6;k++)rad(.13,.62,.15,dark,k*Math.PI/3,rr,yy);cy(rr+.06,rr+.06,.13,edge,0,yy+.32,0);const dome=m(new T.SphereGeometry(rr,12,6,0,Math.PI*2,0,Math.PI/2),dark,0,yy+.38,0);cy(0,.25,.15,goldHi,0,yy+.99,0);}
   else{const chamber=cy(rr,rr,.82,dark,0,yy,.12,12);chamber.rotation.x=Math.PI/2;for(const s of [-1,1])tank(s*.82,.26,yy-.16,.48);}
   const nr=tier===2?.25:.40,len=tier===2?.67:1.04,front=-.48-len;socket(head,0,yy,front-.10);const barrel=cy(nr,nr*1.15,len,dark,0,yy,-.48-len/2,12);barrel.rotation.x=Math.PI/2;
   for(const z of [-.52,front+.10]){const o=cy(nr*1.22,nr*1.22,.13,gold,0,yy,z,12);o.rotation.x=Math.PI/2}
   const s=new T.Shape();s.absarc(0,0,nr*1.21,0,Math.PI*2,false);const hole=new T.Path();hole.absarc(0,0,nr*.72,0,Math.PI*2,true);s.holes.push(hole);m(new T.ExtrudeGeometry(s,{depth:.10,bevelEnabled:false}),goldHi,0,yy,front-.08);m(new T.CircleGeometry(nr*.70,12),glow,0,yy,front+.02);
  }
 }
 return root;
}
function newStructure(kind,tier){
 const g=new T.Group(),P=towerPalette,stone=P.stone,edge=P.edge,iron=P.iron,gold=P.gold,hi=P.goldHi,wood=mat(0x67452e);
 const colors={shock:0xa783ff,antiair:0x84cfff,blade:0xd7dce4,water:0x33a6dc,nature:0x68a83f,banner:0xb63a39,shrine:0xb794ff,watch:0x527dac,clock:0xd4a64e,sacred:0xd9e7b8,guild:0x805ba2,market:0xd4b767};
 const color=colors[kind]||0xb69a58,accent=mat(color),glow=new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.45,roughness:.48});
 let dest=g;function mesh(geo,m,x,y,z){const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;dest.add(o);return o}
 const box=(w,h,d,m,x,y,z)=>mesh(new T.BoxGeometry(w,h,d),m,x,y,z),cy=(a,b,h,m,x,y,z,n=8)=>mesh(new T.CylinderGeometry(a,b,h,n),m,x,y,z),orb=(r,m,x,y,z)=>mesh(new T.IcosahedronGeometry(r,1),m,x,y,z);
 function ring(r,t,m,x,y,z,rx=Math.PI/2,ry=0){const o=mesh(new T.TorusGeometry(r,t,7,24),m,x,y,z);o.rotation.set(rx,ry,0);return o}
 function beam(a,b,w,m){const p=new T.Vector3(...a),q=new T.Vector3(...b),v=q.clone().sub(p);const o=box(w,v.length(),w,m,...p.add(q).multiplyScalar(.5).toArray());o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o}
 if(kind==='wall'){box(2.38,.22,2.38,stone,0,.11,0);box(2.15,.85,2.15,iron,0,.62,0);for(let y=0;y<3;y++)for(let x=0;x<4;x++){const u=-.80+x*.53;for(const s of [-1,1]){box(.49,.23,.06,P.blocks[(x+y)%3],u,.29+y*.25,s*1.09);box(.06,.23,.49,P.blocks[(x+y+1)%3],s*1.09,.29+y*.25,u)}}box(2.30,.15,2.30,edge,0,1.08,0);for(const x of [-.83,0,.83])for(const z of [-.83,.83])box(.36,.29,.36,stone,x,1.27,z);for(const x of [-.83,.83])box(.36,.29,.36,stone,x,1.27,0);return g}
 const support=['banner','shrine','watch','clock','sacred','guild','market'].includes(kind),h=support?.80:1.05+.15*tier;
 cy(1.14,1.25,.18,stone,0,.09,0);cy(1.03,1.14,.13,edge,0,.245,0);cy(.70,1.0,h-.27,iron,0,.31+(h-.27)/2,0);for(let i=0;i<8;i++){const a=i*Math.PI/4,x=Math.sin(a),z=Math.cos(a);const rib=box(.23,h*.61,.20,stone,x*.86,.44+h*.2,z*.86);rib.rotation.y=a;const trim=box(.30,.11,.26,gold,x*.99,.40,z*.99);trim.rotation.y=a;for(let j=0;j<2;j++){const block=box(.47,.19,.055,P.blocks[(i+j)%3],x*.84,.65+j*.24,z*.84);block.rotation.y=a}}cy(1.04,.72,.20,edge,0,h+.06,0);cy(1.02,1.05,.12,gold,0,h+.22,0);
 const y=h+.30;const upper=new T.Group();upper.name='Weapon_Head';g.add(upper);dest=upper;
 if(kind==='shock'){cy(.35,.60,.24,iron,0,y+.12,0);for(let j=0;j<2+tier;j++)ring(.44+j*.035,.065,gold,0,y+.25+j*.20,0);const core=orb(.24+.035*tier,glow,0,y+.58+tier*.20,0);core.name='BattleEnergyCore';socket(upper,0,y+.58+tier*.20,0);if(tier>=3)for(let i=0;i<4;i++){const a=i*Math.PI/2;beam([Math.sin(a)*.80,y,Math.cos(a)*.80],[Math.sin(a)*.52,y+1.1,Math.cos(a)*.52],.12,edge)}}
 else if(kind==='antiair'){cy(.58,.72,.23,iron,0,y+.12,0);const core=orb(.38+.045*tier,glow,0,y+.73,0);core.name='BattleEnergyCore';socket(upper,0,y+.73,0);for(let i=0;i<2+tier;i++){const a=i*2*Math.PI/(2+tier),x=Math.sin(a),z=Math.cos(a);beam([x*.78,y+.05,z*.78],[x*.44,y+1.12,z*.44],.13,gold)}if(tier>=3)ring(.66,.055,hi,0,y+.75,0,.65,.4)}
 else if(kind==='blade'){cy(.53,.66,.20,iron,0,y+.10,0);cy(.22,.29,.52,gold,0,y+.39,0);for(let i=0;i<1+tier;i++){const a=i*2*Math.PI/(1+tier),blade=box(.12,.22,.98,edge,Math.sin(a)*.52,y+.52,Math.cos(a)*.52);blade.rotation.y=a;const tip=mesh(new T.ConeGeometry(.18,.48,4),hi,Math.sin(a)*1.00,y+.52,Math.cos(a)*1.00);tip.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(Math.sin(a),0,Math.cos(a)))}}
 else if(kind==='water'){cy(.58,.62,.32,iron,0,y+.16,0);for(let i=0;i<Math.min(tier,3);i++){const z=(i-(Math.min(tier,3)-1)/2)*.48;const pipe=cy(.22+.025*tier,.26,.82,edge,0,y+.60,z);pipe.rotation.x=Math.PI/2;ring(.29,.065,gold,0,y+.60,z-.42,0);orb(.16,glow,0,y+.60,z-.43)}if(tier===4){ring(.72,.08,gold,0,y+.78,0);const core=orb(.40,glow,0,y+1.10,0);core.name='BattleEnergyCore';socket(upper,0,y+1.10,0)}else socket(upper,0,y+.60,-.43)}
 else if(kind==='nature'){const bark=mat(0x705038),leaf=mat(0x52893b);cy(.17,.34,1.05+tier*.13,bark,0,y+.48+tier*.065,0);for(let i=0;i<3+tier;i++){const a=i*2*Math.PI/(3+tier),x=Math.sin(a),z=Math.cos(a);beam([0,y+.34,0],[x*.79,y+.83+tier*.10,z*.79],.17,bark);orb(.39,leaf,x*.70,y+1+tier*.10,z*.70)}const heart=orb(.43,glow,0,y+1.28+tier*.12,0);heart.name='BattleEnergyCore';socket(upper,0,y+1.28+tier*.12,0)}
 else if(kind==='banner'){cy(.10,.13,1.50,wood,0,y+.75,0);box(1.30,.10,.10,gold,0,y+1.40,0);box(1.06,.82,.045,accent,0,y+.93,0);box(.12,.55,.07,hi,0,y+.93,.04);box(.50,.12,.07,hi,0,y+.93,.04)}
 else if(kind==='shrine'||kind==='sacred'){for(let i=0;i<4;i++){const a=i*Math.PI/2;cy(.12,.18,.87,stone,Math.sin(a)*.70,y+.435,Math.cos(a)*.70)}cy(.85,.73,.13,gold,0,y+.92,0);orb(.34,glow,0,y+1.18,0);if(kind==='sacred'){box(.13,.63,.13,hi,0,y+1.40,0);box(.48,.12,.13,hi,0,y+1.45,0)}}
 else if(kind==='watch'){for(const x of [-.63,.63])for(const z of [-.63,.63])box(.16,1.05,.16,wood,x,y+.52,z);box(1.45,.13,1.45,wood,0,y+.10,0);cy(.15,1.03,.53,accent,0,y+1.24,0,4);box(.62,.28,.35,iron,0,y+.65,0);ring(.20,.07,gold,0,y+.65,-.27,0)}
 else if(kind==='clock'){box(1.18,.86,1.1,iron,0,y+.44,0);const gear=cy(.44,.44,.16,gold,0,y+.51,-.60,16);gear.rotation.x=Math.PI/2;for(let i=0;i<12;i++){const a=i*Math.PI/6;const tooth=box(.16,.21,.14,hi,Math.sin(a)*.46,y+.51+Math.cos(a)*.46,-.65);tooth.rotation.z=-a}beam([0,y+.51,-.76],[.22,y+.74,-.76],.06,iron)}
 else if(kind==='guild'){for(const s of [-1,1])beam([s*.58,y+.15,0],[-s*.45,y+1.10,0],.17,edge);orb(.30,accent,0,y+.80,0);cy(.19,.45,.22,iron,0,y+.12,0)}
 else if(kind==='market'){box(1.65,.65,1.55,wood,0,y+.32,0);for(const x of [-.68,.68])for(const z of [-.66,.66])box(.12,.85,.12,wood,x,y+.80,z);const roof=cy(.20,1.13,.52,accent,0,y+1.30,0,4);roof.rotation.y=Math.PI/4;for(let i=0;i<Math.min(5,tier+2);i++)box(.32,.28,.31,stone,-.62+i*.31,y+.72,-.68)}
 else throw Error('Unknown studio family '+kind);
 return g;
}
// Separate the real stone plinth from the tower body without changing the resting geometry.
function markConstructionParts(g){
 const head=g.getObjectByName('Weapon_Head');if(!head)return;
 let base=g.getObjectByName('Tower_Base');
 if(!base){base=new T.Group();base.name='Tower_Base';for(const child of [...g.children])if(child!==head)base.add(child);g.add(base)}
 g.updateMatrixWorld(true);
 const floor=new T.Box3().setFromObject(base).min.y;
 const plinth=base.children.filter(child=>child.isMesh&&new T.Box3().setFromObject(child).max.y<=floor+.37);
 if(!plinth.length||plinth.length===base.children.length)return;
 const foundation=new T.Group();foundation.name='Tower_Foundation';base.parent.add(foundation);
 for(const child of plinth)foundation.add(child);
}
return function(kind,tier=1){let g;if(['arrow','cannon'].includes(kind))g=buildPrototype(kind,tier,0,0);else if(kind==='flamejet')g=buildIntegratedFlame(tier,0,0);else if(['flame','shackle'].includes(kind))g=buildMagicTower(kind==='flame'?'sun':'binding',tier,0,0);else if(['ice','poison'].includes(kind))g=buildElemental(kind,tier,0,0);else g=newStructure(kind,tier);g.position.set(0,0,0);markConstructionParts(g);g.updateMatrixWorld(true);const b=new T.Box3().setFromObject(g),size=b.getSize(new T.Vector3()),center=b.getCenter(new T.Vector3()),scale=46/Math.max(size.x,size.z,2.6);g.position.set(-center.x*scale,-b.min.y*scale,-center.z*scale);g.scale.setScalar(scale);const root=new T.Group();root.add(g);return root};
}


