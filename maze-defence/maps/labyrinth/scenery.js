function buildLabyrinthSanctuary(kit,g,lanes){const {THREE,box,stoneWall,cylinderAt,torchAt,roof,meshPart,sphereGeo,mat}=kit;
 box(g,0,0,0,116,116,3,'#666473');box(g,0,0,3,108,108,2,'#a29baa');cylinderAt(g,0,0,5,39,5,'#858192',38,12);cylinderAt(g,0,0,10,23,5,'#b8b0bf',22,12);
 for(let j=0;j<8;j++){let a=j*Math.PI/4,x=Math.cos(a)*40,y=Math.sin(a)*40;if(j%2===0){box(g,x,y,5,17,17,2,'#d2c3df');torchAt(g,x,y,7)}else{cylinderAt(g,x,y,5,6,30,'#9d97ad',5,8);cylinderAt(g,x,y,35,8,3,'#c8bdd2',7,8);roof(g,x,y,38,8,8,'#797390')}}
 let crystal=new THREE.Mesh(new THREE.OctahedronGeometry(1),mat('#c4a2ff',.10,.35,true));crystal.scale.set(20,32,20);crystal.position.set(0,47,0);g.add(crystal);
 const torus=new THREE.Mesh(new THREE.TorusGeometry(29,1.2,6,32),mat('#cfb8ff',.15,.45,true));torus.rotation.x=Math.PI/2;torus.position.y=23;g.add(torus);
 for(const x of [-45,45])for(const y of [-45,45])box(g,x,y,5,12,12,8,'#817d8e');
}
function buildLabyrinthRuin(kit,g,i){const {box,stoneWall,rock}=kit;box(g,0,0,0,40,37,3,'#777a72');stoneWall(g,0,0,3,36,13,9+i%6,'#93948b');box(g,-11,0,12+i%6,10,14,5,'#b0aea0');rock(g,11,10,4,8,5,7,'#777b71',i*.3)}
