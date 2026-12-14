const towerModels=Object.create(null);
function modelKey(type,tier,branch){return type+':'+tier+':'+(tier===3?branch:0)}
// Nature: living trees; Water: fountains, vortex and pressure cannon.
for(const [tier,branch] of [[1,0],[2,0],[3,0],[3,1]]){
 const thorn=tier===3&&branch===1,h=[0,27,35,43][tier],o=[];
 const add=(p,...v)=>o.push(['base',p,...v]),idle=(p,...v)=>o.push(['idle',p,...v]);
 add('foundation');add('octBase',7,16,8,'stone');add('C',0,0,15,13,1.4,'moss',12,10);
 const trunk=[[0,0,15],[-2,1,21],[2,-1,h-5],[0,0,h]];
 for(let j=1;j<trunk.length;j++)add('R',trunk[j-1],trunk[j],5.5-j*.8,'wood',4.7-j*.8,7);
 for(let j=0;j<6;j++){const a=j*Math.PI/3,x=Math.cos(a),y=Math.sin(a);add('R',[x*14,y*14,12],[x*4,y*4,21],2.4,'woodDark',3,6);add('faceted',x*14,y*14,15,2.4,'moss');}
 for(let j=0;j<(tier===1?5:7);j++){const a=j*2.399963,x=Math.cos(a),y=Math.sin(a),z=h-4+(j%3)*2,r=tier===1?8.5:12;
 add('R',[0,0,h-10],[x*r,y*r,z],2.2,'wood',.8,7);
 if(thorn){add('R',[x*r*.7,y*r*.7,z-3],[x*16,y*16,z+7],2.5,'woodDark',.3,6);add('R',[x*r,y*r,z],[x*18,y*18,z+2],1.8,'thornIvory',.06,5);add('faceted',x*r*.8,y*r*.8,z,4.5,'leafDark');}
 else {add('faceted',x*r,y*r,z+3,tier===1?6:7.5,j%2?'leafLight':'leafDark');add('faceted',x*r*.65,y*r*.65,z+7,5.5,'leafGreen');}
 }
 if(!thorn)add('faceted',0,0,h+7,tier===1?7:9,'leafLight');
 add('faceted',0,-4,23+(tier-1)*3,3+tier,'natureCore');
 if(tier>1)for(let j=0;j<4;j++){const a=j*Math.PI/2+.45;add('crystal',Math.cos(a)*13,Math.sin(a)*13,14,1.7,5+tier,'natureCore',5,.13);}
 if(tier===3&&!thorn){for(let j=0;j<4;j++){const a=j*Math.PI/2;add('R',[Math.cos(a)*17,Math.sin(a)*17,14],[Math.cos(a)*14,Math.sin(a)*14,27],2.1,'stone',1.3,6);}idle('orbitRing',h-8,13,'natureCore',.6);}
 towerModels[modelKey('nature',tier,branch)]=o;
 const w=[],p=(k,...v)=>w.push(['base',k,...v]),q=(k,...v)=>w.push(['idle',k,...v]),head=(k,...v)=>w.push(['head',k,...v]);const cannon=tier===3&&branch===1,whirl=tier===3&&!branch,H=[0,26,34,36][tier];
 p('foundation');p('octBase',7,17,8,'frozenStone');p('C',0,0,15,15,2,'waterDeep',15,16);p('torus',0,0,17,15,.8,'gold');
 for(let j=0;j<4;j++){const a=j*Math.PI/2+Math.PI/4,x=Math.cos(a),y=Math.sin(a);p('pillar',x*12,y*12,16,H-15,'stoneLight',3.5);p('R',[x*10,y*10,H-2],[x*16,y*16,17],1.35,'waterFlow',1.9,8);p('faceted',x*14,y*14,17,2,'waterCore');}
 p('C',0,0,17,4.7,H-15,'waterFlow',3.7,10);p('C',0,0,H,13,3,'stoneLight',11,12);p('torus',0,0,H+3,11,.8,'gold');
 if(cannon){p('C',0,0,H+3,7,3,'bronze');head('R',[0,-5,H+9],[0,15,H+13],5,'bronze',4.2,12);head('R',[0,12,H+12],[0,18,H+14],5.3,'gold',5.3,12);head('R',[0,17,H+14],[0,19,H+14],3.4,'waterCore',3.4,12);head('faceted',0,-5,H+12,4.5,'waterCore');}
 else if(whirl){for(let j=0;j<30;j++){const t=j*.39,u=(j+1)*.39,r=12-j*.13,r2=12-(j+1)*.13;q('R',[Math.cos(t)*r,Math.sin(t)*r,H+3+j*.40],[Math.cos(u)*r2,Math.sin(u)*r2,H+3+(j+1)*.40],1.2,j%3?'waterFlow':'waterCore',1.2,6);}q('faceted',0,0,H+10,5,'waterCore');}
 else {p('bowl',0,0,H+2,10,'waterDeep');q('crystal',0,0,H+7,4+tier,9+tier*2,'waterCore',6);if(tier===2)q('orbitRing',H+11,9,'gold',.7);}
 towerModels[modelKey('water',tier,branch)]=w;
}
