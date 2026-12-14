const towerModels=Object.create(null);
function modelKey(type,tier,branch){return type+':'+tier+':'+(tier===3?branch:0)}
// Elemental foundry: handcrafted tree silhouettes and distinct hydraulic structures.
for(const [tier,branch] of [[1,0],[2,0],[3,0],[3,1]]){
 const thorn=tier===3&&branch===1,ancient=tier===3&&!branch,h=[0,36,48,58][tier],o=[];
 const add=(p,...v)=>o.push(['base',p,...v]),idle=(p,...v)=>o.push(['idle',p,...v]);
 const pol=(a,r,z)=>[Math.cos(a)*r,Math.sin(a)*r,z];
 add('foundation');add('octBase',7,17,7,'stone');add('C',0,0,14,15,1,'moss',15,12);
 const trunk=[[0,0,14],[-3,1,23],[-1,-1,h*.66],[3,0,h*.85],[0,0,h]];
 for(let j=1;j<trunk.length;j++){const r=(ancient?6.6:thorn?5:4.5)*(1-(j-1)*.19);add('R',trunk[j-1],trunk[j],r,j%2?'wood':'woodLight',r*.78,9);if(j<trunk.length-1)add('ball',...trunk[j],r*.76,'wood');}
 for(let j=0;j<7;j++){const a=j*Math.PI*2/7;add('stream',[pol(a,16,14),pol(a+.16,10,16),pol(a,5,21),pol(a,2,25)],ancient?1.9:1.35,'woodDark');add('ellipsoid',...pol(a,15,15),2.5,2,1.2,'moss');}
 // Carved glowing heart sits on the front of the trunk, not buried in the canopy.
 add('ellipsoid',0,-4.6,ancient?30:24,2.8,.9,4.8,'natureCore');
 add('R',[-3,-4.5,19],[-1,-4.8,28],.8,'woodLight',.5,6);add('R',[3,-4.5,19],[1,-4.8,28],.8,'woodLight',.5,6);
 const limbs=tier===1?5:ancient?9:7;
 for(let j=0;j<limbs;j++){
  const a=j*2.399963,r=tier===1?10:ancient?16:13,z=h-11+(j%3)*3;
  const start=[0,0,z-11],mid=pol(a,r*.55,z-3),end=pol(a+.12,r,z+3);
  add('stream',[start,mid,end],ancient?1.9:1.35,'wood');
  if(thorn){
   const tip=pol(a+.45,17,z+12);add('stream',[mid,end,tip],1.6,'woodDark');
   for(let k=0;k<3;k++){const t=k/3,origin=pol(a+.12+t*.3,r+t*4,z+3+t*8);add('R',origin,pol(a+.12+t*.3,Math.min(20,r+t*4+5),origin[2]+4),1.6,'thornIvory',.035,5);}
   for(let k=0;k<5;k++){const aa=a+k*1.25;add('leaf',end,[end[0]+Math.cos(aa)*4,end[1]+Math.sin(aa)*4,end[2]+3+(k%2)],1.7,'leafDark',k*.9);}
  }else{
   // Flattened foliage masses provide a broad crown; individual faceted leaves break the outline.
   add('ellipsoid',end[0],end[1],end[2]+2,tier===1?5:6.6,tier===1?4.3:5.4,2.9,'leafDark');
   for(let k=0;k<(ancient?16:12);k++){
    const aa=a+k*2.399963,rr=2+(k%4)*1.25;
    const root=[end[0]+Math.cos(aa)*rr*.35,end[1]+Math.sin(aa)*rr*.35,end[2]+2+(k%3)*.8];
    const tip=[end[0]+Math.cos(aa)*rr*1.45,end[1]+Math.sin(aa)*rr*1.45,root[2]+1.6+(k%2)*1.7];
    add('leaf',root,tip,1.6+(k%3)*.3,['leafGreen','leafLight','leafMid'][k%3],k*.8);
   }
  }
 }
 if(!thorn){add('ellipsoid',0,0,h+2,ancient?9:6,ancient?8:5,3.5,'leafGreen');for(let j=0;j<15;j++){const a=j*2.399963;add('leaf',[0,0,h+3+(j%3)],pol(a,4+j%4,h+4+(j%4)),2.1,j%2?'leafLight':'leafMid',j*.7);}}
 if(tier>1){for(let j=0;j<4;j++){const a=j*Math.PI/2+.5;add('crystal',...pol(a,13,15),1.8,ancient?9:6,'natureCore',5,.13);}}
 if(ancient){for(let j=0;j<4;j++){const a=j*Math.PI/2+.4;add('stream',[pol(a,17,15),pol(a,16,22),pol(a,13,28)],2.2,'stoneLight');add('faceted',...pol(a,13,28),1.9,'natureCore');}idle('orbitRing',29,13,'natureCore',.45);}
 if(tier===2){add('hangingBanner',-8,0,36, 'clothGreen');} // banner omitted below if legacy signature differs
 towerModels[modelKey('nature',tier,branch)]=o.filter(op=>op[1]!=='hangingBanner');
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
