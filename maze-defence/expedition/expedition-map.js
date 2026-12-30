// Expedition playtest only. A sparse, bounded atlas keeps the original engine's
// tile indices stable as land is attached. No existing battle file is modified.
const EXP_ATLAS=121, EXP_MID=(EXP_ATLAS-1)/2;
const expDirs=['N','E','S','W'],expDelta={N:[0,-1],E:[1,0],S:[0,1],W:[-1,0]},expOpp={N:'S',E:'W',S:'N',W:'E'},expNames={N:'North',E:'East',S:'South',W:'West'};
const expTypes=[{id:'frontier',name:'Frontier',n:1,price:500},{id:'crossroads',name:'Crossroads',n:2,price:750},{id:'triad',name:'Triad',n:3,price:1000},{id:'citadel',name:'Citadel',n:4,price:1250},{id:'water',name:'Water Crossing',n:2,price:800},{id:'bastion',name:'Bastion',n:2,price:1000},{id:'labyrinth',name:'Labyrinth',n:4,price:1500}];
const expLandmarks=[{id:'mine',name:'Gold Mine',desc:'+50 G each wave'},{id:'crystal',name:'Crystal Deposit',desc:'+10% Nature damage here'},{id:'shrine',name:'Ancient Shrine',desc:'+10% attack speed here'},{id:'forest',name:'Enchanted Forest',desc:'+15% Nature damage here'},{id:'quarry',name:'Stone Quarry',desc:'20% cheaper construction here'},{id:'fountain',name:'Sacred Fountain',desc:'+1 life every 5 waves'},{id:'obelisk',name:'Arcane Obelisk',desc:'+10% tower range here'},{id:'treasury',name:'Forgotten Treasury',desc:'Immediate 150–300 G'},{id:'altar',name:'Corrupted Altar',desc:'Extra entrance · +20% bounty from its enemies'}];
const expSizes=[11,13,15,17,19,21],expIndex=(x,z)=>(z+EXP_MID)*EXP_ATLAS+(x+EXP_MID),expXY=i=>[i%EXP_ATLAS-EXP_MID,Math.floor(i/EXP_ATLAS)-EXP_MID],expKey=(a,b)=>a<b?a+':'+b:b+':'+a;
const expRand=(x,z,s=0)=>{let q=Math.sin(x*127.1+z*311.7+s*91.3)*43758.5453;return q-Math.floor(q)},expClamp=(x,a,b)=>Math.max(a,Math.min(b,x)),expPick=(a,r=Math.random)=>a[Math.min(a.length-1,Math.floor(r()*a.length))];
const expCenter=m=>[m.x+(m.w-1)/2,m.z+(m.h-1)/2];
function expPort(m,d){const [x,z]=expCenter(m);return [d==='E'?m.x+m.w-1:d==='W'?m.x:x,d==='S'?m.z+m.h-1:d==='N'?m.z:z]}
function expGates(m,d){const [x,z]=expPort(m,d);return [-1,0,1].map(k=>expIndex(x+(d==='N'||d==='S'?k:0),z+(d==='E'||d==='W'?k:0)))}
function expCandidate(m,d,w,h){const [x,z]=expPort(m,d);return d==='N'?{x:x-(w-1)/2,z:z-h,w,h}:d==='S'?{x:x-(w-1)/2,z:z+1,w,h}:d==='E'?{x:x+1,z:z-(h-1)/2,w,h}:{x:x-w,z:z-(h-1)/2,w,h}}
function expIntersects(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.z<b.z+b.h&&a.z+a.h>b.z}
function expPlacements(w,h,modules=expedition.modules){const out=[];for(const m of modules)for(const d of expDirs){if(m.used.has(d))continue;const p=expCandidate(m,d,w,h);if(p.x<-EXP_MID||p.z<-EXP_MID||p.x+p.w-1>EXP_MID||p.z+p.h-1>EXP_MID||modules.some(n=>expIntersects(p,n)))continue;out.push({...p,m,d,id:m.id+':'+d})}return out}
function expCreateModule(m){
 const [cx,cz]=expCenter(m),core=m.id==='core',wet=['water','bastion'].includes(m.type.id),lab=m.type.id==='labyrinth',royal=m.type.id==='citadel',owned=new Set(),reserved=new Set(),blocked=new Set(),water=new Set(),bridges=new Set(),spawns=[];
 const reserve=(x,z,obstacle=false)=>{const i=expIndex(x,z);if(!owned.has(i))return;reserved.add(i);if(obstacle)blocked.add(i)};
 const riverAxis=m.rotation%2?'x':'z',span=riverAxis==='z'?(m.w-1)/2:(m.h-1)/2,crossings=[-Math.floor(span*.55),0,Math.floor(span*.55)];
 for(let z=m.z;z<m.z+m.h;z++)for(let x=m.x;x<m.x+m.w;x++){const i=expIndex(x,z);owned.add(i);const along=riverAxis==='z'?x-cx:z-cz,across=riverAxis==='z'?z-cz:x-cx;if(wet&&Math.abs(across)<=1&&Math.abs(along)<span-3){water.add(i);const b=crossings.includes(along);if(b)bridges.add(i);reserve(x,z,!b)}}
 for(const d of expDirs){const [dx,dz]=expDelta[d];for(const i of expGates(m,d)){const [x,z]=expXY(i);reserve(x,z);reserve(x-dx,z-dz)}}
 const spawnDirs=core?['N']:expDirs.slice(0,m.type.n).map(d=>expDirs[(expDirs.indexOf(d)+(m.rotation||0))%4]);
 for(const d of spawnDirs){let [x,z]=expPort(m,d),[dx,dz]=expDelta[d],offset=Math.max(3,Math.floor((dz?m.w:m.h)/4));x+=dz?offset:0;z+=dx?offset:0;x-=dx;z-=dz;const i=expIndex(x,z);blocked.delete(i);spawns.push({i,d});for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)reserve(x+a,z+b)}
 if(core)for(let z=-2;z<=2;z++)for(let x=-2;x<=2;x++)reserve(x,z);
 if(m.landmark){const x=cx-Math.floor(m.w/4),z=cz-Math.floor(m.h/4);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)reserve(x+a,z+b,true);if(m.landmark.id==='altar'){const i=expIndex(cx+Math.floor(m.w/4),cz-Math.floor(m.h/4));blocked.delete(i);reserved.add(i);spawns.push({i,d:'N'})}}
 for(let z=m.z;z<m.z+m.h;z++)for(let x=m.x;x<m.x+m.w;x++){const i=expIndex(x,z);if(reserved.has(i)||blocked.has(i))continue;const edge=Math.min(x-m.x,m.x+m.w-1-x,z-m.z,m.z+m.h-1-z),cross=Math.abs(x-cx)<=1||Math.abs(z-cz)<=1,r=expRand(x,z,3),ridge=.5+.5*Math.sin((x-cx)*.54+(z-cz)*.44)+.15*Math.cos((z-cz)*.93);if(!cross&&!wet&&!lab&&!royal&&m.w>=17&&m.h>=17&&x>=m.x+m.w-2&&z>=m.z+2&&z<=m.z+5)reserve(x,z,true);else if(!cross&&(edge===0||edge===1&&ridge>.68&&r>.24))reserve(x,z,true);else if((lab||royal)&&!cross&&Math.abs(x-cx)>2&&Math.abs(z-cz)>2&&Math.abs(x-cx)===Math.floor(m.w/4)&&expRand(x,z,7)>.25)reserve(x,z,true)}
 return {...m,owned,reserved,blocked,water,bridges,spawns};
}
function expCore(){return expCreateModule({id:'core',type:{id:'frontier',name:'Home Keep',n:1},x:-10,z:-10,w:21,h:21,rotation:0,landmark:null,used:new Set()})}
const expedition={modules:[expCore()],links:new Set(),cells:new Map(),owned:new Set(),offer:null,pending:null,selected:null,slot:-1,purchases:0,revision:0,sandbox:false};
function expLayout(){
 const owned=new Set(),blocked=new Set(),reserved=new Set(),water=new Set(),bridges=new Set(),cells=new Map(),lanes=[],keep=expIndex(0,0),colors=['#edb765','#8ed5f4','#ec9b92','#a7d89e','#b99ae9'];
 for(const m of expedition.modules){for(const i of m.owned){owned.add(i);cells.set(i,m)}for(const i of m.blocked)blocked.add(i);for(const i of m.reserved)reserved.add(i);for(const i of m.water)water.add(i);for(const i of m.bridges)bridges.add(i);for(const {i,d} of m.spawns){lanes.push({...mapLane(i,keep,colors[lanes.length%colors.length],m.type.name+' '+expNames[d]+' entrance','Home Keep',m.id+' '+d,'KEEP',d,{N:Math.PI,E:Math.PI/2,S:0,W:-Math.PI/2}[d]),moduleId:m.id})}}
 const voidTiles=new Set();for(let i=0;i<EXP_ATLAS**2;i++)if(!owned.has(i)){voidTiles.add(i);blocked.add(i);reserved.add(i)}
 const buildable=new Set([...owned].filter(i=>!reserved.has(i)&&!blocked.has(i)));
 expedition.owned=owned;expedition.cells=cells;return {name:'Expedition',size:EXP_ATLAS,central:true,objective:'Home Keep',shortObjective:'KEEP',objectiveTile:keep,lanes,reserved,blocked,buildable,water,bridges,voidTiles,ruins:new Set(),hint:'Defend the manor. Blessings every 5 waves; territory shop opens after wave 30.',description:'Expandable islands · '+owned.size+' tiles',routeHeading:'Expedition routes'};
}
registerMap('expedition',EXP_ATLAS,expLayout);
function expNeighbors(i){const x=i%EXP_ATLAS,z=Math.floor(i/EXP_ATLAS),a=[];if(x+1<EXP_ATLAS)a.push(i+1);if(z+1<EXP_ATLAS)a.push(i+EXP_ATLAS);if(x>0)a.push(i-1);if(z>0)a.push(i-EXP_ATLAS);const m=expedition.cells.get(i);return m?a.filter(n=>expedition.cells.get(n)===m||expedition.links.has(expKey(i,n))):[]}
function expLinkModule(p,offer){const m=expCreateModule({...offer,id:'M'+expedition.modules.length,x:p.x,z:p.z,w:p.w,h:p.h,used:new Set([expOpp[p.d]])});p.m.used.add(p.d);const a=expGates(p.m,p.d),b=expGates(m,expOpp[p.d]);for(let j=0;j<3;j++)expedition.links.add(expKey(a[j],b[j]));expedition.modules.push(m);return m}
