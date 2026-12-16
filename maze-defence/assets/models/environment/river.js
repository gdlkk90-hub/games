function createRiver(kit){const {THREE,worldHalf,riverY,riverWidth,riverLevel,landHeight,rock,scenery,animateRiverMaterial}=kit;
  // The river is a continuous ribbon cut into the landscape, from its western edge to its eastern edge.
  function addCreek(){
    const verts=[],indices=[],colors=[];const steps=320;
    const deep=new THREE.Color('#3d747b'),shallow=new THREE.Color('#6eaba7');
    for(let j=0;j<=steps;j++){
      let x=-worldHalf+j*worldHalf*2/steps,y=riverY(x),w=riverWidth(x)+6;
      for(let side of [-1,-.63,0,.63,1]){verts.push(x,riverLevel,y+side*w);let c=deep.clone().lerp(shallow,Math.abs(side)*.72);colors.push(c.r,c.g,c.b)}
      if(j<steps)for(let k=0;k<4;k++){let a=j*5+k;indices.push(a,a+5,a+1,a+1,a+5,a+6)}
    }
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geo.setIndex(indices);geo.computeVertexNormals();
    const material=new THREE.MeshStandardMaterial({vertexColors:true,metalness:.08,roughness:.27,side:THREE.DoubleSide});const water=new THREE.Mesh(geo,animateRiverMaterial?animateRiverMaterial(material):material);water.receiveShadow=true;scenery.add(water);
    for(let j=0;j<104;j++){let x=-worldHalf+25+j*(worldHalf*2-50)/103,y=riverY(x)+(j%2?1:-1)*(riverWidth(x)+21);rock(scenery,x,y,landHeight(x,y)+3,7+j%3*3,4+j%4,9,j%2?'#849180':'#697b6e',j*.9)}
  }
  addCreek();

}
