function createTerrain(THREE,renderer,staticGroup,unitBox,cylinder,mat,meshPart,box,tileWidth,tileDepth,extra={}){
  const scene=globalThis.AetherisTestScene,layout=mapLayouts[mapId],options={parent:staticGroup,C,S,layout,mapId};
  let test;
  if(abyssActive()&&!['bastions','crossing','convergence'].includes(mapId))test=scene.buildAbyssTestScene(THREE,{...options,halfField:tileWidth/2,depth:abyssTier,kitModule:extra.kitModule,camera:extra.camera});
  else if(mapId==='frontier')test=scene.buildForestTestScene(THREE,{...options,half:tileWidth/2,rotation:layout.keepRotation??0,count:C,gridVisible:true});
  else if(mapId==='bastions')test=scene.buildBastionTestScene(THREE,options);
  else if(mapId==='crossing')test=scene.buildCrossingTestScene(THREE,options);
  else test=scene.buildTacticalTestScene(THREE,{...options,active:i=>mapId!=='convergence'||convergencePortalActive(i)});
  return ()=>test.tick(performance.now());
}

function createOuterRealm(T,parent,{halfField,worldHalf,landHeight,clearOfEndpoints,riverClear,layout,integratedRidge}){
 const abyss=abyssActive(),desert=mapId==='bastions',arcane=mapId==='convergence',ruins=mapId==='labyrinth'||mapId==='siege',crossing=mapId==='crossing';
 const palette=abyss?[abyssArtTheme().stone,abyssArtTheme().rock,abyssArtTheme().glow]:desert?[0xc3a16b,0x986039,0xc4aa85]:arcane?[0x61576d,0x35303f,0x9a83c1]:ruins?[0x62665e,0x40453e,0x909d8c]:[0x627e48,0x69533f,0xa6b9b4];
 const top=new T.Color(palette[0]),stone=new T.Color(palette[1]),fog=new T.Color(palette[2]),border=worldHalf-halfField;
 const u=S,group=new T.Group();parent.add(group);let seed=613+C*31+(abyss?abyssTier*117:0);const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296},R=(a,b)=>a+(b-a)*rnd();
 const fragments=[],clouds=[],time={value:0};
 const material=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.96,side:T.DoubleSide});
 function surface(p,col){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();const o=new T.Mesh(g,material);o.userData.portalDynamic=true;o.receiveShadow=true;return o}
 function tri(p,col,a,b,c,color){p.push(...a,...b,...c);for(let i=0;i<3;i++)col.push(color.r,color.g,color.b)}
 // Keep hills well clear of every endpoint, riverbank, and the existing desert city.
 const endpoint=(x,z,r)=>{if(!clearOfEndpoints(x,z,r))return false;for(const l of [...lanes,...(layout.caves||[])])for(const i of [l.entry,l.exit]){if(i==null)continue;const [a,b]=center(i);if(Math.hypot(x-(a-WX),z-(b-WY))<r+3.2*u)return false}return true};
 const sites=[];
 const ridgeHeight=integratedRidge;
 if(!ridgeHeight&&!desert)for(let side=0;side<4;side++)for(let k=0;k<3;k++){
  if(desert&&side===2)continue;const t=(k-1)*halfField*.68+R(-.1,.1)*halfField,d=halfField+border*.55,r=Math.min(border*.30,u*R(2.0,3.5)),x=side===0?t:side===1?d:side===2?-t:-d,z=side===0?-d:side===1?t:side===2?d:-t;
  if(r<u*.8||!endpoint(x,z,r)||(!abyss&&!arcane&&!riverClear(x,z,r+u*.5)))continue;
  if(desert&&Math.abs(x)<localCanyonLimit(z,r))continue;
  if(sites.some(s=>Math.hypot(s.x-x,s.z-z)<s.r+r+u))continue;sites.push({x,z,r});
  const p=[],col=[],rows=[],n=16,h=r*R(.65,1.2)*(desert?1.05:1);
  for(let j=0;j<=4;j++){const t=j/4,ring=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2,rr=(1-t*.93)*(1+.12*Math.sin(a*5+x/u)+.07*Math.sin(a*7+z/u)),xx=x+Math.cos(a)*r*rr,zz=z+Math.sin(a)*r*rr;ring.push([xx,landHeight(xx,zz)-.8+Math.sin(t*Math.PI/2)*h*(.9+.1*Math.sin(a*3+t*4)),zz])}rows.push(ring)}
  for(let j=0;j<4;j++)for(let i=0;i<n;i++){const k=(i+1)%n,c=top.clone().lerp(stone,j*.13+R(.04,.20)).multiplyScalar(R(.84,1.13));tri(p,col,rows[j][i],rows[j+1][i],rows[j][k],c);tri(p,col,rows[j][k],rows[j+1][i],rows[j+1][k],c)}
  for(let i=0;i<n;i++)tri(p,col,rows[4][i],[x,landHeight(x,z)+h*.93,z],rows[4][(i+1)%n],stone.clone().lerp(top,.55));const o=surface(p,col);o.castShadow=true;group.add(o);
 }
 function localCanyonLimit(z,r){return 9*u+r+80}
 // Permanent detached cliff chips on every map, with closely grouped small shards.
 const count=desert?12:abyss||arcane?8:6;
 for(let k=0;k<count;k++){const a=(k+.25)/count*Math.PI*2+R(-.12,.12),dx=Math.cos(a),dz=Math.sin(a),r=worldHalf/Math.max(Math.abs(dx),Math.abs(dz));
 const normal=!abyss&&!arcane,clusterShift=R(-.65,.65)*u;
 for(let j=0;j<3;j++){
 const w=u*(desert?1.9:1)*(j===0?R(1.55,2.8):j===1?R(.72,1.25):R(.35,.75)),dist=r+(j===0?2.1:2.5+j*.85)*u+w*.65;
 const tangent=clusterShift+(j===0?0:(j%2?1:-1)*(1.2+j*.35)*u),x=dx*dist-dz*tangent,z=dz*dist+dx*tangent;
 // Clamp the whole slab beyond the island edge, including irregular edge variation.
 const bound=worldHalf+u*1.25+w*.65,adjust=Math.max(1,bound/Math.max(Math.abs(x),Math.abs(z))),xx=x*adjust,zz=z*adjust;
 const p=[],col=[],rows=[],n=9,h=w*R(.65,1.3);
 for(let q=0;q<4;q++){let row=[];for(let t=0;t<n;t++){let angle=t/n*6.283,rr=[1,.98,.76,.38][q]*R(.84,1.14);row.push([Math.cos(angle)*w*.5*rr,-[0,.14,.52,.87][q]*h+R(-.055,.055)*h,Math.sin(angle)*w*.47*rr])}rows.push(row)}
 for(let t=0;t<n;t++){let m=(t+1)%n;tri(p,col,[0,.045*h,0],rows[0][m],rows[0][t],top.clone().multiplyScalar(R(.87,1.08)));for(let q=0;q<3;q++){const cc=(q===0&&normal?top.clone().lerp(stone,desert?.48:.66):stone.clone()).multiplyScalar(R(.76,1.12));tri(p,col,rows[q][t],rows[q+1][t],rows[q][m],cc);tri(p,col,rows[q][m],rows[q+1][t],rows[q+1][m],cc)}tri(p,col,[0,-h,0],rows[3][t],rows[3][m],stone)}
 const o=surface(p,col),y=-(desert?2.4:1.1)*u-R(0,1.65)*u-j*u*.7;o.position.set(xx,y,zz);group.add(o);fragments.push({o,y,phase:R(0,6.28),amp:u*R(.06,.19),speed:R(.10,.23),yaw:R(0,6.28),primary:j===0});
 }}
 // Shared noise shader on world-space horizontal fog wisps, safely below the playing surface.
 const fogMat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{time,tint:{value:fog},strength:{value:abyss?.35:arcane?.17:desert?.12:.13}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 v;uniform float time;uniform vec3 tint;uniform float strength;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
 float fbm(vec2 p){float n=0.,a=.5;for(int i=0;i<4;i++){n+=a*noise(p);p=p*2.03+vec2(13.1,7.7);a*=.5;}return n;}
 void main(){vec2 p=(v-.5)*2.;float mask=pow(max(0.,1.-dot(p,p)),1.7);float n=fbm(v*vec2(6.,3.)+vec2(time*.035,-time*.018));float w=smoothstep(.28,.76,n);gl_FragColor=vec4(tint*(.38+w*.34),mask*w*strength);
 #include <colorspace_fragment>
 }`});
 for(let k=0;k<(abyss||arcane?16:10);k++){const a=k*2.39996,dx=Math.cos(a),dz=Math.sin(a),r=(worldHalf+2.5*u)/Math.max(Math.abs(dx),Math.abs(dz))+R(0,4)*u,x=dx*r,z=dz*r,y=-u*R(1.8,5.5)-(desert?100:0),o=new T.Mesh(new T.PlaneGeometry(u*R(5,10),u*R(3,6)),fogMat);o.rotation.x=-Math.PI/2;o.position.set(x,y,z);o.userData.portalDynamic=true;group.add(o);clouds.push({o,x,z,phase:R(0,6.28)})}
 // Leafless trunks only for Abyssal terrain; ordinary maps retain their existing vegetation.
 if(abyss&&!desert&&!arcane){const bark=new T.MeshStandardMaterial({color:0x493e50,roughness:1,flatShading:true});const V=(x,y,z)=>new T.Vector3(x,y,z);for(let side=0;side<4;side++)for(let j=0;j<2;j++){const t=(j?1:-1)*halfField*.45,d=halfField+border*.26,x=side===0?t:side===1?d:side===2?-t:-d,z=side===0?-d:side===1?t:side===2?d:-t;if(!endpoint(x,z,u)||sites.some(s=>Math.hypot(s.x-x,s.z-z)<s.r+u))continue;const g=new T.Group();g.position.set(x,landHeight(x,z),z);g.rotation.y=R(0,6.28);g.scale.setScalar(u*.43);group.add(g);function limb(a,b,r1,r2){const v=b.clone().sub(a),m=new T.Mesh(new T.CylinderGeometry(r2,r1,v.length(),5),bark);m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());m.castShadow=true;g.add(m)}limb(V(0,0,0),V(.2,2,0),.3,.19);limb(V(.2,2,0),V(-.2,4.6,.1),.19,.025);for(let k=0;k<5;k++){const a=k*1.256,y=R(1.4,3.2),b=V(Math.cos(a)*.8,y+.5,Math.sin(a)*.8);limb(V(0,y,0),b,.12,.065);limb(b,V(b.x*1.6,y+1.5,b.z*1.6),.065,.012)}}}
 return ()=>{const s=performance.now()*.001;time.value=s;const detail=graphicsSettings().scenery;for(let i=0;i<fragments.length;i++){const f=fragments[i];f.o.visible=f.primary||i%3===1&&detail>=.65||detail>=1;f.o.position.y=f.y+Math.sin(s*f.speed+f.phase)*f.amp;f.o.rotation.y=f.yaw+Math.sin(s*.08+f.phase)*.10;f.o.rotation.z=Math.sin(s*.12+f.phase)*.035}for(let i=0;i<clouds.length;i++){const p=clouds[i];p.o.visible=detail>.35&&i<Math.ceil(clouds.length*detail);p.o.position.x=p.x+Math.sin(s*.06+p.phase)*u*.5;p.o.position.z=p.z+Math.cos(s*.05+p.phase)*u*.4}};
}

function buildIntegratedAbyssTop(T,parent,options){return globalThis.AetherisWorld.buildIntegratedAbyssTop(T,parent,options)}

 function buildAbyssV13Fissures(T,parent,{half,edge,unit,landHeight,clear,rim,low,base,accent,seed}){
 const scale=unit/2,count=Math.max(4,Math.ceil(half/unit/5));let state=seed>>>0;const rnd=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296},R=(a,b)=>a+(b-a)*rnd();
 function safe(x,z,p){const d=Math.max(Math.abs(x),Math.abs(z));return d>half+Math.max(p*scale,.8*scale)&&d<edge-2*scale&&clear(x,z,p*scale)}
// Fractured stone: black seam, hot irregular core and graded violet spill.
const layers={seam:{p:[],uv:[]},spill:{p:[],uv:[]},core:{p:[],uv:[]}};
const up=new T.Vector3(0,1,0),violet=new T.Color(accent);
function strip(layer,a,b,w1,w2,n,offset){const v=new T.Vector3(...b).sub(new T.Vector3(...a));if(v.lengthSq()<1e-8)return;const s=v.cross(n).normalize();const p=(q,w,sign)=>[q[0]+s.x*w*sign+n.x*offset*scale,q[1]+s.y*w*sign+n.y*offset*scale,q[2]+s.z*w*sign+n.z*offset*scale];layer.p.push(...p(a,w1,-1),...p(b,w2,-1),...p(a,w1,1),...p(a,w1,1),...p(b,w2,-1),...p(b,w2,1));layer.uv.push(0,0,0,1,1,0,1,0,0,1,1,1)}
function crack(pts,width,n){const widths=pts.map((_,k)=>width*scale*(.65+.65*rnd())*(.35+.65*Math.sin(Math.PI*(k+.5)/pts.length)));for(let k=1;k<pts.length;k++){const a=pts[k-1],b=pts[k],w=widths[k-1],v=widths[k];strip(layers.seam,a,b,w*2.5,v*2.5,n,0);strip(layers.spill,a,b,w*10,v*10,n,.012);strip(layers.core,a,b,w,v,n,.022)}}
function groundCrack(x,z,dx,dz,length,width,branch=true){let pts=[];for(let k=0;k<=Math.ceil(length/.43);k++){if(!safe(x,z,.45))break;pts.push([x,landHeight(x,z)+.065*scale,z]);x+=(dx*.43+R(-.19,.19))*scale;z+=(dz*.43+R(-.19,.19))*scale}if(pts.length<2)return;crack(pts,width,up);if(branch&&pts.length>5){for(const sign of [-1,1]){const p=pts[Math.floor(pts.length*R(.3,.65))];groundCrack(p[0],p[2],dx*.35-dz*.8*sign,dz*.35+dx*.8*sign,length*.38,width*.43,false)}}}
for(let side=0;side<4;side++)for(let k=0;k<count;k++){const t=-half+7*scale+k*(half*2-14*scale)/(count-1)+R(-3,3)*scale,d=half+(edge-half)*R(.25,.62),x=side===0?t:side===1?d:side===2?-t:-d,z=side===0?-d:side===1?t:side===2?d:-t;groundCrack(x,z,side%2?R(-.4,.4):R(.7,1),side%2?R(.7,1):R(-.4,.4),R(6,11),R(.07,.13))}
for(let i=0;i<rim.length;i++){if(rnd()>.19)continue;const j=(i+1)%rim.length,a=new T.Vector3(rim[i][0],base,rim[i][1]),b=new T.Vector3(rim[j][0],base,rim[j][1]),d=new T.Vector3(...low[i]);const n=b.clone().sub(a).cross(d.clone().sub(a)).normalize();if(n.dot(new T.Vector3(a.x,0,a.z))<0)n.negate();const point=(s,t)=>a.clone().multiplyScalar(1-s-t).addScaledVector(b,s).addScaledVector(d,t).addScaledVector(n,.09*scale).toArray();const pts=[];for(let k=0;k<13;k++){let t=.015+k*.073;pts.push(point(Math.min(.97-t,.10+rnd()*.28),t))}crack(pts,R(.09,.18),n);crack([pts[3],point(.045,.35),point(.09,.48),point(.025,.62)],.06,n);if(i%3===0){let x=rim[i][0]*.94,z=rim[i][1]*.94;groundCrack(x,z,-Math.sign(x)*.45,-Math.sign(z)*.45,5,.10)}}
const fissureGroup=new T.Group();parent.add(fissureGroup);
function fissureMesh(layer,m,order){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(layer.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(layer.uv,2));const o=new T.Mesh(g,m);o.renderOrder=order;o.userData.portalDynamic=true;fissureGroup.add(o);return o}
fissureMesh(layers.seam,new T.MeshBasicMaterial({color:0x180b21,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1}),1);
const haloMat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{tint:{value:violet},strength:{value:.65}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform vec3 tint;uniform float strength;void main(){float d=abs(v.x-.5)*2.;float a=exp(-d*d*8.)*(1.-smoothstep(.65,1.,d));gl_FragColor=vec4(tint,a*strength);}'});
const haloMesh=fissureMesh(layers.spill,haloMat,2);haloMesh.onBeforeRender=()=>{haloMat.uniforms.strength.value=.62+.08*Math.sin(performance.now()*.0008)};
const coreMat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{tint:{value:violet}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform vec3 tint;void main(){float d=abs(v.x-.5)*2.;vec3 c=mix(tint*1.4,vec3(.96,.72,1.),pow(1.-d,2.));gl_FragColor=vec4(c,1.);}'});
fissureMesh(layers.core,coreMat,3);
}
function buildAbyssV12Stairs(T,parent,{half,edge,unit,landHeight,clear,seed}){
 const s=unit/2,run=.64*s,rise=.29*s,width=3.2*s,count=5;
 let state=seed>>>0;const rand=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296};
 const mats=[0x655c70,0x595164,0x706579,0x514858].map(color=>new T.MeshStandardMaterial({color,roughness:.95,flatShading:true}));
 const g=new T.Group();parent.add(g);const geo=new T.BoxGeometry(1,1,1);
 function block(root,x,y,z,w,h,d,m){const o=new T.Mesh(geo,mats[m%4]);o.position.set(x,y,z);o.scale.set(w,h,d);o.castShadow=true;o.receiveShadow=true;root.add(o);return o}
 for(let side=0;side<4;side++){let placed=false;for(const frac of [.48,-.48,.70,-.70]){if(placed)break;const t=half*frac,d=half+(edge-half)*.55,x=side===0?t:side===1?d:side===2?-t:-d,z=side===0?-d:side===1?t:side===2?d:-t,rot=[-Math.PI/2,Math.PI,Math.PI/2,0][side],len=(count*run+2*s),samples=[];let ok=true;for(let k=0;k<=count+3;k++)for(const across of [-width/2,0,width/2]){const along=k*run,wx=x+Math.sin(rot)*along+Math.cos(rot)*across,wz=z+Math.cos(rot)*along-Math.sin(rot)*across,dist=Math.max(Math.abs(wx),Math.abs(wz));if(dist<half+unit*.3||dist>edge-unit*.65||!clear(wx,wz,unit*.5))ok=false;samples.push(landHeight(wx,wz))}if(!ok)continue;
 const root=new T.Group();root.position.set(x,0,z);root.rotation.y=rot;g.add(root);const base=Math.max(...samples)+.06*s,bottom=Math.min(...samples)-.25*s;
 for(let k=0;k<count;k++){const top=base+(k+1)*rise,h=top-bottom;const o=block(root,0,top-h/2,k*run,width,h,run+.07*s,k);o.rotation.y=(rand()-.5)*.04;for(let j=0;j<3;j++)block(root,(j-1)*width/3,top+.025*s,k*run,width/3-.035*s,.055*s,run-.055*s,k+j+1)}
 const top=base+count*rise,h=top-bottom;block(root,0,top-h/2,count*run+.65*s,width+.65*s,h,1.9*s,1);for(const k of [-1,1])block(root,k*(width/2+.28*s),top-.45*s,count*run+.5*s,.48*s,1.35*s,1.5*s,3);placed=true;
 }}
}
