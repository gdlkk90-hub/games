// Reusable solid, closed low-poly environment modules. All dimensions are local units.
export function createAbyssEnvironmentKit(T,{slate='#51435f',dark='#292337',accent='#b68afa',seed=913}={}){
 let state=seed>>>0;const rand=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296},R=(a,b)=>a+(b-a)*rand();
 const base=new T.Color(slate),shadow=new T.Color(dark);
 const stone=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.92});
 const crystal=new T.MeshStandardMaterial({color:accent,emissive:accent,emissiveIntensity:.62,roughness:.3,metalness:.15,flatShading:true});
 const bark=new T.MeshStandardMaterial({color:0x483b48,flatShading:true,roughness:1});
 const geos=[],counts={rock:5,cliff:4,terrace:3,crystal:3,fragment:3,tree:3};
 // Solid irregular polyhedron with independently offset and sheared geological layers.
 function solid(profile,n=8,twist=.1){const rings=[],pos=[],colors=[];const radial=Array.from({length:n},()=>R(.83,1.15));for(let j=0;j<profile.length;j++){const [y,w,d,x,z]=profile[j],row=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2+twist*j;row.push([(x||0)+Math.cos(a)*w*radial[i]*R(.94,1.06),y+(j===0?0:R(-.045,.045)),(z||0)+Math.sin(a)*d*radial[i]*R(.94,1.06)])}rings.push(row)}
 function tri(a,b,c,col){pos.push(...a,...b,...c);for(let i=0;i<3;i++)colors.push(col.r,col.g,col.b)}
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){const k=(i+1)%n,c=base.clone().lerp(shadow,R(.15,.60)).multiplyScalar(R(.78,1.22));tri(rings[j][i],rings[j+1][i],rings[j][k],c);tri(rings[j][k],rings[j+1][i],rings[j+1][k],c.clone().multiplyScalar(R(.9,1.1)))}
 for(const j of [0,rings.length-1]){const center=rings[j].reduce((s,p)=>s.map((v,k)=>v+p[k]/n),[0,0,0]);for(let i=0;i<n;i++){const k=(i+1)%n;tri(center,rings[j][j===0?i:k],rings[j][j===0?k:i],base.clone().multiplyScalar(j===0?.55:1.12))}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();geos.push(g);return g}
 const rockShapes=[
 [[-.12,.52,.48,0,0],[.16,.57,.43,0,0],[.57,.38,.30,.08,0],[1,.09,.10,.24,-.09]],
 [[-.12,.55,.42,0,0],[.22,.52,.44,0,0],[.49,.44,.30,-.08,.03],[.83,.19,.14,-.18,.04],[1,.04,.05,-.26,.05]],
 [[-.12,.55,.48,0,0],[.20,.63,.48,0,0],[.42,.44,.41,.05,0],[.72,.32,.26,.14,.05],[.79,.19,.20,.1,.02]],
 [[-.12,.50,.44,0,0],[.14,.51,.47,0,0],[.65,.28,.24,-.12,.06],[1.12,.06,.07,-.31,.16]],
 [[-.12,.6,.48,0,0],[.10,.55,.48,0,0],[.35,.46,.37,.10,0],[.49,.25,.30,.18,.06]]
 ];
 const rocks=rockShapes.map((p,i)=>solid(p,7+i%3,.06+i*.02));
 const shelves=Array.from({length:4},(_,i)=>solid([[-.16,.52,.49,0,0],[.13,.62,.48,-.02,0],[.26,.48,.42,.06,0],[.32,.53,.40,.06,0],[.50,.40,.33,.12,.02],[.59,.32,.28,.12,.02]],7+i,.015));
 const terraces=Array.from({length:3},(_,i)=>solid([[-.1,.55,.50,0,0],[.07,.58,.52,0,0],[.16,.55,.48,.015,0],[.22,.47,.43,.04,0]],8+i,.025));
 const fragments=Array.from({length:3},(_,i)=>solid([[-1.25,.04,.05,.10,-.03],[-.88,.23,.24,.08,0],[-.48,.46,.39,0,0],[-.12,.55,.47,0,0],[0,.47,.45,.03,0]],8+i,.04));
 const gemGeo=new T.CylinderGeometry(.70,1,1,6),tipGeo=new T.ConeGeometry(.70,.65,6),trunkGeo=new T.CylinderGeometry(.55,1,1,6);
 function mesh(g,m,geo,x,y,z,sx,sy,sz,ry=0,rz=0){const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.set(0,ry,rz);o.castShadow=m!==crystal;o.receiveShadow=true;g.add(o);return o}
 function root(){return new T.Group()}
 function block(g,shape,x,y,z,w,h,d,ry=0,rz=0){return mesh(g,stone,shape,x,y,z,w,h,d,ry,rz)}
 function shard(g,x,y,z,w,h,lean=0){const p=root();p.position.set(x,y,z);p.rotation.z=lean;g.add(p);mesh(p,crystal,gemGeo,0,h*.38,0,w,h*.76,w);mesh(p,crystal,tipGeo,0,h*.76+h*.18,0,w,h*.55,w)}
 function make(kind,index=0){const g=root(),i=((index%counts[kind])+counts[kind])%counts[kind];if(kind==='rock'){block(g,rocks[i],0,0,0,1,1,1)}else if(kind==='cliff'){
 block(g,shelves[i],0,0,0,2.65,1.30,1.85);
 block(g,shelves[(i+1)%4],.10,.43,-.22,2.12,1.23,1.46,.10);
 block(g,rocks[(i+1)%5],-.58,.72,-.23,1.36,1.68,1.13,-.08,.08);
 block(g,rocks[(i+3)%5],.47,.55,-.34,1.15,2.10,1.08,.15,-.14);
 block(g,rocks[4],.88,0,.54,.76,.65,.73,.44);
 block(g,rocks[2],-.93,0,.48,.72,.58,.66,-.34);
 }else if(kind==='terrace'){
 block(g,terraces[i],0,0,0,2.5,1,1.7);block(g,terraces[(i+1)%3],.14,.16,-.26,1.9,.95,1.18,.08);block(g,terraces[(i+2)%3],.20,.32,-.43,1.30,.9,.82,-.06);
 }else if(kind==='crystal'){
 block(g,shelves[i],0,0,0,1.65,.65,1.35);
 for(let k=0;k<4+i;k++){let a=k*2.4,h=k===0?1.8: R(.55,1.22),r=k===0?0:R(.25,.52);shard(g,Math.cos(a)*r,.14,Math.sin(a)*r,.10+h*.105,h,R(-.26,.26))}
 block(g,rocks[4],-.65,0,.28,.75,.55,.7,.4);block(g,rocks[2],.55,0,.36,.72,.48,.65,-.4);
 }else if(kind==='fragment'){
 block(g,fragments[i],0,0,0,1.9,1.2,1.5);if(i===1)shard(g,.14,0,-.09,.14,.9,.12);if(i===2)block(g,rocks[4],-.2,0,.06,.7,.4,.7);
 }else if(kind==='tree'){
 const V=(x,y,z)=>new T.Vector3(x,y,z);function limb(a,b,r){const d=b.clone().sub(a),m=mesh(g,bark,trunkGeo,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,r,d.length(),r);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())}
 const mid=V(i*.09-.13,.82,.06),tip=V(.16-i*.10,1.95-i*.12,-.04);limb(V(0,0,0),mid,.13);limb(mid,tip,.077);for(let k=0;k<5;k++){const a=k*2.4+i,b=V(Math.cos(a)*.45,.95+k*.12,Math.sin(a)*.45),e=V(Math.cos(a)*.77,1.45+k*.12,Math.sin(a)*.77);limb(V(0,.55+k*.17,0),b,.06);limb(b,e,.032);limb(b,V(b.x*.96,b.y+.52,b.z*.96),.023)}for(let k=0;k<5;k++){let a=k*1.256;limb(V(0,.12,0),V(Math.cos(a)*.48,0,Math.sin(a)*.48),.07)}
 }return g}
 // Merge static modules by material; preserves individual vertex colors.
 function merge(root){root.updateMatrixWorld(true);const batches=new Map();root.traverse(o=>{if(!o.isMesh)return;let geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();geo.applyMatrix4(o.matrixWorld);const p=geo.getAttribute('position'),n=geo.getAttribute('normal'),c=geo.getAttribute('color');if(!batches.has(o.material))batches.set(o.material,{p:[],n:[],c:[]});const b=batches.get(o.material);for(let i=0;i<p.count;i++){b.p.push(p.getX(i),p.getY(i),p.getZ(i));b.n.push(n.getX(i),n.getY(i),n.getZ(i));if(c)b.c.push(c.getX(i),c.getY(i),c.getZ(i))}geo.dispose()});const out=new T.Group();for(const [mat,b] of batches){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));if(b.c.length)g.setAttribute('color',new T.Float32BufferAttribute(b.c,3));const m=new T.Mesh(g,mat);m.castShadow=mat!==crystal;m.receiveShadow=true;out.add(m)}return out}
 return {make,merge,counts};
}
