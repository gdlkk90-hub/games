function enemyGeometry(kind,phase){if(expansionEnemies[kind])kind=expansionEnemies[kind][1];
 const faces=[];let moving=false;
  function face(v,c){faces.push({v,c,moving});}
 function prism(x,y,z,rings,c,n=8,rot=Math.PI/4){const rr=rings.map(([rx,ry,h])=>Array.from({length:n},(_,i)=>[x+Math.cos(rot+i*2*Math.PI/n)*rx,y+Math.sin(rot+i*2*Math.PI/n)*ry,z+h]));for(let k=0;k<rr.length-1;k++)for(let i=0;i<n;i++){let j=(i+1)%n;face([rr[k][i],rr[k][j],rr[k+1][j],rr[k+1][i]],c)}face(rr.at(-1),c);face([...rr[0]].reverse(),c);}
 function box(x,y,z,w,d,h,c){const a=[[x-w/2,y-d/2,z],[x+w/2,y-d/2,z],[x+w/2,y+d/2,z],[x-w/2,y+d/2,z]],b=a.map(([x,y,z])=>[x,y,z+h]);for(let i=0;i<4;i++)face([a[i],a[(i+1)%4],b[(i+1)%4],b[i]],c);face(b,c);face([...a].reverse(),c)}
 function rod(a,b,r,c,n=8,r2=r){let v=b.map((q,i)=>q-a[i]),l=Math.hypot(...v);if(l<.01)return;v=v.map(q=>q/l);let w=Math.abs(v[2])>.9?[1,0,0]:[0,0,1];let u=[v[1]*w[2]-v[2]*w[1],v[2]*w[0]-v[0]*w[2],v[0]*w[1]-v[1]*w[0]],ul=Math.hypot(...u);u=u.map(q=>q/ul);w=[v[1]*u[2]-v[2]*u[1],v[2]*u[0]-v[0]*u[2],v[0]*u[1]-v[1]*u[0]];let rings=[a,b].map((p,j)=>Array.from({length:n},(_,i)=>p.map((q,k)=>q+(j?r2:r)*(u[k]*Math.cos(i*2*Math.PI/n)+w[k]*Math.sin(i*2*Math.PI/n))))) ;for(let i=0;i<n;i++)face([rings[0][i],rings[0][(i+1)%n],rings[1][(i+1)%n],rings[1][i]],c);face(rings[1],c);face([...rings[0]].reverse(),c);}
 function gem(x,y,z,r,h,c){prism(x,y,z,[[r*.55,r*.55,0],[r,r,h*.28],[r*.72,r*.72,h*.72],[.15,.15,h]],c,5,0)}
 function sphere(x,y,z,r,c){prism(x,y,z,[[.1,.1,-r],[r*.72,r*.72,-r*.7],[r,r,0],[r*.72,r*.72,r*.7],[.1,.1,r]],c,8,0)}

 const sw=Math.sin(phase),co=Math.cos(phase),bob=(1-Math.abs(co))*.8;
 const leather='#584439',steel='#788a93',edge='#b6c0c2',cloth='#a34c3c',skin='#b78c69',boot='#353331';
 function limb(a,b,r,c){rod(a,b,r,c,6,r*.82)}
 function joint(x,y,z,r,c){prism(x,y,z,[[.1,.1,-r],[r,r,0],[.1,.1,r]],c,6,0)}
 function blade(a,b,r,c=edge){rod(a,b,r,c,4,.1)}
 function humanoid(opt={}){
   let {body=cloth,armor=false,faceColor=skin,large=false,fast=false,element=null,boss=false}=opt;
   let w=large?1.32:1,h=fast?.93:1, hip=12*h+bob, shoulder=23*h+bob, head=29*h+bob;
   let metal=element==='ice'?'#74aabd':steel, accent=element==='ice'?'#c3edf8':boss?'#d3ae67':edge;
   for(let side of [-1,1]){
     let y=side*3.2*w,swing=sw*side*(fast?6.2:4.8),lift=Math.max(0,co*side)*3;
     let a=[0,y,hip],b=[swing*.62+1,y,6.5*h+lift*.45],c=[swing,y,1.8+lift];
     limb(a,b,2.5*w,armor?metal:leather);joint(...b,2.5*w,armor?accent:body);limb(b,c,2.15*w,armor?metal:boot);
     box(c[0]+1.6,c[1],c[2]-.9,5.8*w,3.8*w,2.5,boot);
   }
   prism(0,0,hip-1,[[3.8*w,5*w,0],[4.8*w,6*w,5*h],[3.9*w,6.7*w,10*h]],armor?metal:body,8,Math.PI/8);
   box(0,0,hip,8*w,11*w,2,leather);box(4.3*w,0,hip,1.2,3,2.5,boss?'#d3ae67':edge);
   if(armor){box(4.0*w,0,hip+4,1.1,7*w,4.2*h,accent);box(-3.6*w,0,hip+3,1,7*w,5*h,shade(metal,.8))}
   rod([0,0,shoulder-1],[0,0,head-3],2.1,faceColor,6);
   prism(.5,0,head-3.2,[[2.8*w,2.9*w,0],[3.6*w,3.4*w,3],[2.4*w,2.7*w,6]],faceColor,8,0);
   if(armor||!large&&!fast){prism(.1,0,head-1,[[3.9*w,3.8*w,0],[3.9*w,3.8*w,2.8],[2.8*w,2.7*w,5],[.4,.4,6.5]],armor?metal:'#70695b',8,0);box(4*w,0,head-.2,.6,4*w,1,'#222b30');if(boss){for(let side of [-1,1])blade([0,side*3.4,head+2],[-1,side*6.3,head+8],1.8,accent)}}
   else{for(let side of [-1,1])box(3.4*w,side*1.35*w,head-.1,.7,.8,.8,'#241e1a');if(large)for(let side of [-1,1])blade([3.2,side*2.3,head-2],[5,side*2.3,head+1],.9,'#e1d6b1')}
   for(let side of [-1,1]){
     let swing=-sw*side*4.1, a=[0,side*7*w,shoulder-1],b=[swing*.6,side*8*w,shoulder-6],c=[swing+2,side*8*w,shoulder-11];
     joint(...a,armor?3.4*w:2.6*w,armor?accent:body);limb(a,b,2.1*w,armor?metal:faceColor);limb(b,c,1.8*w,armor?metal:faceColor);joint(...c,1.8*w,armor?leather:faceColor);
     if(side===-1&&!element){if(large&&!boss){limb([c[0],c[1],c[2]-3],[c[0]+4,c[1],c[2]+8],2.1,'#72523b');joint(c[0]+5,c[1],c[2]+9,3.8,'#78583c')}else{limb([c[0],c[1],c[2]-3],[c[0],c[1],c[2]+2],.9,leather);rod([c[0],c[1]-2.5,c[2]+1],[c[0],c[1]+2.5,c[2]+1],.65,accent,4);blade([c[0],c[1],c[2]+2],[c[0]+4,c[1],c[2]+(boss?17:11)],boss?2:1.2,accent)}}
     if(side===1&&(armor||!fast&&!large&&!element)){let yy=c[1]+1.2;rod([c[0]+1,yy,c[2]+5],[c[0]+1,yy+.8,c[2]+5],5.1,armor?metal:'#8d5d43',6,5.1);rod([c[0]+1,yy+.9,c[2]+5],[c[0]+1,yy+1.4,c[2]+5],1.65,accent,6)}
   }
   if(element==='ice'){for(let side of [-1,1])gem(-1,side*6,shoulder-1,3.2,8,'#b3e6f5');gem(-4,0,shoulder-2,3,9,'#81cfe9')}
   if(boss){for(let side of [-1,1])gem(-1,side*8,shoulder-1,2.7,5,'#dbb36e');box(-4.6,0,hip+1,1,9,10,'#793a42')}
 }
 if(kind==='ram'||kind==='catapult'){box(0,0,4,30,16,4,'#876340');for(let x of [-11,11])for(let y of [-9,9])rod([x,y-1.5,5],[x,y+1.5,5],5.5,'#646e70',12);if(kind==='ram'){for(let x of [-10,10])for(let y of [-6,6])box(x,y,8,3,3,15,'#8d6948');box(0,0,22,30,18,3,'#8b6543');rod([-16,0,14],[20,0,14],3.6,'#a6a294',8)}else{box(-4,0,8,8,10,13,'#785d42');rod([8,0,13],[-15,0,27],2.5,'#85633d');sphere(-15,0,28,4,'#99988c')}}
 else if(kind==='demolition'){humanoid({body:'#77704a',faceColor:'#92a15f',fast:true});prism(-5,0,15,[[3.7,3.7,0],[4,4,3],[3.7,3.7,8]],'#86613b');gem(-5,0,23,1,2,'#ffb55d')}
 else if(kind==='siegetroll')humanoid({body:'#846b49',faceColor:'#8e9b64',large:true});
 else if(kind==='siegegolem')humanoid({armor:true,large:true,faceColor:'#87988d'});
 else if(kind==='infantry')humanoid();
 else if(kind==='runner')humanoid({body:'#b39a57',fast:true});
 else if(kind==='armored')humanoid({armor:true});
 else if(kind==='boss')humanoid({armor:true,large:true,boss:true});
 else if(kind==='troll')humanoid({body:'#586744',faceColor:'#79915c',large:true});
 else if(kind==='frost')humanoid({armor:true,large:true,element:'ice',faceColor:'#a2d9e9'});
 else if(kind==='swarm'||kind==='venom'){
   let venom=kind==='venom',c=venom?'#526c36':'#827550',a=venom?'#91b950':'#a79661';
   prism(0,0,5,[[6,3.6,0],[8,4.7,4],[5.5,3.8,7]],c,8,0);
   joint(6,0,7,3.2,a);for(let y of [-1.6,1.6])joint(8.3,y,8,.9,venom?'#e3d862':'#de8650');
   for(let j=0;j<3;j++)for(let side of [-1,1]){let x=4-j*4,step=Math.sin(phase+j*1.8+(side===1?Math.PI:0))*3;let p=[x,side*3,8],q=[x+step*.5,side*7,5],r=[x+step,side*8,1];limb(p,q,1.3,c);limb(q,r,1.05,a)}
   if(venom){for(let j=0;j<3;j++)gem(-4+j*3,0,11,2,5-j*.5,'#9fc45c');for(let side of [-1,1])blade([7,side*2,6],[11,side*3,4],1.1,'#c3cf91')}
   else for(let side of [-1,1])rod([6,side*1.7,8],[11,side*4,11],.65,'#a49b73',5,.2);
 }else if(kind==='fire'||kind==='storm'){
   let fire=kind==='fire',c=fire?'#9e4329':'#4c426d',a=fire?'#f07536':'#9f83d3',hot=fire?'#ffe19b':'#ded2ff';
   let z=2+bob+(fire?0:3);
   prism(0,0,z,[[1,1,0],[6,5,6],[7,6,13],[4,4,19]],c,7,0);
   gem(0,0,z+9,5,15,a);gem(0,0,z+14,2.7,12,hot);
   for(let side of [-1,1]){let b=[sw*side*2,side*9,z+14+co*side*2],d=[sw*side*3+3,side*12,z+9];joint(0,side*5,z+16,3.2,c);limb([0,side*5,z+16],b,2.4,a);limb(b,d,1.8,c);gem(...d,2.5,6,a)}
   for(let i=0;i<4;i++){let t=i*Math.PI/2+phase*.25;gem(Math.cos(t)*5,Math.sin(t)*5,z+1,2.1,7+Math.sin(phase+i)*2,a)}
   joint(2,0,z+24,3.5,a);for(let side of [-1,1])joint(4,side*1.2,z+24,.8,hot);
 }
 return faces;
}
function enemyScale(e){if(foundryEnemyStats[e.kind])return foundryEnemyStats[e.kind].scale||1;if(expansionEnemies[e.kind]){const d=enemyStats[e.kind];return d.scale*enemyScale({kind:d.model})}return e.kind==='boss'?1.48:e.kind==='swarm'?.78:e.kind==='runner'?.88:e.kind==='frost'?1.15:1}
