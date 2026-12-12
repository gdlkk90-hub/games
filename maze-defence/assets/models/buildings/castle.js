function buildCastle(kit,g,lane,k){const {box,stoneWall,cylinderAt,torchAt,banner,turretKeep,roof,crenels}=kit;
const roofColor=k?'#486983':'#566f89';
    // Full fortified compound on a raised plinth, retaining the inward-facing gate.
    box(g,0,29,0,91,101,3,'#555d55');box(g,0,29,3,86,96,2,'#a39d88');
    for(let x of [-32,32]){stoneWall(g,x,30,5,7,82,23,'#929580');crenels(g,x,30,28,7,82)}
    stoneWall(g,0,70,5,65,8,24,'#929580');crenels(g,0,70,29,65,8);
    // Tall gatehouse, dressed arch voussoirs, reinforced side towers.
    for(let side of [-1,1]){
      stoneWall(g,side*22,4,5,14,29,45,'#a9a491');
      box(g,side*15.8,-11,5,4.6,5,20,'#d0c4aa');
      turretKeep(g,side*28,7,13.8,64,roofColor,true);
      cylinderAt(g,side*28,7,38,14.4,2.8,'#c3bba2',14.4);
      torchAt(g,side*22,-12,18);banner(g,side*23,-12,30,lane.color);
    }
    stoneWall(g,0,4,36,37,29,19,'#a9a491');crenels(g,0,4,55,39,29);
    const archR=15,baseZ=23;
    for(let n=0;n<13;n++){let a=Math.PI*(n+.5)/13;let m=box(g,Math.cos(a)*(archR+1.6),-11,baseZ+Math.sin(a)*(archR+1.6)-2.5,5.1,4.6,5.0,n===6?'#e3d0a6':'#c5bca5');m.rotation.z=a-Math.PI/2}
    box(g,0,16,5,27,2,28,'#4d3829');for(let n=-4;n<=4;n++)box(g,n*3,14.7,6,.85,1,25,'#8a6642');
    for(let z of [12,25])box(g,0,14.1,z,27,1,2,'#414e50');
    for(let x of [-10,10]){box(g,x,13.5,6,1.5,1,25,'#475154');for(let z of [11,24])box(g,x,12.7,z,2.4,1,2.4,'#bb9b5c')}
    // Inner citadel and flanking rear turrets, with differentiated rooflines.
    stoneWall(g,0,45,5,31,30,k?51:64,'#a4a18d');
    for(let side of [-1,1]){
      box(g,side*15.8,45,20,1,5,16,'#333f42');box(g,side*15.8,45,40,1,5,12,'#333f42');
      box(g,side*17,45,18,3,7,2,'#c9bea3');turretKeep(g,side*29,65,9.5,42,roofColor,false);
    }
    let top=k?56:69;crenels(g,0,45,top,33,32);
    if(k){roof(g,0,45,top+8,15,21,roofColor)}else{turretKeep(g,0,45,9,top+16,roofColor,true)}
    // Pennant on the principal tower, broad stone stairs along the entrance axis.
    cylinderAt(g,0,45,k?top+28:top+41,.65,13,'#725e43',.65,8);
    box(g,5,45,k?top+32:top+45,10,.65,7,lane.color);
    for(let n=0;n<4;n++)box(g,0,-13-n*5,0,29,4.8,Math.max(.8,4.5-n*1.0),n%2?'#9e9e8e':'#b4ad97');
  
}

