/* Test-map art kit: seeded, batched, non-colliding biome scenery. */
(function(global){
'use strict';
const themes={
 crossroads:{style:'autumn',ground:[0x637d3d,0x9bb052],rim:[0x5d813d,0x9cb24e],stone:[0x9b9a8d,0x687779],accent:0xd78b39,soil:0x947049,plants:[0xbb552d,0xe3a03d,0xac6e28,0x426d37],sky:0x9dbcc6},
 divide:{style:'highland',ground:[0x648744,0x9eb96b],rim:[0x4f7942,0x94b361],stone:[0x9da49a,0x64746c],accent:0x8cb6a8,soil:0x7e7055,plants:[0x315d3b,0x52834a,0x86a95c],sky:0xa0c3cb},
 triad:{style:'highland',ground:[0x50813f,0x93b964],rim:[0x426e3d,0x91af58],stone:[0x9faeab,0x536e73],accent:0x54b9ca,soil:0x757354,plants:[0x285c39,0x3b7542,0x77a24d],sky:0x8cb7c7},
 citadel:{style:'royal',ground:[0x50783b,0xa8be75],rim:[0x537a41,0x96af68],stone:[0xbdb5a0,0x81877b],accent:0x315c91,soil:0x8b7855,plants:[0x315f38,0x648e4d,0x92a75b],sky:0x9fbcc9},
 labyrinth:{style:'ruins',ground:[0x548446,0x9bb368],rim:[0x487c43,0x8bad5b],stone:[0xaea995,0x78877d],accent:0x75af79,soil:0x79674c,plants:[0x3e7443,0x5d9346,0x9bb158],sky:0x97b4b5},
 siege:{style:'siege',ground:[0x887b50,0xa59b5d],rim:[0x77784b,0xa09259],stone:[0x918d82,0x655e56],accent:0xa55232,soil:0x75543e,plants:[0x666f3b,0x7b8346,0x897a44],sky:0xb3a89a},
 bastions:{style:'desert',ground:[0xb77845,0xe2b778],rim:[0xb27848,0xd8a569],stone:[0xbb8f62,0x935d44],accent:0x55b3b7,soil:0x986444,plants:[0x587845,0x92a164,0x6b884c],sky:0x9dbfca},
 crossing:{style:'river',ground:[0x55833f,0xa5bf68],rim:[0x427743,0x96b760],stone:[0xa6ad9f,0x6d8583],accent:0x45b9cf,soil:0x887450,plants:[0x2c683f,0x4c854b,0x76ac58,0x8fa94b],sky:0x94b9c2},
 convergence:{style:'arcane',ground:[0x555374,0x77769d],rim:[0x48495e,0x74738d],stone:[0x8387aa,0x4b506e],accent:0x83cbee,soil:0x454363,plants:[0x8061aa,0x5f98ba,0xa07bd6],sky:0x34364f},
 desert:{style:'desert',ground:[0xc19a63,0xe4bd7c],rim:[0xc1985e,0xdfb77a],stone:[0xc39468,0x98704e],accent:0x589e83,soil:0xa47549,plants:[0x658047,0x8b9f51,0x507440],sky:0xe0c5a1},
 abyss:{style:'abyss',ground:[0x453d56,0x655871],rim:[0x494052,0x685875],stone:[0x6f637b,0x393344],accent:0xb68afa,soil:0x383042,plants:[0x8263a6,0x5e4b7f,0xa17ac5],sky:0x18171f}
};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
const rng=seed=>{let s=seed>>>0;return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}};
const abyssFloorPalettes={
 '#b68afa':[0x4a4651,0x777077], '#75d8cb':[0x334d50,0x596e70],
 '#df60ff':[0x483455,0x6a4d77], '#ff943d':[0x463b37,0x756050],
 '#ff4769':[0x513744,0x754d5b], '#f6c47c':[0x595757,0x89827b],
 '#b77aff':[0x34333f,0x55515f], '#f33b48':[0x4f3237,0x755054],
 '#aa77ff':[0x39324d,0x5d547c], '#ff632e':[0x403337,0x6b4b42]
};
function theme(id,accent){const t=themes[id]||themes.triad;if(id==='abyss'&&abyssFloorPalettes[accent]){const ground=abyssFloorPalettes[accent];return {...t,accent,ground,stone:[ground[1],ground[0]]}}return accent?{...t,accent}:t}
// Ancient pavement is a flat ground treatment, not a lane or restriction.
function labyrinthPaving(u,v,C){
 const r=Math.max(Math.abs(u),Math.abs(v),.69*(Math.abs(u)+Math.abs(v))),weather=.5+.5*Math.sin(u*1.19+v*.87)*Math.cos(v*.91-u*.51),k=C/61;
 const outer=7.65*Math.max(.77,k),inner=outer-1.2;
 const court=clamp((outer-r)*1.45),edge=clamp(1-Math.abs(r-inner)*1.4),innerRing=clamp(1-Math.abs(r-2.75)*1.8);
 const central=court*(.80+.20*weather);
 let ruins=0,sum=0;
 for(const [a,b,w,h,phase] of [[-.26,-.255,.115,.105,1],[.245,-.265,.105,.115,2],[-.255,.245,.122,.088,3],[.228,.235,.102,.123,4]]){
  const dx=(u-a*C)/(w*C),dz=(v-b*C)/(h*C),q=Math.max(Math.abs(dx),Math.abs(dz),.68*(Math.abs(dx)+Math.abs(dz)));
  const torn=1+.10*Math.sin(u*.75+v*.61+phase)+.08*Math.cos(v*.66-u*.94+phase);
  const cover=clamp((torn-q)*3.0)*(.58+.41*weather);
  const rim=clamp(1-Math.abs(q-.82)*5.5)*(.65+.32*weather);
  ruins=Math.max(ruins,cover,rim*.95);sum=Math.max(sum,rim);
 }
 return {strength:Math.max(central,ruins),edge:Math.max(edge*.8,innerRing*.78)*court,secondary:sum,weather};
}
// Weathered crossing landings are visual only; the route remains completely free.
function crossingSpringLine(v){return 5.85+.38*Math.sin((v-1.5)*.65)}
// The east-rim spring steps down into the main river, never entering the field.
function crossingSpring(x,z,S,half){
 const d=(x-half)/S,v=-z/S,delta=Math.abs(d-crossingSpringLine(v));
 if(d<1.0||d>8.6||v<1.5||v>11.1)return null;
 const width=v>8?1.0+.38*Math.exp(-((v-9.6)**2)/1.4):v>5.8?1.02:v>3.25?1.55+.32*Math.exp(-((v-4.5)**2)/.8):.84;
 if(delta>width)return null;
 const h=v>8?3.42:v>5.8?1.69:-.34/2.6;
 return {kind:v>5.8?'spring':v>3.25?'lake':'river',level:h*S,bed:(h-.36)*S,flowX:0,flowZ:1};
}
function crossingWear(u,v){
 const bank=Math.max(0,1-(Math.abs(v)-1.5)/2.4),nearBridge=Math.min(...[-9,0,9].map(a=>Math.abs(u-a))),apron=clamp(1-Math.hypot(nearBridge*.85,(Math.abs(v)-2.85)*.86)/2.65);
 const weather=.48+.25*Math.sin(u*1.72+v*.91)+.22*Math.cos(v*1.4-u*.75);
 return {bank:clamp(bank),apron:clamp(apron*(.64+.36*weather)),weather:clamp(weather)};
}
function tileColor(T,id,x,z,S,C,accent){
 const t=theme(id,accent),u=x/S,v=z/S,p=clamp(.49+.20*Math.sin(u*.26+v*.18)+.18*Math.cos(v*.42-u*.17)+.095*Math.sin(u*1.3+v*1.1));
 const c=new T.Color(t.ground[0]).lerp(new T.Color(t.ground[1]),p);
 if(id==='bastions'){
  // Distinct weathered sand, harder exposed earth, broad irregular dune colour.
  const dune=.5+.5*Math.sin(u*.13+v*.12+Math.cos(v*.11)*2.3),scree=.5+.5*Math.sin(u*.29+Math.cos(v*.23)*2.5)*Math.cos(v*.27-u*.17);
  const rockPatch=Math.max(0,(scree-.48)*1.42),sandPatch=Math.max(0,(dune-.20)*.7);
  c.lerp(new T.Color(0xe5c08a),sandPatch);c.lerp(new T.Color(0xae744a),rockPatch*.70);
  const edge=Math.max(0,1-(Math.abs(u)-7)/5);c.lerp(new T.Color(0xbe9566),edge*.35);
 }
 if(id==='crossing'){
  const q=crossingWear(u,v),moss=.5+.5*Math.sin(u*.32+Math.cos(v*.26)*2.4)*Math.cos(v*.44-u*.19),meadow=.5+.5*Math.sin(u*.85+v*.64)*Math.cos(v*.78-u*.14);
  c.lerp(new T.Color(0x367646),.55*moss);c.lerp(new T.Color(0xb6c981),.30*meadow);
  c.lerp(new T.Color(0x5d8a49),q.bank*.20);c.lerp(new T.Color(0xb8ad8b).lerp(new T.Color(0x929f8b),q.weather),q.apron*.86);
 }
 if(id==='crossroads'){const patch=.5+.5*Math.sin(u*.78+Math.cos(v*.47)*1.9)*Math.cos(v*.63+Math.sin(u*.42));c.lerp(new T.Color(0xbdad68),clamp((patch-.65)*.75));}
 if(id==='triad'){
  // Varied meadow patches remain flat, free of permanent obstacles.
  const moor=.50+.22*Math.sin(u*.42+Math.cos(v*.27)*1.7)+.17*Math.cos(v*.40+Math.sin(u*.31)*1.5)+.11*Math.sin(u*.96-v*.73);
  c.lerp(new T.Color(moor>.54?0xa9bd6a:0x4c8541),clamp(Math.abs(moor-.54)*.72));
 }
 if(t.style==='royal'){
  const r=Math.max(Math.abs(u),Math.abs(v)),f=r/(C/2),weather=.5+.5*Math.sin(u*.83+Math.cos(v*.38))*Math.cos(v*.68-u*.17);
  c.lerp(new T.Color(0x84a05b),.25*weather);
  // Old ceremonial grounds: a worn cross of limestone flagstones and a
  // broken octagonal court. Pure ground colour, never a blocked/forced path.
  const radius=Math.hypot(u,v),cross=Math.min(Math.abs(u),Math.abs(v));
  const plaza=clamp((7.7-Math.max(r,(Math.abs(u)+Math.abs(v))*.71))*.90);
  const stone=new T.Color(0xc1bba0).lerp(new T.Color(0x929580),weather*.65);
  const verge=clamp((2.15-cross)*1.6),wear=clamp(.43+.34*weather+.25*Math.sin(u*2.91+v*1.67));
  const courtRing=clamp((.85-Math.abs(radius-8.1))*1.25),ringWeather=.60+.27*weather;
  c.lerp(stone,Math.max(plaza*.84,verge*wear*(.70+.2*Math.sin(r*.42)**2),courtRing*ringWeather)+.08*clamp((f-.86)*6));
  if(plaza>.2&&cross<.75&&radius>4.5)c.lerp(new T.Color(0xb8a375),.24*plaza);

 }
 if(id==='labyrinth'){
  const moss=.5+.5*Math.sin(u*.31+Math.cos(v*.21)*2.4)*Math.cos(v*.28-u*.23),meadow=.5+.5*Math.sin(u*.69+Math.sin(v*.43))*Math.sin(v*.62);
  c.lerp(new T.Color(0x437c46),.50*moss);c.lerp(new T.Color(0xb3bd76),.18*meadow);
  const f=labyrinthPaving(u,v,C),stone=new T.Color(0xd0c5aa).lerp(new T.Color(0x9da78d),f.weather*.65);
  c.lerp(stone,f.strength*.96);c.lerp(new T.Color(0x648f88),f.edge*.84);c.lerp(new T.Color(0xb5b7a2),f.secondary*.35);
 }
 if(t.style==='siege'){const q=Math.sin(u*.37+v*.2)*Math.cos(v*.33-u*.13);if(q>.54)c.lerp(new T.Color(0x514b3e),clamp((q-.54)*.64))}
 return c.multiplyScalar(.94+.09*(.5+.5*Math.sin(u*2.318+v*2.751)));
}
function makeBatches(T,parent,name,field=false){
 const cube=new T.BoxGeometry(1,1,1),rock=new T.IcosahedronGeometry(1,0),pine=new T.ConeGeometry(1,1,7,2),pillar=new T.CylinderGeometry(.82,1,1,7),crystal=new T.OctahedronGeometry(1,0),roof=new T.ConeGeometry(1,1,4);
 const blade=(()=>{const p=[];for(let k=0;k<5;k++){const a=k*1.2566+.2,x=Math.cos(a),z=Math.sin(a);p.push(-z*.065,0,x*.065,x*.34,.65+.26*Math.sin(k*1.7)**2,z*.34,z*.065,0,-x*.065)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();return g})();
 const leaf=(()=>{const p=[0,0,0,-.19,.10,.46,.24,.08,.48,-.19,.10,.46,0,-.11,1,.24,.08,.48];const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();return g})();
 // The same seven-sided, three-ring bough mesh used on Frontier V6.
 const bough=(()=>{const p=[],c=[],ring=[],n=7,profile=[[-.50,1],[-.22,.84],[.04,.64],[.5,.025]];
  for(let j=0;j<profile.length;j++){const [y,rad]=profile[j];ring.push(Array.from({length:n},(_,i)=>{const a=i*Math.PI*2/n+(j%2)*.11;return [Math.cos(a)*rad*(1+.08*Math.sin(i*3.7+j)),y,Math.sin(a)*rad*(1+.08*Math.sin(i*3.7+j))]}))}
  const tri=(a,b,d,k)=>{p.push(...a,...b,...d);const v=.87+.13*(.5+.5*Math.sin(k*2.7));for(let e=0;e<3;e++)c.push(v,v,v)};
  for(let j=0;j<ring.length-1;j++)for(let i=0;i<n;i++){const k=(i+1)%n;tri(ring[j][i],ring[j+1][i],ring[j][k],j*n+i);tri(ring[j][k],ring[j+1][i],ring[j+1][k],j*n+i+2)}
  for(let i=0;i<n;i++)tri([0,-.5,0],ring[0][(i+1)%n],ring[0][i],i);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();return g})();
 const trunk=new T.CylinderGeometry(.70,1,1,6);
 const geo={cube,rock,pine,pillar,crystal,roof,blade,leaf,bough,trunk},buckets=new Map(),obj=new T.Object3D(),group=new T.Group();group.name=name;parent.add(group);
 function add(kind,color,x,y,z,w,h,d,rotation=0,tilt=0,tile=-1,glow=false,shadow=true){
  const key=kind+'|'+Number(glow)+'|'+Number(shadow),b=buckets.get(key)||{kind,rows:[],glow,shadow};buckets.set(key,b);
  obj.position.set(x,y,z);obj.rotation.set(0,rotation,tilt);obj.scale.set(w,h,d);obj.updateMatrix();
  b.rows.push({tile,m:obj.matrix.clone(),color:new T.Color(color),hidden:false});
 }
 function finish(){const batches=[];for(const b of buckets.values()){
  const mat=new T.MeshStandardMaterial({color:0xffffff,roughness:.92,flatShading:true,side:T.DoubleSide,vertexColors:b.kind==='bough',...(b.glow?{emissive:0xffffff,emissiveIntensity:.22}: {})});
  // Emissive is restrained and instance colour still carries the biome hue.
  if(b.glow){mat.emissive.set(b.rows[0].color);mat.emissiveIntensity=.32}
  const mesh=new T.InstancedMesh(geo[b.kind],mat,b.rows.length);mesh.name=name+' / '+b.kind+(b.glow?' glow':'');mesh.castShadow=b.shadow&&!field;mesh.receiveShadow=true;mesh.frustumCulled=!field;
  b.rows.forEach((p,i)=>{mesh.setMatrixAt(i,p.m);mesh.setColorAt(i,p.color)});mesh.instanceMatrix.needsUpdate=true;group.add(mesh);batches.push({mesh,rows:b.rows});
 }return batches}
 return {add,finish,group};
}
function fieldDressing(T,{parent,id,C,S,layout,height=()=>0,reverse=false,accent,floorOffset=.008*S}){
 const t=theme(id,accent),field=makeBatches(T,parent,id+' · Tile-aware biome detail',true),add=field.add,r= rng(24571+id.split('').reduce((s,c)=>s+c.charCodeAt(0),0)*173+C),R=(a,b)=>mix(a,b,r()),half=C*S/2;
 const permitted=layout?.buildable||new Set(Array.from({length:C*C},(_,i)=>i)),density=Math.min(1,(id==='divide'?3100:id==='triad'?2850:id==='citadel'?2600:id==='labyrinth'?Math.min(4400,C*C):id==='bastions'?5000:1500)/Math.max(1,permitted.size));
 for(let i=0;i<C*C;i++){
  const world=reverse?C*C-1-i:i;if(!permitted.has(world)||layout.runes?.has(world))continue;
  const x=(i%C+.5)*S-half,z=(Math.floor(i/C)+.5)*S-half,y=height(world)+floorOffset;
  const u=x/S,v=z/S,patch=clamp(.53+.25*Math.sin(u*.33+v*.21)+.20*Math.cos(v*.37-u*.18)),stone=t.style==='desert'||t.style==='arcane'||t.style==='abyss'||t.style==='royal'||t.style==='ruins'||t.style==='siege';
  if(id==='labyrinth'){
   const f=labyrinthPaving(u,v,C),moss=[0x618c4a,0x7c9e53,0x9baf5c];
   if(f.strength>.33&&r()<f.strength*.94){
    const col=new T.Color(f.edge>.3?0x91a7a0:[0xb9b19e,0xa5a391,0xc1b8a1,0x899b87][Math.floor(r()*4)]).lerp(new T.Color(0x6e9353),f.weather*.24);
    const width=f.strength>.7?R(.72,.93):R(.39,.86),depth=f.strength>.7?R(.63,.91):R(.32,.84),px=x+R(-.035,.035)*S,pz=z+R(-.045,.045)*S;
    add('cube',col,px,y+.017*S,pz,width*S,.032*S,depth*S,R(-.035,.035),0,i,false,false);
    if(r()<.40)add('cube',0x587b43,px+R(-.11,.11)*S,y+.035*S,pz+R(-.09,.09)*S,.18*S,.014*S,.14*S,0,0,i,false,false);
   }else if(r()<.18*patch){
    const px=x+R(-.19,.19)*S,pz=z+R(-.19,.19)*S;
    for(let k=0;k<3;k++)add('blade',moss[k],px+R(-.11,.11)*S,y,pz+R(-.11,.11)*S,.21*S,R(.15,.32)*S,.21*S,R(0,6.28),0,i,false,false);
    if(r()<.22)for(let k=0;k<3;k++)add('rock',k%2?0xdab66d:0xe5d9a9,px+R(-.09,.09)*S,y+.115*S,pz+R(-.09,.09)*S,.045*S,.045*S,.045*S,0,0,i,false,false);
   }
  }
  if(r()<density*(.58+patch*.33)){
   const n=C<=41&&r()<.25?2:1;
   for(let k=0;k<n;k++){const px=x+R(-.21,.21)*S,pz=z+R(-.21,.21)*S,h=R(.014,.045)*S,c=tileColor(T,id,px,pz,S,C,accent).multiplyScalar(R(.83,1.16));
    add('cube',c,px,y+h*.47,pz,R(.20,id==='triad'?.65:.50)*S,h,R(.18,id==='triad'?.63:.48)*S,stone?R(-.04,.04):R(-.12,.12),0,i,false,false)}
  }
  if(r()<density*(.24+patch*.37)){
   const px=x+R(-.32,.32)*S,pz=z+R(-.32,.32)*S;
   if(t.style==='arcane'||t.style==='abyss'){const h=R(.04,.12)*S;add('crystal',r()<.20?t.accent:t.stone[0],px,y+h*.55,pz,h*.42,h,h*.40,R(0,6.28),R(-.2,.2),i,false,false)}
   else if(t.style==='desert'||t.style==='royal'||t.style==='siege'||t.style==='ruins'){const s=R(.055,.135)*S;add('rock',r()<.45?t.stone[0]:t.stone[1],px,y+s*.30,pz,s,s*.55,s*.78,R(0,6.28),0,i,false,false);if(t.style==='desert'&&r()<.35)add('blade',t.plants[1],px+.13*S,y,pz,.14*S,.10*S,.14*S,R(0,6.28),0,i,false,false)}
   else add('blade',t.plants[Math.floor(r()*t.plants.length)],px,y,pz,R(.15,.27)*S,R(.12,.24)*S,R(.14,.25)*S,R(0,6.28),0,i,false,false);
  }
  if(id==='crossing'){
   const q=crossingWear(u,v),cluster=.5+.5*Math.sin(u*.46+Math.cos(v*.35)*2.2)*Math.cos(v*.52-u*.25);
   if(q.apron>.15&&r()<q.apron*.90){
    const a=R(.24,.53)*S,px=x+R(-.16,.16)*S,pz=z+R(-.17,.17)*S;
    add('cube',new T.Color([0xb4af99,0xa4ab99,0x929e92,0xbeb49b][Math.floor(r()*4)]).lerp(new T.Color(0x6f9553),q.weather*.28),px,y+.018*S,pz,a,.033*S,R(.24,.52)*S,R(-.12,.12),0,i,false,false);
    if(r()<.45)add('rock',0x859685,px+.13*S,y+.027*S,pz-.15*S,.095*S,.047*S,.08*S,.4,0,i,false,false);
   }
   // Fine-scaled clusters match Labyrinth, not the original coarse grass chips.
   if(r()<.18+.63*cluster*cluster+.19*q.bank){
    const px=x+R(-.23,.23)*S,pz=z+R(-.23,.23)*S;
    for(let k=0;k<3;k++)add('blade',t.plants[k+1],px+R(-.095,.095)*S,y,pz+R(-.095,.095)*S,R(.12,.23)*S,R(.09,.23)*S,.15*S,R(0,6.28),0,i,false,false);
    if(r()<.28){const col=r()<.45?0xe3cf7c:r()<.63?0xdcd9ee:0xe5dfc5;for(let k=0;k<3;k++)add('rock',col,px+R(-.10,.10)*S,y+R(.07,.13)*S,pz+R(-.10,.10)*S,.035*S,.036*S,.035*S,0,0,i,false,false)}
   }
   if(r()<.18+.22*cluster+.18*q.bank){
    const px=x+R(-.24,.24)*S,pz=z+R(-.24,.24)*S,h=R(.07,.17)*S;
    for(let k=0;k<2;k++)add('rock',t.stone[k],px+R(-.08,.08)*S,y+h*.28,pz+R(-.09,.09)*S,h*R(.8,1.3),h*.56,h*.75,R(0,6.28),0,i,false,false);
    if(r()<.22)add('cube',0x688d45,px,y+h*.60,pz,.075*S,.025*S,.10*S,0,0,i,false,false);
   }
   if(r()<.055+.045*cluster){const px=x+R(-.15,.15)*S,pz=z+R(-.15,.15)*S,h=R(.13,.23)*S;
    for(let k=0;k<3;k++)add('rock',new T.Color(k===0?0x49763c:0x6c9649),px+(k-1)*.075*S,y+h*.43,pz+(k%2-.5)*.07*S,h*.72,h*.56,h*.73,R(0,6.28),0,i,false,false);}
  }
  if(id==='bastions'){
   const nearBank=Math.max(0,1-(Math.abs(u)-6.0)/7.0),nearEdge=Math.max(0,1-(C/2-Math.max(Math.abs(u),Math.abs(v)))/7.0);
   const scrub=.5+.5*Math.sin(u*.23+Math.cos(v*.31)*2.8)*Math.cos(v*.28-u*.18);
   if(r()<.035+.18*nearBank+.14*nearEdge+.045*scrub){
    const px=x+R(-.19,.19)*S,pz=z+R(-.19,.19)*S;
    if(r()<.55){const h=R(.17,.35)*S;for(let k=0;k<3;k++)add('rock',t.stone[k%2],px+R(-.18,.18)*S,y+h*.20,pz+R(-.18,.18)*S,R(.24,.38)*S,h,R(.18,.35)*S,R(0,6),0,i,false,false);}
    else{const h=R(.17,.37)*S;for(let k=0;k<3;k++)add('blade',t.plants[k],px+R(-.12,.12)*S,y,pz+R(-.12,.12)*S,.28*S,h*R(.8,1.1),.28*S,R(0,6),0,i,false,false);}
   }
  }
  if(id==='crossroads'||(id==='triad'||id==='citadel'||id==='labyrinth')&&r()<density){
   const cluster=.5+.5*Math.sin(u*.39+Math.cos(v*.28)*2.1)*Math.cos(v*.37-Math.sin(u*.27)*1.8);
   if(r()<.035+cluster*.045){const h=R(.19,.30)*S,colour=r()<.42?0xaab14e:0x628341;for(let k=0;k<3;k++)add('rock',new T.Color(colour).multiplyScalar(.87+k*.10),x+(k-1)*.12*S,y+h*.53,z+(k%2-.5)*.10*S,h*.76,h*.62,h*.68,R(0,6.28),0,i,false,false);}
   if(r()<.11+cluster*.19){
    const px=x+R(-.18,.18)*S,pz=z+R(-.18,.18)*S;
    if(r()<.36){const h=R(.14,.30)*S;add('rock',t.stone[Math.floor(r()*t.stone.length)],px,y+h*.30,pz,h*.90,h*.63,h*.70,R(0,6.28),0,i,false,false);add('blade',t.plants[3]??t.plants[1],px+.12*S,y,pz-.10*S,.18*S,.20*S,.18*S,1,0,i,false,false)}
    else{const h=R(.15,.30)*S;for(let k=0;k<3;k++)add('blade',k%2?(t.plants[3]??t.plants[1]):0x829847,px+R(-.10,.10)*S,y,pz+R(-.10,.10)*S,.20*S,h*R(.7,1.1),.20*S,R(0,6.28),0,i,false,false);if(r()<.37)add('rock',t.plants[1],px,y+h*.45,pz,.10*S,.065*S,.10*S,R(0,6.28),0,i,false,false)}
   }
  }
  if(C<=41&&r()<density*.11){const px=x+R(-.25,.25)*S,pz=z+R(-.25,.25)*S;
   if(['autumn','highland','river','ruins'].includes(t.style))for(let k=0;k<3;k++)add('crystal',t.style==='autumn'?0xd9a14b:k%2?0xe7cc67:0xded6b1,px+R(-.06,.06)*S,y+.05*S,pz+R(-.06,.06)*S,.022*S,.024*S,.022*S,0,0,i,false,false);
   else add('cube',t.stone[1],px,y+.012*S,pz,.12*S,.024*S,.07*S,R(-.3,.3),0,i,false,false);
  }
 }
 const batches=field.finish(),hide=new T.Matrix4().makeScale(.0001,.0001,.0001);hide.setPosition(0,-S*50,0);
 function sync(occupied,_layout,routes=[]){
  const hidden=new Set();for(let i=0;i<occupied.length;i++)if(occupied[i])hidden.add(reverse?C*C-1-i:i);
  for(const path of routes)for(const i of path)hidden.add(reverse?C*C-1-i:i);
  for(const b of batches){let changed=false;for(let k=0;k<b.rows.length;k++){const row=b.rows[k],h=hidden.has(row.tile);if(h===row.hidden)continue;row.hidden=h;b.mesh.setMatrixAt(k,h?hide:row.m);changed=true}if(changed)b.mesh.instanceMatrix.needsUpdate=true}
 }
 return {sync,batches,group:field.group};
}
function props(T,{parent,id,C,S,half,extent,height,clear=()=>true,land=()=>true,accent,limit,seed=71209}){
 const t=theme(id,accent),B=makeBatches(T,parent,id+' · Biome perimeter props'),add=B.add,r=rng(seed+C*131+id.charCodeAt(0)),R=(a,b)=>mix(a,b,r()),pick=a=>a[Math.floor(r()*a.length)],placed=[];
 const band=extent-half,scale=Math.max(1,Math.sqrt(C/31)),target=limit??(id==='crossing'?310:id==='crossroads'?258:id==='triad'?555:id==='citadel'?425:id==='labyrinth'?Math.round(225+4.1*C):Math.min(220,Math.round(115*scale)));
 const ok=(x,z,p=0)=>Math.max(Math.abs(x),Math.abs(z))>half+S*.65+p&&Math.max(Math.abs(x),Math.abs(z))<extent-S*.35&&clear(x,z,p)&&land(x,z)&&(!['crossroads','triad','citadel','labyrinth','crossing'].includes(id)||[[p,0],[-p,0],[0,p],[0,-p]].every(([a,b])=>land(x+a,z+b)));
 function tree(x,z,y,q){const h=S*q,ry=R(0,6.28);
  if(['crossroads','triad','citadel','labyrinth','crossing'].includes(id)){
   const tone=R(.89,1.12),slim=r()<.32,f=h/4.85;
   add('trunk',0x6a4c32,x,y+.51*f,z,.29*f,1.02*f,.29*f,ry);
   const widths=slim?[1.12,.88,.62]:[1.71,1.35,.91],hs=slim?[2.55,2.06,1.84]:[2.12,1.98,1.90],ys=slim?[1.90,3.04,4.15]:[1.67,2.79,3.82];
   const palette=id==='triad'||id==='citadel'||id==='labyrinth'||id==='crossing'?pick([[0x244f35,0x346b40,0x69964a],[0x2c6240,0x4b8146,0x87ac59],[0x345c4c,0x51816a,0x78a386]]):pick([[0x8d4826,0xbb702d,0xe4a349],[0x8f6721,0xc18a2d,0xe5b34e],[0x7e3a28,0xa9512c,0xd9783b],[0x365b30,0x567b3b,0x809a45]]);
   for(let k=0;k<3;k++)add('bough',new T.Color(palette[k]).multiplyScalar(tone),x,y+ys[k]*f,z,widths[k]*f,hs[k]*f,widths[k]*f,ry+k*.36);
  }else{
   add('pillar',0x795438,x,y+h*.29,z,h*.11,h*.60,h*.11,ry);
   for(let k=0;k<3;k++){const w=h*(.35-k*.085),l=h*(.43-k*.07);add('pine',t.plants[Math.min(k,t.plants.length-1)],x,y+h*(.40+k*.21),z,w,l,w,ry+k*.31)}
  }
 }
 function palm(x,z,y,q){const h=S*q,ry=R(0,6.28);add('pillar',0xa17b51,x,y+h*.5,z,h*.105,h,h*.105,ry,.04);for(let k=0;k<7;k++)add('leaf',pick(t.plants),x,y+h*.97,z,h*.70,h*.52,h*.69,ry+k*.897,0,-1,false,true);add('rock',0xa58045,x,y+h*.99,z,h*.12,h*.11,h*.12,ry)}
 function cactus(x,z,y,q){const h=S*q,ry=R(0,6.28);add('pillar',t.plants[0],x,y+h*.45,z,h*.17,h*.9,h*.17,ry);for(const s of [-1,1]){const dx=Math.cos(ry)*s*h*.16,dz=Math.sin(ry)*s*h*.16;add('pillar',t.plants[1],x+dx,y+h*.53,z+dz,h*.10,h*.36,h*.10,ry);add('cube',t.plants[0],x+dx*.5,y+h*.35,z+dz*.5,h*.20,h*.12,h*.12,-ry)}}
 function rubble(x,z,y,q){const h=S*q;for(let k=0;k<3;k++){const s=h*R(.24,.50),px=x+R(-.28,.28)*h,pz=z+R(-.28,.28)*h;add(k===0?'rock':'cube',pick(t.stone),px,y+s*.30,pz,s,s*.63,s*.82,R(-.5,.5))}}
 function crystal(x,z,y,q){const h=S*q;for(let k=0;k<3;k++){const v=h*(k===0?1:R(.36,.65));add('crystal',k===0?t.accent:pick(t.plants),x+R(-.25,.25)*h,y+v*.53,z+R(-.25,.25)*h,v*.40,v,v*.38,R(0,6.28),R(-.22,.22),-1,k===0)}}
 function ruin(x,z,y,q){const h=S*q,rot=R(-.12,.12);add('cube',t.stone[1],x,y+.13*h,z,h*1.06,h*.25,h*.90,rot);
  const n=Math.floor(R(2,5));for(let k=0;k<n;k++)add('cube',pick(t.stone),x+R(-.05,.05)*h,y+h*.25+k*h*.24,z,h*.56,h*.24,h*.55,rot);
  add('cube',id==='citadel'?0xb7b29b:t.accent,x,y+h*.25+n*h*.24-.035*h,z,h*.60,h*.05,h*.60,rot);
  rubble(x+h*.70,z,y,q*.55);
 }
 function tent(x,z,y,q){const h=S*q,rot=R(0,6.28);add('cube',0x746044,x,y+h*.25,z,h*.76,h*.50,h*.74,rot);add('roof',t.accent,x,y+h*.70,z,h*.63,h*.54,h*.63,rot+Math.PI/4);add('cube',0x9a744a,x+h*.72,y+h*.14,z,h*.32,h*.28,h*.33,rot)}
 for(let attempts=0;attempts<target*29&&placed.length<target;attempts++){
  const x=R(-extent,extent),z=R(-extent,extent),q=(id==='crossroads'?R(1.35,2.75):id==='triad'?R(1.58,3.10):id==='citadel'?R(1.18,2.25):id==='labyrinth'?R(1.42,3.04):id==='crossing'?R(.95,2.12):R(.65,1.55))*scale,rad=S*q*(['crossroads','triad','citadel','labyrinth','crossing'].includes(id)?.38:.32);
  if(!ok(x,z,rad)||placed.some(p=>Math.hypot(x-p.x,z-p.z)<rad+p.rad))continue;
  const y=height(x,z);if(!Number.isFinite(y)||Math.abs(height(x+rad*.55,z)-y)>S*.70||Math.abs(height(x,z+rad*.55)-y)>S*.70)continue;
  const p=.5+.30*Math.sin(x/(S*4)+z/(S*5))+.18*Math.cos(z/(S*3)-x/(S*4));if(r()>clamp(id==='triad'||id==='citadel'?.36+.74*p:.68+.40*p))continue;
  placed.push({x,z,rad});const f=r();
  if(t.style==='arcane'||t.style==='abyss'){if(f<.62)crystal(x,z,y,q);else if(f<.8)ruin(x,z,y,q*.85);else rubble(x,z,y,q)}
  else if(t.style==='desert'){if(f<.23)cactus(x,z,y,q);else if(f<.35)palm(x,z,y,q);else if(f<.45)ruin(x,z,y,q*.75);else rubble(x,z,y,q)}
  else if(t.style==='ruins'){if(f<.19)ruin(x,z,y,q*.85);else if(f<.83)tree(x,z,y,q);else rubble(x,z,y,q)}
  else if(t.style==='siege'){if(f<.16)tent(x,z,y,q);else if(f<.41)ruin(x,z,y,q*.75);else if(f<.60)tree(x,z,y,q*.76);else rubble(x,z,y,q)}
  else if(id==='crossing'&&f<.075){rubble(x,z,y,q*.86);const h=q*S*.42;add('cube',0x9b9f90,x,y+h*.50,z,h*.70,h,h*.74,R(-.12,.12));add('cube',0x668744,x,y+h,z,h*.80,h*.13,h*.83,0);}
  else if(id==='citadel'&&f<.085)ruin(x,z,y,q*.55);
  else if(f<(id==='triad'?.86:id==='crossroads'?.84:t.style==='royal'?.80:.77))tree(x,z,y,q);else rubble(x,z,y,q);
 }
 // Decorative fortifications live outside the playable square, with
 // intentional openings for every existing entrance and keep.
 if(t.style==='royal'&&id!=='citadel')for(let side=0;side<4;side++){
  const d=half+band*.73,step=S*1.55,rot=side%2?Math.PI/2:0;
  for(let u=-half-band*.35;u<half+band*.35;u+=step){
   const [x,z]=side===0?[u,-d]:side===1?[d,u]:side===2?[u,d]:[-d,u];if(!ok(x,z,S*1.22))continue;const y=height(x,z),h=.78*S;
   add('cube',t.stone[1],x,y+.43*h,z,step*.99,h,S*.44,rot);add('cube',t.stone[0],x,y+h,z,step*.99,S*.12,S*.54,rot);
   for(const k of [-1,0,1])add('cube',t.stone[0],x+Math.cos(rot)*k*step*.32,y+h+S*.18,z-Math.sin(rot)*k*step*.32,step*.20,S*.30,S*.40,rot);
   if(Math.round((u+extent)/step)%8===0){add('pillar',t.stone[0],x,y+.85*S,z,S*.64,1.7*S,S*.64,0);add('roof',t.accent,x,y+1.95*S,z,S*.52,.55*S,S*.52,Math.PI/4)}
  }
 }
 // Fine square sod/sandstone chips and ground cover, bounded independently
 // of battlefield size; every instance remains off the playable surface.
 const tinyTarget=id==='crossing'?1650:Math.min(1050,Math.round(640*scale));
 for(let k=0,done=0;k<tinyTarget*12&&done<tinyTarget;k++){
  const x=R(-extent,extent),z=R(-extent,extent);if(!ok(x,z,S*.12))continue;const y=height(x,z),w=R(.12,.42)*S,h=R(.035,.11)*S;
  if(Math.abs(height(x+w*.47,z)-y)>S*.22||Math.abs(height(x,z+w*.47)-y)>S*.22)continue;done++;
  if(r()<.65)add('cube',new T.Color(pick(t.rim)).multiplyScalar(R(.85,1.12)),x,y+h*.47,z,w,h,R(.15,.45)*S,R(-.07,.07),0,-1,false,false);
  else if(['arcane','abyss','desert','siege'].includes(t.style))add('rock',pick(t.stone),x,y+h*.5,z,w*.44,h,w*.50,R(0,6.28),0,-1,false,false);
  else {add('blade',pick(t.plants),x,y,z,w*.72,R(.11,.23)*S,w*.72,R(0,6.28),0,-1,false,false);
   if(id==='crossing'&&r()<.23)add('rock',r()<.7?0xe2ca70:0xc8d5b3,x,y+.12*S,z,.038*S,.036*S,.038*S,0,0,-1,false,false);}

 }
 return {group:B.group,batches:B.finish()};
}
function rim(T,{parent,id,C,S,layout,clear=()=>true,terrainClear=clear,accent,bandTiles,river=false}){
 const t=theme(id,accent),half=C*S/2,band=(bandTiles??Math.max(7,Math.ceil(C*.115)))*S,extent=half+band,
  sub=C<=41||id==='triad'||id==='citadel'||id==='divide'?2:1,step=S/sub,n=C*sub,margin=Math.round(band/step),low=-S*2.9,group=new T.Group();group.name=id+' · Square layered terrain';parent.add(group);
 const data=new Map(),key=(i,j)=>i+','+j,at=(i,j)=>data.get(key(i,j)),p=[],co=[],r=rng(8217+C*101+id.charCodeAt(1)),R=(a,b)=>mix(a,b,r());
 const arc=t.style==='arcane',pond=false,cross=id==='crossroads',highland=id==='triad',royal=id==='citadel',lab=id==='labyrinth',divide=id==='divide',hillCaves=cross||highland||royal||divide,caveScale=highland?1.5:royal?1.25:1,crossCaves=hillCaves?(layout?.caves||layout?.lanes||[]).map(l=>{const nx=Math.sin(l.rotation),nz=Math.cos(l.rotation),x=(l.entry%C+.5)*S-half,z=(Math.floor(l.entry/C)+.5)*S-half;return {nx,nz,offset:divide?(x*nz-z*nx)/S:0}}):[];
 // Original block-cut woodland hills for Crossroads. Every grass cap and
 // stone riser is axis-aligned; the tunnel is a genuine rectangular void.
 const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
 const waterAxis=cross&&crossCaves.length===2?{n:crossCaves[0],l:crossCaves[1]}:null;
 const waterLocal=(x,z)=>waterAxis?{u:(x*waterAxis.n.nx+z*waterAxis.n.nz-half)/S,v:(x*waterAxis.l.nx+z*waterAxis.l.nz-half)/S}:null;
 const springLine=u=>-5.7+.35*Math.sin((u-5)*1.05);
 const outletLine=v=>2.75+.78*Math.sin((v+1)*.25)+.35*Math.sin((v+1)*.65);
 function autumnWater(x,z){
  const q=waterLocal(x,z);if(!q||q.u<.65||q.u>=10.1||q.v<-10.1||q.v>10.1)return null;
  const {u,v}=q,upperWidth=1.22+.67*Math.exp(-Math.pow((u-8.15)/1.2,2));
  const upper=(u>=5&&u<9.3&&Math.abs(v-springLine(u))<upperWidth);
  if(upper)return {kind:'spring',level:3.15*S,bed:2.64*S,flowX:-waterAxis.n.nx,flowZ:-waterAxis.n.nz};
  const lake=((u-2.9)/2.22)**2+((v+4.6)/4.25)**2<1+.1*Math.sin(v*1.8+u*1.3);
  const plunge=u>=4.1&&u<5&&Math.abs(v-springLine(5))<1.72;
  const river=v>=-3.1&&v<=10.05&&u<5.1&&Math.abs(u-outletLine(v))<(.94+.35*Math.exp(-Math.pow((v+2.6)/1.4,2))+.16*Math.sin(v*.62));
  if(u<5&&(lake||plunge)||river)return {kind:river&&!lake&&!plunge?'river':'lake',level:-.30*S,bed:-.91*S,flowX:waterAxis.l.nx,flowZ:waterAxis.l.nz};
  return null;
 }
 function autumnWaterRelief(x,z,h){
  const q=waterLocal(x,z);if(!q)return h;const {u,v}=q;
  if(u>=5&&u<10&&Math.abs(v-springLine(u))<4.9){
   const a=Math.abs(v-springLine(u)),shelf=(a<2.65?3.75:a<3.45?3.25:a<4.15?2.25:1.25)*S;
   h=Math.max(h,shelf);
  }else if(u>.45&&u<5.1&&v>-9.6&&v<10.1){
   const nearLake=((u-2.9)/2.9)**2+((v+4.6)/4.85)**2<1.25;
   const nearRiver=v>-3.8&&Math.abs(u-outletLine(v))<1.95;
   if(nearLake||nearRiver)h=Math.min(h,.50*S);
  }
  return h;
 }
 // Triad's western cave is always active. Keep the waterfall and lake
 // northwest of it, draining north away from the central cave approach.
 // Water remains outside the battlefield and all three tunnel corridors.
 const westLocal=(x,z)=>({u:(-x-half)/S,v:z/S});
 const highRiver=v=>5.25+1.04*Math.sin(v*.18)+.51*Math.sin(v*.53);
 const highSpring=u=>-22.6+.67*Math.sin((u-8)*.65);
 function highlandWater(x,z){
  const {u,v}=westLocal(x,z);
  if(u<1.5||u>=16.1||Math.abs(v)>half/S+16.1)return null;
  const width=1.80+.71*Math.exp(-((u-14.2)**2)/3);
  if(u>=12.0&&u<15.65&&Math.abs(v-highSpring(u))<width)return {kind:'spring',level:8.30*S,bed:7.60*S,flowX:1,flowZ:0};
  if(u>=9.0&&u<12.0&&Math.abs(v-highSpring(u))<width+.40)return {kind:'spring',level:3.85*S,bed:3.13*S,flowX:1,flowZ:0};
  const lake=((u-6.0)/4.05)**2+((v+20.6)/7.30)**2<1+.10*Math.sin(u*1.3+v*.79);
  const plunge=u>=8.5&&u<9.0&&Math.abs(v-highSpring(u))<2.35;
  const creek=v<=-24.1&&v>=-half/S-16.05&&Math.abs(u-highRiver(v))<1.38+.23*Math.sin(v*.25);
  if(lake||plunge||creek)return {kind:creek&&!lake&&!plunge?'river':'lake',level:-.22*S,bed:-1.05*S,flowX:creek?0:1,flowZ:creek?-1:0};
  return null;
 }
 // Larger, fractured highland escarpments, not another ring of modest hills.
 // Offset plateaus form a distinct skyline. Terraces have fewer, taller
 // rock steps and broad turf caps rather than uniform staircases.
 function highlandRelief(x,z){
  let h=0;
  const plateau=(u,v,a,b,c,d,ht)=>{
   const q=Math.pow(Math.pow(Math.abs((u-a)/c),5)+Math.pow(Math.abs((v-b)/d),5),.2);
   return ht*clamp(1-.82*q*q);
  };
  for(let k=0;k<4;k++){
   const a=k*Math.PI/2,nx=Math.sin(a),nz=Math.cos(a),u=(x*nx+z*nz-half)/S,v=(x*nz-z*nx)/S;
   if(u<=0||u>=16.1||Math.abs(v)>half/S+12.0)continue;
   const sites=k===3?[[11.5,-26,5.2,11,8.3],[12.2,7,5.1,12,9.9],[11.8,30,5.2,9,10.8],[5.9,30,3.6,6,4.3]]:
    k===0?[[10.7,-25,6.25,10.7,10.2],[12.3,22,5.25,13.2,11.1],[6.2,18,3.1,8,4.0]]:
    k===1?[[10.9,-24,6.1,11.6,10.6],[11.9,20,5.2,12.3,9.8],[6.4,28,4.0,7,4.8]]:
    [[11.7,-21,5.9,14,10.5],[11.7,24,5.8,10.8,11.6],[6.5,-27,3.6,6,4.2]];
   for(const [a,b,c,d,height] of sites)h=Math.max(h,plateau(u,v,a,b,c,d,height)*smooth(0,2,u));
  }
  const {u,v}=westLocal(x,z),delta=Math.abs(v-highSpring(u));
  if(u>=12.0&&u<16.1&&delta<6.45)h=Math.max(h,delta<3.5?9.15:delta<4.6?7.8:5.4);
  else if(u>=9.0&&u<12.0&&delta<5.8)h=Math.max(h,delta<3.35?4.65:delta<4.4?4.1:2.65);
  else if(u>1.5&&u<10.2&&(((u-6.0)/4.7)**2+((v+20.6)/8.25)**2<1.23||v<-23.2&&Math.abs(u-highRiver(v))<2.4))h=Math.min(h,.60);
  return h*S;
 }
 // Citadel's corner spring is fully outside the construction grid; it
 // drains from a higher north-eastern stone shelf into a small woodland pond.
 const springNE=(x,z)=>({u:(-z-half)/S,v:x/S}),citadelSpring=u=>28.1+.42*Math.sin(u*.75);
 // Four disconnected ruins placed on their own weathered low terraces.
 // None are an entrance, fortress wall or additional castle.
 const royalSites=[
  {x:-20.5*S,z:-half-5.8*S,rot:0,type:'chapel',y:2.8},
  {x:half+5.6*S,z:-18.5*S,rot:Math.PI/2,type:'colonnade',y:2.0},
  {x:20.5*S,z:half+5.8*S,rot:Math.PI,type:'monument',y:2.8},
  {x:-half-5.8*S,z:16.8*S,rot:-Math.PI/2,type:'sanctuary',y:2.0}
 ];
 function landmarkLocal(site,x,z){const a=(x-site.x)/S,b=(z-site.z)/S,c=Math.cos(site.rot),sn=Math.sin(site.rot);return {u:a*c-b*sn,v:a*sn+b*c}}
 function nearRoyalSite(x,z,p=0){return royalSites.some(site=>{const {u,v}=landmarkLocal(site,x,z);return Math.abs(u)<4.45+p/S&&Math.abs(v)<3.0+p/S})}
 function citadelWater(x,z){
  // A second, narrower spring in the south-west; asymmetric, not a
  // mirror image of the large north-eastern woodland pool.
  {const sw=springNE(-x,-z),q=sw.u,w=sw.v,stem=29.5+.48*Math.sin(q*.82);
  if(q>1.25&&q<11.6&&w>25&&w<34.6){
   if(q>=7.4&&Math.abs(w-stem)<1.03)return {kind:'spring',level:3.30*S,bed:2.70*S,flowX:0,flowZ:-1};
   if(q>=5.65&&q<7.4&&Math.abs(w-stem)<1.08)return {kind:'spring',level:1.0*S,bed:.38*S,flowX:0,flowZ:-1};
   if(((q-3.5)/2.12)**2+((w-29.3)/3.1)**2<1+.08*Math.sin(q*1.7+w*.9)||q>=4.7&&q<5.65&&Math.abs(w-stem)<1.20)return {kind:'lake',level:-.20*S,bed:-.85*S,flowX:0,flowZ:-1};
  }

  }
  const {u,v}=springNE(x,z);if(u<1.3||u>=11.6||v<22||v>34.4)return null;
  const w=1.45+.26*Math.sin(u*.9);
  if(u>=8.0&&Math.abs(v-citadelSpring(u))<w)return {kind:'spring',level:4.25*S,bed:3.55*S,flowX:0,flowZ:1};
  if(u>=6.4&&u<8&&Math.abs(v-citadelSpring(u))<w+.15)return {kind:'spring',level:1.75*S,bed:1.16*S,flowX:0,flowZ:1};
  const lake=((u-3.85)/2.57)**2+((v-28.0)/4.10)**2<1+.08*Math.sin(v*1.7+u*1.3);
  const plunge=u>=5.6&&u<6.4&&Math.abs(v-citadelSpring(u))<1.69;
  if(lake||plunge)return {kind:'lake',level:-.18*S,bed:-.88*S,flowX:0,flowZ:1};
  return null;
 }
 function citadelNaturalRelief(x,z){
  let h=0;
  // Short stony knolls, with irregular gaps and different heights on
  // each compass side. Terrain is much lower than Triad's highlands.
  const mound=(u,v,a,b,w,l,H)=>{
   const du=(u-a)/w,dv=(v-b)/l,q=du*du+dv*dv;return H*clamp(1-q*.79);
  };
  const sites=[
   [[6.7,-29,5.0,6.8,4.25],[7.4,-15,4.4,8.5,3.50],[8.5,15.6,4.8,7.8,3.95],[6.1,29,4.1,6.8,4.55]],
   [[7.3,-29,4.8,9.7,4.65],[6.1,-16,4.3,7,2.35],[8.3,15.8,5.0,8.7,4.65],[7.5,31,4.8,7.6,3.3]],
   [[7.8,-30,5.5,6.9,3.95],[6.8,-17.4,4.4,8.0,3.65],[8.6,14.5,5.1,9.3,4.50],[7.5,30,4.3,8.2,3.85]],
   [[7.9,-28,5.2,9.2,4.4],[5.9,-14.7,4.1,7.2,3.2],[7.2,17,4.5,8.2,4.6],[7.5,29,4.9,7.5,3.5]]
  ];
  for(let k=0;k<4;k++){
   const a=k*Math.PI/2,nx=Math.sin(a),nz=Math.cos(a),u=(x*nx+z*nz-half)/S,v=(x*nz-z*nx)/S;
   if(u<=0||u>=band/S||Math.abs(v)>half/S+5)continue;
   for(const [A,B,W,L,H] of sites[k])h=Math.max(h,mound(u,v,A,B,W,L,H)*smooth(0,1.8,u));
   // Different cave roof silhouettes on each side, not duplicated
   // buildings. Overlapping rounded/faceted knolls crown a hollow base.
   const crest=[5.7,6.65,5.1,6.2][k],shift=[-2.0,2.2,-1.1,1.7][k];
   h=Math.max(h,mound(u,v,5.4+(k%2)*.6,-.7+(k%2)*1.5,4.35,6.1,4.8)*smooth(0,1.4,u),mound(u,v,7.7,shift,3.8,4.1,crest)*smooth(0,2,u),mound(u,v,8.5,-shift*.65,3.4,3.2,crest*.86)*smooth(0,2,u));
  }
  const {u,v}=springNE(x,z),a=Math.abs(v-citadelSpring(u));
  if(u>=8&&u<11.9&&a<4.0)h=Math.max(h,a<2.5?4.55:a<3.1?3.35:2.0);
  else if(u>=6.4&&u<8&&a<3.8)h=Math.max(h,a<2.35?2.15:a<3.1?1.75:1.15);
  else if(u>1&&u<6.4&&((u-3.85)/3.1)**2+((v-28.0)/4.85)**2<1.35)h=Math.min(h,.45);
  const sw=springNE(-x,-z),swA=Math.abs(sw.v-(29.5+.48*Math.sin(sw.u*.82)));
  if(sw.u>=7.4&&sw.u<11.9&&swA<3.35)h=Math.max(h,swA<1.8?3.7:swA<2.7?2.8:1.35);
  else if(sw.u>=5.65&&sw.u<7.4&&swA<2.8)h=Math.max(h,swA<1.6?1.35:.82);
  else if(sw.u>1&&sw.u<5.65&&((sw.u-3.5)/2.75)**2+((sw.v-29.3)/3.75)**2<1.35)h=Math.min(h,.38);
  // Each ruin sits on a low natural shelf with a feathered, uneven edge.
  for(const site of royalSites){const {u,v}=landmarkLocal(site,x,z),r=Math.max(Math.abs(u)/4.1,Math.abs(v)/2.65);if(r<1.42)h=mix(site.y,h,smooth(1,1.42,r));}
  return h*S;
 }
 function caveLocal(x,z){for(const {nx,nz,offset=0} of crossCaves){const d=(x*nx+z*nz-half)/S,l=(x*nz-z*nx)/S-offset,out=(d+.5)/caveScale-.5,lat=l/caveScale;if(d>=0&&d<band/S+.1&&Math.abs(lat)<8.5)return {out,lat,side:(Math.round(Math.atan2(nx,nz)/(Math.PI/2))+4)%4};}return null}
 // Larger double cascades and irregular woodland ponds with winding
 // outlets. All water is outside the buildable grid.
 function labLocal(x,z,k){return k?{u:(x-half)/S,v:-z/S,nx:1,nz:0,tx:0,tz:-1}:{u:(-z-half)/S,v:x/S,nx:0,nz:-1,tx:1,tz:0}}
 function labStream(v){return 3.6+.66*Math.sin(v*.27)+.38*Math.cos(v*.51)}
 function labWater(x,z){
  for(let k=0;k<2;k++){
   const {u,v,nx,nz,tx,tz}=labLocal(x,z,k),center=k?2.5:-3.8,end=Math.min(19,half/S-8.5),q=v-center,upper=center+.6*Math.sin(u*.77);
   if(u<1.0||u>=12.01||Math.abs(v)>half/S-5.0)continue;
   const width=k?1.8:2.30;
   if(u>=9.2&&Math.abs(v-upper)<width)return {kind:'spring',level:(k?4.45:5.20)*S,bed:(k?3.90:4.62)*S,flowX:-nx,flowZ:-nz};
   if(u>=6.7&&u<9.2&&Math.abs(v-upper)<width+.50)return {kind:'spring',level:(k?1.95:2.55)*S,bed:(k?1.40:2.0)*S,flowX:-nx,flowZ:-nz};
   const lake=((u-4.0)/2.75)**2+(q/(k?4.9:6.0))**2<1+.09*Math.sin(u*1.66+v*.91);
   const plunge=u>=5.4&&u<6.7&&Math.abs(v-upper)<width+.58;
   const creek=q>2.5&&q<end&&Math.abs(u-labStream(q))<1.15+.19*Math.sin(q*.58);
   const endPool=q>=end-3.1&&((u-labStream(end-1.3))/1.9)**2+((q-end+1.4)/2.4)**2<1;
   if(lake||plunge||creek||endPool)return {kind:creek&&!lake?'river':'lake',level:-.27*S,bed:-.94*S,flowX:creek?tx:-nx,flowZ:creek?tz:-nz};
  }return null;
 }
 function labRelief(x,z,h){
  const d=Math.max(Math.abs(x),Math.abs(z))/S-half/S;
  const u=x/S,v=z/S,noise=.52+.24*Math.sin(u*.23+v*.18)+.20*Math.cos(v*.31-u*.20);
  h=Math.max(h,S*(.42+noise*2.0)*smooth(0,2,d)*(1-.22*smooth(9,12,d)));
  for(let k=0;k<2;k++){
   const {u,v}=labLocal(x,z,k),center=k?2.5:-3.8,a=Math.abs(v-center-.6*Math.sin(u*.77)),q=v-center;
   if(u>=9.2&&a<5.3)h=Math.max(h,(k?5.10:5.85)*S*clamp((5.3-a)/2.2));
   else if(u>=6.7&&a<5.1)h=Math.max(h,(k?2.60:3.20)*S*clamp((5.1-a)/1.9));
   else if(u>1&&u<6.7&&(a<6.7||q>2.5&&q<Math.min(20,half/S-8)&&Math.abs(u-labStream(q))<2.0))h=Math.min(h,.38*S);
  }
  for(const sx of [-1,1])for(const sz of [-1,1]){
   const a=(sx*x-half)/S,b=(sz*z-half)/S;
   const q=((a-7.8)/5.6)**2+((b-8.0)/5.2)**2,shoulder=((a-4.9)/4.5)**2+((b-8.6)/3.2)**2;
   h=Math.max(h,(4.45+.38*sx-.32*sz)*S*clamp(1-q*.85),3.4*S*clamp(1-shoulder));
  }
  return Math.round(h/(.45*S))*.45*S;
 }
  function hillRelief(x,z){
  if(!hillCaves||royal)return 0;let height=0;
  for(const {nx,nz,offset=0} of crossCaves){
   const out=(x*nx+z*nz-half)/S,lat=(x*nz-z*nx)/S-offset;
   if(out<=0||out>=band/S||Math.abs(lat)>half/S+2.8)continue;
   const fade=smooth(0,.85,out)*(1-smooth(9.4,band/S,out));
   // Superelliptic rectangular terraces, with offsets and side knolls to
   // keep the silhouette natural without any smooth/rounded dome.
   const blockHill=(u,v,a,b,h)=>{const du=Math.abs((lat-u)/a),dv=Math.abs((out-v)/b),q=Math.pow(Math.pow(du,5)+Math.pow(dv,5),.2);return h*clamp(1-q*q*.80)};
   const crown=blockHill(-.55,5.45,6.9,4.8,4.05);
   // Smaller overlapping square knolls prevent a single flat roof;
   // they stay low enough to preserve Crossroads' rolling-hill profile.
   const crest=Math.max(blockHill(-2.15,6.65,3.0,2.7,4.80),blockHill(2.40,5.95,2.7,2.45,4.35),blockHill(-1.7,3.85,2.1,1.6,4.50));
   const shoulder=blockHill(5.4,5.8,4.5,3.65,2.35);
   const knolls=Math.max(blockHill(-12.2,5.9,4.7,3.25,1.75),blockHill(14.5,5.9,4.25,3.15,1.65));
   let h=Math.max(crown,crest,shoulder,knolls)*fade;
   if(highland){h=Math.max(h*1.60,blockHill(.85,9.4,6.6,5.8,10.2),blockHill(-6.2,7.3,5.0,4.5,7.35),blockHill(5.3,9.1,4.3,5.1,8.3));}
   // A square cliff-face at the entrance, with a grass-roofed rectangular
   // tunnel 3 cells wide and 2.5 cells high below the solid hillside.
   if(out<(highland?2.5:1.5)&&Math.abs(lat)<(highland?5.25:3.5))h=0;
   if(out>=(highland?2.5:1.5)&&out<(highland?10.0:6.5)&&Math.abs(lat)<(highland?4.5:3.0))h=Math.max(h,highland?5.50:3.50);
   height=Math.max(height,S*h);
  }return height;
 }
 // Three actual excavated caverns in one shared northern escarpment.
 // Half-tile terrain columns form the solid roof, floor and rear walls.
 function crossingCave(x,z){
  const out=(-z-half)/S,u=x/S;
  if(out<0||out>=9)return null;
  const centers=[-9,0,9],i=centers.reduce((a,b,k)=>Math.abs(b-u)<Math.abs(centers[a]-u)?k:a,0),lat=u-centers[i];
  if(Math.abs(lat)>4.2)return null;
  return {out,lat,i,apron:out<1.5&&Math.abs(lat)<1.01,tunnel:out>=1.5&&out<5.5&&Math.abs(lat)<1.01};
 }
 function crossingRelief(x,z,h){
  const u=x/S,v=z/S,edge=half/S,d=Math.max(Math.abs(u),Math.abs(v))-edge;
  // Overlapping squared knolls: north ridge, two river valley banks and
  // irregular corner hills. No relief is ever added inside the playable grid.
  const hill=(a,b,w,l,amp)=>{const dx=Math.abs((u-a)/w),dz=Math.abs((v-b)/l),q=Math.pow(dx,3.5)+Math.pow(dz,3.5);return amp*clamp(1-q*.79);};
  let raw=h/S;
  for(const [a,b,w,l,amp] of [
    [-17.9,-19.8,4.5,4.8,3.25],[18.9,-18.5,5.0,5.0,3.65],
    [-20.5,-7.2,4.5,5.2,3.0],[19.8,8.0,4.8,5.5,3.4],
    [-20.1,9.1,4.4,5.2,2.7],[17.9,-7.3,4.1,4.4,2.15],
    [-19.4,19.8,5.1,5.1,3.95],[-8.9,23.0,4.1,4.1,2.65],[10.6,22.0,5.2,4.3,3.15],[19.5,19.5,4.8,5.0,3.75]
  ])raw=Math.max(raw,hill(a,b,w,l,amp)*smooth(.2,2.3,d));
  // Taper at the river mouth and around the side cliffs for a natural valley.
  raw*=.34+.66*smooth(1.6,5.7,Math.abs(v));
  // Long continuous asymmetric ridge. Three mouths are cut INTO its
  // shallow front face; there is no detached rock shell or squared notch.
  const out=-v-edge,q=crossingCave(x,z);
  if(out>0&&Math.abs(u)<18.5){
   const crest=2.78+.39*Math.sin(u*.39+.6)+.36*Math.cos(u*.72-1.7)+.24*Math.sin(u*1.21+out*.68);
   const wave=.34*Math.sin(u*.65)+.19*Math.cos(u*1.31);
   const rise=smooth(.12,2.8+wave,out);
   const crown=crest*rise*(1-.16*smooth(6.5,9,out));
   raw=Math.max(raw,crown*(1-.60*smooth(15.5,19,Math.abs(u))));
   // Shallow grassy fingers rising between the entrances.
   raw=Math.max(raw,hill(-5.0,-21.0,3.8,4.8,3.25)*smooth(.1,2.4,out),hill(5.3,-22.0,4.1,4.0,3.78)*smooth(.2,2.7,out));
  }
  if(q){
   const a=Math.abs(q.lat),blend=1-smooth(1.1,3.2,a);
   if(q.out<1.5)raw=mix(raw,.10*smooth(.35,1.5,q.out),blend);
   else if(q.out<6.0){
    // The actual roof needs >4.2 units of clearance. Its crown rolls
    // continuously into the hillside, not into a tall squared cliff.
    const vault=[2.40,2.72,2.28][q.i]+.32*smooth(1.5,4.6,q.out)+.12*Math.sin(q.out*.9+q.i);
    raw=Math.max(raw,vault*blend+raw*(1-blend));
    if(q.tunnel)raw=Math.max(raw,2.22);
   }
  }
  // Contain the high spring and intermediate pool with grass terraces.
  const e=u-edge,up=-v,a=Math.abs(e-crossingSpringLine(up));
  if(e>0&&e<9&&up>=1.5&&up<12.9&&a<3.15){
   let bank=up>8?3.72:up>5.8?2.03:up>3.25?.48:.22;
   if(up>11.1)bank=3.72+(.63*smooth(11.1,12.1,up));
   raw=mix(raw,bank+.42*smooth(1.6,2.25,a),1-smooth(2.15,3.15,a));
  }
  const levels=[0,.22,.48,.80,1.16,1.58,2.03,2.55,3.12,3.72,4.35,4.9];
  return levels.reduce((a,b)=>Math.abs(b-raw)<Math.abs(a-raw)?b:a,0)*S;
 }
 function allowed(x,z){if(!arc)return true;return (Math.abs(x)>half&&Math.abs(z)<(11*S+band*.43))||(Math.abs(z)>half&&Math.abs(x)<(11*S+band*.43))}
 function pondAt(x,z){return pond&&x>half+band*.45&&Math.abs(z+half+band*.46)<S*1.25}
 function waterAt(x,z){return river&&Math.abs(z)<1.5*S}
 for(let j=-margin;j<n+margin;j++)for(let i=-margin;i<n+margin;i++){
  if(i>=0&&i<n&&j>=0&&j<n)continue;
  const x=(i+.5)*step-half,z=(j+.5)*step-half,d=Math.max(Math.abs(x),Math.abs(z))-half;
  if(!allowed(x,z))continue;
  const u=x/S,v=z/S,bandT=clamp(d/band),noise=.52+.22*Math.sin(u*.22+v*.28)+.17*Math.cos(v*.34-u*.19)+.11*Math.sin(u*.63+v*.59);
  let amp=t.style==='highland'?3.8:t.style==='desert'?3.1:t.style==='royal'?.64:t.style==='siege'?1.45:2.30;
  if(arc)amp=2.0;
  let h=Math.round((Math.max(0,noise)*amp*S*Math.sin(Math.PI*bandT*.83)*clamp((d-step*.35)/(2*S)))/(S*.28))*S*.28;
  if(divide){
   const foothill=S*(.38+1.15*noise)*Math.sin(Math.PI*bandT)*clamp(d/(2*S));
   h=Math.round(Math.max(foothill,hillRelief(x,z))/(S*.38))*S*.38;
  }
  if(cross){
   const foothill=S*(.28+.91*noise)*Math.sin(Math.PI*bandT)*clamp((d-step*.35)/(1.8*S));
   h=Math.round(autumnWaterRelief(x,z,Math.max(foothill,hillRelief(x,z)))/(S*.50))*S*.50;
  }
  if(highland){
   const meadow=S*(.5+1.65*noise)*Math.sin(Math.PI*bandT)*clamp(d/(2.4*S));
   const raw=Math.max(meadow,highlandRelief(x,z),hillRelief(x,z))/S;
   // Preserve half-tile ledges close to the portals and water; the high
   // terrain elsewhere takes pronounced 1–2 cell rock steps.
   const levels=[0,.5,1,1.6,2.6,3.7,5.25,6.8,8.7,10.5,12];
   h=levels.reduce((a,b)=>Math.abs(b-raw)<Math.abs(a-raw)?b:a,0)*S;
  }
  if(royal){
   const rolling=S*(.35+.90*noise)*smooth(0,2,d/S)*(.65+.35*Math.sin(Math.PI*bandT));
   let raw=Math.max(rolling,citadelNaturalRelief(x,z))/S;
   // Preserve the square voxel terraces everywhere, but the caves need
   // a tapered, irregular three-dimensional hillside, not a rectangular
   // slab with a hole. The narrow protected tunnel is independent of
   // the visible surface, so the roof can rise and fall naturally.
   const q=caveLocal(x,z),levels=[0,.38,.82,1.35,2.0,2.8,3.35,3.80,4.15,4.50,4.85,5.20,5.60,6.0,6.45,6.90,7.25];
   if(q){
    const {out,lat,side}=q,a=Math.abs(lat),shift=[-.24,.31,-.13,.24][side];
    const along=smooth(.35,1.55,out),rise=smooth(1.50,5.65,out);
    // A pair of uneven crest shoulders, with a lower saddle on one
    // side and a broadening base further down the valley.
    const crown=4.56+rise*(.68+.23*Math.sin(side*1.7))+.32*Math.sin(out*1.45+lat*.65+side*.85);
    const width=2.14+.45*rise,offset=lat-shift-.40*Math.sin(out*.69+side);
    const slope=crown*Math.exp(-.53*(offset/width)**2)*along*(1-.20*smooth(6.2,9.0,out));
    const shoulder=2.75*Math.exp(-1*((lat-(side%2?2.85:-2.85))/2.0)**2-((out-3.55)/2.65)**2);
    // Merge the hill skirts with adjoining relief without erasing the
    // taper of the mouth, then enforce a thin cavern roof only over the
    // actual hollow. Flanks are not forced to the cavern's height.
    const blend=smooth(4.1,6.9,a);
    raw=Math.max(raw*blend,Math.max(slope,shoulder),raw*smooth(3.95,7.4,out));
    if(out>=1.5&&out<6.5&&a<1.5){
     const vault=4.16+.59*rise+.22*Math.sin(out*1.0+side)+.15*Math.cos(lat*1.7);
     raw=Math.max(raw,4.17,vault);
    }
    if(out<1.5&&a<1.88)raw=0;
   }
   h=levels.reduce((a,b)=>Math.abs(b-raw)<Math.abs(a-raw)?b:a,0)*S;
   if(q&&q.out>=1.5&&q.out<6.5&&Math.abs(q.lat)<1.5)h=Math.max(h,4.15*S);
  }
  if(lab)h=labRelief(x,z,h);
  if(id==='crossing')h=crossingRelief(x,z,h);
  if(!terrainClear(x,z,S*(hillCaves?.15:.35)))h=0;
  const cave=hillCaves?caveLocal(x,z):null,carved=id==='crossing'?crossingCave(x,z):null;
  const tunnel=!!(carved?.tunnel||cave&&cave.out>=1.5&&cave.out<6.5&&Math.abs(cave.lat)<1.5&&h>=(highland?4.5:royal?4.1:3)*S);
  const apron=!!(carved?.apron||cave&&cave.out<1.5&&Math.abs(cave.lat)<1.5);
  const portal=!!(carved&&carved.out>=.5&&carved.out<4.75&&Math.abs(carved.lat)<3.5||cave&&cave.out>=1.5&&cave.out<3.0&&Math.abs(cave.lat)<3.4);
  if(carved?.apron)h=0;
  if(carved?.tunnel)h=Math.max(h,2.22*S);
  const flow=cross?autumnWater(x,z):highland?highlandWater(x,z):royal?citadelWater(x,z):lab?labWater(x,z):id==='crossing'?crossingSpring(x,z,S,half):null,water=!!flow||waterAt(x,z)||pondAt(x,z);if(water)h=flow?flow.bed:-S*.68;
  data.set(key(i,j),{i,j,x,z,h,water,tunnel,apron,portal,flow,carved});
 }
 function tri(a,b,c,color){p.push(...a,...b,...c);for(let k=0;k<3;k++)co.push(color.r,color.g,color.b)}
 function quad(a,b,c,d,color){tri(a,b,c,color);tri(a,c,d,color)}
 const color=(c,f=1)=>new T.Color(c).multiplyScalar(f);
 function wall(c,x0,z0,x1,z1,bottom){
  const top=c.h,drop=top-bottom;if(drop<=.002)return;
  const hillStep=(hillCaves||lab||id==='crossing')&&bottom>=-.95*S;
  if(hillStep){
   // Grass-and-earth risers plus individually coloured square stone courses.
   const rockFace=id==='crossing'&&c.portal,cap=Math.max(bottom,top-S*(rockFace?.11:.15)),earth=Math.max(bottom,top-S*(rockFace?.23:.50));
   if(top>cap)quad([x0,top,z0],[x1,top,z1],[x1,cap,z1],[x0,cap,z0],color(highland?0x72954d:royal?0x78a44a:0x71963f,R(.93,1.07)));
   if(cap>earth)quad([x0,cap,z0],[x1,cap,z1],[x1,earth,z1],[x0,earth,z0],color(rockFace?0x777c66:c.portal?0x8b795d:0x8d7950,R(.90,1.08)));
   for(let y=earth;y>bottom+.001;y-=S*(highland?.92:royal?.77:.5)){const b=Math.max(bottom,y-S*(highland?.92:royal?.77:.5)),col=c.portal?(rockFace?[0x78857b,0x748179,0x829087]:[0x8c9591,0x78817d,0x969b90])[Math.floor(R(0,3))]:bottom<-.1*S?[0x899b98,0x738988,0x85928e][Math.floor(R(0,3))]:highland||royal?[0x697d77,0x87958d,0x788980][Math.floor(R(0,3))]:[0x6e7859,0x817b60,0x89836b][Math.floor(R(0,3))];quad([x0,y,z0],[x1,y,z1],[x1,b,z1],[x0,b,z0],color(col,R(rockFace?.97:.92,rockFace?1.03:1.08)))}
   return;
  }
  const layers=[[top,t.rim[0]],[Math.max(bottom,top-.16*S),t.soil],[Math.max(bottom,top-.45*S),t.stone[0]],[Math.max(bottom,top-1.2*S),t.stone[1]],[bottom,t.stone[1]]];
  for(let k=0;k<layers.length-1;k++){const a=layers[k],b=layers[k+1];if(a[0]-b[0]<.001)continue;quad([x0,a[0],z0],[x1,a[0],z1],[x1,b[0],z1],[x0,b[0],z0],color(c.water?t.stone[1]:a[1],R(.92,1.08)))}
 }
 const poolP=[],poolC=[],fallP=[],fallC=[],falls=[],ripples=[],shore=[],ceiling=id==='crossing'?1.58*S:(2.5*caveScale)*S;
 function waterQuad(pos,colors,a,b,c,d,col){pos.push(...a,...b,...c,...a,...c,...d);for(let k=0;k<6;k++)colors.push(col.r,col.g,col.b)}
 function waterfall(c,q,x0,z0,x1,z1,di,dj){
  const hi=c.flow.level,lo=q?.flow?.level??low+.05*S;if(hi-lo<.2*S)return;
  const ox=di*S*.035,oz=dj*S*.035,col=color(id==='crossing'?0x5bcfe5:0x35b8df,R(.92,1.08));
  waterQuad(fallP,fallC,[x0+ox,hi,z0+oz],[x1+ox,hi,z1+oz],[x1+ox,lo,z1+oz],[x0+ox,lo,z0+oz],col);
  falls.push({x0:x0+ox,z0:z0+oz,x1:x1+ox,z1:z1+oz,hi,lo,di,dj});
 }
 function tunnelWall(x0,z0,x1,z1,top=ceiling,back=false){
  for(let y=0;y<top-.001;y+=S*.50){const u=Math.min(top,y+S*.50),c=back?0x26312c:[0x5d6560,0x69736b,0x778076,0x535d56][Math.floor(R(0,4))];quad([x0,u,z0],[x1,u,z1],[x1,y,z1],[x0,y,z0],color(c,R(.85,1.05)))}
 }

 for(const c of data.values()){
  const {i,j,x,z,h}=c,l=x-step/2,u=x+step/2,b=z-step/2,e=z+step/2,c0=new T.Color(t.rim[0]).lerp(new T.Color(t.rim[1]),clamp(.50+.22*Math.sin(x/S*.34+z/S*.23)+.17*Math.cos(z/S*.43-x/S*.22))).multiplyScalar(R(.94,1.04));
  if(id==='crossing'){const moss=clamp(.24+.22*Math.sin(x/S*.45+z/S*.67)+.18*Math.cos(z/S*.51-x/S*.40)+h/S*.042);c0.lerp(new T.Color(0x668f45),moss);if(c.apron)c0.lerp(new T.Color(0x9e9b75),.28+.12*Math.sin(x*.78+z*.67));}
  if(cross){const lush=clamp(.26+.15*Math.sin(x/S*.64+z/S*.83)+.13*Math.cos(z/S*.52-x/S*.43)+h/S*.035);c0.lerp(new T.Color(0x91aa52),lush);}
  quad([l,h,b],[l,h,e],[u,h,e],[u,h,b],c.water?color(t.stone[1]):c0);
  if(c.flow){
   const y=c.flow.level,waterEdge=[[-1,0],[1,0],[0,-1],[0,1]].some(([di,dj])=>!at(i+di,j+dj)?.flow);
   const col=color(waterEdge?0x47c2c7:c.flow.kind==='river'?0x209bbd:0x228caf,R(.93,1.05));
   waterQuad(poolP,poolC,[l,y,b],[l,y,e],[u,y,e],[u,y,b],col);
   if(r()<.23)ripples.push({x,z,y:y+.018*S,flowX:c.flow.flowX,flowZ:c.flow.flowZ,phase:R(0,6.28),w:R(.055,.14)*S,len:R(.26,.52)*S});
  }else if(c.tunnel){
   // Separate floor and underside leave a true hollow cavity. Only the
   // upper interval is occupied by the roof blocks.
   const dim=R(.76,1.0);
   quad([l,.025*S,b],[l,.025*S,e],[u,.025*S,e],[u,.025*S,b],color(0x454c43,dim));
   quad([l,ceiling,b],[u,ceiling,b],[u,ceiling,e],[l,ceiling,e],color(0x3d4942,dim));
  }else if(c.apron&&id!=='crossing'){
   quad([l,.025*S,b],[l,.025*S,e],[u,.025*S,e],[u,.025*S,b],color(0x9d926e,R(.91,1.06)));
  }
  if(c.water&&pond&&!river){const wy=-S*.10,cw=new T.Color(0x48aec5).multiplyScalar(R(.91,1.08));poolP.push(l,wy,b,l,wy,e,u,wy,e,l,wy,b,u,wy,e,u,wy,b);for(let k=0;k<6;k++)poolC.push(cw.r,cw.g,cw.b);if(!at(i+1,j)&&x>half){poolP.push(u,wy,b,u,low,e,u,wy,e,u,wy,b,u,low,b,u,low,e);for(let k=0;k<6;k++)poolC.push(cw.r,cw.g,cw.b)}}
  for(const [di,dj,x0,z0,x1,z1] of [[-1,0,l,e,l,b],[1,0,u,b,u,e],[0,-1,l,b,u,b],[0,1,u,e,l,e]]){
   const q=at(i+di,j+dj),inside=i+di>=0&&i+di<n&&j+dj>=0&&j+dj<n;
   const bottom=q?q.h:inside?0:low,faceBottom=c.tunnel?Math.max(ceiling,bottom):bottom;
   if(faceBottom<h)wall(c,x0,z0,x1,z1,faceBottom);
   // An ordinary hillside column beside a tunnel exposes an interior stone
   // wall below the hollow roof, including the dark rear face of the tunnel.
   if(!c.tunnel&&q?.tunnel&&h>.02*S){const back=id==='crossing'?!!c.carved&&c.carved.out>=5.5:!c.portal&&!!caveLocal(x,z)&&caveLocal(x,z).out>=6.5;tunnelWall(x0,z0,x1,z1,Math.min(h,ceiling),back)}
   if(c.flow&&q?.flow&&c.flow.level>q.flow.level+.2*S)waterfall(c,q,x0,z0,x1,z1,di,dj);
   if(c.flow&&!q&&!inside&&c.flow.kind==='river')waterfall(c,null,x0,z0,x1,z1,di,dj);
   if(c.flow&&!q?.flow&&q&&c.flow.kind!=='spring'&&q.h<1.1*S&&r()<.18)shore.push({x:(x0+x1)/2+di*.18*S,z:(z0+z1)/2+dj*.18*S,y:q.h});
  }
 }
 function surface(pos,colors,name,water=false){if(!pos.length)return;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:water?.36:.94,flatShading:true,side:T.DoubleSide,...(water?{metalness:.08,emissive:0x1c6572,emissiveIntensity:.12}:{})}));m.name=name;m.castShadow=!water;m.receiveShadow=true;group.add(m)}
 surface(p,co,id+' · Layered block relief');surface(poolP,poolC,cross?'Crossroads spring, lake and meandering creek':royal?'Citadel royal highland springs and pools':id==='crossing'?'Crossing · Hillside spring and plunge pool':'Highland spring, lake and winding creek',true);
 surface(fallP,fallC,cross?'Crossroads cascading waterfall curtains':royal?'Citadel cascading waterfall curtains':id==='crossing'?'Crossing · Cascading falls':'Highland cascading waterfall curtains',true);
 const cell=(x,z)=>at(Math.floor((x+half)/step),Math.floor((z+half)/step)),height=(x,z)=>cell(x,z)?.h??0,land=(x,z)=>!!cell(x,z)&&!cell(x,z).water;
 if(hillCaves){
  // Roof and shoulders have their own terrain-aware decoration, because
  // general perimeter props avoid the cave approach. Keep it all off-grid.
  const B=makeBatches(T,group,(cross?'Crossroads':royal?'Citadel':'Triad')+' · Mossy cave hill vegetation'),rr=rng(68913+C),Q=(a,b)=>mix(a,b,rr()),choose=a=>a[Math.floor(rr()*a.length)],trees=[];
  const safe=(x,z,p)=>land(x,z)&&[[p,0],[-p,0],[0,p],[0,-p]].every(([a,b])=>land(x+a,z+b)&&Math.abs(height(x+a,z+b)-height(x,z))<.76*S);
  for(const c of data.values()){
   const q=caveLocal(c.x,c.z);if(!q||c.water||c.h<.49*S||q.out<2.0||q.out>9.0||Math.abs(q.lat)>6.7)continue;
   const chance=.38+.19*Math.sin(q.lat*1.2+q.out*.83);
   if(rr()>chance)continue;
   const x=c.x+Q(-.15,.15)*S,z=c.z+Q(-.15,.15)*S,y=c.h;
   if(rr()<.25){const w=Q(.12,.28)*S;B.add('rock',choose([0x8b9380,0x7c846e,0xa2a391]),x,y+w*.28,z,w,w*.62,w*.84,Q(0,6.28));B.add('cube',0x778c48,x-.04*S,y+w*.57,z,.12*S,.035*S,.11*S,.13)}
   else{const h=Q(.16,.36)*S;B.add('blade',choose([0x65803d,0x59783b,0x8b9f4d,0x96a84f]),x,y,z,.22*S,h,.22*S,Q(0,6.28),0,-1,false,false);
    if(rr()<.27)B.add('rock',choose([0xc68035,0xe0b55a,0x9b4931]),x+.06*S,y+h*.58,z,.065*S,.05*S,.065*S,1,0,-1,false,false)}
   if(rr()<.29){const w=Q(.16,.33)*S;B.add('cube',choose([0x778a45,0x92a453,0x79934a]),x,y+.025*S,z,w,.05*S,w*.8,0)}
  }
  if(royal){
   // Exposed rock ribs with sod growing between them. Place these
   // deterministically only on the real stepped cliff above the arch
   // or at its shoulders: no arbitrary box or flat platform.
   for(const {nx,nz,offset=0} of crossCaves){
    const side=(Math.round(Math.atan2(nx,nz)/(Math.PI/2))+4)%4;
    const positions=[[-2.45,2.00,.76],[-1.58,2.50,.67],[.10,2.62,.61],[1.37,2.24,.77],[2.36,2.72,.86],[-2.93,3.38,.91],[2.91,3.80,.64],[-.85,4.58,.69],[.92,5.34,.57]];
    for(let k=0;k<positions.length;k++){
     const [l,d,w0]=positions[k],lat=l+.16*Math.sin(side*2.3+k*1.3),out=d+.14*Math.sin(side+k*.71),x=nx*(half+((out+.5)*caveScale-.5)*S)+nz*(lat*caveScale+offset)*S,z=nz*(half+((out+.5)*caveScale-.5)*S)-nx*(lat*caveScale+offset)*S,y=height(x,z);
     if(!land(x,z)||y<1.2*S)continue;
     const w=w0*S,h=w*Q(.65,.97),yaw=Q(-.7,.7),col=choose([0x85948b,0x9fa69a,0x9ea18d,0x7d8b80,0xaeb4a4]);
     B.add('rock',col,x,y+h*.28,z,w,h,w*.78,yaw,Q(-.18,.18));
     B.add('rock',choose([0x658745,0x7d9a52,0x597a42]),x-nz*.12*S,y+h*.73,z+nx*.12*S,w*.70,h*.20,w*.55,yaw);
     // A little grass around the exposed shelves rather than a uniform roof.
     if(safe(x,z,.20*S))for(let j=0;j<3;j++)B.add('blade',choose([0x5a7938,0x81974e,0x93ab57]),x+Q(-.23,.23)*S,y,z+Q(-.23,.23)*S,.20*S,Q(.20,.38)*S,.19*S,Q(0,6.28),0,-1,false,false);
    }
   }
  }
  for(const {nx,nz,offset=0} of crossCaves)for(const [lat,out,s] of [[-1.65,3.9,.56],[1.85,4.10,.42],[-3.0,4.7,.40],[.55,5.40,.32]]){
   const x=nx*(half+(out*caveScale)*S)+nz*(lat*caveScale+offset)*S,z=nz*(half+(out*caveScale)*S)-nx*(lat*caveScale+offset)*S,y=height(x,z);
   if(y<2*S||!safe(x,z,.22*S))continue;
   for(let k=0;k<3;k++){const q=S*s*Q(.43,.76);B.add('rock',choose([0x6a8442,0x84964b,0x577741]),x+(k-1)*s*.28*S,y+q*.47,z+Q(-.11,.11)*S,q,q*.74,q*.95,Q(0,6.28))}
   for(let k=0;k<4;k++)B.add('blade',choose([0x789044,0x526e36]),x+Q(-.21,.21)*S,y,z+Q(-.21,.21)*S,.20*S,Q(.19,.35)*S,.20*S,Q(0,6.28),0,-1,false,false);
  }
  for(const {nx,nz,offset=0} of crossCaves)for(const [lat,out,scale] of [[-3.1,5.80,1.98],[2.7,6.6,1.72],[-.7,7.9,1.55],[5.0,4.2,1.7],...(royal?[[-1.25,4.55,1.48],[1.35,5.25,1.32]]:[])]){
   const x=nx*(half+(out*caveScale)*S)+nz*(lat*caveScale+offset)*S,z=nz*(half+(out*caveScale)*S)-nx*(lat*caveScale+offset)*S,y=height(x,z);
   if(y<.50*S||!safe(x,z,.38*S)||trees.some(t=>Math.hypot(t[0]-x,t[1]-z)<1.6*S))continue;
   trees.push([x,z]);const f=S*scale*(highland?1.38:1)/4.85,ry=Q(0,6.28),pal=highland||royal||divide?choose([[0x244f35,0x346b40,0x69964a],[0x2c6240,0x4b8146,0x87ac59],[0x345c4c,0x51816a,0x78a386]]):choose([[0x8d4826,0xbb702d,0xe4a349],[0x8f6721,0xc18a2d,0xe5b34e],[0x365b30,0x567b3b,0x809a45]]);
   B.add('trunk',0x6a4c32,x,y+.51*f,z,.29*f,1.02*f,.29*f,ry);
   for(let k=0;k<3;k++)B.add('bough',pal[k],x,y+[1.67,2.79,3.82][k]*f,z,[1.71,1.35,.91][k]*f,[2.12,1.98,1.90][k]*f,[1.71,1.35,.91][k]*f,ry+k*.36);
  }
  B.finish();
 }
 if(id==='crossing'){
  // Mossy stone ribs and saplings connect the three actual rock arches
  // to the wooded hill behind them, on terrain safely above the cave shell.
  const B=makeBatches(T,group,'Crossing · Woodland cave shoulders'),rr=rng(595413),Q=(a,b)=>mix(a,b,rr()),pick=a=>a[Math.floor(rr()*a.length)],planted=[];
  for(const c of data.values()){
   const out=(-c.z-half)/S,near=Math.min(...[-9,0,9].map(a=>Math.abs(c.x/S-a)));
   if(c.water||out<1.65||out>7.1||near>3.05||c.h<1.55*S||rr()>.37)continue;
   const x=c.x,z=c.z,y=c.h,w=Q(.15,.37)*S;
   if(rr()<.48){B.add('rock',pick([0x8b9b8b,0x9aa394,0x677f7c]),x,y+w*.28,z,w,w*.65,w*.78,Q(0,6.28));
   B.add('rock',0x76934d,x-.06*S,y+w*.63,z,w*.60,w*.14,w*.57,Q(0,6.28));}
   else if(rr()<.45){for(let k=0;k<3;k++)B.add('rock',pick([0x4e773b,0x698f49,0x80a75a]),x+Q(-.14,.14)*S,y+w*.25,z+Q(-.14,.14)*S,w*.72,w*.67,w*.76,Q(0,6.28));}
   for(let k=0;k<3;k++)B.add('blade',pick([0x7b9e51,0x538344,0x91b15a]),x+Q(-.15,.15)*S,y,z+Q(-.15,.15)*S,.15*S,Q(.16,.34)*S,.15*S,Q(0,6.28),0,-1,false,false);
   if((out>3.2||near>2.1)&&rr()<.30&&planted.every(p=>Math.hypot(p[0]-x,p[1]-z)>1.8*S)&&[[.18,0],[-.18,0],[0,.18],[0,-.18]].every(([a,b])=>Math.abs(height(x+a*S,z+b*S)-y)<.72*S)){
    planted.push([x,z]);const f=Q(.68,.96),pal=pick([[0x29553b,0x3f7850,0x80a65e],[0x345c4c,0x51816a,0x78a386]]),ry=Q(0,6.28);
    B.add('trunk',0x6a4c32,x,y+.51*f,z,.29*f,1.02*f,.29*f,ry);
    for(let k=0;k<3;k++)B.add('bough',pal[k],x,y+[1.67,2.79,3.82][k]*f,z,[1.71,1.35,.91][k]*f,[2.12,1.98,1.90][k]*f,[1.71,1.35,.91][k]*f,ry+k*.36);
   }
  }
  // Shallow fractured bedrock fins protrude from genuine terrace walls.
  // They break up the squared risers without hiding the openings.
  const fins=[];
  for(const c of data.values()){
   const q=c.carved,n=at(c.i,c.j+1);if(!q||!n||c.water||c.tunnel||n.tunnel||q.out<1.35||q.out>4.5||Math.abs(q.lat)<1.32||Math.abs(q.lat)>3.95||c.h-n.h<.48*S||rr()>.53)continue;
   const x=c.x,z=c.z+step*.52,drop=c.h-n.h;
   if(fins.some(v=>Math.hypot(v[0]-x,v[1]-z)<.65*S))continue;fins.push([x,z]);
   const w=Q(.35,.63)*S,hh=Math.min(drop*.94,Q(.51,.96)*S);
   B.add('rock',pick([0x7a8780,0x8a958a,0x9ba397,0x6b7971]),x,n.h+hh*.48,z,w,hh,Q(.32,.50)*S,Q(-.33,.33),Q(-.13,.13));
   if(rr()<.72)B.add('rock',pick([0x66884a,0x78994e,0x87a257]),x-.04*S,n.h+hh*.90,z-.06*S,w*.63,hh*.15,.32*S,Q(-.3,.3));
  }
  // Small trailing moss tongues hang directly from the real turf edge.
  // The entrance gap remains completely open below its roof.
  for(const c of data.values()){
   const q=c.carved,n=at(c.i,c.j+1);if(!q||!n||c.water||q.out<1.35||q.out>4.7||Math.abs(q.lat)>3.7||c.h-n.h<.52*S||rr()>.33)continue;
   const cap=c.tunnel?ceiling:n.h,drop=c.h-cap;if(drop<.4*S)continue;
   const x=c.x+Q(-.15,.15)*S,z=c.z+step/2+.025*S;
   for(let k=0;k<3;k++){const w=Q(.075,.15)*S,h=Math.min(Q(.14,.52)*S,drop*.77);B.add('cube',pick([0x577644,0x6b8d4b,0x79984c]),x+(k-1)*.095*S,c.h-.10*S-h*.5,z,w,h,.045*S,Q(-.07,.07),0,-1,false,false);}
  }
  // More natural clusters of ferns, mossy gravel and weathered rock
  // outcrops where the turf meets the three carved mouths.
  for(const c of data.values()){
   const q=c.carved;if(!q||q.tunnel||q.apron||c.water||q.out>4.1||q.out<.25||Math.abs(q.lat)<1.35||Math.abs(q.lat)>3.8||rr()>.54)continue;
   const x=c.x,z=c.z,y=c.h,w=Q(.16,.34)*S;
   if(rr()<.40){B.add('rock',pick([0x87918b,0x939c91,0x65786f]),x,y+w*.26,z,w,w*.57,w*.84,Q(0,6.28));B.add('rock',0x70954a,x,y+w*.56,z,w*.55,w*.18,w*.62,.3);}
   for(let k=0;k<3;k++){const px=x+Q(-.14,.14)*S,pz=z+Q(-.14,.14)*S,h=Q(.16,.35)*S;B.add('blade',pick([0x527f42,0x82a857,0x6d9949]),px,y,pz,.20*S,h,.20*S,Q(0,6.28),0,-1,false,false);if(rr()<.12)B.add('rock',pick([0xd9bd75,0xe5d9b5,0xc3b5dc]),px,y+h*.43,pz,.042*S,.052*S,.042*S,0,0,-1,false,false);}
  }
  B.finish();
 }
 const motion=[];
 if((cross&&waterAxis)||highland||royal||lab||id==='crossing'){
  // Moving surface glints, tall narrow waterfall ribbons and whitewater foam,
  // in a single cheap instanced batch. No extra per-frame mesh creation.
  for(const f of falls){
   for(let k=0;k<3;k++){const t=(k+.5)/3,phase=R(0,1),x=f.x0+(f.x1-f.x0)*t+f.di*.04*S,z=f.z0+(f.z1-f.z0)*t+f.dj*.04*S;motion.push({kind:'fall',x,z,hi:f.hi,lo:f.lo,phase,w:R(.045,.11)*S,len:R(.42,1.12)*S,yaw:Math.atan2(-(f.z1-f.z0),f.x1-f.x0),speed:R(.65,1.20)})}
   if(f.lo>low+.3*S)for(let k=0;k<(highland||id==='crossing'?5:2);k++)motion.push({kind:'foam',x:(f.x0+f.x1)/2+f.di*R(.14,highland?.80:.50)*S,z:(f.z0+f.z1)/2+f.dj*R(.14,highland?.80:.50)*S,y:f.lo+R(.033,.049)*S,phase:R(0,6.28),w:R(.15,.32)*S,len:R(.08,.15)*S,yaw:R(0,6.28)});
  }
  for(const f of ripples)motion.push({...f,kind:'ripple',yaw:Math.atan2(f.flowX,f.flowZ)});
  const mat=new T.MeshBasicMaterial({color:0xb8f3f4,transparent:true,opacity:.76,depthWrite:false});
  const fx=new T.InstancedMesh(new T.BoxGeometry(1,1,1),mat,motion.length),dummy=new T.Object3D();fx.name='Flowing water and whitewater foam';fx.renderOrder=2;fx.frustumCulled=false;group.add(fx);
  function update(t){
   const time=t*.001;for(let i=0;i<motion.length;i++){const f=motion[i];
    if(f.kind==='fall'){const q=(time*f.speed+f.phase)%1,span=f.hi-f.lo,L=Math.min(f.len,span*.85);dummy.position.set(f.x,f.hi-L*.5-q*(span-L),f.z);dummy.rotation.set(0,f.yaw,0);dummy.scale.set(f.w,L,.022*S);}
    else if(f.kind==='foam'){const pulse=.7+.3*Math.sin(time*3+f.phase);dummy.position.set(f.x,f.y,f.z);dummy.rotation.set(0,f.yaw,0);dummy.scale.set(f.w*pulse,.013*S,f.len*pulse)}
    else{const phase=time*1.4+f.phase,d=.07*S*Math.sin(phase);dummy.position.set(f.x+f.flowX*d,f.y,f.z+f.flowZ*d);dummy.rotation.set(0,f.yaw,0);dummy.scale.set(f.w*(.65+.35*Math.sin(phase)**2),.012*S,f.len);}
    dummy.updateMatrix();fx.setMatrixAt(i,dummy.matrix)
   }fx.instanceMatrix.needsUpdate=true;
  }
  update(0);group.userData.waterTick=update;
  if(cross){
  const bridge=makeBatches(T,group,'Autumn creek footbridge'),v=5.0,u=outletLine(v),deck=.67*S;
  const world=(a,b)=>[(half+(u+a)*S)*waterAxis.n.nx+(half+(v+b)*S)*waterAxis.l.nx,(half+(u+a)*S)*waterAxis.n.nz+(half+(v+b)*S)*waterAxis.l.nz];
  const yaw=Math.atan2(-waterAxis.n.nz,waterAxis.n.nx);
  const plank=(a,b,y,w,h,d,col)=>{const [x,z]=world(a,b);bridge.add('cube',col,x,y,z,w*S,h*S,d*S,yaw)};
  for(let k=0;k<10;k++)plank(-1.62+(k+.5)*.324,0,deck,.31,.15,1.27,[0xb1844a,0xc09254,0xa77543][k%3]);
  for(const side of [-1,1]){
   plank(0,side*.46,deck-.16*S,3.25,.17,.18,0x654c35);
   for(const a of [-1.47,1.47]){plank(a,side*.58,deck+.17*S,.13,.61,.13,0x765538);plank(a,side*.43,.28*S,.27,.48,.25,0x81867d)}
   plank(0,side*.58,deck+.43*S,3.10,.11,.12,0x93683c);
  }
  bridge.finish();
  }else if(highland){
   // Low stone footbridge on the western creek; its mossy masonry
   // and stepped ends distinguish it from Crossroads' wooden bridge.
   const bridge=makeBatches(T,group,'Highland stone footbridge'),v=-33,u=highRiver(v),x=-half-u*S,z=v*S;
   const b=(w,h,d,dx,y,dz,color)=>bridge.add('cube',color,x+dx*S*1.30,y*S,z+dz*S,w*S*1.30,h*S,d*S);
   for(let k=0;k<12;k++){const dx=-2.11+(k+.5)*.352,y=.66-.21*Math.abs(dx)/2.11;b(.35,.19,1.62,dx,y,0,k%3?0x9ba6a0:0xb0b6ac)}
   for(const side of [-1,1]){
    b(.62,.79,1.62,side*1.68,-.03,0,0x7e8c86);
    for(let k=0;k<5;k++)b(.73,.32,.21,-1.56+k*.78,.79,side*.8,k%2?0x8c9e94:0xa6b1a5);
    for(const end of [-1,1])b(.29,.51,.31,end*1.94,.84,side*.80,0x9eaaa1);
   }
   bridge.finish();
  }
  const bank=makeBatches(T,group,cross?'Autumn streambank rocks and reeds':royal?'Citadel pond rocks and reeds':id==='crossing'?'Crossing · Mossy spring stones and reeds':'Highland granite streambank and reeds');
  for(const s of shore){if(r()<.50){const w=R(.15,.36)*S;bank.add('rock',0x929b94,s.x,s.y+w*.37,s.z,w,w*.7,w*.83,R(0,6.28))}
   else for(let j=0;j<3;j++)bank.add('blade',j%2?0x87974a:0x577a38,s.x+R(-.12,.12)*S,s.y,s.z+R(-.12,.12)*S,.12*S,R(.22,.42)*S,.12*S,R(0,6.28),0,-1,false,false);
  }
  if(lab||id==='crossing'){
   for(const c of data.values()){
    if(c.water||!clear(c.x,c.z,.22*S)||r()>.48)continue;
    const near=[at(c.i-1,c.j),at(c.i+1,c.j),at(c.i,c.j-1),at(c.i,c.j+1)].some(q=>q?.flow);
    if(!near)continue;const w=R(.28,.59)*S;
    bank.add('rock',r()<.5?0x9aa99a:0x75887e,c.x,c.h+w*.23,c.z,w,w*.61,w*.86,R(0,6.28));
    if(r()<.65)bank.add('rock',0x6f9b53,c.x-.05*S,c.h+w*.56,c.z,w*.52,w*.17,w*.46,0);
   }
  }
  if(highland){
   // Granite boulders, small moss caps and reeds at the water-contact
   // edges, including the upper pool, without hiding the cascade sheets.
   for(const c of data.values()){
    if(c.water||c.x>-half||c.h<-.01*S||c.h>10.5*S)continue;
    const northSouth=[at(c.i,c.j-1),at(c.i,c.j+1)];
    if(!northSouth.some(q=>q?.flow)||r()>.31)continue;
    const w=R(.18,.41)*S,x=c.x+R(-.12,.12)*S,z=c.z+R(-.13,.13)*S;
    bank.add('rock',r()<.45?0x9aa99d:0x778e87,x,c.h+w*.30,z,w,w*.65,w*.83,R(0,6.28));
    if(r()<.50)bank.add('rock',0x66874e,x-.06*S,c.h+w*.65,z,w*.57,w*.20,w*.50,R(0,6.28));
    if(c.h<.8*S&&r()<.70)for(let k=0;k<3;k++)bank.add('blade',k%2?0x64844a:0x7d9c55,x+R(-.14,.14)*S,c.h,z+R(-.14,.14)*S,.15*S,R(.23,.41)*S,.15*S,R(0,6.28),0,-1,false,false);
   }
  }bank.finish();
 }
 if(highland){
  const B=makeBatches(T,group,'Triad · Fractured granite escarpments'),rr=rng(18805+C),Q=(a,b)=>mix(a,b,rr()),placed=[];
  for(const c of data.values()){
   if(c.water||c.h<4*S||Math.max(Math.abs(c.x),Math.abs(c.z))<half+3.6*S||!clear(c.x,c.z,.65*S)||rr()>.12)continue;
   const directions=[[-1,0],[1,0],[0,-1],[0,1]],edges=directions.map(([a,b])=>({a,b,neighbor:at(c.i+a,c.j+b)})).filter(e=>e.neighbor&&!e.neighbor.water&&c.h-e.neighbor.h>1.40*S);
   if(!edges.length)continue;
   const {a,b,neighbor:q}=edges[0],x=c.x+a*.33*S,z=c.z+b*.33*S;
   if(!clear(x,z,.9*S)||placed.some(p=>Math.hypot(x-p[0],z-p[1])<1.9*S))continue;
   placed.push([x,z]);
   const drop=c.h-q.h,w=Q(.72,1.18)*S,col=[0x687e7b,0x879996,0x99a7a0][Math.floor(rr()*3)];
   B.add('rock',col,x,q.h+drop*.45,z,w,drop*.59,w*.73,Q(0,6.28),Q(-.14,.14));
   B.add('rock',0x9aa9a0,x-a*.14*S,c.h-.06*S,z-b*.14*S,w*.56,w*.34,w*.64,Q(0,6.28));
   if(rr()<.62)B.add('rock',0x76974d,x-a*.15*S,c.h+w*.20,z-b*.15*S,w*.34,w*.10,w*.43,Q(0,6.28));
  }
  B.finish();
 }
 if(royal){
  const B=makeBatches(T,group,'Citadel · Faceted grassy rock outcrops'),rr=rng(820131+C),Q=(a,b)=>mix(a,b,rr()),pick=a=>a[Math.floor(rr()*a.length)],placed=[];
  // Group roof boulders and fractured steps into natural clusters and
  // soften the square block relief with the same faceted rock family as Frontier.
  for(const c of data.values()){
   const edge=Math.max(Math.abs(c.x),Math.abs(c.z))-half;
   if(c.water||c.h<1.30*S||edge<1.15*S||nearRoyalSite(c.x,c.z,.3*S)||!clear(c.x,c.z,.56*S)||rr()>.20)continue;
   const candidates=[[-1,0],[1,0],[0,-1],[0,1]].map(([a,b])=>({a,b,q:at(c.i+a,c.j+b)})).filter(v=>v.q&&!v.q.water&&c.h-v.q.h>.66*S);
   if(!candidates.length||placed.some(p=>Math.hypot(p[0]-c.x,p[1]-c.z)<1.65*S))continue;
   const {a,b,q}=candidates[0],x=c.x+a*.26*S,z=c.z+b*.26*S,drop=c.h-q.h;
   if(Math.max(Math.abs(x),Math.abs(z))<half+1.0*S||!clear(x,z,.7*S))continue;
   placed.push([x,z]);
   const w=Q(.50,.91)*S,rad=Q(.73,1.08)*w;
   B.add('rock',pick([0x8c9890,0x9ea59c,0x748780,0xa4a79a]),x,q.h+drop*.48,z,w,Math.max(drop*.54,.53*S),rad,Q(0,6.28),Q(-.19,.19));
   B.add('rock',pick([0x759f48,0x86ac4f,0x6f9442]),x-a*.10*S,c.h+.045*S,z-b*.10*S,w*.63,w*.16,w*.60,Q(0,6.28));
   if(rr()<.64)B.add('rock',0x9b9f91,x-a*.32*S,c.h+.17*S,z-b*.29*S,w*.43,w*.30,w*.40,Q(0,6.28));
   if(rr()<.50)for(let k=0;k<3;k++){const xx=x-a*.22*S+Q(-.23,.23)*S,zz=z-b*.22*S+Q(-.23,.23)*S;if(land(xx,zz))B.add('blade',pick([0x587b39,0x7ba047,0x9ebc5b]),xx,height(xx,zz),zz,.18*S,Q(.18,.39)*S,.18*S,Q(0,6.28),0,-1,false,false);}
  }
  B.finish();
 }
 if(royal){
  // Distinct ruined landmarks, not perimeter defence. Batched geometry
  // shares the same sandstone/moss palette as the central royal keep.
  const B=makeBatches(T,group,'Citadel · Fallen royal landmarks'),rr=rng(831707),Q=(a,b)=>mix(a,b,rr()),pick=a=>a[Math.floor(rr()*a.length)];
  const lime=[0xb7b2a1,0xc6bfaa,0x989b90,0xa9ab95],trim=0xcfc5aa,moss=[0x607a41,0x78954a,0x8a9f62],baseMat=0x909184;
  for(const site of royalSites){
   const y=height(site.x,site.z),cs=Math.cos(site.rot),sn=Math.sin(site.rot);
   const xyz=(u,v)=>[site.x+(cs*u+sn*v)*S,site.z+(-sn*u+cs*v)*S];
   const add=(kind,color,u,h,v,w,len,d,turn=0,tilt=0)=>{const [x,z]=xyz(u,v);B.add(kind,color,x,y+h*S,z,w*S,len*S,d*S,site.rot+turn,tilt)};
   const block=(u,h,v,w,len,d,color=pick(lime),turn=0,tilt=0)=>add('cube',color,u,h,v,w,len,d,turn,tilt);
   const plinth=(u,v,w,d)=>{block(u,.08,v,w,.16,d,baseMat);block(u,.23,v,w*.90,.15,d*.90,trim)};
   function column(u,v,H,lean=0){
    plinth(u,v,1.26,1.26);
    add('pillar',lime[1],u,.43,v,.54,.23,.54);
    for(let f=.68;f<H;f+=.31){const h=Math.min(.29,H-f+.14);if(h<=0)continue;add('pillar',pick(lime),u+lean*f,f,v,.40*(1-f*.027),h,.40*(1-f*.027),f*.08)}
    if(H>2.1){block(u+lean*H,H+.04,v,.96,.18,.96,trim,.025);block(u+lean*H,H+.19,v,.81,.12,.83,lime[2]);}
    else add('rock',pick(lime),u+lean*H,H+.05,v,.41,.22,.40,.44,.24);
    for(let k=0;k<3;k++)add('rock',pick(moss),u+Q(-.38,.38),Q(.26,.77),v+Q(-.35,.35),.25,.09,.25,Q(0,6));
   }
   // Partial flagstones are chipped and separated by grass and moss.
   for(let u=-3.5;u<=3.5;u+=.85)for(let v=-1.95;v<=1.95;v+=.78){
    if(rr()<.28||Math.abs(u)>2.8&&Math.abs(v)>1.3)continue;
    block(u+Q(-.055,.055),.055,v+Q(-.05,.05),Q(.60,.81),.11,Q(.57,.74),pick(lime),Q(-.09,.09));
    if(rr()<.25)add('cube',pick(moss),u+Q(-.2,.2),.128,v+Q(-.19,.19),.27,.033,.22,.1);
   }
   if(site.type==='chapel'){
    // Two fragmented bays of an open-air chapel, with no door or enclosed room.
    for(const [u,v,H] of [[-2.4,.8,3.9],[-.65,.8,3.6],[1.14,.8,2.3],[2.65,.8,1.2],[-2.4,-1.15,1.45],[2.2,-1.15,.98]])column(u,v,H);
    block(-1.55,3.88,.8,1.78,.31,.68,trim,.02,-.06);
    block(.01,3.68,.8,.90,.28,.64,lime[0],-.12,-.22);
    block(-2.61,2.20,.78,.20,.68,.08,0x365d90);
    block(-2.61,2.20,.72,.055,.42,.045,0xc5aa63);
   }else if(site.type==='colonnade'){
    for(const [u,v,H,lean] of [[-2.75,.65,2.85,-.03],[-1.14,.65,3.7,.025],[.5,.65,1.70,.03],[2.3,.65,.95,0]])column(u,v,H,lean);
    // Fallen drum and a snapped lintel, large enough to read at map zoom.
    add('pillar',lime[0],1.6,.44,-1.12,.48,2.1,.48,Math.PI*.15,Math.PI/2);
    block(-.58,.22,-1.35,1.45,.34,.48,lime[2],.47,.13);
   }else if(site.type==='monument'){
    // A broken royal obelisk on a ceremonial octagonal pedestal.
    add('pillar',baseMat,0,.17,.12,1.93,.34,1.93,Math.PI/8);
    add('pillar',trim,0,.43,.12,1.48,.22,1.48,Math.PI/8);
    block(0,.76,.12,1.73,.47,1.68,lime[0]);block(0,1.05,.12,1.52,.15,1.47,trim);
    block(0,2.10,.12,.79,1.95,.84,lime[1],.05,-.055);
    add('rock',lime[2],-.04,3.12,.16,.51,.28,.50,.25,.22);
    block(.18,1.28,-.34,.36,.13,.04,0xb49d65);
    block(1.55,.56,-.80,.81,1.9,.87,lime[0],-.32,1.43);
    for(const [u,v,H] of [[-2.65,1.26,1.38],[2.65,1.25,1.03]])column(u,v,H);
   }else{
    // Low sanctuary altar and scattered standing stones -- no intact building.
    plinth(0,.45,3.1,2.2);block(0,.64,.45,2.05,.67,1.48,lime[2]);block(0,1.04,.45,2.33,.16,1.64,trim);
    for(const [u,v,H,lean] of [[-2.55,.7,2.7,-.05],[2.55,.7,2.0,.06],[-2.55,-1.15,.95,0],[2.55,-1.15,1.28,-.08]])column(u,v,H,lean);
    block(-1.45,.22,-.95,.92,.4,.53,lime[1],.31,.22);
   }
   for(let k=0;k<22;k++){
    const u=Q(-3.85,3.85),v=Q(-2.35,2.35);if(Math.abs(u)<1.1&&Math.abs(v)<1.1)continue;
    const w=Q(.12,.39);
    if(k%3===0)add('rock',pick(lime),u,w*.44,v,w,w*.58,w*.7,Q(0,6.28));
    else add('blade',pick(moss),u,0,v,.21,Q(.20,.38),.21,Q(0,6.28));
   }
  }
  B.finish();
 }
 // Two worn stone footbridges, positioned only over the scenic creeks.
 // Their supports touch dry banks and never the playable board.
 const labBridges=[];
 if(lab){
  const B=makeBatches(T,group,'Labyrinth · Ancient creek crossings');
  for(let k=0;k<2;k++){
   const center=k?2.5:-3.8,q=Math.min(11,Math.max(6,half/S-12)),v=center+q,u=labStream(q),reach=2.20;
   const world=(a,b)=>k?[(half+(u+a)*S),-(v+b)*S]:[(v+b)*S,-(half+(u+a)*S)];
   const left=world(-reach,0),right=world(reach,0);if(!land(...left)||!land(...right))continue;
   const y=Math.max(height(...left),height(...right))+.21*S,yaw=k?0:Math.PI/2;
   labBridges.push(world(0,0));
   const block=(a,b,h,w,hh,d,col)=>{const [x,z]=world(a,b);B.add('cube',col,x,h,z,w*S,hh*S,d*S,yaw)};
   for(let i=0;i<12;i++){const a=-reach+(i+.5)*reach/6,deck=y+.20*S*(1-(a/reach)**2);
    block(a,0,deck,.355,.14,1.45,i%3?0xb4b2a0:0x909d90);
    for(const side of [-1,1])block(a,side*.67,deck+.22*S,.36,.29,.16,0x9ca597);
   }
   for(const side of [-1,1]){
    const x=side*(reach-.19);
    block(x,0,y-.25*S,.52,.56,1.50,0x77877d);
    for(const v of [-.67,.67]){
     block(x,v,y+.36*S,.28,.57,.24,0xb4b19d);
     block(x,v,y+.69*S,.35,.12,.33,0x78964e);
    }
   }
  }B.finish();
 }
 const scenicClear=lab?(x,z,p=0)=>clear(x,z,p)&&labBridges.every(q=>Math.hypot(x-q[0],z-q[1])>2.4*S+p):royal?(x,z,p=0)=>clear(x,z,p)&&!nearRoyalSite(x,z,p)&&!citadelWater(x,z)&&[[p,0],[-p,0],[0,p],[0,-p]].every(([a,b])=>land(x+a,z+b)):highland?(x,z,p=0)=>{const q=westLocal(x,z);return clear(x,z,p)&&(Math.abs(q.v+33)>1.15+p/S||Math.abs(q.u-highRiver(-33))>3.05+p/S)}:cross&&waterAxis?(x,z,p=0)=>{const q=waterLocal(x,z);return clear(x,z,p)&&(!q||Math.abs(q.v-5)>1.05+p/S||Math.abs(q.u-outletLine(5))>2.10+p/S)}:clear;
 props(T,{parent:group,id,C,S,half,extent,height,clear:scenicClear,land,accent});
 return {group,height,extent,land,tick(t){group.userData.waterTick?.(t)}};
}
// Shattered Crossing's river is a scenic channel in the three protected rows.
 // Build the banks down to the stream below the meadow rather than floating
 // a blue plane above the land. All large details avoid the three bridges.
function crossingBanks(T,{parent,extent,half,S,riverZ,riverW,waterY,bridges}){
 const B=makeBatches(T,parent,'crossing · Rocky river banks and reeds'),r=rng(95431),R=(a,b)=>mix(a,b,r()),p=[],co=[];
 const tri=(a,b,c,color)=>{p.push(...a,...b,...c);for(let j=0;j<3;j++)co.push(color.r,color.g,color.b)};
 const quad=(a,b,c,d,col)=>{tri(a,b,c,col);tri(a,c,d,col)};
 const at=(x,side,level)=>{const inner=riverZ(x)+side*riverW(x)/2;return level===0?[x,.025,side*1.5*S]:level===1?[x,waterY+.09,inner+side*.13]:[x,-.68*S,inner-side*.18*S]};
 const N=Math.ceil(extent*2/(S*.28)),mouth=x=>!!crossingSpring(half+(Math.floor((x-half)/(S*.5))+.5)*S*.5,-1.75*S,S,half),join=[];
 for(let i=0;i<N;i++){const a=-extent+i*2*extent/N,b=-extent+(i+1)*2*extent/N;
  for(const side of [-1,1]){
   if(side===-1&&mouth((a+b)/2)){
    const za=riverZ(a)-riverW(a)/2+.14,zb=riverZ(b)-riverW(b)/2+.14,y=waterY+.005;
    join.push(a,y,-1.5*S,a,y,za,b,y,zb,a,y,-1.5*S,b,y,zb,b,y,-1.5*S);
    continue;
   }
   const moss=new T.Color([0x788953,0x7d8e62,0x8d9473,0x78935b,0x90977e][Math.floor(r()*5)]).multiplyScalar(R(.89,1.08));
   quad(at(a,side,0),at(b,side,0),at(b,side,1),at(a,side,1),moss);
   quad(at(a,side,1),at(b,side,1),at(b,side,2),at(a,side,2),new T.Color(0x627b79).multiplyScalar(R(.90,1.13)));
  }
  // Solid riverbed under the shader; the edge is attached to the actual terrain.
  quad(at(a,-1,2),at(a,1,2),at(b,1,2),at(b,-1,2),new T.Color(0x436f73));
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('color',new T.Float32BufferAttribute(co,3));geo.computeVertexNormals();
 const bank=new T.Mesh(geo,new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.94,flatShading:true,side:T.DoubleSide}));bank.name='crossing · Sculpted shorelines';bank.receiveShadow=true;parent.add(bank);
 if(join.length){
  const g=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(join,3));g.computeVertexNormals();
  const m=new T.Mesh(g,new T.MeshStandardMaterial({color:0x36b2ca,side:T.DoubleSide,roughness:.36,metalness:.08}));m.name='Crossing · Spring joins main river';parent.add(m);
 }
 const safe=x=>bridges.every(b=>Math.abs(x-b)>2.45);
 for(let x=-extent+.32;x<extent-.32;x+=R(.38,.82)){
  if(!safe(x))continue;
  for(const side of [-1,1]){
   if(side===-1&&mouth(x))continue;
   const edge=riverZ(x)+side*riverW(x)/2,z=edge+side*R(-.035,.16),q=R(.18,.47);
   if(r()<.68)for(let k=0;k<2;k++){const w=q*R(.7,1.15);B.add('rock',[0x98a59a,0x829087,0xa1aa99,0x657b78][Math.floor(r()*4)],x+R(-.12,.12),waterY+.11+w*.28,z+R(-.08,.08),w,w*.65,w*.84,R(0,6.28),0,-1,false,false);}
   if(r()<.12){
    const w=R(.46,.68),rockZ=side*Math.min(1.5*S-w*.44-.025,Math.abs(edge)+.03);
    B.add('rock',0x899b8f,x,waterY+.10+w*.34,rockZ,w*1.17,w*.74,w*.90,R(0,6.28),0,-1,false,true);
    B.add('rock',0x6c8952,x+.04,waterY+.10+w*.67,rockZ,w*.56,w*.19,w*.52,0,0,-1,false,false);
   }
   if(r()<.52){
    const h=R(.40,.76),reedZ=side*Math.min(1.5*S-.12,Math.abs(edge)+.15);
    for(let k=0;k<4;k++){const px=x+R(-.17,.17),pz=reedZ+R(-.095,.095);B.add('blade',k%2?0x6e944c:0x8caa5a,px,waterY+.13,pz,.25,h*R(.75,1.2),.21,R(0,6.28),0,-1,false,false);if(k===0)B.add('pillar',0x796342,px,waterY+.13+h*.66,pz,.035,h*.25,.035,0,0,-1,false,false);}
   }
  }
 }
 // End sections stay inside the solid block, never hanging separately in space.
 for(const x of [-extent+.012,extent-.012]){
  const a=riverZ(x)-riverW(x)/2,b=riverZ(x)+riverW(x)/2,positions=[x,-.68*S,a,x,waterY,a,x,waterY,b,x,-.68*S,a,x,waterY,b,x,-.68*S,b];
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.computeVertexNormals();const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:0x347e88,roughness:.72,side:T.DoubleSide}));m.name='crossing · Attached river cut face';parent.add(m);
 }
 return B.finish();
}
function ruinDressing(T,{parent,id,C,S,layout,height=()=>0,accent}){
 if(!layout?.ruins?.size)return;
 const B=makeBatches(T,parent,id+' · Existing ruin decoration'),r=rng(543+C),t=theme(id,accent),half=C*S/2;
 if(id==='divide'){
  // Raised limestone shelves occupy exactly the collision footprint;
  // all rubble, moss and grass stays inside each permanent obstacle tile.
  const stone=[0x7e8981,0x969f94,0xadb2a3,0x6c796f,0x939386],turf=[0x5d8445,0x7d9d55,0x91aa61];
  const choose=a=>a[Math.floor(r()*a.length)];
  for(const i of layout.ruins){
   const x=(i%C+.5)*S-half,z=(Math.floor(i/C)+.5)*S-half,H=layout.ridgeHeight.get(i)||.26;
   const base=Math.min(H,.28),top=Math.max(0,H-base);
   B.add('cube',choose(stone),x,base*S*.5,z,.998*S,base*S,.998*S,0);
   if(top>0){
    const w=(.93-r()*.06)*S,d=(.94-r()*.06)*S;
    B.add('cube',choose(stone),x,(base+top*.5)*S,z,w,top*S,d,0);
    if(top>.50){
     B.add('cube',choose(stone),x,(H-.12)*S,z,w*.86,.24*S,d*.90,0);
     B.add('cube',choose(turf),x,(H+.035)*S,z,w*.81,.075*S,d*.84,0);
    }
   }
   if(r()<.38){const a=(.27+.25*r())*S,h=a*(.42+.30*r());B.add('rock',choose(stone),x+(r()-.5)*.22*S,H*S+h*.35,z+(r()-.5)*.20*S,a,h,a*.83,r()*6.28)}
   if(r()<.48&&H>.5){const a=(.21+.17*r())*S;B.add('cube',choose(turf),x+(r()-.5)*.25*S,(H+.05)*S,z+(r()-.5)*.24*S,a,.075*S,a*.82,0)}
   if(r()<.14&&H>.8){const h=(.17+r()*.18)*S;B.add('blade',choose(turf),x,H*S+.05*S,z,.28*S,h,.26*S,r()*6.28)}
  }
  B.finish();return;
 }
 if(id==='labyrinth'){
  const stone=[0x9caa9d,0xc2bdaa,0x71867d,0xa1a69a,0xb5b4a2],moss=[0x477a42,0x6f994b,0x8fae5b],pick=a=>a[Math.floor(r()*a.length)];
  const groups=[],seen=new Set();
  for(const i of layout.ruins){if(seen.has(i))continue;const run=[],queue=[i];seen.add(i);while(queue.length){const j=queue.pop();run.push(j);for(const q of [j%C>0?j-1:-1,j%C<C-1?j+1:-1,j-C,j+C])if(layout.ruins.has(q)&&!seen.has(q)){seen.add(q);queue.push(q);}}groups.push(run.sort((a,b)=>a-b))}
  for(let f=0;f<groups.length;f++){
   const run=groups[f],horizontal=run.length<2||Math.floor(run[0]/C)===Math.floor(run.at(-1)/C),rot=horizontal?0:Math.PI/2;const arcade=f%3!==2&&run.length>=6,span=arcade?Math.min(4,run.length-2):0;
   for(let j=0;j<run.length;j++){
    const i=run[j],x=(i%C+.5)*S-half,z=(Math.floor(i/C)+.5)*S-half,y=height(i),end=j===0||j===run.length-1;
    const box=(u,v,yy,w,h,d,col,ang=0)=>B.add('cube',col,x+(horizontal?u:v)*S,y+yy*S,z+(horizontal?v:u)*S,w*S,h*S,d*S,rot+ang);
    const crown=j===Math.floor(run.length*.52)&&run.length>=5,monument=!(arcade&&j<=span)&&(end&&(j===0||f%3!==1)||crown&&f%2===0);
    const rows=monument?4:2+Math.floor(4*(.5+.5*Math.sin(j*1.12+f*2.14))),width=monument?.86:.70+(.10*Math.sin(j+f));
    box(0,0,.09,.985,.18,.96,stone[2]);box(0,0,.22,.96,.11,.88,stone[1]);
    for(let k=0;k<rows;k++){
     const split=.40+.14*r(),yy=.275+.26*(k+.5);
     box(-.49+split/2,0,yy,split-.025,.25,width,pick(stone));box(split-.49+(.98-split)/2,0,yy,.98-split-.025,.25,width,pick(stone));
    }
    const top=.275+rows*.26;
    if(monument){
     const H=1.08+.55*(.5+.5*Math.sin(f*2.2+j)),shaft=.53+.07*Math.sin(f);
     box(0,0,top+.08,.95,.16,.91,stone[1]);box(0,0,top+.23,.74,.14,.72,stone[2]);
     if(f%3===1){B.add('pillar',stone[0],x,y+(top+.30+H*.5)*S,z,shaft*.68*S,H*S,shaft*.68*S,rot);B.add('pillar',stone[1],x,y+(top+.31+H)*S,z,.38*S,.18*S,.38*S,rot)}
     else{box(0,0,top+.30+H*.5,shaft,H,shaft,stone[0]);for(const side of [-1,1])box(0,side*(shaft*.5+.012),top+.51+H*.35,.12,H*.54,.029,stone[2]);}
     box(0,0,top+.40+H,.82,.14,.81,stone[1]);box(0,0,top+.52+H,.67,.12,.66,stone[0]);
     if(f%3!==0)B.add('crystal',0x91c8aa,x,y+(top+.76+H)*S,z,.15*S,.40*S,.15*S,rot,0,-1,true);
     else box(.03,-.05,top+.61+H,.45,.13,.42,pick(moss));
    }else{
     if(r()<.8)box(.02,0,top+.07,.86,.13,.88,stone[1]);
     if(r()<.86){box(.02,.01,top+.15,.40,.045,.46,pick(moss));B.add('blade',moss[0],x,y+(top+.17)*S,z,.20*S,.27*S,.20*S,0);}
     if(rows<=3){const w=(.22+.1*r())*S;B.add('rock',pick(stone),x+.11*S,y+(top+.09)*S,z-.1*S,w,w*.64,w*.74,rot);}
    }
    // A ruined colonnade survives across several of the blocked cells.
    // Each lintel/pier is within its wall tile; the low solid wall underneath
    // makes the blocked footprint unmistakable, even under the arch.
    if(arcade&&j<=span){
     const H=3.45+.22*Math.sin(f),pier=j===0||j===span||j===Math.floor(span/2);
     if(pier){
      box(0,0,top+.14,.93,.28,.94,stone[2]);box(0,0,(top+.28+H)*.5,.65,H-top-.28,.83,stone[0]);
      for(const side of [-1,1])box(0,side*.423,(top+.28+H)*.5,.27,H-top-.48,.023,stone[2]);
      box(0,0,H+.12,.94,.24,.95,stone[1]);
     }else{
      // Stepped arch stones bridge each adjacent pier, with a hollow
      // above the wall foundation and a jagged missing roof line.
      box(0,0,H-.02,.97,.23,.73,stone[2]);box(0,0,H+.20,.98,.22,.83,stone[1]);
      if(f%2===0)box(.04,0,H+.39,.70,.15,.66,pick(stone));
     }
     if(j%2===0)box(.04,.02,H+.33,.51,.055,.56,pick(moss));
    }
    for(const side of [-1,1])if(r()<.77){const h=.28+.35*r(),v=side*(width*.5+.008);box((r()-.5)*.43,v,.38+h*.5,.18,h,.018,pick(moss));box(.07,v,.26,.32,.09,.02,moss[0]);}
   }
  }B.finish();return;
 }
 for(const i of layout.ruins){const x=(i%C+.5)*S-half,z=(Math.floor(i/C)+.5)*S-half,y=height(i)+S*.45;
  if(id==='convergence'&&r()<.45){const s=S*(.3+r()*.50);B.add('crystal',t.accent,x,y+s*.45,z,s*.36,s,s*.36,r()*6.28,.13,-1,true)}
  else if(r()<.78){B.add('cube',t.stone[0],x,y,z,S*.82,S*.11,S*.74,(r()-.5)*.15);if(id==='labyrinth')B.add('cube',t.plants[1],x+S*.18,y+S*.075,z-S*.1,S*.38,S*.04,S*.40,.04,0,-1,false,false)}
 }B.finish();
}
// Reuse a unit cube for original masonry pieces as well as the new kit.
 // Keep batches inside their immediate parent, preserving city/debris toggles
 // and animated parent transforms. Shader, textured, transparent and luminous
 // meshes are left intact.
 function batchMasonry(T,root){
  root.updateWorldMatrix(true,true);const owners=new Map(),unit=new T.BoxGeometry(1,1,1);
  root.traverse(o=>{
   const g=o.geometry,m=o.material,p=g?.parameters;
   if(!o.isMesh||o.isInstancedMesh||!o.visible||!o.parent||g?.type!=='BoxGeometry'||!p||Array.isArray(m)||!m?.isMeshStandardMaterial||m.transparent||m.map||m.bumpMap||m.normalMap||m.roughnessMap||m.metalnessMap||m.vertexColors||m.emissiveIntensity>0&&m.emissive.getHex()!==0||o.renderOrder||p.widthSegments!==1||p.heightSegments!==1||p.depthSegments!==1)return;
   if(m.onBeforeCompile!==T.Material.prototype.onBeforeCompile)return;
   g.computeBoundingBox();const b=g.boundingBox;
   if(Math.abs(b.min.x+p.width/2)>1e-4||Math.abs(b.max.x-p.width/2)>1e-4||Math.abs(b.min.y+p.height/2)>1e-4||Math.abs(b.max.y-p.height/2)>1e-4||Math.abs(b.min.z+p.depth/2)>1e-4||Math.abs(b.max.z-p.depth/2)>1e-4)return;
   const key=[m.roughness,m.metalness,m.side,m.flatShading,o.castShadow,o.receiveShadow,m.depthWrite,m.depthTest,m.opacity,m.alphaTest].join('|');
   if(!owners.has(o.parent))owners.set(o.parent,new Map());const bucket=owners.get(o.parent);
   if(!bucket.has(key))bucket.set(key,[]);bucket.get(key).push(o);
  });
  let removed=0;
  for(const [parent,buckets] of owners)for(const list of buckets.values()){
   if(list.length<5)continue;const first=list[0],material=first.material.clone();material.color.set(0xffffff);
   const mesh=new T.InstancedMesh(unit,material,list.length);mesh.name='Batched static biome masonry';mesh.castShadow=first.castShadow;mesh.receiveShadow=first.receiveShadow;
   const m=new T.Matrix4(),scale=new T.Matrix4();
   list.forEach((o,i)=>{o.updateMatrix();const p=o.geometry.parameters;m.multiplyMatrices(o.matrix,scale.makeScale(p.width,p.height,p.depth));mesh.setMatrixAt(i,m);mesh.setColorAt(i,o.material.color)});
   mesh.instanceMatrix.needsUpdate=true;parent.add(mesh);for(const o of list)o.removeFromParent();removed+=list.length-1;
  }return removed;
 }
global.AetherisBiomeKit=Object.freeze({theme,tileColor,fieldDressing,rim,props,crossingBanks,ruinDressing,batchMasonry});
})(globalThis);
