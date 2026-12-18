// Procedural low-poly tower meshes. World-space faces are projected by the free camera.
const modelCache=new Map();
function towerGeometry(type,tier=1,branch=0){
 if(type==='market'||supportBuildings[type]){const c=stats({type,tier,branch}).color,h=type==='market'?20+tier*8:32;const faces=[];function cube(x,y,z,w,d,h,c){let a=[x-w/2,y-d/2,z],b=[x+w/2,y-d/2,z],e=[x+w/2,y+d/2,z],f=[x-w/2,y+d/2,z],A=[a[0],a[1],z+h],B=[b[0],b[1],z+h],E=[e[0],e[1],z+h],F=[f[0],f[1],z+h];for(const v of [[a,b,B,A],[b,e,E,B],[e,f,F,E],[f,a,A,F],[A,B,E,F]])faces.push({v,c,moving:false})}cube(0,0,0,42,42,5,'#707c70');cube(0,0,5,31,31,h-5,c);cube(0,0,h,37,37,4,'#776c52');cube(0,0,h+4,12,12,9,c);return faces}
 const key=[type,tier,branch].join(':');if(modelCache.has(key))return modelCache.get(key);
 const faces=[];let moving=false;const stone='#81877d',dark='#414d4d',trim='#a5a28d',wood='#906445',iron='#53666b',bronze='#a87c46',gold='#e5b76a';
 function face(v,c){faces.push({v,c,moving});}
 function prism(x,y,z,rings,c,n=8,rot=Math.PI/4){const rr=rings.map(([rx,ry,h])=>Array.from({length:n},(_,i)=>[x+Math.cos(rot+i*2*Math.PI/n)*rx,y+Math.sin(rot+i*2*Math.PI/n)*ry,z+h]));for(let k=0;k<rr.length-1;k++)for(let i=0;i<n;i++){let j=(i+1)%n;face([rr[k][i],rr[k][j],rr[k+1][j],rr[k+1][i]],c)}face(rr.at(-1),c);face([...rr[0]].reverse(),c);}
 function box(x,y,z,w,d,h,c){const a=[[x-w/2,y-d/2,z],[x+w/2,y-d/2,z],[x+w/2,y+d/2,z],[x-w/2,y+d/2,z]],b=a.map(([x,y,z])=>[x,y,z+h]);for(let i=0;i<4;i++)face([a[i],a[(i+1)%4],b[(i+1)%4],b[i]],c);face(b,c);face([...a].reverse(),c)}
 function rod(a,b,r,c,n=8,r2=r){let v=b.map((q,i)=>q-a[i]),l=Math.hypot(...v);if(l<.01)return;v=v.map(q=>q/l);let w=Math.abs(v[2])>.9?[1,0,0]:[0,0,1];let u=[v[1]*w[2]-v[2]*w[1],v[2]*w[0]-v[0]*w[2],v[0]*w[1]-v[1]*w[0]],ul=Math.hypot(...u);u=u.map(q=>q/ul);w=[v[1]*u[2]-v[2]*u[1],v[2]*u[0]-v[0]*u[2],v[0]*u[1]-v[1]*u[0]];let rings=[a,b].map((p,j)=>Array.from({length:n},(_,i)=>p.map((q,k)=>q+(j?r2:r)*(u[k]*Math.cos(i*2*Math.PI/n)+w[k]*Math.sin(i*2*Math.PI/n))))) ;for(let i=0;i<n;i++)face([rings[0][i],rings[0][(i+1)%n],rings[1][(i+1)%n],rings[1][i]],c);face(rings[1],c);face([...rings[0]].reverse(),c);}
 function gem(x,y,z,r,h,c){prism(x,y,z,[[r*.55,r*.55,0],[r,r,h*.28],[r*.72,r*.72,h*.72],[.15,.15,h]],c,5,0)}
 function sphere(x,y,z,r,c){prism(x,y,z,[[.1,.1,-r],[r*.72,r*.72,-r*.7],[r,r,0],[r*.72,r*.72,r*.7],[.1,.1,r]],c,8,0)}
 function floor(c=stone){box(0,0,0,43,43,2,dark);prism(0,0,2,[[29,29,0],[27,27,3]],shade(c,.77),4);box(0,0,5,37,37,2,c);for(let a of [-15,15])for(let b of [-15,15]){box(a,b,7,6,6,2,trim);box(a,b,9,3,3,1,shade(trim,1.1))}for(let a of [-1,1]){box(a*18.8,0,3,.7,30,1.3,shade(c,.55));box(0,a*18.8,3,30,.7,1.3,shade(c,.55))}}
 function masonry(z,h,w=27,c=stone){box(0,0,z,w,w,h,shade(c,.82));let count=Math.ceil(h/6);for(let row=0;row<count;row++){let zz=z+row*6,hh=Math.min(5.5,h-row*6);if(hh<=0)continue;for(let side of [-1,1])for(let j=0;j<3;j++){let ww=w/3-.45,off=-w/2+w/6+j*w/3,cc=shade(c,.88+((row*7+j*3+(side+1)*2)%9)*.026);box(off,side*(w/2+.12),zz,ww,.65,hh,cc);box(side*(w/2+.12),off,zz,.65,ww,hh,shade(cc,.97))}}for(let x of [-1,1])for(let y of [-1,1]){box(x*(w/2-1),y*(w/2-1),z,3,3,h,shade(c,1.07))}if(h>13){for(let side of [-1,1]){box(side*(w/2+.52),0,z+5,.45,3,8,'#28352f');box(0,side*(w/2+.52),z+5,3,.45,8,'#28352f')}}}
 function deck(z,w=35,c=trim){box(0,0,z,w-3,w-3,1.5,shade(c,.7));box(0,0,z+1.5,w,w,2.5,c);box(0,0,z+4,w-3,w-3,2,dark);for(let a of [-1,1]){box(a*(w/2-1),0,z+4,2,w-4,1.5,shade(c,1.13));box(0,a*(w/2-1),z+4,w-4,2,1.5,shade(c,1.13))}}
 function battlements(z,w=32){for(let a of [-1,1])for(let b of [-1,0,1]){box(a*(w/2-2),b*(w/2-3),z,5,5,6,stone);if(b===0)box(0,a*(w/2-2),z,6,5,6,stone)}}
 function torch(x,y,z,r=5,c='#ff903a'){prism(x,y,z,[[r*.65,r*.65,0],[r,r,4],[r*.9,r*.9,6]],bronze,8);gem(x,y,z+5,r*.75,r*2.4,c);gem(x,y,z+5,r*.38,r*1.5,'#ffe39b')}
 function coil(x,y,z,r,h,c='#bc8a5b'){rod([x,y,z],[x,y,z+h],r*.42,iron);for(let k=0;k<h;k+=5)prism(x,y,z+k,[[r,r,0],[r,r,2]],c,10,0)}
 function barrel(x,y,z,len,r,c=iron,rise=0){rod([x,y,z],[x+len,y,z+rise],r,c,10,r*.85);rod([x+len-3,y,z+rise*.85],[x+len+.4,y,z+rise],r*1.06,bronze,10);rod([x+len+.45,y,z+rise],[x+len+.8,y,z+rise],r*.65,'#151c21',10);}
 function bow(z,width,len,repeater=false){box(0,0,z-2,23,7,5,wood);rod([-8,0,z],[len,0,z],2,iron);for(let s of [-1,1]){rod([len-4,0,z],[len-7,s*width*.55,z],2.2,wood);rod([len-7,s*width*.55,z],[len-16,s*width,z],1.5,wood);rod([len-16,s*width,z],[-7,0,z],.48,'#ebd5a2',5)}if(repeater){box(-5,0,z+2,14,12,5,wood);for(let y of [-4,0,4])rod([-6,y,z+8],[12,y,z+8],.8,iron)}}
 function tank(x,y,z,r,h,c){prism(x,y,z,[[r*.8,r*.8,0],[r,r,3],[r,r,h-3],[r*.8,r*.8,h]],c,10,0);for(let a of [4,h-5])prism(x,y,z+a,[[r*1.06,r*1.06,0],[r*1.06,r*1.06,2]],bronze,10,0);rod([x,y,z+h],[x,y,z+h+3],r*.38,iron);}
 const T=tier===3, B=T&&branch===1, H=tier===1?0:tier===2?7:13;
 if(type==='casino'){
  const h=19+tier*5,roof=branch?'#8a536c':'#5e456f',trimGold='#d7b96b';
  box(0,0,0,43,43,3,'#56545c');box(0,0,3,39,39,3,'#b6a7a2');box(0,2,6,32,30,h,'#877b83');
  for(const x of [-12,12]){box(x,-14,6,5,5,h,'#c6b7b3');box(x,-15,h+4,6,6,2,trimGold)}
  box(0,-14,6,10,3,15,'#302331');box(0,-16,17,14,5,3,trimGold);
  for(const x of [-1,1])for(const y of [-7,6]){box(x*16.2,y,12,.8,5,8,'#d8b36f');box(x*16.7,y,13,.8,3,6,'#554463')}
  box(0,0,h+6,38,37,3,trimGold);prism(0,0,h+9,[[24,24,0],[20,20,3],[8,8,11]],roof,4);box(0,0,h+20,10,10,2,trimGold);
  gem(0,0,h+22,tier===3?5:3,tier===3?9:6,'#c5a0eb');rod([0,-18,h],[0,-20,h],5.5,trimGold,8);rod([0,-20,h],[0,-20.5,h],3.8,'#73528e',8);
  if(tier===3)for(const x of [-13,13]){box(x,7,h+9,6,6,2,trimGold);gem(x,7,h+11,3,5,branch?'#e0aacc':'#e8bf72')}
  modelCache.set(key,faces);return faces;
 }
 if(type==='bank'){
  const h=18+tier*5,roof=tier===3?(branch?'#627b66':'#b28b43'):'#52696a',stoneBank='#b6b19f';
  box(0,0,0,43,43,3,'#626961');box(0,0,3,39,39,3,stoneBank);
  box(0,3,6,29,28,h,stoneBank);
  box(0,-15,6,33,9,2,'#d4cbb1');box(0,-15,8,29,7,2,stoneBank);
  box(0,-11.2,9,11,2,14,'#393d38');box(0,-12.4,10,7,.8,12,'#92774e');
  rod([0,-13.1,16],[0,-13.8,16],3.2,'#d7b364',10);box(0,-14,16,4,.6,1,'#715133');
  for(const x of (tier===1?[-12,12]:[-13,-8,8,13])){box(x,-14,8,5,5,2,'#d9cdb5');rod([x,-14,10],[x,-14,6+h],1.75,stoneBank,8);box(x,-14,4+h,4.8,4.8,2,'#d9cdb5')}
  for(const x of [-1,1])for(const y of [0,10]){box(x*14.6,y,12,.6,5,8,'#46504e');box(x*15,y,11,.9,6,1.5,'#d4cbb1')}
  box(0,0,6+h,36,36,3,'#d4cbb1');
  const z=9+h,A=[-19,-19,z],B=[19,-19,z],C=[19,19,z],D=[-19,19,z],E=[0,-19,z+9],F=[0,19,z+9];
  face([A,B,E],stoneBank);face([C,D,F],stoneBank);face([B,C,F,E],roof);face([D,A,E,F],roof);
  rod([0,-19.1,z+3],[0,-20,z+3],3.1,'#e5bb60',10);
  if(tier===3){box(0,0,z+9,7,7,2,'#d5b77b');gem(0,0,z+11,3.5,5,branch?'#adc78a':'#f1cd73')}
  modelCache.set(key,faces);return faces;
 }
 floor(type==='ice'?'#799ba6':type==='poison'?'#68745c':stone);
 if(type==='wall'){masonry(6,21,34);deck(27,39);battlements(33,35)}
 else if(type==='blade'||type==='burning'){masonry(5,14+tier*2,29);deck(19+tier*2,34);if(type==='blade'){for(let j=0;j<4;j++){let a=j*Math.PI/2;rod([0,0,24+tier*2],[Math.cos(a)*18,Math.sin(a)*18,24+tier*2],2.3,iron)}gem(0,0,23+tier*2,5,5,bronze)}else{prism(0,0,23+tier*2,[[9,9,0],[16,16,5],[16,16,7]],bronze,10);gem(0,0,30+tier*2,9,16,'#f38d36')}}
 else if(['antiair','shackle'].includes(type)){const n=tier===3?2+branch:tier-1,z=36+tier*5;masonry(7,25+tier*5,28);deck(32+tier*5,38);if(type==='shackle'){let r=[13.5,14.5,15,16.5][n],h=[17.5,19,21,22][n];prism(0,0,z,[[r,r,0],[r,r,3],[r*.7,r*.7,5]],bronze,8);gem(0,0,z+6,[5.8,6.6,7.3,7.5][n],h,'#b3a3e1');for(let a of [-1,1])for(let b of [-1,1]){box(a*12,b*12,z,5,5,15+n*2,stone);rod([a*12,b*12,z+15+n*2],[a*4,b*4,z+15+h*.3],1,iron)}}else{moving=true;const span=[26,30,34,38][n],len=[30,34,36,46][n],rise=[10,12,13,17][n],rear=-len*.47,front=len*.53;prism(0,0,z,[[12,12,0],[12,12,3],[10,10,6]],iron,12);rod([rear,0,z+10],[front,0,z+10+rise],3+n*.4,wood);for(let side of [-1,1]){rod([front*.3,0,z+14+rise*.5],[front*.1,side*span/2,z+12+rise*.5],1.8+n*.3,bronze);rod([front*.1,side*span/2,z+12+rise*.5],[rear+4,0,z+12],.6,iron)}for(let y of (n===2?[-7,0,7]:n===1?[-4,4]:[0]))rod([rear,y,z+13],[front+4,y,z+14+rise],.9,iron);moving=false}}
 else if(type==='arrow'){
  if(T&&B){masonry(6,23,29);deck(29,39);for(let a of [-12,12])box(a,0,35,5,25,4,wood);moving=true;prism(0,0,35,[[10,10,0],[8,8,7]],iron);bow(45,21,20);rod([-12,0,46],[26,0,46],1.6,'#d5d8ca');rod([23,0,46],[29,0,46],2.5,iron,5,.1);}
  else{let h=24+H;for(let a of [-11,11])for(let b of [-11,11]){box(a,b,6,5,5,h,wood);rod([a,b,9],[-a,b,h+3],1.5,wood,5)}box(0,0,6,20,20,10,stone);deck(h+6,35,wood);for(let a of [-15,15]){box(a,0,h+12,3,28,6,wood);box(0,a,h+12,28,3,6,wood)}moving=true;prism(0,0,h+12,[[7,7,0],[7,7,4]],iron);bow(h+20,T?16:12,T?19:15,T);if(T){for(let y of [-5,5])bow(h+24,9,17,true)}}
 }else if(type==='flamejet'){
  masonry(6,13+H*.5,28,dark);deck(19+H*.5,36,iron);let z=25+H*.5;for(let y of [-11,11])tank(-7,y,z,6,T?25:18,'#9a6846');moving=true;prism(0,0,z,[[10,10,0],[10,10,8]],iron);box(3,0,z+8,15,15,12,dark);if(T&&!B){for(let y of [-8,0,8])barrel(4,y,z+15,19,4,bronze,-2)}else if(B){for(let y of [-5,5])for(let a of [-4,4])barrel(4,y,z+14+a,22,2.6,iron);rod([2,0,z+14],[24,0,z+14],2,bronze)}else barrel(4,0,z+15,20,5,bronze,-1);
 }else if(type==='flame'){
  let z=23+H;masonry(6,z-6,24,'#876d60');deck(z,33,'#aa7855');if(T&&B){for(let i=0;i<8;i++){let a=i*Math.PI/4;rod([Math.cos(a)*9,Math.sin(a)*9,z+19],[Math.cos(a)*18,Math.sin(a)*18,z+19],2.1,gold,5,.15)}sphere(0,0,z+19,10,'#f9b846');prism(0,0,z+6,[[7,7,0],[4,4,10]],bronze)}else if(T){torch(0,0,z+6,9,'#f66732');for(let s of [-1,1]){face([[0,0,z+17],[s*20,0,z+37],[s*12,0,z+11],[s*5,0,z+8]],'#f1853d');face([[0,0,z+17],[s*20,0,z+37],[s*12,0,z+11],[s*5,0,z+8]].reverse(),'#f4ac51');rod([s*6,0,z+14],[s*19,0,z+34],1.3,gold)}}else{torch(0,0,z+6,tier===2?10:7);if(tier===2)for(let a of [-12,12])torch(a,0,z+4,3)}
 }else if(type==='cannon'){
  let z=22+H*.55;masonry(6,z-6,31,dark);deck(z,39,stone);battlements(z+5,35);moving=true;prism(0,0,z+5,[[12,12,0],[11,11,5]],iron);if(B){box(0,0,z+10,23,23,7,iron);rod([-6,0,z+16],[10,0,z+36],10,iron,12,9);rod([10,0,z+36],[11,0,z+37],10,bronze,12);rod([11,0,z+37],[11.6,0,z+37.7],7,'#182020',12)}else{box(-4,0,z+10,17,19,12,iron);barrel(0,0,z+17,T?29:22,T?7:5.5,iron,2);for(let y of [-10,10])rod([-10,y,z+11],[5,y,z+11],2.5,bronze)}
 }else if(type==='ice'){
  let z=15+H*.5;prism(0,0,6,[[16,16,0],[13,13,z-6]],'#607c8f',8,0);deck(z,33,'#91b2b8');if(B){prism(0,0,z+6,[[12,12,0],[9,9,12],[7,7,42],[.2,.2,51]],'#a9e5f6',6,0);for(let i=0;i<6;i++){let a=i*Math.PI/3;gem(Math.cos(a)*14,Math.sin(a)*14,z+6,4,20,'#72b6d1')}}else{gem(0,0,z+5,T?13:10,T?40:24+H*.5,'#75c8e8');let n=T?6:tier===2?4:2;for(let i=0;i<n;i++){let a=i*2*Math.PI/n;gem(Math.cos(a)*13,Math.sin(a)*13,z+5,5,T?23:13,'#bceaf7')}if(T)for(let i=0;i<4;i++){let a=i*Math.PI/2;rod([Math.cos(a)*10,Math.sin(a)*10,z+12],[Math.cos(a)*20,Math.sin(a)*20,z+25],1.4,'#d3f6ff',5)}}
 }else if(type==='poison'){
  let z=18+H*.4;masonry(6,z-6,28,'#536b54');deck(z,36,'#7d8864');if(T&&!B){prism(0,0,z+6,[[15,15,0],[16,16,8],[13,13,12]],dark,10,0);prism(0,0,z+18,[[12,12,0],[12,12,1]],'#8bc451',10,0);for(let i=0;i<5;i++){let a=i*Math.PI*2/5,x=Math.cos(a)*12,y=Math.sin(a)*12;rod([x,y,z+8],[x,y,z+23],3,bronze);rod([x,y,z+23],[x*.65,y*.65,z+24],3,iron);sphere(x*.65,y*.65,z+26,2.6,'#a1db64')}sphere(0,0,z+23,5,'#b6e96b')}
  else if(B){tank(-8,0,z+6,8,28,'#8ea64a');tank(9,8,z+6,5,19,'#9fb857');moving=true;box(0,0,z+10,13,13,13,dark);barrel(2,0,z+23,24,4,bronze,4);rod([-9,0,z+30],[0,0,z+23],2.5,'#7dc657')}
  else{tank(0,0,z+6,10,19+H*.5,'#83ae49');sphere(0,0,z+23+H*.5,6,'#c1ed72');if(tier===2)for(let y of [-13,13])tank(0,y,z+6,4,15,'#9ebe65')}
 }else if(type==='shock'){
  let z=16+H*.5;prism(0,0,6,[[15,15,0],[12,12,z-6]],dark,8,0);deck(z,35,iron);if(B){coil(0,0,z+6,8,27);for(let i=0;i<4;i++){let a=i*Math.PI/2,x=Math.cos(a)*14,y=Math.sin(a)*14;coil(x,y,z+6,4,15);sphere(x,y,z+23,4,'#b5b4ef');rod([0,0,z+27],[x,y,z+23],1.3,bronze)}sphere(0,0,z+34,7,'#d8d6ff')}
  else{coil(0,0,z+6,T?11:8,22+H);sphere(0,0,z+32+H,T?10:7,'#c7b5ef');if(T||tier===2)for(let i=0;i<(T?4:2);i++){let a=i*Math.PI*2/(T?4:2),x=Math.cos(a)*14,y=Math.sin(a)*14;rod([x,y,z+6],[x,y,z+25+H],2.5,iron);sphere(x,y,z+25+H,4,'#e0cbff')}}
 }
 moving=false;
 // Reinforced foundations, braces and family-specific fittings.
 if(type==='arrow'){for(let a of [-1,1]){box(a*13,0,8,3,6,9,iron);for(let z of [10,15])box(a*14.6,0,z,.7,2,2,bronze)}}
 if(type==='flamejet'||type==='cannon'){for(let a of [-1,1]){box(a*15,0,8,3,12,8,iron);for(let y of [-4,4])box(a*16.7,y,11,.6,1.7,1.7,bronze)}}
 if(type==='flame'||type==='ice'){let cc=type==='ice'?'#a5dded':'#db8d4b';for(let a of [-1,1])for(let b of [-1,1])gem(a*12,b*12,8,2.5,5,cc)}
 if(type==='poison'){for(let a of [-1,1]){rod([a*14,-9,9],[a*14,-9,18],1.4,bronze,6);rod([a*14,-9,18],[a*14,4,18],1.4,bronze,6)}}
 if(type==='shock'){for(let a of [-1,1])for(let b of [-1,1]){box(a*13,b*13,7,5,5,5,iron);rod([a*13,b*13,12],[a*8,b*8,17],1.1,bronze,6)}}
 modelCache.set(key,faces);return faces;
}
