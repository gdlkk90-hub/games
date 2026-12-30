/* Cosmetic battle choreography, in world coordinates, independent of damage calculations.
   emit(kind,x,y,z,sx,sy,sz,color,dx,dy,dz) uses the long local Y axis for directional meshes. */
let impactDetailEnabled=true;try{impactDetailEnabled=localStorage.getItem('aetheris-impact-detail')!=='off'}catch(_){}
const impactMotionPreference=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null;
function battleEffects(emit,items=shots,time=fxTime,auraGrid=grid,muzzleLookup=null){
 const mix=(a,b,t)=>a+(b-a)*t, PI=Math.PI, TAU=PI*2;
 const spectacle=!impactMotionPreference?.matches,quality=typeof graphicsChoice==='undefined'?'high':graphicsChoice,boost=spectacle?(quality==='low'?1.12:quality==='medium'?1.34:1.55):1;
 function particle(k,x,y,z,r,c){emit(k,x,y,z,r,r,r,c,0,0,1)}
 function segment(k,a,b,r,c){let dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=Math.hypot(dx,dy,dz);if(len>.01)emit(k,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,len,r,c,dx,dy,dz)}
 function ringFX(x,y,z,r,w,c){emit('ring',x,y,z,r,w,r,c,0,0,1)}
 function sparks(x,y,z,p,seed,c,n=8,spread=20){for(let j=0;j<n;j++){let a=j*2.399+seed*.71,r=spread*p*(.55+(j%3)*.24);particle('glow',x+Math.cos(a)*r,y+Math.sin(a)*r,z+Math.sin(p*PI)*(6+j%4*3),Math.max(.22,(1-p)*(1.3+j%3*.5)),c)}}
 function puff(x,y,z,r,c){particle('smoke',x,y,z,r,c)}
 // Extra accents use the existing instanced meshes; a global per-frame budget limits
 // dense waves. Battery saver keeps the original effects only.
 let detailBudget=impactDetailEnabled&&!impactMotionPreference?.matches?(typeof graphicsChoice!=='undefined'&&graphicsChoice==='low'?0:typeof graphicsChoice!=='undefined'&&graphicsChoice==='medium'?36:typeof graphicsMobile!=='undefined'&&graphicsMobile?52:96):0;
 function accent(kind,x,y,z,sx,sy,sz,color,dx=0,dy=0,dz=1){
  if(detailBudget<=0)return;detailBudget--;emit(kind,x,y,z,sx,sy,sz,color,dx,dy,dz);
 }
 function impactAccent(s,d,q,bx,by,bz,seed){
  if(detailBudget<=0||!Number.isFinite(q)||q<0||q>.75)return;
  const fade=1-q/.75, type=s.type,style={
   arrow:['#f0d3a2','#b6b1a0',7],antiair:['#d9edff','#90b4ca',9],cannon:['#fff1c6','#d5a171',22],
   ice:['#e1faff','#83ccee',14],flame:['#fff0b0','#ff9750',13],poison:['#d7ef8e','#8bb44f',11],
   water:['#e0ffff','#61bde2',14],nature:['#e2f6aa','#80c45c',11]
  }[type];if(!style)return;
  const [core,color,r]=style;
   if(spectacle&&q<.55&&['cannon','ice','water','flame','nature'].includes(type)){const radius=Math.max(1,Math.min(d.splash||r,r)*(q*1.60+.12));accent('ring',bx,by,4,radius,.6+fade*.95,radius,core);if(q<.20)accent('glow',bx,by,bz,2.5+fade*2.1,2.5+fade*2.1,2.5+fade*2.1,core)}
  for(let j=0;j<(type==='cannon'?6:3);j++){
   const a=j*2.399+seed,radius=r*(.15+q)*(.75+(j%3)*.2);
   const x=bx+Math.cos(a)*radius,y=by+Math.sin(a)*radius,z=Math.max(3,bz*.65+Math.sin(q*PI)*(5+j%3*3));
   accent(type==='ice'?'shard':'glowRod',x,y,z,.22+fade*.42,1.4+fade*(type==='cannon'?6:3),.22+fade*.42,j===0?core:color,Math.cos(a),Math.sin(a),.8-q);
  }
  if(['cannon','water','ice'].includes(type)&&q<.55)accent('ring',bx,by,3.5,Math.max(1,r*(.2+q)),.4+fade*.7,Math.max(1,r*(.2+q)),core);
 }

 for(const s of items){
   if(s.ttl<=0)continue;
   const d=s.profile||defs[s.type],age=Math.max(0,s.max-s.ttl),p=Math.min(1,age/Math.max(.001,s.max)),seed=s.seed||1,theta=s.angle||0;if(!d)continue;
   let ax=s.x+Math.cos(theta)*(s.reach||0),ay=s.y+Math.sin(theta)*(s.reach||0),az=s.z||20,bx=s.bx,by=s.by,bz=s.targetZ||14;
   const sockets=!s.chain?muzzleLookup?.(s):null;if(sockets?.length){ax=sockets.reduce((n,m)=>n+m[0],0)/sockets.length;ay=sockets.reduce((n,m)=>n+m[1],0)/sockets.length;az=sockets.reduce((n,m)=>n+m[2],0)/sockets.length}
   const t=s.travel?Math.min(1,age/s.travel):p,impact=s.travel?Math.max(0,Math.min(1,(age-s.travel)/Math.max(.001,s.max-s.travel))):p;
   const anim=towerAnimation(s.type,s.tier,s.branch),v=s.tier===3?2+(s.branch?1:0):(s.tier||1)-1,arc=s.type==='cannon'?[14,18,22,105][v]:anim.arc||0;
   const point=u=>[mix(ax,bx,u),mix(ay,by,u),mix(az,bz,u)+Math.sin(u*PI)*arc];
   if(d.solarRamp){if(typeof mpGuest==='function'&&mpGuest()){segment('glowRod',[ax,ay,az],[bx,by,bz],1.3,'#ffb52e');segment('electric',[ax,ay,az],[bx,by,bz],.6,'#fff5c4')}continue;}
   if(s.travel&&t>=1)impactAccent(s,d,impact,bx,by,bz,seed);
   // Short directional muzzle effects, never a full-screen flash.
   if(age<.10&&detailBudget>0&&['arrow','antiair','cannon','water','nature','flame','ice','flamejet'].includes(s.type)){
    const q=age/.10,fade=1-q,clr=s.type==='ice'||s.type==='water'?'#c6effc':s.type==='nature'?'#cce8a0':'#ffe3a9';
    const length=(s.type==='cannon'?11:s.type==='arrow'?3.3:6)*fade;
    accent('glowRod',ax+Math.cos(theta)*length*.5,ay+Math.sin(theta)*length*.5,az,(.45+fade*.8)*boost,length+.4,(.45+fade*.8)*boost,clr,Math.cos(theta),Math.sin(theta),0);
    if(s.type==='cannon')accent('smoke',ax-Math.cos(theta)*q*5,ay-Math.sin(theta)*q*5,az+q*6,2+q*3,2+q*3,2+q*3,'#b0a38d');
   }
   if(d.trap||d.areaPulse){
     let r=d.areaPulse?Math.max(2,d.range*p):10+24*p;ringFX(s.x,s.y,3,r,Math.max(.35,1.6*(1-p)),d.color);
     for(let j=0;j<(d.areaPulse?12:8);j++){let a=j*TAU/(d.areaPulse?12:8)+seed;let x=s.x+Math.cos(a)*r,y=s.y+Math.sin(a)*r;particle('glow',x,y,4+8*Math.sin(p*PI),Math.max(.4,2.1*(1-p)),d.color)}
     if(d.areaPulse&&s.type==='burning'){for(let j=0;j<12;j++){let a=j*TAU/12+seed;particle('glow',s.x+Math.cos(a)*r,s.y+Math.sin(a)*r,5+12*Math.sin(p*PI),Math.max(.5,3*(1-p)),'#ff8734')}}else if(d.areaPulse&&s.type==='blade'){for(let j=0;j<4;j++){let a=j*TAU/4+time*5;segment('shaft',[s.x+Math.cos(a)*r*.55,s.y+Math.sin(a)*r*.55,5],[s.x+Math.cos(a)*r,s.y+Math.sin(a)*r,5],.8,'#d8e3e4')}}else if(d.areaPulse)for(let j=0;j<6;j++){let a=j*TAU/6+seed;segment('electric',[s.x,s.y,5],[s.x+Math.cos(a)*r,s.y+Math.sin(a)*r,5+7*Math.sin(p*PI)],.8*(1-p)+.15,'#d8cbff')}
     else if(s.type==='flameTrap'||s.type==='poisonTrap')for(let j=0;j<6;j++){let a=j*2.4; puff(s.x+Math.cos(a)*r*.5,s.y+Math.sin(a)*r*.5,4+13*p,3+6*p,d.color)}
     else if(s.type==='iceTrap')for(let j=0;j<8;j++){let a=j*TAU/8;emit('shard',s.x+Math.cos(a)*r*.6,s.y+Math.sin(a)*r*.6,4,1.6,8*(1-p)+1,1.6,'#b7eeff',Math.cos(a)*.4,Math.sin(a)*.4,1)}
     continue;
   }
   if(s.type==='flamejet'){
     const cone=d.cone||PI/3,streams=sockets?.length||anim.streams||1,quality=typeof graphicsChoice==='undefined'?'high':graphicsChoice;
     const count=quality==='low'?12:quality==='medium'?20:28,front=Math.min(1,.10+p*3.8),rear=Math.max(0,(p-.65)/.35);
     for(let j=0;j<count;j++){
       const stream=j%streams,origin=sockets?.[stream]||[ax-Math.sin(theta)*(stream-(streams-1)/2)*4,ay+Math.cos(theta)*(stream-(streams-1)/2)*4,az];
       const u=rear+(front-rear)*((j*.173+p*.6)%1),fan=Math.sin(j*2.73+seed)*cone*.72,angle=theta+fan*(.18+.82*u),reach=Math.max(0,d.range-Math.hypot(origin[0]-s.x,origin[1]-s.y)),dist=reach*u;
       const x=origin[0]+Math.cos(angle)*dist,y=origin[1]+Math.sin(angle)*dist,z=mix(origin[2],9,u)+Math.sin(u*PI)*9;
       const fade=Math.max(.12,1-.85*p),r=(1.05+u*4.8)*fade*boost;particle('glow',x,y,z,r,u<.28?'#fff0b3':u<.62?'#ffb743':'#e96b29');
       if(j%5===0&&u>.4&&quality!=='low')puff(x,y,z+3,2.8+u*3,'#75665a');
     }
     if(p<.3)for(const origin of sockets?.length?sockets:[[ax,ay,az]])particle('glow',...origin,2.8*(1-p/.3)+.4,'#ffe4a0');
     continue;
   }
   if(s.type==='shackle'){
     const distance=Math.hypot(bx-ax,by-ay,bz-az),links=Math.max(4,Math.min(14,Math.ceil(distance/10))),fade=Math.max(.1,1-p);
     const head=[ax,ay,az],end=[bx,by,bz];segment('electric',head,end,.23+fade*.35,'#8b71ba');
     for(let j=0;j<links;j++){const u=(j+.5)/links,x=mix(ax,bx,u),y=mix(ay,by,u),z=mix(az,bz,u)-Math.sin(u*PI)*3;
       const tangent=[bx-ax,by-ay,bz-az+(j%2?6:-6)],size=(1.2+fade*.45)*boost;
       emit('chain',x,y,z,size,1.0,size,j%2?'#b6a5ec':'#735ca5',...tangent);
     }
     particle('glow',bx,by,bz,.5+1.9*fade,'#d8c7ff');continue;
   }
   if(s.type==='shock'){
     const segments=Math.max(4,Math.min(9,Math.ceil(Math.hypot(bx-ax,by-ay)/25))),dx=bx-ax,dy=by-ay,l=Math.hypot(dx,dy)||1;let previous=[ax,ay,az];
     for(let j=1;j<=segments;j++){let u=j/segments,jitter=j===segments?0:Math.sin(j*4.77+seed*3.2+Math.floor(time*28)*2.1)*Math.min(10,l*.12);let next=[mix(ax,bx,u)-dy/l*jitter,mix(ay,by,u)+dx/l*jitter,mix(az,bz,u)+(j===segments?0:Math.cos(j*2.4+seed)*5)];
       segment('electric',previous,next,(.95*(1-p)+.24)*boost,'#9070f4');segment('electric',previous,next,(.42*(1-p)+.12)*boost,'#f4e7ff');if(spectacle&&j%2===0&&j<segments&&detailBudget>0){const spur=[next[0]+dy/l*(5+Math.abs(jitter)*.5),next[1]-dx/l*(5+Math.abs(jitter)*.5),next[2]+3];const dx2=spur[0]-next[0],dy2=spur[1]-next[1],dz2=spur[2]-next[2];accent('electric',(next[0]+spur[0])/2,(next[1]+spur[1])/2,(next[2]+spur[2])/2,.40,Math.hypot(dx2,dy2,dz2),.40,'#c9adff',dx2,dy2,dz2)}previous=next}
     sparks(bx,by,bz,p,seed,'#d7c8ff',6,12);continue;
   }
   if(s.type==='nature'||s.type==='water'){
     const nature=s.type==='nature',v=s.tier===3?2+(s.branch?1:0):(s.tier||1)-1,c=nature?'#79e85c':'#45caff',light=nature?'#e0ffa1':'#d6fbff',cannon=!nature&&v===3;
     if(t<1){
       const pos=point(t),back=point(Math.max(0,t-.15)),ahead=point(Math.min(1,t+.035)),dir=ahead.map((n,i)=>n-pos[i]);
       if(nature&&v===3){emit('shard',...pos,2.0*boost,10*boost,2.0*boost,'#c6e878',...dir);segment('glowRod',back,pos,1.1*boost,c)}
       else if(cannon){segment('glowRod',back,pos,2.7*boost,c);segment('electric',back,pos,1.05*boost,light);particle('glow',...pos,3.5*boost,light)}
       else{particle('glow',...pos,(v===2?3.6:2.5)*boost,light);segment('glowRod',back,pos,1.4*boost,c)}
       for(let j=1;j<=5;j++){const u=Math.max(0,t-j*.038),pt=point(u),off=Math.sin(seed+j*2.4)*j*.48;particle('glow',pt[0]-Math.sin(theta)*off,pt[1]+Math.cos(theta)*off,pt[2]+Math.cos(j*2.4)*1.6,Math.max(.4,2.1-j*.25)*boost,c)}
       if(age<.12){const f=1-age/.12;particle('glow',ax,ay,az,(cannon?6:3.5)*f+.2,light);for(let j=0;j<5;j++){const ang=theta+(j-2)*.36;particle('glow',ax+Math.cos(ang)*age*55,ay+Math.sin(ang)*age*55,az+Math.sin(j)*age*20,1.5*f+.2,c)}}
     }else{
       const q=Math.max(0,Math.min(1,impact)),fade=1-q,radius=d.splash|| (v===2?22:13);
       ringFX(bx,by,3,Math.max(2,radius*q),.6+fade,c);particle('glow',bx,by,bz,Math.max(.2,(cannon?7:4)*fade),light);
       sparks(bx,by,bz,q,seed,c,8,radius);
       for(let j=0;j<6;j++){const ang=j*TAU/6+seed,r=radius*q*.7,z=4+Math.sin(q*PI)*(nature?12:18);if(nature&&v>=2)emit('shard',bx+Math.cos(ang)*r,by+Math.sin(ang)*r,z,1.2*fade+.15,5*fade+.5,1.2*fade+.15,c,Math.cos(ang),Math.sin(ang),1);else particle('glow',bx+Math.cos(ang)*r,by+Math.sin(ang)*r,z,1.8*fade+.2,light)}
     }
     continue;
   }
   if(t<1){
     let pos=point(t),ahead=point(Math.min(1,t+.025)),back=point(Math.max(0,t-.12)),dir=ahead.map((v,i)=>v-pos[i]);
     if(s.type==='arrow'){
       const len=(anim.arrowLength||10)*1.18,unit=Math.hypot(...dir)||1,tail=pos.map((v,i)=>v-dir[i]/unit*len),tip=pos.map((v,i)=>v-dir[i]/unit*len*.115);
       // The leading tip, not the shaft's midpoint, follows the trajectory.
       segment('shaft',tail,tip,Math.max(.48,anim.shaftRadius)*boost,'#b99158');emit('shard',...tip,v===3?1.15:.72,len*.23,v===3?1.15:.72,'#dce2d9',...dir);
       emit('fletch',...tail,(v===3?1.45:.95)*boost,3.2,(v===3?1.45:.95)*boost,'#d9bd90',...dir);
        if(spectacle&&detailBudget>0&&t>.01){const trail=point(Math.max(0,t-.18)),delta=pos.map((q,i)=>q-trail[i]),dist=Math.hypot(...delta);if(dist>.01)accent('glowRod',(pos[0]+trail[0])/2,(pos[1]+trail[1])/2,(pos[2]+trail[2])/2,.60*boost,dist,.60*boost,'#f2cc8e',...delta)}
     }else if(s.type==='antiair'){
       // The skyward studio tower is an arcane orb, not a bow: launch a blue energy lance.
       const len=anim.arrowLength||12,u=Math.hypot(...dir)||1,tail=pos.map((q,i)=>q-dir[i]/u*len*.7);
       segment('glowRod',tail,pos,(v===3?1.45:1)*boost,'#63b8e8');segment('electric',tail,pos,.42*boost,'#e6f7ff');particle('glow',...pos,(v===3?2.6:1.65)*boost,'#aee9ff');
     }else if(s.type==='cannon'){
       particle('solid',...pos,Math.max(2.4,anim.shotRadius)*boost,'#3e4548');segment('glowRod',back,pos,1.1*boost,'#edba79');
       for(let j=1;j<=3&&t>j*.045;j++){let q=point(t-j*.045);puff(q[0],q[1],q[2],(1.25+j*.55)*boost,'#9c948a')}
     }else if(s.type==='ice'){
       emit('shard',...pos,(v===2?3.2:2.15)*boost,(8+v*1.5)*boost,(v===2?3.2:2.15)*boost,'#bcefff',...dir);for(let j=1;j<=4&&t>j*.045;j++){let q=point(t-j*.045);particle('glow',...q,1.7-j*.25,'#78c8ee')}
     }else if(s.type==='flame'){
       particle('glow',...pos,Math.max(2,anim.shotRadius)*boost,'#ee852d');particle('glow',...pos,Math.max(1,anim.shotRadius*.58)*boost,'#ffe0a0');for(let j=1;j<=5&&t>j*.04;j++){let q=point(t-j*.04);particle('glow',q[0]-Math.sin(theta)*Math.sin(j+seed)*1.2,q[1]+Math.cos(theta)*Math.sin(j+seed)*1.2,q[2],Math.max(.38,2.5-j*.35)*boost,'#eb6a25')}
     }else if(s.type==='poison'){
       particle('solid',...pos,(v===3?3.7:2.65)*boost,'#62b23f');particle('glow',...pos,1.4*boost,'#d4f390');for(let j=1;j<=4&&t>j*.05;j++){let q=point(t-j*.05);puff(q[0],q[1],q[2],1.4+j*.55,'#719e43')}
     }
     if(age<.12&&['arrow','cannon','flame','poison'].includes(s.type)){let r=(s.type==='cannon'?7:2.4)*(1-age/.12);particle('glow',ax,ay,az,r,s.type==='poison'?'#c1ed63':'#ffe1a0');if(s.type==='cannon')puff(ax,ay,az+5,4+age*30,'#a69880')}
   }else{
     let q=impact,fade=1-q;
     if(s.type==='cannon'){
       particle('glow',bx,by,Math.max(5,bz*.6),Math.max(.4,9*fade)*boost,'#ffb34f');ringFX(bx,by,3,Math.max(2,(d.splash||35)*(.25+.75*q)),Math.max(.3,2*fade)*boost,'#efad62');
       for(let j=0;j<9;j++){let a=j*2.4+seed,r=(d.splash||35)*q*.65;puff(bx+Math.cos(a)*r,by+Math.sin(a)*r,5+Math.sin(q*PI)*16+j%3*3,4+q*5,'#776b5e')}
       sparks(bx,by,5,q,seed,'#ffcf78',12,d.splash||35);if(spectacle&&q<.24)particle('glow',bx,by,6,Math.max(.5,7*(1-q/.24))*boost,'#fff0c6');
     }else if(s.type==='ice'){
       let radius=d.splash||18;ringFX(bx,by,3,Math.max(2,radius*q),.65+fade,'#a8eaff');
       for(let j=0;j<8;j++){let a=j*TAU/8+seed,r=radius*q*.8;emit('shard',bx+Math.cos(a)*r,by+Math.sin(a)*r,5+Math.sin(q*PI)*10,1.4*fade+.2,6*fade+.5,1.4*fade+.2,'#b7efff',Math.cos(a),Math.sin(a),1.8)}
     }else if(s.type==='flame'){
       let radius=d.splash||16;ringFX(bx,by,3,Math.max(2,radius*q),.8+fade,'#ff9b43');sparks(bx,by,bz,q,seed,'#ffb343',9,radius);
       particle('glow',bx,by,bz,4*fade+.2,'#ffdf8a');
     }else if(s.type==='poison'){
       for(let j=0;j<8;j++){let a=j*2.4+seed,r=15*q;puff(bx+Math.cos(a)*r,by+Math.sin(a)*r,6+q*11,2.5+q*5,'#90c34c')}
       sparks(bx,by,bz,q,seed,'#b8ed68',5,12);
     }else if(s.type==='antiair'){sparks(bx,by,bz,q,seed,'#a9ddff',5,9);particle('glow',bx,by,bz,.2+fade*2.8,'#d8f3ff')}else sparks(bx,by,bz,q,seed,'#dfc19a',4,7);
   }
 }
 // Status and death effects follow the moving model rather than only appearing at the attack origin.
 for(let e of enemies){if(e.hp<=0)continue;let r=enemyScale(e),seed=e.lane*8+e.progress*2;
   // Boss entrance seal and small, element-coloured impact sparks. All are driven
   // by existing simulation timestamps; no new damage, timers, or RNG.
   const spawnAge=time-(e.cardSpawnTime??-Infinity),boss=!!(e.boss||species[e.kind]?.boss);
   if(boss&&spawnAge>=0&&spawnAge<1.15&&detailBudget>0){
    const q=spawnAge/1.15,rad=(10+22*q)*Math.max(1,r),fade=1-q,clr='#d6b57d';
    accent('ring',e.x,e.y,2.8,rad,.55+fade*.65,rad,clr);
    if(q<.68)for(let j=0;j<6;j++){const a=j*TAU/6+seed;accent('glowRod',e.x+Math.cos(a)*rad*.72,e.y+Math.sin(a)*rad*.72,4+14*Math.sin(q*PI),.35,2+4*fade,.35,clr,0,0,1)}
   }
   const hitAge=time-(e.hitAt??-Infinity);
   if(detailBudget>0&&hitAge>=0&&hitAge<.14&&(e.hitPower||0)>.025){
    const q=hitAge/.14,clr=({physical:'#e5caa1',fire:'#ffc084',ice:'#bdeeff',poison:'#b9db82',shock:'#d7c3ff',water:'#91d9ed',nature:'#b1de91'})[e.lastHit]||'#ddd4ff';
    const h=(species[e.kind]?.hitbox?.height||16)*.48*r+(airborne(e)?9*r:0);
    for(let j=0;j<2;j++){const a=j*PI+seed,dist=(2+q*5)*r;accent('glowRod',e.x+Math.cos(a)*dist,e.y+Math.sin(a)*dist,h+q*5,.28,(1-q)*3+1,.28,clr,Math.cos(a),Math.sin(a),.5)}
   }
   if(e.groundedUntil>time){const radius=Math.max(6,enemyRadius(e)*1.15),h=species[e.kind].hitbox.height*.43;for(let j=0;j<12;j++){const a=j*TAU/12;emit('chain',e.x+Math.cos(a)*radius,e.y+Math.sin(a)*radius,h+Math.sin(a*2)*3,2.6,1.7,2.6,'#c0a4ff',Math.cos(a),Math.sin(a),j%2?.8:0)}for(let sign of [-1,1]){const a=sign*PI*.25;segment('electric',[e.x+Math.cos(a)*radius,e.y+Math.sin(a)*radius,h],[e.x+Math.cos(a)*radius*1.55,e.y+Math.sin(a)*radius*1.55,2],.7,'#cdbbff')}}
   if(e.burn)for(let j=0;j<4;j++){let p=(time*1.9+j*.25)%1,a=j*2.4+time;particle('glow',e.x+Math.cos(a)*5*r,e.y+Math.sin(a)*5*r,(8+p*22)*r,Math.max(.3,2.4*(1-p))*r,j%2?'#ffb047':'#f05b28')}
   if(e.poison)for(let j=0;j<3;j++){let a=time*1.3+j*2.1;puff(e.x+Math.cos(a)*6*r,e.y+Math.sin(a)*6*r,(7+j*3)*r,3.1*r,'#9bb957')}
   if(e.slow||e.auraSlow)for(let j=0;j<3;j++){let a=j*2.1+time;emit('shard',e.x+Math.cos(a)*5*r,e.y+Math.sin(a)*5*r,3*r,1.2*r,4*r,1.2*r,'#b8edff',0,0,1)}
   if(e.stun>0)for(let j=0;j<3;j++){let a=j*2.1+time*5;particle('glow',e.x+Math.cos(a)*5*r,e.y+Math.sin(a)*5*r,32*r,1.3*r,'#e5cfff')}
   if(e.kind==='troll'&&e.hp<e.max&&Math.sin(time*2+seed)>.5)particle('glow',e.x,e.y,23*r,1.8*r,'#b1de83');
 }
 for(let e of fallen){let age=time-e.deadAt;if(age<0||age>1.45)continue;deathPieces(e,time,emit);let p=Math.min(1,age/.65),c=e.kind==='fire'?'#ff8e38':e.kind==='frost'?'#b3e5ff':e.kind==='storm'?'#d9c7ff':e.lastHit==='poison'?'#a6c86b':'#b9aa8b';
   const boss=!!(e.boss||species[e.kind]?.boss);
   if(age<.65)sparks(e.x,e.y,5,p,e.progress*9,c,boss?14:6,boss?24:12);
   if(boss&&age<.85&&detailBudget>0){
    const q=age/.85,r=8+q*28;accent('ring',e.x,e.y,3,r,.6+1.5*(1-q),r,'#e9ca9a');
    for(let j=0;j<6;j++){const a=j*TAU/6+e.progress;accent('glowRod',e.x+Math.cos(a)*r*.8,e.y+Math.sin(a)*r*.8,5+Math.sin(q*PI)*13,.4,4*(1-q)+1,.4,c,Math.cos(a),Math.sin(a),.9)}
   }
   if(age<.9&&(e.kind==='fire'||e.kind==='storm'||e.kind==='frost'))for(let j=0;j<4;j++){let a=j*2.4;puff(e.x+Math.cos(a)*p*8,e.y+Math.sin(a)*p*8,5+age*10,2.4+age*3,c)}
 }
 // Short local construction pulses, rendered only on the real battlefield.
 if(auraGrid===grid&&items===shots&&typeof constructionEffects==='function')constructionEffects(emit);
 // Continuous area effects: the original aura ranges remain unchanged.
 if(auraGrid)for(let i=0;i<auraGrid.length;i++){let tower=auraGrid[i];if(!tower)continue;if(tower.promotedAt!==undefined&&time-tower.promotedAt<1.5){let [x,y]=center(i),p=Math.max(0,(time-tower.promotedAt)/1.5);ringFX(x,y,3,10+22*p,1.2*(1-p)+.3,'#ffdb84');for(let j=0;j<6;j++){let a=j*TAU/6+time*2;particle('glow',x+Math.cos(a)*16,y+Math.sin(a)*16,5+45*p,Math.max(.3,2.3*(1-p)),'#ffe2a0')}}if(tower.solarTarget&&active&&tower.solarTarget.hp>0&&enemies.includes(tower.solarTarget)&&time-(tower.solarLast||0)<stats(tower).rate*1.6&&!(tower.disabledUntil>time)){
 const d=stats(tower),e=tower.solarTarget,[x,y]=center(i),v=tower.tier===3?2+(tower.branch?1:0):(tower.tier||1)-1;
 if(inEnemyRange(x,y,e,d.range)&&canHitLayer(tower,d,e)){
 const charge=Math.min(1,(tower.solarTime||0)/5),angle=Math.atan2(e.y-y,e.x-x),anim=towerAnimation(tower.type,tower.tier||1,tower.branch||0),z=anim.z||48,reach=anim.reach||0;
 const a=muzzleLookup?.({x,y,type:tower.type,tier:tower.tier,branch:tower.branch,angle})?.[0]||[x+Math.cos(angle)*reach,y+Math.sin(angle)*reach,z],b=[e.x,e.y,species[e.kind].hitbox.height*.65+(airborne(e)?9*enemyScale(e):0)],width=(1.2+v*.4)*(1+charge*.8)*boost;
 segment('glowRod',a,b,width,'#ffb52e');segment('electric',a,b,width*.42,'#fff5c4');
 particle('glow',...a,2+width,'#ffe18a');particle('glow',...b,2+width*1.5,'#fff0a1');
 for(let j=0;j<5;j++){const u=(time*2+j/5)%1;particle('glow',mix(a[0],b[0],u),mix(a[1],b[1],u),mix(a[2],b[2],u),.5+charge*.7,'#fff9df')}
 if(v===3)ringFX(e.x,e.y,3,5+charge*7,.5,'#ffc65a');
 }
 }if(tower.type==='nature'||tower.type==='water'){
   const [x,y]=center(i),v=tower.tier===3?2+(tower.branch?1:0):(tower.tier||1)-1,phase=i*.73,clk=time+phase;
   const nature=tower.type==='nature',c=nature?'#7bf28a':'#45caff',light=nature?'#d7ff9c':'#d9fbff';
   if(nature){
    const height=[24,39,55,44][v],n=[3,4,6,5][v];
    for(let j=0;j<n;j++){const u=(clk*.48+j/n)%1,a=j*2.399+clk*.7;particle('glow',x+Math.cos(a)*(8+5*u),y+Math.sin(a)*(8+5*u),6+height*u, .45+Math.sin(u*PI)*.85,j%3?c:light)}
    if(v===2||v===3){const pulse=.5+.5*Math.sin(clk*2.6);particle('glow',x,y,height*.54,1.4+pulse*1.7,c);ringFX(x,y,5,10+pulse*4,.55,c)}
   }else if(v===2){
    for(let j=0;j<12;j++){const u=j/12,a=clk*2.1+u*TAU*1.1,r=15-5*u;const p=[x+Math.cos(a)*r,y+Math.sin(a)*r,8+u*35],b=a+.40;segment('glowRod',p,[x+Math.cos(b)*r,y+Math.sin(b)*r,8+u*35+1.4],.65,c);if(j%3===0)particle('glow',...p,.9,light)}
   }else if(v!==3){
    const height=v===1?32:20;for(let j=0;j<4;j++){const a=j*TAU/4+phase,u=(clk*.95+j*.23)%1,r=8+7*u;particle('glow',x+Math.cos(a)*r,y+Math.sin(a)*r,Math.max(5,height*(1-u)),1.0,c);segment('glowRod',[x+Math.cos(a)*r,y+Math.sin(a)*r,Math.max(5,height*(1-u))],[x+Math.cos(a)*(r+1),y+Math.sin(a)*(r+1),Math.max(4,height*(1-u)-4)],.55,light)}
    ringFX(x,y,5,10+5*((clk*.65)%1),.5,c);
   }
 }if(tower.tier!==3)continue;let ice=tower.type==='ice'&&tower.branch===1,poison=tower.type==='poison'&&tower.branch===0;if(!ice&&!poison)continue;
   let d=stats(tower),[x,y]=center(i);if(active){let pulse=(time*.45+i*.07)%1;ringFX(x,y,2,Math.max(3,d.range*pulse),.6,ice?'#b1e7ff':'#9bd35a')}
   for(let j=0;j<8;j++){let a=j*TAU/8+time*.28,r=d.range*(.35+.26*Math.sin(time*.8+j*2.3));let z=4+5*(.5+.5*Math.sin(time*2+j));if(ice)particle('glow',x+Math.cos(a)*r,y+Math.sin(a)*r,z,1.15,'#b8eaff');else puff(x+Math.cos(a)*r,y+Math.sin(a)*r,z+3,4.5,'#8fb64b')}
 }
}

