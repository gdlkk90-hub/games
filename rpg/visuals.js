export function drawGuildArt(host,s){const canvas=document.createElement('canvas');canvas.width=720;canvas.height=270;host.replaceChildren(canvas);const ctx=canvas.getContext('2d');const P=(x,y,z)=>[465+(x-z)*17,193+(x+z)*8-y*20];const poly=(points,fill,stroke)=>{ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=.7;ctx.stroke()}};
function block(x,z,w,d,y,h,colors){let a=P(x,y,z),b=P(x+w,y,z),c=P(x+w,y,z+d),e=P(x,y,z+d),A=P(x,y+h,z),B=P(x+w,y+h,z),C=P(x+w,y+h,z+d),E=P(x,y+h,z+d);poly([b,c,C,B],colors[1]);poly([c,e,E,C],colors[2]);poly([A,B,C,E],colors[0]);}
let grad=ctx.createLinearGradient(0,0,0,270);grad.addColorStop(0,'#7b8e71');grad.addColorStop(.48,'#465c48');grad.addColorStop(1,'#22352b');ctx.fillStyle=grad;ctx.fillRect(0,0,720,270);
for(let j=0;j<3;j++){let points=[[0,135+j*30]];for(let i=0;i<15;i++)points.push([i*55,75+j*32+Math.sin(i*1.8+j)*20]);points.push([720,270],[0,270]);poly(points,['#66795f','#4d6851','#334f3e'][j]);}
block(-6,-6,12,12,-.4,.4,['#6a7951','#3c5139','#465b3d']);for(let i=-5;i<6;i++)for(let j=-5;j<6;j++)if(Math.abs(i)<2||Math.abs(j)<2)poly([P(i,0,j),P(i+.92,0,j),P(i+.92,0,j+.92),P(i,0,j+.92)],(i+j)%2?'#9b9a78':'#858c70','#647357');
const trees=[[-5,-4],[-4,4],[4,-5],[-5,0],[4,4],[5,-2]];function tree(x,z){block(x,z,.22,.22,0,1.8,['#7d6445','#503b29','#674d34']);for(let k=0;k<3;k++){let y=1+k*.6,r=1.1-k*.23,top=P(x,y+1.3,z);poly([P(x-r,y,z-r),P(x+r,y,z-r),P(x+r,y,z+r),top],'#344e3b');poly([P(x-r,y,z-r),P(x-r,y,z+r),P(x+r,y,z+r),top],'#577455');}}
trees.filter(t=>t[0]+t[1]<0).forEach(t=>tree(...t));let level=s.facilities.hall,wall=s.house==='Stone Lodge'?['#adb09b','#737c74','#858b7e']:['#c9b58b','#7d6b50','#ac9876'];let h=2.8+Math.min(level-1,4)*.35;block(-3,-2.3,6,4.6,0,h,wall);let frontZ=2.31;for(let x=-2.8;x<3;x+=1.4){block(x,frontZ,.13,.1,0,h,['#766143','#3f3328','#554431']);}
function roof(x,z,w,d,y,r){let L=P(x-.35,y,z-.35),R=P(x+w+.35,y,z-.35),C=P(x+w+.35,y,z+d+.35),D=P(x-.35,y,z+d+.35),A=P(x+w/2,y+r,z-.35),B=P(x+w/2,y+r,z+d+.35);poly([L,A,B,D],'#6d4d3d','#47362e');poly([A,R,C,B],'#935f46','#5b4538');poly([D,B,C],'#a38a65','#554638');for(let k=1;k<=5;k++){let x0=x+w/2+(w/2+.35)*k/6,y0=y+r*(1-k/6);let a=P(x0,y0,z-.35),b=P(x0,y0,z+d+.35);ctx.strokeStyle='#4a362c88';ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke()}}
roof(-3,-2.3,6,4.6,h,2.0);block(1,-1.6,.7,.7,h+.2,1.85,['#adb09e','#657068','#81867a']);block(.9,-1.7,.9,.9,h+2.05,.2,['#b8b8a5','#778078','#92968b']);
block(-.57,2.36,1.14,.12,0,1.8,['#534435','#2e2621','#413228']);for(let x of [-2,1.5]){block(x,2.37,.8,.1,1,1.0,['#d8b87b','#695636','#e6be71']);block(x+.35,2.44,.08,.03,1,.98,['#765b40','#604b32','#604b32'])}let b=P(.2,h+.6,2.45),a=P(-.65,h+.6,2.45),c=P(.2,h-1.1,2.45),d=P(-.65,h-1.1,2.45);poly([a,b,c,P(-.23,h-1.4,2.45),d],s.color,'#e0c98a');let emblem=P(-.22,h-.1,2.46);ctx.fillStyle='#f3e2b8';ctx.font='bold 15px Georgia';ctx.textAlign='center';ctx.fillText(s.logo,...emblem);
if(level>=3){for(let x of [-3.8,3.1]){block(x,-1.2,1.4,2.2,0,h+1,['#a9ad98','#6a786b','#87927d']);roof(x,-1.2,1.4,2.2,h+1,1.2)}}trees.filter(t=>t[0]+t[1]>=0).forEach(t=>tree(...t));for(let i=0;i<6;i++){block(-4.8+i*.6,4.4,.14,.14,0,.65,['#a79468','#62563f','#7d6e4e']);if(i<5)block(-4.8+i*.6,4.45,.6,.08,.36,.1,['#c0ac80','#6e5c40','#8a7859'])}
}
export function openBattle(host,logEl,party,mission){let disposed=false,raf=0,cleanup=()=>{},start=performance.now(),lastLine=0;let canvas=document.createElement('canvas');canvas.width=800;canvas.height=350;host.prepend(canvas);let c=canvas.getContext('2d');const labels=['The vanguard advances.','The party trades blows with the guardians.','An adventurer takes cover.','The formation regroups.'];function append(i){let d=document.createElement('div');d.textContent=labels[i%labels.length];logEl.append(d);if(logEl.children.length>9)logEl.firstElementChild.remove();logEl.scrollTop=logEl.scrollHeight;}
function renderFallback(now){if(disposed)return;const t=(now-start)/1000;c.fillStyle='#17251f';c.fillRect(0,0,800,350);const p=(x,z,y=0)=>[405+(x-z)*24,170+(x+z)*12-y*27];let poly=(pts,fill)=>{c.beginPath();pts.forEach((v,i)=>i?c.lineTo(...v):c.moveTo(...v));c.closePath();c.fillStyle=fill;c.fill();c.strokeStyle='#24332b';c.stroke()};for(let x=-6;x<6;x++)for(let z=-6;z<6;z++)poly([p(x,z),p(x+1,z),p(x+1,z+1),p(x,z+1)],(x+z)%2?'#4c5c4e':'#405246');for(let j=-5;j<6;j++){poly([p(j,-6),p(j+1,-6),p(j+1,-6,2.7),p(j,-6,2.7)],'#607266');poly([p(-6,j),p(-6,j+1),p(-6,j+1,2.7),p(-6,j,2.7)],'#52645a')}let units=[...party.map((m,i)=>({x:-1.8+i*1.3,z:2.5-.7*Math.sin(t*2+i),good:true})),...Array.from({length:4},(_,i)=>({x:-2+i*1.3,z:-1.5+.5*Math.sin(t*2.1+i),good:false}))];units.sort((a,b)=>a.x+a.z-b.x-b.z).forEach(u=>{let [x,y]=p(u.x,u.z);c.fillStyle='#0007';c.beginPath();c.ellipse(x,y,15,7,0,0,7);c.fill();c.fillStyle=u.good?'#87b8cc':'#c6ad8b';c.fillRect(x-8,y-30,16,26);c.fillStyle=u.good?'#b1d3d8':'#e7dec7';c.fillRect(x-6,y-42,12,13);c.fillStyle='#232e26';c.fillRect(x-13,y-50,26,4);c.fillStyle=u.good?'#8bd1b0':'#e78f73';c.fillRect(x-13,y-50,26*(.7+.23*Math.sin(t+u.x)),4)});if(Math.floor(t/2)>lastLine){lastLine=Math.floor(t/2);append(lastLine)}raf=requestAnimationFrame(renderFallback)}raf=requestAnimationFrame(renderFallback);
(async()=>{try{const T=await import('three'),{GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js'),{clone}=await import('three/addons/utils/SkeletonUtils.js');if(disposed)return;let render=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});render.setPixelRatio(Math.min(devicePixelRatio,1.5));let w=host.clientWidth||800,h=host.clientHeight||350;render.setSize(w,h);render.setClearColor(0x17251f);const scene=new T.Scene(),cam=new T.OrthographicCamera(-8*w/h,8*w/h,8,-8,.1,100);cam.position.set(13,17,17);cam.lookAt(0,0,0);scene.add(new T.HemisphereLight(0xd9e5da,0x45372a,2.4));let l=new T.DirectionalLight(0xffdfab,2);l.position.set(-4,9,4);scene.add(l);const stone=new T.MeshStandardMaterial({color:0x536457}),tile=new T.MeshStandardMaterial({color:0x46574b}),metal=new T.MeshStandardMaterial({color:0x96754d});const mesh=(geo,mat,x,y,z)=>{let o=new T.Mesh(geo,mat);o.position.set(x,y,z);scene.add(o);return o};for(let x=-6;x<6;x++)for(let z=-6;z<6;z++)mesh(new T.BoxGeometry(.97,.25,.97),(x+z)%2?stone:tile,x,-.15,z);for(let i=-6;i<=6;i++){mesh(new T.BoxGeometry(.95,2.4,.7),stone,i,1.2,-6);mesh(new T.BoxGeometry(.7,2.4,.95),stone,-6,1.2,i)}for(let x of [-4,4])for(let z of [-4,4]){mesh(new T.BoxGeometry(.75,2.6,.75),stone,x,1.3,z);mesh(new T.BoxGeometry(1.2,.25,1.2),metal,x,2.65,z)}const loader=new GLTFLoader();const models=await Promise.allSettled(['knight','skeleton'].map(n=>loader.loadAsync('./models/'+n+'.glb')));if(disposed){render.dispose();return}let units=[];function unit(model,x,z,good,i){let g=new T.Group();scene.add(g);g.position.set(x,0,z);let mix,walk,mdl=model.status==='fulfilled'?clone(model.value.scene):new T.Mesh(new T.BoxGeometry(.6,1.5,.6),new T.MeshStandardMaterial({color:good?0x94bac4:0xcbbf9c}));g.add(mdl);let bb=new T.Box3().setFromObject(mdl),size=bb.getSize(new T.Vector3()),sc=1.7/Math.max(size.y,.01);mdl.scale.setScalar(sc);mdl.position.y=-bb.min.y*sc;if(model.status==='fulfilled'){mix=new T.AnimationMixer(mdl);let a=model.value.animations[0];if(a){walk=mix.clipAction(a);walk.play();}}let ring=new T.Mesh(new T.RingGeometry(.4,.52,24),new T.MeshBasicMaterial({color:good?0x89d7c5:0xdd846e,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.025;g.add(ring);units.push({g,mix,walk,x,z,good,i});}party.forEach((m,i)=>unit(models[0],-1.8+i*1.2,2.2,true,i));for(let i=0;i<4;i++)unit(models[1],-2+i*1.3,-1.9,false,i);cancelAnimationFrame(raf);canvas.remove();host.prepend(render.domElement);let last=performance.now();function tick(now){if(disposed)return;let t=(now-start)/1000,dt=Math.min(.1,(now-last)/1000);last=now;for(let u of units){u.g.position.z=u.z+(u.good?-1:1)*(.65+.43*Math.sin(t*2+u.i));u.g.rotation.y=u.good?Math.PI:0;u.mix?.update(dt*.7);u.g.rotation.z=.10*Math.sin(t*4+u.i);}if(Math.floor(t/2)>lastLine){lastLine=Math.floor(t/2);append(lastLine)}render.render(scene,cam);raf=requestAnimationFrame(tick)}raf=requestAnimationFrame(tick);cleanup=()=>{scene.traverse(o=>{if(o.isMesh){o.geometry?.dispose();for(let m of [o.material].flat())m?.dispose()}});render.dispose();render.domElement.remove()};}catch(e){/* Canvas compatibility view stays playable. */}})();return ()=>{disposed=true;cancelAnimationFrame(raf);cleanup();canvas.remove()};}


function drawWorldMapFallback(canvas,regions){
 const c=canvas.getContext('2d');if(!c)return;const w=canvas.width,h=canvas.height;
 c.fillStyle='#1c363b';c.fillRect(0,0,w,h);
 const poly=(pts,fill,stroke)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x*w,y*h):c.moveTo(x*w,y*h));c.closePath();c.fillStyle=fill;c.fill();c.strokeStyle=stroke||fill;c.lineWidth=2;c.stroke()};
 const land=[[.06,.48],[.12,.24],[.27,.13],[.36,.17],[.46,.04],[.59,.04],[.63,.15],[.76,.11],[.85,.2],[.93,.36],[.90,.52],[.79,.61],[.83,.75],[.75,.88],[.62,.94],[.45,.88],[.34,.93],[.25,.81],[.12,.82],[.09,.68]];
 poly(land,'#c1b68b','#dbc9a1');
 poly([[.11,.45],[.22,.23],[.34,.2],[.39,.38],[.32,.49],[.15,.65]],'#9b9c83');
 poly([[.34,.18],[.46,.05],[.59,.05],[.64,.19],[.6,.31],[.45,.34]],'#c0c7b6');
 poly([[.15,.61],[.36,.48],[.49,.58],[.45,.83],[.34,.9],[.16,.8]],'#9aaa71');
 poly([[.36,.36],[.61,.26],[.67,.48],[.58,.62],[.43,.6]],'#7d9874');
 poly([[.52,.65],[.67,.51],[.79,.6],[.81,.76],[.74,.87],[.62,.92],[.5,.84]],'#be9b60');
 poly([[.65,.18],[.76,.12],[.85,.22],[.9,.36],[.83,.5],[.66,.46]],'#9c775a');
 poly([[.83,.06],[.93,.02],[.98,.13],[.94,.23],[.87,.2],[.81,.12]],'#75667e','#c0a8c7');
 let seed=17;const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
 const path=(pts,color,width,dash=[])=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x*w,y*h):c.moveTo(x*w,y*h));c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dash);c.stroke();c.setLineDash([])};
 for(let i=0;i<95;i++){let x=rand(),y=rand();c.strokeStyle='#e3d7b313';c.beginPath();c.moveTo(x*w,y*h);c.lineTo(x*w+rand()*18,y*h+rand()*4);c.stroke()}
 path([[.41,.13],[.39,.27],[.47,.38],[.43,.5],[.34,.62],[.32,.78],[.24,.85]],'#4e8991',5);
 path([[.28,.66],[.24,.35],[.49,.48],[.51,.15]],'#564b3777',2,[5,5]);
 path([[.28,.66],[.49,.48],[.67,.76],[.77,.38],[.88,.12]],'#574a376f',2,[5,5]);
 for(let i=0;i<32;i++){let x=.15+rand()*.22,y=.24+rand()*.23,sz=.012+rand()*.012;poly([[x-sz,y+sz],[x,y-sz*1.6],[x+sz,y+sz]],'#79776a','#55594f');poly([[x-sz*.4,y-sz*.1],[x,y-sz*1.6],[x+sz*.43,y]],'#c9c9b1')}
 for(let i=0;i<55;i++){let x=.21+rand()*.36,y=.46+rand()*.29,sz=.003+rand()*.008;poly([[x-sz,y+sz],[x,y-sz*1.6],[x+sz,y+sz]],'#526d46')}
 for(let i=0;i<15;i++){let x=.66+rand()*.19,y=.23+rand()*.24,sz=.008+rand()*.012;poly([[x-sz,y+sz],[x,y-sz*1.7],[x+sz,y+sz]],'#6d5447','#57433b')}
 c.fillStyle='#dbc9a1';c.font='bold 17px Georgia';c.textAlign='center';c.fillText('N',.085*w,.13*h);path([[.085,.15],[.085,.23]],'#dbc9a1',2);path([[.055,.19],[.115,.19]],'#dbc9a1',1);
 c.font='italic 15px Georgia';c.fillStyle='#c1d0ca77';c.fillText('The Western Sea',w*.21,h*.94);c.fillText('The Veiled Sea',w*.82,h*.95);
}

function drawRegionMapFallback(canvas,r){
 const c=canvas.getContext('2d');if(!c)return;const w=canvas.width,h=canvas.height;
 let seed=[...r.id].reduce((a,ch)=>a+ch.charCodeAt(0),0),rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
 const palette={greenvale:['#9aab76','#647d54','#567247','#a5c5a0'],ironridge:['#96998c','#74796e','#58645b','#bec0ac'],silverwood:['#829e77','#4d735b','#375a45','#a9c1a0'],ashen:['#c3a16d','#a17b4d','#8e764e','#e3c493'],frostmarch:['#b6c9c5','#8aabaf','#718c94','#e6e7df'],dragonreach:['#a17e66','#7c5847','#60473f','#d3a278'],abyss:['#80758b','#5d526e','#483b59','#b5a4c5']}[r.id];
 const p=(x,y)=>[x*w,y*h],poly=(pts,fill,stroke)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(...p(x,y)):c.moveTo(...p(x,y)));c.closePath();c.fillStyle=fill;c.fill();c.strokeStyle=stroke||fill;c.lineWidth=1;c.stroke()},line=(pts,color,width,dash=[])=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(...p(x,y)):c.moveTo(...p(x,y)));c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dash);c.stroke();c.setLineDash([])};
 c.fillStyle=palette[0];c.fillRect(0,0,w,h);
 for(let i=0;i<17;i++){let x=rand(),y=rand(),ww=.08+rand()*.2,hh=.06+rand()*.18;poly([[x-ww,y],[x-ww*.3,y-hh],[x+ww*.6,y-hh*.6],[x+ww,y+hh*.2],[x+ww*.2,y+hh],[x-ww*.7,y+hh*.5]],i%3?palette[1]:palette[3]);}
 line([[.02,.14],[.18,.22],[.35,.18],[.5,.38],[.48,.53],[.65,.56],[.8,.45],[.96,.58]],r.id==='dragonreach'?'#b65e39':r.id==='abyss'?'#9a7cae':'#678f9b',8);
 const trees=['greenvale','silverwood'].includes(r.id),desert=r.id==='ashen';for(let i=0;i<100;i++){let x=rand(),y=rand(),sz=.004+rand()*.009;if(trees){poly([[x-sz,y+sz],[x,y-sz*2],[x+sz,y+sz]],palette[2]);}else if(desert){line([[x-sz,y],[x,y-sz],[x+sz,y]],palette[2],1)}else{poly([[x-sz*1.5,y+sz],[x,y-sz*2],[x+sz*1.5,y+sz]],palette[2]);poly([[x-sz*.5,y-sz*.6],[x,y-sz*2],[x+sz*.6,y-sz*.4]],palette[3]);}}
 line([[.22,.67],[.33,.61],[.46,.5],[.58,.36],[.69,.23]],'#645d455e',6);line([[.46,.5],[.62,.55],[.77,.71]],'#645d455e',6);line([[.22,.67],[.33,.61],[.46,.5],[.58,.36],[.69,.23]],'#ecd4a5',2,[8,5]);line([[.46,.5],[.62,.55],[.77,.71]],'#ecd4a5',2,[8,5]);
 for(const [x,y] of [[.46,.5],[.22,.67],[.69,.23],[.77,.71]]){c.fillStyle='#d9c9a5';c.beginPath();c.arc(x*w,y*h,14,0,Math.PI*2);c.fill();c.strokeStyle='#6a6254';c.stroke()}
 c.strokeStyle='#e9d6a0';c.lineWidth=4;c.strokeRect(6,6,w-12,h-12);c.fillStyle='#353b35';c.font='bold 18px Georgia';c.fillText('N',28,34);line([[.04,.09],[.04,.19]],'#353b35',2);
}

// Illustrated cartography is loaded once and reused for every render. The original
// vector maps remain available immediately if the art fails to load.
const mapImages=new Map();
function loadMapImage(path){
 if(!mapImages.has(path)){
  const image=new Image();
  const promise=new Promise(resolve=>{image.onload=()=>resolve(image);image.onerror=()=>resolve(null);image.src=new URL(path,import.meta.url).href;});
  mapImages.set(path,promise);
 }
 return mapImages.get(path);
}
function compass(c,w,h){
 const x=w*.07,y=h*.15,r=Math.min(w,h)*.035;c.save();
 c.translate(x,y);c.fillStyle='#172520ba';c.strokeStyle='#efe0b4';c.lineWidth=Math.max(1,w/900);
 c.beginPath();c.arc(0,0,r*1.35,0,Math.PI*2);c.fill();c.stroke();
 c.beginPath();c.moveTo(0,-r);c.lineTo(r*.27,0);c.lineTo(0,r);c.lineTo(-r*.27,0);c.closePath();c.fillStyle='#e8d6a4';c.fill();
 c.beginPath();c.moveTo(-r,0);c.lineTo(r,0);c.stroke();
 c.fillStyle='#fff0c5';c.font='bold '+Math.round(r*.47)+'px Georgia';c.textAlign='center';c.fillText('N',0,-r*1.52);c.restore();
}
function paintMap(canvas,source,cell=null){
 const c=canvas.getContext('2d');if(!c||!source||!canvas.isConnected)return;
 const w=canvas.width,h=canvas.height;
 if(cell===null)c.drawImage(source,0,0,w,h);
 else{
  const sw=source.naturalWidth/2,sh=source.naturalHeight/4;let col=cell%2,row=Math.floor(cell/2);
  c.drawImage(source,col*sw,row*sh,sw,sh,0,0,w,h);
 }
 compass(c,w,h);
}
export function drawWorldMap(canvas,regions){
 if(!canvas)return;drawWorldMapFallback(canvas,regions);
 if(typeof Image!=='undefined')loadMapImage('./maps/world.webp').then(img=>paintMap(canvas,img));
}
const REGION_ART=['greenvale','ironridge','silverwood','ashen','frostmarch','dragonreach','abyss'];
export function drawRegionMap(canvas,r){
 if(!canvas)return;drawRegionMapFallback(canvas,r);
 let cell=REGION_ART.indexOf(r.id);
 if(cell>=0&&typeof Image!=='undefined')loadMapImage('./maps/regions.webp').then(img=>paintMap(canvas,img,cell));
}
