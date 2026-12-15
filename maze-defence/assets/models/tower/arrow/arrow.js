// Tier I: handcrafted stone-and-timber arrow emplacement.
// Coordinates are x, depth, height; weapon assemblies retain the original muzzle.
towerModels["arrow:1:0"]=(()=>{
 const o=[],a=(p,...v)=>o.push(['base',p,...v]),h=(p,...v)=>o.push(['head',p,...v]),r=(p,...v)=>o.push(['recoil',p,...v]);
 // Individual faceted blocks rather than a flat slab. Keep within 48-unit tile.
 a('B',0,0,0,43,43,2,'stoneDark');
 for(let x=0;x<5;x++)for(let y=0;y<5;y++){
  const X=(x-2)*8.2,Y=(y-2)*8.2;
  a('B',X,Y,2,7.95,7.95,2.6,['stone','stoneLight','stoneDark'][(x*7+y*3)%3]);
 }
 for(const s of [-1,1])for(let j=0;j<5;j++){
  const q=(j-2)*8.1;
  a('B',q,s*19,4.6,7.8,3.6,3.6,j%3?'stone':'stoneLight');
  a('B',s*19,q,4.6,3.6,7.8,3.6,j%2?'stone':'stoneLight');
 }
 a('masonry',4.6,10,24);
 // Tapered oak frame and diagonal braces.
 for(const x of [-1,1])for(const y of [-1,1]){
  a('B',x*14,y*14,5,6,6,5,'stoneLight');
  a('angledBox',[x*14,y*14,9],[x*11.5,y*11.5,29],5,5,'wood');
  a('angledBox',[x*13,y*13,10],[x*10.6,y*10.6,28],.9,1,'woodLight');
  a('B',x*12,y*12,24,6,6,2,'iron');
  a('faceted',x*12,y*12,26.5,1.15,'bronze');
  a('angledBox',[x*13,y*13,11],[-x*11,y*11,27],2.3,2.3,'woodDark');
 }
 // Recessed entry and stairs on the front.
 a('B',0,-12.5,6,7,1.5,9,'woodDark');
 for(let j=0;j<4;j++)a('B',(j-1.5)*1.65,-13.4,6,1.45,.8,8.5,'wood');
 a('arch',0,-14,13,4.6,'stoneLight',0);
 for(let j=0;j<3;j++)a('B',0,-19+j*2,2+j*1.1,9,4,2,'stoneLight');
 // Deck edge, parapets and metallic fasteners.
 a('deck',28,35);
 for(const s of [-1,1]){
  a('B',0,s*16.8,30,33,2.2,3.4,'woodLight');
  a('B',s*16.8,0,30,2.2,33,3.4,'woodLight');
  for(const q of [-13,0,13]){
   a('B',q,s*16.4,33,4,3.8,4.5,'wood');
   a('B',s*16.4,q,33,3.8,4,4.5,'wood');
  }
 }
 // Blue pennants, gold hems and crossed arrows on two visible opposing faces.
 for(const s of [-1,1]){
  a('B',0,s*14,16,8,.65,12,'clothBlue');
  a('B',0,s*14.45,16,8,.35,.8,'gold');
  a('B',0,s*14.45,27,9,.7,1,'bronze');
  for(const q of [-1,1]){
   a('R',[-2.7,s*14.55,19+q*2.5],[2.7,s*14.55,19-q*2.5],.35,'gold',.35,6);
   a('R',[2.1,s*14.55,19-q*2],[3.1,s*14.55,19-q*3],.75,'gold',.06,5);
  }
 }
 // Warm lantern cages and low grass accents, no dynamic light objects.
 for(const x of [-1,1])for(const y of [-1,1]){
  const X=x*17,Y=y*17;
  a('B',X,Y,8,4,4,1,'iron');a('B',X,Y,9,2.8,2.8,3.5,'sunCore');
  for(const i of [-1,1])for(const j of [-1,1])a('B',X+i*1.65,Y+j*1.65,9,.5,.5,3.8,'bronze');
  a('C',X,Y,12.6,3,2,'iron',.4,4);
 }
 for(let j=0;j<12;j++){
  const s=j%2?1:-1,x=s*(17+(j%3)),y=((j*11)%31)-15;
  a('leaf',[x,y,5],[x+s*.7,y+.8,7+(j%3)*.6],.55,j%3?'leafGreen':'leafLight',j*.7);
 }
 // Aiming and recoil remain isolated from the building.
 h('C',0,0,33,9,4,'iron');h('C',0,0,37,7,3,'bronze');
 h('gear',-8,8,41,4);h('R',[-8,-9,41],[-8,9,41],1.4,'steel');
 r('bow',42,12,16);
 for(const s of [-1,1]){
  r('B',-2,s*4,39,10,1.3,2.3,'iron');
  r('faceted',3,s*4,41,1,'gold');
  r('B',-7,s*3.8,43,3,1.2,1.2,'bronze');
 }
 return o;
})();
