const towerModels=Object.create(null);
function modelKey(type,tier,branch){return type+':'+tier+':'+(tier===3?branch:0)}
// Elemental foundry: handcrafted tree silhouettes and distinct hydraulic structures.
for(const [tier,branch] of [[1,0],[2,0],[3,0],[3,1]]){
 const thorn=tier===3&&branch===1,ancient=tier===3&&!branch,o=[];
 const add=(p,...v)=>o.push(['base',p,...v]),idle=(p,...v)=>o.push(['idle',p,...v]),pol=(a,r,z)=>[Math.cos(a)*r,Math.sin(a)*r,z];
 const NH=tier===1?28:tier===2?48:ancient?65:59;
 // Low natural ground rather than a tall manufactured pedestal.
 add('slab',0,42,42);add('C',0,0,3.5,18,2,'moss',18,12);
 for(let j=0;j<12;j++){const a=j*Math.PI/6;add('ellipsoid',...pol(a,17,6),2.6,2.1,1.8,j%3?'stone':'stoneLight');}
 const crown=(x,y,z,r,n)=>{
  add('ellipsoid',x,y,z,r*.93,r*.85,r*.53,'leafDark');add('ellipsoid',x,y,z+2,r*.72,r*.65,r*.36,'leafGreen');
  for(let k=0;k<n;k++){const a=k*2.399963,rr=r*Math.sqrt((k+.5)/n),zz=z+Math.sqrt(Math.max(0,1-(rr/r)**2))*r*.36;
   const p=[x+Math.cos(a)*rr*.65,y+Math.sin(a)*rr*.65,zz];
   add('leaf',p,[x+Math.cos(a)*(rr+3),y+Math.sin(a)*(rr+3),zz+1.2+(k%3)*.5],r*.24,['leafGreen','leafMid','leafLight'][k%3],.22+(k%4)*.25);
  }
 };
 if(tier===1){
  // A low magical shrub: no tall trunk, broad leaves and a visible seed.
  for(let j=0;j<7;j++){const a=j*2.399963;const tip=pol(a,7+j%3,14+j%4*2);add('stream',[[0,0,6],pol(a,4,10),tip],.65,'woodLight');crown(...tip,4.3,9);}
  crown(0,0,23,7.2,22);add('faceted',0,0,15,4.4,'natureCore');for(let j=0;j<5;j++){const a=j*2*Math.PI/5;add('leaf',pol(a,3,7),pol(a,15,13),3.4,'leafLight',.4);add('crystal',...pol(a,12,6),1.4,3.8,'natureCore',5);}
 }else if(thorn){
  // Three thick twisting briars wrap around an exposed magical core.
  add('ellipsoid',0,0,28,6,6,11,'natureCore');add('faceted',0,0,39,4.5,'natureCore');
  for(let j=0;j<3;j++){const phase=j*2*Math.PI/3;
   const pts=Array.from({length:19},(_,k)=>{const t=k/18,a=phase+t*5.8,r=10+7*Math.sin(t*Math.PI)-2*t;return pol(a,r,6+NH*.86*t);});
   add('taperedStream',pts,5.2,.55,'wood');add('taperedStream',pts.map(([x,y,z])=>[x*.91,y*.91,z+1]),1.2,.2,'woodLight');
   for(let k=2;k<18;k+=2){const p=pts[k],r=Math.hypot(p[0],p[1]),a=Math.atan2(p[1],p[0]);add('R',p,pol(a+.15,Math.min(23,r+7),p[2]+6),2.5,'thornIvory',.06,6);}
   for(let k=4;k<17;k+=4){const p=pts[k],a=Math.atan2(p[1],p[0]);add('leaf',p,[p[0]+Math.cos(a)*5,p[1]+Math.sin(a)*5,p[2]+2],2.1,'leafMid',.4);}
  }
  for(let j=0;j<6;j++){const a=j*Math.PI/3;add('crystal',...pol(a,14,6),2.2,8,'natureCore',5,.16);add('taperedStream',[pol(a,17,5),pol(a+.2,13,11),pol(a+.4,8,18)],2.6,.8,'woodDark');}add('orbitRing',18,13,'natureCore',.65);
 }else{
  const roots=ancient?8:6;
  for(let j=0;j<roots;j++){const a=j*2*Math.PI/roots;add('taperedStream',[[0,0,20],pol(a,4,13),pol(a+.15,10,8),pol(a,18,5)],ancient?4:2.8,.45,'woodDark');}
  // Split trunks with a bright hollow between them, curling into the branches.
  for(let j=0;j<(ancient?3:2);j++){const a=j*2*Math.PI/(ancient?3:2)+.3;const pts=[pol(a,3,6),pol(a+.3,6,17),pol(a+.9,5,29),pol(a+1.4,3,NH-12),pol(a+1.9,5,NH-4)];add('taperedStream',pts,ancient?6.8:4.3,1.3,'wood');add('taperedStream',pts.map(([x,y,z])=>[x*1.15,y*1.15,z]),1.2,.35,'woodLight');}
  add('ellipsoid',0,0,ancient?27:21,ancient?6.5:4.6,ancient?6.5:4.6,ancient?11:7,'natureCore');
  const n=ancient?10:7;
  for(let j=0;j<n;j++){const a=j*2.399963,r=ancient?17:13,z=NH-16+(j%3)*5,tip=pol(a,r,z+4);
   add('taperedStream',[[0,0,z-13],pol(a-.18,r*.48,z-4),tip],ancient?3:2.1,.5,'wood');
   crown(...tip,ancient?9.2:7.5,ancient?30:22);
  }
  crown(0,0,NH,ancient?11:8.5,32);
  if(ancient){for(let j=0;j<5;j++){const a=j*2*Math.PI/5;add('taperedStream',[pol(a,18,6),pol(a,17,12),pol(a,15,20)],2.3,1.5,'stoneLight');add('faceted',...pol(a,15,19),2.5,'natureCore');add('crystal',...pol(a,17,7),2.2,8,'natureCore',5);}add('B',0,18,3,10,4,2,'stoneLight');add('B',0,15,5,10,4,2,'stone');add('orbitRing',8,15,'gold',.55);idle('orbitRing',29,13,'natureCore',.65);for(let j=0;j<7;j++){const a=j*2*Math.PI/7;idle('faceted',...pol(a,15,29+Math.sin(a)*4),1.2,'natureCore');}}
  else {for(let j=0;j<2;j++){const x=j?10:-10;add('R',[x-2,0,30],[x+2,0,30],.55,'gold');add('B',x,0,20,4,.4,9,'clothGreen');add('B',x,-.3,20,4.2,.3,.8,'gold');}}
 }
 
// Tier III ornamental geometry: leaves and tendrils at every height.
if(ancient){
 for(let j=0;j<12;j++){
  const a=j*2.399963,z=33+(j%4)*6,r=13+(j%3)*3,tip=pol(a,r,z);
  add('taperedStream',[[0,0,z-12],pol(a-.18,r*.5,z-4),tip],2.2,.35,'wood');
  crown(...tip,6.8+(j%3),19);
  const vine=[pol(a,r,z),pol(a+.12,r+1,z-5),pol(a+.26,r-1,z-11),pol(a+.42,r-2,z-17)];
  add('taperedStream',vine,.55,.12,'leafGreen');
  for(let k=0;k<7;k++){const t=k/7,aa=a+.42*t,rr=r+Math.sin(t*Math.PI)-2*t,p=pol(aa,rr,z-17*t);for(let side of [-1,1])add('leaf',p,pol(aa+side*.20,rr+2.8,p[2]-2),1.35,k%2?'leafLight':'leafMid',side*.6);}
 }
 for(let j=0;j<8;j++){const a=j*Math.PI/4;const pts=Array.from({length:12},(_,k)=>{const t=k/11;return pol(a+t*2.4,5+3*Math.sin(t*Math.PI),7+t*35)});add('taperedStream',pts,.8,.16,'leafGreen');for(let k=1;k<11;k+=2){const p=pts[k],aa=Math.atan2(p[1],p[0]);add('leaf',p,pol(aa+.35,Math.hypot(p[0],p[1])+4,p[2]+2),1.8,'leafLight',.4);}}
}
if(thorn){
 // Secondary curling briars radiate from the base, middle and crown.
 for(let j=0;j<12;j++){const a=j*2.399963,z=7+(j%4)*11;
  const pts=Array.from({length:16},(_,k)=>{const t=k/15,angle=a+2.6*t,rad=8+15*Math.sin(t*Math.PI*.78);return pol(angle,rad,z+12*t+5*Math.sin(t*Math.PI))});
  add('taperedStream',pts,2.9-(j%3)*.3,.12,j%2?'briarRed':'woodDark');
  for(let k=2;k<15;k+=2){const p=pts[k],angle=Math.atan2(p[1],p[0]),r=Math.hypot(p[0],p[1]);add('R',p,pol(angle+(k%4===0?.24:-.24),Math.min(27,r+4.5),p[2]+3.8),1.45,'thornIvory',.035,5);}
  for(let k=3;k<14;k+=4){const p=pts[k],aa=Math.atan2(p[1],p[0]),r=Math.hypot(p[0],p[1]);for(let side of [-1,1])add('leaf',p,pol(aa+side*.22,r+4,p[2]+2),1.8,k%2?'briarLeaf':'leafMid',side*.7);}
 }
}
if(tier===3){
 for(let j=0;j<14;j++){const a=j*2.399963,r=11+j%7,p=pol(a,r,5.5);for(let k=0;k<3;k++)add('leaf',p,pol(a+(k-1)*.26,r+3.8,8+k%2),1.5,'leafMid',k*.6);if(j%3===0){add('ball',...pol(a,r,8),.65,'gold');for(let k=0;k<5;k++){const aa=k*2*Math.PI/5;add('ellipsoid',p[0]+Math.cos(aa)*1.15,p[1]+Math.sin(aa)*1.15,8,.85,.65,.35,thorn?'briarLeaf':'linen');}}}
}
if(tier>1){for(let j=0;j<6;j++){const a=j*Math.PI/3;add('B',...pol(a,17,5),3,3,2,'stoneLight');add('faceted',...pol(a,17,8),1.15,'natureCore');}}towerModels[modelKey('nature',tier,branch)]=o;
 const w=[],p=(k,...v)=>w.push(['base',k,...v]),q=(k,...v)=>w.push(['idle',k,...v]),head=(k,...v)=>w.push(['head',k,...v]);const cannon=tier===3&&branch===1,whirl=tier===3&&!branch,H=[0,29,43,44][tier];
 p('foundation');p('octBase',7,18,7,'frozenStone');p('C',0,0,14,16,1,'waterDeep',16,24);p('torus',0,0,15,16,1.2,'stoneLight');p('torus',0,0,16,15.2,.45,'gold');
 p('octBase',15,7,8,'stone');p('C',0,0,23,4.2,H-23,'waterFlow',3.5,12);
 const columns=tier===1?3:4;
 for(let j=0;j<columns;j++){const a=j*2*Math.PI/columns+.6,x=Math.cos(a),y=Math.sin(a);
  p('column',x*10,y*10,15,H-15,'stoneLight');
  p('R',pol(a,10,H-2),pol(a,7,H+4),1.5,'gold',1.1,6);
  // Broad falling ribbons with highlights, curving outward into the lower pool.
  const flow=[pol(a+.35,8,H-1),pol(a+.35,10,H-5),pol(a+.35,12,H-10),pol(a+.35,14,17)];
  p('stream',flow,tier===1?1.15:1.65,'waterFlow');p('stream',flow.map(([x,y,z])=>[x*1.035,y*1.035,z+.3]),.35,'waterCore');
  p('ellipsoid',...pol(a+.35,14,16),2.8,2.1,.5,'waterFoam');
 }
 p('C',0,0,H,12.5,2.5,'stoneLight',11,16);p('torus',0,0,H+2.6,11,.75,'gold');
 if(cannon){
  p('C',0,0,H+3,7.5,3,'bronze');head('barrel',-9,0,H+10,26,5.5,'bronze',4);
  head('R',[14,0,H+13],[17,0,H+14],5.8,'gold',5.8,16);head('ellipsoid',17,0,H+14,1.2,3.2,3.2,'waterCore');
  head('faceted',-9,0,H+11,4.7,'waterCore');for(let j=0;j<2;j++)head('torus',-5+j*8,0,H+10+j,6,.75,'gold','x');
 }else if(whirl){
  // A full sculpted vortex with rising, tapering streams and a bright floating heart.
  for(let strand=0;strand<3;strand++){const pts=Array.from({length:30},(_,j)=>{const t=j/29,a=t*Math.PI*3+strand*Math.PI*2/3;return pol(a,13-7*t,H-6+23*t)});q('stream',pts,1.35-strand*.28,strand===2?'waterCore':'waterFlow');}
  q('faceted',0,0,H+14,5.8,'waterCore');q('orbitRing',H+11,8,'waterFoam',.45);
 }else{
  p('bowl',0,0,H+2,10,'waterDeep');q('faceted',0,0,H+13,tier===1?5.5:7,'waterCore');
  q('crystal',0,0,H+13,3.8,tier===1?6:10,'iceCrystal',6);
  if(tier===2){q('orbitRing',H+12,10,'gold',.65);p('torus',0,0,27,8,.65,'gold');}
 }
 towerModels[modelKey('water',tier,branch)]=w;
}
