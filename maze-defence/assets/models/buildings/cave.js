function buildCave(kit,g,lane,k){const {THREE,rock,box,torchAt,meshPart,coneGeo,mat}=kit;
const n=20,stone=['#686c62','#8b8c7e','#777a70','#525c53','#a09d8a'];
    const moss=['#526f43','#657e4c','#71864f'];
    function shell(rings,colors){
      const verts=[],indices=[],cols=[];
      for(let r=0;r<rings.length;r++)for(let j=0;j<=n;j++){
        let a=Math.PI*j/n,p=rings[r](a,j);verts.push(p[0],p[2],p[1]);
        let c=new THREE.Color(colors(r,a,j));cols.push(c.r,c.g,c.b);
        if(r<rings.length-1&&j<n){let q=r*(n+1)+j;indices.push(q,q+n+1,q+1,q+1,q+n+1,q+n+2)}
      }
      let geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));geo.setIndex(indices);geo.computeVertexNormals();
      let m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,side:THREE.DoubleSide,flatShading:true}));m.castShadow=true;m.receiveShadow=true;g.add(m);
    }
    const ring=(rx,h,y,rough=0)=>(a,j)=>[(rx+rough*Math.sin(j*2.4))*Math.cos(a),y+rough*.4*Math.cos(j*1.7),(h+rough*Math.cos(j*1.2))*Math.sin(a)];
    // Broad, irregular rock mass extending into the continuous hill, not a smooth green dome.
    const entry=ring(25,42,-19);
    shell([entry,ring(33,48,-17,2),ring(59,76,3,7),ring(76,87,32,9),ring(88,66,69,6),ring(90,48,110,5),ring(85,23,156,4)],(r,a,j)=>r<4?stone[(r+Math.floor(j/3))%stone.length]:moss[(r+Math.floor(j/5))%3]);
    shell([entry,ring(24,39,-4),ring(23,37,20),ring(21,34,51)],(r)=>['#343b32','#222b23','#131b16','#0e1310'][r]);
    // A dark recessed arch silhouette remains legible at gameplay zoom.
    const silhouette=new THREE.Shape();silhouette.moveTo(-21,0);silhouette.lineTo(21,0);silhouette.absellipse(0,0,21,34,0,Math.PI,false,0);silhouette.lineTo(-21,0);
    const dark=new THREE.Mesh(new THREE.ShapeGeometry(silhouette,24),new THREE.MeshBasicMaterial({color:'#101612',side:THREE.DoubleSide}));
    dark.position.set(0,.3,50);g.add(dark);
    box(g,0,16,-.2,49,72,.45,'#515247');
    // Layered broken escarpments flank the opening. No rocks intrude into the central passage.
    for(let side of [-1,1]){
      const blocks=[[43,-7,15,15,18,17],[49,8,36,17,23,20],[57,18,60,19,22,21],[72,38,40,19,22,23],[78,61,18,18,15,23],[37,-13,27,10,17,11],[47,40,72,15,12,18],[66,82,46,17,15,22]];
      blocks.forEach(([x,y,z,w,h,d],q)=>{let m=rock(g,side*x,y,z,w,h,d,stone[(q+(side>0?1:0))%stone.length],q*.73+side);m.rotation.z=side*(q%3-1)*.14});
      // Angular strata and small moss patches blend the cliff into its wooded slopes.
      for(let q=0;q<4;q++){let x=side*(50+q*9),y=14+q*19;rock(g,x,y,24+q*4,13+q,3.2,13,stone[(q+1)%stone.length],q*.37)}
      for(let q=0;q<4;q++)rock(g,side*(31+q*7),-22+q*4,3+q%2,4.5+q%3,3.5+q%2,5,stone[q%stone.length],q*.91);
      torchAt(g,side*29,-25,9);
    }
    // Larger capstones above the entrance, kept entirely over the roofline.
    for(let q=0;q<5;q++){let x=(q-2)*15;rock(g,x,8+q%2*9,59+Math.cos(q)*5,12+q%2*3,13,17,stone[(q+2)%stone.length],q*.77)}
    for(let q=0;q<4;q++){let x=(q-1.5)*20;rock(g,x,40+q%2*12,79+q%2*5,18,11,20,moss[q%3],q*.7)}
    if(k){
      // Heavy timber mine portal, visibly different from the natural North cave.
      for(let y of [-23,2,24]){let h=y===-23?34:30;for(let side of [-1,1]){box(g,side*21,y,0,6,6,h,'#79583b');box(g,side*21,y,h-6,7,7,2.5,'#424e47');box(g,side*21,y,5,7,7,2,'#424e47')}box(g,0,y,h,48,7,5.5,'#98734a')}
      for(let x of [-8,8])box(g,x,1,.35,1.4,56,.55,'#606b68');for(let q=0;q<12;q++)box(g,0,-26+q*5,.1,22,1.8,.6,'#695038');
    }else{
      // Natural stone portal: uneven edges, no perfectly circular row of little stones.
      for(let side of [-1,1])for(let q=0;q<3;q++){let m=meshPart(g,coneGeo,side*(36+q*6),-15+q*7,9+q*3,4.3,16+q*4,4.3,mat(q%2?'#a7c7c8':'#70a8b5',.15,.32,true));m.rotation.z=side*(.2+q*.08)}
    }
  
}
