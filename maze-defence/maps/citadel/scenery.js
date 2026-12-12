// Four-sided central fortress, confined to the reserved 3x3 (144 x 144) tiles.
function buildCitadel(kit,g,lanes){const {THREE,box,stoneWall,cylinderAt,torchAt,banner,turretKeep,roof,crenels}=kit;
 box(g,0,0,0,140,140,3,'#555d55');box(g,0,0,3,136,136,2,'#a39d88');
 for(const x of [-49,49])for(const y of [-49,49])turretKeep(g,x,y,14,64,'#536d89',true);
 for(let k=0;k<4;k++){const face=new THREE.Group();face.rotation.y=[0,-Math.PI/2,Math.PI,Math.PI/2][k];g.add(face);const l=lanes.find(l=>l.direction===['N','E','S','W'][k])||{color:'#77766b'};
  for(const sign of [-1,1]){stoneWall(face,sign*35,-60,5,43,8,28,'#999b88');crenels(face,sign*35,-60,33,43,8);stoneWall(face,sign*19,-57,5,11,17,39,'#a9a491');crenels(face,sign*19,-57,44,11,17);torchAt(face,sign*18,-65,15);banner(face,sign*20,-66,27,l.color)}
  stoneWall(face,0,-57,29,28,17,16,'#ada593');crenels(face,0,-57,45,30,17);
  for(let n=0;n<11;n++){const a=Math.PI*(n+.5)/11;let m=box(face,Math.cos(a)*13,-66,18+Math.sin(a)*13-2,4.2,3,4.5,n===5?'#e0ceb0':'#c2b69d');m.rotation.z=a-Math.PI/2}
  box(face,0,-51,5,24,2,23,'#49392e');for(let n=-4;n<=4;n++)box(face,n*2.6,-52.5,6,.9,.8,21,'#7b6042');for(let z of [12,24])box(face,0,-53,z,24,1.2,1.8,'#4a5252');
  for(let n=0;n<5;n++)box(face,0,-70+n*5,.05,25,4.8,.8,n%2?'#9e9e8e':'#b4ad97');
 }
 stoneWall(g,0,0,5,44,44,72,'#a7a491');crenels(g,0,0,77,46,46);turretKeep(g,0,0,13,104,'#486981',true);
 for(const k of [0,1,2,3]){const a=k*Math.PI/2,x=Math.sin(a)*23,y=Math.cos(a)*23;const window=box(g,x,y,42,4,1.1,14,'#384342');window.rotation.y=a}
 cylinderAt(g,0,0,130,.85,16,'#725e43',.85,8);box(g,5,0,137,12,.7,7,'#d9b36a');
}
