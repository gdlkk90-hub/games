function createTowerBuilder(THREE,craftedMaterials){
const v3=(x,y,z)=>new THREE.Vector3(x,z,y);
  function buildCrafted(type,tier,branch){
   let chunks={base:new Map(),head:new Map(),recoil:new Map(),idle:new Map()},stage='base';
   // Each part is modelled in local coordinates, then merged by material and moving assembly.
   function part(geo,key,x,y,z,rotation=null){
    if(geo.index){const raw=geo;geo=raw.toNonIndexed();raw.dispose()}
    if(rotation)geo.applyQuaternion(rotation);geo.translate(x,z,y);
    let p=geo.getAttribute('position'),n=geo.getAttribute('normal'),uv=geo.getAttribute('uv'),bucket=chunks[stage].get(key);
    if(!bucket){bucket={p:[],n:[],uv:[]};chunks[stage].set(key,bucket)}
    for(let i=0;i<p.count;i++){bucket.p.push(p.getX(i),p.getY(i),p.getZ(i));bucket.n.push(n.getX(i),n.getY(i),n.getZ(i));bucket.uv.push(uv?uv.getX(i):0,uv?uv.getY(i):0)}
    geo.dispose();
   }
   // Sculpted bevels are opt-in for the Arrow prototype; all other tower assets remain unchanged.
   const sculpt=type==='arrow'&&tier===1;
   function sculptBox(w,h,d,k,seed=0){
    const stone=/^stone|mortar/.test(k),wood=/^wood/.test(k);
    const b=Math.min(w,h,d)*(stone?.19:wood?.13:.12);
    if(b<.08)return new THREE.BoxGeometry(w,h,d);
    const X=w/2-b,Y=h/2-b;
    const sh=new THREE.Shape();sh.moveTo(-X,-Y);sh.lineTo(X,-Y);sh.lineTo(X,Y);sh.lineTo(-X,Y);sh.closePath();
    const g=new THREE.ExtrudeGeometry(sh,{depth:d-2*b,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:1,steps:1,curveSegments:1});
    g.translate(0,0,-d/2+b);
    if(stone||wood){
      const p=g.attributes.position;
      for(let i=0;i<p.count;i++){
        const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
        const f=Math.sin(x*1.71+y*.83+z*2.13+seed);
        const q=Math.cos(x*.71-y*1.43+z*.91+seed);
        const a=b*(stone?.28:.12);
        p.setXYZ(i,x+a*f,y+a*q,z+a*Math.sin(f+q+seed));
      }
      p.needsUpdate=true;g.computeVertexNormals();
    }
    // Keep texture grain proportional to the dimensions of each face.
    const p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const nx=Math.abs(n.getX(i)),ny=Math.abs(n.getY(i)),nz=Math.abs(n.getZ(i));
      if(nx>=ny&&nx>=nz)uv.setXY(i,z/12,y/12);
      else if(ny>=nz)uv.setXY(i,x/12,z/12);
      else uv.setXY(i,x/12,y/12);
    }
    return g;
   }
   function B(x,y,z,w,d,h,k){if(w>0&&d>0&&h>0)part(sculpt?sculptBox(w,h,d,k,x*2.13+y*.91+z):new THREE.BoxGeometry(w,h,d),k,x,y,z+h/2)}
   function C(x,y,z,r,h,k,rTop=r,n=16){part(new THREE.CylinderGeometry(rTop,r,h,n),k,x,y,z+h/2)}
   function R(a,b,r,k,r2=r,n=12){let p=v3(...a),q=v3(...b),d=q.clone().sub(p),len=d.length();if(len<.01)return;let rotation=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());let m=p.clone().add(q).multiplyScalar(.5);part(new THREE.CylinderGeometry(r2,r,len,n),k,m.x,m.z,m.y,rotation)}
   function ball(x,y,z,r,k){part(new THREE.SphereGeometry(r,10,6),k,x,y,z)}
   function torus(x,y,z,r,t,k,axis='z'){let q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(axis==='x'?0:1,axis==='x'?1:0,0),Math.PI/2);part(new THREE.TorusGeometry(r,t,6,20),k,x,y,z,q)}
   function lathe(x,y,z,profile,k,axis='x'){const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),axis==='x'?new THREE.Vector3(1,0,0):new THREE.Vector3(0,1,0));part(new THREE.LatheGeometry(profile.map(([r,h])=>new THREE.Vector2(r,h)),20),k,x,y,z,q)}
   function slab(z,w,d){B(0,0,z,w,d,2,'stoneDark');B(0,0,z+2,w-2,d-2,1.5,'stoneLight')}
   function masonry(z,h,w){B(0,0,z,w-.6,w-.6,h,'mortar');let rows=Math.ceil(h/5.5);for(let row=0;row<rows;row++){let hh=Math.min(5.15,h-row*5.5),zz=z+row*5.5;if(hh<=0)continue;for(let side of [-1,1]){let edges=row%2?[-w/2,-w/3,0,w/3,w/2]:[-w/2,-w/6,w/6,w/2];for(let j=0;j<edges.length-1;j++){let len=edges[j+1]-edges[j]-.3,off=(edges[j+1]+edges[j])/2,key=(row*3+j+side+9)%5===0?'stoneLight':(row+j)%7===0?'stoneDark':'stone';B(off,side*(w/2-.25),zz,len,1.05,hh,key);B(side*(w/2-.25),off,zz,1.05,len,hh,key)}}}for(let a of [-1,1])for(let b of [-1,1])B(a*(w/2-1.5),b*(w/2-1.5),z,3,3,h,'stoneLight');}
   function foundation(){slab(0,43,43);slab(3.5,39,39);for(let x of [-16,16])for(let y of [-16,16]){B(x,y,7,5.5,5.5,2,'stoneLight');ball(x,y,9,.85,'iron')}}
   function deck(z,w,k='wood'){B(0,0,z,w,w,3,'woodDark');let n=7;for(let i=0;i<n;i++)B(0,-w/2+(i+.5)*w/n,z+3,w-1,w/n-.4,1.8,i%3===0?'woodLight':k);for(let side of [-1,1]){B(side*(w/2-.5),0,z+2,1,w,3,'iron');for(let j of [-10,0,10])ball(side*(w/2-1),j,z+5,.7,'steel')}}
   function railing(z,w){for(let a of [-1,1])for(let b of [-1,1]){B(a*w/2,b*w/2,z,2.8,2.8,8,'wood');B(a*w/2,b*w/2,z+8,3.6,3.6,1.3,'iron')}for(let a of [-1,1]){B(0,a*w/2,z+5,w,2.2,2.5,'wood');B(a*w/2,0,z+5,2.2,w,2.5,'wood')}}
   function barrel(x,y,z,len,r,kind='iron',rise=0){
    // Revolved profile closes the breech, with a recessed bore and a raised muzzle collar.
    let a=[x,y,z],b=[x+len,y,z+rise],dir=v3(...b).sub(v3(...a)),L=dir.length(),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());
    let profile=[[0,0],[r*.86,0],[r,1],[r,L*.22],[r*.82,L*.68],[r*.82,L-3],[r*1.02,L-2],[r*1.02,L],[r*.57,L],[r*.57,L-4],[0,L-4]];
    part(new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),24),kind,x,y,z,q);
    let c=(t)=>[x+len*t,y,z+rise*t];R(c(.13),c(.18),r*1.06,'steel',r*1.06,20);R(c(.7),c(.74),r*.88,'bronze',r*.88,20);R(c(.94),c(.97),r*1.05,'bronze',r*1.05,20);
   }
   function gear(x,y,z,r){R([x,y-1,z],[x,y+1,z],r,'iron',r,16);for(let j=0;j<10;j++){let a=j*Math.PI/5;ball(x+Math.cos(a)*r,y,z+Math.sin(a)*r,.85,'bronze')}R([x,y-1.5,z],[x,y+1.5,z],r*.35,'steel')}
   function tank(x,y,z,r,h,k='red'){lathe(x,y,z,[[0,0],[r*.7,0],[r,2.7],[r,h-3],[r*.7,h],[0,h]],k,'z');for(let zz of [z+3,z+h-5])C(x,y,zz,r+.65,1.7,'bronze');C(x,y,z+h,r*.38,3,'iron');C(x,y,z+h+3,r*.55,1.1,'steel')}
   function bow(z,w,len,repeat=false){B(-2,0,z-2,26,7,4,'woodDark');B(0,0,z+2,len+12,3,1.2,'steel');for(let side of [-1,1]){
     let pts=[[len-4,0,z+3],[len-8,side*w*.48,z+4],[len-14,side*w,z+5],[len-21,side*w*.88,z+5]];for(let j=1;j<pts.length;j++)R(pts[j-1],pts[j],2.0-j*.25,'woodLight',1.7-j*.23);R(pts[3],[-10,0,z+3],.35,'rope');R([len-5,side*2,z+1],[-8,side*3,z+1],.65,'iron');}
     R([-8,0,z+4],[len+2,0,z+4],.65,'woodLight');R([len+1,0,z+4],[len+5,0,z+4],1.3,'steel',.08,6);
     if(repeat){B(-7,0,z+4,12,11,8,'wood');for(let y of [-4,0,4])R([-11,y,z+12],[8,y,z+12],.75,'steel');B(-7,0,z+12,14,12,1.5,'iron')}
   }
   function crystal(x,y,z,r,h,k='iceCrystal',n=6,lean=0){let geo=new THREE.CylinderGeometry(.05,r,h,n,2);if(lean)geo.rotateZ(lean);part(geo,k,x,y,z+h*.5)}
   function faceted(x,y,z,r,k){part(new THREE.IcosahedronGeometry(r,0),k,x,y,z)}
   function orbitRing(z,r,k='gold',thick=.7){torus(0,0,z,r,thick,k)}
   function column(x,y,z,h,k='sandstone'){C(x,y,z,3,2,'stoneDark',3,8);C(x,y,z+2,2.4,h-4,k,2.1,8);C(x,y,z+h-2,3.2,2,'stoneLight',3.2,8)}
   function socket(x,y,z,r,k='bronze'){C(x,y,z,r+1,1.5,'black');C(x,y,z+1.5,r,.9,k);C(x,y,z+2.4,r*.64,1,'iron')}
   function bowl(x,y,z,r,k='bronze'){lathe(x,y,z,[[0,0],[r*.35,0],[r*.40,2],[r*.73,3.6],[r,6],[r,7.1],[r*.83,7.1],[r*.67,4.4],[0,3.7]],k,'z');torus(x,y,z+7,r-.4,.65,'gold')}
   function inscription(z,w,k='gold'){for(let side of [-1,1])for(let q of [-1,0,1]){B(q*6,side*(w/2+.3),z,2.2,.55,3,k);B(side*(w/2+.3),q*6,z,.55,2.2,3,k)}}
   function pipe(points,r,k='copper'){for(let j=1;j<points.length;j++){R(points[j-1],points[j],r,k);if(j<points.length-1)ball(...points[j],r,k)}}
   function coilColumn(x,y,z,h,r){C(x,y,z,r*.65,2,'iron');C(x,y,z+2,r*.39,h-4,'ceramic');for(let q=3;q<h-2;q+=3.4)torus(x,y,z+q,r,.78,'copper');C(x,y,z+h-2,r*.65,2,'steel');ball(x,y,z+h+2,r*.58,'electric')}
   function vessel(x,y,z,r,h,k='venomGlass'){C(x,y,z,r+1,3,'iron');lathe(x,y,z+3,[[0,0],[r*.62,0],[r,3],[r,h-7],[r*.62,h-4],[0,h-4]],k,'z');for(let q of [4,h-3])C(x,y,z+q,r+.55,1.5,'bronze');for(let q of [-1,1])R([x+q*(r-.5),y,z+4],[x+q*(r-.5),y,z+h-1],.55,'verdigris');C(x,y,z+h,r*.38,2.8,'copper')}
   // Architectural kit: distinct silhouettes, textured carved stone and metal joinery.
   function angledBox(a,b,w,d,k){let p=v3(...a),q=v3(...b),v=q.clone().sub(p),l=v.length();if(l<.01)return;let m=p.clone().add(q).multiplyScalar(.5);part(sculpt?sculptBox(w,l,d,k,m.x+m.z):new THREE.BoxGeometry(w,l,d),k,m.x,m.z,m.y,new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize()))}
   function arch(x,y,z,r,k='stoneLight',axis=0){let pt=t=>[x+Math.cos(t)*r*Math.cos(axis),y+Math.cos(t)*r*Math.sin(axis),z+Math.sin(t)*r];for(let j=0;j<9;j++){let a=j*Math.PI/9,b=(j+1)*Math.PI/9;angledBox(pt(a),pt(b),3.5,3.5,j%3===0?'gold':k)}}
   function pillar(x,y,z,h,k='stone',w=5){B(x,y,z,w+2,w+2,2,'stoneDark');B(x,y,z+2,w,w,h-4,k);B(x,y,z+h-2,w+2,w+2,2,'stoneLight');for(let q=5;q<h-2;q+=6){B(x,y,z+q,w+.5,w+.5,.6,'bronze')}}
   function octBase(z,r,h,k='stone'){C(0,0,z,r+2,2,'stoneDark',r+1,8);C(0,0,z+2,r,h-4,k,r*.83,8);C(0,0,z+h-2,r+1,2,'stoneLight',r+1,8)}
   function buttress(x,y,z,h,k='stone'){angledBox([x,y,z],[x*.54,y*.54,z+h],4.5,5,k);B(x,y,z,6,6,2,'stoneDark');ball(x*.54,y*.54,z+h,1.2,'bronze')}
   function roofRing(z,r,k){C(0,0,z,r,2,k,r*.96,8);for(let j=0;j<8;j++){let a=j*Math.PI/4;ball(Math.cos(a)*(r-1),Math.sin(a)*(r-1),z+2,.85,'gold')}}
   function flameAt(x,y,z,r){faceted(x,y,z+r,r,'fireCore');crystal(x,y,z+r*.5,r*.8,r*3,'ember',6,.16);faceted(x+.7,y,z+r*.65,r*.55,'sunCore')}
   function jewel(x,y,z,r,k){socket(x,y,z,r*.8,'silver');faceted(x,y,z+4+r,r,k)}
   function bracedTank(x,y,z,r,h){vessel(x,y,z,r,h);for(let j=0;j<4;j++){let a=j*Math.PI/2;R([x+Math.cos(a)*r,y+Math.sin(a)*r,z+4],[x+Math.cos(a)*r,y+Math.sin(a)*r,z+h-2],.8,'bronze')}for(let q of [z+6,z+h-4])torus(x,y,q,r+.6,.65,'bronze')}
   function gauge(x,y,z,r=3){R([x,y-.5,z],[x,y+.8,z],r,'bronze',r,16);R([x,y-.85,z],[x,y-.55,z],r*.75,'stoneLight',r*.75,16);R([x,y-1,z],[x+r*.45,y-1,z+r*.4],.25,'black',.25,6)}
   function strutRing(z,r,top,topR,k='steel',n=4){for(let j=0;j<n;j++){let a=j*2*Math.PI/n;angledBox([Math.cos(a)*r,Math.sin(a)*r,z],[Math.cos(a)*topR,Math.sin(a)*topR,top],3,3,k)}}
   function floatingRing(z,r,k='gold',axis='z'){if(axis==='z')orbitRing(z,r,k,.75);else if(axis==='x')torus(0,0,z,r,.85,k,'x');else part(new THREE.TorusGeometry(r,.85,6,24),k,0,0,z)}
   // Civil architecture: tiled pitched roof and striped market canvas.
   function gable(x,y,z,w,d,rise,k='roofRed'){let half=d/2;for(let side of [-1,1]){let len=Math.hypot(half,rise),q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),side*Math.atan2(rise,half));part(new THREE.BoxGeometry(w,1.4,len),k,x,y+side*half/2,z+rise/2,q);for(let j=0;j<5;j++){let f=(j+.5)/5;R([x-w/2,y+side*half*f,z+rise*(1-f)+.8],[x+w/2,y+side*half*f,z+rise*(1-f)+.8],.4,'roofEdge',.4,6)}}R([x-w/2,y,z+rise+.8],[x+w/2,y,z+rise+.8],.85,'roofEdge');for(let s of [-1,1]){angledBox([x+s*w/2,y-half,z],[x+s*w/2,y,z+rise],1.5,1.5,'woodDark');angledBox([x+s*w/2,y,z+rise],[x+s*w/2,y+half,z],1.5,1.5,'woodDark')}}
   function awning(x,y,z,w,d,rise,k='clothRed'){let q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),Math.atan2(rise,d));for(let j=0;j<8;j++){let xx=x-w/2+(j+.5)*w/8;part(new THREE.BoxGeometry(w/8+.03,.7,Math.hypot(d,rise)),j%2?k:'linen',xx,y,z+rise/2,q);B(xx,y+d/2,z-1.5,w/8,.8,2,j%2?k:'linen')}R([x-w/2,y+d/2,z],[x+w/2,y+d/2,z],.65,'woodDark')}
   function crate(x,y,z,w=5,h=5){B(x,y,z,w,w,h,'wood');for(let s of [-1,1]){B(x+s*(w/2-.35),y,z,.7,w+.2,h,'woodDark');B(x,y+s*(w/2-.35),z,w+.2,.7,h,'woodDark')}B(x,y,z+h-.5,w+.3,w+.3,.5,'woodLight')}
   function window(x,y,z,w,h,axis=0,k='glassBlue'){if(axis===0){B(x,y,z,w+2,.9,h+2,'woodDark');B(x,y+.52,z+1,w,.55,h,k);B(x,y+.9,z+h*.48,w,.6,.65,'woodLight');B(x,y+.9,z+1,.65,.6,h,'woodLight')}else{B(x,y,z,.9,w+2,h+2,'woodDark');B(x+.52,y,z+1,.55,w,h,k);B(x+.9,y,z+h*.48,.6,w,.65,'woodLight');B(x+.9,y,z+1,.6,.65,h,'woodLight')}}
   function flag(x,y,z,w,h,k='clothRed'){B(x+w/2,y,z,w,.8,h,k);B(x+w/2,y,z+h-1,w,1,1,'gold');B(x+w/2,y,z,w,1,.8,'gold');B(x+w/2,y-.5,z+h*.25,1.5,.5,h*.55,'gold');B(x+w/2,y-.5,z+h*.49,w*.55,.5,1.3,'gold')}
    function hangingBanner(x,y,z,w,h){const g=new THREE.PlaneGeometry(w,h,18,14);part(g,'bannerFabric',x+w/2,y,z+h/2)}
    // Small sculpted leaves and smooth curved water ribbons, merged with existing material batches.
    function leaf(a,b,w,k,twist=0){
      const A=v3(...a),D=v3(...b).sub(A),L=D.length();if(L<.01)return;
      const up=D.clone().normalize(),ref=Math.abs(up.y)>.94?new THREE.Vector3(1,0,0):new THREE.Vector3(0,1,0);
      const side=new THREE.Vector3().crossVectors(up,ref).normalize().applyAxisAngle(up,twist);
      const normal=new THREE.Vector3().crossVectors(side,up).normalize();
      const mid=A.clone().addScaledVector(D,.48),tip=A.clone().add(D),ridge=mid.clone().addScaledVector(normal,w*.22);
      const left=mid.clone().addScaledVector(side,w),right=mid.clone().addScaledVector(side,-w);
      const points=[A,left,ridge,left,tip,ridge,tip,right,ridge,right,A,ridge];
      const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(points.flatMap(p=>[p.x,p.y,p.z]),3));geo.computeVertexNormals();part(geo,k,0,0,0);
    }
    function stream(points,r,k){
      const curve=new THREE.CatmullRomCurve3(points.map(p=>v3(...p)));
      part(new THREE.TubeGeometry(curve,Math.max(12,points.length*3),r,7,false),k,0,0,0);
    }
    function ellipsoid(x,y,z,rx,ry,rz,k){
      const geo=new THREE.SphereGeometry(1,12,8);geo.scale(rx,rz,ry);part(geo,k,x,y,z);
    }
    function taperedStream(points,r0,r1,k){
 const curve=new THREE.CatmullRomCurve3(points.map(p=>v3(...p))),segments=Math.max(18,points.length*4),sides=9;
 const geo=new THREE.TubeGeometry(curve,segments,1,sides,false),pos=geo.getAttribute('position');
 for(let i=0;i<=segments;i++){const t=i/segments,c=curve.getPointAt(t),r=r0+(r1-r0)*t;for(let j=0;j<=sides;j++){const n=i*(sides+1)+j;pos.setXYZ(n,c.x+(pos.getX(n)-c.x)*r,c.y+(pos.getY(n)-c.y)*r,c.z+(pos.getZ(n)-c.z)*r);}}
 geo.computeVertexNormals();part(geo,k,0,0,0);
}
const kit={taperedStream,leaf,stream,ellipsoid,hangingBanner,gable,awning,crate,window,flag,B,C,R,ball,torus,lathe,slab,masonry,foundation,deck,railing,barrel,gear,tank,bow,crystal,faceted,orbitRing,column,socket,bowl,inscription,pipe,coilColumn,vessel,angledBox,arch,pillar,octBase,buttress,roofRing,flameAt,jewel,bracedTank,gauge,strutRing,floatingRing};
    const ops=towerModels[modelKey(type,tier,branch)];if(!ops)throw Error('Missing tower asset '+type);
    for(const [assembly,primitive,...args] of ops){stage=assembly;kit[primitive](...args)}
   const result={};
   for(let [name,groups] of Object.entries(chunks)){result[name]=[];for(let [key,b] of groups){let geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));geo.computeBoundingSphere();result[name].push({geo,material:craftedMaterials[key]})}}
   return result;
  }

return buildCrafted;
}
