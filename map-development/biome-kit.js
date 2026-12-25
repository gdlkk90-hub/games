/* Test-map art kit: seeded, batched, non-colliding biome scenery. */
(function(global){
'use strict';
const themes={
 crossroads:{style:'autumn',ground:[0x637d3d,0x9bb052],rim:[0x5d813d,0x9cb24e],stone:[0x9b9a8d,0x687779],accent:0xd78b39,soil:0x947049,plants:[0xbb552d,0xe3a03d,0xac6e28,0x426d37],sky:0x9dbcc6},
 triad:{style:'highland',ground:[0x78a744,0x9fc85c],rim:[0x6b9b42,0xa1c558],stone:[0x94a3a7,0x748d9a],accent:0x5cbbcc,soil:0x837657,plants:[0x2d693b,0x468841,0x6ca64b],sky:0x85b6c3},
 citadel:{style:'royal',ground:[0x8ca46a,0xbac09a],rim:[0x8da361,0xb9bd91],stone:[0xb3b4a6,0x8b99a1],accent:0x365f91,soil:0x95846a,plants:[0x3f773c,0x6c9a55,0x85a459],sky:0xa9bcc7},
 labyrinth:{style:'ruins',ground:[0x708044,0x959a62],rim:[0x6c8644,0x929e60],stone:[0xa5a18c,0x777f78],accent:0x8da750,soil:0x82755c,plants:[0x456940,0x5d8245,0x86a356],sky:0x9baea5},
 siege:{style:'siege',ground:[0x887b50,0xa59b5d],rim:[0x77784b,0xa09259],stone:[0x918d82,0x655e56],accent:0xa55232,soil:0x75543e,plants:[0x666f3b,0x7b8346,0x897a44],sky:0xb3a89a},
 bastions:{style:'desert',ground:[0xb98a55,0xe0b578],rim:[0xb7804d,0xd6a568],stone:[0xc18c62,0x995d45],accent:0xecbc66,soil:0xa15f41,plants:[0x697b49,0x8a964c,0x4c743f],sky:0xd6b891},
 crossing:{style:'river',ground:[0x79a74b,0xa6c56b],rim:[0x76a245,0xaecb61],stone:[0xa0a9a4,0x788c99],accent:0x45b9cf,soil:0x82745a,plants:[0x2c683f,0x4c854b,0x76ac58],sky:0x8fbfc7},
 convergence:{style:'arcane',ground:[0x555374,0x77769d],rim:[0x48495e,0x74738d],stone:[0x8387aa,0x4b506e],accent:0x83cbee,soil:0x454363,plants:[0x8061aa,0x5f98ba,0xa07bd6],sky:0x34364f},
 desert:{style:'desert',ground:[0xc19a63,0xe4bd7c],rim:[0xc1985e,0xdfb77a],stone:[0xc39468,0x98704e],accent:0x589e83,soil:0xa47549,plants:[0x658047,0x8b9f51,0x507440],sky:0xe0c5a1},
 abyss:{style:'abyss',ground:[0x453d56,0x655871],rim:[0x494052,0x685875],stone:[0x6f637b,0x393344],accent:0xb68afa,soil:0x383042,plants:[0x8263a6,0x5e4b7f,0xa17ac5],sky:0x18171f}
};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
const rng=seed=>{let s=seed>>>0;return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}};
function theme(id,accent){const t=themes[id]||themes.triad;return accent?{...t,accent}:t}
function tileColor(T,id,x,z,S,C,accent){
 const t=theme(id,accent),u=x/S,v=z/S,p=clamp(.49+.20*Math.sin(u*.26+v*.18)+.18*Math.cos(v*.42-u*.17)+.095*Math.sin(u*1.3+v*1.1));
 const c=new T.Color(t.ground[0]).lerp(new T.Color(t.ground[1]),p);
 if(id==='crossroads'){const patch=.5+.5*Math.sin(u*.78+Math.cos(v*.47)*1.9)*Math.cos(v*.63+Math.sin(u*.42));c.lerp(new T.Color(0xbdad68),clamp((patch-.65)*.75));}
 if(t.style==='royal'){const r=Math.max(Math.abs(u),Math.abs(v))/(C/2);c.lerp(new T.Color(0xb6b7a5),clamp((.24-r)*2.7)+.12*clamp((r-.87)*6))}
 if(t.style==='siege'){const q=Math.sin(u*.37+v*.2)*Math.cos(v*.33-u*.13);if(q>.54)c.lerp(new T.Color(0x514b3e),clamp((q-.54)*.64))}
 return c.multiplyScalar(.94+.09*(.5+.5*Math.sin(u*2.318+v*2.751)));
}
function makeBatches(T,parent,name,field=false){
 const cube=new T.BoxGeometry(1,1,1),rock=new T.IcosahedronGeometry(1,0),pine=new T.ConeGeometry(1,1,7,2),pillar=new T.CylinderGeometry(.82,1,1,7),crystal=new T.OctahedronGeometry(1,0),roof=new T.ConeGeometry(1,1,4);
 const blade=(()=>{const p=[];for(let k=0;k<5;k++){const a=k*1.2566+.2,x=Math.cos(a),z=Math.sin(a);p.push(-z*.065,0,x*.065,x*.34,.65+.26*Math.sin(k*1.7)**2,z*.34,z*.065,0,-x*.065)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();return g})();
 const leaf=(()=>{const p=[0,0,0,-.19,.10,.46,.24,.08,.48,-.19,.10,.46,0,-.11,1,.24,.08,.48];const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();return g})();
 const geo={cube,rock,pine,pillar,crystal,roof,blade,leaf},buckets=new Map(),obj=new T.Object3D(),group=new T.Group();group.name=name;parent.add(group);
 function add(kind,color,x,y,z,w,h,d,rotation=0,tilt=0,tile=-1,glow=false,shadow=true){
  const key=kind+'|'+Number(glow)+'|'+Number(shadow),b=buckets.get(key)||{kind,rows:[],glow,shadow};buckets.set(key,b);
  obj.position.set(x,y,z);obj.rotation.set(0,rotation,tilt);obj.scale.set(w,h,d);obj.updateMatrix();
  b.rows.push({tile,m:obj.matrix.clone(),color:new T.Color(color),hidden:false});
 }
 function finish(){const batches=[];for(const b of buckets.values()){
  const mat=new T.MeshStandardMaterial({color:0xffffff,roughness:.92,flatShading:true,side:T.DoubleSide,...(b.glow?{emissive:0xffffff,emissiveIntensity:.22}: {})});
  // Emissive is restrained and instance colour still carries the biome hue.
  if(b.glow){mat.emissive.set(b.rows[0].color);mat.emissiveIntensity=.32}
  const mesh=new T.InstancedMesh(geo[b.kind],mat,b.rows.length);mesh.name=name+' / '+b.kind+(b.glow?' glow':'');mesh.castShadow=b.shadow&&!field;mesh.receiveShadow=true;mesh.frustumCulled=!field;
  b.rows.forEach((p,i)=>{mesh.setMatrixAt(i,p.m);mesh.setColorAt(i,p.color)});mesh.instanceMatrix.needsUpdate=true;group.add(mesh);batches.push({mesh,rows:b.rows});
 }return batches}
 return {add,finish,group};
}
function fieldDressing(T,{parent,id,C,S,layout,height=()=>0,reverse=false,accent,floorOffset=.008*S}){
 const t=theme(id,accent),field=makeBatches(T,parent,id+' · Tile-aware biome detail',true),add=field.add,r= rng(24571+id.split('').reduce((s,c)=>s+c.charCodeAt(0),0)*173+C),R=(a,b)=>mix(a,b,r()),half=C*S/2;
 const permitted=layout?.buildable||new Set(Array.from({length:C*C},(_,i)=>i)),density=Math.min(1,1500/Math.max(1,permitted.size));
 for(let i=0;i<C*C;i++){
  const world=reverse?C*C-1-i:i;if(!permitted.has(world))continue;
  const x=(i%C+.5)*S-half,z=(Math.floor(i/C)+.5)*S-half,y=height(world)+floorOffset;
  const u=x/S,v=z/S,patch=clamp(.53+.25*Math.sin(u*.33+v*.21)+.20*Math.cos(v*.37-u*.18)),stone=t.style==='desert'||t.style==='arcane'||t.style==='abyss'||t.style==='royal'||t.style==='ruins'||t.style==='siege';
  if(r()<density*(.58+patch*.33)){
   const n=C<=41&&r()<.25?2:1;
   for(let k=0;k<n;k++){const px=x+R(-.21,.21)*S,pz=z+R(-.21,.21)*S,h=R(.014,.045)*S,c=tileColor(T,id,px,pz,S,C,accent).multiplyScalar(R(.83,1.16));
    add('cube',c,px,y+h*.47,pz,R(.20,.50)*S,h,R(.18,.48)*S,stone?R(-.04,.04):R(-.12,.12),0,i,false,false)}
  }
  if(r()<density*(.24+patch*.37)){
   const px=x+R(-.32,.32)*S,pz=z+R(-.32,.32)*S;
   if(t.style==='arcane'||t.style==='abyss'){const h=R(.04,.12)*S;add('crystal',r()<.20?t.accent:t.stone[0],px,y+h*.55,pz,h*.42,h,h*.40,R(0,6.28),R(-.2,.2),i,false,false)}
   else if(t.style==='desert'||t.style==='royal'||t.style==='siege'||t.style==='ruins'){const s=R(.055,.135)*S;add('rock',r()<.45?t.stone[0]:t.stone[1],px,y+s*.30,pz,s,s*.55,s*.78,R(0,6.28),0,i,false,false);if(t.style==='desert'&&r()<.35)add('blade',t.plants[1],px+.13*S,y,pz,.14*S,.10*S,.14*S,R(0,6.28),0,i,false,false)}
   else add('blade',t.plants[Math.floor(r()*t.plants.length)],px,y,pz,R(.15,.27)*S,R(.12,.24)*S,R(.14,.25)*S,R(0,6.28),0,i,false,false);
  }
  if(id==='crossroads'){
   const cluster=.5+.5*Math.sin(u*.39+Math.cos(v*.28)*2.1)*Math.cos(v*.37-Math.sin(u*.27)*1.8);
   if(r()<.035+cluster*.045){const h=R(.19,.30)*S,colour=r()<.42?0xaab14e:0x628341;for(let k=0;k<3;k++)add('rock',new T.Color(colour).multiplyScalar(.87+k*.10),x+(k-1)*.12*S,y+h*.53,z+(k%2-.5)*.10*S,h*.76,h*.62,h*.68,R(0,6.28),0,i,false,false);}
   if(r()<.11+cluster*.19){
    const px=x+R(-.18,.18)*S,pz=z+R(-.18,.18)*S;
    if(r()<.36){const h=R(.14,.30)*S;add('rock',t.stone[Math.floor(r()*t.stone.length)],px,y+h*.30,pz,h*.90,h*.63,h*.70,R(0,6.28),0,i,false,false);add('blade',t.plants[3],px+.12*S,y,pz-.10*S,.18*S,.20*S,.18*S,1,0,i,false,false)}
    else{const h=R(.15,.30)*S;for(let k=0;k<3;k++)add('blade',k%2?t.plants[3]:0x829847,px+R(-.10,.10)*S,y,pz+R(-.10,.10)*S,.20*S,h*R(.7,1.1),.20*S,R(0,6.28),0,i,false,false);if(r()<.37)add('rock',t.plants[1],px,y+h*.45,pz,.10*S,.065*S,.10*S,R(0,6.28),0,i,false,false)}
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
 const band=extent-half,scale=Math.max(1,Math.sqrt(C/31)),target=limit??(id==='crossroads'?235:Math.min(220,Math.round(115*scale)));
 const ok=(x,z,p=0)=>Math.max(Math.abs(x),Math.abs(z))>half+S*.65+p&&Math.max(Math.abs(x),Math.abs(z))<extent-S*.35&&clear(x,z,p)&&land(x,z);
 function tree(x,z,y,q){const h=S*q,ry=R(0,6.28);
  add('pillar',0x795438,x,y+h*.29,z,h*.11,h*.60,h*.11,ry);
  if(t.style==='autumn'&&r()<.8){const co=pick(t.plants);for(let k=0;k<3;k++){const s=h*(k===0?.46:.31);add('rock',new T.Color(co).multiplyScalar(.90+k*.08),x+Math.cos(ry+k*2.4)*h*.19,y+h*(.57+k*.09),z+Math.sin(ry+k*2.4)*h*.19,s,s*.90,s,ry+k*.8)}}
  else{for(let k=0;k<3;k++){const w=h*(.35-k*.085),l=h*(.43-k*.07);add('pine',t.plants[Math.min(k,t.plants.length-1)],x,y+h*(.40+k*.21),z,w,l,w,ry+k*.31)}}
 }
 function palm(x,z,y,q){const h=S*q,ry=R(0,6.28);add('pillar',0xa17b51,x,y+h*.5,z,h*.105,h,h*.105,ry,.04);for(let k=0;k<7;k++)add('leaf',pick(t.plants),x,y+h*.97,z,h*.70,h*.52,h*.69,ry+k*.897,0,-1,false,true);add('rock',0xa58045,x,y+h*.99,z,h*.12,h*.11,h*.12,ry)}
 function cactus(x,z,y,q){const h=S*q,ry=R(0,6.28);add('pillar',t.plants[0],x,y+h*.45,z,h*.17,h*.9,h*.17,ry);for(const s of [-1,1]){const dx=Math.cos(ry)*s*h*.16,dz=Math.sin(ry)*s*h*.16;add('pillar',t.plants[1],x+dx,y+h*.53,z+dz,h*.10,h*.36,h*.10,ry);add('cube',t.plants[0],x+dx*.5,y+h*.35,z+dz*.5,h*.20,h*.12,h*.12,-ry)}}
 function rubble(x,z,y,q){const h=S*q;for(let k=0;k<3;k++){const s=h*R(.24,.50),px=x+R(-.28,.28)*h,pz=z+R(-.28,.28)*h;add(k===0?'rock':'cube',pick(t.stone),px,y+s*.30,pz,s,s*.63,s*.82,R(-.5,.5))}}
 function crystal(x,z,y,q){const h=S*q;for(let k=0;k<3;k++){const v=h*(k===0?1:R(.36,.65));add('crystal',k===0?t.accent:pick(t.plants),x+R(-.25,.25)*h,y+v*.53,z+R(-.25,.25)*h,v*.40,v,v*.38,R(0,6.28),R(-.22,.22),-1,k===0)}}
 function ruin(x,z,y,q){const h=S*q,rot=R(-.12,.12);add('cube',t.stone[1],x,y+.13*h,z,h*1.06,h*.25,h*.90,rot);
  const n=Math.floor(R(2,5));for(let k=0;k<n;k++)add('cube',pick(t.stone),x+R(-.05,.05)*h,y+h*.25+k*h*.24,z,h*.56,h*.24,h*.55,rot);
  add('cube',t.accent,x,y+h*.25+n*h*.24-.035*h,z,h*.60,h*.05,h*.60,rot);
  rubble(x+h*.70,z,y,q*.55);
 }
 function tent(x,z,y,q){const h=S*q,rot=R(0,6.28);add('cube',0x746044,x,y+h*.25,z,h*.76,h*.50,h*.74,rot);add('roof',t.accent,x,y+h*.70,z,h*.63,h*.54,h*.63,rot+Math.PI/4);add('cube',0x9a744a,x+h*.72,y+h*.14,z,h*.32,h*.28,h*.33,rot)}
 for(let attempts=0;attempts<target*29&&placed.length<target;attempts++){
  const x=R(-extent,extent),z=R(-extent,extent),q=(id==='crossroads'?R(1.10,2.35):R(.65,1.55))*scale,rad=S*q*(id==='crossroads'?.38:.32);
  if(!ok(x,z,rad)||placed.some(p=>Math.hypot(x-p.x,z-p.z)<rad+p.rad))continue;
  const y=height(x,z);if(!Number.isFinite(y)||Math.abs(height(x+rad*.55,z)-y)>S*.70||Math.abs(height(x,z+rad*.55)-y)>S*.70)continue;
  const p=.5+.30*Math.sin(x/(S*4)+z/(S*5))+.18*Math.cos(z/(S*3)-x/(S*4));if(r()>clamp(.68+.40*p))continue;
  placed.push({x,z,rad});const f=r();
  if(t.style==='arcane'||t.style==='abyss'){if(f<.62)crystal(x,z,y,q);else if(f<.8)ruin(x,z,y,q*.85);else rubble(x,z,y,q)}
  else if(t.style==='desert'){if(f<.23)cactus(x,z,y,q);else if(f<.35)palm(x,z,y,q);else if(f<.45)ruin(x,z,y,q*.75);else rubble(x,z,y,q)}
  else if(t.style==='ruins'){if(f<.24)ruin(x,z,y,q);else if(f<.69)tree(x,z,y,q);else rubble(x,z,y,q)}
  else if(t.style==='siege'){if(f<.16)tent(x,z,y,q);else if(f<.41)ruin(x,z,y,q*.75);else if(f<.60)tree(x,z,y,q*.76);else rubble(x,z,y,q)}
  else if(f<(t.style==='royal'?.68:.77))tree(x,z,y,q);else rubble(x,z,y,q);
 }
 // Decorative fortifications live outside the playable square, with
 // intentional openings for every existing entrance and keep.
 if(t.style==='royal')for(let side=0;side<4;side++){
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
 const tinyTarget=Math.min(1050,Math.round(640*scale));
 for(let k=0,done=0;k<tinyTarget*12&&done<tinyTarget;k++){
  const x=R(-extent,extent),z=R(-extent,extent);if(!ok(x,z,S*.12))continue;const y=height(x,z),w=R(.12,.42)*S,h=R(.035,.11)*S;
  if(Math.abs(height(x+w*.47,z)-y)>S*.22||Math.abs(height(x,z+w*.47)-y)>S*.22)continue;done++;
  if(r()<.65)add('cube',new T.Color(pick(t.rim)).multiplyScalar(R(.85,1.12)),x,y+h*.47,z,w,h,R(.15,.45)*S,R(-.07,.07),0,-1,false,false);
  else if(['arcane','abyss','desert','siege'].includes(t.style))add('rock',pick(t.stone),x,y+h*.5,z,w*.44,h,w*.50,R(0,6.28),0,-1,false,false);
  else add('blade',pick(t.plants),x,y,z,w*.72,R(.11,.23)*S,w*.72,R(0,6.28),0,-1,false,false);
 }
 return {group:B.group,batches:B.finish()};
}
function rim(T,{parent,id,C,S,layout,clear=()=>true,terrainClear=clear,accent,bandTiles,river=false}){
 const t=theme(id,accent),half=C*S/2,band=(bandTiles??Math.max(7,Math.ceil(C*.115)))*S,extent=half+band,
  sub=C<=41?2:1,step=S/sub,n=C*sub,margin=Math.round(band/step),low=-S*2.9,group=new T.Group();group.name=id+' · Square layered terrain';parent.add(group);
 const data=new Map(),key=(i,j)=>i+','+j,at=(i,j)=>data.get(key(i,j)),p=[],co=[],r=rng(8217+C*101+id.charCodeAt(1)),R=(a,b)=>mix(a,b,r());
 const arc=t.style==='arcane',pond=t.style==='highland',cross=id==='crossroads',crossCaves=cross?(layout?.caves||[]).map(l=>({nx:Math.sin(l.rotation),nz:Math.cos(l.rotation)})):[];
 // Original block-cut woodland hills for Crossroads. Every grass cap and
 // stone riser is axis-aligned; the tunnel is a genuine rectangular void.
 const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
 function caveLocal(x,z){for(const {nx,nz} of crossCaves){const out=(x*nx+z*nz-half)/S,lat=(x*nz-z*nx)/S;if(out>=0&&out<band/S+.1&&Math.abs(lat)<8.5)return {out,lat};}return null}
 function hillRelief(x,z){
  if(!cross)return 0;let height=0;
  for(const {nx,nz} of crossCaves){
   const out=(x*nx+z*nz-half)/S,lat=(x*nz-z*nx)/S;
   if(out<=0||out>=band/S||Math.abs(lat)>half/S+2.8)continue;
   const fade=smooth(0,.85,out)*(1-smooth(9.4,band/S,out));
   // Superelliptic rectangular terraces, with offsets and side knolls to
   // keep the silhouette natural without any smooth/rounded dome.
   const blockHill=(u,v,a,b,h)=>{const du=Math.abs((lat-u)/a),dv=Math.abs((out-v)/b),q=Math.pow(Math.pow(du,5)+Math.pow(dv,5),.2);return h*clamp(1-q*q*.80)};
   const crown=blockHill(-.35,5.35,6.9,4.8,4.25);
   const shoulder=blockHill(5.4,5.8,4.5,3.65,2.35);
   const knolls=Math.max(blockHill(-12.2,5.9,4.7,3.25,1.75),blockHill(14.5,5.9,4.25,3.15,1.65));
   let h=Math.max(crown,shoulder,knolls)*fade;
   // A square cliff-face at the entrance, with a grass-roofed rectangular
   // tunnel 3 cells wide and 2.5 cells high below the solid hillside.
   if(out<1.5&&Math.abs(lat)<3.5)h=0;
   if(out>=1.5&&out<6.5&&Math.abs(lat)<3.0)h=Math.max(h,3.50);
   height=Math.max(height,S*h);
  }return height;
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
  if(cross){
   const foothill=S*(.28+.91*noise)*Math.sin(Math.PI*bandT)*clamp((d-step*.35)/(1.8*S));
   h=Math.round(Math.max(foothill,hillRelief(x,z))/(S*.50))*S*.50;
  }
  if(!terrainClear(x,z,S*(cross?.15:.35)))h=0;
  const cave=cross?caveLocal(x,z):null;
  const tunnel=!!(cave&&cave.out>=1.5&&cave.out<6.5&&Math.abs(cave.lat)<1.5&&h>=3*S);
  const apron=!!(cave&&cave.out<1.5&&Math.abs(cave.lat)<1.5);
  const portal=!!(cave&&cave.out>=1.5&&cave.out<3.0&&Math.abs(cave.lat)<3.4);
  const water=waterAt(x,z)||pondAt(x,z);if(water)h=-S*.68;
  data.set(key(i,j),{i,j,x,z,h,water,tunnel,apron,portal});
 }
 function tri(a,b,c,color){p.push(...a,...b,...c);for(let k=0;k<3;k++)co.push(color.r,color.g,color.b)}
 function quad(a,b,c,d,color){tri(a,b,c,color);tri(a,c,d,color)}
 const color=(c,f=1)=>new T.Color(c).multiplyScalar(f);
 function wall(c,x0,z0,x1,z1,bottom){
  const top=c.h,drop=top-bottom;if(drop<=.002)return;
  const hillStep=cross&&bottom>=-.01*S;
  if(hillStep){
   // Grass-and-earth risers plus individually coloured square stone courses.
   const cap=Math.max(bottom,top-S*.15),earth=Math.max(bottom,top-S*.50);
   if(top>cap)quad([x0,top,z0],[x1,top,z1],[x1,cap,z1],[x0,cap,z0],color(0x71963f,R(.93,1.07)));
   if(cap>earth)quad([x0,cap,z0],[x1,cap,z1],[x1,earth,z1],[x0,earth,z0],color(c.portal?0x8b795d:0x8d7950,R(.90,1.08)));
   for(let y=earth;y>bottom+.001;y-=S*.5){const b=Math.max(bottom,y-S*.5),col=c.portal?[0x8c9591,0x78817d,0x969b90][Math.floor(R(0,3))]:[0x6e7859,0x817b60,0x89836b][Math.floor(R(0,3))];quad([x0,y,z0],[x1,y,z1],[x1,b,z1],[x0,b,z0],color(col,R(.92,1.08)))}
   return;
  }
  const layers=[[top,t.rim[0]],[Math.max(bottom,top-.16*S),t.soil],[Math.max(bottom,top-.45*S),t.stone[0]],[Math.max(bottom,top-1.2*S),t.stone[1]],[bottom,t.stone[1]]];
  for(let k=0;k<layers.length-1;k++){const a=layers[k],b=layers[k+1];if(a[0]-b[0]<.001)continue;quad([x0,a[0],z0],[x1,a[0],z1],[x1,b[0],z1],[x0,b[0],z0],color(c.water?t.stone[1]:a[1],R(.92,1.08)))}
 }
 const poolP=[],poolC=[],ceiling=2.5*S;
 function tunnelWall(x0,z0,x1,z1,top=ceiling,back=false){
  for(let y=0;y<top-.001;y+=S*.50){const u=Math.min(top,y+S*.50),c=back?0x26312c:[0x5d6560,0x69736b,0x778076,0x535d56][Math.floor(R(0,4))];quad([x0,u,z0],[x1,u,z1],[x1,y,z1],[x0,y,z0],color(c,R(.85,1.05)))}
 }

 for(const c of data.values()){
  const {i,j,x,z,h}=c,l=x-step/2,u=x+step/2,b=z-step/2,e=z+step/2,c0=new T.Color(t.rim[0]).lerp(new T.Color(t.rim[1]),clamp(.50+.22*Math.sin(x/S*.34+z/S*.23)+.17*Math.cos(z/S*.43-x/S*.22))).multiplyScalar(R(.94,1.04));
  if(cross){const lush=clamp(.26+.15*Math.sin(x/S*.64+z/S*.83)+.13*Math.cos(z/S*.52-x/S*.43)+h/S*.035);c0.lerp(new T.Color(0x91aa52),lush);}
  quad([l,h,b],[l,h,e],[u,h,e],[u,h,b],c.water?color(t.stone[1]):c0);
  if(c.tunnel){
   // Separate floor and underside leave a true hollow cavity. Only the
   // upper interval is occupied by the roof blocks.
   const dim=R(.76,1.0);
   quad([l,.025*S,b],[l,.025*S,e],[u,.025*S,e],[u,.025*S,b],color(0x454c43,dim));
   quad([l,ceiling,b],[u,ceiling,b],[u,ceiling,e],[l,ceiling,e],color(0x3d4942,dim));
  }else if(c.apron){
   quad([l,.025*S,b],[l,.025*S,e],[u,.025*S,e],[u,.025*S,b],color(0x9d926e,R(.91,1.06)));
  }
  if(c.water&&pond&&!river){const wy=-S*.10,cw=new T.Color(0x48aec5).multiplyScalar(R(.91,1.08));poolP.push(l,wy,b,l,wy,e,u,wy,e,l,wy,b,u,wy,e,u,wy,b);for(let k=0;k<6;k++)poolC.push(cw.r,cw.g,cw.b);if(!at(i+1,j)&&x>half){poolP.push(u,wy,b,u,low,e,u,wy,e,u,wy,b,u,low,b,u,low,e);for(let k=0;k<6;k++)poolC.push(cw.r,cw.g,cw.b)}}
  for(const [di,dj,x0,z0,x1,z1] of [[-1,0,l,e,l,b],[1,0,u,b,u,e],[0,-1,l,b,u,b],[0,1,u,e,l,e]]){
   const q=at(i+di,j+dj),inside=i+di>=0&&i+di<n&&j+dj>=0&&j+dj<n;
   const bottom=q?q.h:inside?0:low,faceBottom=c.tunnel?Math.max(ceiling,bottom):bottom;
   if(faceBottom<h)wall(c,x0,z0,x1,z1,faceBottom);
   // An ordinary hillside column beside a tunnel exposes an interior stone
   // wall below the hollow roof, including the dark rear face of the tunnel.
   if(!c.tunnel&&q?.tunnel&&h>.02*S){const back=!c.portal&&!!caveLocal(x,z)&&caveLocal(x,z).out>=6.5;tunnelWall(x0,z0,x1,z1,Math.min(h,ceiling),back)}
  }
 }
 function surface(pos,colors,name,water=false){if(!pos.length)return;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:water?.36:.94,flatShading:true,side:T.DoubleSide,...(water?{metalness:.08,emissive:0x1c6572,emissiveIntensity:.12}:{})}));m.name=name;m.castShadow=!water;m.receiveShadow=true;group.add(m)}
 surface(p,co,id+' · Layered block relief');surface(poolP,poolC,'Highland creek and waterfall',true);
 const cell=(x,z)=>at(Math.floor((x+half)/step),Math.floor((z+half)/step)),height=(x,z)=>cell(x,z)?.h??0,land=(x,z)=>!!cell(x,z)&&!cell(x,z).water;
 props(T,{parent:group,id,C,S,half,extent,height,clear,land,accent});
 return {group,height,extent,land,tick(){}};
}
function ruinDressing(T,{parent,id,C,S,layout,height=()=>0,accent}){
 if(!layout?.ruins?.size)return;
 const B=makeBatches(T,parent,id+' · Existing ruin decoration'),r=rng(543+C),t=theme(id,accent),half=C*S/2;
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
global.AetherisBiomeKit=Object.freeze({theme,tileColor,fieldDressing,rim,props,ruinDressing,batchMasonry});
})(globalThis);
