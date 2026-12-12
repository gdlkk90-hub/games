registerMap('frontier',21,n=>edgeKeepLayout(n,battleDirection('N'),1));
function triadLayout(n,baseDirection){const m=Math.floor(n/2),edge={N:[m,0],E:[n-1,m],S:[m,n-1],W:[0,m]},bases={N:[m,1],E:[n-2,m],S:[m,n-2],W:[1,m]},offset={N:[0,-1],E:[1,0],S:[0,1],W:[-1,0]},rot={N:Math.PI,E:Math.PI/2,S:0,W:-Math.PI/2},colors={N:'#edb765',E:'#8ed5f4',S:'#ec9b92',W:'#a7d89e'},names={N:'NORTH',E:'EAST',S:'SOUTH',W:'WEST'};
 const [cx,cy]=bases[baseDirection],c=cy*n+cx,footprint=new Set(Array.from({length:9},(_,i)=>(cy-1+Math.floor(i/3))*n+cx-1+i%3));
 const lanes=optionDirections.filter(d=>d!==baseDirection).map(d=>{const [x,y]=edge[d],[dx,dy]=offset[d];return mapLane(y*n+x,(cy+dy)*n+cx+dx,colors[d],names[d]+' SPAWN',names[d]+' GATE',d+' SPAWN',d+' GATE',d,rot[d])});
 return {name:'The Triad',size:n,central:true,objectiveTile:c,baseDirection,objective:'THE BASTION',shortObjective:'BASTION',lanes,reserved:footprint,ruins:new Set(),description:'31 × 31 battlefield. Three armies converge on the '+names[baseDirection].toLowerCase()+' edge fortress.',routeHeading:lanes.map(l=>l.direction).join(' / ')+' routes',hint:'Protect the Bastion on the '+names[baseDirection].toLowerCase()+' edge. All three routes must remain open.'}
}
registerMap('triad',31,n=>triadLayout(n,battleDirection('N')));
