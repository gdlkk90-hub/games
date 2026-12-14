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
 // Warcraft-inspired dark masonry, gilded fittings and radiant water crystals.
 const w=[],p=(k,...v)=>w.push(['base',k,...v]),q=(k,...v)=>w.push(['idle',k,...v]),head=(k,...v)=>w.push(['head',k,...v]);
 const cannon=tier===3&&branch===1,whirl=tier===3&&!branch,H=tier===1?23:tier===2?39:cannon?31:47;
 p('C',0,0,0,21,3,'waterSlateDark',21,24);p('C',0,0,3,20,2,'waterSlate',20,24);
 for(let j=0;j<20;j++){const a=j*Math.PI/10;p('angledBox',pol(a-.125,18.5,5.5),pol(a+.125,18.5,5.5),3,1.5,j%3?'waterSlate':'waterSlateLight');}
 p('C',0,0,5,15.5,2,'waterDeep',15.5,24);p('torus',0,0,7,16,.85,'waterSlateLight');
 const blocks=(z,r,h,n)=>{for(let row=0;row<Math.ceil(h/4);row++){const zz=z+row*4,hh=Math.min(3.65,h-row*4);if(hh<=0)continue;for(let j=0;j<n;j++){const a=(j+.5*(row%2))*2*Math.PI/n,d=Math.PI/n*.91;p('angledBox',pol(a-d,r,zz+hh/2),pol(a+d,r,zz+hh/2),hh,2.3,['waterSlate','waterSlateLight','waterSlateDark'][(j+row*2)%3]);}}};
 // Radial brickwork, with spaces for cascading water.
 p('C',0,0,7,12,5,'waterSlateDark',11,12);blocks(7,12.5,5,12);
 for(let j=0;j<4;j++){const a=j*Math.PI/2+.45;
  p('B',...pol(a,15,7),4.8,4.8,tier===1?5:8,'waterSlateDark');
  p('faceted',...pol(a,15,tier===1?13:18),tier===1?2.5:3.3,'waterJewel');
  p('torus',...pol(a,15,tier===1?11:15),2.6,.55,'gold');
  p('taperedStream',[pol(a+.25,10,14),pol(a+.25,12,11),pol(a+.25,15,7)],1.45,2.1,'waterFlow');
 }
 if(whirl){
  // Open sanctum with a visible crystal, interrupted wave arcs and ruined stone columns.
  p('C',0,0,12,12,4,'waterSlateDark',11,12);blocks(12,12,4,12);
  p('C',0,0,16,10.5,2,'waterSlateLight',10,12);p('torus',0,0,18,9.5,.65,'gold');
  for(let k=0;k<4;k++){const a=k*Math.PI/2+.4;
   p('pillar',...pol(a,13,7),19+k%2*5,'waterSlate',4.2);
   p('faceted',...pol(a,13,28+k%2*5),2.8,'waterJewel');
   p('taperedStream',[pol(a,13,8),pol(a+.35,17,13),pol(a+.7,18,9)],1.6,.35,'waterFlow');
  }
  q('faceted',0,0,36,7,'waterJewel');q('crystal',0,0,36,5,17,'waterJewel',6);
  for(let k=0;k<3;k++){const pts=Array.from({length:23},(_,n)=>{const t=n/22;return pol(k*2*Math.PI/3+t*2.5,16-5*t,16+30*t)});q('taperedStream',pts,1.8,.18,'waterFlow');q('taperedStream',pts.map(([x,y,z])=>[x*1.045,y*1.045,z+.35]),.42,.08,'waterJewel');}
  for(let k=0;k<8;k++){const a=k*2.399963;q('faceted',...pol(a,12+k%3,22+k*3),.8+k%2*.4,'waterJewel');}
  for(let k=0;k<6;k++){const a=k*Math.PI/3;p('taperedStream',[pol(a,11,8),pol(a+.24,16,11),pol(a+.5,18,8)],1.2,.15,'waterFoam');}
 }else if(cannon){
  p('masonry',12,15,23);p('B',0,0,26,26,25,4,'waterSlateLight');
  for(let s of [-1,1]){
   p('pillar',s*12,0,12,16,'waterSlate',4);
   p('vessel',s*10,-7,12,3.8,17,'waterFlow');
   p('taperedStream',[[s*10,-7,29],[s*13,-3,31],[s*7,0,31]],1.6,1.6,'gold');
  }
  p('C',0,0,30,10,4,'waterSlateDark',9,12);p('torus',0,0,34,9,.9,'gold');
  head('B',-6,0,34,18,15,7,'waterSlate');head('barrel',-13,0,43,34,7,'waterSlateDark',3);
  head('R',[14,0,45.4],[20,0,46],7.5,'gold',7.5,16);
  head('R',[20,0,46],[22,0,46.2],5.6,'waterSlateLight',5.6,16);
  head('ellipsoid',22,0,46.2,.8,3.8,3.8,'waterJewel');
  // Forward water jet follows the aiming assembly and is visible in the foundry.
  head('taperedStream',[[22,0,46.2],[26,0,46.5],[30,0,46.3],[35,0,45.3]],2.3,.18,'waterFlow');
  head('taperedStream',[[22,0,46.7],[27,0,47],[32,0,46.2],[35,0,45.4]],.85,.08,'waterJewel');
  for(let k=0;k<7;k++){const a=k*2.399963;head('faceted',28+k*1.45,Math.cos(a)*(1.5+k*.35),46+Math.sin(a)*(1.4+k*.25)-k*.14,.55+(k%2)*.25,'waterJewel');}

  head('faceted',-12,0,45,5.8,'waterJewel');
  for(let s of [-1,1]){head('R',[-12,s*5,40],[11,s*5,43],1.4,'gold');head('R',[-10,s*6,41],[8,s*6,43],.8,'waterJewel');}
 }else{
  const r=tier===1?7.8:9.8;
  p('C',0,0,12,r,H-12,'waterSlateDark',r*.92,12);blocks(12,r,H-12,12);
  for(let j=0;j<4;j++){const a=j*Math.PI/2;
   p('R',pol(a,r+.6,13),pol(a,r+.6,H-1),1,'gold',.9,6);
   const aa=a+Math.PI/4;
   p('R',pol(aa,r+.8,15),pol(aa,r+.8,H-5),1.5,'waterDeep',1.5,8);
   p('R',pol(aa,r+1.3,16),pol(aa,r+1.3,H-7),.65,'waterJewel',.65,6);
   if(tier===2){p('buttress',...pol(a,14,9),15,'waterSlate');p('crystal',...pol(a,14,11),1.9,7,'waterJewel',6);}
  }
  p('C',0,0,H,r+3,3,'waterSlateLight',r+3,12);p('torus',0,0,H+3,r+1,.7,'gold');
  for(let j=0;j<4;j++){const a=j*Math.PI/2;p('R',pol(a,r,H+2),pol(a,4.5,H+10),1.2,'gold',.8,6);}
  q('faceted',0,0,H+10,tier===1?5:6.5,'waterJewel');
  q('crystal',0,0,H+10,tier===1?4.8:5.8,tier===1?12:17,'waterJewel',6);
  for(let j=0;j<(tier===1?3:6);j++)q('faceted',...pol(j*2.399963,8+j%2,H+13+j%3*4),.85+j%2*.35,'waterJewel');
  if(tier===2)q('orbitRing',H+14,9,'waterFlow',.55);
 }
 for(let j=0;j<6;j++){const a=j*Math.PI/3;p('ellipsoid',...pol(a,16,7),2.8,1.7,.45,'waterFoam');}
 towerModels[modelKey('water',tier,branch)]=w;
}
