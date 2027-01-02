// Visual-only chamfered tile rims; original ground, collision, and picking stay intact.
(function(global){
 'use strict';
 const palettes={grass:[0xacbf78,0x53692c,0xd5e7a0],desert:[0xd6b784,0x77502d,0xffdfa5],abyss:[0x8e799d,0x241b35,0xc6acd8],arcane:[0xa195bc,0x473b61,0xd9c6f2],snow:[0xb6cbd3,0x648594,0xe4f4ff]};
 function addGrid(T,{parent,columns,rows=columns,size,originX=-columns*size/2,originZ=-rows*size/2,valid=()=>true,height=()=>0,theme='grass',name='Bevelled playable floor'}){
  const positions=[],colors=[],outer=size*.495,inner=size*.451;
  const [mid,shade,light]=(palettes[theme]||palettes.grass).map(c=>new T.Color(c));
  const edgeColors=[shade.clone().lerp(light,.48),shade.clone().lerp(light,.08),shade.clone().lerp(light,.19),shade.clone().lerp(light,.61)];
  const innerColors=[mid.clone().lerp(light,.50),mid.clone().lerp(shade,.26),mid.clone().lerp(shade,.12),mid.clone().lerp(light,.66)];
  const corners=[[-1,-1],[-1,1],[1,1],[1,-1]];
  function point(p,c){positions.push(...p);colors.push(c.r,c.g,c.b)}
  let count=0;
  for(let z=0;z<rows;z++)for(let x=0;x<columns;x++){
   const i=z*columns+x;if(!valid(i,x,z))continue;
   const y=height(i,x,z);if(!Number.isFinite(y))continue;
   const cx=originX+(x+.5)*size,cz=originZ+(z+.5)*size;
   const a=corners.map(([dx,dz])=>[cx+dx*outer,y+size*.005,cz+dz*outer]);
   const b=corners.map(([dx,dz])=>[cx+dx*inner,y+size*.016,cz+dz*inner]);
   for(let k=0;k<4;k++){
    const j=(k+1)%4,e=edgeColors[k],c=innerColors[k];
    point(b[k],c);point(a[k],e);point(a[j],e);
    point(b[k],c);point(a[j],e);point(b[j],c);
   }
   count++;
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  if(count)geometry.computeBoundingSphere();
  const material=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.34,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,side:T.DoubleSide});
  const mesh=new T.Mesh(geometry,material);mesh.name=name;mesh.userData.tileCount=count;
  // Decorative, never intercept touch or mouse picking.
  mesh.raycast=()=>{};parent.add(mesh);return mesh;
 }
 global.AetherisFloorBevel=Object.freeze({addGrid});
})(globalThis);
